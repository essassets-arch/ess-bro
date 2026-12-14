import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAudit, requireAdminApi } from "@/lib/auth";

const createCategorySchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(2)
      .max(60)
      .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens."),
    indexLabel: z.string().trim().min(1).max(6),
    label: z.string().trim().min(2).max(80),
    shortLabel: z.string().trim().min(2).max(20),
    headline: z.string().trim().min(4).max(160),
    summary: z.string().trim().min(10).max(400),
    sortOrder: z.number().int().min(0).max(10000).default(60),
    isVisible: z.boolean().default(true),
  })
  .strict();

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, { requireCsrf: false });
  if (!auth.ok) return auth.response;

  const items = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { indexLabel: "asc" }],
    include: {
      _count: {
        select: { projects: { where: { deletedAt: null } } },
      },
    },
  });

  return NextResponse.json({
    items: items.map((c) => ({
      ...c,
      projectCount: c._count.projects,
    })),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, { requireCsrf: true });
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = createCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category fields." },
        { status: 400 }
      );
    }

    const created = await prisma.category.create({ data: parsed.data });

    await recordAudit({
      actorId: auth.admin.user.id,
      actorEmail: auth.admin.user.email,
      action: "CREATE_CATEGORY",
      entityType: "Category",
      entityId: created.id,
      summary: `Created category "${created.label}"`,
    });

    return NextResponse.json({ ok: true, item: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create category (slug may already exist)." },
      { status: 400 }
    );
  }
}
