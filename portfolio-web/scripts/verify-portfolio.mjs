import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "src");
const PUBLIC = path.join(ROOT, "public");

function walk(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(walk(full));
    else if (/\.(ts|tsx|css)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const errors = [];

// 1. Verify exact project count & media asset existence from src/data/projects.ts
const projectsSrc = fs.readFileSync(path.join(SRC, "data", "projects.ts"), "utf8");
const projectsBlock =
  projectsSrc.split("export const PROJECTS")[1]?.split("export const FEATURED_LAB_IDS")[0] ?? "";
const idMatches = [...projectsBlock.matchAll(/^\s{2}\{\s*\n\s{4}id:\s*"([^"]+)"/gm)].map(
  (m) => m[1]
);

if (idMatches.length !== 42) {
  errors.push(`Expected 42 projects in src/data/projects.ts, found ${idMatches.length}`);
}

const mediaPaths = [...projectsSrc.matchAll(/"(\/media\/[^"]+)"/g)].map((m) => m[1]);
for (const rel of mediaPaths) {
  const full = path.join(PUBLIC, rel.replace(/^\//, ""));
  if (!fs.existsSync(full) || fs.statSync(full).size === 0) {
    errors.push(`Missing or empty referenced media asset: ${rel}`);
  }
}

// Verify core brand assets
for (const core of [
  "/media/brand/ess-logo-white.png",
  "/media/brand/monolith-poster.jpg",
]) {
  const full = path.join(PUBLIC, core.replace(/^\//, ""));
  if (!fs.existsSync(full)) {
    errors.push(`Missing core brand asset: ${core}`);
  }
}

// 2. Zero-Lie & Zero-Fake-People & Zero-Jargon Guardrail
const GLOBAL_BANNED = [
  { name: "ISO claim", re: /\bISO\s*(27001|9001|certified)\b/i },
  { name: "100+ vanity claim", re: /\b100\+\s*(Projects|Global|Clients)/i },
  { name: "20+ stack vanity claim", re: /\b20\+\s*Core/i },
  { name: "Blockchain filler", re: /\bBlockchain\b/i },
  { name: "Banned stock person asset", re: /editorial-cover-hero|editorial-about-team|editorial-skyline/i },
  { name: "Unmasked Organic HILLS phone", re: /9104082239/ },
];

const UI_JARGON_BANNED = [
  { name: "Internal jargon in UI copy", re: /\b(AES-256-GCM|HttpOnly|SameSite|Prisma|PostgreSQL|BullMQ)\b/ },
];

for (const file of walk(SRC)) {
  const content = fs.readFileSync(file, "utf8");
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  for (const rule of GLOBAL_BANNED) {
    if (rule.re.test(content)) {
      errors.push(`Guardrail violation [${rule.name}] in ${rel}`);
    }
  }
  const isUiFile = rel.startsWith("src/components/") || rel.endsWith("/page.tsx");
  if (isUiFile) {
    for (const rule of UI_JARGON_BANNED) {
      if (rule.re.test(content)) {
        errors.push(`Guardrail violation [${rule.name}] in ${rel}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error("=== PORTFOLIO VERIFICATION FAILED ===");
  for (const e of errors) console.error(" - " + e);
  process.exit(1);
}

console.log(
  `=== PORTFOLIO VERIFICATION PASSED ===\n` +
    `Projects verified: ${idMatches.length}/42\n` +
    `Media assets verified on disk: ${mediaPaths.length + 2}\n` +
    `Zero-lie, zero-PII, zero-jargon guardrails: PASS`
);
