import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAudit, requireAdminApi } from "@/lib/auth";

const updateBriefSchema = z
  .object({
    status: z.enum(["NEW", "IN_REVIEW", "QUOTED", "WON", "ARCHIVED"]).optional(),
    internalNotes: z.string().max(2500).optional(),
  })
  .strict();

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req, { requireCsrf: true });
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const existing = await prisma.clientBrief.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Brief not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = updateBriefSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid brief update." },
        { status: 400 }
      );
    }

    const updated = await prisma.clientBrief.update({
      where: { id },
      data: parsed.data,
    });

    await recordAudit({
      actorId: auth.admin.user.id,
      actorEmail: auth.admin.user.email,
      action: "UPDATE_BRIEF",
      entityType: "ClientBrief",
      entityId: updated.id,
      summary: `Updated brief ${updated.referenceId} status to ${updated.status}`,
    });

    return NextResponse.json({ ok: true, item: updated });
  } catch {
    return NextResponse.json(
      { error: "Unable to update brief." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req, { requireCsrf: true });
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const existing = await prisma.clientBrief.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Brief not found." }, { status: 404 });
  }

  await prisma.clientBrief.delete({ where: { id } });

  await recordAudit({
    actorId: auth.admin.user.id,
    actorEmail: auth.admin.user.email,
    action: "DELETE_BRIEF",
    entityType: "ClientBrief",
    entityId: id,
    summary: `Deleted brief ${existing.referenceId}`,
  });

  return NextResponse.json({ ok: true });
}
