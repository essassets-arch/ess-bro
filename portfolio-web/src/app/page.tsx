import React from "react";
import { loadDynamicPortfolioData } from "@/lib/portfolio-loader";
import { PortfolioProvider } from "@/context/PortfolioContext";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { CookieConsentBanner } from "@/components/legal/CookieConsentBanner";
import { Navbar } from "@/components/layout/Navbar";
import { HeroSection } from "@/components/hero/HeroSection";
import { CategoryShowcase } from "@/components/work/CategoryShowcase";
import { LiveDemoLab } from "@/components/lab/LiveDemoLab";
import { ScopeBuilderSection } from "@/components/scope/ScopeBuilderSection";
import { UsEngagementSection } from "@/components/engagement/UsEngagementSection";
import { Footer } from "@/components/layout/Footer";
import { CaseStudyDrawer } from "@/components/work/CaseStudyDrawer";
import { PitchModeDock } from "@/components/layout/PitchModeDock";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { categories, projects, settings } = await loadDynamicPortfolioData();

  return (
    <PortfolioProvider
      initialCategories={categories}
      initialProjects={projects}
      initialSettings={settings}
    >
      <SmoothScroll />
      <div className="min-h-screen overflow-x-clip bg-[#060709] text-[#f5f3ee]">
        <Navbar />
        <main>
          <HeroSection />
          <CategoryShowcase />
          <LiveDemoLab />
          <ScopeBuilderSection />
          <UsEngagementSection />
        </main>
        <Footer />
        <CaseStudyDrawer />
        <PitchModeDock />
        <CookieConsentBanner />
      </div>
    </PortfolioProvider>
  );
}
