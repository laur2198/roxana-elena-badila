/**
 * Diff vizual al benzii de header: /dev/site/ (sistemul nou) vs. capturile redesign-ului v2.
 *
 *   node docs/redesign-etapa-1/header-diff.cjs <dist> <dir-capturi-v2>
 *
 * Capturile v2 (redesign-rox/tests/ui/__screenshots__/-root--ro--{375,1440,1920}.png) sunt doar
 * primul ecran (W×900), la densitate 1. Se compară banda de sus, 76 px (h-[4.75rem]), din pagina de
 * pornire v2 cu /dev/site/ la aceeași lățime, derulată sus. Imaginile v2 sunt citite, nu rulate.
 *
 * Ieșire: header-diff.json + header-diff-<w>.webp (sus: v2 · mijloc: acum · jos: diferența).
 * Verdictul e pe GEOMETRIE (±2 px), nu pe pixeli: fontul de corp e diferit până la decizia de
 * font (D12) și nav-ul v2 are „Tarife” (ascuns la noi, D16).
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const sharp = require(path.join(process.cwd(), 'node_modules', 'sharp'));

const DIST = path.resolve(process.argv[2] || 'dist');
const V2 = path.resolve(process.argv[3]);
const OUT = __dirname;
const BASE = '/roxana-elena-badila';
const BAND = 76;

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (!p.startsWith(BASE)) { res.statusCode = 404; return res.end(); }
  p = p.slice(BASE.length) || '/';
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(DIST, p);
  if (!fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
  const ext = path.extname(f);
  res.setHeader('content-type', { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' }[ext] || 'application/octet-stream');
  fs.createReadStream(f).pipe(res);
});

const BG = [250, 247, 242]; // cream
const near = (r, g, b, c, tol) => Math.abs(r - c[0]) <= tol && Math.abs(g - c[1]) <= tol && Math.abs(b - c[2]) <= tol;

/** Geometria benzii: segmente de coloane cu „cerneală” (≠ fundal), cutia fucsia (CTA), cutia roz (monograma). */
function analyse({ data, info }) {
  const { width: w, height: h, channels: ch } = info;
  const ink = new Array(w).fill(0);
  const box = () => ({ x0: Infinity, y0: Infinity, x1: -1, y1: -1 });
  const fuchsia = box();
  const blush = box();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * ch;
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      if (!near(r, g, b, BG, 12)) ink[x]++;
      // CTA: fucsia în jumătatea dreaptă (punctul fucsia din monogramă e în stânga);
      // monograma: roz pal în treimea stângă.
      for (const [bx, c, tol, ok] of [[fuchsia, [200, 30, 120], 40, x > w / 2], [blush, [246, 220, 231], 6, x < w / 3]]) {
        if (ok && near(r, g, b, c, tol)) { bx.x0 = Math.min(bx.x0, x); bx.y0 = Math.min(bx.y0, y); bx.x1 = Math.max(bx.x1, x); bx.y1 = Math.max(bx.y1, y); }
      }
    }
  }
  const segs = [];
  let start = -1;
  let gap = 0;
  for (let x = 0; x <= w; x++) {
    const on = x < w && ink[x] > 0;
    if (on) { if (start < 0) start = x; gap = 0; } else if (start >= 0 && ++gap >= 14) { segs.push([start, x - gap]); start = -1; gap = 0; }
  }
  if (start >= 0) segs.push([start, w - 1]);
  const fin = (bx) => (bx.x1 < 0 ? null : { x: bx.x0, y: bx.y0, w: bx.x1 - bx.x0 + 1, h: bx.y1 - bx.y0 + 1 });
  return { segments: segs, cta: fin(fuchsia), monogram: fin(blush) };
}

(async () => {
  await new Promise((r) => server.listen(0, r));
  const port = server.address().port;
  const b = await chromium.launch();
  const R = {};
  for (const W of [375, 1440, 1920]) {
    const page = await b.newPage({ viewport: { width: W, height: 900 } });
    await page.goto(`http://localhost:${port}${BASE}/dev/site/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const nowPng = await page.screenshot({ clip: { x: 0, y: 0, width: W, height: BAND } });
    const dom = await page.evaluate(() => {
      const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return b.width ? { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } : null; };
      return { header: r('[data-site-header]'), logo: r('[data-site-header] nav > a'), cta: r('[data-site-header] nav .btn-primary'), menuButton: r('[data-site-menu-btn]') };
    });
    await page.close();
    const v2Png = await sharp(path.join(V2, `-root--ro--${W}.png`)).extract({ left: 0, top: 0, width: W, height: BAND }).png().toBuffer();
    const a = await sharp(v2Png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const n = await sharp(nowPng).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let diff = 0;
    const heat = Buffer.alloc(W * BAND * 3, 255);
    for (let i = 0, p = 0; i < a.data.length; i += 3, p += 3) {
      const d = Math.max(Math.abs(a.data[i] - n.data[i]), Math.abs(a.data[i + 1] - n.data[i + 1]), Math.abs(a.data[i + 2] - n.data[i + 2]));
      if (d > 32) { diff++; heat[p] = 200; heat[p + 1] = 30; heat[p + 2] = 120; }
    }
    const geoV2 = analyse(a);
    const geoNow = analyse(n);
    const delta = (k) => (geoV2[k] && geoNow[k] ? { dx: geoNow[k].x - geoV2[k].x, dy: geoNow[k].y - geoV2[k].y, dw: geoNow[k].w - geoV2[k].w, dh: geoNow[k].h - geoV2[k].h } : null);
    R[W] = {
      pixelsDifferent: `${((100 * diff) / (W * BAND)).toFixed(2)}%`,
      dom,
      v2: geoV2,
      now: geoNow,
      monogramDelta: delta('monogram'),
      ctaDelta: delta('cta'),
    };
    const heatPng = await sharp(heat, { raw: { width: W, height: BAND, channels: 3 } }).png().toBuffer();
    await sharp({ create: { width: W, height: BAND * 3 + 8, channels: 3, background: { r: 120, g: 120, b: 120 } } })
      .composite([{ input: v2Png, top: 0, left: 0 }, { input: nowPng, top: BAND + 4, left: 0 }, { input: heatPng, top: BAND * 2 + 8, left: 0 }])
      .webp({ quality: 80 })
      .toFile(path.join(OUT, `header-diff-${W}.webp`));
  }
  await b.close();
  server.close();
  fs.writeFileSync(path.join(OUT, 'header-diff.json'), JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
})();
