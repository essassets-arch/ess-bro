"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MonitorPlay, X } from "lucide-react";
import { CategoryFilter, usePortfolio } from "@/context/PortfolioContext";

export function PitchModeDock() {
  const {
    categories,
    projects,
    pitchMode,
    setPitchMode,
    activeCategory,
    setActiveCategory,
    jumpToSection,
  } = usePortfolio();

  const pickCategory = (cat: CategoryFilter) => {
    setActiveCategory(cat);
    jumpToSection("work");
  };

  return (
    <AnimatePresence>
      {pitchMode && (
        <motion.div
          initial={{ y: 36, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 36, opacity: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-[820px] -translate-x-1/2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-white/15 bg-[#0c0f15]/95 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl sm:flex-nowrap">
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-[#f5f3ee] uppercase">
              <span className="brass-diamond" />
              <span className="font-semibold">Pitch Mode</span>
              <span className="hidden text-white/25 sm:inline">·</span>
            </div>

            <div className="flex flex-wrap items-center gap-1 font-mono text-[10px] tracking-[0.1em] uppercase">
              <button
                type="button"
                onClick={() => pickCategory("all")}
                className={`rounded-[4px] px-2.5 py-1 transition-colors ${
                  activeCategory === "all"
                    ? "bg-[#146b84] text-[#f5f3ee]"
                    : "text-[#9ba3b0] hover:bg-white/5 hover:text-[#f5f3ee]"
                }`}
              >
                All {projects.length}
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => pickCategory(c.id)}
                  className={`rounded-[4px] px-2.5 py-1 transition-colors ${
                    activeCategory === c.id
                      ? "bg-[#146b84] text-[#f5f3ee]"
                      : "text-[#9ba3b0] hover:bg-white/5 hover:text-[#f5f3ee]"
                  }`}
                >
                  {c.shortLabel}
                </button>
              ))}
              <button
                type="button"
                onClick={() => jumpToSection("live-lab")}
                className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#1b8baa]/50 bg-[#0e3b4d]/60 px-2.5 py-1 text-[#f5f3ee] transition-colors hover:bg-[#146b84]"
              >
                <MonitorPlay className="h-3 w-3" />
                <span>Live Lab</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPitchMode(false)}
              aria-label="Exit pitch mode"
              className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] text-[#8d96a6] transition-colors hover:bg-white/10 hover:text-[#f5f3ee]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
