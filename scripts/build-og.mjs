/**
 * Generează imaginea OG implicită: public/images/og-default.png (1200×630).
 *
 *   npm run og
 *
 * Rulează MANUAL, nu la build: are nevoie de un browser (Playwright + Chromium),
 * pe care imaginea de build Cloudflare nu îl are. PNG-ul se versionează în repo.
 * Alături scrie og-default.json (textul, dimensiunile, hash-ul PNG-ului), pe care
 * scripts/check-og.mjs îl compară la fiecare build cu config-ul. Dacă se schimbă
 * `identity.cardName` sau `identity.credentialShort` (ex. Roxana alege altă
 * formulare a titulaturii), build-ul pică până rulezi din nou `npm run og`.
 *
 * Ce conține (sistemul nou, D25): monograma (public/favicon.svg, aceeași cu Logo.tsx), numele
 * (`cardName`, Fraunces SOFT 60) și titulatura scurtă (`credentialShort`, Instrument Sans), pe
 * fundalul și cu culorile site-ului (paleta din tailwind.config.cjs), cu fonturile self-hosted ale
 * site-ului (src/styles/site/fonts.css). Fără fotografie (CLAUDE.md, regula 7).
 *
 * Fiecare caracter din text trebuie să aibă glifă în subseturile servite
 * (src/assets/fonts/site/coverage.json); altfel scriptul se oprește, ca să nu apară
 * o literă desenată cu fontul de rezervă.
 *
 * Playwright: preinstalat în mediul de dezvoltare Claude. Local, o singură dată:
 *   npm i -g playwright && npx playwright install chromium
 */
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execSync } from 'node:child_process';
import { siteConfig } from '../src/site.config.ts';

export const OG_PNG = 'public/images/og-default.png';
export const OG_META = 'public/images/og-default.json';
export const OG_W = 1200;
export const OG_H = 630;

const ROOT = resolve('.');
const { cardName, credentialShort } = siteConfig.identity;

// ── Culorile site-ului, din paleta Tailwind (fără duplicare) ────────────────
const { theme } = createRequire(import.meta.url)('../tailwind.config.cjs');
const P = theme.colors;
const C = { bg: P.cream.DEFAULT, text: P.forest.DEFAULT, accent: P.fuchsia.DEFAULT, sage: P.sage.DEFAULT, sageLight: P.sage.light, inkSoft: P.forest.soft };
const MONOGRAM = pathToFileURL(join(ROOT, 'public/favicon.svg')).href;

// ── Acoperirea fonturilor ───────────────────────────────────────────────────
const cov = JSON.parse(readFileSync('src/assets/fonts/site/coverage.json', 'utf8')).families;
const missing = (text, family) => [...new Set(text)].filter((ch) => ch.trim() && !cov[family].includes(ch.codePointAt(0)));
const lipsa = [...missing(cardName, 'Fraunces normal').map((c) => `„${c}” (Fraunces)`), ...missing(credentialShort, 'Instrument Sans normal').map((c) => `„${c}” (Instrument Sans)`)];
if (lipsa.length) {
  console.error(`✗ build-og: fără glifă în fonturile servite: ${lipsa.join(', ')}`);
  process.exit(1);
}

// ── HTML-ul cardului, cu @font-face-urile site-ului (căi absolute) ──────────
const fontFaces = readFileSync('src/styles/site/fonts.css', 'utf8').replace(
  /url\('\.\.\/\.\.\/assets\/fonts\/site\/([^']+)'\)/g,
  (_, f) => `url('${pathToFileURL(join(ROOT, 'src/assets/fonts/site', f)).href}')`,
);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = `<!doctype html><html lang="ro"><head><meta charset="utf-8"><style>
${fontFaces}
* { margin: 0; box-sizing: border-box; }
html, body { width: ${OG_W}px; height: ${OG_H}px; }
body { background: ${C.bg}; position: relative; overflow: hidden; }
.arc { position: absolute; right: -40px; top: -120px; width: 520px; height: 760px; border-radius: 999px 999px 0 0; background: ${C.sageLight}; }
.arc2 { position: absolute; right: -10px; top: -80px; width: 520px; height: 760px; border-radius: 999px 999px 0 0; border: 2px solid ${C.sage}; opacity: .7; }
.mono { position: absolute; right: 120px; top: 150px; width: 220px; height: 220px; border-radius: 48px; box-shadow: 0 18px 40px rgba(47,74,58,.18); }
.card { position: absolute; left: 96px; right: 460px; bottom: 112px; }
.nume { font-family: 'Fraunces'; font-weight: 400; font-optical-sizing: auto;
        font-size: 96px; line-height: 1.04; letter-spacing: -.022em; color: ${C.text}; }
.linie { width: 72px; height: 4px; background: ${C.accent}; margin: 34px 0 30px; border-radius: 2px; }
.titlu { font-family: 'Instrument Sans'; font-weight: 500; font-size: 34px; line-height: 1.3; color: ${C.inkSoft}; max-width: 640px; text-wrap: balance; }
</style></head><body>
<div class="arc"></div><div class="arc2"></div><img class="mono" src="${MONOGRAM}" alt="">
<div class="card"><div class="nume">${esc(cardName)}</div><div class="linie"></div><div class="titlu">${esc(credentialShort)}</div></div>
</body></html>`;

// ── Randare ─────────────────────────────────────────────────────────────────
function loadPlaywright() {
  try {
    return createRequire(import.meta.url)('playwright');
  } catch {
    const g = execSync('npm root -g').toString().trim();
    return createRequire(join(g, 'noop.js'))('playwright');
  }
}
const { chromium } = loadPlaywright();
const dir = mkdtempSync(join(tmpdir(), 'og-'));
const file = join(dir, 'og.html');
writeFileSync(file, html);

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: OG_W, height: OG_H }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(file).href, { waitUntil: 'load' });
  await page.evaluate(() => document.querySelector('.mono').decode());
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].map((f) => `${f.family} ${f.style} ${f.status}`);
  });
  // Fiecare față folosită trebuie să fie efectiv încărcată (nu fallback).
  for (const need of ['Fraunces normal loaded', 'Instrument Sans normal loaded']) {
    if (!fonts.some((f) => f.replace(/"/g, '') === need)) {
      throw new Error(`fontul nu s-a încărcat: ${need} (găsite: ${fonts.join(' | ')})`);
    }
  }
  // Textul nu trebuie să iasă din card (titulatură prea lungă pe un singur rând etc.).
  const overflow = await page.evaluate(() => {
    const r = document.querySelector('.card').getBoundingClientRect();
    const m = document.querySelector('.mono').getBoundingClientRect();
    return r.top < 40 || r.right > m.left - 24 || !document.querySelector('.mono').complete;
  });
  if (overflow) throw new Error('textul nu încape în card; scurtează titulatura sau ajustează mărimile');
  await page.screenshot({ path: OG_PNG, type: 'png', clip: { x: 0, y: 0, width: OG_W, height: OG_H } });
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}

const png = readFileSync(OG_PNG);
const meta = {
  _: 'Generat de scripts/build-og.mjs (npm run og). Verificat de scripts/check-og.mjs. Nu edita manual.',
  width: OG_W,
  height: OG_H,
  cardName,
  credentialShort,
  sha256: createHash('sha256').update(png).digest('hex'),
};
writeFileSync(OG_META, `${JSON.stringify(meta, null, 2)}\n`);
console.log(`✓ build-og: ${OG_PNG} ${OG_W}×${OG_H}, ${(statSync(OG_PNG).size / 1024).toFixed(1)} KB · „${cardName}” / „${credentialShort}”`);
