import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const BASE = "http://localhost:3030";
const ARTIFACT_DIR =
  "C:\\Users\\SYSTEM3\\.gemini\\antigravity\\brain\\5bafc42c-8644-4426-8793-8bf337ccd75f";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

// Load .env for test credentials cleanly without hardcoding secrets
const envLines = fs
  .readFileSync(path.resolve(import.meta.dirname, "..", ".env"), "utf8")
  .split(/\r?\n/);
const envMap = {};
for (const line of envLines) {
  const m = line.match(/^([A-Z0-9_]+)="?([^"]*)"?$/);
  if (m) envMap[m[1]] = m[2];
}

const ADMIN_EMAIL = envMap.ADMIN_EMAIL || "admin@emperorsmartsolutions.com";
const ADMIN_PASSWORD = envMap.ADMIN_INITIAL_PASSWORD || "";

const results = [];
function assert(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "[PASS]" : "[FAIL]"} ${name}${detail ? " — " + detail : ""}`);
}

function extractCookies(res) {
  const setCookies =
    typeof res.headers.getSetCookie === "function"
      ? res.headers.getSetCookie()
      : [];
  const jar = {};
  for (const raw of setCookies) {
    const pair = raw.split(";")[0];
    const eq = pair.indexOf("=");
    if (eq > 0) {
      jar[pair.slice(0, eq).trim()] = pair.slice(eq + 1).trim();
    }
  }
  return { rawHeaders: setCookies, jar };
}

function cookieHeader(jar) {
  return Object.entries(jar)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
}

async function main() {
  console.log("=== Running Full-Stack Dynamic CMS Security & CRUD QA ===");

  // 1. Default-Deny Unauthenticated Guards
  const unauthAdminPage = await fetch(`${BASE}/admin`, { redirect: "manual" });
  assert(
    "Unauthenticated GET /admin redirects to /admin/login",
    unauthAdminPage.status === 307 &&
      (unauthAdminPage.headers.get("location") || "").includes("/admin/login"),
    `status=${unauthAdminPage.status}, loc=${unauthAdminPage.headers.get("location")}`
  );

  for (const endpoint of [
    "/api/admin/overview",
    "/api/admin/projects",
    "/api/admin/briefs",
    "/api/admin/categories",
    "/api/admin/settings",
    "/api/admin/activity",
  ]) {
    const r = await fetch(`${BASE}${endpoint}`);
    assert(`Unauthenticated GET ${endpoint} blocked (401)`, r.status === 401, `status=${r.status}`);
  }

  // 2. Auth Wrong Password + Composite Rate Limiting
  const badLogin = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "10.9.0.1" },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: "WrongPassword123" }),
  });
  assert("Invalid login rejected with generic 401", badLogin.status === 401, `status=${badLogin.status}`);

  let login429 = false;
  for (let i = 0; i < 6; i++) {
    const r = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.9.0.2" },
      body: JSON.stringify({ email: "ratelimit@test.local", password: "bad" }),
    });
    if (r.status === 429) login429 = true;
  }
  assert("Login brute-force rate limit triggers 429", login429, "Triggered after 5 attempts");

  // 3. Valid Login + Cookie Flag Checks
  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "10.9.0.3" },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });
  const loginBody = await loginRes.json();
  const { rawHeaders, jar } = extractCookies(loginRes);
  const sessionHeader = rawHeaders.find((h) => h.startsWith("ess_admin_session=")) || "";
  assert(
    "Valid Admin login succeeds with HttpOnly + SameSite=Strict cookie",
    loginRes.status === 200 &&
      loginBody.ok === true &&
      /httponly/i.test(sessionHeader) &&
      /samesite=strict/i.test(sessionHeader) &&
      Boolean(jar.ess_admin_session) &&
      Boolean(jar.ess_admin_csrf),
    `status=${loginRes.status}`
  );

  const authHeaders = {
    Cookie: cookieHeader(jar),
    "x-csrf-token": jar.ess_admin_csrf,
    "Content-Type": "application/json",
  };

  // Fetch Overview & Category ID
  const ovRes = await fetch(`${BASE}/api/admin/overview`, {
    headers: { Cookie: cookieHeader(jar) },
  });
  const ov = await ovRes.json();
  assert(
    "Authenticated /api/admin/overview returns 42 published projects & 5 categories",
    ovRes.status === 200 &&
      ov.kpis?.publishedProjects === 42 &&
      ov.kpis?.totalCategories === 5,
    `published=${ov.kpis?.publishedProjects}, cats=${ov.kpis?.totalCategories}`
  );

  const firstCategoryId = ov.categoryBreakdown[0].id;

  // 4. CSRF, Mass Assignment & XSS URL Defenses
  const noCsrf = await fetch(`${BASE}/api/admin/projects`, {
    method: "POST",
    headers: { Cookie: cookieHeader(jar), "Content-Type": "application/json" },
    body: JSON.stringify({ name: "No CSRF" }),
  });
  assert("Mutating admin request without CSRF header blocked (403)", noCsrf.status === 403, `status=${noCsrf.status}`);

  const massAssign = await fetch(`${BASE}/api/admin/projects`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      name: "Mass Assign Test",
      categoryId: firstCategoryId,
      sector: "Test",
      tagline: "Valid tagline here for schema.",
      problemSolved: "Valid problem description exceeding fifteen chars.",
      whatWeEngineered: "Valid engineering summary exceeding fifteen chars.",
      demoMode: "live-iframe",
      deletedAt: null,
    }),
  });
  assert("Mass assignment extra field rejected by strict schema (400)", massAssign.status === 400, `status=${massAssign.status}`);

  const xssUrl = await fetch(`${BASE}/api/admin/projects`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      name: "XSS URL Test",
      categoryId: firstCategoryId,
      sector: "Test",
      tagline: "Valid tagline here for schema.",
      problemSolved: "Valid problem description exceeding fifteen chars.",
      whatWeEngineered: "Valid engineering summary exceeding fifteen chars.",
      demoMode: "live-iframe",
      liveUrl: "javascript:alert(1)",
    }),
  });
  assert("XSS javascript: URL blocked (400)", xssUrl.status === 400, `status=${xssUrl.status}`);

  // 5. Magic-Byte Image Upload Security & Runtime Serving
  const fakeFd = new FormData();
  fakeFd.append(
    "file",
    new Blob(["<html>not really a png</html>"], { type: "image/png" }),
    "spoof.png"
  );
  const badUpload = await fetch(`${BASE}/api/admin/upload`, {
    method: "POST",
    headers: { Cookie: cookieHeader(jar), "x-csrf-token": jar.ess_admin_csrf },
    body: fakeFd,
  });
  assert("Spoofed non-image file rejected by magic-byte check (400)", badUpload.status === 400, `status=${badUpload.status}`);

  // Valid 1x1 PNG binary
  const tinyPng = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64"
  );
  const realFd = new FormData();
  realFd.append("file", new Blob([tinyPng], { type: "image/png" }), "qa-sample.png");
  const goodUpload = await fetch(`${BASE}/api/admin/upload`, {
    method: "POST",
    headers: { Cookie: cookieHeader(jar), "x-csrf-token": jar.ess_admin_csrf },
    body: realFd,
  });
  const uploadJson = await goodUpload.json();
  assert(
    "Valid PNG passes magic-byte upload (201)",
    goodUpload.status === 201 && String(uploadJson.url).startsWith("/api/uploads/"),
    `url=${uploadJson.url}`
  );

  const servedImg = await fetch(`${BASE}${uploadJson.url}`);
  assert(
    "Uploaded image serves live immediately at runtime (200 image/png)",
    servedImg.status === 200 && servedImg.headers.get("content-type") === "image/png",
    `status=${servedImg.status}`
  );

  const traversal = await fetch(`${BASE}/api/uploads/..%2Fpackage.json`);
  assert("Path traversal attempt on uploads blocked (404)", traversal.status === 404, `status=${traversal.status}`);

  // 6. Live Dynamic Project CRUD -> Immediate Reflection on /api/portfolio & /
  const createRes = await fetch(`${BASE}/api/admin/projects`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      name: "QA Dynamic Showcase Project",
      categoryId: firstCategoryId,
      sector: "Enterprise QA Verification",
      tagline: "Temporary project proving live database-to-portfolio sync.",
      problemSolved: "Verified that new projects created in Admin appear live on the homepage instantly.",
      whatWeEngineered: "Full Prisma persistence, dynamic SSR homepage rendering, and instant admin editing.",
      deliverables: ["Live Sync", "Uploaded Media"],
      liveUrl: "https://emperorsmartsolutions.com/",
      demoMode: "live-iframe",
      screenshot: uploadJson.url,
      featured: false,
      isPublished: true,
    }),
  });
  const created = await createRes.json();
  assert(
    "Admin POST /api/admin/projects creates live project (201)",
    createRes.status === 201 && Boolean(created.item?.id),
    `id=${created.item?.id}`
  );

  const livePortfolio1 = await (await fetch(`${BASE}/api/portfolio`)).json();
  const homeHtml = await (await fetch(`${BASE}/`)).text();
  assert(
    "Live public portfolio & SSR / immediately reflect new project (43 projects)",
    livePortfolio1.projects.length === 43 &&
      homeHtml.includes("QA Dynamic Showcase Project"),
    `publicCount=${livePortfolio1.projects.length}`
  );

  const patchRes = await fetch(`${BASE}/api/admin/projects/${created.item.id}`, {
    method: "PATCH",
    headers: authHeaders,
    body: JSON.stringify({ sector: "Updated QA Sector" }),
  });
  assert("Admin PATCH /api/admin/projects/:id updates project (200)", patchRes.status === 200, `status=${patchRes.status}`);

  const reorderRes = await fetch(`${BASE}/api/admin/projects/reorder`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({ projectId: created.item.id, direction: "up" }),
  });
  assert("Admin POST /api/admin/projects/reorder swaps sort order (200)", reorderRes.status === 200, `status=${reorderRes.status}`);

  const delRes = await fetch(`${BASE}/api/admin/projects/${created.item.id}`, {
    method: "DELETE",
    headers: authHeaders,
  });
  const livePortfolio2 = await (await fetch(`${BASE}/api/portfolio`)).json();
  assert(
    "Admin DELETE soft-removes project and live portfolio returns cleanly to 42",
    delRes.status === 200 && livePortfolio2.projects.length === 42,
    `publicCount=${livePortfolio2.projects.length}`
  );

  // Clean up temp uploaded PNG file on disk
  const uploadedFile = path.resolve(import.meta.dirname, "..", "uploads", uploadJson.filename);
  if (fs.existsSync(uploadedFile)) fs.unlinkSync(uploadedFile);

  // 7. Scope Builder -> DB Persistence -> Admin Briefs Review -> Cleanup
  const briefRes = await fetch(`${BASE}/api/brief`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "10.9.0.77" },
    body: JSON.stringify({
      name: "US CTO Test",
      email: "cto@us-client.example",
      systemType: "Custom ERP / CRM",
      timeline: "6–10 Weeks",
      overview: "Verifying end-to-end brief persistence into Admin Client Briefs module.",
    }),
  });
  const briefJson = await briefRes.json();
  const briefsList = await (
    await fetch(`${BASE}/api/admin/briefs?search=${briefJson.referenceId}`, {
      headers: { Cookie: cookieHeader(jar) },
    })
  ).json();
  const foundBrief = briefsList.items?.[0];
  assert(
    "Public Scope Builder brief persists into DB & appears in /api/admin/briefs",
    briefRes.status === 201 && Boolean(foundBrief?.id),
    `ref=${briefJson.referenceId}`
  );

  if (foundBrief) {
    const patchBrief = await fetch(`${BASE}/api/admin/briefs/${foundBrief.id}`, {
      method: "PATCH",
      headers: authHeaders,
      body: JSON.stringify({ status: "QUOTED", internalNotes: "QA verified note" }),
    });
    const delBrief = await fetch(`${BASE}/api/admin/briefs/${foundBrief.id}`, {
      method: "DELETE",
      headers: authHeaders,
    });
    assert(
      "Admin can update & delete client briefs cleanly",
      patchBrief.status === 200 && delBrief.status === 200,
      "PATCH + DELETE OK"
    );
  }

  // 8. Session Revocation on Logout
  const logoutRes = await fetch(`${BASE}/api/auth/logout`, {
    method: "POST",
    headers: authHeaders,
  });
  const afterLogout = await fetch(`${BASE}/api/auth/me`, {
    headers: { Cookie: cookieHeader(jar) },
  });
  assert(
    "Logout revokes DB session immediately (old cookie -> 401)",
    logoutRes.status === 200 && afterLogout.status === 401,
    `logout=${logoutRes.status}, reuse=${afterLogout.status}`
  );

  // 9. Headless Chrome Visual Captures of Admin Login & Live DB Portfolio
  for (const cap of [
    { file: "qa_dynamic_01_admin_login.png", url: `${BASE}/admin/login`, w: 1440, h: 900 },
    { file: "qa_dynamic_02_admin_login_mobile.png", url: `${BASE}/admin/login`, w: 500, h: 860 },
    { file: "qa_dynamic_03_live_db_home.png", url: `${BASE}/`, w: 1440, h: 900 },
  ]) {
    const out = path.join(ARTIFACT_DIR, cap.file);
    await execFileAsync(
      CHROME,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--hide-scrollbars",
        `--window-size=${cap.w},${cap.h}`,
        `--screenshot=${out}`,
        cap.url,
      ],
      { timeout: 25000 }
    );
    const sz = fs.existsSync(out) ? fs.statSync(out).size : 0;
    assert(`Visual capture ${cap.file}`, sz > 20000, `${Math.round(sz / 1024)} KB`);
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\nDYNAMIC E2E SUMMARY: ${results.length - failed.length}/${results.length} PASS`);
  if (failed.length > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
