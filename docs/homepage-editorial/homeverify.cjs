// Verificări homepage editorial. Rulare: node homeverify.cjs <port> <dir-out>
const { chromium } = require('playwright'); const fs = require('fs');
const sharp = require(process.cwd() + '/node_modules/sharp');
const [PORT, OUT] = process.argv.slice(2);
const URL = `http://localhost:${PORT}/roxana-elena-badila/`;
const R = {};
const prep = async (p) => {
  await p.goto(URL, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('.reveal').forEach(e => e.classList.add('in')));
  await p.evaluate(async () => { for (const i of document.querySelectorAll('img')) { i.loading = 'eager'; if (!i.complete) await new Promise(r => { i.onload = i.onerror = r; }); await i.decode().catch(() => {}); } });
  await p.waitForTimeout(400);
};
(async () => {
  const b = await chromium.launch();
  for (const w of [390, 1440]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, deviceScaleFactor: 2 }); const p = await ctx.newPage(); await prep(p);
    // 1. outline
    R[`outline@${w}`] = await p.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => ({ lvl: +h.tagName[1], text: h.textContent.trim().replace(/\s+/g, ' ').slice(0, 70), srOnly: h.classList.contains('sr-only'), inFooter: !!h.closest('footer'), inNav: !!h.closest('nav') })));
    // 2. culori: unde apar accentul, accent-hover și sage ca text; fundalurile secțiunilor
    R[`colors@${w}`] = await p.evaluate(() => {
      const ACC = ['rgb(200, 30, 120)', 'rgb(163, 23, 95)'], SAGE = 'rgb(143, 165, 140)', BLUSH = 'rgb(246, 220, 231)';
      const desc = el => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
      const own = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      const accText = new Map(), accBg = new Map(), sageText = [];
      for (const el of document.querySelectorAll('body *')) { const c = getComputedStyle(el); if (c.display === 'none' || c.visibility === 'hidden') continue;
        if (own(el) && ACC.includes(c.color)) accText.set(desc(el), (accText.get(desc(el)) || 0) + 1);
        if (ACC.includes(c.backgroundColor)) accBg.set(desc(el), (accBg.get(desc(el)) || 0) + 1);
        if (own(el) && c.color === SAGE) sageText.push(desc(el)); }
      const sections = [...document.querySelectorAll('main > *, body > footer, body > nav')].map(s => ({ el: desc(s), bg: getComputedStyle(s).backgroundColor }));
      return { accentText: Object.fromEntries(accText), accentBg: Object.fromEntries(accBg), sageText, sections, blushSections: sections.filter(s => s.bg === BLUSH || ACC.includes(s.bg)) };
    });
    // 3. poze: raportul cadrului = raportul fișierului → nimic tăiat
    R[`photos@${w}`] = await p.evaluate(() => [...document.querySelectorAll('main img')].map(i => { const r = i.getBoundingClientRect(); const c = getComputedStyle(i);
      return { sect: i.closest('header,section').className, frame: `${Math.round(r.width)}x${Math.round(r.height)}`, frameRatio: +(r.width / r.height).toFixed(4), fileRatio: +(1600 / 2400).toFixed(4), crop: Math.abs(r.width / r.height - 1600 / 2400) > 0.002 && c.objectFit === 'cover', objectFit: c.objectFit, filter: c.filter, src: (i.currentSrc || '').split('/').pop() }; }));
    // 4. LCP element (PerformanceObserver)
    R[`lcp@${w}`] = await p.evaluate(() => new Promise(res => { new PerformanceObserver(l => { const e = l.getEntries().pop(); res({ el: e.element ? e.element.tagName.toLowerCase() + '.' + (e.element.className || '') : null, url: (e.url || '').split('/').pop(), t: Math.round(e.startTime) }); }).observe({ type: 'largest-contentful-paint', buffered: true }); }));
    // capturi + comparație cu referința
    const shot = await p.screenshot({ fullPage: true }); const m = await sharp(shot).metadata();
    const img = m.height > 16383 ? sharp(shot).resize({ height: 16383 }) : sharp(shot);
    await img.clone().webp({ quality: 80 }).toFile(`${OUT}/dupa-home-${w}.webp`);
    const ref = `docs/design/Preview-homepage-${w === 390 ? 'mobil' : 'desktop'}-mai-putin-roz.png`;
    const W = w === 390 ? 390 : 720;   // lățimea fiecărei coloane din comparație
    const a = await sharp(ref).resize({ width: W }).png().toBuffer(); const bb = await sharp(shot).resize({ width: W }).png().toBuffer();
    const [ma, mb] = [await sharp(a).metadata(), await sharp(bb).metadata()]; const H = Math.max(ma.height, mb.height);
    const cmp = sharp({ create: { width: W * 2 + 24, height: Math.min(H, 16383), channels: 3, background: '#888888' } }).composite([{ input: a, left: 0, top: 0 }, { input: bb, left: W + 24, top: 0 }]);
    await cmp.webp({ quality: 75 }).toFile(`${OUT}/comparatie-${w}.webp`);
    R[`compare@${w}`] = { referinta: `${ma.width}x${ma.height}`, implementare: `${mb.width}x${mb.height}` };
    await ctx.close();
  }
  // 5. derulare orizontală la 360px
  { const ctx = await b.newContext({ viewport: { width: 360, height: 800 } }); const p = await ctx.newPage(); await prep(p);
    R.scroll360 = await p.evaluate(() => ({ innerWidth, docScroll: document.documentElement.scrollWidth, bodyScroll: document.body.scrollWidth,
      wider: [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 0.5 && getComputedStyle(e).position !== 'fixed' && !e.closest('#navLinks')).slice(0, 8).map(e => e.tagName.toLowerCase() + '.' + (e.className || '') + ' right=' + Math.round(e.getBoundingClientRect().right)) }));
    await ctx.close(); }
  fs.writeFileSync(`${OUT}/homeverify.json`, JSON.stringify(R, null, 1));
  await b.close();
})();
