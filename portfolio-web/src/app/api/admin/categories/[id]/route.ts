import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAudit, requireAdminApi } from "@/lib/auth";

const updateCategorySchema = z
  .object({
    indexLabel: z.string().trim().min(1).max(6).optional(),
    label: z.string().trim().min(2).max(80).optional(),
    shortLabel: z.string().trim().min(2).max(20).optional(),
    headline: z.string().trim().min(4).max(160).optional(),
    summary: z.string().trim().min(10).max(400).optional(),
    sortOrder: z.number().int().min(0).max(10000).optional(),
    isVisible: z.boolean().optional(),
  })
  .strict();

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req, { requireCsrf: true });
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = updateCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category update." },
        { status: 400 }
      );
    }

    const updated = await prisma.category.update({
      where: { id },
      data: parsed.data,
    });

    await recordAudit({
      actorId: auth.admin.user.id,
      actorEmail: auth.admin.user.email,
      action: "UPDATE_CATEGORY",
      entityType: "Category",
      entityId: updated.id,
      summary: `Updated category "${updated.label}"`,
    });

    return NextResponse.json({ ok: true, item: updated });
  } catch {
    return NextResponse.json(
      { error: "Unable to update category." },
      { status: 400 }
    );
  }
}
