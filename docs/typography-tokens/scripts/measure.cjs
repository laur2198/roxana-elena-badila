const { chromium } = require('playwright');
const sharp = require(process.cwd() + '/node_modules/sharp');
const fs = require('fs');
const BASE = 'http://localhost:4321/roxana-elena-badila';
const OUT = process.argv[2];           // dir pentru screenshot-uri
const PREFIX = process.argv[3] || 'inainte';
const PAGES = { home: '/', articol: '/blog/ce-este-terapia-cognitiv-comportamentala/' };
const SAMPLE = 'Ștefan își țese țesătura în Brașov, așa că ăsta e un rând românesc obișnuit cu diacritice.';
(async () => {
  const browser = await chromium.launch();
  const report = {};
  for (const w of [390, 1440]) {
    for (const [key, path] of Object.entries(PAGES)) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Network.enable');
      const fontReq = new Map(); let fontBytes = 0;
      cdp.on('Network.responseReceived', e => { if (e.type === 'Font') fontReq.set(e.requestId, e.response.url); });
      cdp.on('Network.loadingFinished', e => { if (fontReq.has(e.requestId)) { fontBytes += e.encodedDataLength; fontReq.set(e.requestId, fontReq.get(e.requestId) + ' ' + e.encodedDataLength); } });
      await page.goto(BASE + path, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => document.querySelectorAll('.reveal').forEach(e => e.classList.add('in')));
      await page.waitForTimeout(800);
      const data = await page.evaluate((SAMPLE) => {
        const cs = el => el ? getComputedStyle(el) : null;
        const pick = sel => { const el = document.querySelector(sel); if (!el) return null; const c = cs(el); return { sel, fs: c.fontSize, lh: c.lineHeight, fw: c.fontWeight, ff: c.fontFamily.split(',')[0], color: c.color, fvs: c.fontVariationSettings, maxW: c.maxWidth, w: el.getBoundingClientRect().width.toFixed(1) }; };
        // cel mai lung paragraf
        const ps = [...document.querySelectorAll('main p')].filter(p => p.offsetParent);
        const longest = ps.sort((a, b) => b.textContent.length - a.textContent.length)[0];
        let cpl = null;
        if (longest) {
          const c = cs(longest);
          const cv = document.createElement('canvas').getContext('2d');
          cv.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
          const avg = cv.measureText(SAMPLE).width / SAMPLE.length;
          const cbw = longest.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
          cpl = { text: longest.textContent.trim().slice(0, 60) + '…', cls: longest.className || longest.parentElement.className, contentWidth: +cbw.toFixed(1), avgChar: +avg.toFixed(3), charsPerLine: +(cbw / avg).toFixed(1), font: cv.font };
        }
        const fonts = [...document.fonts].map(f => `${f.family} ${f.style} ${f.weight} ${f.status}`).filter(s => s.endsWith('loaded'));
        // fundaluri ne-transparente (altele decât body) + link-urile din ele
        const bgs = [];
        document.querySelectorAll('body *').forEach(el => {
          const c = cs(el); if (!el.offsetParent && c.position !== 'fixed') return;
          const bg = c.backgroundColor; const img = c.backgroundImage;
          if ((bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') && img === 'none') return;
          if (['A','BUTTON','INPUT','TEXTAREA','I','SPAN'].includes(el.tagName) && !el.querySelector('a')) return;
          const links = [...el.querySelectorAll(':scope a')].filter(a => a.offsetParent).map(a => ({ t: a.textContent.trim().slice(0, 30), cls: a.className, color: cs(a).color, bg: cs(a).backgroundColor }));
          bgs.push({ tag: el.tagName.toLowerCase(), cls: (el.className && el.className.baseVal === undefined ? el.className : ''), bg, img: img === 'none' ? '' : 'gradient', nLinks: links.length, links: links.slice(0, 6) });
        });
        return { body: pick('body'), h1: pick('h1'), h2: pick('main h2'), h3: pick('main h3'), lead: pick('.lead'), heroEm: pick('h1 em'), cpl, fonts, bgs };
      }, SAMPLE);
      data.fontTransfer = { bytes: fontBytes, files: [...fontReq.values()] };
      report[`${key}@${w}`] = data;
      if (OUT) {
        const buf = await page.screenshot({ fullPage: true });
        const img = sharp(buf); const meta = await img.metadata();
        // WebP acceptă max. 16383px pe latură: capturile mai înalte se reduc proporțional.
        const pipe = meta.height > 16383 ? img.resize({ height: 16383 }) : img;
        if (meta.height > 16383) console.error(`resize ${key}@${w}: ${meta.width}x${meta.height} -> h16383`);
        await pipe.webp({ quality: 80 }).toFile(`${OUT}/${PREFIX}-${key}-${w}.webp`);
      }
      await ctx.close();
    }
  }
  await browser.close();
  console.log(JSON.stringify(report, null, 1));
})();
