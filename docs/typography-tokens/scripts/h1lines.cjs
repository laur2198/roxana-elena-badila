const { chromium } = require('playwright'); const sharp = require(process.cwd() + '/node_modules/sharp');
const [port, prefix, out] = [process.argv[2], process.argv[3], process.argv[4]];
const ARTS = ['ce-este-terapia-cognitiv-comportamentala', 'diferenta-psiholog-psihoterapeut-psihiatru', 'atac-de-panica-ce-sa-faci'];
(async () => { const b = await chromium.launch(); const res = [];
  for (const w of [390, 1440]) for (const a of ARTS) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 }); const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/roxana-elena-badila/blog/${a}/`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => document.querySelectorAll('.reveal').forEach(e => e.classList.add('in'))); await p.waitForTimeout(800);
    const r = await p.evaluate(() => { const h = document.querySelector('.article-head h1'); const c = getComputedStyle(h); const rect = h.getBoundingClientRect();
      // rânduri = număr de linii distincte din client rects ale textului
      const rg = document.createRange(); rg.selectNodeContents(h); const tops = new Set([...rg.getClientRects()].map(x => Math.round(x.top)));
      const p = document.querySelector('.prose p'); return { fs: c.fontSize, lh: c.lineHeight, width: +rect.width.toFixed(1), left: +rect.left.toFixed(1), lines: tops.size, linesByHeight: +(rect.height / parseFloat(c.lineHeight)).toFixed(2), proseLeft: +p.getBoundingClientRect().left.toFixed(1), proseWidth: p.clientWidth, maxW: c.maxWidth }; });
    res.push({ w, a, ...r });
    if (out && a === ARTS[0]) { const box = await p.locator('.article-head').boundingBox(); const buf = await p.screenshot({ clip: { x: 0, y: 0, width: w, height: Math.ceil(box.y + box.height + 200) } });
      await sharp(buf).webp({ quality: 85 }).toFile(`${out}/${prefix}-articol-h1-${w}.webp`); }
    await ctx.close(); }
  console.table(res); await b.close(); })();
