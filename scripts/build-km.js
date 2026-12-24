// Writes index.km.html: index.html with the Khmer text from js/i18n.js already
// in the markup, so search engines and no-JS visitors get a real Khmer page.
// Runs as part of `npm run build`. Never edit index.km.html by hand.
//
// Text that has no Khmer entry stays in English (names, technologies) and is
// listed when run directly: node scripts/build-km.js --missing

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const SITE = 'https://rin-nairith.vercel.app/';
const KM_URL = `${SITE}index.km.html`;

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: '\u00a0', mdash: '—', ndash: '–', middot: '·', times: '×' };
const decode = s => s.replace(/&(#\d+|\w+);/g, (m, e) => (e[0] === '#' ? String.fromCodePoint(+e.slice(1)) : NAMED[e] ?? m));
const encode = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const norm = s => decode(s).replace(/\s+/g, ' ').trim();

function loadDictionary() {
  const source = fs.readFileSync(path.join(root, 'js', 'i18n.js'), 'utf8').split('/* Typing roles')[0];
  return vm.runInNewContext(`${source}\n;KM`, {});
}

function replaceOnce(html, find, replacement) {
  if (html.split(find).length !== 2) throw new Error(`build-km: expected exactly one "${find}" in index.html`);
  return html.replace(find, () => replacement);
}

function buildKhmerPage() {
  const KM = loadDictionary();
  const missing = new Set();
  let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

  /* 1. Head: language, address, title and share texts */
  html = replaceOnce(html, '<html lang="en">', '<html lang="km">');
  html = replaceOnce(html, '<!doctype html>', '<!doctype html>\n<!-- Generated from index.html by scripts/build-km.js. Do not edit. -->');
  html = html.replace(/\s*<!-- Khmer readers[^\n]*\n\s*<script data-en-only>[\s\S]*?<\/script>/, '');
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${encode(KM['meta.title'])}</title>`);
  html = html.replace(/(<meta (?:property|name)="(?:og:|twitter:)title" content=")[^"]*/g, (m, a) => a + encode(KM['meta.title']));
  html = html.replace(/(<meta (?:property|name)="(?:og:|twitter:)?description" content=")[^"]*/g, (m, a) => a + encode(KM['meta.description']));
  html = replaceOnce(html, `<link rel="canonical" href="${SITE}" />`, `<link rel="canonical" href="${KM_URL}" />`);
  html = replaceOnce(html, `<meta property="og:url" content="${SITE}" />`, `<meta property="og:url" content="${KM_URL}" />`);
  html = replaceOnce(html, 'property="og:locale" content="en_US"', 'property="og:locale" content="km_KH"');
  html = replaceOnce(html, 'property="og:locale:alternate" content="km_KH"', 'property="og:locale:alternate" content="en_US"');

  /* 2. Structured data: this page is the Khmer profile page of the same person */
  html = html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (m, open, json, close) => {
    const data = JSON.parse(json);
    const page = data['@graph'].find(node => node['@type'] === 'ProfilePage');
    Object.assign(page, { '@id': `${KM_URL}#profilepage`, url: KM_URL, name: KM['meta.title'], inLanguage: 'km' });
    return `${open}\n${JSON.stringify(data, null, 2).replace(/</g, '\\u003c')}\n    ${close}`;
  });

  /* 3. Body: whole blocks marked data-i18n first, then plain text and labels */
  const [head, body] = html.split(/(?=<body>)/);
  let out = body.replace(/<(\w+)([^>]*?) data-i18n="([^"]+)"([^>]*)>[\s\S]*?<\/\1>/g, (m, tag, before, key, after) => {
    if (!KM[key]) throw new Error(`build-km: no Khmer text for data-i18n="${key}"`);
    return `<${tag}${before}${after}>${KM[key]}</${tag}>`;
  });

  let skip = '';   // inside this element text is left alone
  out = out.split(/(<!--[\s\S]*?-->|<[^>]+>)/).map(part => {
    if (part.startsWith('<!--')) return part;
    if (part.startsWith('<')) {
      const [, closing, tag] = part.match(/^<(\/?)([\w-]+)/) || [];
      if (skip) { if (closing && tag === skip) skip = ''; }
      else if (!closing && (/^(script|style|pre|code|kbd|textarea)$/.test(tag) || / data-no-i18n/.test(part)) && !part.endsWith('/>')) skip = tag;
      return part.replace(/ (placeholder|aria-label|title)="([^"]*)"/g, (m, attr, value) => {
        const km = KM[norm(value)];
        return km ? ` ${attr}="${encode(km).replace(/"/g, '&quot;')}"` : m;
      });
    }
    const key = norm(part);
    if (skip || !key) return part;
    if (!KM[key]) { if (/[a-z]{3}/i.test(key) && !/[\u1780-\u17ff]/.test(key)) missing.add(key); return part; }
    return part.match(/^\s*/)[0] + encode(KM[key]) + part.match(/\s*$/)[0];
  }).join('');

  /* 4. Links to case studies go to their Khmer versions */
  out = out.replace(/href="(projects\/[\w-]+)\.html"/g, 'href="$1.km.html"');
  out = replaceOnce(out, 'id="lang-toggle" type="button" data-active="en" aria-label="ប្តូរទៅភាសាខ្មែរ (Switch to Khmer)" aria-pressed="false"',
    'id="lang-toggle" type="button" data-active="km" aria-label="Switch to English" aria-pressed="true"');

  fs.writeFileSync(path.join(root, 'index.km.html'), head + out, 'utf8');
  return [...missing];
}

module.exports = buildKhmerPage;

if (require.main === module) {
  const missing = buildKhmerPage();
  console.log(`✓ Wrote index.km.html (${missing.length} texts kept in English)`);
  if (process.argv.includes('--missing')) console.log(missing.join('\n'));
}
