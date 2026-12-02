"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const THANK_YOU_HERO_BG =
  "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=2400&q=85";

const PHONE_DISPLAY = "+971 52 193 4887";
const PHONE_LINK = "tel:+971521934887";
const EMAIL_ADDRESS = "info@richmaninterior.ae";
const EMAIL_LINK = "mailto:info@richmaninterior.ae";

export const THANK_YOU_STORAGE_KEY = "rm_thank_you_payload";

export interface ThankYouPayload {
  type: "consultation" | "contact";
  fullName?: string;
  email?: string;
  phone?: string;
  reference?: string;
  propertyType?: string;
  location?: string | null;
  meetingFormat?: string;
  whenLabel?: string;
  flexible?: boolean;
  subject?: string;
}

function SummaryRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 border-t border-deep-charcoal/15 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <dt className="font-sans text-xs uppercase tracking-wider text-deep-charcoal/50">
        {label}
      </dt>
      <dd className="font-sans text-sm font-medium text-deep-charcoal sm:text-right">
        {children}
      </dd>
    </div>
  );
}

export default function ThankYouPage() {
  const searchParams = useSearchParams();
  const queryType = searchParams.get("type");
  const [payload, setPayload] = useState<ThankYouPayload | null>(null);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(THANK_YOU_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as ThankYouPayload;
      if (!queryType || parsed.type === queryType) {
        setPayload(parsed);
      }
    } catch {
      // Ignore storage read errors
    }
  }, [queryType]);

  const activeType: "consultation" | "contact" =
    queryType === "consultation" || payload?.type === "consultation"
      ? "consultation"
      : "contact";

  const isConsultation = activeType === "consultation";
  const firstName = payload?.fullName?.trim().split(/\s+/)[0] || "";

  const kicker = isConsultation ? "Request received" : "Message sent";
  const subtitle = isConsultation
    ? payload?.flexible
      ? "Your consultation request has been received and a confirmation email has been sent to your inbox. Our senior design team will call you within one business day to arrange a suitable time."
      : "Your consultation request has been received and a confirmation email has been sent to your inbox. Our senior design team will confirm your session within one business day."
    : "Thank you for reaching out to RichMan Interiors. We have received your message, sent a confirmation to your inbox, and a member of our team will respond within four business hours.";

  return (
    <main className="bg-white text-deep-charcoal selection:bg-champagne-gold selection:text-deep-charcoal">
      <style>{`
        @keyframes lineIn { from { transform: translateY(110%); } }
        @keyframes stepIn { from { opacity: 0; transform: translateY(12px); } }
        @media (prefers-reduced-motion: no-preference) {
          .line-in { animation: lineIn 1.05s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d, 0ms); }
          .step-in { animation: stepIn .55s cubic-bezier(.22,1,.36,1) both; }
        }
      `}</style>

      {/* ============ 1. EDITORIAL HERO ============ */}
      <section
        data-theme="dark"
        aria-labelledby="thank-you-heading"
        className="relative isolate overflow-hidden px-6 pb-20 pt-36 sm:px-10 sm:pb-28 sm:pt-44 lg:px-16 lg:pb-32 lg:pt-52 text-warm-ivory [text-shadow:0_2px_28px_rgba(0,0,0,0.45)]"
      >
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <Image
            src={THANK_YOU_HERO_BG}
            alt="RichMan Interiors Dubai"
            fill
            priority
            quality={90}
            sizes="100vw"
            className="object-cover object-center"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black/60" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1400px]">
          <p className="flex items-center gap-2.5 font-sans text-sm text-warm-ivory/85">
            <span className="h-2 w-2 rounded-full bg-champagne-gold" />
            {kicker}
          </p>

          <h1
            id="thank-you-heading"
            className="mt-8 font-serif text-[clamp(44px,7vw,116px)] font-light uppercase leading-[0.96] tracking-tight text-warm-ivory"
          >
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="line-in block" style={{ "--d": "100ms" } as React.CSSProperties}>
                Thank you{firstName ? `,` : "."}
              </span>
            </span>
            {firstName && (
              <span className="block overflow-hidden pb-[0.08em] lg:ml-[6vw]">
                <span className="line-in block text-champagne-gold" style={{ "--d": "220ms" } as React.CSSProperties}>
                  {firstName}.
                </span>
              </span>
            )}
          </h1>

          <p className="mt-8 max-w-2xl font-sans text-base leading-relaxed text-warm-ivory/85 sm:text-lg">
            {subtitle}
          </p>
        </div>
      </section>

      {/* ============ 2. SUBMISSION DETAILS & NEXT STEPS ============ */}
      <section
        data-theme="light"
        aria-label="Confirmation summary"
        className="bg-white px-6 py-20 sm:px-10 lg:px-16 lg:py-28"
      >
        <div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-12 lg:gap-16 items-start">
          {/* Summary & Actions */}
          <div className="step-in lg:col-span-7">
            {payload?.reference && (
              <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-champagne-gold/40 bg-[#FAF8F5] px-5 py-2 font-sans text-xs uppercase tracking-[0.18em] text-deep-charcoal">
                <span className="h-1.5 w-1.5 rounded-full bg-champagne-gold" />
                <span>Reference:</span>
                <strong className="font-semibold tracking-wider">{payload.reference}</strong>
              </div>
            )}

            <h2 className="font-serif text-3xl font-light leading-tight sm:text-4xl">
              {isConsultation ? "Your consultation summary" : "Your inquiry summary"}
            </h2>
            <p className="mt-3 font-sans text-sm leading-relaxed text-deep-charcoal/65">
              {isConsultation
                ? "A copy of your booking details has been dispatched to your email address."
                : "A copy of your inquiry has been dispatched to your email address."}
            </p>

            {payload ? (
              <dl className="mt-8 border-b border-deep-charcoal/15">
                {isConsultation ? (
                  <>
                    {payload.propertyType && (
                      <SummaryRow label="Project">
                        {payload.propertyType}
                        {payload.location ? `, ${payload.location}` : ""}
                      </SummaryRow>
                    )}
                    {payload.meetingFormat && (
                      <SummaryRow label="Meeting">{payload.meetingFormat}</SummaryRow>
                    )}
                    {payload.whenLabel && <SummaryRow label="When">{payload.whenLabel}</SummaryRow>}
                    {(payload.fullName || payload.phone) && (
                      <SummaryRow label="Contact">
                        {[payload.fullName, payload.phone].filter(Boolean).join(", ")}
                      </SummaryRow>
                    )}
                    {payload.email && <SummaryRow label="Email">{payload.email}</SummaryRow>}
                  </>
                ) : (
                  <>
                    {payload.fullName && <SummaryRow label="Name">{payload.fullName}</SummaryRow>}
                    {payload.email && <SummaryRow label="Email">{payload.email}</SummaryRow>}
                    {payload.phone && <SummaryRow label="Phone">{payload.phone}</SummaryRow>}
                    {payload.subject && <SummaryRow label="Subject">{payload.subject}</SummaryRow>}
                  </>
                )}
              </dl>
            ) : (
              <div className="mt-8 border-y border-deep-charcoal/15 py-6 font-sans text-sm leading-relaxed text-deep-charcoal/70">
                Your submission has been logged with our Dubai studio team. Please check your inbox
                for confirmation details.
              </div>
            )}

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
              <Link
                href="/"
                className="inline-flex items-center gap-3 rounded-full bg-deep-charcoal px-8 py-4 font-sans text-sm font-medium text-warm-ivory transition-colors duration-300 hover:bg-champagne-gold hover:text-deep-charcoal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-gold"
              >
                <span>Back to home</span>
              </Link>

              <Link
                href={isConsultation ? "/consultation" : "/contact"}
                className="font-sans text-sm text-deep-charcoal/75 underline-offset-4 transition-colors hover:text-deep-charcoal hover:underline"
              >
                {isConsultation ? "Request another consultation" : "Send another message"}
              </Link>

              <Link
                href="/portfolio"
                className="font-sans text-sm text-deep-charcoal/75 underline-offset-4 transition-colors hover:text-champagne-gold hover:underline"
              >
                Explore portfolio
              </Link>
            </div>
          </div>

          {/* Direct Contact Card */}
          <aside className="lg:col-span-5">
            <div className="rounded-2xl border border-deep-charcoal/15 bg-[#FAF8F5] p-8 sm:p-10">
              <p className="flex items-center gap-2 font-sans text-xs uppercase tracking-[0.2em] text-champagne-gold font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-champagne-gold" />
                Need immediate assistance?
              </p>

              <h3 className="mt-4 font-serif text-3xl font-light leading-tight text-deep-charcoal">
                Speak directly with our Dubai team
              </h3>

              <dl className="mt-8 space-y-6 border-t border-deep-charcoal/15 pt-6 font-sans text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-deep-charcoal/50">
                    Phone &amp; WhatsApp
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={PHONE_LINK}
                      className="font-serif text-2xl text-deep-charcoal transition-colors hover:text-champagne-gold"
                    >
                      {PHONE_DISPLAY}
                    </a>
                  </dd>
                </div>

                <div>
                  <dt className="text-xs uppercase tracking-wider text-deep-charcoal/50">
                    Email
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={EMAIL_LINK}
                      className="text-base font-medium text-deep-charcoal transition-colors hover:text-champagne-gold"
                    >
                      {EMAIL_ADDRESS}
                    </a>
                  </dd>
                </div>

                <div>
                  <dt className="text-xs uppercase tracking-wider text-deep-charcoal/50">
                    Atelier Address
                  </dt>
                  <dd className="mt-1.5 leading-relaxed text-deep-charcoal/80">
                    The Tower Plaza Hotel - Office 2004 &amp; 2003A,
                    <br />
                    Sheikh Zayed Rd, Trade Center First, Dubai, UAE
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
