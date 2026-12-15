// Verificări după corecția 1. Rulare: node perfverify.cjs <port> <dir-out>
// (1) fonturi transferate pe fiecare pagină de articol + homepage
// (2) CDP: pentru FIECARE element cu text, fontul real al glifelor (web vs sistem)
// (3) captură cu zoom: „Ștefan își țese țesătura” și „Ştefan” (sedilă) în Fraunces, Fraunces italic, Inter
const { chromium } = require('playwright'); const fs = require('fs');
const sharp = require(process.cwd() + '/node_modules/sharp');
const [PORT, OUT] = process.argv.slice(2);
const URL = (p) => `http://localhost:${PORT}/roxana-elena-badila${p}`;
const PAGES = ['/', '/blog/ce-este-terapia-cognitiv-comportamentala/', '/blog/atac-de-panica-ce-sa-faci/', '/blog/diferenta-psiholog-psihoterapeut-psihiatru/'];
const R = { fonts: {}, glyphs: {} };
(async () => {
  const b = await chromium.launch();
  for (const path of PAGES) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
    await cdp.send('Network.enable'); const reqs = new Map(); let bytes = 0;
    cdp.on('Network.responseReceived', (e) => { if (e.type === 'Font') reqs.set(e.requestId, e.response.url.split('/').pop()); });
    cdp.on('Network.loadingFinished', (e) => { if (reqs.has(e.requestId)) { bytes += e.encodedDataLength; reqs.set(e.requestId, reqs.get(e.requestId) + ' ' + e.encodedDataLength); } });
    await p.goto(URL(path), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')));
    // deschide toate <details>, ca textul ascuns să fie randat (și să ceară fonturile lui)
    await p.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
    R.fonts[path] = { bytes, files: [...reqs.values()] };
    // (2) CDP pe fiecare element cu text propriu, vizibil
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
    await p.evaluate(() => { let i = 0; for (const el of document.querySelectorAll('body *')) { const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); const c = getComputedStyle(el); if (own && c.display !== 'none' && c.visibility !== 'hidden' && !el.closest('.sr-only')) el.setAttribute('data-gx', String(i++)); } });
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-gx]' });
    const agg = {}; const system = [];
    for (const id of nodeIds) {
      const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId: id });
      for (const f of fonts) {
        const k = `${f.familyName}${f.isCustomFont ? ' (web)' : ' (SISTEM)'}`; agg[k] = (agg[k] || 0) + f.glyphCount;
        if (!f.isCustomFont) {
          const { outerHTML } = await cdp.send('DOM.getOuterHTML', { nodeId: id });
          system.push({ font: f.familyName, glyphs: f.glyphCount, el: outerHTML.replace(/\s+/g, ' ').slice(0, 140) });
        }
      }
    }
    R.glyphs[path] = { elements: nodeIds.length, perFont: agg, system };
    await ctx.close();
  }
  // (3) zoom
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }); const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
    await p.goto(URL('/'), { waitUntil: 'networkidle' });
    await p.evaluate(() => { const box = document.createElement('div'); box.id = 'zoom';
      box.style.cssText = 'position:fixed;top:100px;left:40px;z-index:999;background:#FAF7F2;padding:24px 32px;border:1px solid #ccc;border-radius:12px';
      const L = [['Fraunces 500', 'font-family:var(--font-head);font-weight:500', 'var(--text)'], ['Fraunces italic 500', 'font-family:var(--font-head);font-style:italic;font-weight:500', 'var(--accent)'], ['Inter 400', 'font-family:var(--font-body);font-weight:400', 'var(--text)']];
      box.innerHTML = L.map(([n, css, col], i) => `<p id="z${i}" style="${css};font-size:46px;line-height:1.25;color:${col};white-space:nowrap">Ștefan își țese țesătura · Ştefan</p>`).join('');
      document.body.appendChild(box); });
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable'); const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
    R.zoom = {};
    for (const i of [0, 1, 2]) { const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: `#z${i}` }); R.zoom[`z${i}`] = (await cdp.send('CSS.getPlatformFontsForNode', { nodeId })).fonts.map((f) => `${f.familyName}${f.isCustomFont ? ' (web)' : ' (SISTEM)'}: ${f.glyphCount}`); }
    const buf = await p.locator('#zoom').screenshot(); await sharp(buf).webp({ quality: 92 }).toFile(`${OUT}/diacritice-sedila-zoom.webp`); await ctx.close(); }
  fs.writeFileSync(`${OUT}/perfverify.json`, JSON.stringify(R, null, 1)); await b.close();
})();
