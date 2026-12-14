import fs from 'node:fs/promises';

const urls = [
  ['Rudra PG App', 'https://play.google.com/store/apps/details?id=com.emperorsmartsolutions.rudrapg&hl=en'],
  ['Gujju Scholar App', 'https://play.google.com/store/apps/details?id=com.emperorsmartsolutions.gujjuscholar&hl=en'],
  ['Carrom Clash App', 'https://play.google.com/store/apps/details?id=com.emperorsmartsolutions.carromclash&hl=en'],
  ['Pentapure Admin App', 'https://play.google.com/store/apps/details?id=com.pentapure.admin&hl=en'],
  ['ESS App', 'https://play.google.com/store/apps/details?id=com.emperorsmartsolutions&hl=en'],
  ['Infidell', 'https://infidell.vercel.app/'],
  ['Radhe Group', 'https://radhegroup.com/radhe'],
  ['Creative Fish', 'https://vardaansmartsolutions.com/creativefish'],
  ['Vibe Tribe', 'https://vardaansmartsolutions.com/vibetribe/vibetribe/'],
  ['Hoodifo Demo', 'https://vardaansmartsolutions.com/hoodifo-demo'],
  ['Fluently', 'https://fluently.emperorsmartsolutions.com/'],
  ['Stock Predictor', 'https://stockpredictor.in/'],
  ['Khabar Online', 'https://khabaronline.co.in/'],
  ['Financial USA', 'https://financialusa.org/'],
];

async function fetchDeep([name, url]) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 14000);
  try {
    const r = await fetch(url, {
      signal: c.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    const html = await r.text();
    const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '').replace(/\s+/g, ' ').trim();
    const desc = (
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([\s\S]*?)["']/i)?.[1]
      || html.match(/<meta[^>]+content=["']([\s\S]*?)["'][^>]+name=["']description["']/i)?.[1]
      || html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([\s\S]*?)["']/i)?.[1]
      || ''
    ).replace(/\s+/g, ' ').trim();
    const ogImg = (
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([\s\S]*?)["']/i)?.[1]
      || html.match(/<meta[^>]+content=["']([\s\S]*?)["'][^>]+property=["']og:image["']/i)?.[1]
      || ''
    );
    // For Google Play, look for itemprop="description" or data-g-id="description"
    const gpDesc = (html.match(/data-g-id="description"[^>]*>([\s\S]{1,1200}?)<\/div>/i)?.[1] || '')
      .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const text = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 320);
    return { name, url, status: r.status, len: html.length, title, desc, gpDesc, ogImg, text };
  } catch (e) {
    return { name, url, status: 0, error: e.message };
  } finally {
    clearTimeout(t);
  }
}

const results = await Promise.all(urls.map(fetchDeep));
await fs.writeFile('d:\\projects\\ess-bro\\scripts\\audit-deep.json', JSON.stringify(results, null, 2));
for (const x of results) {
  console.log(`\n${x.name} [${x.status}] (len=${x.len || 0})`);
  if (x.error) console.log('  ERR:', x.error);
  else {
    console.log('  TITLE:', x.title);
    console.log('  DESC:', (x.desc || x.gpDesc || '').slice(0, 260));
    console.log('  IMG:', x.ogImg);
    if (!x.desc && !x.gpDesc) console.log('  TEXT:', x.text.slice(0, 220));
  }
}
process.exit(0);
