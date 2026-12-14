import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import {
  attachSessionCookies,
  createAdminSession,
  recordAudit,
} from "@/lib/auth";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";

const loginSchema = z
  .object({
    email: z.string().trim().email("Please enter a valid email address."),
    password: z.string().min(1, "Password is required.").max(128),
  })
  .strict();

export async function POST(req: NextRequest) {
  try {
    const ip = extractClientIp(req);
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();

    // Composite rate limit (IP + normalized email, plus per-IP ceiling)
    const compositeLimit = checkRateLimit(
      `login:${ip}:${email}`,
      5,
      15 * 60 * 1000
    );
    const ipLimit = checkRateLimit(`login-ip:${ip}`, 15, 15 * 60 * 1000);
    if (!compositeLimit.allowed || !ipLimit.allowed) {
      const waitSec = Math.max(
        compositeLimit.retryAfterSec,
        ipLimit.retryAfterSec
      );
      return NextResponse.json(
        {
          error: `Too many sign-in attempts. Please wait ${Math.ceil(waitSec / 60)} minute(s) and try again.`,
          retryAfterSec: waitSec,
        },
        { status: 429, headers: { "Retry-After": String(waitSec) } }
      );
    }

    const user = await prisma.adminUser.findUnique({
      where: { email },
    });

    const valid =
      user && user.active
        ? verifyPassword(parsed.data.password, user.passwordHash)
        : false;

    if (!user || !valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const session = await createAdminSession(
      user.id,
      req.headers.get("user-agent")
    );

    await recordAudit({
      actorId: user.id,
      actorEmail: user.email,
      action: "LOGIN",
      entityType: "AdminSession",
      entityId: session.sessionId,
      summary: `Signed in as ${user.name}`,
    });

    const res = NextResponse.json({
      ok: true,
      csrfToken: session.csrfToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });

    attachSessionCookies(
      req,
      res,
      session.rawToken,
      session.csrfToken,
      session.expiresAt
    );
    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to process sign-in right now." },
      { status: 400 }
    );
  }
}
