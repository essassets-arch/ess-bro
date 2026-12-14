import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "ess_admin_session";
export const CSRF_COOKIE_NAME = "ess_admin_csrf";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface AuthenticatedAdmin {
  sessionId: string;
  csrfToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

function sha256(val: string): string {
  return crypto.createHash("sha256").update(val).digest("hex");
}

export async function createAdminSession(
  userId: string,
  userAgent?: string | null
) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const csrfToken = crypto.randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  // Prune expired sessions opportunistically
  await prisma.adminSession.deleteMany({
    where: { expiresAt: { lt: new Date() } },
  });

  const session = await prisma.adminSession.create({
    data: {
      tokenHash: sha256(rawToken),
      csrfToken,
      userId,
      userAgent: userAgent?.slice(0, 240) ?? null,
      expiresAt,
    },
  });

  return { rawToken, csrfToken, expiresAt, sessionId: session.id };
}

export function attachSessionCookies(
  req: NextRequest,
  res: NextResponse,
  rawToken: string,
  csrfToken: string,
  expiresAt: Date
) {
  const isHttps =
    req.nextUrl.protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https";
  const maxAge = Math.floor((expiresAt.getTime() - Date.now()) / 1000);

  res.cookies.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: isHttps,
    sameSite: "strict",
    path: "/",
    maxAge,
  });

  // Readable by our admin client to echo back in x-csrf-token header
  res.cookies.set(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    secure: isHttps,
    sameSite: "strict",
    path: "/",
    maxAge,
  });
}

export function clearSessionCookies(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  res.cookies.set(CSRF_COOKIE_NAME, "", {
    httpOnly: false,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
}

export async function getServerAdminSession(): Promise<AuthenticatedAdmin | null> {
  const store = await cookies();
  const rawToken = store.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken || rawToken.length < 32) return null;

  const session = await prisma.adminSession.findUnique({
    where: { tokenHash: sha256(rawToken) },
    include: {
      user: {
        select: { id: true, email: true, name: true, role: true, active: true },
      },
    },
  });

  if (!session || session.expiresAt < new Date() || !session.user.active) {
    return null;
  }

  return {
    sessionId: session.id,
    csrfToken: session.csrfToken,
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
    },
  };
}

export async function requireAdminApi(
  req: NextRequest,
  options: { requireCsrf?: boolean } = {}
): Promise<
  | { ok: true; admin: AuthenticatedAdmin }
  | { ok: false; response: NextResponse }
> {
  const rawToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken || rawToken.length < 32) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  const session = await prisma.adminSession.findUnique({
    where: { tokenHash: sha256(rawToken) },
    include: {
      user: {
        select: { id: true, email: true, name: true, role: true, active: true },
      },
    },
  });

  if (!session || session.expiresAt < new Date() || !session.user.active) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Session expired. Please sign in again." },
        { status: 401 }
      ),
    };
  }

  const method = req.method.toUpperCase();
  const mustCheckCsrf =
    options.requireCsrf ??
    (method !== "GET" && method !== "HEAD" && method !== "OPTIONS");

  if (mustCheckCsrf) {
    const headerCsrf = req.headers.get("x-csrf-token") || "";
    const a = Buffer.from(headerCsrf);
    const b = Buffer.from(session.csrfToken);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Security verification failed. Refresh and try again." },
          { status: 403 }
        ),
      };
    }

    const origin = req.headers.get("origin");
    const host = req.headers.get("host");
    if (origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host) {
          return {
            ok: false,
            response: NextResponse.json(
              { error: "Cross-origin request blocked." },
              { status: 403 }
            ),
          };
        }
      } catch {
        return {
          ok: false,
          response: NextResponse.json(
            { error: "Invalid request origin." },
            { status: 403 }
          ),
        };
      }
    }
  }

  return {
    ok: true,
    admin: {
      sessionId: session.id,
      csrfToken: session.csrfToken,
      user: {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        role: session.user.role,
      },
    },
  };
}

export async function recordAudit(params: {
  actorId?: string | null;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: params.actorId ?? null,
        actorEmail: params.actorEmail,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        summary: params.summary.slice(0, 300),
      },
    });
  } catch (err) {
    console.error("[audit-log] Failed to persist audit entry", err);
  }
}
