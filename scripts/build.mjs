import { cp, mkdir, readFile, rm, writeFile, access } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, 'dist');
const pages = [
  'Home', 'book', 'fleet', 'pricing', 'contact', 'reviews', 'review', 'portal',
  'service-areas', 'area', 'services-exterior-detailing',
  'services-full-detail', 'services-ceramic-coating', 'services-coating-maintenance',
];
const files = [
  ...pages.map(name => `${name}.dc.html`), 'SiteNav.dc.html', 'SiteFooter.dc.html',
  'support.js', 'areas-data.js', 'favicon.svg',
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const file of files) await cp(resolve(root, file), resolve(output, file));
await cp(resolve(root, 'vendor'), resolve(output, 'vendor'), { recursive: true });
await cp(resolve(root, 'media'), resolve(output, 'media'), { recursive: true });
await cp(resolve(root, 'Home.dc.html'), resolve(output, 'index.html'));

// One standalone, ready-to-read page for every area that has its own write-up.
const { allAreas, neighbors, parentCity, findArea, displayName, areaHref, areaFaqs } = await import('../areas-data.js');
const base = 'https://www.divineautocaretx.com';
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const template = await readFile(resolve(root, 'area.dc.html'), 'utf8');
const townPages = [];
for (const area of allAreas().filter(item => item.intro)) {
  const display = displayName(area);
  const full = area.city ? display : `${display}, TX`;
  const file = areaHref(area);
  const title = esc(`Mobile Car Detailing in ${full} | Divine AutoCare`);
  const description = esc(`Mobile car detailing and ceramic coating in ${full}. We come to your driveway or office. Licensed & insured. Call 281-745-7621.`);
  const values = { display, h1Display: full, displayUpper: display.toUpperCase(), regionName: area.regionName.toUpperCase(), intro: area.intro };
  const faqs = areaFaqs(display);
  const data = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Service', serviceType: 'Mobile car detailing and ceramic coating', areaServed: full, url: `${base}/${file}`,
      provider: { '@type': 'AutoDetailing', '@id': `${base}/#business`, name: 'Divine AutoCare', telephone: '+1-281-745-7621', address: { '@type': 'PostalAddress', addressLocality: 'Rosenberg', addressRegion: 'TX', addressCountry: 'US' } } },
    { '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ] };
  let html = template
    .replace(/<meta name="robots"[^>]*>/, () => `<link rel="canonical" href="${base}/${file}">`)
    .replace(/<title>[^<]*<\/title>/g, () => `<title>${title}</title>`)
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, start) => start + description)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, start) => start + title)
    .replace('</helmet>', () => `  <script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>\n</helmet>`)
    .replace(/<sc-if value="\{\{ hasIntro \}\}"[^>]*>([\s\S]*?)<\/sc-if>/, (_, inner) => inner)
    .replace(/<sc-if value="\{\{ noIntro \}\}"[\s\S]*?<\/sc-if>/, '')
    .replace(/<sc-if value="\{\{ hasParent \}\}"[^>]*>([\s\S]*?)<\/sc-if>/, (_, inner) => {
      const parent = parentCity(area);
      return parent ? inner.replace('{{ parentHref }}', areaHref(findArea(parent.slug))).replace('{{ parentName }}', () => esc(parent.name)) : '';
    })
    .replace(/<sc-for list="\{\{ faqs \}\}"[^>]*>([\s\S]*?)<\/sc-for>/, (_, inner) =>
      faqs.map(f => inner.replace('{{ faq.q }}', () => esc(f.q)).replace('{{ faq.a }}', () => esc(f.a))).join(''))
    .replace(/<sc-for list="\{\{ nearby \}\}"[^>]*>([\s\S]*?)<\/sc-for>/, (_, inner) =>
      neighbors(area.slug, 3).map(n => inner.replace('{{ nb.href }}', areaHref(n)).replace('{{ nb.label }}', () => esc(displayName(n)))).join(''))
    .replace(/<script type="text\/x-dc"[\s\S]*?<\/script>\n?/, '');
  for (const [key, value] of Object.entries(values)) html = html.replaceAll(`{{ ${key} }}`, () => esc(value));
  if (html.includes('{{')) throw new Error(`Unfilled template value in ${file}`);
  await writeFile(resolve(output, file), html);
  townPages.push(file);
}
files.push(...townPages);

// Fail the deployment if a page points at a missing local resource or component.
for (const file of files.filter(file => file.endsWith('.html'))) {
  const html = await readFile(resolve(output, file), 'utf8');
  for (const [, value] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(?:https?:|tel:|sms:|mailto:|#|data:)/.test(value) || value.includes('{{')) continue;
    const path = value.split(/[?#]/)[0];
    await access(resolve(output, path === '/' ? 'index.html' : path.replace(/^\//, '')));
  }
  for (const [, name] of html.matchAll(/<dc-import\s+name="([^"]+)"/g)) {
    await access(resolve(output, `${name}.dc.html`));
  }
  if (/Photo slot:|Request received\.|onSubmit=/.test(html)) {
    throw new Error(`Unconnected prototype content in ${file}`);
  }
}

const hidden = ['Home', 'area', 'review', 'portal'];
const urls = [base + '/', ...pages.filter(name => !hidden.includes(name)).map(name => `${base}/${name}.dc.html`),
  ...townPages.map(file => `${base}/${file}`)];
await writeFile(resolve(output, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(url => `  <url><loc>${url.replaceAll('&', '&amp;')}</loc></url>`).join('\n') + '\n</urlset>\n');
await writeFile(resolve(output, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /SiteNav.dc.html\nDisallow: /SiteFooter.dc.html\nSitemap: ${base}/sitemap.xml\n`);
await writeFile(resolve(output, '404.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | Divine AutoCare</title><link rel="icon" href="/favicon.svg"><style>body{margin:0;background:#0a0a0b;color:#f4f5f6;font-family:Arial,sans-serif;min-height:100vh;display:grid;place-items:center}main{max-width:36rem;padding:2rem}a{color:#fff}h1{font-size:3rem}p{line-height:1.7}</style></head><body><main><p>DIVINE AUTOCARE</p><h1>Page not found.</h1><p>Return to our <a href="/">homepage</a> to explore detailing and ceramic coating, or <a href="tel:2817457621">call 281-745-7621</a> to book.</p></main></body></html>`);
console.log(`Built ${pages.length} pages, ${townPages.length} town pages, shared components, local runtime, and ${urls.length} sitemap URLs into dist/.`);
