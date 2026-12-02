import { NextResponse } from "next/server";
import {
  buildBrandedEmailHtml,
  createTransporter,
  formatDubaiTimestamp,
  getMailConfig,
  sendMail,
  type EmailRow,
} from "@/lib/mailer";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ContactBody {
  fullName?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ContactBody;

    const fullName = (body.fullName ?? "").trim();
    const email = (body.email ?? "").trim();
    const phone = (body.phone ?? "").trim();
    const subject = (body.subject ?? "").trim();
    const message = (body.message ?? "").trim();

    if (!fullName || !email || !message) {
      return NextResponse.json(
        { error: "Please fill in your name, email address, and message." },
        { status: 400 }
      );
    }

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const submittedAt = formatDubaiTimestamp();
    const displaySubject = subject || "General Inquiry";

    const adminRows: EmailRow[] = [
      { label: "Client Name", value: fullName },
      { label: "Email Address", value: email, href: `mailto:${email}` },
      {
        label: "Phone / WhatsApp",
        value: phone || "Not provided",
        href: phone ? `tel:${phone.replace(/\s+/g, "")}` : undefined,
      },
      { label: "Subject", value: displaySubject },
      { label: "Received (Dubai)", value: submittedAt },
    ];

    const transporter = createTransporter();
    const { to: companyEmail } = getMailConfig();
    const replyAddress = companyEmail || "info@richmaninterior.ae";

    // 1. Send internal notification to RichMan Interiors
    await sendMail(
      {
        subject: `Contact Inquiry — ${subject || fullName}`,
        text: [
          "NEW CLIENT INQUIRY — RICHMAN INTERIORS",
          "",
          ...adminRows.map((r) => `${r.label}: ${r.value}`),
          "",
          "Message:",
          message,
        ].join("\n"),
        html: buildBrandedEmailHtml({
          kicker: "Website Contact Form",
          title: "New Client Inquiry",
          intro: `You have received a new inquiry from ${fullName} via the RichMan Interiors contact page.`,
          sectionTitle: "Contact Details",
          rows: adminRows,
          messageTitle: "Client Message",
          messageBody: message,
          cta: {
            label: `Reply to ${fullName.split(/\s+/)[0] || "Client"}`,
            href: `mailto:${email}?subject=${encodeURIComponent(`Re: ${displaySubject} — RichMan Interiors`)}`,
          },
          signature: false,
          footnote: "RichMan Interiors Internal Notification • richmaninterior.ae",
        }),
        replyTo: email,
      },
      transporter
    );

    // 2. Send confirmation back to the client
    const firstName = fullName.split(/\s+/)[0] || fullName;
    const clientRows: EmailRow[] = [
      { label: "Subject", value: displaySubject },
      { label: "Phone / WhatsApp", value: phone || "Not provided" },
      { label: "Submitted", value: submittedAt },
    ];
    const clientIntro =
      "Thank you for contacting RichMan Interiors. We have received your inquiry and a member of our client advisory team will respond within four business hours.";

    try {
      await sendMail(
        {
          to: email,
          replyTo: replyAddress,
          subject: `Thank You for Contacting RichMan Interiors`,
          text: [
            `Dear ${firstName},`,
            "",
            clientIntro,
            "",
            ...clientRows.map((r) => `${r.label}: ${r.value}`),
            "",
            "Your Message:",
            message,
            "",
            "RichMan Interiors",
            "The Tower Plaza Hotel — Office 2004 & 2003A, Sheikh Zayed Rd, Trade Center First, Dubai, UAE",
            "Phone / WhatsApp: +971 52 193 4887 | Email: info@richmaninterior.ae",
          ].join("\n"),
          html: buildBrandedEmailHtml({
            kicker: "Inquiry Confirmation",
            title: "We Have Received Your Message",
            greeting: `Dear ${firstName},`,
            intro: clientIntro,
            sectionTitle: "Inquiry Summary",
            rows: clientRows,
            messageTitle: "Your Message",
            messageBody: message,
            nextSteps: [
              "Our client advisory team reviews your message and project requirements.",
              "A dedicated specialist replies to you directly within four business hours.",
            ],
            cta: {
              label: "Book a Consultation",
              href: "https://richmaninterior.ae/consultation",
            },
            signature: true,
            footnote:
              "You are receiving this confirmation because an inquiry was submitted using your email address on richmaninterior.ae.",
          }),
        },
        transporter
      );
    } catch (replyErr) {
      console.warn("[api/contact] Client confirmation email failed:", replyErr);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/contact] Failed to send email:", err);
    return NextResponse.json(
      { error: "Unable to send your message right now. Please try again shortly." },
      { status: 500 }
    );
  }
}
