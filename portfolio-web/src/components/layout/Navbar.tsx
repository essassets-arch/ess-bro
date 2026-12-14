"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, Presentation, X } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";

const NAV_ITEMS = [
  { label: "WORK", id: "work" },
  { label: "LIVE LAB", id: "live-lab" },
  { label: "SCOPE", id: "scope" },
  { label: "GLOBAL", id: "engagement" },
];

export function Navbar() {
  const { pitchMode, togglePitchMode, jumpToSection } = usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: string) => {
    setMobileOpen(false);
    jumpToSection(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.07] bg-[#060709]/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Official ESS Mark */}
        <Link
          href="/"
          className="flex items-center gap-3 transition-opacity hover:opacity-90"
        >
          <img
            src="/media/brand/ess-logo-white.png"
            alt="Emperor Smart Solutions"
            width={34}
            height={34}
            className="h-8 w-8 object-contain"
          />
          <div className="leading-none">
            <div className="font-display text-[13px] font-semibold tracking-[0.14em] text-[#f5f3ee] uppercase">
              EMPEROR
            </div>
            <div className="mt-0.5 font-mono text-[9px] tracking-[0.18em] text-[#767f90] uppercase">
              SMART SOLUTIONS
            </div>
          </div>
        </Link>

        {/* Center Monospace Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className="font-mono text-[11px] tracking-[0.16em] text-[#9ba3b0] uppercase transition-colors hover:text-[#f5f3ee]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Utility Controls */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={togglePitchMode}
            title="Toggle Zoom/Meet Pitch Presenter Mode (Shortcut: P)"
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase transition-all ${
              pitchMode
                ? "border-[#1b8baa] bg-[#0e3b4d] text-[#f5f3ee]"
                : "border-white/15 bg-transparent text-[#a1a8b5] hover:border-white/30 hover:text-[#f5f3ee]"
            }`}
          >
            <Presentation className="h-3.5 w-3.5" />
            <span>{pitchMode ? "Pitch Active" : "Pitch Mode"}</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav("scope")}
            className="rounded-[5px] bg-[#f5f3ee] px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.1em] text-[#060709] uppercase transition-colors hover:bg-white"
          >
            Start a Brief
          </button>
        </div>

        {/* Mobile Drawer Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-9 w-9 items-center justify-center rounded-[5px] border border-white/15 text-[#f5f3ee] md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#0a0c10] px-6 py-5 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className="py-2 text-left font-mono text-xs tracking-[0.16em] text-[#d5dbe6] uppercase"
              >
                {item.label}
              </button>
            ))}
            <div className="mt-2 flex flex-col gap-2.5 border-t border-white/[0.07] pt-4">
              <button
                type="button"
                onClick={() => {
                  togglePitchMode();
                  setMobileOpen(false);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-[5px] border border-white/15 py-2.5 font-mono text-[11px] tracking-[0.14em] text-[#f5f3ee] uppercase"
              >
                <Presentation className="h-3.5 w-3.5" />
                <span>{pitchMode ? "Exit Pitch Mode" : "Enable Pitch Mode"}</span>
              </button>
              <button
                type="button"
                onClick={() => handleNav("scope")}
                className="rounded-[5px] bg-[#f5f3ee] py-2.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-[#060709] uppercase"
              >
                Start a Brief
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
