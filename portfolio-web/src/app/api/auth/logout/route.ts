import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  clearSessionCookies,
  recordAudit,
  requireAdminApi,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, { requireCsrf: true });
  if (!auth.ok) {
    const res = NextResponse.json({ ok: true });
    clearSessionCookies(res);
    return res;
  }

  let allDevices = false;
  try {
    const body = await req.json();
    allDevices = Boolean(body?.allDevices);
  } catch {
    // Empty body is valid for single-session logout
  }

  if (allDevices) {
    await prisma.adminSession.deleteMany({
      where: { userId: auth.admin.user.id },
    });
  } else {
    await prisma.adminSession.deleteMany({
      where: { id: auth.admin.sessionId },
    });
  }

  await recordAudit({
    actorId: auth.admin.user.id,
    actorEmail: auth.admin.user.email,
    action: "LOGOUT",
    entityType: "AdminSession",
    entityId: auth.admin.sessionId,
    summary: allDevices
      ? "Signed out from all active devices"
      : "Signed out cleanly",
  });

  const res = NextResponse.json({ ok: true });
  clearSessionCookies(res);
  return res;
}
