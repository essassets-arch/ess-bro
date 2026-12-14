"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Play, X } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";

export function CaseStudyDrawer() {
  const {
    categories,
    projects,
    drawerProjectId,
    setDrawerProjectId,
    openInLiveLab,
  } = usePortfolio();
  const project = projects.find((p) => p.id === drawerProjectId) ?? null;
  const category = project
    ? categories.find((c) => c.id === project.category)
    : null;

  return (
    <AnimatePresence>
      {project && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerProjectId(null)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={`${project.name} case study brief`}
            data-lenis-prevent
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[580px] flex-col border-l border-white/[0.1] bg-[#0b0d12] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
              <div>
                <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#c7934b] uppercase">
                  <span className="brass-diamond" />
                  <span>
                    {category?.index} {"//"} {category?.label} · {project.sector}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#f5f3ee]">
                  {project.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setDrawerProjectId(null)}
                aria-label="Close case study drawer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[5px] border border-white/12 text-[#a1a8b5] transition-colors hover:border-white/30 hover:text-[#f5f3ee]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
              {project.screenshot && (
                <div className="overflow-hidden rounded-[8px] border border-white/[0.09] bg-[#060709]">
                  <img
                    src={project.screenshot}
                    alt={project.name}
                    className="w-full object-cover"
                  />
                </div>
              )}

              {project.secondaryScreenshot && (
                <div className="overflow-hidden rounded-[8px] border border-white/[0.09] bg-[#060709]">
                  <img
                    src={project.secondaryScreenshot}
                    alt={`${project.name} analytics screen`}
                    className="w-full object-cover"
                  />
                </div>
              )}

              {project.appIcon && !project.screenshot && (
                <div className="flex items-center gap-4 rounded-[8px] border border-white/[0.08] bg-[#080a0e] p-4">
                  <img
                    src={project.appIcon}
                    alt={project.name}
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-[14px] border border-white/10 object-cover"
                  />
                  <div>
                    <div className="font-mono text-[10px] tracking-[0.14em] text-[#767f90] uppercase">
                      Published Mobile Application
                    </div>
                    <div className="mt-1 text-sm text-[#d5dbe6]">
                      {project.tagline}
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-[8px] border border-[#c7934b]/25 bg-[#c7934b]/[0.05] p-4">
                <div className="font-mono text-[10px] tracking-[0.15em] text-[#c7934b] uppercase">
                  01 · Business Challenge We Solved
                </div>
                <p className="mt-2 text-sm leading-[1.68] text-[#dce1ea]">
                  {project.problemSolved}
                </p>
              </div>

              <div className="rounded-[8px] border border-white/[0.08] bg-[#080a0e] p-4">
                <div className="font-mono text-[10px] tracking-[0.15em] text-[#4ec5e6] uppercase">
                  02 · What We Engineered
                </div>
                <p className="mt-2 text-sm leading-[1.68] text-[#c5ccd8]">
                  {project.whatWeEngineered}
                </p>
              </div>

              <div>
                <div className="font-mono text-[10px] tracking-[0.15em] text-[#8d96a6] uppercase">
                  03 · Shipped Capabilities
                </div>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {project.deliverables.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2 rounded-[5px] border border-white/[0.07] bg-[#0f1218] px-3 py-2 text-xs text-[#dce1ea]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1b8baa]" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sticky Action Footer */}
            <div className="flex flex-wrap items-center gap-3 border-t border-white/[0.08] bg-[#080a0e] px-6 py-4">
              <button
                type="button"
                onClick={() => openInLiveLab(project.id)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-[5px] border border-[#1b8baa]/70 bg-[#0e3b4d] px-4 py-2.5 font-mono text-xs font-medium tracking-[0.1em] text-[#f5f3ee] uppercase transition-colors hover:bg-[#146b84]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>
                  {project.demoMode === "interactive-sandbox"
                    ? "Open Interactive Sandbox"
                    : "Launch in Live Demo Lab"}
                </span>
              </button>

              {(project.liveUrl || project.storeUrl) && (
                <a
                  href={project.liveUrl || project.storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-[5px] border border-white/15 px-4 py-2.5 font-mono text-xs tracking-[0.1em] text-[#f5f3ee] uppercase transition-colors hover:border-white/35"
                >
                  <span>{project.storeUrl ? "Play Store" : "Open Live"}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
