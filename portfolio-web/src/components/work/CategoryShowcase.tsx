"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpRight,
  ExternalLink,
  Layers,
  Play,
  Search,
  Smartphone,
} from "lucide-react";
import { PortfolioProject } from "@/data/projects";
import { usePortfolio } from "@/context/PortfolioContext";

function DemoModePill({ mode }: { mode: PortfolioProject["demoMode"] }) {
  if (mode === "live-iframe") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[3px] border border-[#2ab684]/35 bg-[#2ab684]/10 px-2 py-0.5 font-mono text-[9.5px] tracking-[0.12em] text-[#5ce0af] uppercase">
        <span className="h-1.5 w-1.5 rounded-full bg-[#2ab684]" />
        Live Interactive
      </span>
    );
  }
  if (mode === "interactive-sandbox") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[3px] border border-[#1b8baa]/45 bg-[#146b84]/18 px-2 py-0.5 font-mono text-[9.5px] tracking-[0.12em] text-[#66d1ef] uppercase">
        <span className="h-1.5 w-1.5 rounded-full bg-[#1b8baa]" />
        Sandbox
      </span>
    );
  }
  if (mode === "mobile-showcase") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[3px] border border-white/15 bg-white/[0.04] px-2 py-0.5 font-mono text-[9.5px] tracking-[0.12em] text-[#c8d0dc] uppercase">
        <Smartphone className="h-2.5 w-2.5" />
        Play Store
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[3px] border border-[#c7934b]/40 bg-[#c7934b]/12 px-2 py-0.5 font-mono text-[9.5px] tracking-[0.12em] text-[#e4b672] uppercase">
      <span className="brass-diamond !h-1.5 !w-1.5" />
      Guided Preview
    </span>
  );
}

function FeaturedCard({
  project,
  large = false,
}: {
  project: PortfolioProject;
  large?: boolean;
}) {
  const { openInLiveLab, setDrawerProjectId } = usePortfolio();
  const isMobile = project.category === "mobile-apps";

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-[10px] border border-white/[0.08] bg-[#0c0e12] transition-colors hover:border-white/[0.18] ${
        large ? "lg:row-span-2" : ""
      }`}
    >
      {/* Visual Viewport Header */}
      <div
        className={`relative overflow-hidden border-b border-white/[0.07] bg-[#080a0e] ${
          large
            ? "h-[240px] sm:h-[320px] lg:h-[360px]"
            : "h-[180px] sm:h-[200px]"
        }`}
      >
        {isMobile ? (
          <div className="flex h-full items-center justify-between gap-5 px-6 py-6 sm:px-8">
            <div className="flex items-center gap-4">
              {project.appIcon && (
                <img
                  src={project.appIcon}
                  alt={project.name}
                  width={76}
                  height={76}
                  className="h-16 w-16 rounded-[16px] border border-white/15 bg-[#12151c] object-cover shadow-lg sm:h-20 sm:w-20"
                />
              )}
              <div>
                <span className="font-mono text-[10px] tracking-[0.15em] text-[#767f90] uppercase">
                  {project.sector}
                </span>
                <h4 className="mt-1 font-display text-xl font-semibold text-[#f5f3ee]">
                  {project.name}
                </h4>
                <div className="mt-2">
                  <DemoModePill mode={project.demoMode} />
                </div>
              </div>
            </div>
            <div className="hidden h-full max-w-[140px] flex-col justify-between rounded-[14px] border border-white/10 bg-[#10131a] p-3 font-mono text-[9.5px] text-[#9ba3b0] sm:flex">
              <div className="flex items-center justify-between text-[#767f90]">
                <span>ANDROID</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#2ab684]" />
              </div>
              <div className="space-y-1.5">
                {project.deliverables.slice(0, 3).map((d) => (
                  <div
                    key={d}
                    className="truncate rounded-[3px] border border-white/[0.06] bg-white/[0.03] px-1.5 py-1 text-[9px] text-[#d3d9e3]"
                  >
                    {d}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Hardware Frame Chrome */}
            <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#0e1117] px-3.5 py-2">
              <div className="flex items-center gap-2 truncate font-mono text-[10px] tracking-[0.06em] text-[#8d96a6]">
                <span className="brass-diamond !h-1.5 !w-1.5" />
                <span className="truncate">
                  {project.liveUrl
                    ? project.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")
                    : `${project.name} · Enterprise System`}
                </span>
              </div>
              <DemoModePill mode={project.demoMode} />
            </div>

            {project.screenshot ? (
              <div className="relative h-[calc(100%-33px)] w-full overflow-hidden bg-[#090b0f]">
                <img
                  src={project.screenshot}
                  alt={project.name}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0c0e12] to-transparent" />
              </div>
            ) : (
              <div className="flex h-[calc(100%-33px)] items-center justify-center p-6 text-center font-mono text-xs text-[#767f90]">
                {project.sector}
              </div>
            )}
          </>
        )}
      </div>

      {/* Architectural Metadata & Actions */}
      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="brass-diamond" />
              <h4 className="font-display text-[1.08rem] font-semibold tracking-[-0.01em] text-[#f5f3ee] sm:text-[1.18rem]">
                {project.name}
              </h4>
            </div>
            {project.inHouse && (
              <span className="rounded-[3px] border border-[#c7934b]/40 bg-[#c7934b]/10 px-2 py-0.5 font-mono text-[9.5px] tracking-[0.12em] text-[#e4b672] uppercase">
                In-House Product
              </span>
            )}
          </div>

          <p className="mt-2 text-sm leading-[1.58] text-[#9ba3b0]">
            {project.tagline}
          </p>

          {large && (
            <div className="mt-4 rounded-[6px] border border-white/[0.06] bg-[#080a0e] px-3.5 py-3">
              <div className="font-mono text-[9.5px] tracking-[0.15em] text-[#c7934b] uppercase">
                Problem Solved
              </div>
              <p className="mt-1 text-[13px] leading-[1.55] text-[#c5ccd8]">
                {project.problemSolved}
              </p>
            </div>
          )}

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {project.deliverables.slice(0, large ? 4 : 3).map((tag) => (
              <span
                key={tag}
                className="rounded-[4px] border border-white/[0.07] bg-white/[0.025] px-2 py-0.5 font-mono text-[10px] text-[#9ba3b0]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-2.5 border-t border-white/[0.06] pt-4">
          <button
            type="button"
            onClick={() => openInLiveLab(project.id)}
            className="inline-flex items-center gap-2 rounded-[5px] border border-[#1b8baa]/60 bg-[#0e3b4d] px-3.5 py-2 font-mono text-[10.5px] font-medium tracking-[0.08em] text-[#f5f3ee] uppercase transition-colors hover:bg-[#146b84]"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>
              {project.demoMode === "interactive-sandbox"
                ? "Try Interactive Sandbox"
                : project.demoMode === "live-iframe"
                  ? "Use Live Site"
                  : project.demoMode === "mobile-showcase"
                    ? "Inspect App"
                    : "Preview in Lab"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setDrawerProjectId(project.id)}
            className="inline-flex items-center gap-1.5 rounded-[5px] border border-white/12 bg-transparent px-3 py-2 font-mono text-[10.5px] tracking-[0.08em] text-[#c5ccd8] uppercase transition-colors hover:border-white/25 hover:text-[#f5f3ee]"
          >
            <Layers className="h-3 w-3" />
            <span>Case Brief</span>
          </button>

          {(project.liveUrl || project.storeUrl) && (
            <a
              href={project.liveUrl || project.storeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${project.name} in new tab`}
              className="ml-auto inline-flex items-center gap-1 font-mono text-[10.5px] tracking-[0.08em] text-[#8d96a6] uppercase transition-colors hover:text-[#f5f3ee]"
            >
              <span>Live</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function CompactProjectRow({ project }: { project: PortfolioProject }) {
  const { openInLiveLab, setDrawerProjectId } = usePortfolio();
  return (
    <div className="group flex flex-col justify-between gap-3 rounded-[8px] border border-white/[0.07] bg-[#0b0d11] p-4 transition-colors hover:border-white/[0.17] hover:bg-[#0f1218]">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {project.appIcon ? (
              <img
                src={project.appIcon}
                alt={project.name}
                width={32}
                height={32}
                className="h-8 w-8 rounded-[8px] border border-white/10 object-cover"
              />
            ) : (
              <span className="brass-diamond mt-1" />
            )}
            <div>
              <h5 className="font-display text-[15px] font-semibold text-[#f5f3ee]">
                {project.name}
              </h5>
              <div className="font-mono text-[10px] tracking-[0.08em] text-[#767f90] uppercase">
                {project.sector}
              </div>
            </div>
          </div>
          <DemoModePill mode={project.demoMode} />
        </div>

        <p className="mt-2.5 line-clamp-2 text-[13px] leading-[1.55] text-[#9ba3b0]">
          {project.problemSolved}
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openInLiveLab(project.id)}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-[0.1em] text-[#4ec5e6] uppercase transition-colors hover:text-[#f5f3ee]"
          >
            <Play className="h-2.5 w-2.5 fill-current" />
            <span>
              {project.demoMode === "interactive-sandbox"
                ? "Sandbox"
                : project.demoMode === "live-iframe"
                  ? "Live Demo"
                  : "Lab View"}
            </span>
          </button>
          <span className="text-white/15">|</span>
          <button
            type="button"
            onClick={() => setDrawerProjectId(project.id)}
            className="font-mono text-[10px] tracking-[0.1em] text-[#9ba3b0] uppercase transition-colors hover:text-[#f5f3ee]"
          >
            Case Brief
          </button>
        </div>

        {(project.liveUrl || project.storeUrl) && (
          <a
            href={project.liveUrl || project.storeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[10px] text-[#767f90] transition-colors hover:text-[#f5f3ee]"
          >
            <span className="hidden sm:inline">
              {project.storeUrl ? "Play Store" : "Visit"}
            </span>
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  );
}

export function CategoryShowcase() {
  const { categories, projects, activeCategory, setActiveCategory } =
    usePortfolio();
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: projects.length };
    for (const c of categories) {
      map[c.id] = 0;
    }
    for (const p of projects) {
      map[p.category] = (map[p.category] ?? 0) + 1;
    }
    return map;
  }, [categories, projects]);

  const normalizedQuery = query.trim().toLowerCase();

  const visibleCategories = useMemo(() => {
    const base =
      activeCategory === "all"
        ? categories
        : categories.filter((c) => c.id === activeCategory);

    return base
      .map((cat) => {
        const items = projects.filter((p) => {
          if (p.category !== cat.id) return false;
          if (!normalizedQuery) return true;
          return (
            p.name.toLowerCase().includes(normalizedQuery) ||
            p.sector.toLowerCase().includes(normalizedQuery) ||
            p.tagline.toLowerCase().includes(normalizedQuery) ||
            p.problemSolved.toLowerCase().includes(normalizedQuery) ||
            p.deliverables.some((d) =>
              d.toLowerCase().includes(normalizedQuery)
            )
          );
        });
        return { ...cat, items };
      })
      .filter((c) => c.items.length > 0);
  }, [activeCategory, categories, normalizedQuery, projects]);

  const totalMatching = visibleCategories.reduce(
    (sum, c) => sum + c.items.length,
    0
  );

  return (
    <section
      id="work"
      className="relative border-b border-white/[0.07] bg-[#060709] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Section Masthead & Rail-Divided Filter Bar (Matches Visual 02) */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/[0.07] pb-8 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-[#9ba3b0] uppercase">
              <span className="brass-diamond" />
              <span>01 // COMPLETE SHIPPED PORTFOLIO</span>
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#f5f3ee] sm:text-4xl lg:text-[2.75rem]">
              Category-Wise Systems<span className="text-[#1b8baa]">.</span>
            </h2>
            <p className="mt-2.5 max-w-[600px] text-sm leading-[1.65] text-[#9ba3b0] sm:text-[15px]">
              Every shipped storefront, custom ERP/CRM, in-house AI product,
              mobile app, and web platform — organized cleanly by vertical.
            </p>
          </div>

          <div className="min-w-0 flex flex-col gap-3 lg:items-end">
            {/* Hardware Rail Category Switcher */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex max-w-full flex-wrap items-center overflow-hidden rounded-[6px] border border-white/[0.1] bg-[#0b0d12]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === "all"}
                onClick={() => setActiveCategory("all")}
                className={`px-3.5 py-2 font-mono text-[10.5px] tracking-[0.12em] uppercase transition-colors ${
                  activeCategory === "all"
                    ? "bg-[#0e3b4d] text-[#f5f3ee]"
                    : "text-[#8d96a6] hover:bg-white/[0.03] hover:text-[#f5f3ee]"
                }`}
              >
                ALL{" "}
                <span className="tabular-nums opacity-75">{counts.all}</span>
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 py-2 font-mono text-[10.5px] tracking-[0.12em] uppercase transition-colors ${
                    activeCategory === cat.id
                      ? "bg-[#0e3b4d] text-[#f5f3ee]"
                      : "text-[#8d96a6] hover:bg-white/[0.03] hover:text-[#f5f3ee]"
                  }`}
                >
                  {cat.shortLabel}{" "}
                  <span className="tabular-nums opacity-70">
                    {counts[cat.id] ?? 0}
                  </span>
                </button>
              ))}
            </div>

            {/* Instant Search Field */}
            <div className="relative w-full sm:w-[320px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6c7484]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by project, industry, or problem..."
                aria-label="Search portfolio projects"
                className="w-full rounded-[5px] border border-white/[0.09] bg-[#0c0e13] py-2 pl-9 pr-3 text-xs text-[#f5f3ee] placeholder-[#6c7484] transition-colors focus:border-[#1b8baa]/60 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Empty State */}
        {totalMatching === 0 && (
          <div className="my-12 rounded-[10px] border border-white/[0.08] bg-[#0c0e12] p-10 text-center">
            <p className="font-display text-lg text-[#f5f3ee]">
              No matching projects found for &ldquo;{query}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveCategory("all");
              }}
              className="mt-4 rounded-[5px] border border-[#1b8baa]/60 bg-[#0e3b4d] px-4 py-2 font-mono text-xs tracking-[0.1em] text-[#f5f3ee] uppercase hover:bg-[#146b84]"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Category-Wise Chapters */}
        <div className="mt-14 space-y-20">
          {visibleCategories.map((cat) => {
            const featured = cat.items.filter((p) => p.featured).slice(0, 3);
            const featuredIds = new Set(featured.map((p) => p.id));
            const rest = cat.items.filter((p) => !featuredIds.has(p.id));

            return (
              <div key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-24">
                {/* Category Header Row */}
                <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                  <div>
                    <div className="inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] text-[#8d96a6] uppercase">
                      <span className="brass-diamond" />
                      <span>
                        {cat.index} {"//"} {cat.label}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.025em] text-[#f5f3ee] sm:text-3xl">
                      {cat.headline}
                    </h3>
                    <p className="mt-1.5 max-w-[660px] text-sm text-[#9ba3b0]">
                      {cat.summary}
                    </p>
                  </div>
                  <div className="font-mono text-[11px] tracking-[0.12em] text-[#767f90] uppercase tabular-nums">
                    {cat.items.length}{" "}
                    {cat.items.length === 1 ? "System" : "Systems"} Shipped
                  </div>
                </div>

                {/* Asymmetric Bento Grid (1 Large Left + 2 Stacked Right, matching Visual 02) */}
                {featured.length >= 3 ? (
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <div className="lg:col-span-7 flex">
                      <div className="w-full flex">
                        <FeaturedCard project={featured[0]} large />
                      </div>
                    </div>
                    <div className="flex flex-col gap-5 lg:col-span-5">
                      <FeaturedCard project={featured[1]} />
                      <FeaturedCard project={featured[2]} />
                    </div>
                  </div>
                ) : featured.length > 0 ? (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {featured.map((p) => (
                      <FeaturedCard key={p.id} project={p} />
                    ))}
                  </div>
                ) : null}

                {/* Additional Projects in This Category (Zero Clutter Index Grid) */}
                {rest.length > 0 && (
                  <div className="mt-6">
                    <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#767f90] uppercase">
                      <span>More {cat.label}</span>
                      <span className="tabular-nums">
                        +{rest.length} Live{" "}
                        {rest.length === 1 ? "Project" : "Projects"}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                      {rest.map((p) => (
                        <CompactProjectRow key={p.id} project={p} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
