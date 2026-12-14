import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordAudit, requireAdminApi } from "@/lib/auth";
import { parseDeliverables } from "@/lib/portfolio-loader";
import { projectCreateSchema } from "../route";

const projectUpdateSchema = projectCreateSchema.partial().strict();

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req, { requireCsrf: false });
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const project = await prisma.project.findFirst({
    where: { id, deletedAt: null },
    include: {
      category: { select: { id: true, slug: true, label: true, shortLabel: true } },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  return NextResponse.json({
    item: {
      ...project,
      deliverables: parseDeliverables(project.deliverablesJson),
    },
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req, { requireCsrf: true });
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const existing = await prisma.project.findFirst({
    where: { id, deletedAt: null },
  });
  if (!existing) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = projectUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid update payload.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.categoryId) {
      const cat = await prisma.category.findUnique({ where: { id: d.categoryId } });
      if (!cat) {
        return NextResponse.json({ error: "Invalid category." }, { status: 400 });
      }
    }

    const updateData: Record<string, unknown> = {};
    if (d.name !== undefined) updateData.name = d.name;
    if (d.slug !== undefined) updateData.slug = d.slug;
    if (d.categoryId !== undefined) updateData.categoryId = d.categoryId;
    if (d.sector !== undefined) updateData.sector = d.sector;
    if (d.tagline !== undefined) updateData.tagline = d.tagline;
    if (d.problemSolved !== undefined) updateData.problemSolved = d.problemSolved;
    if (d.whatWeEngineered !== undefined) updateData.whatWeEngineered = d.whatWeEngineered;
    if (d.deliverables !== undefined) {
      updateData.deliverablesJson = JSON.stringify(d.deliverables);
    }
    if (d.liveUrl !== undefined) updateData.liveUrl = d.liveUrl || null;
    if (d.storeUrl !== undefined) updateData.storeUrl = d.storeUrl || null;
    if (d.demoMode !== undefined) updateData.demoMode = d.demoMode;
    if (d.sandboxId !== undefined) updateData.sandboxId = d.sandboxId || null;
    if (d.screenshot !== undefined) updateData.screenshot = d.screenshot || null;
    if (d.secondaryScreenshot !== undefined) {
      updateData.secondaryScreenshot = d.secondaryScreenshot || null;
    }
    if (d.appIcon !== undefined) updateData.appIcon = d.appIcon || null;
    if (d.featured !== undefined) updateData.featured = d.featured;
    if (d.inHouse !== undefined) updateData.inHouse = d.inHouse;
    if (d.isPublished !== undefined) updateData.isPublished = d.isPublished;
    if (d.sortOrder !== undefined) updateData.sortOrder = d.sortOrder;

    const updated = await prisma.project.update({
      where: { id },
      data: updateData,
      include: {
        category: { select: { id: true, slug: true, label: true, shortLabel: true } },
      },
    });

    await recordAudit({
      actorId: auth.admin.user.id,
      actorEmail: auth.admin.user.email,
      action: "UPDATE_PROJECT",
      entityType: "Project",
      entityId: updated.id,
      summary: `Updated project "${updated.name}"`,
    });

    return NextResponse.json({
      ok: true,
      item: {
        ...updated,
        deliverables: parseDeliverables(updated.deliverablesJson),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to update project (slug may already be in use)." },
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
  const existing = await prisma.project.findFirst({
    where: { id, deletedAt: null },
  });
  if (!existing) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  // Safe soft-delete + archive slug to avoid blocking re-creation
  await prisma.project.update({
    where: { id },
    data: {
      deletedAt: new Date(),
      isPublished: false,
      slug: `${existing.slug}-deleted-${Date.now().toString(36)}`,
    },
  });

  await recordAudit({
    actorId: auth.admin.user.id,
    actorEmail: auth.admin.user.email,
    action: "DELETE_PROJECT",
    entityType: "Project",
    entityId: id,
    summary: `Removed project "${existing.name}"`,
  });

  return NextResponse.json({ ok: true });
}
