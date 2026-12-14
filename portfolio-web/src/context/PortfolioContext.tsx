"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  CATEGORIES as SEED_CATEGORIES,
  CategoryMeta,
  PROJECTS as SEED_PROJECTS,
  PortfolioProject,
} from "@/data/projects";
import {
  DEFAULT_SITE_SETTINGS,
  PublicSiteSettings,
} from "@/lib/portfolio-loader";

export type ViewportSize = "desktop" | "tablet" | "mobile";
export type CategoryFilter = string;

interface PortfolioContextValue {
  categories: CategoryMeta[];
  projects: PortfolioProject[];
  settings: PublicSiteSettings;
  activeCategory: CategoryFilter;
  setActiveCategory: (cat: CategoryFilter) => void;
  pitchMode: boolean;
  setPitchMode: (v: boolean) => void;
  togglePitchMode: () => void;
  labProjectId: string;
  setLabProjectId: (id: string) => void;
  labViewport: ViewportSize;
  setLabViewport: (vp: ViewportSize) => void;
  drawerProjectId: string | null;
  setDrawerProjectId: (id: string | null) => void;
  openInLiveLab: (projectId: string, preferredViewport?: ViewportSize) => void;
  jumpToSection: (sectionId: string) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({
  children,
  initialCategories = SEED_CATEGORIES,
  initialProjects = SEED_PROJECTS,
  initialSettings = DEFAULT_SITE_SETTINGS,
}: {
  children: React.ReactNode;
  initialCategories?: CategoryMeta[];
  initialProjects?: PortfolioProject[];
  initialSettings?: PublicSiteSettings;
}) {
  const [categories] = useState<CategoryMeta[]>(initialCategories);
  const [projects] = useState<PortfolioProject[]>(initialProjects);
  const [settings] = useState<PublicSiteSettings>(initialSettings);

  const defaultLabId =
    initialProjects.find((p) => p.id === "axion-charge")?.id ??
    initialProjects[0]?.id ??
    "axion-charge";

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const [pitchMode, setPitchMode] = useState(false);
  const [labProjectId, setLabProjectId] = useState<string>(defaultLabId);
  const [labViewport, setLabViewport] = useState<ViewportSize>("desktop");
  const [drawerProjectId, setDrawerProjectId] = useState<string | null>(null);

  // Support shareable US/UK prospect pitch links (?cat=ecommerce&lab=dr-kinjal&pitch=1)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get("cat");
    const labParam = params.get("lab");
    const pitchParam = params.get("pitch");
    if (
      catParam &&
      (catParam === "all" || categories.some((c) => c.id === catParam))
    ) {
      setActiveCategory(catParam);
    }
    if (labParam && projects.some((p) => p.id === labParam)) {
      setLabProjectId(labParam);
    }
    if (pitchParam === "1") {
      setPitchMode(true);
    }
    const hashId = window.location.hash.replace(/^#/, "");
    if (hashId) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const target = document.getElementById(hashId);
          if (!target) return;
          const top = target.getBoundingClientRect().top + window.scrollY - 64;
          window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
          if (window.__essLenis) {
            window.__essLenis.resize();
            window.__essLenis.scrollTo(Math.max(0, top), { immediate: true });
          }
        });
      });
    }
  }, [categories, projects]);

  const togglePitchMode = useCallback(() => {
    setPitchMode((prev) => !prev);
  }, []);

  const jumpToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    if (window.__essLenis) {
      window.__essLenis.resize();
      window.__essLenis.scrollTo(el, { offset: -64 });
    } else {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const openInLiveLab = useCallback(
    (projectId: string, preferredViewport?: ViewportSize) => {
      const target = projects.find((p) => p.id === projectId);
      setLabProjectId(projectId);
      setDrawerProjectId(null);
      if (preferredViewport) {
        setLabViewport(preferredViewport);
      } else if (target?.demoMode === "mobile-showcase") {
        setLabViewport("mobile");
      } else {
        setLabViewport("desktop");
      }
      const el = document.getElementById("live-lab");
      if (!el) return;
      if (window.__essLenis) {
        window.__essLenis.resize();
        window.__essLenis.scrollTo(el, { offset: -64 });
      } else {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [projects]
  );

  // Global keyboard shortcuts: P toggles Pitch Mode, Escape closes Drawer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isTyping =
        tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (e.key === "Escape") {
        if (drawerProjectId) {
          setDrawerProjectId(null);
        } else if (pitchMode) {
          setPitchMode(false);
        }
        return;
      }
      if (!isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (e.key === "p" || e.key === "P") {
          setPitchMode((prev) => !prev);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerProjectId, pitchMode]);

  return (
    <PortfolioContext.Provider
      value={{
        categories,
        projects,
        settings,
        activeCategory,
        setActiveCategory,
        pitchMode,
        setPitchMode,
        togglePitchMode,
        labProjectId,
        setLabProjectId,
        labViewport,
        setLabViewport,
        drawerProjectId,
        setDrawerProjectId,
        openInLiveLab,
        jumpToSection,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used inside PortfolioProvider");
  }
  return ctx;
}
