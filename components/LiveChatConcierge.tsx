"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";

/* ------------------------------------------------------------------ */
/*  Types & Constants                                                 */
/* ------------------------------------------------------------------ */

export type ChatStep = "service" | "name" | "phone" | "confirmed";

interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: string;
  options?: string[];
  isSummary?: boolean;
}

interface LeadData {
  service: string;
  name: string;
  phone: string;
  reference?: string;
}

const SERVICES_OPTIONS = [
  "Complete Turnkey Fit-Out",
  "Villa & Apartment Renovations",
  "Office & Commercial Interiors",
  "MEP Works & Approvals",
  "General Interior Inquiry",
];

const PHONE_NUMBER = "+971562473284";
const PHONE_DISPLAY = "+971 56 247 3284";
const WHATSAPP_NUMBER = "971562473284";

const INITIAL_BOT_MESSAGE: Message = {
  id: "msg-1",
  sender: "bot",
  text: "Welcome to RichMan Interiors. Share a few quick details and we will connect you straight to our team on WhatsApp.\n\nWhich service are you planning?",
  timestamp: "Just now",
  options: SERVICES_OPTIONS,
};

/* ------------------------------------------------------------------ */
/*  Main Live Chat Component                                          */
/* ------------------------------------------------------------------ */

export default function LiveChatConcierge() {
  const [isOpen, setIsOpen] = useState(false);
  const [notificationVisible, setNotificationVisible] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [currentStep, setCurrentStep] = useState<ChatStep>("service");
  const [inputValue, setInputValue] = useState("");
  const [inputError, setInputError] = useState("");

  const [leadData, setLeadData] = useState<LeadData>({
    service: "",
    name: "",
    phone: "",
  });

  const [messages, setMessages] = useState<Message[]>([INITIAL_BOT_MESSAGE]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Periodic simplified notification with 7-second gap
  useEffect(() => {
    if (isOpen) {
      setNotificationVisible(false);
      return;
    }

    const initialTimer = setTimeout(() => {
      setNotificationVisible(true);
    }, 2000);

    const interval = setInterval(() => {
      setNotificationVisible(true);
    }, 7000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [isOpen]);

  // Auto-hide active notification after 4.5 seconds
  useEffect(() => {
    if (notificationVisible) {
      const hideTimer = setTimeout(() => {
        setNotificationVisible(false);
      }, 4500);
      return () => clearTimeout(hideTimer);
    }
  }, [notificationVisible]);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      setNotificationVisible(false);
      if (currentStep === "name" || currentStep === "phone") {
        setTimeout(() => inputRef.current?.focus(), 180);
      }
    }
  }, [messages, isOpen, isTyping, currentStep]);

  const handleOpenChat = () => {
    setIsOpen(true);
    setNotificationVisible(false);
  };

  const handleCloseChat = () => {
    setIsOpen(false);
  };

  const handleResetChat = () => {
    setCurrentStep("service");
    setLeadData({ service: "", name: "", phone: "" });
    setInputValue("");
    setInputError("");
    setMessages([
      {
        id: `msg-${Date.now()}`,
        sender: "bot",
        text: "Conversation refreshed. Which service are you planning?",
        timestamp: "Just now",
        options: SERVICES_OPTIONS,
      },
    ]);
  };

  // Validate and advance fast 3-step lead flow
  const processAnswer = (rawAnswer: string) => {
    const val = rawAnswer.trim();
    if (!val) return;

    if (currentStep === "name" && val.length < 2) {
      setInputError("Please enter your name.");
      return;
    }
    if (currentStep === "phone" && val.replace(/\D/g, "").length < 7) {
      setInputError("Please enter a valid WhatsApp or phone number.");
      return;
    }

    setInputError("");
    const timeNow = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: val,
      timestamp: timeNow,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    setTimeout(() => {
      handleStepAdvance(val);
      setIsTyping(false);
    }, 350);
  };

  const handleStepAdvance = (val: string) => {
    const timeNow = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    switch (currentStep) {
      case "service": {
        setLeadData((prev) => ({ ...prev, service: val }));
        setCurrentStep("name");
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: "bot",
            text: "Great choice. May I have your name?",
            timestamp: timeNow,
          },
        ]);
        break;
      }

      case "name": {
        setLeadData((prev) => ({ ...prev, name: val }));
        setCurrentStep("phone");
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: "bot",
            text: `Thanks, ${val.split(/\s+/)[0]}. What is your WhatsApp or phone number?`,
            timestamp: timeNow,
          },
        ]);
        break;
      }

      case "phone": {
        const refNumber = `RM-${Math.floor(100000 + Math.random() * 900000)}`;
        const updatedLead: LeadData = {
          ...leadData,
          phone: val,
          reference: refNumber,
        };

        setLeadData(updatedLead);
        setCurrentStep("confirmed");

        // Log lead to email backend in background
        fetch("/api/consultation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source: "chat",
            reference: refNumber,
            propertyType: updatedLead.service,
            location: "Dubai",
            meetingFormat: "WhatsApp Chat Lead",
            flexible: true,
            preferredTimingText: "Requested via Fast Chat (WhatsApp)",
            durationMinutes: 45,
            fullName: updatedLead.name,
            phone: updatedLead.phone,
            email: "",
            notes: "Submitted via quick Chat With Us widget.",
          }),
        }).catch((err) => {
          console.error("Failed to send chat lead email:", err);
        });

        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: "bot",
            text: `Thank you, ${updatedLead.name.split(/\s+/)[0]}. Tap below to continue your chat directly on WhatsApp with our team.`,
            timestamp: timeNow,
            isSummary: true,
          },
        ]);
        break;
      }

      case "confirmed":
        break;
    }
  };

  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isTyping) return;
    processAnswer(inputValue);
  };

  const getInputPlaceholder = () => {
    switch (currentStep) {
      case "service":
        return "Pick a service above or type...";
      case "name":
        return "Your name...";
      case "phone":
        return "WhatsApp / mobile number...";
      case "confirmed":
        return "Ready for WhatsApp";
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hello RichMan Interiors, I'd like to discuss a project.\nService: ${leadData.service || "Interior Design"}\nName: ${leadData.name}\nPhone: ${leadData.phone}\nRef: ${leadData.reference || "Web Chat"}`
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

  return (
    <>
      {/* ================= 1. ROUND WIDGET & 7-SECOND NOTIFICATION ================= */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-auto">
        {notificationVisible && !isOpen && (
          <div
            role="status"
            className="mb-3 flex items-center gap-2.5 rounded-full bg-white border border-[#BE9B59]/60 pl-4 pr-2.5 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.15)] transition-all duration-300 animate-in fade-in slide-in-from-bottom-2 select-none"
          >
            <button
              type="button"
              onClick={handleOpenChat}
              className="font-sans text-xs font-semibold text-[#171816] hover:text-[#BE9B59] transition-colors whitespace-nowrap cursor-pointer text-left"
            >
              Chat With Us Now!
            </button>

            <button
              type="button"
              onClick={() => setNotificationVisible(false)}
              className="text-stone-400 hover:text-stone-800 transition-colors p-1 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {!isOpen && (
          <button
            type="button"
            onClick={handleOpenChat}
            aria-label="Open RichMan Interiors Quick Chat"
            className="group relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-white border-2 border-[#BE9B59] shadow-[0_10px_30px_rgba(0,0,0,0.18)] transition-all duration-300 hover:scale-105 hover:border-[#a88647] hover:shadow-[0_12px_35px_rgba(190,155,89,0.3)] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BE9B59]"
          >
            <div className="relative h-9 w-9 sm:h-10 sm:w-10 flex items-center justify-center">
              <Image
                src="/images/RM Interior - Logo Icon .png"
                alt="RichMan Interiors"
                fill
                sizes="64px"
                priority
                className="object-contain p-0.5 transition-transform duration-300 group-hover:scale-110"
              />
            </div>
          </button>
        )}
      </div>

      {/* ================= 2. FAST CHAT MODAL WINDOW ================= */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="RichMan Interiors Quick Chat"
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex w-[calc(100vw-2rem)] sm:w-[390px] max-w-[390px] h-[520px] max-h-[85vh] flex-col rounded-2xl bg-white border border-[#BE9B59]/40 shadow-[0_20px_60px_rgba(0,0,0,0.2)] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        >
          {/* Header */}
          <div className="relative flex items-center justify-between border-b border-deep-charcoal/10 bg-[#FAF8F5] px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="relative h-9 w-9 rounded-full bg-white border border-[#BE9B59]/40 p-1 flex items-center justify-center shadow-xs">
                <Image
                  src="/images/RM Interior - Logo Icon .png"
                  alt="RichMan Interiors Emblem"
                  width={24}
                  height={24}
                  className="object-contain"
                />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif text-base font-medium tracking-wide text-deep-charcoal">
                    RichMan Interiors
                  </h3>
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-emerald-700 uppercase tracking-wider">
                    WhatsApp
                  </span>
                </div>
                <p className="font-sans text-xs text-deep-charcoal/60">
                  Quick Inquiry · Under 30 sec
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleResetChat}
                title="Start over"
                className="p-1.5 rounded-full text-deep-charcoal/50 hover:text-[#BE9B59] hover:bg-black/5 transition-colors"
                aria-label="Reset chat"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>

              <button
                type="button"
                onClick={handleCloseChat}
                title="Minimize chat"
                className="p-1.5 rounded-full text-deep-charcoal/50 hover:text-deep-charcoal hover:bg-black/5 transition-colors"
                aria-label="Close chat"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </div>

          {/* 3-Step Progress Bar */}
          <div className="h-0.5 w-full bg-deep-charcoal/5">
            <div
              className="h-full bg-gradient-to-r from-[#BE9B59] to-[#d3b06e] transition-all duration-500"
              style={{
                width:
                  currentStep === "service"
                    ? "25%"
                    : currentStep === "name"
                      ? "55%"
                      : currentStep === "phone"
                        ? "85%"
                        : "100%",
              }}
            />
          </div>

          {/* Message Thread */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-none bg-white">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs ${msg.sender === "user"
                      ? "bg-[#BE9B59] text-[#171816] font-medium rounded-tr-sm"
                      : "bg-[#F7F5F0] border border-deep-charcoal/10 text-deep-charcoal rounded-tl-sm"
                    }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {msg.isSummary && leadData.reference && (
                    <div className="mt-3.5 pt-3 border-t border-deep-charcoal/15 space-y-1.5 font-sans text-xs">
                      <div className="flex justify-between gap-4 text-deep-charcoal/65">
                        <span>Service</span>
                        <span className="font-semibold text-deep-charcoal text-right">{leadData.service}</span>
                      </div>
                      <div className="flex justify-between gap-4 text-deep-charcoal/65">
                        <span>Name</span>
                        <span className="font-semibold text-deep-charcoal text-right">{leadData.name}</span>
                      </div>
                      <div className="flex justify-between gap-4 text-deep-charcoal/65">
                        <span>Phone</span>
                        <span className="font-semibold text-deep-charcoal text-right">{leadData.phone}</span>
                      </div>

                      <div className="pt-3 flex flex-col gap-2">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors shadow-xs"
                        >
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                            <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.694.06-2.115-.527-1.745-.722-2.883-2.484-2.97-2.6-.086-.115-.712-.947-.712-1.808 0-.861.452-1.285.613-1.459.161-.174.351-.217.469-.217.117 0 .235.001.338.006.109.005.253-.042.396.3.144.348.491 1.196.534 1.283.043.087.072.19.014.305-.058.115-.087.189-.173.289-.087.101-.183.226-.262.304-.087.087-.177.181-.076.355.101.174.449.741.963 1.2 1.033.921 1.488.948 1.701 1.053.213.106.338.087.462-.058.125-.145.535-.623.679-.838.144-.217.288-.174.49-.101.202.072 1.281.604 1.501.713.22.109.366.163.419.255.053.093.053.541-.091.946z" />
                          </svg>
                          <span>Continue on WhatsApp</span>
                        </a>

                        <a
                          href={`tel:${PHONE_NUMBER}`}
                          className="flex items-center justify-center gap-2 rounded-lg border border-deep-charcoal/20 bg-white px-4 py-2 text-xs font-semibold text-deep-charcoal hover:bg-black/5 transition-colors shadow-xs"
                        >
                          <span>Call {PHONE_DISPLAY}</span>
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                <span className="mt-1 text-[10px] text-deep-charcoal/45 px-1 font-sans">
                  {msg.timestamp}
                </span>

                {msg.sender === "bot" &&
                  msg.options &&
                  msg.id ===
                  [...messages].reverse().find((m) => m.sender === "bot")?.id &&
                  currentStep !== "confirmed" && (
                    <div className="mt-2 flex flex-col gap-1.5 w-full max-w-[92%]">
                      {msg.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => processAnswer(opt)}
                          className="flex items-center justify-between w-full rounded-xl border border-deep-charcoal/15 bg-white px-3.5 py-2.5 text-xs font-medium text-deep-charcoal hover:border-[#BE9B59] hover:bg-[#FAF8F5] hover:text-[#171816] transition-all duration-200 active:scale-[0.99] text-left shadow-xs cursor-pointer group"
                        >
                          <span className="leading-snug">{opt}</span>
                          <svg
                            className="w-3.5 h-3.5 text-deep-charcoal/30 group-hover:text-[#BE9B59] transition-colors shrink-0 ml-2"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-1.5 rounded-2xl bg-[#F7F5F0] border border-deep-charcoal/10 px-4 py-3 w-16">
                <span className="h-1.5 w-1.5 rounded-full bg-[#BE9B59] animate-bounce [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#BE9B59] animate-bounce [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#BE9B59] animate-bounce" />
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input & Direct WhatsApp Footer */}
          <div className="border-t border-deep-charcoal/10 bg-[#FAF8F5] p-3">
            {inputError && (
              <p className="mb-2 px-1 text-xs text-rose-600 font-sans animate-in fade-in">
                {inputError}
              </p>
            )}

            {currentStep === "confirmed" ? (
              <div className="flex items-center justify-between gap-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 text-center rounded-full bg-emerald-600 px-4 py-2 font-sans text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
                >
                  Open WhatsApp Chat
                </a>
                <button
                  type="button"
                  onClick={handleResetChat}
                  className="rounded-full border border-deep-charcoal/20 bg-white px-4 py-2 font-sans text-xs font-medium text-deep-charcoal hover:border-[#BE9B59] transition-colors cursor-pointer"
                >
                  Start Over
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <form onSubmit={handleInputSubmit} className="flex items-center gap-2">
                  <input
                    ref={inputRef}
                    type={currentStep === "phone" ? "tel" : "text"}
                    value={inputValue}
                    onChange={(e) => {
                      setInputValue(e.target.value);
                      if (inputError) setInputError("");
                    }}
                    placeholder={getInputPlaceholder()}
                    className="flex-1 rounded-xl bg-white border border-deep-charcoal/20 px-3.5 py-2.5 font-sans text-xs text-deep-charcoal placeholder:text-deep-charcoal/45 focus:border-[#BE9B59] focus:outline-none transition-colors shadow-xs"
                  />
                  <button
                    type="submit"
                    disabled={!inputValue.trim() || isTyping}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#BE9B59] text-[#171816] hover:bg-[#d3b06e] disabled:opacity-30 disabled:hover:bg-[#BE9B59] transition-all cursor-pointer shadow-xs"
                    aria-label="Send message"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                    </svg>
                  </button>
                </form>

                <div className="flex items-center justify-between px-1 text-[11px] font-sans text-deep-charcoal/55">
                  <span>Step {currentStep === "service" ? "1" : currentStep === "name" ? "2" : "3"} of 3</span>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-emerald-700 hover:underline"
                  >
                    Skip &rarr; WhatsApp directly
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
