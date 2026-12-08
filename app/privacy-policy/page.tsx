import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

const PRIVACY_HERO_BG =
  "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=2400&q=85";

export const metadata: Metadata = {
  title: "Privacy Policy | RichMan Interiors Dubai",
  description:
    "Read the Privacy Policy of RichMan Interiors. Learn how we collect, protect, and respect your personal information across our consultation, contact, and design services in Dubai, UAE.",
  keywords: [
    "RichMan Interiors Privacy Policy",
    "Privacy Policy Interior Design Dubai",
    "Personal Data Protection UAE",
  ],
};

export default function PrivacyPolicyPage() {
  return (
    <main className="bg-white text-deep-charcoal selection:bg-champagne-gold selection:text-deep-charcoal">
      {/* 1. EDITORIAL HERO */}
      <section
        data-theme="dark"
        className="relative isolate overflow-hidden px-6 pb-16 pt-36 sm:px-10 lg:px-16 lg:pb-24 lg:pt-44 border-b border-white/10 text-warm-ivory [text-shadow:0_2px_28px_rgba(0,0,0,0.4)]"
      >
        <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
          <Image
            src={PRIVACY_HERO_BG}
            alt="RichMan Interiors Dubai"
            fill
            priority
            quality={90}
            sizes="100vw"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-black/55"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1400px]">
          <div className="flex items-center gap-2.5 font-sans text-sm text-warm-ivory/85 mb-4">
            <span className="h-2 w-2 rounded-full bg-champagne-gold" />
            <span>Legal &amp; Client Discretion</span>
          </div>

          <h1 className="font-serif text-[clamp(40px,6vw,96px)] font-light uppercase leading-[0.98] tracking-tight text-warm-ivory">
            Privacy Policy
          </h1>

          <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-6 border-t border-white/15 max-w-4xl text-sm font-sans text-warm-ivory/85">
            <div>
              <span className="block text-xs uppercase tracking-wider text-warm-ivory/60">
                Effective Date
              </span>
              <span className="font-medium text-warm-ivory">December 2026</span>
            </div>

            <div>
              <span className="block text-xs uppercase tracking-wider text-warm-ivory/60">
                Jurisdiction
              </span>
              <span className="font-medium text-warm-ivory">Dubai, United Arab Emirates</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. POLICY BODY (White) */}
      <section
        data-theme="light"
        className="px-6 py-20 sm:px-10 lg:px-16 lg:py-28 max-w-[1100px] mx-auto font-sans"
      >
        <div className="space-y-14">
          {/* Section 1 */}
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-deep-charcoal mb-5">
              1. Introduction &amp; Commitment to Discretion
            </h2>
            <div className="space-y-4 text-base leading-relaxed text-deep-charcoal/80 font-light">
              <p>
                At <strong>RichMan Interiors</strong> (&ldquo;RichMan Interiors&rdquo;, &ldquo;we&rdquo;,
                &ldquo;our&rdquo;, or &ldquo;us&rdquo;), client privacy and confidentiality are central to
                our practice. This Privacy Policy explains how we collect, use, safeguard, and handle
                personal information submitted through our website (
                <Link href="/" className="underline text-deep-charcoal hover:text-champagne-gold">
                  richmaninterior.ae
                </Link>
                ) and during project consultations.
              </p>
              <p>
                We process personal information in alignment with applicable UAE data protection
                requirements, including UAE Federal Decree-Law No. 45 of 2021 regarding Personal Data
                Protection (PDPL), as well as recognized international standards of client confidentiality.
              </p>
            </div>
          </div>

          {/* Section 2 */}
          <div className="border-t border-deep-charcoal/15 pt-12">
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-deep-charcoal mb-5">
              2. Information We Collect
            </h2>
            <div className="space-y-4 text-base leading-relaxed text-deep-charcoal/80 font-light">
              <p>
                We collect only the information you voluntarily provide when booking a consultation,
                sending an inquiry, or communicating with our team, including:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong>Contact details:</strong> your full name, email address, and phone or WhatsApp number.
                </li>
                <li>
                  <strong>Project details:</strong> property community or location, service scope, preferred
                  consultation date, time, meeting format, and any architectural notes or floor-plan context you share.
                </li>
                <li>
                  <strong>Technical &amp; analytics data:</strong> basic browser, device, and page-visit telemetry
                  used to ensure site performance and security.
                </li>
              </ul>
            </div>
          </div>

          {/* Section 3 */}
          <div className="border-t border-deep-charcoal/15 pt-12">
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-deep-charcoal mb-5">
              3. How We Use Your Information
            </h2>
            <div className="space-y-4 text-base leading-relaxed text-deep-charcoal/80 font-light">
              <p>Your personal information is used strictly to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Schedule, confirm, and conduct your design consultation or respond to your inquiry.</li>
                <li>Prepare tailored design scopes, feasibility estimates, and turnkey project proposals.</li>
                <li>Send booking confirmations and follow-up communications via email, phone, or WhatsApp.</li>
                <li>Maintain website reliability, performance, and service quality.</li>
              </ul>
              <p>
                We never sell, rent, or trade your personal information to third parties for marketing purposes.
              </p>
            </div>
          </div>

          {/* Section 4 */}
          <div className="border-t border-deep-charcoal/15 pt-12">
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-deep-charcoal mb-5">
              4. Confidentiality, Sharing &amp; Data Security
            </h2>
            <div className="space-y-4 text-base leading-relaxed text-deep-charcoal/80 font-light">
              <p>
                Every inquiry, residence address, floor plan, and budget shared with RichMan Interiors is
                treated in strict confidence. Access to client details is restricted to authorized senior
                designers, project directors, and administrative personnel who require it to serve your request.
              </p>
              <p>
                Where necessary to operate our digital services (such as secure website hosting, email
                delivery infrastructure, or aggregate website analytics), data may be processed by trusted
                infrastructure providers bound by confidentiality and security obligations, or disclosed if
                required by UAE law.
              </p>
            </div>
          </div>

          {/* Section 5 */}
          <div className="border-t border-deep-charcoal/15 pt-12">
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-deep-charcoal mb-5">
              5. Data Retention &amp; Your Rights
            </h2>
            <div className="space-y-4 text-base leading-relaxed text-deep-charcoal/80 font-light">
              <p>
                We retain your contact and project inquiry details only for as long as necessary to
                respond to your request, deliver design and fit-out services, or fulfill legal and
                contractual obligations.
              </p>
              <p>
                You may request access to, correction of, or deletion of the personal information we hold
                about you at any time by contacting us directly using the details below.
              </p>
            </div>
          </div>

          {/* Section 6 */}
          <div className="border-t border-deep-charcoal/15 pt-12">
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-deep-charcoal mb-5">
              6. Policy Updates &amp; Contact Information
            </h2>
            <div className="space-y-4 text-base leading-relaxed text-deep-charcoal/80 font-light">
              <p>
                We may update this Privacy Policy periodically to reflect operational or regulatory changes.
                The latest effective date is always displayed at the top of this page.
              </p>
              <p>
                For any questions or requests regarding your privacy or personal data, please contact us:
              </p>
              <div className="rounded-xl border border-deep-charcoal/15 p-6 bg-[#FAF8F5] max-w-lg space-y-1.5 text-sm">
                <p className="font-medium text-deep-charcoal">RichMan Interiors</p>
                <p className="text-deep-charcoal/70">
                  The Tower Plaza Hotel - Office 2004 &amp; 2003A, Sheikh Zayed Rd, Trade Center First, Dubai, UAE
                </p>
                <p className="text-deep-charcoal/70">
                  Direct Line:{" "}
                  <a href="tel:+971562473284" className="text-deep-charcoal hover:text-champagne-gold">
                    +971 56 247 3284
                  </a>
                </p>
                <p className="text-deep-charcoal/70">
                  Email:{" "}
                  <a
                    href="mailto:info@richmaninterior.ae"
                    className="text-deep-charcoal hover:text-champagne-gold"
                  >
                    info@richmaninterior.ae
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
