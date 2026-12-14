"use client";

import React, { useState } from "react";
import {
  Check,
  CheckCircle2,
  MessageSquare,
  PhoneCall,
  Send,
  Sparkles,
  Truck,
} from "lucide-react";
import { PortfolioProject, SandboxId } from "@/data/projects";

/* ============================================================================
   1. HIMALAYA CRM INTERACTIVE SANDBOX (Sample B2B Manufacturing Data)
   ============================================================================ */
const HIMALAYA_STAGES = [
  { id: "leads", label: "Leads", count: 315, value: "$420K" },
  { id: "samples", label: "Samples", count: 48, value: "$185K" },
  { id: "quotations", label: "Quotations", count: 162, value: "$690K" },
  { id: "orders", label: "Orders", count: 124, value: "$510K" },
  { id: "production", label: "Production", count: 39, value: "$245K" },
  { id: "dispatch", label: "Dispatch", count: 84, value: "$312K" },
  { id: "delivered", label: "Delivered", count: 127, value: "$488K" },
] as const;

const HIMALAYA_RECORDS = [
  { id: "HM-901", account: "Apex Industrial Polymers", stage: "production", order: "$48,500", collected: "$24,250", status: "Batch #14 Running" },
  { id: "HM-904", account: "Meridian Packaging Co.", stage: "quotations", order: "$31,200", collected: "$0", status: "Quote Under Review" },
  { id: "HM-908", account: "Westbridge Fabrics Ltd.", stage: "dispatch", order: "$64,000", collected: "$51,200", status: "Ready for Freight" },
  { id: "HM-912", account: "Solstice Coatings Group", stage: "samples", order: "$19,400", collected: "$0", status: "Lab Testing Approved" },
  { id: "HM-915", account: "Kestrel Chemical Works", stage: "delivered", order: "$82,900", collected: "$82,900", status: "Paid & Reconciled" },
  { id: "HM-919", account: "Northline Composites", stage: "orders", order: "$41,800", collected: "$16,720", status: "Advance Verified" },
  { id: "HM-922", account: "Vanguard Formulations", stage: "leads", order: "$27,000", collected: "$0", status: "Assigned to Sales" },
];

function HimalayaSandbox() {
  const [selectedStage, setSelectedStage] = useState<string>("all");

  const rows =
    selectedStage === "all"
      ? HIMALAYA_RECORDS
      : HIMALAYA_RECORDS.filter((r) => r.stage === selectedStage);

  return (
    <div className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[10px] tracking-[0.14em] text-[#4ec5e6] uppercase">
            Interactive Demo · Sample Enterprise Data
          </div>
          <h4 className="font-display text-lg font-semibold text-[#f5f3ee]">
            Himalaya B2B Sales, Production &amp; Receivables Flow
          </h4>
        </div>
        <button
          type="button"
          onClick={() => setSelectedStage("all")}
          className={`rounded-[4px] border px-2.5 py-1 font-mono text-[10px] uppercase transition-colors ${
            selectedStage === "all"
              ? "border-[#1b8baa] bg-[#0e3b4d] text-[#f5f3ee]"
              : "border-white/12 text-[#9ba3b0] hover:text-[#f5f3ee]"
          }`}
        >
          All Stages ({HIMALAYA_RECORDS.length})
        </button>
      </div>

      {/* Clickable 8-Stage Pipeline Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {HIMALAYA_STAGES.map((st) => {
          const active = selectedStage === st.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setSelectedStage(active ? "all" : st.id)}
              className={`rounded-[6px] border p-2.5 text-left transition-all ${
                active
                  ? "border-[#1b8baa] bg-[#0e3b4d]/80"
                  : "border-white/[0.08] bg-[#0d1016] hover:border-white/20"
              }`}
            >
              <div className="font-mono text-[9.5px] tracking-[0.1em] text-[#8d96a6] uppercase">
                {st.label}
              </div>
              <div className="mt-1 font-display text-lg font-semibold text-[#f5f3ee] tabular-nums">
                {st.count}
              </div>
              <div className="font-mono text-[10px] text-[#4ec5e6] tabular-nums">
                {st.value}
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Filtered Account Ledger */}
      <div className="overflow-x-auto rounded-[6px] border border-white/[0.08] bg-[#0a0c10]">
        <table className="w-full min-w-[540px] text-left text-xs">
          <thead className="border-b border-white/[0.07] bg-[#0f1218] font-mono text-[10px] tracking-[0.1em] text-[#8d96a6] uppercase">
            <tr>
              <th className="px-3.5 py-2.5">Order ID</th>
              <th className="px-3.5 py-2.5">Account</th>
              <th className="px-3.5 py-2.5">Stage</th>
              <th className="px-3.5 py-2.5">Order Value</th>
              <th className="px-3.5 py-2.5">Collected</th>
              <th className="px-3.5 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05] text-[#dce1ea]">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-white/[0.025]">
                <td className="px-3.5 py-2.5 font-mono text-[11px] text-[#c7934b]">
                  {r.id}
                </td>
                <td className="px-3.5 py-2.5 font-medium">{r.account}</td>
                <td className="px-3.5 py-2.5 font-mono text-[10px] uppercase text-[#4ec5e6]">
                  {r.stage}
                </td>
                <td className="px-3.5 py-2.5 font-mono tabular-nums">
                  {r.order}
                </td>
                <td className="px-3.5 py-2.5 font-mono text-[#5ce0af] tabular-nums">
                  {r.collected}
                </td>
                <td className="px-3.5 py-2.5 text-[#9ba3b0]">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================================
   2. ORGANIC HILLS DAIRY ERP SANDBOX (Live Leave-Day Billing Recalculator)
   ============================================================================ */
interface RouteSubscriber {
  id: string;
  name: string;
  route: string;
  litersPerDay: number;
  ratePerLiter: number;
  onLeave: boolean;
}

const INITIAL_SUBSCRIBERS: RouteSubscriber[] = [
  { id: "RT-101", name: "Oakridge Residence #14", route: "North Loop A", litersPerDay: 2, ratePerLiter: 1.4, onLeave: false },
  { id: "RT-102", name: "Parkview Villa #08", route: "North Loop A", litersPerDay: 3, ratePerLiter: 1.4, onLeave: false },
  { id: "RT-103", name: "Meadow Creek Apt #302", route: "East Loop B", litersPerDay: 1.5, ratePerLiter: 1.4, onLeave: true },
  { id: "RT-104", name: "Cedar Heights #22", route: "East Loop B", litersPerDay: 2.5, ratePerLiter: 1.4, onLeave: false },
];

function OrganicHillsSandbox() {
  const [subs, setSubs] = useState<RouteSubscriber[]>(INITIAL_SUBSCRIBERS);
  const [ticketResolved, setTicketResolved] = useState(false);

  const toggleLeave = (id: string) => {
    setSubs((prev) =>
      prev.map((s) => (s.id === id ? { ...s, onLeave: !s.onLeave } : s))
    );
  };

  const activeLiters = subs
    .filter((s) => !s.onLeave)
    .reduce((sum, s) => sum + s.litersPerDay, 0);
  const leaveCount = subs.filter((s) => s.onLeave).length;
  const dailyBilling = subs
    .filter((s) => !s.onLeave)
    .reduce((sum, s) => sum + s.litersPerDay * s.ratePerLiter, 0);

  return (
    <div className="space-y-4 p-4 sm:p-5">
      <div>
        <div className="font-mono text-[10px] tracking-[0.14em] text-[#4ec5e6] uppercase">
          Interactive Demo · Click Any Leave Toggle to Recalculate Route &amp; Billing Live
        </div>
        <h4 className="font-display text-lg font-semibold text-[#f5f3ee]">
          Organic HILLS™ Daily Milk Plan &amp; Automated Leave Exclusion
        </h4>
      </div>

      {/* Dynamic Recalculating KPIs */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-[6px] border border-white/[0.08] bg-[#0d1016] p-3">
          <div className="font-mono text-[10px] text-[#8d96a6] uppercase">
            Today&apos;s Route Demand
          </div>
          <div className="mt-1 font-display text-xl font-semibold text-[#5ce0af] tabular-nums">
            {activeLiters.toFixed(1)} L
          </div>
        </div>
        <div className="rounded-[6px] border border-white/[0.08] bg-[#0d1016] p-3">
          <div className="font-mono text-[10px] text-[#8d96a6] uppercase">
            Paused on Leave
          </div>
          <div className="mt-1 font-display text-xl font-semibold text-[#c7934b] tabular-nums">
            {leaveCount} {leaveCount === 1 ? "Home" : "Homes"}
          </div>
        </div>
        <div className="rounded-[6px] border border-white/[0.08] bg-[#0d1016] p-3">
          <div className="font-mono text-[10px] text-[#8d96a6] uppercase">
            Auto-Adjusted Billing
          </div>
          <div className="mt-1 font-display text-xl font-semibold text-[#f5f3ee] tabular-nums">
            ${dailyBilling.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Subscriber Route Table */}
      <div className="space-y-2">
        {subs.map((s) => (
          <div
            key={s.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-white/[0.07] bg-[#0a0c10] px-3.5 py-2.5"
          >
            <div>
              <div className="text-sm font-medium text-[#f5f3ee]">{s.name}</div>
              <div className="font-mono text-[10px] text-[#767f90]">
                {s.route} · {s.litersPerDay}L/day
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleLeave(s.id)}
              className={`rounded-[4px] border px-3 py-1 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors ${
                s.onLeave
                  ? "border-[#c7934b]/60 bg-[#c7934b]/15 text-[#e4b672]"
                  : "border-[#2ab684]/50 bg-[#2ab684]/12 text-[#5ce0af]"
              }`}
            >
              {s.onLeave ? "On Leave (Excluded)" : "Scheduled Active"}
            </button>
          </div>
        ))}
      </div>

      {/* Urgent Leakage Ticket Preview */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[#c7934b]/30 bg-[#c7934b]/[0.06] px-4 py-3">
        <div>
          <div className="font-mono text-[10px] text-[#c7934b] uppercase">
            Needs Attention · Ticket #TK-2612-168D
          </div>
          <div className="text-xs text-[#dce1ea]">
            Reported leaked 1L pouch · Sample contact masked (+91 910•• ••XXX)
          </div>
        </div>
        <button
          type="button"
          onClick={() => setTicketResolved((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#0e1117] px-3 py-1.5 font-mono text-[10px] uppercase text-[#f5f3ee] hover:border-[#1b8baa]"
        >
          <Check className="h-3 w-3 text-[#5ce0af]" />
          <span>{ticketResolved ? "Credit Issued ✓" : "Issue Replacement"}</span>
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   3. MEL AYURVEDA TELE-SALES CRM SANDBOX (Live Clinical Verification Queue)
   ============================================================================ */
interface QueueOrder {
  id: string;
  source: "Instagram Ads" | "Google Search" | "Referral";
  consultant: string;
  amount: number;
  approved: boolean;
}

const INITIAL_MEL_ORDERS: QueueOrder[] = [
  { id: "MEL-401", source: "Instagram Ads", consultant: "Desk Rep A", amount: 145, approved: true },
  { id: "MEL-402", source: "Instagram Ads", consultant: "Desk Rep B", amount: 210, approved: false },
  { id: "MEL-403", source: "Google Search", consultant: "Desk Rep A", amount: 180, approved: false },
  { id: "MEL-404", source: "Referral", consultant: "Desk Rep C", amount: 260, approved: true },
];

function MelAyurvedaSandbox() {
  const [orders, setOrders] = useState<QueueOrder[]>(INITIAL_MEL_ORDERS);
  const [sourceFilter, setSourceFilter] = useState<string>("All");

  const toggleApprove = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, approved: !o.approved } : o))
    );
  };

  const filtered =
    sourceFilter === "All"
      ? orders
      : orders.filter((o) => o.source === sourceFilter);
  const approvedTotal = orders
    .filter((o) => o.approved)
    .reduce((sum, o) => sum + o.amount, 0);
  const pendingCount = orders.filter((o) => !o.approved).length;

  return (
    <div className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[10px] tracking-[0.14em] text-[#4ec5e6] uppercase">
            Interactive Demo · Approve Orders Live &amp; Filter Ad Attribution
          </div>
          <h4 className="font-display text-lg font-semibold text-[#f5f3ee]">
            Mel Ayurveda Tele-Sales &amp; Verification Command
          </h4>
        </div>
        <div className="flex gap-1.5 font-mono text-[10px]">
          {["All", "Instagram Ads", "Google Search", "Referral"].map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setSourceFilter(src)}
              className={`rounded-[4px] border px-2 py-1 uppercase ${
                sourceFilter === src
                  ? "border-[#1b8baa] bg-[#0e3b4d] text-[#f5f3ee]"
                  : "border-white/10 text-[#8d96a6] hover:text-[#f5f3ee]"
              }`}
            >
              {src}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-[6px] border border-white/[0.08] bg-[#0d1016] p-3">
          <div className="font-mono text-[10px] text-[#8d96a6] uppercase">
            Approved Revenue
          </div>
          <div className="mt-1 font-display text-xl font-semibold text-[#5ce0af] tabular-nums">
            ${approvedTotal}
          </div>
        </div>
        <div className="rounded-[6px] border border-white/[0.08] bg-[#0d1016] p-3">
          <div className="font-mono text-[10px] text-[#8d96a6] uppercase">
            Pending Verification
          </div>
          <div className="mt-1 font-display text-xl font-semibold text-[#c7934b] tabular-nums">
            {pendingCount}
          </div>
        </div>
        <div className="rounded-[6px] border border-white/[0.08] bg-[#0d1016] p-3">
          <div className="font-mono text-[10px] text-[#8d96a6] uppercase">
            Approval Rate
          </div>
          <div className="mt-1 font-display text-xl font-semibold text-[#f5f3ee] tabular-nums">
            {Math.round(((orders.length - pendingCount) / orders.length) * 100)}%
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {filtered.map((o) => (
          <div
            key={o.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-white/[0.07] bg-[#0a0c10] px-3.5 py-2.5"
          >
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-[#f5f3ee]">
                <span className="font-mono text-xs text-[#c7934b]">{o.id}</span>
                <span>· {o.consultant}</span>
              </div>
              <div className="font-mono text-[10px] text-[#767f90]">
                Source: {o.source} · Order ${o.amount}
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleApprove(o.id)}
              className={`inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1 font-mono text-[10px] uppercase transition-colors ${
                o.approved
                  ? "border-[#2ab684]/50 bg-[#2ab684]/12 text-[#5ce0af]"
                  : "border-[#c7934b]/60 bg-[#c7934b]/15 text-[#e4b672] hover:bg-[#c7934b]/25"
              }`}
            >
              <CheckCircle2 className="h-3 w-3" />
              <span>{o.approved ? "Cleared" : "Approve Order"}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   4. PENTA PURE FIELD OPERATIONS SANDBOX
   ============================================================================ */
function PentaPureSandbox() {
  const [status, setStatus] = useState<"all" | "pending" | "dispatched">("all");
  const orders = [
    { id: "PP-208", dealer: "WestZone Distributors", units: 42, status: "dispatched" as const },
    { id: "PP-211", dealer: "Harbor Supply Hub", units: 28, status: "pending" as const },
    { id: "PP-214", dealer: "Metro Aqua Retail", units: 65, status: "dispatched" as const },
    { id: "PP-219", dealer: "Central Depot Partners", units: 19, status: "pending" as const },
  ];
  const visible =
    status === "all" ? orders : orders.filter((o) => o.status === status);

  return (
    <div className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[10px] tracking-[0.14em] text-[#4ec5e6] uppercase">
            Interactive Demo · Connected Field Sales &amp; Mobile Admin Sync
          </div>
          <h4 className="font-display text-lg font-semibold text-[#f5f3ee]">
            Penta Pure Live Field Order &amp; Dispatch Console
          </h4>
        </div>
        <div className="flex gap-1.5 font-mono text-[10px]">
          {(["all", "pending", "dispatched"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={`rounded-[4px] border px-2.5 py-1 uppercase ${
                status === s
                  ? "border-[#1b8baa] bg-[#0e3b4d] text-[#f5f3ee]"
                  : "border-white/10 text-[#8d96a6]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {visible.map((o) => (
          <div
            key={o.id}
            className="flex items-center justify-between rounded-[6px] border border-white/[0.08] bg-[#0a0c10] p-3.5"
          >
            <div>
              <div className="font-mono text-[10px] text-[#c7934b]">{o.id}</div>
              <div className="mt-0.5 text-sm font-medium text-[#f5f3ee]">
                {o.dealer}
              </div>
              <div className="font-mono text-[10px] text-[#8d96a6] tabular-nums">
                {o.units} Units
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-[4px] border px-2.5 py-1 font-mono text-[10px] uppercase ${
                o.status === "dispatched"
                  ? "border-[#2ab684]/45 bg-[#2ab684]/10 text-[#5ce0af]"
                  : "border-[#c7934b]/45 bg-[#c7934b]/10 text-[#e4b672]"
              }`}
            >
              <Truck className="h-3 w-3" />
              {o.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   5. IN-HOUSE AI SAAS INTERACTIVE WORKFLOW SANDBOXES (Convoza / PulseDM / TalkNex)
   ============================================================================ */
function SaasWorkflowSandbox({ sandboxId }: { sandboxId: "convoza" | "pulsedm" | "talknex" }) {
  const [step, setStep] = useState(0);

  const flows = {
    convoza: {
      title: "Convoza — WhatsApp Shared Team Inbox Simulator",
      icon: MessageSquare,
      steps: [
        { label: "01 Incoming Lead", detail: "Customer messages WhatsApp Business line asking for B2B catalog & pricing." },
        { label: "02 Auto-Qualification", detail: "Instant interactive template captures company size and preferred product line." },
        { label: "03 Team Routing", detail: "Conversation routes cleanly to available account rep with full chat context." },
      ],
    },
    pulsedm: {
      title: "PulseDM — Instagram Reel Comment-to-DM Engine",
      icon: Sparkles,
      steps: [
        { label: "01 Reel Comment Trigger", detail: "Viewer comments keyword 'CATALOG' under a viral product Reel." },
        { label: "02 Follow-First Gate", detail: "Automated DM welcomes follower and delivers private interactive product card." },
        { label: "03 Warm Lead Handoff", detail: "AI Setter qualifies purchase intent and syncs contact directly into WhatsApp." },
      ],
    },
    talknex: {
      title: "TalkNex — Instant Multilingual AI Voice Callback",
      icon: PhoneCall,
      steps: [
        { label: "01 Lead Form Submitted", detail: "Prospect submits website inquiry — TalkNex dials automatically within seconds." },
        { label: "02 Live Multilingual Call", detail: "Natural English, Hindi, or Gujarati voice agent answers questions & qualifies budget." },
        { label: "03 Calendar & CRM Sync", detail: "Appointment booked automatically with full call summary pushed to sales team." },
      ],
    },
  };

  const active = flows[sandboxId];
  const Icon = active.icon;

  return (
    <div className="space-y-4 p-4 sm:p-5">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#1b8baa]/50 bg-[#0e3b4d]">
          <Icon className="h-4 w-4 text-[#66d1ef]" />
        </div>
        <div>
          <div className="font-mono text-[10px] tracking-[0.14em] text-[#c7934b] uppercase">
            In-House Product · Click Steps to Trace Automation Flow
          </div>
          <h4 className="font-display text-base font-semibold text-[#f5f3ee]">
            {active.title}
          </h4>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {active.steps.map((st, idx) => (
          <button
            key={st.label}
            type="button"
            onClick={() => setStep(idx)}
            className={`rounded-[6px] border p-3.5 text-left transition-all ${
              step === idx
                ? "border-[#1b8baa] bg-[#0e3b4d]/60"
                : "border-white/[0.08] bg-[#0a0c10] hover:border-white/20"
            }`}
          >
            <div className="font-mono text-[10px] tracking-[0.12em] text-[#4ec5e6] uppercase">
              {st.label}
            </div>
            <p className="mt-1.5 text-xs leading-[1.55] text-[#dce1ea]">
              {st.detail}
            </p>
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-[6px] border border-white/[0.07] bg-[#090b0f] px-4 py-3 font-mono text-[11px] text-[#9ba3b0]">
        <span>
          Active Node:{" "}
          <strong className="text-[#5ce0af]">{active.steps[step].label}</strong>
        </span>
        <button
          type="button"
          onClick={() => setStep((prev) => (prev + 1) % active.steps.length)}
          className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#1b8baa]/50 bg-[#0e3b4d] px-3 py-1 text-[10px] uppercase text-[#f5f3ee]"
        >
          <Send className="h-3 w-3" />
          <span>Simulate Next Step</span>
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   MAIN SANDBOX STAGE WRAPPER (Toggle Interactive Demo vs. Production Screen)
   ============================================================================ */
export function CrmSandboxStage({
  project,
  sandboxId,
}: {
  project: PortfolioProject;
  sandboxId: SandboxId;
}) {
  const [view, setView] = useState<"interactive" | "screen">("interactive");

  return (
    <div className="flex h-full flex-col bg-[#07090d]">
      {/* Mode Switch Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#0c0f15] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-[#9ba3b0] uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1b8baa]" />
          <span>Safe Demo Environment · Zero Client PII</span>
        </div>

        {project.screenshot && (
          <div className="flex overflow-hidden rounded-[4px] border border-white/12 bg-[#07090d] font-mono text-[10px] uppercase">
            <button
              type="button"
              onClick={() => setView("interactive")}
              className={`px-3 py-1 transition-colors ${
                view === "interactive"
                  ? "bg-[#0e3b4d] text-[#f5f3ee]"
                  : "text-[#8d96a6] hover:text-[#f5f3ee]"
              }`}
            >
              Interactive Sandbox
            </button>
            <button
              type="button"
              onClick={() => setView("screen")}
              className={`px-3 py-1 transition-colors ${
                view === "screen"
                  ? "bg-[#0e3b4d] text-[#f5f3ee]"
                  : "text-[#8d96a6] hover:text-[#f5f3ee]"
              }`}
            >
              Real Production UI
            </button>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto" data-lenis-prevent>
        {view === "screen" && project.screenshot ? (
          <div className="space-y-4 p-4">
            <img
              src={project.screenshot}
              alt={`${project.name} production interface`}
              className="w-full rounded-[6px] border border-white/10"
            />
            {project.secondaryScreenshot && (
              <img
                src={project.secondaryScreenshot}
                alt={`${project.name} analytics screen`}
                className="w-full rounded-[6px] border border-white/10"
              />
            )}
          </div>
        ) : sandboxId === "himalaya" ? (
          <HimalayaSandbox />
        ) : sandboxId === "organic-hills" ? (
          <OrganicHillsSandbox />
        ) : sandboxId === "mel-ayurveda" ? (
          <MelAyurvedaSandbox />
        ) : sandboxId === "penta-pure" ? (
          <PentaPureSandbox />
        ) : (
          <SaasWorkflowSandbox sandboxId={sandboxId} />
        )}
      </div>
    </div>
  );
}
