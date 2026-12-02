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

interface ConsultationBody {
  source?: "page" | "chat";
  reference?: string;
  propertyType?: string;
  location?: string | null;
  meetingFormat?: string;
  flexible?: boolean;
  preferredDate?: string | null;
  preferredTime?: string | null;
  preferredTimingText?: string | null;
  durationMinutes?: number;
  fullName?: string;
  email?: string;
  phone?: string;
  notes?: string;
}

function formatPreferredDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

function formatTime12(time24: string): string {
  const [hStr, mStr] = time24.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ConsultationBody;

    const source = body.source === "chat" ? "chat" : "page";
    const fullName = (body.fullName ?? "").trim();
    const email = (body.email ?? "").trim();
    const phone = (body.phone ?? "").trim();
    const propertyType = (body.propertyType ?? "").trim() || "Not specified";
    const location = (body.location ?? "").trim() || "Not specified";
    const meetingFormat = (body.meetingFormat ?? "").trim() || "Not specified";
    const flexible = Boolean(body.flexible);
    const preferredDate = (body.preferredDate ?? "").trim();
    const preferredTime = (body.preferredTime ?? "").trim();
    const preferredTimingText = (body.preferredTimingText ?? "").trim();
    const durationMinutes = Number(body.durationMinutes) || 45;
    const notes = (body.notes ?? "").trim();

    if (!fullName || !phone || (source === "page" && !email)) {
      return NextResponse.json(
        { error: "Please complete your name, email address, and phone number." },
        { status: 400 }
      );
    }

    if (email && !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!flexible && !preferredTimingText && (!preferredDate || !preferredTime)) {
      return NextResponse.json(
        { error: "Please choose a preferred date and time, or select flexible timing." },
        { status: 400 }
      );
    }

    const customRef = (body.reference ?? "").trim();
    const reference = customRef || `RM-${Math.floor(100000 + Math.random() * 900000)}`;
    const timingSummary = preferredTimingText
      ? preferredTimingText
      : flexible
        ? "Flexible — Client requested a call to arrange a suitable time"
        : `${formatPreferredDate(preferredDate)} at ${formatTime12(preferredTime)} (${durationMinutes} min)`;
    const submittedAt = formatDubaiTimestamp();

    const adminRows: EmailRow[] = [
      { label: "Client Name", value: fullName },
      {
        label: "Email Address",
        value: email || "Not provided (WhatsApp preferred)",
        href: email ? `mailto:${email}` : undefined,
      },
      { label: "Phone / WhatsApp", value: phone, href: `tel:${phone.replace(/\s+/g, "")}` },
      { label: "Project Scope", value: propertyType },
      { label: "Community / Location", value: location },
      { label: "Meeting Format", value: meetingFormat },
      { label: "Preferred Timing", value: timingSummary },
      { label: "Received (Dubai)", value: submittedAt },
    ];

    const transporter = createTransporter();
    const { to: companyEmail } = getMailConfig();
    const replyAddress = companyEmail || "info@richmaninterior.ae";

    // 1. Send internal notification to RichMan Interiors
    await sendMail(
      {
        subject: `Consultation Request [${reference}] — ${fullName}`,
        text: [
          "NEW CONSULTATION REQUEST — RICHMAN INTERIORS",
          `Reference: ${reference}`,
          "",
          ...adminRows.map((r) => `${r.label}: ${r.value}`),
          notes ? `\nClient Notes:\n${notes}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
        html: buildBrandedEmailHtml({
          kicker: "Internal Booking Notification",
          title: "New Design Consultation Request",
          reference,
          intro: `A new consultation request has been submitted by ${fullName} via richmaninterior.ae.`,
          sectionTitle: "Client & Session Details",
          rows: adminRows,
          messageTitle: "Client Project Notes",
          messageBody: notes,
          cta: email
            ? {
              label: `Reply to ${fullName.split(/\s+/)[0] || "Client"}`,
              href: `mailto:${email}?subject=${encodeURIComponent(`Re: RichMan Interiors Consultation [${reference}]`)}`,
            }
            : {
              label: `Call ${fullName.split(/\s+/)[0] || "Client"}`,
              href: `tel:${phone.replace(/\s+/g, "")}`,
            },
          signature: false,
          footnote: "RichMan Interiors Internal Notification • richmaninterior.ae",
        }),
        replyTo: email || undefined,
      },
      transporter
    );

    // 2. Send confirmation back to the client when an email address was entered
    let clientConfirmationSent = false;
    if (email) {
      const firstName = fullName.split(/\s+/)[0] || fullName;
      const clientRows: EmailRow[] = [
        { label: "Project Scope", value: propertyType },
        { label: "Location", value: location },
        { label: "Meeting Format", value: meetingFormat },
        {
          label: "Preferred Timing",
          value: preferredTimingText
            ? preferredTimingText
            : flexible
              ? "Flexible — Our team will contact you to schedule"
              : timingSummary,
        },
      ];
      const clientIntro =
        "Thank you for booking a design consultation with RichMan Interiors. We have received your details and our senior design team will reach out within one business day to confirm your session.";

      try {
        await sendMail(
          {
            to: email,
            replyTo: replyAddress,
            subject: `Consultation Request Confirmed [${reference}] — RichMan Interiors`,
            text: [
              `Dear ${firstName},`,
              "",
              clientIntro,
              "",
              `Reference Number: ${reference}`,
              ...clientRows.map((r) => `${r.label}: ${r.value}`),
              notes ? `\nYour Notes:\n${notes}` : "",
              "",
              "What Happens Next:",
              "1. A senior designer will review your project scope and brief.",
              "2. We will confirm your session via phone, WhatsApp, or email within one business day.",
              "3. During our 45-minute session, we will discuss layout possibilities, materials, timeline, and budget.",
              "",
              "RichMan Interiors",
              "The Tower Plaza Hotel — Office 2004 & 2003A, Sheikh Zayed Rd, Trade Center First, Dubai, UAE",
              "Phone / WhatsApp: +971 52 193 4887 | Email: info@richmaninterior.ae",
            ]
              .filter(Boolean)
              .join("\n"),
            html: buildBrandedEmailHtml({
              kicker: "Consultation Confirmation",
              title: "Your Session Request Is Received",
              reference,
              greeting: `Dear ${firstName},`,
              intro: clientIntro,
              sectionTitle: "Booking Summary",
              rows: clientRows,
              messageTitle: "Your Submitted Notes",
              messageBody: notes,
              nextSteps: [
                "A senior designer reviews your project brief and requirements.",
                "We confirm your consultation via phone, WhatsApp, or email within one business day.",
                "During your 45-minute consultation, we discuss spatial concept, curated materials, timelines, and budget.",
              ],
              cta: {
                label: "Visit RichMan Interiors",
                href: "https://richmaninterior.ae",
              },
              signature: true,
              footnote:
                "You are receiving this confirmation because a consultation was requested using your email address on richmaninterior.ae.",
            }),
          },
          transporter
        );
        clientConfirmationSent = true;
      } catch (replyErr) {
        console.warn("[api/consultation] Client confirmation email failed:", replyErr);
      }
    }

    return NextResponse.json({ ok: true, reference, clientConfirmationSent });
  } catch (err) {
    console.error("[api/consultation] Failed to send email:", err);
    return NextResponse.json(
      { error: "Unable to send your consultation request right now. Please try again shortly." },
      { status: 500 }
    );
  }
}
