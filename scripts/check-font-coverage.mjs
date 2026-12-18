#!/usr/bin/env node
/**
 * Verificare de acoperire a fonturilor (decizia D26, docs/redesign-port-decizii.md).
 * OPREȘTE build-ul (exit 1) dacă un caracter din textul vizibil nu are glifă în fonturile site-ului
 * (src/assets/fonts/site/coverage.json). Toate paginile sunt pe layouts/Site.astro
 * (<html data-layout="site">); o pagină fără acest atribut oprește și ea build-ul.
 * (Până la curățenia din etapa 2 exista și un layout vechi, cu fonturile lui.)
 *
 * Scanează textul vizibil din dist/**\/*.html (fără <script>, <style>,
 * comentarii și atribute) și raportează orice caracter pentru care fonturile
 * web servite NU au glifă, deci browserul îl desenează cu fontul de rezervă
 * (Georgia / system-ui).
 *
 * „Servit” = codepoint-urile din src/assets/fonts/site/coverage.json: cmap-ul
 * fiecărui fișier ∩ unicode-range-ul lui din src/styles/site/fonts.css (generat de
 * scripts/build-fonts-site.py). latin-ext e redus la Ă ă Ș ș Ț ț + Ş ş Ţ ţ, deci
 * orice alt caracter latin-ext (ł, ő, č…) apare aici.
 *
 * Semnătura (font separat, doar „Roxana”) nu e verificată. Paginile interne din
 * dist/dev/ (generate doar în afara producției) sunt excluse.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const COVERAGE = { site: 'src/assets/fonts/site/coverage.json' };

if (!existsSync(DIST)) {
  console.error(`check-font-coverage: lipsește ${DIST}/. Rulează întâi "astro build".`);
  process.exit(1);
}
const SETS = {};
for (const [layout, file] of Object.entries(COVERAGE)) {
  if (!existsSync(file)) { console.error(`check-font-coverage: lipsește ${file} (layout ${layout}).`); process.exit(1); }
  SETS[layout] = Object.fromEntries(Object.entries(JSON.parse(readFileSync(file, 'utf8')).families).map(([k, v]) => [k, new Set(v)]));
}
const layoutOf = (html) => (html.match(/<html[^>]*\sdata-layout="([^"]+)"/) || [])[1] ?? 'fără layout';

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { if (relative(DIST, p).replace(/\\/g, '/') !== 'dev') walk(p, out); }  // /dev/: pagini interne, excluse
    else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function visibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
}

/** Pagina (URL) pentru un fișier din dist/. */
const pageOf = (file) => '/' + relative(DIST, file).replace(/\\/g, '/').replace(/index\.html$/, '').replace(/\.html$/, '');

const found = new Map(); // `${layout}:${cp}` → { layout, cp, missingIn, pages: Map(page → {file, n, ctx}) }
const files = walk(DIST);
let pages = 0;
const noLayout = [];
for (const file of files) {
  const html = readFileSync(file, 'utf8');
  const layout = layoutOf(html);
  const sets = SETS[layout];
  if (!sets) { noLayout.push(relative(process.cwd(), file).replace(/\\/g, '/')); continue; }
  pages++;
  const text = visibleText(html);
  let i = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    i += ch.length;
    if (cp <= 0x20 || cp === 0x7F || (cp >= 0x80 && cp <= 0x9F)) continue; // spații și control
    const missingIn = Object.keys(sets).filter((k) => !sets[k].has(cp));
    if (missingIn.length === 0) continue;
    const key = `${layout}:${cp}`;
    if (!found.has(key)) found.set(key, { layout, cp, missingIn, pages: new Map() });
    const pages = found.get(key).pages; const pg = pageOf(file);
    if (!pages.has(pg)) {
      const ctx = text.slice(Math.max(0, i - 40), i + 30).replace(/\s+/g, ' ').trim();
      pages.set(pg, { file: relative(process.cwd(), file).replace(/\\/g, '/'), n: 0, ctx });
    }
    pages.get(pg).n++;
  }
}

const desc = (l) => Object.entries(SETS[l]).map(([k, v]) => `${k} ${v.size}`).join(' · ');
console.log(`check-font-coverage: ${pages} pagini HTML (${desc('site')} codepoint-uri servite)`);
if (noLayout.length) {
  console.error(`\n✗ check-font-coverage: ${noLayout.length} pagin(i) fără <html data-layout="site">: ${noLayout.join(', ')}\n`);
  process.exit(1);
}
if (found.size === 0) {
  console.log('check-font-coverage: toate caracterele au glifă în fonturile site-ului.');
  process.exit(0);
}
console.error(`\n✗ check-font-coverage: ${found.size} caracter(e) fără glifă în fonturile site-ului (s-ar desena cu fontul de rezervă)\n`);
for (const { cp, missingIn, pages } of [...found.values()].sort((a, b) => a.cp - b.cp)) {
  const u = 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');
  console.error(`  „${String.fromCodePoint(cp)}” ${u} — lipsește din: ${missingIn.join(', ')} · ${pages.size} pagin${pages.size === 1 ? 'ă' : 'i'}`);
  for (const [pg, { file, n, ctx }] of pages) console.error(`      ${pg}  (${file}, ×${n})  …${ctx}…`);
}
console.error('\nBuild oprit. Înlocuiește caracterul în sursă sau adaugă-l în fonturile site-ului (scripts/build-fonts-site.py).\n');
process.exit(1);
