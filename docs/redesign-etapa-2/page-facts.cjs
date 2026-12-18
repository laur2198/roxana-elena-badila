/**
 * Faptele fiecărei pagini HTML din dist/ (fără dist/dev/), pentru comparația înainte/după
 * (verificările V6–V9 din docs/redesign-port-pregatire-etapa-2.md):
 *   meta: <title>, description, robots, canonical, og:*, twitter:*, article:*
 *   ld:   JSON-LD (parsat; comparat structural)
 *   main: textul vizibil din <main> (spații normalizate)
 *   chrome: textul vizibil din header (nav) și footer, separat
 *   layout: data-layout de pe <html> ('site' = layout-ul nou)
 *
 *   node docs/redesign-etapa-2/page-facts.cjs dist > facts.json
 */
const fs = require('fs');
const path = require('path');
const DIST = path.resolve(process.argv[2] || 'dist');
const walk = (d, o = []) => { for (const e of fs.readdirSync(d)) { const p = path.join(d, e); if (fs.statSync(p).isDirectory()) { if (path.relative(DIST, p) !== 'dev') walk(p, o); } else if (p.endsWith('.html')) o.push(p); } return o; };
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
const text = (h) => decode(h.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(svg)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const attr = (tag, a) => { const m = tag.match(new RegExp(`\\s${a}="([^"]*)"`)); return m ? decode(m[1]) : null; };
const out = {};
for (const f of walk(DIST).sort()) {
  const h = fs.readFileSync(f, 'utf8');
  const rel = '/' + path.relative(DIST, f).replace(/index\.html$/, '');
  const meta = { title: decode((h.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '') };
  for (const m of h.matchAll(/<meta\b[^>]*>/g)) {
    const k = attr(m[0], 'name') || attr(m[0], 'property');
    if (k && /^(description|robots|author|og:|twitter:|article:)/.test(k)) meta[k] = attr(m[0], 'content');
  }
  const can = h.match(/<link rel="canonical" href="([^"]+)"/);
  meta.canonical = can ? can[1] : null;
  const ld = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const main = (h.match(/<main\b[^>]*>([\s\S]*?)<\/main>/) || [])[1] || '';
  const header = (h.match(/<(?:header|nav)\b[^>]*(?:data-site-header|class="site-nav")[^>]*>([\s\S]*?)<\/(?:header|nav)>/) || [])[1] || '';
  const footer = (h.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/) || [])[1] || '';
  const layout = (h.match(/<html[^>]*\sdata-layout="([^"]+)"/) || [])[1] || 'base';
  out[rel] = { layout, meta, ld, main: text(main), header: text(header), footer: text(footer) };
}
console.log(JSON.stringify(out, null, 1));
