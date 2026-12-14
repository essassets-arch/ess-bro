import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";

const briefSchema = z
  .object({
    name: z.string().trim().max(120).optional().default(""),
    email: z.string().trim().email("Please enter a valid work email address."),
    systemType: z.enum([
      "E-Commerce",
      "Custom ERP / CRM",
      "AI & SaaS",
      "Mobile App",
      "Web Platform",
    ]),
    timeline: z.enum(["4–6 Weeks", "6–10 Weeks", "Dedicated Team"]),
    overview: z
      .string()
      .trim()
      .min(15, "Please include at least 15 characters describing your project.")
      .max(2500, "Project overview must be under 2,500 characters."),
    website: z.string().max(100).optional().default(""),
  })
  .strict();

export async function POST(req: NextRequest) {
  try {
    const clientIp = extractClientIp(req);
    const limit = checkRateLimit(`brief:${clientIp}`, 5, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error:
            "Too many brief submissions from this connection. Please wait a few minutes or email sales@emperorsmartsolutions.com.",
        },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = briefSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message || "Invalid submission.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    // Silent drop if honeypot was filled by automated bot
    if (parsed.data.website.length > 0) {
      return NextResponse.json({ ok: true, referenceId: "ESS-RECEIVED" });
    }

    const randSuffix = Math.random().toString(36).toUpperCase().slice(2, 5);
    const referenceId = `ESS-${Date.now().toString(36).toUpperCase().slice(-4)}${randSuffix}`;

    await prisma.clientBrief.create({
      data: {
        referenceId,
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        systemType: parsed.data.systemType,
        timeline: parsed.data.timeline,
        overview: parsed.data.overview,
        status: "NEW",
      },
    });

    return NextResponse.json({ ok: true, referenceId }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process request. Please try again." },
      { status: 400 }
    );
  }
}
