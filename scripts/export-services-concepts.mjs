import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ROOT = 'd:\\projects\\ess-bro';
const OUT_DIR = path.join(ROOT, 'output', 'services-concepts');
const CDP_PORT = 9346;
const USER_DATA = path.join(ROOT, '.tmp-chrome-concepts-profile');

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

const CONCEPTS = [
  { id: 'concept-a', key: 'a', width: 1080, height: 1350, fileBase: 'Concept-A-Monolith-Editorial-4x5' },
  { id: 'concept-b', key: 'b', width: 1080, height: 1350, fileBase: 'Concept-B-Obsidian-Sculpture-4x5' },
  { id: 'concept-c', key: 'c', width: 1080, height: 1350, fileBase: 'Concept-C-Swiss-Studio-4x5' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function readPngDims(buf) {
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function readJpgDims(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) break;
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return { width: 0, height: 0 };
}

await fs.mkdir(OUT_DIR, { recursive: true });

// Guardrail check: confirm ZERO banned terms (ISO, 100+, 20+) exist in services-concepts.html
const rawHtml = await fs.readFile(path.join(ROOT, 'services-concepts.html'), 'utf8');
const bannedMatches = rawHtml.match(/\bISO\b|100\+|20\+/g) || [];
if (bannedMatches.length > 0) {
  console.error('CONTENT GUARDRAIL FAILED! Found forbidden strings:', bannedMatches);
  process.exit(1);
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url, 'http://127.0.0.1');
    let relPath = decodeURIComponent(reqUrl.pathname);
    if (relPath === '/' || relPath === '') relPath = '/services-concepts.html';
    const fullPath = path.join(ROOT, relPath.replace(/^\/+/, ''));
    if (!fullPath.startsWith(ROOT)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    if (relPath === '/services-concepts.html' && reqUrl.searchParams.has('concept')) {
      const targetKey = reqUrl.searchParams.get('concept');
      let html = await fs.readFile(fullPath, 'utf8');
      const isolateCss = `<style>
        html, body { background: transparent !important; margin: 0 !important; padding: 0 !important; overflow: hidden !important; }
        .gallery-top, .concept-caption { display: none !important; }
        .concepts-stage { padding: 0 !important; gap: 0 !important; display: block !important; }
        .concept-slot { display: none !important; }
        .concept-slot[data-concept="${targetKey}"] { display: block !important; }
        .poster { box-shadow: none !important; margin: 0 !important; }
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
const httpPort = server.address().port;

const chrome = spawn(CHROME, [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  '--hide-scrollbars',
  `--remote-debugging-port=${CDP_PORT}`,
  `--user-data-dir=${USER_DATA}`,
  '--window-size=1080,1350',
  'about:blank',
], { stdio: 'ignore' });

async function waitForDevTools() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === 'page');
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {}
    await sleep(250);
  }
  throw new Error('Chrome DevTools failed to start');
}

function connectCDP(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map();
    const consoleErrors = [];
    ws.addEventListener('open', () => {
      const send = (method, params = {}) => new Promise((res, rej) => {
        const id = nextId++;
        pending.set(id, { res, rej });
        ws.send(JSON.stringify({ id, method, params }));
      });
      resolve({ ws, send, consoleErrors });
    });
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data.toString());
      if (msg.method === 'Runtime.exceptionThrown') {
        consoleErrors.push(msg.params?.exceptionDetails?.text || 'Runtime exception');
      }
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      }
    });
    ws.addEventListener('error', reject);
  });
}

let allPassed = true;

try {
  const wsUrl = await waitForDevTools();
  const { ws, send, consoleErrors } = await connectCDP(wsUrl);
  await send('Page.enable');
  await send('Runtime.enable');

  for (const item of CONCEPTS) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: item.width,
      height: item.height,
      deviceScaleFactor: 2,
      mobile: false,
    });

    const url = `http://127.0.0.1:${httpPort}/services-concepts.html?concept=${item.key}`;
    await send('Page.navigate', { url });
    await sleep(1800);

    const auditRes = await send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        await document.fonts.ready;
        const root = document.getElementById('${item.id}');
        const imgs = [...root.querySelectorAll('img')];
        await Promise.all(imgs.map(img => img.complete ? Promise.resolve() : new Promise(r => { img.onload = r; img.onerror = r; })));
        const brokenImgs = imgs.filter(img => !img.complete || img.naturalWidth === 0).map(i => i.getAttribute('src'));
        const loadedFonts = [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family);
        return {
          clientW: root.clientWidth,
          clientH: root.clientHeight,
          scrollW: root.scrollWidth,
          scrollH: root.scrollHeight,
          brokenImgs,
          loadedFonts: [...new Set(loadedFonts)],
        };
      })()`,
    });

    const audit = auditRes?.result?.value;
    if (!audit) throw new Error(`Audit failed for ${item.id}`);

    const overflowX = audit.scrollW - audit.clientW;
    const overflowY = audit.scrollH - audit.clientH;
    const ok = audit.brokenImgs.length === 0 && overflowX <= 1 && overflowY <= 1;
    if (!ok) allPassed = false;

    const pngShot = await send('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width: item.width, height: item.height, scale: 1 },
    });
    const pngBuf = Buffer.from(pngShot.data, 'base64');
    await fs.writeFile(path.join(OUT_DIR, `${item.fileBase}.png`), pngBuf);
    const pngDims = readPngDims(pngBuf);

    const jpgShot = await send('Page.captureScreenshot', {
      format: 'jpeg',
      quality: 93,
      clip: { x: 0, y: 0, width: item.width, height: item.height, scale: 1 },
    });
    const jpgBuf = Buffer.from(jpgShot.data, 'base64');
    await fs.writeFile(path.join(OUT_DIR, `${item.fileBase}.jpg`), jpgBuf);
    const jpgDims = readJpgDims(jpgBuf);

    console.log(`[${ok ? 'PASS' : 'WARN'}] ${item.fileBase}`);
    console.log(`  DOM: ${audit.clientW}x${audit.clientH} (scroll ${audit.scrollW}x${audit.scrollH}, overflowX=${overflowX}, overflowY=${overflowY})`);
    console.log(`  Fonts: ${audit.loadedFonts.join(', ')} | BrokenImgs: ${audit.brokenImgs.length}`);
    console.log(`  PNG: ${pngDims.width}x${pngDims.height} (${(pngBuf.length / 1024).toFixed(0)} KB) | JPG: ${jpgDims.width}x${jpgDims.height} (${(jpgBuf.length / 1024).toFixed(0)} KB)`);
  }

  if (consoleErrors.length > 0) {
    allPassed = false;
    console.error('Console Errors:', consoleErrors);
  }

  ws.close();
} finally {
  chrome.kill();
  server.close();
  await sleep(600);
  await fs.rm(USER_DATA, { recursive: true, force: true }).catch(() => {});
}

if (!allPassed) {
  console.error('EXPORT FAILED CHECKS.');
  process.exit(1);
}
console.log('ALL 3 CUSTOM CONCEPTS EXPORTED & VERIFIED CLEAN.');
