/**
 * Completează dist/_headers (copiat de Astro din public/_headers) cu:
 *
 *   1. Content-Security-Policy pe /*, construit din ce încarcă site-ul de fapt:
 *      fiecare <script> și <style> inline din dist/ primește un hash sha256.
 *      Fără 'unsafe-inline'. Hash-urile se recalculează la fiecare build.
 *   2. X-Robots-Tag: noindex pe /* cât timp isLive === false (a doua barieră după
 *      <meta name="robots">, singura care acoperă și XML, imagini, txt).
 *   3. `! Content-Security-Policy` pe /dev/* dacă paginile /dev/ există (doar în
 *      afara producției; /dev/tokens folosește atribute style= pentru mostre).
 *   4. Prefixul basePath pe regulile de cale, dacă SITE_URL are o cale.
 *
 * Build-ul PICĂ dacă o pagină din afara /dev/ are:
 *   - atribut style="…"   (style-src fără 'unsafe-inline' l-ar bloca în tăcere)
 *   - handler on…="…"     (script-src fără 'unsafe-hashes' l-ar bloca)
 *   - URL javascript:
 *   - o linie de header peste limita Cloudflare de 2000 de caractere.
 *
 * Dacă adaugi o resursă externă (iframe Google pentru programări, formular
 * Web3Forms, analytics), CSP-ul de mai jos trebuie extins explicit: vezi
 * docs/cloudflare-pages.md → „Când se schimbă CSP-ul”.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { resolveSiteUrl } from './site-url.mjs';
import { siteConfig, isLive } from '../src/site.config.ts';

const DIST = 'dist';
const HEADERS = join(DIST, '_headers');
const MAX_LINE = 2000;

/** Tipuri de <script> pe care browserul le execută (deci intră sub script-src). */
const EXECUTABLE = new Set(['', 'text/javascript', 'application/javascript', 'module']);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}

const sha = (text) => `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;

const SITE = resolveSiteUrl(process.env, siteConfig.urls);
const pages = walk(DIST);
const scriptHashes = new Set();
const styleHashes = new Set();
const problems = [];

for (const file of pages) {
  const rel = relative(DIST, file).split(sep).join('/');
  const isDev = rel.startsWith('dev/');
  const html = readFileSync(file, 'utf8');

  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1];
    if (/\ssrc\s*=/i.test(attrs)) continue; // extern, acoperit de 'self'
    const type = ((attrs.match(/\stype\s*=\s*["']?([^"'\s>]+)/i) || [])[1] || '').toLowerCase();
    if (!EXECUTABLE.has(type)) continue; // application/ld+json etc. nu se execută
    if (!isDev) scriptHashes.add(sha(m[2]));
  }
  for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    if (!isDev) styleHashes.add(sha(m[1]));
  }

  if (isDev) continue;
  // Doar în interiorul tag-urilor, ca să nu prindem text din conținut.
  for (const m of html.matchAll(/<[a-z][^>]*?\sstyle\s*=\s*["'][^>]*>/gi)) {
    problems.push(`${rel}: atribut style= (blocat de CSP) → ${m[0].slice(0, 120)}`);
  }
  for (const m of html.matchAll(/<[a-z][^>]*?\son[a-z]+\s*=\s*["'][^>]*>/gi)) {
    problems.push(`${rel}: handler inline on…= (blocat de CSP) → ${m[0].slice(0, 120)}`);
  }
  for (const m of html.matchAll(/\b(?:href|src|action)\s*=\s*["']\s*javascript:/gi)) {
    problems.push(`${rel}: URL javascript: (blocat de CSP) → ${m[0]}`);
  }
}

const csp = [
  "default-src 'none'",
  ["script-src 'self'", ...[...scriptHashes].sort()].join(' '),
  ["style-src 'self'", ...[...styleHashes].sort()].join(' '),
  "img-src 'self'",
  // Vite inlinează ca data: subseturile de font sub 4 KB (latin-ext).
  "font-src 'self' data:",
  "connect-src 'none'",
  "form-action 'self'",
  "base-uri 'none'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

if (!existsSync(HEADERS)) {
  problems.push(`${HEADERS} lipsește: public/_headers nu a fost copiat în build.`);
}

if (problems.length) {
  console.error(`\n✗ build-headers: ${problems.length} problemă(e) incompatibile cu CSP-ul strict:\n`);
  for (const p of problems) console.error(`  ${p}`);
  console.error('\nMută stilurile în CSS și comportamentul în <script> (hash-uit automat).\n');
  process.exit(1);
}

// ── Asamblare ────────────────────────────────────────────────────────────────
const base = SITE.basePath; // '' pe Cloudflare cu domeniu propriu
let text = readFileSync(HEADERS, 'utf8');
// Prefix basePath pe regulile de cale (liniile neindentate care încep cu /).
if (base) text = text.replace(/^\/(?=\S)/gm, `${base}/`);

const globalLines = [`  Content-Security-Policy: ${csp}`];
if (!isLive) globalLines.push('  X-Robots-Tag: noindex');

// Inserat în blocul `/*` existent (prima regulă), ca să rămână înaintea detașărilor.
const globalRule = new RegExp(`^${base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/\\*\\s*$`, 'm');
const g = text.match(globalRule);
if (!g) {
  console.error(`\n✗ build-headers: regula globală "${base}/*" lipsește din public/_headers.\n`);
  process.exit(1);
}
const at = g.index + g[0].length;
text = `${text.slice(0, at)}\n${globalLines.join('\n')}${text.slice(at)}`;

const hasDev = pages.some((f) => relative(DIST, f).split(sep).join('/').startsWith('dev/'));
if (hasDev) {
  text += `\n# /dev/ există doar în afara producției; mostrele folosesc style=.\n${base}/dev/*\n  ! Content-Security-Policy\n`;
}

text = `# GENERAT de scripts/build-headers.mjs din public/_headers. Nu edita în dist/.\n${text}`;

const long = text.split('\n').filter((l) => l.length > MAX_LINE);
if (long.length) {
  console.error(`\n✗ build-headers: ${long.length} linie(i) peste ${MAX_LINE} caractere (limita Cloudflare).\n`);
  process.exit(1);
}
const rules = text.split('\n').filter((l) => /^(\/|https:\/\/)/.test(l)).length;
if (rules > 100) {
  console.error(`\n✗ build-headers: ${rules} reguli (limita Cloudflare: 100).\n`);
  process.exit(1);
}

writeFileSync(HEADERS, text);
console.log(
  `✓ build-headers: CSP cu ${scriptHashes.size} hash(uri) de script, ${styleHashes.size} de stil, ` +
    `din ${pages.length} pagini · ${rules} reguli · linia CSP ${globalLines[0].length} caractere` +
    `${isLive ? '' : ' · X-Robots-Tag: noindex global (isLive=false)'}${hasDev ? ' · CSP detașat pe /dev/*' : ''}` +
    ` · site ${SITE.root} (${SITE.source})`,
);
