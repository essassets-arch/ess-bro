"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { MonolithCanvas } from "./MonolithCanvas";

export function HeroSection() {
  const { categories, projects, settings, setActiveCategory, jumpToSection } =
    usePortfolio();

  const handleCategoryJump = (categoryId: string) => {
    setActiveCategory(categoryId);
    jumpToSection("work");
  };

  const headlineLines = settings.heroHeadline.split("\n");
  const lastLineIndex = headlineLines.length - 1;

  return (
    <section
      id="top"
      className="relative border-b border-white/[0.07] bg-[#060709] pt-16"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid min-h-[calc(100vh-4rem)] grid-cols-1 lg:min-h-[660px] lg:max-h-[860px] lg:grid-cols-12">
          {/* Left Architectural Column (58% -> 7/12 cols) */}
          <div className="flex flex-col justify-between border-b border-white/[0.07] lg:col-span-7 lg:border-b-0 lg:border-r">
            <div className="flex flex-1 flex-col justify-center px-6 py-14 sm:px-12 lg:px-16 lg:py-20">
              <div className="mb-7 inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.18em] text-[#9ba3b0] uppercase">
                <span className="brass-diamond" />
                <span>{settings.heroKicker}</span>
              </div>

              <h1 className="font-display text-[2.65rem] font-semibold leading-[1.01] tracking-[-0.035em] text-[#f5f3ee] sm:text-[3.75rem] xl:text-[4.65rem]">
                {headlineLines.map((line, i) => {
                  const endsWithDot = i === lastLineIndex && line.endsWith(".");
                  const text = endsWithDot ? line.slice(0, -1) : line;
                  return (
                    <React.Fragment key={`${line}-${i}`}>
                      {text}
                      {endsWithDot && <span className="text-[#1b8baa]">.</span>}
                      {i < lastLineIndex && <br />}
                    </React.Fragment>
                  );
                })}
              </h1>

              <p className="mt-7 max-w-[540px] text-[1.02rem] leading-[1.68] text-[#a1a8b5] sm:text-[1.08rem]">
                {settings.heroSubtitle}
              </p>

              {/* Single Dominant Primary CTA + Secondary Exploration Link */}
              <div className="mt-9 flex flex-wrap items-center gap-4 sm:gap-6">
                <button
                  type="button"
                  onClick={() => jumpToSection("live-lab")}
                  className="group inline-flex items-center gap-3 rounded-[6px] border border-[#1b8baa]/70 bg-[#0e3b4d] px-6 py-3.5 text-sm font-semibold tracking-[0.01em] text-[#f5f3ee] transition-all hover:border-[#24a7cc] hover:bg-[#146b84]"
                >
                  <span>{settings.primaryCtaLabel}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory("all");
                    jumpToSection("work");
                  }}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#a1a8b5] transition-colors hover:text-[#f5f3ee]"
                >
                  <span className="tabular-nums">
                    Explore All {projects.length} Shipped Projects
                  </span>
                </button>
              </div>

              {/* Risk-Reversal Microcopy Directly Below CTA */}
              <p className="mt-5 font-mono text-[11px] tracking-[0.06em] text-[#767f90]">
                Test live websites &amp; interactive CRM sandboxes right on this
                page · Direct in-house engineering team · NDA-ready
              </p>
            </div>

            {/* Bottom Architectural Category Index Strip */}
            <div className="border-t border-white/[0.07] bg-[#08090d]/70 px-6 py-4 sm:px-12 lg:px-16">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 font-mono text-[11px] tracking-[0.14em] uppercase">
                {categories.map((cat, idx) => (
                  <React.Fragment key={cat.id}>
                    <button
                      type="button"
                      onClick={() => handleCategoryJump(cat.id)}
                      className="inline-flex items-center gap-1.5 text-[#9ba3b0] transition-colors hover:text-[#f5f3ee]"
                    >
                      <span className="tabular-nums text-[#767f90]">
                        {cat.index}
                      </span>
                      <span>{cat.shortLabel}</span>
                    </button>
                    {idx < categories.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="text-white/20 select-none"
                      >
                        ·
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* Right Interactive 3D Sculptural Monolith Column (42% -> 5/12 cols) */}
          <div className="relative min-h-[380px] bg-[#07090d] sm:min-h-[480px] lg:col-span-5 lg:min-h-full">
            <MonolithCanvas />
          </div>
        </div>
      </div>
    </section>
  );
}
