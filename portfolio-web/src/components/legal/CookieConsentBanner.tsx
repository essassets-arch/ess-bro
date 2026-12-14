"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { SlidersHorizontal, X } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";

const STORAGE_KEY = "ess_portfolio_cookie_consent_v1";

interface ConsentPrefs {
  essential: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

export function CookieConsentBanner() {
  const { pitchMode } = usePortfolio();
  const [visible, setVisible] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const persist = (nextAnalytics: boolean, nextMarketing: boolean) => {
    const payload: ConsentPrefs = {
      essential: true,
      analytics: nextAnalytics,
      marketing: nextMarketing,
      updatedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota / private mode restrictions
    }
    setVisible(false);
    setPrefsOpen(false);
  };

  if (!visible || pitchMode) return null;

  return (
    <>
      {/* Non-blocking First-Visit Banner */}
      <aside
        role="region"
        aria-label="Privacy and cookie preferences"
        className="fixed inset-x-3 bottom-3 z-40 rounded-[10px] border border-white/15 bg-[#0c0f15]/96 p-4 shadow-2xl backdrop-blur-xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[460px] sm:p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#c7934b] uppercase">
            <span className="brass-diamond" />
            <span>Privacy &amp; Cookie Preferences</span>
          </div>
          <button
            type="button"
            onClick={() => persist(false, false)}
            aria-label="Keep essential cookies only"
            className="text-[#767f90] hover:text-[#f5f3ee]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <p className="mt-2 text-xs leading-[1.6] text-[#a1a8b5]">
          We use essential storage to remember your viewing preferences and keep
          our portfolio fast. Optional analytics remain off unless you choose to
          allow them. Read our{" "}
          <Link href="/privacy" className="text-[#4ec5e6] underline">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/terms" className="text-[#4ec5e6] underline">
            Terms
          </Link>
          .
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => persist(true, true)}
            className="rounded-[5px] bg-[#f5f3ee] px-3 py-2 font-mono text-[10.5px] font-semibold text-[#060709] uppercase transition-colors hover:bg-white"
          >
            Accept All
          </button>
          <button
            type="button"
            onClick={() => persist(false, false)}
            className="rounded-[5px] border border-white/20 bg-[#121620] px-3 py-2 font-mono text-[10.5px] font-medium text-[#f5f3ee] uppercase transition-colors hover:border-white/40"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => setPrefsOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-[5px] border border-white/15 bg-transparent px-3 py-2 font-mono text-[10.5px] text-[#c5ccd8] uppercase transition-colors hover:border-white/35 hover:text-[#f5f3ee]"
          >
            <SlidersHorizontal className="h-3 w-3" />
            <span>Manage</span>
          </button>
        </div>
      </aside>

      {/* Granular Preferences Modal */}
      {prefsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Manage privacy preferences"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-[460px] rounded-[10px] border border-white/15 bg-[#0c0f15] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#f5f3ee]">
                Manage Cookie Preferences
              </h3>
              <button
                type="button"
                onClick={() => setPrefsOpen(false)}
                aria-label="Close preferences"
                className="text-[#8d96a6] hover:text-[#f5f3ee]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-[6px] border border-white/[0.08] bg-[#080a0e] p-3.5">
                <div>
                  <div className="text-xs font-semibold text-[#f5f3ee]">
                    Essential Preferences
                  </div>
                  <div className="text-[11px] text-[#8d96a6]">
                    Required for core navigation and saving your consent choice.
                  </div>
                </div>
                <span className="font-mono text-[10px] text-[#5ce0af] uppercase">
                  Always On
                </span>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-[6px] border border-white/[0.08] bg-[#080a0e] p-3.5">
                <div>
                  <div className="text-xs font-semibold text-[#f5f3ee]">
                    Performance Analytics
                  </div>
                  <div className="text-[11px] text-[#8d96a6]">
                    Helps us understand which portfolio demos visitors explore.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="h-4 w-4 accent-[#1b8baa]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-[6px] border border-white/[0.08] bg-[#080a0e] p-3.5">
                <div>
                  <div className="text-xs font-semibold text-[#f5f3ee]">
                    Marketing &amp; Updates
                  </div>
                  <div className="text-[11px] text-[#8d96a6]">
                    Optional campaign attribution if you arrive from an ad link.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                  className="h-4 w-4 accent-[#1b8baa]"
                />
              </label>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => persist(false, false)}
                className="rounded-[5px] border border-white/15 px-3.5 py-2 font-mono text-[10.5px] text-[#c5ccd8] uppercase"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() => persist(analytics, marketing)}
                className="rounded-[5px] bg-[#0e3b4d] px-4 py-2 font-mono text-[10.5px] font-semibold text-[#f5f3ee] uppercase hover:bg-[#146b84]"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
