import fs from 'node:fs/promises';

const targets = {
  inhouse: [
    { name: 'Convoza', url: 'https://convoza.emperorsmartsolutions.com/' },
    { name: 'PulseDM', url: 'https://pulsedm.emperorsmartsolutions.com/' },
    { name: 'TalkNex', url: 'https://talknex.emperorsmartsolutions.com/' },
  ],
  apps: [
    { name: 'Rudra PG', id: 'com.emperorsmartsolutions.rudrapg', url: 'https://play.google.com/store/apps/details?id=com.emperorsmartsolutions.rudrapg&hl=en' },
    { name: 'Gujju Scholar', id: 'com.emperorsmartsolutions.gujjuscholar', url: 'https://play.google.com/store/apps/details?id=com.emperorsmartsolutions.gujjuscholar&hl=en' },
    { name: 'Carrom Clash', id: 'com.emperorsmartsolutions.carromclash', url: 'https://play.google.com/store/apps/details?id=com.emperorsmartsolutions.carromclash&hl=en' },
    { name: 'Pentapure Admin', id: 'com.pentapure.admin', url: 'https://play.google.com/store/apps/details?id=com.pentapure.admin&hl=en' },
    { name: 'Emperor Smart Solutions', id: 'com.emperorsmartsolutions', url: 'https://play.google.com/store/apps/details?id=com.emperorsmartsolutions&hl=en' },
  ],
  websites: [
    { cat: 'corporate', name: 'Emperor Smart Solutions', url: 'https://emperorsmartsolutions.com/' },
    { cat: 'corporate', name: 'Dr. Kinjal', url: 'https://drkinjal.in/' },
    { cat: 'corporate', name: 'Viva Engineering', url: 'https://vivaengineering.co.in/' },
    { cat: 'corporate', name: 'Zarvion Technologies', url: 'https://zarviontechnologies.com/' },
    { cat: 'corporate', name: 'Infidell Technology', url: 'https://infidell.vercel.app/' },
    { cat: 'corporate', name: 'Emperor Nexus', url: 'https://emperornexus.com/' },
    { cat: 'corporate', name: 'Radhe Group', url: 'https://radhegroup.com/radhe' },
    { cat: 'corporate', name: 'The Lighthouse Spaces', url: 'https://thelighthousespaces.com/' },
    { cat: 'corporate', name: 'Pranavi Homes', url: 'https://pranavihomes.com/index.php' },
    { cat: 'corporate', name: 'Safedsheri', url: 'https://safedsheri.com/' },
    { cat: 'corporate', name: 'Rudra PG', url: 'https://rudrapg.emperorsmartsolutions.com/' },
    { cat: 'ecommerce', name: 'My Apiqo Jewel', url: 'https://myapiqojewel.com/' },
    { cat: 'ecommerce', name: 'Fylex Watches', url: 'https://fylexwatches.com/' },
    { cat: 'ecommerce', name: 'Nuts and Nutrition', url: 'https://nutsandnutrition.shop/' },
    { cat: 'ecommerce', name: 'Knotelle India', url: 'https://knotelleindia.com/' },
    { cat: 'ecommerce', name: 'Axion Charge', url: 'https://axioncharge.com/' },
    { cat: 'ecommerce', name: 'Elite Matrix Pro', url: 'https://elitematrixpro.com/' },
    { cat: 'ecommerce', name: 'Admafia Marketing', url: 'https://admafia.marketing/' },
    { cat: 'community', name: 'Jain Samaj', url: 'https://digambarjainparichay.com/' },
    { cat: 'community', name: 'All Gujarat Vankar Samaj', url: 'https://allgujaratvankarsamaj.com/#/main-poster' },
    { cat: 'community', name: 'Yours Next Makeup Academy', url: 'https://yoursnextmakeupacademy.com/' },
    { cat: 'community', name: 'Nexora Career', url: 'https://nexoracareer.com/' },
    { cat: 'community', name: 'You Are Mine', url: 'https://youaremine.online/' },
    { cat: 'community', name: 'Khabar Online', url: 'https://khabaronline.co.in/' },
    { cat: 'community', name: 'Financial USA', url: 'https://financialusa.org/' },
    { cat: 'community', name: 'Samyak Immigration', url: 'https://samyakimmigration.com/' },
    { cat: 'community', name: 'Creative Fish', url: 'https://vardaansmartsolutions.com/creativefish' },
    { cat: 'community', name: 'Vibe Tribe', url: 'https://vardaansmartsolutions.com/vibetribe/vibetribe/' },
    { cat: 'community', name: 'Hoodifo Demo', url: 'https://vardaansmartsolutions.com/hoodifo-demo' },
    { cat: 'community', name: 'Fluently', url: 'https://fluently.emperorsmartsolutions.com/' },
    { cat: 'community', name: 'Stock Predictor', url: 'https://stockpredictor.in/' },
  ],
};

function decodeEntities(str = '') {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMeta(html) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const metaDescMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([\s\S]*?)["']/i)
    || html.match(/<meta[^>]+content=["']([\s\S]*?)["'][^>]+name=["']description["']/i);
  const ogTitleMatch = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([\s\S]*?)["']/i)
    || html.match(/<meta[^>]+content=["']([\s\S]*?)["'][^>]+property=["']og:title["']/i);
  const ogDescMatch = html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([\s\S]*?)["']/i)
    || html.match(/<meta[^>]+content=["']([\s\S]*?)["'][^>]+property=["']og:description["']/i);
  const ogImgMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([\s\S]*?)["']/i)
    || html.match(/<meta[^>]+content=["']([\s\S]*?)["'][^>]+property=["']og:image["']/i);

  // Extract visible headings / text snippet
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ');
  const h1s = [...cleaned.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)]
    .map(m => decodeEntities(m[1].replace(/<[^>]+>/g, ' ')))
    .filter(Boolean)
    .slice(0, 3);
  const h2s = [...cleaned.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)]
    .map(m => decodeEntities(m[1].replace(/<[^>]+>/g, ' ')))
    .filter(Boolean)
    .slice(0, 5);

  const textSnippet = decodeEntities(cleaned.replace(/<[^>]+>/g, ' ')).slice(0, 450);

  return {
    title: decodeEntities(titleMatch?.[1] || ''),
    description: decodeEntities(metaDescMatch?.[1] || ''),
    ogTitle: decodeEntities(ogTitleMatch?.[1] || ''),
    ogDescription: decodeEntities(ogDescMatch?.[1] || ''),
    ogImage: ogImgMatch?.[1] || '',
    h1s,
    h2s,
    textSnippet,
  };
}

async function fetchOne(item) {
  const controller = new AbortController();
  let timer;
  const hardTimeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error('HARD_TIMEOUT_7S'));
    }, 7000);
  });
  try {
    const result = await Promise.race([
      (async () => {
        const res = await fetch(item.url, {
          signal: controller.signal,
          redirect: 'follow',
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
          },
        });
        const html = (await res.text()).slice(0, 250000);
        const meta = extractMeta(html);
        return { ...item, status: res.status, finalUrl: res.url, ok: res.ok, ...meta };
      })(),
      hardTimeout,
    ]);
    return result;
  } catch (err) {
    return { ...item, status: 0, ok: false, error: err.message };
  } finally {
    clearTimeout(timer);
  }
}

async function runBatch(items) {
  return Promise.all(items.map(fetchOne));
}

const [inhouse, apps, websites] = await Promise.all([
  runBatch(targets.inhouse),
  runBatch(targets.apps),
  runBatch(targets.websites),
]);
const out = { inhouse, apps, websites };

await fs.writeFile('d:\\projects\\ess-bro\\scripts\\portfolio-audit.json', JSON.stringify(out, null, 2));

console.log('=== IN-HOUSE ===');
for (const x of out.inhouse) {
  console.log(`${x.name} [${x.status}] | title: ${x.title} | desc: ${(x.description || x.ogDescription || x.error || '').slice(0, 140)} | h1: ${x.h1s?.join(' / ')}`);
}
console.log('\n=== APPS ===');
for (const x of out.apps) {
  console.log(`${x.name} [${x.status}] | title: ${x.title} | desc: ${(x.description || x.ogDescription || x.error || '').slice(0, 180)} | icon: ${x.ogImage?.slice(0, 80)}`);
}
console.log('\n=== WEBSITES ===');
for (const x of out.websites) {
  console.log(`${x.name} [${x.status}] | title: ${(x.title || '').slice(0, 70)} | desc: ${(x.description || x.ogDescription || x.h1s?.[0] || x.error || '').slice(0, 120)}`);
}
process.exit(0);
