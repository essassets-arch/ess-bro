import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, { requireCsrf: false });
  if (!auth.ok) return auth.response;

  return NextResponse.json({
    ok: true,
    csrfToken: auth.admin.csrfToken,
    user: auth.admin.user,
  });
}
