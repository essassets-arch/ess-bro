import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAudit, requireAdminApi } from "@/lib/auth";
import { parseDeliverables } from "@/lib/portfolio-loader";

const safeOptionalUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .nullable()
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "URL must start with http:// or https://" }
  );

const safeOptionalMediaPath = z
  .string()
  .trim()
  .max(400)
  .optional()
  .nullable()
  .refine(
    (val) => {
      if (!val) return true;
      return (
        val.startsWith("/media/") ||
        val.startsWith("/api/uploads/") ||
        val.startsWith("https://")
      );
    },
    { message: "Media path must be a valid uploaded asset or https URL." }
  );

export const projectCreateSchema = z
  .object({
    name: z.string().trim().min(2, "Project name is required.").max(120),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/, "Slug can contain only lowercase letters, numbers, and hyphens.")
      .max(100)
      .optional(),
    categoryId: z.string().trim().min(1, "Category is required."),
    sector: z.string().trim().min(2, "Sector / industry is required.").max(120),
    tagline: z.string().trim().min(8, "Short tagline is required.").max(260),
    problemSolved: z.string().trim().min(15, "Problem solved note is required.").max(1200),
    whatWeEngineered: z.string().trim().min(15, "Engineering summary is required.").max(1200),
    deliverables: z.array(z.string().trim().min(1).max(60)).max(8).default([]),
    liveUrl: safeOptionalUrl,
    storeUrl: safeOptionalUrl,
    demoMode: z.enum([
      "live-iframe",
      "interactive-sandbox",
      "guided-viewport",
      "mobile-showcase",
    ]),
    sandboxId: z
      .enum([
        "himalaya",
        "organic-hills",
        "mel-ayurveda",
        "penta-pure",
        "convoza",
        "pulsedm",
        "talknex",
      ])
      .optional()
      .nullable(),
    screenshot: safeOptionalMediaPath,
    secondaryScreenshot: safeOptionalMediaPath,
    appIcon: safeOptionalMediaPath,
    featured: z.boolean().default(false),
    inHouse: z.boolean().default(false),
    isPublished: z.boolean().default(true),
    sortOrder: z.number().int().min(0).max(100000).optional(),
  })
  .strict();

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

const ALLOWED_SORT_FIELDS = new Set(["sortOrder", "name", "updatedAt"]);

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, { requireCsrf: false });
  if (!auth.ok) return auth.response;

  const sp = req.nextUrl.searchParams;
  const search = (sp.get("search") || "").trim();
  const category = (sp.get("category") || "").trim();
  const demoMode = (sp.get("demoMode") || "").trim();
  const status = (sp.get("status") || "all").trim();
  const featured = (sp.get("featured") || "").trim();

  const sortParam = sp.get("sort") || "sortOrder";
  const sortField = ALLOWED_SORT_FIELDS.has(sortParam) ? sortParam : "sortOrder";
  const sortDir = sp.get("dir") === "desc" ? "desc" : "asc";

  const page = Math.max(1, Number.parseInt(sp.get("page") || "1", 10) || 1);
  const limit = Math.min(
    50,
    Math.max(5, Number.parseInt(sp.get("limit") || "15", 10) || 15)
  );

  const where: Record<string, unknown> = { deletedAt: null };
  if (category && category !== "all") {
    where.category = { slug: category };
  }
  if (demoMode && demoMode !== "all") {
    where.demoMode = demoMode;
  }
  if (status === "published") {
    where.isPublished = true;
  } else if (status === "draft") {
    where.isPublished = false;
  }
  if (featured === "true") {
    where.featured = true;
  }
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { sector: { contains: search } },
      { tagline: { contains: search } },
      { slug: { contains: search } },
    ];
  }

  const [total, items, categories] = await Promise.all([
    prisma.project.count({ where }),
    prisma.project.findMany({
      where,
      include: {
        category: {
          select: { id: true, slug: true, label: true, shortLabel: true },
        },
      },
      orderBy: [{ [sortField]: sortDir }, { id: "asc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, slug: true, label: true, shortLabel: true },
    }),
  ]);

  return NextResponse.json({
    items: items.map((p) => ({
      ...p,
      deliverables: parseDeliverables(p.deliverablesJson),
    })),
    categories,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, { requireCsrf: true });
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = projectCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid project data.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });
    if (!category) {
      return NextResponse.json(
        { error: "Selected category does not exist." },
        { status: 400 }
      );
    }

    let slug = data.slug || slugify(data.name) || `project-${Date.now()}`;
    const existingSlug = await prisma.project.findUnique({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    }

    let sortOrder = data.sortOrder;
    if (sortOrder === undefined) {
      const last = await prisma.project.findFirst({
        where: { deletedAt: null },
        orderBy: { sortOrder: "desc" },
        select: { sortOrder: true },
      });
      sortOrder = (last?.sortOrder ?? 0) + 10;
    }

    const created = await prisma.project.create({
      data: {
        slug,
        name: data.name,
        categoryId: data.categoryId,
        sector: data.sector,
        tagline: data.tagline,
        problemSolved: data.problemSolved,
        whatWeEngineered: data.whatWeEngineered,
        deliverablesJson: JSON.stringify(data.deliverables),
        liveUrl: data.liveUrl || null,
        storeUrl: data.storeUrl || null,
        demoMode: data.demoMode,
        sandboxId: data.sandboxId || null,
        screenshot: data.screenshot || null,
        secondaryScreenshot: data.secondaryScreenshot || null,
        appIcon: data.appIcon || null,
        featured: data.featured,
        inHouse: data.inHouse,
        isPublished: data.isPublished,
        sortOrder,
      },
      include: {
        category: { select: { id: true, slug: true, label: true, shortLabel: true } },
      },
    });

    await recordAudit({
      actorId: auth.admin.user.id,
      actorEmail: auth.admin.user.email,
      action: "CREATE_PROJECT",
      entityType: "Project",
      entityId: created.id,
      summary: `Created project "${created.name}" in ${category.label}`,
    });

    return NextResponse.json(
      {
        ok: true,
        item: {
          ...created,
          deliverables: parseDeliverables(created.deliverablesJson),
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create project." },
      { status: 400 }
    );
  }
}
