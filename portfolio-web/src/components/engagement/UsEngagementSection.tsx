import React from "react";
import { Building2, Clock, FileCheck2, Globe2 } from "lucide-react";

const PILLARS = [
  {
    icon: Clock,
    kicker: "US & UK TIMEZONE SYNC",
    title: "Daily EST, CST & GMT Working Overlap",
    body: "Structured morning standups, live build demos, and direct engineer communication aligned cleanly with North American and European business hours.",
  },
  {
    icon: FileCheck2,
    kicker: "OWNERSHIP & CONFIDENTIALITY",
    title: "NDA-First & 100% Source Ownership",
    body: "Mutual non-disclosure protection from day one, clean repository handoff, and full intellectual property ownership transferred to your company.",
  },
  {
    icon: Building2,
    kicker: "ESTABLISHED ORGANIZATION",
    title: "Registered Private Limited Delivery",
    body: "Emperor Smart Solutions Pvt. Ltd. operates with dedicated in-house designers and engineers in Ahmedabad — built for dependable multi-quarter delivery.",
  },
  {
    icon: Globe2,
    kicker: "INTERNATIONAL BILLING",
    title: "Multi-Currency Export Invoicing",
    body: "Formal commercial invoicing supporting wire transfers in USD, GBP, EUR, AED, AUD, CAD, and INR under clean milestone or monthly retainer agreements.",
  },
];

export function UsEngagementSection() {
  return (
    <section
      id="engagement"
      className="scroll-mt-16 border-b border-white/[0.07] bg-[#07090d] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-12 max-w-[680px]">
          <div className="mb-2.5 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-[#9ba3b0] uppercase">
            <span className="brass-diamond" />
            <span>04 // BUILT FOR GLOBAL PARTNERSHIPS</span>
          </div>
          <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#f5f3ee] sm:text-4xl">
            How We Partner With US &amp; UK Teams
            <span className="text-[#1b8baa]">.</span>
          </h2>
          <p className="mt-2.5 text-sm leading-[1.65] text-[#9ba3b0]">
            Whether you are an enterprise team building internal software or a
            partner agency scaling engineering capacity, our delivery model is
            structured for clarity and accountability.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[10px] border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ icon: Icon, kicker, title, body }) => (
            <div key={title} className="flex flex-col bg-[#0a0c11] p-6 sm:p-7">
              <div className="flex h-10 w-10 items-center justify-center rounded-[6px] border border-white/[0.1] bg-[#0f131b]">
                <Icon className="h-4 w-4 text-[#4ec5e6]" />
              </div>
              <div className="mt-5 font-mono text-[9.5px] tracking-[0.16em] text-[#c7934b] uppercase">
                {kicker}
              </div>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-[#f5f3ee]">
                {title}
              </h3>
              <p className="mt-2.5 text-sm leading-[1.62] text-[#9ba3b0]">
                {body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
