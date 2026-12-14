import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ROOT = 'd:\\projects\\ess-bro';
const PDF_OUT = path.join(ROOT, 'output', 'Emperor-Smart-Solutions-Brochure-Portfolio.pdf');
const PREVIEW_DIR = path.join(ROOT, 'preview');
const EXPECTED_PAGES = 11;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

// Strict honesty & zero-fake-people guardrail before exporting
const htmlText = await fs.readFile(path.join(ROOT, 'brochure.html'), 'utf8');
const bannedPatterns = [
  { label: 'ISO claim', re: /\bISO\b/i },
  { label: '100+ vanity stat', re: /100\+/ },
  { label: '20+ vanity stat', re: /20\+/ },
  { label: 'Blockchain filler', re: /\bBlockchain\b/i },
  { label: 'Fake cover person', re: /editorial-cover-hero/i },
  { label: 'Fake team photo', re: /editorial-about-team/i },
  { label: 'Stock skyline photo', re: /editorial-skyline/i },
];
const violations = bannedPatterns.filter((p) => p.re.test(htmlText)).map((p) => p.label);
if (violations.length > 0) {
  console.error('GUARDRAIL FAILED — forbidden claims/assets found in brochure.html:', violations);
  process.exit(1);
}
console.log('Content guardrail PASSED (zero ISO claims, zero vanity stats, zero fake stock people).');

await fs.mkdir(path.dirname(PDF_OUT), { recursive: true });
await fs.mkdir(PREVIEW_DIR, { recursive: true });

// Remove stale page-12 preview if present from previous 12-page version
await fs.rm(path.join(PREVIEW_DIR, 'page-12.png'), { force: true }).catch(() => {});

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url, 'http://127.0.0.1');
    let relPath = decodeURIComponent(reqUrl.pathname);
    if (relPath === '/' || relPath === '') relPath = '/brochure.html';
    const fullPath = path.join(ROOT, relPath.replace(/^\/+/, ''));
    if (!fullPath.startsWith(ROOT)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    if (relPath === '/brochure.html' && reqUrl.searchParams.has('single')) {
      const n = Number(reqUrl.searchParams.get('single'));
      let html = await fs.readFile(fullPath, 'utf8');
      const isolateCss = `<style>
        html, body { background: #fff !important; margin: 0 !important; padding: 0 !important; overflow: hidden !important; }
        .screen-toolbar { display: none !important; }
        .brochure-deck { padding: 0 !important; gap: 0 !important; display: block !important; }
        .page { display: none !important; box-shadow: none !important; margin: 0 !important; }
        #page-${n} { display: flex !important; }
      </style>`;
      html = html.replace('</head>', isolateCss + '</head>');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
      return;
    }

    const buf = await fs.readFile(fullPath);
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(buf);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}/brochure.html`;

try {
  console.log(`Exporting ${EXPECTED_PAGES}-page A4 Portrait PDF...`);
  await execFileAsync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--no-pdf-header-footer',
    '--virtual-time-budget=9000',
    `--print-to-pdf=${PDF_OUT}`,
    baseUrl,
  ], { timeout: 60000 });

  const pdfBuf = await fs.readFile(PDF_OUT);
  const pdfText = pdfBuf.toString('latin1');
  const pageMatches = pdfText.match(/\/Type\s*\/Page\b/g) || [];
  const linkMatches = pdfText.match(/\/Subtype\s*\/Link\b/g) || [];
  console.log(`PDF exported: ${PDF_OUT}`);
  console.log(`PDF Size: ${(pdfBuf.length / (1024 * 1024)).toFixed(2)} MB | Pages: ${pageMatches.length} | Clickable Links: ${linkMatches.length}`);

  if (pageMatches.length !== EXPECTED_PAGES) {
    throw new Error(`Expected ${EXPECTED_PAGES} pages in PDF, got ${pageMatches.length}!`);
  }

  if (!process.argv.includes('--pdf-only')) {
    console.log(`Rendering PNG visual QA previews for all ${EXPECTED_PAGES} pages...`);
    const pages = Array.from({ length: EXPECTED_PAGES }, (_, i) => i + 1);
    for (let i = 0; i < pages.length; i += 4) {
      await Promise.all(pages.slice(i, i + 4).map(async (n) => {
        const outPng = path.join(PREVIEW_DIR, `page-${String(n).padStart(2, '0')}.png`);
        await execFileAsync(CHROME, [
          '--headless=new',
          '--disable-gpu',
          '--no-sandbox',
          '--hide-scrollbars',
          '--force-device-scale-factor=1.5',
          '--window-size=794,1123',
          '--virtual-time-budget=6000',
          `--screenshot=${outPng}`,
          `${baseUrl}?single=${n}`,
        ], { timeout: 30000 });
        console.log(`  Rendered preview/page-${String(n).padStart(2, '0')}.png`);
      }));
    }
  }
} finally {
  server.close();
}
console.log('DONE.');
