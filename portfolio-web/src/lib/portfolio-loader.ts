import { prisma } from "./prisma";
import {
  CategoryMeta,
  DemoMode,
  PortfolioProject,
  ProjectCategory,
  SandboxId,
} from "@/data/projects";

export interface PublicSiteSettings {
  companyName: string;
  tagline: string;
  heroKicker: string;
  heroHeadline: string;
  heroSubtitle: string;
  primaryCtaLabel: string;
  salesEmail: string;
  contactEmail: string;
  phone: string;
  whatsappUrl: string;
  officeAddress: string;
  gstin: string;
  currenciesNote: string;
  overlapNote: string;
}

export const DEFAULT_SITE_SETTINGS: PublicSiteSettings = {
  companyName: "Emperor Smart Solutions Pvt. Ltd.",
  tagline: "You Imagine It, We Engineer It.",
  heroKicker: "00 // ENGINEERING PORTFOLIO · GLOBAL DELIVERY",
  heroHeadline: "Systems\nEngineered\nFor Scale.",
  heroSubtitle:
    "Custom ERPs, D2C storefronts, mobile applications, and AI platforms engineered by Emperor Smart Solutions Pvt. Ltd. for ambitious US, UK, and global teams.",
  primaryCtaLabel: "Launch Live Demo Lab",
  salesEmail: "sales@emperorsmartsolutions.com",
  contactEmail: "contact@emperorsmartsolutions.com",
  phone: "+91 63591 20081",
  whatsappUrl: "https://wa.me/916359120081",
  officeAddress:
    "202, Shitiratna Complex, Panchvati, Navrangpura, Ahmedabad – 380009, Gujarat, India. Monday – Saturday · 10:00 AM – 7:00 PM IST (with scheduled US/UK overlap windows).",
  gstin: "24AAMFE6869R1ZE",
  currenciesNote: "USD · GBP · EUR · INR Accepted",
  overlapNote: "EST / CST / GMT Daily Overlap",
};

export function parseDeliverables(jsonStr: string): string[] {
  try {
    const parsed = JSON.parse(jsonStr);
    if (Array.isArray(parsed)) {
      return parsed.filter((x): x is string => typeof x === "string" && x.trim().length > 0);
    }
    return [];
  } catch {
    return [];
  }
}

export async function loadDynamicPortfolioData(): Promise<{
  categories: CategoryMeta[];
  projects: PortfolioProject[];
  settings: PublicSiteSettings;
}> {
  const [dbCategories, dbProjects, dbSettings] = await Promise.all([
    prisma.category.findMany({
      where: { isVisible: true },
      orderBy: [{ sortOrder: "asc" }, { indexLabel: "asc" }],
    }),
    prisma.project.findMany({
      where: {
        deletedAt: null,
        isPublished: true,
        category: { isVisible: true },
      },
      include: { category: { select: { slug: true } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  const categories: CategoryMeta[] = dbCategories.map((c) => ({
    id: c.slug as ProjectCategory,
    index: c.indexLabel,
    label: c.label,
    shortLabel: c.shortLabel,
    headline: c.headline,
    summary: c.summary,
  }));

  const projects: PortfolioProject[] = dbProjects.map((p) => ({
    id: p.slug,
    name: p.name,
    category: p.category.slug as ProjectCategory,
    featured: p.featured,
    inHouse: p.inHouse,
    sector: p.sector,
    tagline: p.tagline,
    problemSolved: p.problemSolved,
    whatWeEngineered: p.whatWeEngineered,
    deliverables: parseDeliverables(p.deliverablesJson),
    liveUrl: p.liveUrl ?? undefined,
    storeUrl: p.storeUrl ?? undefined,
    demoMode: p.demoMode as DemoMode,
    sandboxId: (p.sandboxId as SandboxId | null) ?? undefined,
    screenshot: p.screenshot ?? undefined,
    secondaryScreenshot: p.secondaryScreenshot ?? undefined,
    appIcon: p.appIcon ?? undefined,
  }));

  const settings: PublicSiteSettings = dbSettings
    ? {
        companyName: dbSettings.companyName,
        tagline: dbSettings.tagline,
        heroKicker: dbSettings.heroKicker,
        heroHeadline: dbSettings.heroHeadline,
        heroSubtitle: dbSettings.heroSubtitle,
        primaryCtaLabel: dbSettings.primaryCtaLabel,
        salesEmail: dbSettings.salesEmail,
        contactEmail: dbSettings.contactEmail,
        phone: dbSettings.phone,
        whatsappUrl: dbSettings.whatsappUrl,
        officeAddress: dbSettings.officeAddress,
        gstin: dbSettings.gstin,
        currenciesNote: dbSettings.currenciesNote,
        overlapNote: dbSettings.overlapNote,
      }
    : DEFAULT_SITE_SETTINGS;

  return { categories, projects, settings };
}
