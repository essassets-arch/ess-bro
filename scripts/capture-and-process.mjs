import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import QRCode from 'qrcode';

const execFileAsync = promisify(execFile);
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ROOT = 'd:\\projects\\ess-bro';

// 1. Generate scannable ISO/IEC 18004 QR Code SVG for https://emperorsmartsolutions.com/
const qrSvgDark = await QRCode.toString('https://emperorsmartsolutions.com/', {
  type: 'svg',
  margin: 1,
  color: { dark: '#11455A', light: '#FFFFFF' },
  errorCorrectionLevel: 'M',
});
const qrSvgWhite = await QRCode.toString('https://emperorsmartsolutions.com/', {
  type: 'svg',
  margin: 1,
  color: { dark: '#FFFFFF', light: '#00000000' },
  errorCorrectionLevel: 'M',
});
await fs.writeFile(path.join(ROOT, 'assets/processed/qr-ess-dark.svg'), qrSvgDark);
await fs.writeFile(path.join(ROOT, 'assets/processed/qr-ess-white.svg'), qrSvgWhite);
console.log('Generated scannable QR SVGs.');

// 2. Download verified Google Play App Icons
const appIcons = [
  ['rudrapg.png', 'https://play-lh.googleusercontent.com/2XtNKbezzvznS5deJbGXcWM3qmKxf8B4HBWx_X3TtPoFZUUdPzBqahzxdzF4WURA2AD4BC1LZaFlGxf6Sb3vcHs=w240-h240-rw'],
  ['gujjuscholar.png', 'https://play-lh.googleusercontent.com/AqiJo3Qd6Ai1ej3RQGoU3hOILY0ZwwdmcygFTGHriafYJzMzPautWhCzXvSbgBJ5p4vfsaxdcds4bnHwLm0oVlE=w240-h240-rw'],
  ['carromclash.png', 'https://play-lh.googleusercontent.com/pcsb/AEecphZTN6Nk6fflTEzEvKQiSyf-339yShv7RGEX1luZdG9-MGkUmq5EZIRFhgs-9vNbCIKQysH2QRJE6xGF6o0X5nZLx2bi1YQ=w240-h240-rw'],
  ['pentapure.png', 'https://play-lh.googleusercontent.com/14MTXEJO9mk6zNofSI2N1sdEJE7D0XlAOMFGuAY9JsJrHq2dnAtJ8sZ2wMlp9sLhuN0unYAef0za7IkFpgtkjlo=w240-h240-rw'],
  ['vankarsamaj.png', 'https://play-lh.googleusercontent.com/CT2APtyzElLA54vKIJO42ZoJ719-NRWZHIGsRq5zxfyBuTnpM-tPnBa9NIvhk15xwVVMR9BDxEdtjD0EtixCeA=w240-h240-rw'],
];

await Promise.all(appIcons.map(async ([file, url]) => {
  try {
    // Request PNG (no -rw webp suffix) so every tool renders cleanly
    const pngUrl = url.replace(/-rw$/, '');
    const res = await fetch(pngUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(path.join(ROOT, 'assets/apps', file), buf);
    console.log(`Downloaded app icon: ${file} (${buf.length} bytes)`);
  } catch (err) {
    console.error(`Failed icon ${file}:`, err.message);
  }
}));

// 3. Process ESS Logo (clean transparent dark + white variants) & mask sample phone in Organic HILLS via Chrome Canvas
const logoB64 = (await fs.readFile(path.join(ROOT, 'assets/raw/ess-logo.jpg'))).toString('base64');
const hillsB64 = (await fs.readFile(path.join(ROOT, 'assets/raw/crm-organic-hills.jpg'))).toString('base64');

await new Promise((resolve, reject) => {
  const saved = {};
  const server = http.createServer(async (req, res) => {
    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(`<!doctype html><html><body><script>
        async function loadImg(src) {
          return new Promise((ok, fail) => {
            const img = new Image();
            img.onload = () => ok(img);
            img.onerror = fail;
            img.src = src;
          });
        }
        async function run() {
          const logo = await loadImg('data:image/jpeg;base64,${logoB64}');
          // Create crisp transparent dark-teal/black logo & pure white logo
          function makeVariant(mode) {
            const c = document.createElement('canvas');
            c.width = logo.width;
            c.height = logo.height;
            const ctx = c.getContext('2d');
            ctx.drawImage(logo, 0, 0);
            const imgData = ctx.getImageData(0, 0, c.width, c.height);
            const d = imgData.data;
            for (let i = 0; i < d.length; i += 4) {
              const r = d[i], g = d[i+1], b = d[i+2];
              const lum = 0.299*r + 0.587*g + 0.114*b;
              // Background is ~245-250 white/light-grey
              let alpha = 255;
              if (lum >= 242) {
                alpha = 0;
              } else if (lum > 185) {
                // Smooth anti-aliased edge
                alpha = Math.round(((242 - lum) / (242 - 185)) * 255);
              }
              if (mode === 'white') {
                // Keep subtle metallic silver shimmer on inner curve while pure white on solids
                const brightness = lum < 80 ? 255 : Math.min(255, Math.round(255 - (lum - 80) * 0.45));
                d[i] = brightness;
                d[i+1] = brightness;
                d[i+2] = brightness;
                d[i+3] = alpha;
              } else if (mode === 'teal') {
                // Deep petrol teal #11455A tinted logo for light backgrounds
                const t = Math.min(1, lum / 220);
                d[i] = Math.round(17 + t * 90);
                d[i+1] = Math.round(69 + t * 90);
                d[i+2] = Math.round(90 + t * 90);
                d[i+3] = alpha;
              } else {
                // Original black/metallic on transparent
                d[i+3] = alpha;
              }
            }
            ctx.putImageData(imgData, 0, 0);
            return c.toDataURL('image/png');
          }

          // Mask only the phone number in Organic HILLS screenshot ("Suresh Bhai · +919104082239")
          const hills = await loadImg('data:image/jpeg;base64,${hillsB64}');
          const hc = document.createElement('canvas');
          hc.width = hills.width;
          hc.height = hills.height;
          const hctx = hc.getContext('2d');
          hctx.drawImage(hills, 0, 0);
          // Coordinates calibrated to 1024x495 image: right-middle "Needs Your Attention" card phone text
          const rx = Math.round(hills.width * 0.720);
          const ry = Math.round(hills.height * 0.576);
          const rw = Math.round(hills.width * 0.095);
          const rh = Math.round(hills.height * 0.032);
          hctx.fillStyle = '#fefce8';
          hctx.fillRect(rx, ry, rw, rh);
          hctx.fillStyle = '#6b7280';
          hctx.font = '500 ' + Math.round(hills.height * 0.022) + 'px system-ui, sans-serif';
          hctx.fillText('· +91 91040 •••••', rx + 2, ry + Math.round(rh * 0.74));

          const payload = {
            logoDark: makeVariant('dark'),
            logoTeal: makeVariant('teal'),
            logoWhite: makeVariant('white'),
            hillsClean: hc.toDataURL('image/jpeg', 0.94),
            hillsSize: { w: hills.width, h: hills.height },
          };
          await fetch('/save', { method: 'POST', body: JSON.stringify(payload) });
          document.title = 'DONE';
        }
        run();
      </script></body></html>`);
      return;
    }
    if (req.method === 'POST' && req.url === '/save') {
      let body = '';
      for await (const chunk of req) body += chunk;
      const data = JSON.parse(body);
      const writeB64 = async (rel, dataUrl) => {
        const raw = dataUrl.split(',')[1];
        await fs.writeFile(path.join(ROOT, rel), Buffer.from(raw, 'base64'));
      };
      await writeB64('assets/processed/ess-logo-dark.png', data.logoDark);
      await writeB64('assets/processed/ess-logo-teal.png', data.logoTeal);
      await writeB64('assets/processed/ess-logo-white.png', data.logoWhite);
      await writeB64('assets/processed/crm-organic-hills-clean.jpg', data.hillsClean);
      console.log('Processed logos & masked Organic HILLS phone cleanly:', data.hillsSize);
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
      await execFileAsync(CHROME, [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--virtual-time-budget=4000',
        '--dump-dom',
        `http://127.0.0.1:${port}/`,
      ], { timeout: 15000 });
    } catch (err) {
      // If already resolved, ignore
      if (server.listening) {
        server.close();
        reject(err);
      }
    }
  });
});

// 4. Capture live desktop screenshots (1440x900) for all 3 in-house SaaS + 9 flagship websites
const screenshotTargets = [
  ['inhouse-convoza.png', 'https://convoza.emperorsmartsolutions.com/'],
  ['inhouse-pulsedm.png', 'https://pulsedm.emperorsmartsolutions.com/'],
  ['inhouse-talknex.png', 'https://talknex.emperorsmartsolutions.com/'],
  ['site-ess.png', 'https://emperorsmartsolutions.com/'],
  ['site-drkinjal.png', 'https://drkinjal.in/'],
  ['site-viva.png', 'https://vivaengineering.co.in/'],
  ['site-lighthouse.png', 'https://thelighthousespaces.com/'],
  ['site-apiqo.png', 'https://myapiqojewel.com/'],
  ['site-fylex.png', 'https://fylexwatches.com/'],
  ['site-axion.png', 'https://axioncharge.com/'],
  ['site-fluently.png', 'https://fluently.emperorsmartsolutions.com/'],
  ['site-stockpredictor.png', 'https://stockpredictor.in/'],
  ['site-youaremine.png', 'https://youaremine.online/'],
];

async function captureOne([filename, url]) {
  const outPath = path.join(ROOT, 'assets/screenshots', filename);
  try {
    await execFileAsync(CHROME, [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      '--window-size=1440,900',
      '--virtual-time-budget=7000',
      `--screenshot=${outPath}`,
      url,
    ], { timeout: 22000 });
    const stat = await fs.stat(outPath);
    console.log(`Captured ${filename} (${Math.round(stat.size / 1024)} KB)`);
  } catch (err) {
    console.log(`Failed capture ${filename}: ${err.message.split('\n')[0]}`);
  }
}

// Run in batches of 4 so CPU/network stays crisp and fast
for (let i = 0; i < screenshotTargets.length; i += 4) {
  await Promise.all(screenshotTargets.slice(i, i + 4).map(captureOne));
}
console.log('ALL ASSET PROCESSING & SCREENSHOTS COMPLETE.');
