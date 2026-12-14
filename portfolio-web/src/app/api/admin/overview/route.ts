import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, { requireCsrf: false });
  if (!auth.ok) return auth.response;

  const [
    publishedCount,
    draftCount,
    liveIframeCount,
    featuredCount,
    newBriefsCount,
    totalBriefsCount,
    categories,
    recentNewBriefs,
    recentDrafts,
    recentActivity,
  ] = await Promise.all([
    prisma.project.count({ where: { deletedAt: null, isPublished: true } }),
    prisma.project.count({ where: { deletedAt: null, isPublished: false } }),
    prisma.project.count({
      where: { deletedAt: null, isPublished: true, demoMode: "live-iframe" },
    }),
    prisma.project.count({
      where: { deletedAt: null, isPublished: true, featured: true },
    }),
    prisma.clientBrief.count({ where: { status: "NEW" } }),
    prisma.clientBrief.count(),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }],
      include: {
        _count: {
          select: {
            projects: { where: { deletedAt: null, isPublished: true } },
          },
        },
      },
    }),
    prisma.clientBrief.findMany({
      where: { status: "NEW" },
      orderBy: { createdAt: "desc" },
      take: 4,
      select: {
        id: true,
        referenceId: true,
        name: true,
        email: true,
        systemType: true,
        timeline: true,
        createdAt: true,
      },
    }),
    prisma.project.findMany({
      where: { deletedAt: null, isPublished: false },
      orderBy: { updatedAt: "desc" },
      take: 3,
      select: { id: true, name: true, sector: true, updatedAt: true },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 7,
    }),
  ]);

  return NextResponse.json({
    kpis: {
      publishedProjects: publishedCount,
      draftProjects: draftCount,
      liveInteractiveDemos: liveIframeCount,
      featuredProjects: featuredCount,
      newBriefs: newBriefsCount,
      totalBriefs: totalBriefsCount,
      visibleCategories: categories.filter((c) => c.isVisible).length,
      totalCategories: categories.length,
    },
    categoryBreakdown: categories.map((c) => ({
      id: c.id,
      slug: c.slug,
      indexLabel: c.indexLabel,
      label: c.label,
      isVisible: c.isVisible,
      publishedCount: c._count.projects,
    })),
    urgentQueue: {
      newBriefs: recentNewBriefs,
      draftProjects: recentDrafts,
    },
    recentActivity,
  });
}
