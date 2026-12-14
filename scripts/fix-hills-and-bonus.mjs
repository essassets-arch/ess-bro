import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ROOT = 'd:\\projects\\ess-bro';

// 1. Clean UTF-8 masked Organic HILLS screenshot
const hillsB64 = (await fs.readFile(path.join(ROOT, 'assets/raw/crm-organic-hills.jpg'))).toString('base64');

await new Promise((resolve, reject) => {
  const server = http.createServer(async (req, res) => {
    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!doctype html><html><head><meta charset="utf-8"></head><body><script>
        const img = new Image();
        img.onload = async () => {
          const c = document.createElement('canvas');
          c.width = img.width;
          c.height = img.height;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0);
          // Exactly cover "+919104082239" right after "Suresh Bhai"
          const rx = Math.round(img.width * 0.720);
          const ry = Math.round(img.height * 0.574);
          const rw = Math.round(img.width * 0.115);
          const rh = Math.round(img.height * 0.035);
          ctx.fillStyle = '#fefce8';
          ctx.fillRect(rx, ry, rw, rh);
          ctx.fillStyle = '#6b7280';
          ctx.font = '500 10.5px Arial, sans-serif';
          ctx.fillText('|  +91 91040 XXXXX', rx + 3, ry + Math.round(rh * 0.72));
          await fetch('/save', { method: 'POST', body: c.toDataURL('image/jpeg', 0.95) });
        };
        img.src = 'data:image/jpeg;base64,${hillsB64}';
      </script></body></html>`);
      return;
    }
    if (req.method === 'POST' && req.url === '/save') {
      let body = '';
      for await (const chunk of req) body += chunk;
      await fs.writeFile(path.join(ROOT, 'assets/processed/crm-organic-hills-clean.jpg'), Buffer.from(body.split(',')[1], 'base64'));
      res.writeHead(200);
      res.end('ok');
      server.close(() => resolve());
      return;
    }
    res.writeHead(404);
    res.end();
  });

  server.listen(0, '127.0.0.1', async () => {
    const port = server.address().port;
    try {
      await execFileAsync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--virtual-time-budget=3000', '--dump-dom', `http://127.0.0.1:${port}/`], { timeout: 12000 });
    } catch (e) {
      if (server.listening) { server.close(); reject(e); }
    }
  });
});
console.log('Fixed Organic HILLS clean mask.');

// 2. Capture 2 bonus flagship sites (Emperor Nexus & Zarvion Technologies)
for (const [file, url] of [
  ['site-emperornexus.png', 'https://emperornexus.com/'],
  ['site-zarvion.png', 'https://zarviontechnologies.com/'],
]) {
  try {
    const outPath = path.join(ROOT, 'assets/screenshots', file);
    await execFileAsync(CHROME, [
      '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
      '--window-size=1440,900', '--virtual-time-budget=7000', `--screenshot=${outPath}`, url,
    ], { timeout: 20000 });
    const stat = await fs.stat(outPath);
    console.log(`Captured ${file} (${Math.round(stat.size / 1024)} KB)`);
  } catch (e) {
    console.log(`Skipped ${file}: ${e.message.split('\n')[0]}`);
  }
}
