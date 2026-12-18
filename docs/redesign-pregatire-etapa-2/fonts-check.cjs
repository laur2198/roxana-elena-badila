/**
 * Randarea fonturilor noi (docs/redesign-port-pregatire-etapa-2.md, punctul 3).
 *
 *   node docs/redesign-pregatire-etapa-2/fonts-check.cjs [dist]
 *
 *  1. /dev/site/, secțiunea „Fonturile”: ce font a randat EFECTIV fiecare mostră
 *     (CDP CSS.getPlatformFontsForNode) + captură la densitate 2.
 *  2. O pagină de test locală, în afara site-ului, cu fișierele woff2 generate:
 *     Ș ș Ț ț (U+0218–U+021B, virgulă) lângă Ş ş (U+015E/F, sedilă), mărit, pentru
 *     Instrument Sans și Fraunces; Caveat (sursa @fontsource, latin-ext) pentru comparație.
 *     Sedilele NU pot apărea în dist/ (garda le respinge), de aceea testul e separat.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const sharp = require(path.join(process.cwd(), 'node_modules', 'sharp'));

const DIST = path.resolve(process.argv[2] || 'dist');
const ROOT = process.cwd();
const OUT = __dirname;
const BASE = '/roxana-elena-badila';
const FONTS = {
  '/f/instrument-latin.woff2': 'src/assets/fonts/site/instrument-sans-latin-normal.woff2',
  '/f/instrument-ext.woff2': 'src/assets/fonts/site/instrument-sans-latin-ext-normal.woff2',
  '/f/fraunces-latin.woff2': 'src/assets/fonts/site/fraunces-soft60-latin-normal.woff2',
  '/f/fraunces-ext.woff2': 'src/assets/fonts/site/fraunces-soft60-latin-ext-normal.woff2',
  '/f/fraunces-old-latin.woff2': 'src/assets/fonts/fraunces-latin-normal.woff2',
  '/f/fraunces-old-ext.woff2': 'src/assets/fonts/fraunces-latin-ext-normal.woff2',
  '/f/caveat-ext.woff2': 'node_modules/@fontsource/caveat/files/caveat-latin-ext-600-normal.woff2',
  '/f/caveat-latin.woff2': 'node_modules/@fontsource/caveat/files/caveat-latin-600-normal.woff2',
};
const E = 'U+0102-0103, U+015E-015F, U+0162-0163, U+0218-021B';
const TEST = `<!doctype html><html lang="ro"><meta charset="utf-8"><style>
@font-face{font-family:IS;src:url(/f/instrument-ext.woff2);unicode-range:${E}}
@font-face{font-family:IS;src:url(/f/instrument-latin.woff2);unicode-range:U+0000-00FF}
@font-face{font-family:FR;src:url(/f/fraunces-ext.woff2);unicode-range:${E}}
@font-face{font-family:FR;src:url(/f/fraunces-latin.woff2);unicode-range:U+0000-00FF}
@font-face{font-family:FO;src:url(/f/fraunces-old-ext.woff2);unicode-range:${E}}
@font-face{font-family:FO;src:url(/f/fraunces-old-latin.woff2);unicode-range:U+0000-00FF}
@font-face{font-family:CV;src:url(/f/caveat-ext.woff2);unicode-range:${E}}
@font-face{font-family:CV;src:url(/f/caveat-latin.woff2);unicode-range:U+0000-00FF}
body{margin:24px;background:#FAF7F2;color:#2F4A3A;font:16px system-ui}
.row{display:flex;align-items:baseline;gap:28px;margin:6px 0}
.s{font-size:88px;line-height:1.15}.lab{width:250px;font-size:15px}
.c{color:#C81E78}
</style><body>
<p>Stânga: U+0218–U+021B (virgulă dedesubt) · <span class="c">dreapta, fucsia: U+015E/U+015F (sedilă), doar pentru comparație</span></p>
<div class="row"><span class="lab">Instrument Sans (fișierele generate)</span><span class="s" style="font-family:IS" id="is">Ș ș Ț ț <span class="c">Ş ş</span></span></div>
<div class="row"><span class="lab">Fraunces SOFT 60 (sistemul nou)</span><span class="s" style="font-family:FR" id="fr">Ș ș Ț ț <span class="c">Ş ş</span></span></div>
<div class="row"><span class="lab">Fraunces SOFT 60 · titlu</span><span class="s" style="font-family:FR;font-size:56px" id="frt">Ședința, în Brașov</span></div>
<div class="row"><span class="lab">Fraunces fără SOFT (paginile vechi) · titlu</span><span class="s" style="font-family:FO;font-size:56px" id="fot">Ședința, în Brașov</span></div>
<div class="row"><span class="lab">Caveat 600 (sursa, latin-ext)</span><span class="s" style="font-family:CV;font-weight:600" id="cv">Ș ș Ț ț <span class="c">Ş ş</span></span></div>
</body></html>`;

const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/test/') { res.setHeader('content-type', 'text/html; charset=utf-8'); return res.end(TEST); }
  if (FONTS[u]) { res.setHeader('content-type', 'font/woff2'); return fs.createReadStream(path.join(ROOT, FONTS[u])).pipe(res); }
  if (!u.startsWith(BASE)) { res.statusCode = 404; return res.end(); }
  let p = u.slice(BASE.length) || '/';
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(DIST, p);
  if (!fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
  res.setHeader('content-type', { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.woff2': 'font/woff2' }[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(res);
});

async function platformFonts(page, selector) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector });
  const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
  await cdp.detach();
  return fonts.map((f) => `${f.familyName}${f.isCustomFont ? ' (web)' : ' (sistem)'} ×${f.glyphCount}`);
}

(async () => {
  await new Promise((r) => server.listen(0, r));
  const port = server.address().port;
  const b = await chromium.launch();
  const R = {};

  const page = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(`http://localhost:${port}${BASE}/dev/site/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  R.devSite = {};
  for (const k of ['body', 'display', 'hand']) R.devSite[k] = await platformFonts(page, `[data-font-sample="${k}"]`);
  R.devSite.h1 = await platformFonts(page, 'h1');
  R.devSite.lead = await platformFonts(page, 'p.lead');
  R.devSite.loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.style} ${f.weight}`));
  const sec = page.locator('#fonturi').locator('xpath=..');
  await sec.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200); // reveal-ul nu e pe această secțiune, dar header-ul își schimbă starea
  await sec.screenshot({ path: path.join(OUT, 'fonturi-dev-site.png') });

  const t = await b.newPage({ viewport: { width: 1100, height: 700 }, deviceScaleFactor: 2 });
  await t.goto(`http://localhost:${port}/test/`, { waitUntil: 'networkidle' });
  await t.evaluate(() => document.fonts.ready);
  R.test = {};
  for (const id of ['is', 'fr', 'frt', 'fot', 'cv']) R.test[id] = await platformFonts(t, `#${id}`);
  await t.screenshot({ path: path.join(OUT, 'virgula-vs-sedila.png'), fullPage: true });

  await b.close();
  server.close();
  for (const n of ['fonturi-dev-site', 'virgula-vs-sedila']) {
    await sharp(path.join(OUT, `${n}.png`)).webp({ quality: 80 }).toFile(path.join(OUT, `${n}.webp`));
    fs.unlinkSync(path.join(OUT, `${n}.png`));
  }
  fs.writeFileSync(path.join(OUT, 'fonts-check.json'), JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
})();
