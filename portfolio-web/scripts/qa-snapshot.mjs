import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const BASE = "http://localhost:3030";
const ARTIFACT_DIR =
  "C:\\Users\\SYSTEM3\\.gemini\\antigravity\\brain\\5bafc42c-8644-4426-8793-8bf337ccd75f";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const results = [];
function assert(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "[PASS]" : "[FAIL]"} ${name}${detail ? " — " + detail : ""}`);
}

async function testRoutes() {
  for (const route of ["/", "/privacy", "/terms", "/robots.txt", "/sitemap.xml"]) {
    const res = await fetch(`${BASE}${route}`);
    const body = await res.text();
    assert(
      `GET ${route} returns 200`,
      res.status === 200 && body.length > 50,
      `status=${res.status}, bytes=${body.length}`
    );
    if (route === "/") {
      assert(
        "Security headers present on /",
        res.headers.get("x-content-type-options") === "nosniff" &&
          res.headers.get("x-frame-options") === "SAMEORIGIN",
        `xcto=${res.headers.get("x-content-type-options")}, xfo=${res.headers.get("x-frame-options")}`
      );
      assert(
        "SSR HTML contains Hero headline & 42 projects text",
        body.includes("Systems") &&
          body.includes("Engineered") &&
          body.includes("Himalaya") &&
          body.includes("Axion Charge"),
        "Verified core SSR content"
      );
    }
  }
}

async function testBriefApi() {
  // 1. Negative test: invalid email -> 400
  const badEmail = await fetch(`${BASE}/api/brief`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.11" },
    body: JSON.stringify({
      name: "Test",
      email: "not-an-email",
      systemType: "Custom ERP / CRM",
      timeline: "6–10 Weeks",
      overview: "Need a B2B enterprise workflow platform for operations.",
    }),
  });
  assert("POST /api/brief rejects invalid email (400)", badEmail.status === 400, `status=${badEmail.status}`);

  // 2. Negative test: too short overview -> 400
  const shortOverview = await fetch(`${BASE}/api/brief`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.12" },
    body: JSON.stringify({
      name: "Test",
      email: "cto@company.com",
      systemType: "E-Commerce",
      timeline: "4–6 Weeks",
      overview: "Hi",
    }),
  });
  assert("POST /api/brief rejects short overview (400)", shortOverview.status === 400, `status=${shortOverview.status}`);

  // 3. Positive test: valid brief -> 201 + referenceId
  const valid = await fetch(`${BASE}/api/brief`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.13" },
    body: JSON.stringify({
      name: "Alex QA",
      email: "alex@us-enterprise.com",
      systemType: "Custom ERP / CRM",
      timeline: "6–10 Weeks",
      overview: "Building a multi-warehouse B2B distribution ERP for our US operations team.",
    }),
  });
  const validJson = await valid.json();
  assert(
    "POST /api/brief accepts valid submission (201)",
    valid.status === 201 && validJson.ok === true && String(validJson.referenceId).startsWith("ESS-"),
    `status=${valid.status}, ref=${validJson.referenceId}`
  );

  // 4. Honeypot spam shield test
  const bot = await fetch(`${BASE}/api/brief`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.14" },
    body: JSON.stringify({
      name: "SpamBot",
      email: "bot@spam.example",
      systemType: "Web Platform",
      timeline: "4–6 Weeks",
      overview: "Buy cheap SEO backlinks now for instant rankings.",
      website: "http://spam.example",
    }),
  });
  const botJson = await bot.json();
  assert(
    "POST /api/brief silently drops honeypot spam",
    bot.status === 200 && botJson.referenceId === "ESS-RECEIVED",
    `status=${bot.status}, ref=${botJson.referenceId}`
  );

  // 5. Rate-limit test (6th request on same IP -> 429)
  let hit429 = false;
  for (let i = 0; i < 6; i++) {
    const r = await fetch(`${BASE}/api/brief`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.99" },
      body: JSON.stringify({
        name: "Burst",
        email: "burst@example.com",
        systemType: "AI & SaaS",
        timeline: "Dedicated Team",
        overview: "Testing burst rate limit enforcement on brief submission endpoint.",
      }),
    });
    if (r.status === 429) hit429 = true;
  }
  assert("POST /api/brief enforces 429 rate limiting", hit429, "Triggered 429 after 5 requests");
}

async function captureViewport(name, url, width, height) {
  const out = path.join(ARTIFACT_DIR, name);
  await execFileAsync(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--hide-scrollbars",
      `--window-size=${width},${height}`,
      `--screenshot=${out}`,
      url,
    ],
    { timeout: 25000 }
  );
  const size = fs.existsSync(out) ? fs.statSync(out).size : 0;
  assert(`Visual capture ${name} (${width}x${height})`, size > 25000, `${Math.round(size / 1024)} KB`);
}

async function main() {
  console.log("=== Running ESS Portfolio Automated QA Suite ===");
  await testRoutes();
  await testBriefApi();

  // Capture rendered desktop & mobile views across every key section (no hash-scroll flakes)
  await captureViewport("qa_01_desktop_hero_1440.png", `${BASE}/`, 1440, 900);
  await captureViewport(
    "qa_02_desktop_full_erp_lab_scope_1440.png",
    `${BASE}/?cat=erp-crm&lab=himalaya-crm&pitch=1`,
    1440,
    4750
  );
  await captureViewport(
    "qa_03_desktop_full_ecom_livelab_1440.png",
    `${BASE}/?cat=ecommerce&lab=dr-kinjal`,
    1440,
    5100
  );
  await captureViewport(
    "qa_04_mobile_hero_500.png",
    `${BASE}/?cat=erp-crm`,
    500,
    880
  );
  await captureViewport("qa_05_privacy_1440.png", `${BASE}/privacy`, 1440, 900);
  await captureViewport("qa_06_terms_1440.png", `${BASE}/terms`, 1440, 900);

  const failed = results.filter((r) => !r.ok);
  console.log(`\nSUMMARY: ${results.length - failed.length}/${results.length} PASS`);
  if (failed.length > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
