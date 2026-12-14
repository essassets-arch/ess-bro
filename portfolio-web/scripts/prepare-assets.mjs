import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const ROOT = path.resolve(import.meta.dirname, "..");
const PARENT_ASSETS = path.resolve(ROOT, "..", "assets");
const OUT_MEDIA = path.join(ROOT, "public", "media");

const CHROME_PATHS = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
];
const CHROME = CHROME_PATHS.find((p) => fs.existsSync(p));

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyFileSafe(srcRel, destRel) {
  const src = path.join(PARENT_ASSETS, srcRel);
  const dest = path.join(OUT_MEDIA, destRel);
  if (!fs.existsSync(src)) {
    console.warn(`[WARN] Missing source asset: ${src}`);
    return false;
  }
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
  return true;
}

const STATIC_COPIES = [
  // Official ESS brand marks & architectural monolith poster
  ["processed/ess-logo-white.png", "brand/ess-logo-white.png"],
  ["processed/ess-logo-teal.png", "brand/ess-logo-teal.png"],
  ["concepts/art-obsidian-sculpture.jpg", "brand/monolith-poster.jpg"],

  // CRM production screens (strictly using privacy-masked Organic HILLS!)
  ["raw/crm-himalaya-1.jpg", "crm/crm-himalaya-analytics.jpg"],
  ["raw/crm-himalaya-2.jpg", "crm/crm-himalaya-pipeline.jpg"],
  ["processed/crm-organic-hills-clean.jpg", "crm/crm-organic-hills.jpg"],
  ["raw/crm-mel-ayurveda.jpg", "crm/crm-mel-ayurveda.jpg"],

  // In-house SaaS screenshots
  ["screenshots/inhouse-convoza.png", "saas/inhouse-convoza.png"],
  ["screenshots/inhouse-pulsedm.png", "saas/inhouse-pulsedm.png"],
  ["screenshots/inhouse-talknex.png", "saas/inhouse-talknex.png"],

  // Mobile app icons
  ["apps/carromclash.png", "apps/carromclash.png"],
  ["apps/gujjuscholar.png", "apps/gujjuscholar.png"],
  ["apps/pentapure.png", "apps/pentapure.png"],
  ["apps/rudrapg.png", "apps/rudrapg.png"],
  ["apps/vankarsamaj.png", "apps/vankarsamaj.png"],

  // Existing verified website screenshots
  ["screenshots/site-apiqo.png", "sites/site-apiqo.png"],
  ["screenshots/site-axion.png", "sites/site-axion.png"],
  ["screenshots/site-drkinjal.png", "sites/site-drkinjal.png"],
  ["screenshots/site-fluently.png", "sites/site-fluently.png"],
  ["screenshots/site-fylex.png", "sites/site-fylex.png"],
  ["screenshots/site-lighthouse.png", "sites/site-lighthouse.png"],
  ["screenshots/site-safedsheri.png", "sites/site-safedsheri.png"],
  ["screenshots/site-stockpredictor.png", "sites/site-stockpredictor.png"],
  ["screenshots/site-viva.png", "sites/site-viva.png"],
  ["screenshots/site-youaremine.png", "sites/site-youaremine.png"],
  ["screenshots/site-zarvion.png", "sites/site-zarvion.png"],
];

const EXTRA_CAPTURES = [
  { file: "sites/site-nutsandnutrition.png", url: "https://nutsandnutrition.shop/" },
  { file: "sites/site-knotelle.png", url: "https://knotelleindia.com/" },
  { file: "sites/site-hoodifo.png", url: "https://vardaansmartsolutions.com/hoodifo-demo" },
  { file: "sites/site-emperornexus.png", url: "https://emperornexus.com/" },
  { file: "sites/site-infidell.png", url: "https://infidell.vercel.app/" },
  { file: "sites/site-radhe.png", url: "https://radhegroup.com/radhe" },
  { file: "sites/site-financialusa.png", url: "https://financialusa.org/" },
  { file: "sites/site-admafia.png", url: "https://admafia.marketing/" },
  { file: "sites/site-pranavi.png", url: "https://pranavihomes.com/index.php" },
  { file: "sites/site-samyak.png", url: "https://samyakimmigration.com/" },
  { file: "sites/site-creativefish.png", url: "https://vardaansmartsolutions.com/creativefish" },
  { file: "sites/site-vibetribe.png", url: "https://vardaansmartsolutions.com/vibetribe/vibetribe/" },
  { file: "sites/site-rudrapg-web.png", url: "https://rudrapg.emperorsmartsolutions.com/" },
  { file: "sites/site-jainsamaj.png", url: "https://digambarjainparichay.com/" },
];

async function captureSite({ file, url }) {
  const outPath = path.join(OUT_MEDIA, file);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 20000) {
    console.log(`[SKIP] Cached ${file}`);
    return { file, ok: true };
  }
  ensureDir(path.dirname(outPath));
  try {
    await execFileAsync(
      CHROME,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--hide-scrollbars",
        "--window-size=1440,900",
        "--virtual-time-budget=6000",
        `--screenshot=${outPath}`,
        url,
      ],
      { timeout: 18000 }
    );
    const size = fs.existsSync(outPath) ? fs.statSync(outPath).size : 0;
    if (size > 8000) {
      console.log(`[CAPTURED] ${file} (${Math.round(size / 1024)} KB)`);
      return { file, ok: true };
    }
    if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
    console.warn(`[WARN] Empty screenshot removed: ${file}`);
    return { file, ok: false };
  } catch (err) {
    console.warn(`[WARN] Capture timeout/error for ${url}: ${err.message.slice(0, 70)}`);
    return { file, ok: false };
  }
}

async function main() {
  console.log("=== Preparing ESS Portfolio Media Assets ===");
  let copied = 0;
  for (const [src, dest] of STATIC_COPIES) {
    if (copyFileSafe(src, dest)) copied++;
  }
  console.log(`Copied ${copied}/${STATIC_COPIES.length} verified existing assets.`);

  if (!CHROME) {
    console.warn("[WARN] Chrome not found — skipping fresh site captures.");
    return;
  }

  // Capture in clean batches of 4 for speed and stability
  const batchSize = 4;
  let capturedOk = 0;
  for (let i = 0; i < EXTRA_CAPTURES.length; i += batchSize) {
    const batch = EXTRA_CAPTURES.slice(i, i + batchSize);
    const results = await Promise.all(batch.map(captureSite));
    capturedOk += results.filter((r) => r.ok).length;
  }
  console.log(`Live captures ready: ${capturedOk}/${EXTRA_CAPTURES.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
