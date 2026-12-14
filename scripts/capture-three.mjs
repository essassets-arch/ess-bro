import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ROOT = 'd:\\projects\\ess-bro';
const PORT = 9333;
const USER_DATA = path.join(ROOT, '.tmp-chrome-profile');

const targets = [
  { file: 'site-safedsheri.png', url: 'https://safedsheri.com/', waitMs: 5500 },
  { file: 'site-lighthouse.png', url: 'https://thelighthousespaces.com/', waitMs: 7500 },
  { file: 'site-axion.png', url: 'https://axioncharge.com/', waitMs: 7500, clickSkip: true },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(CHROME, [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  '--hide-scrollbars',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA}`,
  '--window-size=1440,900',
  'about:blank',
], { stdio: 'ignore' });

async function waitForDevTools() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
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
    ws.addEventListener('open', () => {
      const send = (method, params = {}) => new Promise((res, rej) => {
        const id = nextId++;
        pending.set(id, { res, rej });
        ws.send(JSON.stringify({ id, method, params }));
      });
      resolve({ ws, send });
    });
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data.toString());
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

try {
  const wsUrl = await waitForDevTools();
  const { ws, send } = await connectCDP(wsUrl);
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });

  for (const t of targets) {
    console.log(`Navigating to ${t.url} ...`);
    await send('Page.navigate', { url: t.url });
    await sleep(t.waitMs);

    if (t.clickSkip) {
      // Click any SKIP button if Axion Charge shows an intro preloader
      await send('Runtime.evaluate', {
        expression: `(() => {
          const btns = [...document.querySelectorAll('button, a, div, span')];
          const skip = btns.find(el => /skip/i.test((el.innerText || '').trim()) && el.offsetWidth > 0 && el.offsetWidth < 220);
          if (skip) { skip.click(); return 'CLICKED_SKIP: ' + skip.innerText; }
          return 'NO_SKIP';
        })()`,
      }).then((r) => console.log('  Skip check:', r?.result?.value));
      await sleep(3500);
    }

    // Extra wait for Lighthouse preloader fade if still visible
    await send('Runtime.evaluate', {
      expression: `(() => {
        // Hide any lingering full-screen splash/preloader overlay ONLY if main content exists underneath
        const preloaders = [...document.querySelectorAll('[class*="preloader"], [class*="loader"], [id*="preloader"], [id*="loader"]')];
        return preloaders.map(p => p.className || p.id).slice(0, 5);
      })()`,
    }).then((r) => console.log('  Preloader check:', JSON.stringify(r?.result?.value)));

    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const outPath = path.join(ROOT, 'assets/screenshots', t.file);
    await fs.writeFile(outPath, Buffer.from(shot.data, 'base64'));
    console.log(`Saved ${t.file} (${Math.round(Buffer.from(shot.data, 'base64').length / 1024)} KB)`);
  }

  ws.close();
} finally {
  chrome.kill();
  await sleep(600);
  await fs.rm(USER_DATA, { recursive: true, force: true }).catch(() => {});
}
console.log('CAPTURE THREE COMPLETE.');
