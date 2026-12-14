import { PrismaClient } from "@prisma/client";
import { CATEGORIES, PROJECTS } from "../src/data/projects";
import { hashPassword } from "../src/lib/password";
import { DEFAULT_SITE_SETTINGS } from "../src/lib/portfolio-loader";

const prisma = new PrismaClient();

async function main() {
  console.log("=== Seeding Emperor Smart Solutions Dynamic Portfolio DB ===");

  // 1. Seed Site Settings
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      ...DEFAULT_SITE_SETTINGS,
    },
  });
  console.log("SiteSettings verified.");

  // 2. Seed Initial Owner Admin Account from env
  const adminEmail = (
    process.env.ADMIN_EMAIL || "admin@emperorsmartsolutions.com"
  )
    .trim()
    .toLowerCase();
  const adminName = process.env.ADMIN_NAME || "Emperor Admin";
  const adminPassword =
    process.env.ADMIN_INITIAL_PASSWORD || "Emperor@Admin2026!";

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: adminEmail },
  });
  if (!existingAdmin) {
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        name: adminName,
        role: "OWNER",
        passwordHash: hashPassword(adminPassword),
        active: true,
      },
    });
    console.log(`Created Owner Admin account: ${adminEmail}`);
  } else {
    console.log(`Owner Admin account already exists: ${adminEmail}`);
  }

  // 3. Seed All 5 Categories
  const categoryIdBySlug = new Map<string, string>();
  for (let i = 0; i < CATEGORIES.length; i++) {
    const cat = CATEGORIES[i];
    const row = await prisma.category.upsert({
      where: { slug: cat.id },
      update: {
        indexLabel: cat.index,
        label: cat.label,
        shortLabel: cat.shortLabel,
        headline: cat.headline,
        summary: cat.summary,
        sortOrder: (i + 1) * 10,
      },
      create: {
        slug: cat.id,
        indexLabel: cat.index,
        label: cat.label,
        shortLabel: cat.shortLabel,
        headline: cat.headline,
        summary: cat.summary,
        sortOrder: (i + 1) * 10,
        isVisible: true,
      },
    });
    categoryIdBySlug.set(cat.id, row.id);
  }
  console.log(`Seeded ${categoryIdBySlug.size} categories.`);

  // 4. Seed All 42 Verified Projects
  let createdOrVerified = 0;
  for (let i = 0; i < PROJECTS.length; i++) {
    const p = PROJECTS[i];
    const categoryId = categoryIdBySlug.get(p.category);
    if (!categoryId) {
      throw new Error(`Missing categoryId for ${p.category}`);
    }
    await prisma.project.upsert({
      where: { slug: p.id },
      update: {},
      create: {
        slug: p.id,
        name: p.name,
        categoryId,
        featured: p.featured,
        inHouse: Boolean(p.inHouse),
        isPublished: true,
        sortOrder: (i + 1) * 10,
        sector: p.sector,
        tagline: p.tagline,
        problemSolved: p.problemSolved,
        whatWeEngineered: p.whatWeEngineered,
        deliverablesJson: JSON.stringify(p.deliverables),
        liveUrl: p.liveUrl ?? null,
        storeUrl: p.storeUrl ?? null,
        demoMode: p.demoMode,
        sandboxId: p.sandboxId ?? null,
        screenshot: p.screenshot ?? null,
        secondaryScreenshot: p.secondaryScreenshot ?? null,
        appIcon: p.appIcon ?? null,
      },
    });
    createdOrVerified++;
  }
  console.log(`Verified ${createdOrVerified}/42 portfolio projects in database.`);
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
