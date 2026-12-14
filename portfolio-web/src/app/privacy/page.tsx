import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Privacy Policy — Emperor Smart Solutions Pvt. Ltd.",
  description:
    "How Emperor Smart Solutions Pvt. Ltd. handles inquiry data, browser preferences, and user deletion requests.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#060709] px-6 py-16 text-[#c5ccd8] sm:px-10">
      <div className="mx-auto max-w-[780px]">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] text-[#4ec5e6] uppercase hover:text-[#f5f3ee]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Portfolio</span>
        </Link>

        <div className="mt-8 border-b border-white/[0.08] pb-6">
          <div className="font-mono text-[10.5px] tracking-[0.16em] text-[#c7934b] uppercase">
            Legal &amp; Data Protection
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#f5f3ee] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-[#767f90]">
            Emperor Smart Solutions Pvt. Ltd. · Ahmedabad, Gujarat, India
          </p>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-[1.75]">
          <section>
            <h2 className="font-display text-lg font-semibold text-[#f5f3ee]">
              1. Information You Share With Us
            </h2>
            <p className="mt-2">
              When you submit a project brief through our Scope Builder or email
              our sales team, we collect only the contact details and project
              description you choose to provide (such as your name, work email,
              selected system type, timeline, and project notes). We use this
              solely to evaluate your requirements and reply with a delivery
              proposal.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-[#f5f3ee]">
              2. Browser Storage &amp; Preferences
            </h2>
            <p className="mt-2">
              We use essential browser storage solely to remember your cookie
              consent choice. Non-essential analytics or marketing scripts do
              not run unless you explicitly opt in via the consent banner.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-[#f5f3ee]">
              3. Demo Sandboxes &amp; Third-Party Links
            </h2>
            <p className="mt-2">
              All interactive CRM and ERP sandboxes inside our Live Demo Lab use
              strictly synthetic sample records and contain zero private client
              personal information. Clicking external client website links or
              Google Play listings opens third-party properties governed by
              their respective privacy policies.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-[#f5f3ee]">
              4. Data Access, Retention &amp; Deletion Rights
            </h2>
            <p className="mt-2">
              We never sell or rent your contact details. Under applicable data
              protection standards (including the India Digital Personal Data
              Protection Act and GDPR/UK GDPR for international partners), you
              may request access to, correction of, or permanent deletion of any
              inquiry details by emailing{" "}
              <a
                href="mailto:contact@emperorsmartsolutions.com"
                className="text-[#4ec5e6] underline"
              >
                contact@emperorsmartsolutions.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
