"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Mail, MessageCircle } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";

const SYSTEM_TYPES = [
  "E-Commerce",
  "Custom ERP / CRM",
  "AI & SaaS",
  "Mobile App",
  "Web Platform",
] as const;

const TIMELINES = [
  "4–6 Weeks",
  "6–10 Weeks",
  "Dedicated Team",
] as const;

type SystemType = (typeof SYSTEM_TYPES)[number];
type TimelineOption = (typeof TIMELINES)[number];

function buildRoadmap(system: SystemType, timeline: TimelineOption) {
  const isFast = timeline === "4–6 Weeks";
  const isDedicated = timeline === "Dedicated Team";

  const step2BySystem: Record<SystemType, string> = {
    "E-Commerce": "Storefront UI, Catalog Architecture & Checkout UX",
    "Custom ERP / CRM": "Role Workflows, Data Model & Dashboard Screens",
    "AI & SaaS": "Conversation Flows, Multi-Tenant UX & Automation Spec",
    "Mobile App": "Cross-Platform App Flows, Companion Portal & Prototype",
    "Web Platform": "Editorial Architecture, Interactive Stage & Page Flows",
  };

  const step3BySystem: Record<SystemType, string> = {
    "E-Commerce": "Storefront Build, Payment Integration & Speed QA",
    "Custom ERP / CRM": "Core Modules, Permissions, Reporting & QA Verification",
    "AI & SaaS": "AI Pipeline Engineering, Guardrails & Load Testing",
    "Mobile App": "Android & iOS Engineering, Device QA & Store Packaging",
    "Web Platform": "Production Build, Responsive Polish & Performance Checks",
  };

  if (isDedicated) {
    return [
      { idx: "01", title: "Team Alignment & Codebase Onboarding", span: "Week 1" },
      { idx: "02", title: step2BySystem[system], span: "Sprint 1–2" },
      { idx: "03", title: "Weekly Shipped Builds & Direct Slack/Meet Sync", span: "Ongoing" },
      { idx: "04", title: "Continuous Scaling, Security & Release Support", span: "Monthly" },
    ];
  }

  return [
    { idx: "01", title: "Discovery, Scope Lock & System Blueprint", span: "Week 1" },
    { idx: "02", title: step2BySystem[system], span: isFast ? "Week 2" : "Weeks 2–3" },
    { idx: "03", title: step3BySystem[system], span: isFast ? "Weeks 3–4" : "Weeks 4–7" },
    { idx: "04", title: "Launch, Team Training & Full Code Handoff", span: isFast ? "Week 5" : "Week 8" },
  ];
}

export function ScopeBuilderSection() {
  const { settings } = usePortfolio();
  const [systemType, setSystemType] = useState<SystemType>("Custom ERP / CRM");
  const [timeline, setTimeline] = useState<TimelineOption>("6–10 Weeks");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [overview, setOverview] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const roadmap = useMemo(
    () => buildRoadmap(systemType, timeline),
    [systemType, timeline]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter a valid work email address.");
      return;
    }
    if (overview.trim().length < 15) {
      setErrorMsg(
        "Please share a short summary of your project (at least 15 characters)."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          systemType,
          timeline,
          overview: overview.trim(),
          website: companyWebsite,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to submit brief right now.");
      } else {
        setReferenceId(data.referenceId || "ESS-BRIEF");
      }
    } catch {
      setErrorMsg(
        "Connection error — you can also email sales@emperorsmartsolutions.com directly."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoHref = `mailto:${settings.salesEmail}?subject=${encodeURIComponent(
    `Project Inquiry: ${systemType} (${timeline})`
  )}&body=${encodeURIComponent(
    `Hi Emperor Smart Solutions Team,\n\nSystem Type: ${systemType}\nTarget Timeline: ${timeline}\n\nOverview:\n${overview}\n`
  )}`;

  return (
    <section
      id="scope"
      className="scroll-mt-16 border-b border-white/[0.07] bg-[#060709] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* LEFT COLUMN: Interactive Scope Form (Matches Visual 04) */}
          <div className="lg:col-span-6">
            <div className="mb-3 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-[#9ba3b0] uppercase">
              <span className="brass-diamond" />
              <span>03 // ARCHITECT YOUR BUILD</span>
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#f5f3ee] sm:text-4xl lg:text-[2.75rem]">
              Scope Your Next System<span className="text-[#1b8baa]">.</span>
            </h2>
            <p className="mt-2.5 max-w-[520px] text-sm leading-[1.65] text-[#9ba3b0]">
              Select your system category and launch window to preview our
              delivery stages, then send a brief for a private milestone
              proposal within one business day.
            </p>

            {/* System Type Selector Chips */}
            <div className="mt-7">
              <div className="mb-2.5 font-mono text-[10px] tracking-[0.16em] text-[#8d96a6] uppercase">
                System Type
              </div>
              <div className="flex flex-wrap gap-2">
                {SYSTEM_TYPES.map((type) => {
                  const active = systemType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSystemType(type)}
                      className={`inline-flex items-center gap-2 rounded-[5px] border px-3.5 py-2 text-xs font-medium transition-all ${
                        active
                          ? "border-[#1b8baa] bg-[#0e3b4d]/85 text-[#f5f3ee]"
                          : "border-white/[0.11] bg-[#0c0e13] text-[#a1a8b5] hover:border-white/25 hover:text-[#f5f3ee]"
                      }`}
                    >
                      {active && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#4ec5e6]" />
                      )}
                      <span>{type}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target Timeline Chips */}
            <div className="mt-6">
              <div className="mb-2.5 font-mono text-[10px] tracking-[0.16em] text-[#8d96a6] uppercase">
                Target Timeline
              </div>
              <div className="flex flex-wrap gap-2">
                {TIMELINES.map((tl) => {
                  const active = timeline === tl;
                  return (
                    <button
                      key={tl}
                      type="button"
                      onClick={() => setTimeline(tl)}
                      className={`rounded-[5px] border px-3.5 py-2 text-xs font-medium transition-all ${
                        active
                          ? "border-[#1b8baa] bg-[#0e3b4d]/85 text-[#f5f3ee]"
                          : "border-white/[0.11] bg-[#0c0e13] text-[#a1a8b5] hover:border-white/25 hover:text-[#f5f3ee]"
                      }`}
                    >
                      {tl}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Form or Confirmed Receipt */}
            {referenceId ? (
              <div className="mt-7 rounded-[10px] border border-[#2ab684]/40 bg-[#2ab684]/[0.07] p-6">
                <div className="flex items-center gap-2.5 text-[#5ce0af]">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-display text-lg font-semibold text-[#f5f3ee]">
                    Project Brief Logged ({referenceId})
                  </span>
                </div>
                <p className="mt-2 text-sm leading-[1.6] text-[#c5ccd8]">
                  Thank you — we&apos;ve captured your{" "}
                  <strong className="text-[#f5f3ee]">{systemType}</strong> brief
                  ({timeline}). Our engineering lead will review your note and
                  follow up directly.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-2 rounded-[5px] bg-[#f5f3ee] px-4 py-2 font-mono text-[11px] font-semibold text-[#060709] uppercase"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Send Copy via Email</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setReferenceId(null);
                      setOverview("");
                    }}
                    className="font-mono text-[11px] text-[#9ba3b0] uppercase hover:text-[#f5f3ee]"
                  >
                    Submit Another Brief
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
                {/* Honeypot Spam Field (Hidden from Real Users) */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="company-website-hp">Website</label>
                  <input
                    id="company-website-hp"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="brief-name"
                      className="mb-1.5 block text-xs font-medium text-[#a1a8b5]"
                    >
                      Your Name
                    </label>
                    <input
                      id="brief-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Mercer"
                      className="w-full rounded-[6px] border border-white/[0.11] bg-[#0c0e13] px-3.5 py-2.5 text-sm text-[#f5f3ee] placeholder-[#5e6675] focus:border-[#1b8baa] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="brief-email"
                      className="mb-1.5 block text-xs font-medium text-[#a1a8b5]"
                    >
                      Work Email <span className="text-[#c7934b]">*</span>
                    </label>
                    <input
                      id="brief-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="cto@company.com"
                      className="w-full rounded-[6px] border border-white/[0.11] bg-[#0c0e13] px-3.5 py-2.5 text-sm text-[#f5f3ee] placeholder-[#5e6675] focus:border-[#1b8baa] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="brief-overview"
                    className="mb-1.5 block text-xs font-medium text-[#a1a8b5]"
                  >
                    Project Overview <span className="text-[#c7934b]">*</span>
                  </label>
                  <textarea
                    id="brief-overview"
                    rows={3}
                    required
                    value={overview}
                    onChange={(e) => setOverview(e.target.value)}
                    placeholder="Briefly describe what you're building, key user roles, or operational bottlenecks to solve..."
                    className="w-full rounded-[6px] border border-white/[0.11] bg-[#0c0e13] px-3.5 py-2.5 text-sm text-[#f5f3ee] placeholder-[#5e6675] focus:border-[#1b8baa] focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="rounded-[5px] border border-[#d95c5c]/40 bg-[#d95c5c]/10 px-3.5 py-2 text-xs text-[#f3a3a3]"
                  >
                    {errorMsg}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2.5 rounded-[6px] bg-[#f5f3ee] px-6 py-3 text-sm font-semibold text-[#060709] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span>
                      {submitting
                        ? "Sending Brief..."
                        : "Request Delivery Roadmap"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <span className="font-mono text-[11px] text-[#767f90]">
                    Response within 1 business day · Private estimate
                  </span>
                </div>
              </form>
            )}
          </div>

          {/* RIGHT COLUMN: Live Dynamic Delivery Architecture Panel (Matches Visual 04) */}
          <div className="lg:col-span-6 lg:mt-10">
            <div className="overflow-hidden rounded-[10px] border border-white/[0.1] bg-[#0c0e13]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#10131b] px-6 py-4">
                <div className="font-mono text-[10.5px] tracking-[0.16em] text-[#9ba3b0] uppercase">
                  Recommended Delivery Architecture
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#1b8baa]/45 bg-[#0e3b4d]/60 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-[#66d1ef] uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4ec5e6]" />
                  {systemType} · {timeline}
                </span>
              </div>

              <div className="divide-y divide-white/[0.07] px-6">
                {roadmap.map((step) => (
                  <div
                    key={step.idx}
                    className="flex items-center justify-between gap-4 py-5"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="brass-diamond" />
                      <span className="font-mono text-xs text-[#767f90] tabular-nums">
                        {step.idx}
                      </span>
                      <span className="font-display text-[15px] font-medium text-[#f5f3ee]">
                        {step.title}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-[#9ba3b0] tabular-nums">
                      {step.span}
                    </span>
                  </div>
                ))}
              </div>

              {/* US-Enterprise Brass-Indexed Trust Strip */}
              <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-white/[0.08] bg-[#090b0f] px-6 py-4 font-mono text-[10.5px] text-[#a1a8b5]">
                <span className="inline-flex items-center gap-2">
                  <span className="brass-diamond !h-1.5 !w-1.5" />
                  {settings.overlapNote}
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="brass-diamond !h-1.5 !w-1.5" />
                  NDA-First IP Ownership
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="brass-diamond !h-1.5 !w-1.5" />
                  {settings.currenciesNote}
                </span>
              </div>
            </div>

            {/* Direct Executive Channels */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <a
                href={`mailto:${settings.salesEmail}`}
                className="flex items-center justify-between rounded-[8px] border border-white/[0.08] bg-[#0b0d12] px-4 py-3.5 transition-colors hover:border-[#1b8baa]/60"
              >
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-[#4ec5e6]" />
                  <div>
                    <div className="font-mono text-[9.5px] tracking-[0.14em] text-[#767f90] uppercase">
                      Direct Sales Desk
                    </div>
                    <div className="text-xs font-medium text-[#f5f3ee]">
                      {settings.salesEmail}
                    </div>
                  </div>
                </div>
              </a>

              <a
                href={settings.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-[8px] border border-white/[0.08] bg-[#0b0d12] px-4 py-3.5 transition-colors hover:border-[#2ab684]/60"
              >
                <div className="flex items-center gap-3">
                  <MessageCircle className="h-4 w-4 text-[#5ce0af]" />
                  <div>
                    <div className="font-mono text-[9.5px] tracking-[0.14em] text-[#767f90] uppercase">
                      WhatsApp Direct
                    </div>
                    <div className="text-xs font-medium text-[#f5f3ee] tabular-nums">
                      {settings.phone}
                    </div>
                  </div>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
