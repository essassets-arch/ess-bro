import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAudit, requireAdminApi } from "@/lib/auth";
import { DEFAULT_SITE_SETTINGS } from "@/lib/portfolio-loader";

const settingsSchema = z
  .object({
    companyName: z.string().trim().min(2).max(120),
    tagline: z.string().trim().min(2).max(160),
    heroKicker: z.string().trim().min(2).max(120),
    heroHeadline: z.string().trim().min(4).max(180),
    heroSubtitle: z.string().trim().min(10).max(400),
    primaryCtaLabel: z.string().trim().min(2).max(60),
    salesEmail: z.string().trim().email(),
    contactEmail: z.string().trim().email(),
    phone: z.string().trim().min(6).max(40),
    whatsappUrl: z
      .string()
      .trim()
      .url()
      .refine((v) => v.startsWith("https://"), "WhatsApp URL must use https://"),
    officeAddress: z.string().trim().min(10).max(400),
    gstin: z.string().trim().min(5).max(30),
    currenciesNote: z.string().trim().min(3).max(100),
    overlapNote: z.string().trim().min(3).max(100),
  })
  .strict();

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, { requireCsrf: false });
  if (!auth.ok) return auth.response;

  const settings = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });

  return NextResponse.json({
    settings: settings ?? { id: "default", ...DEFAULT_SITE_SETTINGS },
  });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApi(req, { requireCsrf: true });
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings values." },
        { status: 400 }
      );
    }

    const updated = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: parsed.data,
      create: { id: "default", ...parsed.data },
    });

    await recordAudit({
      actorId: auth.admin.user.id,
      actorEmail: auth.admin.user.email,
      action: "UPDATE_SETTINGS",
      entityType: "SiteSettings",
      entityId: "default",
      summary: "Updated live portfolio copy & contact settings",
    });

    return NextResponse.json({ ok: true, settings: updated });
  } catch {
    return NextResponse.json(
      { error: "Unable to save settings." },
      { status: 400 }
    );
  }
}
