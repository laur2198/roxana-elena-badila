/**
 * V5: primul ecran al paginilor mutate față de capturile redesign-ului v2.
 *
 *   node docs/redesign-etapa-2/fold-diff.cjs <dist> <dir-capturi-v2> <pagina> [<pagina>…]
 *
 * Capturile v2 (tests/ui/__screenshots__/<nume>--ro--<W>.png) sunt doar primul ecran (W×900).
 * Pentru fiecare pagină și lățime (375, 1440): compoziție alăturată (stânga v2, dreapta acum),
 * procentul de pixeli diferiți pe tot ecranul și geometria benzii de header (76 px).
 * Fără prag pe pixeli: textul e intenționat cel din Astro, nu draftul v2 (D21).
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const sharp = require(path.join(process.cwd(), 'node_modules', 'sharp'));

const DIST = path.resolve(process.argv[2]);
const V2 = path.resolve(process.argv[3]);
const PAGES = process.argv.slice(4);
const OUT = path.join(__dirname, 'capturi');
const BASE = '/roxana-elena-badila';
const BAND = 76;
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.avif': 'image/avif', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.JPG': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (!p.startsWith(BASE)) { res.statusCode = 404; return res.end(); }
  p = p.slice(BASE.length) || '/';
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(DIST, p);
  if (!fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
  res.setHeader('content-type', TYPES[path.extname(f)] || 'application/octet-stream');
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


const v2name = (p) => (p === '/' ? '-root' : p.replace(/^\/|\/$/g, '').replace(/\//g, '-'));

(async () => {
  await new Promise((r) => server.listen(0, r));
  const port = server.address().port;
  const b = await chromium.launch();
  const R = {};
  for (const p of PAGES) {
    R[p] = {};
    for (const W of [375, 1440]) {
      const shotV2 = path.join(V2, `${v2name(p)}--ro--${W}.png`);
      if (!fs.existsSync(shotV2)) { R[p][W] = 'fără captură v2'; continue; }
      const page = await b.newPage({ viewport: { width: W, height: 900 } });
      await page.goto(`http://localhost:${port}${BASE}${p}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      const now = await page.screenshot();
      await page.close();
      const v2 = await sharp(shotV2).extract({ left: 0, top: 0, width: W, height: 900 }).png().toBuffer();
      const a = await sharp(v2).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const n = await sharp(now).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      let diff = 0;
      for (let i = 0; i < a.data.length; i += 3) if (Math.max(Math.abs(a.data[i] - n.data[i]), Math.abs(a.data[i + 1] - n.data[i + 1]), Math.abs(a.data[i + 2] - n.data[i + 2])) > 32) diff++;
      const band = async (buf) => analyse(await sharp(buf).extract({ left: 0, top: 0, width: W, height: BAND }).removeAlpha().raw().toBuffer({ resolveWithObject: true }));
      const gA = await band(v2), gN = await band(now);
      R[p][W] = { pixelsDifferent: `${((100 * diff) / (W * 900)).toFixed(1)}%`, headerSegmentsV2: gA.segments, headerSegmentsNow: gN.segments, ctaV2: gA.cta, ctaNow: gN.cta, monogramV2: gA.monogram, monogramNow: gN.monogram };
      await sharp({ create: { width: W * 2 + 8, height: 900, channels: 3, background: { r: 120, g: 120, b: 120 } } })
        .composite([{ input: v2, left: 0, top: 0 }, { input: now, left: W + 8, top: 0 }])
        .webp({ quality: 70 })
        .toFile(path.join(OUT, `v2-vs-acum-${v2name(p)}-${W}.webp`));
    }
  }
  await b.close();
  server.close();
  fs.writeFileSync(path.join(__dirname, 'fold-diff.json'), JSON.stringify(R, null, 1));
  for (const [p, r] of Object.entries(R)) for (const [w, x] of Object.entries(r)) {
    if (typeof x === 'string') { console.log(`${p} @${w}: ${x}`); continue; }
    const dm = x.monogramV2 && x.monogramNow ? `monogramă Δx ${x.monogramNow.x - x.monogramV2.x} Δy ${x.monogramNow.y - x.monogramV2.y}` : 'monogramă n/a';
    const dc = x.ctaV2 && x.ctaNow ? `CTA Δx ${x.ctaNow.x - x.ctaV2.x} Δw ${x.ctaNow.w - x.ctaV2.w}` : 'CTA n/a';
    console.log(`${p} @${w}: pixeli diferiți ${x.pixelsDifferent} · ${dm} · ${dc}`);
  }
})();
