import nodemailer, { type Transporter } from "nodemailer";

export interface SendMailOptions {
  to?: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

export interface EmailRow {
  label: string;
  value: string;
  href?: string;
}

export interface BrandedEmailOptions {
  kicker: string;
  title: string;
  reference?: string;
  greeting?: string;
  intro?: string;
  sectionTitle?: string;
  rows: EmailRow[];
  messageTitle?: string;
  messageBody?: string;
  nextSteps?: string[];
  cta?: {
    label: string;
    href: string;
  };
  signature?: boolean;
  footnote?: string;
}

function cleanEnvValue(value: string | undefined): string {
  if (!value) return "";
  return value.replace(/\s+#.*$/, "").trim();
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getMailConfig() {
  const host = cleanEnvValue(process.env.SMTP_HOST) || "smtp.gmail.com";
  const port = Number(cleanEnvValue(process.env.SMTP_PORT) || "587");
  const secureEnv = cleanEnvValue(process.env.SMTP_SECURE).toLowerCase();
  const secure = secureEnv === "true" || (secureEnv !== "false" && port === 465);
  const user = cleanEnvValue(process.env.SMTP_USER);
  const pass = cleanEnvValue(process.env.SMTP_PASS);
  const to =
    cleanEnvValue(process.env.MAIL_TO) ||
    cleanEnvValue(process.env.SMTP_TO) ||
    user;
  const from =
    cleanEnvValue(process.env.MAIL_FROM) ||
    (user ? `"RichMan Interiors" <${user}>` : "");

  return { host, port, secure, user, pass, to, from };
}

export function createTransporter() {
  const { host, port, secure, user, pass } = getMailConfig();

  if (!user || !pass) {
    throw new Error(
      "Missing SMTP_USER or SMTP_PASS environment variables for mail delivery."
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
  });
}

export function buildBrandedEmailHtml({
  kicker,
  title,
  reference,
  greeting,
  intro,
  sectionTitle,
  rows,
  messageTitle,
  messageBody,
  nextSteps,
  cta,
  signature = true,
  footnote,
}: BrandedEmailOptions): string {
  const rowsHtml = rows
    .map((row, idx) => {
      const borderBottom =
        idx === rows.length - 1 ? "none" : "1px solid #EAE4DA";
      const safeVal = escapeHtml(row.value);
      const valContent = row.href
        ? `<a href="${escapeHtml(row.href)}" style="color:#171816;text-decoration:none;border-bottom:1px solid #BE9B59;">${safeVal}</a>`
        : safeVal;

      return `
        <tr>
          <td style="padding:11px 0;border-bottom:${borderBottom};color:#757067;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:0.6px;text-transform:uppercase;width:175px;vertical-align:top;">
            ${escapeHtml(row.label)}
          </td>
          <td style="padding:11px 0 11px 16px;border-bottom:${borderBottom};color:#171816;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;font-weight:500;vertical-align:top;">
            ${valContent}
          </td>
        </tr>`;
    })
    .join("");

  const referenceHtml = reference
    ? `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0 0;background:#FAF8F5;border-left:3px solid #BE9B59;border-radius:2px;">
        <tr>
          <td style="padding:12px 16px;font-family:Arial,Helvetica,sans-serif;">
            <span style="font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#757067;display:block;">Reference Number</span>
            <span style="font-size:16px;font-weight:700;letter-spacing:1px;color:#171816;margin-top:3px;display:inline-block;">${escapeHtml(reference)}</span>
          </td>
        </tr>
      </table>`
    : "";

  const greetingHtml = greeting
    ? `<p style="margin:22px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:18px;line-height:1.4;color:#171816;">${escapeHtml(greeting)}</p>`
    : "";

  const introHtml = intro
    ? `<p style="margin:12px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.7;color:#46433E;white-space:pre-line;">${escapeHtml(intro)}</p>`
    : "";

  const sectionHeadingHtml = sectionTitle
    ? `<p style="margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#BE9B59;font-weight:700;">${escapeHtml(sectionTitle)}</p>`
    : "";

  const messageHtml =
    messageBody && messageBody.trim().length > 0
      ? `
        <div style="margin:24px 0 0;padding:18px 20px;background:#FAF8F5;border:1px solid #EAE4DA;border-radius:4px;">
          <p style="margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#757067;font-weight:700;">
            ${escapeHtml(messageTitle || "Notes & Details")}
          </p>
          <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.7;color:#171816;white-space:pre-line;">
            ${escapeHtml(messageBody)}
          </p>
        </div>`
      : "";

  const nextStepsHtml =
    nextSteps && nextSteps.length > 0
      ? `
        <div style="margin:24px 0 0;padding:18px 20px;border:1px solid #EAE4DA;border-radius:4px;background:#FFFFFF;">
          <p style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#BE9B59;font-weight:700;">
            What Happens Next
          </p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${nextSteps
        .map(
          (step, i) => `
              <tr>
                <td style="padding:4px 10px 4px 0;vertical-align:top;width:22px;font-family:Georgia,'Times New Roman',serif;font-size:13px;color:#BE9B59;">0${i + 1}.</td>
                <td style="padding:4px 0;vertical-align:top;font-family:Arial,Helvetica,sans-serif;font-size:13.5px;line-height:1.6;color:#46433E;">${escapeHtml(step)}</td>
              </tr>`
        )
        .join("")}
          </table>
        </div>`
      : "";

  const ctaHtml = cta
    ? `
      <div style="margin:26px 0 0;">
        <a href="${escapeHtml(cta.href)}" style="display:inline-block;background:#171816;color:#FAF8F5;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1.6px;text-transform:uppercase;font-weight:600;padding:13px 26px;border-radius:999px;border:1px solid #171816;">
          ${escapeHtml(cta.label)}
        </a>
      </div>`
    : "";

  const signatureHtml = signature
    ? `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF8F5;border-top:1px solid #EAE4DA;">
        <tr>
          <td style="padding:24px 32px;font-family:Arial,Helvetica,sans-serif;">
            <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:16px;color:#171816;letter-spacing:0.5px;">
              RichMan Interiors
            </p>
            <p style="margin:5px 0 0;font-size:12.5px;line-height:1.6;color:#6B675E;">
              The Tower Plaza Hotel — Office 2004 &amp; 2003A, Sheikh Zayed Rd, Trade Center First, Dubai, UAE
            </p>
            <p style="margin:8px 0 0;font-size:12.5px;line-height:1.6;color:#6B675E;">
              <a href="tel:+971521934887" style="color:#171816;text-decoration:none;">+971 52 193 4887</a>
              <span style="color:#C9C1B3;padding:0 8px;">|</span>
              <a href="mailto:info@richmaninterior.ae" style="color:#171816;text-decoration:none;">info@richmaninterior.ae</a>
              <span style="color:#C9C1B3;padding:0 8px;">|</span>
              <a href="https://richmaninterior.ae" style="color:#9E7D3F;text-decoration:none;">richmaninterior.ae</a>
            </p>
          </td>
        </tr>
      </table>`
    : "";

  const footnoteHtml = footnote
    ? `<p style="max-width:640px;margin:16px auto 0;font-family:Arial,Helvetica,sans-serif;font-size:11.5px;line-height:1.5;color:#8A857C;text-align:center;">${escapeHtml(footnote)}</p>`
    : "";

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F4F0E8;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F4F0E8;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background-color:#FFFFFF;border:1px solid #E6DFD3;border-radius:6px;overflow:hidden;">
          <!-- Brand Header -->
          <tr>
            <td style="background-color:#171816;padding:28px 32px;text-align:left;">
              <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:21px;font-weight:400;letter-spacing:6px;color:#FAF8F5;text-transform:uppercase;">
                RICHMAN
              </p>
              <p style="margin:5px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:9.5px;letter-spacing:3.6px;color:#BE9B59;text-transform:uppercase;">
                INTERIORS &nbsp;&bull;&nbsp; DUBAI
              </p>
            </td>
          </tr>
          <tr>
            <td style="height:3px;background-color:#BE9B59;font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding:32px 32px 28px;">
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#BE9B59;font-weight:700;">
                ${escapeHtml(kicker)}
              </p>
              <h1 style="margin:8px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.22;font-weight:400;color:#171816;">
                ${escapeHtml(title)}
              </h1>

              ${referenceHtml}
              ${greetingHtml}
              ${introHtml}

              <div style="margin:26px 0 0;padding-top:20px;border-top:1px solid #EAE4DA;">
                ${sectionHeadingHtml}
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  ${rowsHtml}
                </table>
              </div>

              ${messageHtml}
              ${nextStepsHtml}
              ${ctaHtml}
            </td>
          </tr>

          <!-- Footer Signature -->
          <tr>
            <td>
              ${signatureHtml}
            </td>
          </tr>
        </table>
        ${footnoteHtml}
      </td>
    </tr>
  </table>
</body>
</html>`.trim();
}

export async function sendMail(
  { to: customTo, subject, text, html, replyTo }: SendMailOptions,
  existingTransporter?: Transporter
) {
  const { to: defaultTo, from } = getMailConfig();
  const recipient = customTo || defaultTo;

  if (!recipient || !from) {
    throw new Error("Missing mail recipient or sender address.");
  }

  const transporter = existingTransporter ?? createTransporter();

  return transporter.sendMail({
    from,
    to: recipient,
    replyTo,
    subject,
    text,
    html,
  });
}

export function formatDubaiTimestamp(): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dubai",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());
}
