import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

const ALLOWED_STATUSES = new Set(["NEW", "IN_REVIEW", "QUOTED", "WON", "ARCHIVED"]);

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, { requireCsrf: false });
  if (!auth.ok) return auth.response;

  const sp = req.nextUrl.searchParams;
  const search = (sp.get("search") || "").trim();
  const status = (sp.get("status") || "all").trim();
  const page = Math.max(1, Number.parseInt(sp.get("page") || "1", 10) || 1);
  const limit = Math.min(
    50,
    Math.max(5, Number.parseInt(sp.get("limit") || "15", 10) || 15)
  );

  const where: Record<string, unknown> = {};
  if (ALLOWED_STATUSES.has(status)) {
    where.status = status;
  }
  if (search) {
    where.OR = [
      { referenceId: { contains: search } },
      { name: { contains: search } },
      { email: { contains: search } },
      { systemType: { contains: search } },
      { overview: { contains: search } },
    ];
  }

  const [total, items, newCount] = await Promise.all([
    prisma.clientBrief.count({ where }),
    prisma.clientBrief.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.clientBrief.count({ where: { status: "NEW" } }),
  ]);

  return NextResponse.json({
    items,
    newCount,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}
