#!/usr/bin/env node
/**
 * Verificare de acoperire a fonturilor. NU oprește niciodată build-ul (exit 0
 * mereu, și în producție) — doar listează.
 *
 * Scanează textul vizibil din dist/**\/*.html (fără <script>, <style>,
 * comentarii și atribute) și raportează orice caracter pentru care fonturile
 * web servite NU au glifă, deci browserul îl desenează cu fontul de rezervă
 * (Georgia / system-ui).
 *
 * „Servit” = codepoint-urile din src/assets/fonts/coverage.json: cmap-ul
 * fiecărui fișier ∩ unicode-range-ul lui din fonts.css (generat de
 * scripts/build-fonts.py). latin-ext e redus la Ă ă Ș ș Ț ț + Ş ş Ţ ţ, deci
 * orice alt caracter latin-ext (ł, ő, č…) apare aici.
 *
 * Semnătura (font separat, doar „Roxana”) nu e verificată. Paginile interne din
 * dist/dev/ (generate doar în afara producției) sunt excluse.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const COVERAGE = 'src/assets/fonts/coverage.json';

if (!existsSync(COVERAGE) || !existsSync(DIST)) {
  console.warn(`check-font-coverage: lipsește ${!existsSync(COVERAGE) ? COVERAGE : DIST + '/'} — sar peste verificare.`);
  process.exit(0);
}

const families = JSON.parse(readFileSync(COVERAGE, 'utf8')).families;
const sets = Object.fromEntries(Object.entries(families).map(([k, v]) => [k, new Set(v)]));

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

const found = new Map(); // cp → { missingIn, pages: Map(page → {file, n, ctx}) }
const files = walk(DIST);
for (const file of files) {
  const text = visibleText(readFileSync(file, 'utf8'));
  let i = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    i += ch.length;
    if (cp <= 0x20 || cp === 0x7F || (cp >= 0x80 && cp <= 0x9F)) continue; // spații și control
    const missingIn = Object.keys(sets).filter((k) => !sets[k].has(cp));
    if (missingIn.length === 0) continue;
    if (!found.has(cp)) found.set(cp, { missingIn, pages: new Map() });
    const pages = found.get(cp).pages; const pg = pageOf(file);
    if (!pages.has(pg)) {
      const ctx = text.slice(Math.max(0, i - 40), i + 30).replace(/\s+/g, ' ').trim();
      pages.set(pg, { file: relative(process.cwd(), file).replace(/\\/g, '/'), n: 0, ctx });
    }
    pages.get(pg).n++;
  }
}

console.log(`check-font-coverage: ${files.length} pagini HTML · ${Object.entries(sets).map(([k, v]) => `${k} ${v.size}`).join(' · ')} codepoint-uri servite`);
if (found.size === 0) {
  console.log('check-font-coverage: toate caracterele au glifă în fonturile web.');
  process.exit(0);
}
console.warn(`\n⚠ check-font-coverage: ${found.size} caracter(e) fără glifă în fonturile web — se desenează cu fontul de rezervă (AVERTISMENT, build-ul nu pică)\n`);
for (const [cp, { missingIn, pages }] of [...found].sort((a, b) => a[0] - b[0])) {
  const u = 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');
  console.warn(`  „${String.fromCodePoint(cp)}” ${u} — lipsește din: ${missingIn.join(', ')} · ${pages.size} pagin${pages.size === 1 ? 'ă' : 'i'}`);
  for (const [pg, { file, n, ctx }] of pages) console.warn(`      ${pg}  (${file}, ×${n})  …${ctx}…`);
}
console.warn('');
process.exit(0);
