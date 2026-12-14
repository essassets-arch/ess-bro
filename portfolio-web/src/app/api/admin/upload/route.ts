import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { recordAudit, requireAdminApi } from "@/lib/auth";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const UPLOAD_DIR = path.resolve(process.cwd(), "uploads");

function detectImageExtension(buf: Buffer): "png" | "jpg" | "webp" | null {
  if (buf.length < 12) return null;

  // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "png";
  }

  // JPEG magic bytes: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "jpg";
  }

  // WebP magic bytes: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, { requireCsrf: true });
  if (!auth.ok) return auth.response;

  const ip = extractClientIp(req);
  const limit = checkRateLimit(
    `upload:${auth.admin.user.id}:${ip}`,
    30,
    10 * 60 * 1000
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Upload rate limit reached. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach an image file." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be between 1 byte and 5 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detectedExt = detectImageExtension(buffer);
    if (!detectedExt) {
      return NextResponse.json(
        {
          error:
            "Unsupported file signature. Only valid PNG, JPG, or WebP images are allowed.",
        },
        { status: 400 }
      );
    }

    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    const safeFileName = `${crypto.randomUUID()}.${detectedExt}`;
    const targetPath = path.resolve(UPLOAD_DIR, safeFileName);
    if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
      return NextResponse.json({ error: "Invalid destination." }, { status: 400 });
    }

    await fs.writeFile(targetPath, buffer);
    const url = `/api/uploads/${safeFileName}`;

    await recordAudit({
      actorId: auth.admin.user.id,
      actorEmail: auth.admin.user.email,
      action: "UPLOAD_MEDIA",
      entityType: "Upload",
      entityId: safeFileName,
      summary: `Uploaded ${detectedExt.toUpperCase()} image (${Math.round(buffer.length / 1024)} KB)`,
    });

    return NextResponse.json({ ok: true, url, filename: safeFileName }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Image upload failed. Please try again." },
      { status: 400 }
    );
  }
}
