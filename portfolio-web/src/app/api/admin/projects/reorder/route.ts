import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAudit, requireAdminApi } from "@/lib/auth";

const reorderSchema = z
  .object({
    projectId: z.string().min(1),
    direction: z.enum(["up", "down"]),
  })
  .strict();

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, { requireCsrf: true });
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = reorderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid reorder request." }, { status: 400 });
    }

    const { projectId, direction } = parsed.data;
    const all = await prisma.project.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      select: { id: true, name: true, sortOrder: true },
    });

    const idx = all.findIndex((p) => p.id === projectId);
    if (idx === -1) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= all.length) {
      return NextResponse.json({ ok: true, unchanged: true });
    }

    const current = all[idx];
    const neighbor = all[swapIdx];

    await prisma.$transaction([
      prisma.project.update({
        where: { id: current.id },
        data: { sortOrder: neighbor.sortOrder },
      }),
      prisma.project.update({
        where: { id: neighbor.id },
        data: { sortOrder: current.sortOrder === neighbor.sortOrder ? current.sortOrder + (direction === "up" ? 1 : -1) : current.sortOrder },
      }),
    ]);

    await recordAudit({
      actorId: auth.admin.user.id,
      actorEmail: auth.admin.user.email,
      action: "REORDER_PROJECTS",
      entityType: "Project",
      entityId: current.id,
      summary: `Moved "${current.name}" ${direction}`,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Reorder failed." }, { status: 400 });
  }
}
