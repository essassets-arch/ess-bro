"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Tablet,
} from "lucide-react";
import { FEATURED_LAB_IDS, PortfolioProject } from "@/data/projects";
import { usePortfolio, ViewportSize } from "@/context/PortfolioContext";
import { CrmSandboxStage } from "./CrmSandboxStage";

type LabTab = string;

function ScaledLiveIframe({
  url,
  viewport,
  reloadKey,
  title,
}: {
  url: string;
  viewport: ViewportSize;
  reloadKey: number;
  title: string;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageWidth, setStageWidth] = useState(960);
  const [loaded, setLoaded] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    setLoaded(false);
  }, [url, reloadKey]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) setStageWidth(w);
    });
    ro.observe(el);

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    io.observe(el);

    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const targetWidth =
    viewport === "desktop" ? 1366 : viewport === "tablet" ? 768 : 390;
  const availableWidth = Math.max(280, stageWidth - 24);
  const scale = Math.min(1, availableWidth / targetWidth);
  const displayHeight = viewport === "mobile" ? 640 : 560;
  const iframeInternalHeight = Math.round(displayHeight / scale);

  return (
    <div
      ref={stageRef}
      className="relative flex h-full w-full items-start justify-center overflow-hidden bg-[#07090d] p-3"
    >
      {!loaded && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#07090d]/92">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-white/15 border-t-[#1b8baa]" />
          <div className="font-mono text-[10.5px] tracking-[0.14em] text-[#9ba3b0] uppercase">
            Connecting to Live Production Site...
          </div>
        </div>
      )}

      <div
        style={{
          width: `${Math.round(targetWidth * scale)}px`,
          height: `${displayHeight}px`,
        }}
        className={`relative overflow-hidden bg-white shadow-2xl transition-all duration-300 ${
          viewport === "mobile"
            ? "rounded-[24px] border-[6px] border-[#1c212c]"
            : viewport === "tablet"
              ? "rounded-[14px] border-[4px] border-[#1c212c]"
              : "rounded-[4px] border border-white/10"
        }`}
      >
        {inView ? (
          <iframe
            key={`${url}-${reloadKey}`}
            src={url}
            title={`${title} live interactive preview`}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
            referrerPolicy="no-referrer-when-downgrade"
            style={{
              width: `${targetWidth}px`,
              height: `${iframeInternalHeight}px`,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
            className="border-0 bg-white"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#07090d] font-mono text-xs text-[#8d96a6]">
            Scroll to activate live viewport...
          </div>
        )}
      </div>
    </div>
  );
}

function GuidedViewportStage({
  project,
  viewport,
}: {
  project: PortfolioProject;
  viewport: ViewportSize;
}) {
  const maxWidth =
    viewport === "mobile"
      ? "max-w-[390px]"
      : viewport === "tablet"
        ? "max-w-[740px]"
        : "max-w-full";

  return (
    <div
      data-lenis-prevent
      className="flex h-full flex-col items-center justify-start overflow-y-auto bg-[#07090d] p-4 sm:p-6"
    >
      <div
        className={`w-full overflow-hidden rounded-[8px] border border-white/[0.1] bg-[#0c0f15] transition-all duration-300 ${maxWidth}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#10141d] px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.1em] text-[#e4b672] uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Frame-Protected Production Host · Verified Snapshot</span>
          </div>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#0e3b4d] px-3 py-1 font-mono text-[10px] font-medium tracking-[0.1em] text-[#f5f3ee] uppercase transition-colors hover:bg-[#146b84]"
            >
              <span>Launch Live Interactive Site</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          )}
        </div>

        {project.screenshot ? (
          <img
            src={project.screenshot}
            alt={project.name}
            className="w-full object-cover object-top"
          />
        ) : (
          <div className="p-8 text-center">
            <h4 className="font-display text-xl font-semibold text-[#f5f3ee]">
              {project.name}
            </h4>
            <p className="mx-auto mt-2 max-w-[460px] text-sm text-[#9ba3b0]">
              {project.whatWeEngineered}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 border-t border-white/[0.07] bg-[#0a0c10] p-4 sm:grid-cols-2">
          <div>
            <div className="font-mono text-[9.5px] tracking-[0.14em] text-[#c7934b] uppercase">
              Problem Solved
            </div>
            <p className="mt-1 text-xs leading-[1.6] text-[#c5ccd8]">
              {project.problemSolved}
            </p>
          </div>
          <div>
            <div className="font-mono text-[9.5px] tracking-[0.14em] text-[#4ec5e6] uppercase">
              Shipped Engineering
            </div>
            <p className="mt-1 text-xs leading-[1.6] text-[#c5ccd8]">
              {project.whatWeEngineered}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileAppStage({ project }: { project: PortfolioProject }) {
  return (
    <div className="flex h-full items-center justify-center overflow-y-auto bg-[#07090d] p-5">
      <div className="w-full max-w-[370px] overflow-hidden rounded-[28px] border-[5px] border-[#1f2532] bg-[#0c0f15] shadow-2xl">
        {/* Handset Status Strip */}
        <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#090b0f] px-5 py-2.5 font-mono text-[10px] text-[#767f90]">
          <span>ANDROID · LIVE</span>
          <span className="h-1.5 w-10 rounded-full bg-white/15" />
          <span>PLAY STORE</span>
        </div>

        <div className="space-y-5 p-6">
          <div className="flex items-center gap-4">
            {project.appIcon && (
              <img
                src={project.appIcon}
                alt={project.name}
                width={72}
                height={72}
                className="h-[72px] w-[72px] rounded-[18px] border border-white/15 object-cover shadow-lg"
              />
            )}
            <div>
              <div className="font-mono text-[10px] tracking-[0.14em] text-[#c7934b] uppercase">
                {project.sector}
              </div>
              <h4 className="mt-1 font-display text-xl font-semibold text-[#f5f3ee]">
                {project.name}
              </h4>
            </div>
          </div>

          <div className="rounded-[8px] border border-white/[0.07] bg-[#080a0e] p-3.5">
            <div className="font-mono text-[9.5px] tracking-[0.14em] text-[#4ec5e6] uppercase">
              Problem Solved
            </div>
            <p className="mt-1.5 text-xs leading-[1.6] text-[#d3d9e3]">
              {project.problemSolved}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {project.deliverables.map((d) => (
              <div
                key={d}
                className="rounded-[5px] border border-white/[0.07] bg-white/[0.03] px-2.5 py-2 font-mono text-[10px] text-[#c5ccd8]"
              >
                {d}
              </div>
            ))}
          </div>

          {project.storeUrl && (
            <a
              href={project.storeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-[6px] border border-[#1b8baa]/70 bg-[#0e3b4d] py-3 font-mono text-xs font-medium tracking-[0.1em] text-[#f5f3ee] uppercase transition-colors hover:bg-[#146b84]"
            >
              <span>Open on Google Play</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export function LiveDemoLab() {
  const {
    categories,
    projects,
    labProjectId,
    setLabProjectId,
    labViewport,
    setLabViewport,
  } = usePortfolio();
  const [labTab, setLabTab] = useState<LabTab>("featured");
  const [reloadKey, setReloadKey] = useState(0);

  const labTabs = useMemo(
    () => [
      { id: "featured", label: "TOP" },
      ...categories.map((c) => ({ id: c.id, label: c.shortLabel })),
    ],
    [categories]
  );

  const activeProject = useMemo(
    () => projects.find((p) => p.id === labProjectId) ?? projects[0],
    [labProjectId, projects]
  );

  const railProjects = useMemo(() => {
    if (!activeProject) return [];
    if (labTab === "featured") {
      const fromFeatured = FEATURED_LAB_IDS.map((id) =>
        projects.find((p) => p.id === id)
      ).filter((p): p is PortfolioProject => Boolean(p));
      const base =
        fromFeatured.length > 0
          ? fromFeatured
          : projects.filter((p) => p.featured).slice(0, 14);
      const list = base.length > 0 ? base : projects.slice(0, 12);
      if (!list.some((p) => p.id === activeProject.id)) {
        return [activeProject, ...list];
      }
      return list;
    }
    return projects.filter((p) => p.category === labTab);
  }, [labTab, activeProject, projects]);

  if (!activeProject) return null;

  const handleNextDemo = () => {
    const idx = railProjects.findIndex((p) => p.id === activeProject.id);
    const next = railProjects[(idx + 1) % railProjects.length] ?? projects[0];
    setLabProjectId(next.id);
    if (next.demoMode === "mobile-showcase") {
      setLabViewport("mobile");
    }
  };

  const categoryLabel =
    categories.find((c) => c.id === activeProject.category)?.shortLabel ??
    "SYSTEM";

  const statusLabel =
    activeProject.demoMode === "live-iframe"
      ? "LIVE INTERACTIVE"
      : activeProject.demoMode === "interactive-sandbox"
        ? "INTERACTIVE SANDBOX"
        : activeProject.demoMode === "mobile-showcase"
          ? "GOOGLE PLAY APP"
          : "GUIDED PREVIEW";

  const statusColor =
    activeProject.demoMode === "live-iframe"
      ? "bg-[#2ab684]"
      : activeProject.demoMode === "interactive-sandbox"
        ? "bg-[#1b8baa]"
        : "bg-[#c7934b]";

  return (
    <section
      id="live-lab"
      className="scroll-mt-16 border-b border-white/[0.07] bg-[#060709] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Section Intro */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2.5 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-[#9ba3b0] uppercase">
              <span className="brass-diamond" />
              <span>02 // DUAL-ENGINE LIVE DEMO THEATER</span>
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#f5f3ee] sm:text-4xl lg:text-[2.65rem]">
              Use Our Live Work Directly<span className="text-[#1b8baa]">.</span>
            </h2>
            <p className="mt-2 max-w-[660px] text-sm leading-[1.6] text-[#9ba3b0]">
              Switch between Desktop, Tablet, and Mobile viewports to browse
              live client websites or test-drive clickable CRM &amp; ERP
              sandboxes without leaving this page.
            </p>
          </div>
        </div>

        {/* 3-Zone Machined Darkroom Theater (Matches Visual 03) */}
        <div className="overflow-hidden rounded-[12px] border border-white/[0.1] bg-[#0a0c10] shadow-2xl">
          {/* TOP HARDWARE CONTROL BAR */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0d1016] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2.5">
              <span className="brass-diamond" />
              <div>
                <div className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#f5f3ee] uppercase">
                  Live Interactive Demo Lab
                </div>
                <div className="font-mono text-[9.5px] tracking-[0.12em] text-[#767f90] uppercase">
                  Sandbox // Test Real Shipped Work
                </div>
              </div>
            </div>

            {/* Hardware Viewport Switcher */}
            <div
              role="group"
              aria-label="Viewport size switcher"
              className="flex items-center overflow-hidden rounded-[6px] border border-white/[0.11] bg-[#07090d] p-0.5 font-mono text-[10px]"
            >
              {(
                [
                  { id: "desktop", label: "DESKTOP", dim: "1440", Icon: Monitor },
                  { id: "tablet", label: "TABLET", dim: "768", Icon: Tablet },
                  { id: "mobile", label: "MOBILE", dim: "390", Icon: Smartphone },
                ] as const
              ).map(({ id, label, dim, Icon }) => {
                const active = labViewport === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setLabViewport(id)}
                    className={`inline-flex items-center gap-2 rounded-[4px] px-3 py-1.5 transition-colors ${
                      active
                        ? "bg-[#0e3b4d] text-[#f5f3ee]"
                        : "text-[#8d96a6] hover:text-[#f5f3ee]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden text-left leading-tight sm:inline">
                      <span className="block tracking-[0.1em]">{label}</span>
                      <span className="block text-[9px] tabular-nums opacity-70">
                        {dim}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Status + Open External */}
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-[#c5ccd8] uppercase xl:flex">
                <span className={`h-2 w-2 rounded-full ${statusColor}`} />
                <span>{statusLabel}</span>
              </div>

              {activeProject.demoMode === "live-iframe" && (
                <button
                  type="button"
                  onClick={() => setReloadKey((k) => k + 1)}
                  aria-label="Reload live preview"
                  title="Reload live preview"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] border border-white/12 text-[#9ba3b0] transition-colors hover:border-white/30 hover:text-[#f5f3ee]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              )}

              {(activeProject.liveUrl || activeProject.storeUrl) && (
                <a
                  href={activeProject.liveUrl || activeProject.storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[5px] border border-white/15 bg-transparent px-3 py-1.5 font-mono text-[10.5px] tracking-[0.1em] text-[#f5f3ee] uppercase transition-colors hover:border-[#1b8baa] hover:bg-[#0e3b4d]/50"
                >
                  <span>
                    {activeProject.storeUrl ? "Play Store" : "Open Full Site"}
                  </span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          {/* MAIN 2-COLUMN WORKSPACE (Left Project Rail + Right Device Stage) */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT PROJECT SELECTOR RAIL (3/12 cols) */}
            <aside className="flex flex-col border-b border-white/[0.08] bg-[#090b0f] lg:col-span-3 lg:border-b-0 lg:border-r">
              {/* Compact Category Tabs */}
              <div className="grid grid-cols-3 border-b border-white/[0.07] bg-[#0c0f15] p-1.5 sm:grid-cols-6 lg:grid-cols-3">
                {labTabs.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setLabTab(t.id)}
                    className={`rounded-[4px] py-1.5 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors ${
                      labTab === t.id
                        ? "border-b-2 border-[#1b8baa] bg-[#121620] text-[#f5f3ee]"
                        : "text-[#767f90] hover:text-[#d3d9e3]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Scrollable Project List */}
              <div
                data-lenis-prevent
                className="flex max-h-[240px] gap-2 overflow-x-auto p-3 lg:block lg:max-h-[630px] lg:space-y-2 lg:overflow-x-hidden lg:overflow-y-auto"
              >
                {railProjects.map((p) => {
                  const selected = p.id === activeProject.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setLabProjectId(p.id);
                        if (p.demoMode === "mobile-showcase") {
                          setLabViewport("mobile");
                        } else if (labViewport === "mobile" && p.demoMode === "interactive-sandbox") {
                          setLabViewport("desktop");
                        }
                      }}
                      className={`min-w-[210px] shrink-0 rounded-[6px] border p-3 text-left transition-all lg:w-full lg:min-w-0 ${
                        selected
                          ? "border-[#1b8baa]/70 border-l-[3px] border-l-[#1b8baa] bg-[#0f161f]"
                          : "border-white/[0.07] bg-[#0c0e13] hover:border-white/[0.16]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 truncate">
                          {selected && <span className="brass-diamond !h-1.5 !w-1.5" />}
                          <span className="truncate font-display text-[13px] font-semibold text-[#f5f3ee]">
                            {p.name}
                          </span>
                        </div>
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            p.demoMode === "live-iframe"
                              ? "bg-[#2ab684]"
                              : p.demoMode === "interactive-sandbox"
                                ? "bg-[#1b8baa]"
                                : "bg-[#c7934b]"
                          }`}
                        />
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2 font-mono text-[9.5px] text-[#767f90]">
                        <span className="truncate">{p.sector}</span>
                        <span className="shrink-0 uppercase opacity-80">
                          {p.demoMode === "live-iframe"
                            ? "Live"
                            : p.demoMode === "interactive-sandbox"
                              ? "Sandbox"
                              : p.demoMode === "mobile-showcase"
                                ? "App"
                                : "Preview"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* RIGHT CENTERPIECE LIVE STAGE (9/12 cols) */}
            <div className="flex flex-col bg-[#060709] lg:col-span-9">
              {/* Browser URL Chrome Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0c0f15] px-4 py-2">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </div>

                <div className="flex max-w-[460px] flex-1 items-center justify-center truncate rounded-[4px] border border-white/[0.07] bg-[#07090d] px-3 py-1 font-mono text-[10.5px] text-[#9ba3b0]">
                  <span className="truncate">
                    {activeProject.liveUrl ||
                      activeProject.storeUrl ||
                      `sandbox://ess/${activeProject.id}`}
                  </span>
                </div>

                <span className="hidden font-mono text-[10px] tracking-[0.12em] text-[#767f90] uppercase sm:inline tabular-nums">
                  {labViewport === "desktop"
                    ? "1440px"
                    : labViewport === "tablet"
                      ? "768px"
                      : "390px"}
                </span>
              </div>

              {/* Active Demo Viewport */}
              <div className="h-[585px] w-full overflow-hidden">
                {activeProject.demoMode === "live-iframe" &&
                activeProject.liveUrl ? (
                  <ScaledLiveIframe
                    url={activeProject.liveUrl}
                    viewport={labViewport}
                    reloadKey={reloadKey}
                    title={activeProject.name}
                  />
                ) : activeProject.demoMode === "interactive-sandbox" &&
                  activeProject.sandboxId ? (
                  <CrmSandboxStage
                    project={activeProject}
                    sandboxId={activeProject.sandboxId}
                  />
                ) : activeProject.demoMode === "mobile-showcase" ? (
                  <MobileAppStage project={activeProject} />
                ) : (
                  <GuidedViewportStage
                    project={activeProject}
                    viewport={labViewport}
                  />
                )}
              </div>

              {/* Bottom Telemetry Strip (Matches Visual 03) */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#0d1016] px-4 py-3 font-mono text-[10.5px]">
                <div className="flex min-w-0 flex-1 items-center gap-2 text-[#9ba3b0]">
                  <span className="shrink-0 text-[#c7934b] uppercase">
                    CATEGORY: {categoryLabel}
                  </span>
                  <span className="text-white/20">|</span>
                  <span className="truncate text-[#d3d9e3]">
                    {activeProject.tagline}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      setLabViewport(
                        labViewport === "mobile" ? "desktop" : "mobile"
                      )
                    }
                    className="text-[#8d96a6] transition-colors hover:text-[#f5f3ee]"
                  >
                    {labViewport === "mobile"
                      ? "Switch to Desktop View"
                      : "Switch to Mobile View"}
                  </button>
                  <button
                    type="button"
                    onClick={handleNextDemo}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#f5f3ee] transition-colors hover:text-[#4ec5e6]"
                  >
                    <span>Next Demo</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
