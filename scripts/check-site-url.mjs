/**
 * Verifică după build că TOATE URL-urile absolute către site indică adresa
 * build-ului curent (scripts/site-url.mjs), nu altă adresă a aceluiași site.
 *
 * Previne: build pentru psihologroxanabadila.ro cu un canonical, og:url, <loc> din sitemap,
 * Sitemap: din robots.txt sau @id din JSON-LD rămas pe laur2198.github.io (sau
 * invers), ori pe un preview *.pages.dev.
 *
 * Host-uri considerate „ale site-ului”: host-ul implicit din site.config.ts,
 * host-ul build-ului curent, orice *.pages.dev și orice host care conține
 * „roxana…badila” (prinde un domeniu greșit, ex. fără prefixul „psiholog”).
 *
 * Bară finală (`trailingSlash: 'always'`): Cloudflare Pages răspunde 308 la /despre
 * → /despre/. Orice URL intern (href relativ care începe cu /) sau absolut al site-ului
 * (canonical, og:url, JSON-LD, sitemap, llms) TREBUIE să se termine cu „/”, cu excepția
 * fișierelor (ultimul segment are extensie: .css, .svg, .xml…). Fragmentul (#…) și
 * query-ul nu contează; `#…`, `mailto:` și `tel:` nu sunt căi, deci nu se verifică.
 *
 * Rulează cu ACELEAȘI variabile de mediu ca build-ul (SITE_URL, CF_PAGES_*).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep, extname } from 'node:path';
import { resolveSiteUrl } from './site-url.mjs';
import { siteConfig } from '../src/site.config.ts';

const DIST = 'dist';
const EXT = new Set(['.html', '.xml', '.txt', '.json']);

let SITE;
try {
  SITE = resolveSiteUrl(process.env, siteConfig.urls);
} catch (e) {
  console.error(`\n✗ check-site-url: ${e.message}`);
  process.exit(1);
}

const hosts = new Set([new URL(siteConfig.urls.origin).host, new URL(SITE.origin).host]);
// Plus orice host care seamănă cu numele site-ului (ex. un domeniu greșit, fără
// „psiholog” în față): o scăpare spre el oprește build-ul, nu trece neobservată.
const LOOKALIKE = /roxana[-.]?(?:elena[-.]?)?badila/i;
const isSiteHost = (h) => hosts.has(h) || h.endsWith('.pages.dev') || LOOKALIKE.test(h);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (EXT.has(extname(p))) out.push(p);
  }
  return out;
}

/** Calea unei pagini, fără bară finală și fără extensie de fișier? */
function missingSlash(pathname) {
  if (pathname.endsWith('/')) return false;
  const last = pathname.split('/').pop() || '';
  return !last.includes('.');
}

const files = walk(DIST);
const wrong = [];
const noSlash = [];
let checked = 0;
const missingCanonical = [];

for (const file of files) {
  const rel = relative(DIST, file).split(sep).join('/');
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(/https?:\/\/[a-z0-9.-]+(?::\d+)?[^\s"'<>)\\]*/gi)) {
    let u;
    try {
      u = new URL(m[0]);
    } catch {
      continue;
    }
    if (!isSiteHost(u.host)) continue;
    checked++;
    const full = `${u.origin}${u.pathname}`;
    if (!(full === SITE.root.slice(0, -1) || full.startsWith(SITE.root))) {
      wrong.push(`${rel}: ${m[0]}`);
    } else if (missingSlash(u.pathname)) {
      noSlash.push(`${rel}: ${m[0]}`);
    }
  }
  // href-uri interne relative (/…, nu //…), din HTML și XML.
  for (const m of text.matchAll(/\bhref\s*=\s*["'](\/(?!\/)[^"'#?]*)/gi)) {
    if (missingSlash(m[1])) noSlash.push(`${rel}: href="${m[1]}"`);
  }
  if (rel.endsWith('.html') && !rel.startsWith('404') && !/<link rel="canonical"/.test(text)) {
    missingCanonical.push(rel);
  }
}

if (wrong.length || missingCanonical.length || noSlash.length) {
  if (noSlash.length) {
    const uniq = [...new Set(noSlash)];
    console.error(`\n✗ check-site-url: ${uniq.length} URL(-uri) interne fără bară finală (Cloudflare răspunde 308):\n`);
    for (const w of uniq.slice(0, 30)) console.error(`  ${w}`);
    if (uniq.length > 30) console.error(`  … încă ${uniq.length - 30}`);
    console.error('  Construiește link-urile cu withBase() / absoluteUrl() din src/lib/url.ts.');
  }
  if (wrong.length) {
    console.error(`\n✗ check-site-url: ${wrong.length} URL(-uri) absolute în afara ${SITE.root} (${SITE.source}):\n`);
    for (const w of wrong.slice(0, 30)) console.error(`  ${w}`);
    if (wrong.length > 30) console.error(`  … încă ${wrong.length - 30}`);
  }
  if (missingCanonical.length) {
    console.error(`\n✗ check-site-url: pagini fără <link rel="canonical">:\n  ${missingCanonical.join('\n  ')}`);
  }
  console.error('\nFolosește absoluteUrl() din src/lib/url.ts, nu siteConfig.urls.origin.\n');
  process.exit(1);
}

console.log(`✓ check-site-url: ${checked} URL-uri absolute, toate sub ${SITE.root} (${SITE.source}) · toate link-urile interne cu bară finală`);
