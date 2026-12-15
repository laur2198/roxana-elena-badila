// Verificări după aplicarea token-urilor. Rulare: node verify.cjs <dir-capturi>
const { chromium } = require('playwright');
const sharp = require(process.cwd() + '/node_modules/sharp');
const BASE = 'http://localhost:4321/roxana-elena-badila';
const OUT = process.argv[2];
const PAGES = ['/', '/despre/', '/servicii/', '/servicii/psihoterapie-individuala/', '/servicii/evaluare-psihologica/',
  '/servicii/consiliere-psihologica/', '/servicii/sedinte-online/', '/contact/', '/blog/',
  '/blog/ce-este-terapia-cognitiv-comportamentala/', '/blog/atac-de-panica-ce-sa-faci/',
  '/blog/diferenta-psiholog-psihoterapeut-psihiatru/', '/404', '/dev/tokens/'];
const PHRASE = 'Ștefan își țese țesătura în Brașov';

// funcții comune injectate în pagină
const HELPERS = () => {
  window.__parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  window.__blend = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  window.__lum = (c) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  window.__ratio = (a, b) => { const x = __lum(a), y = __lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  window.__hex = (c) => '#' + [c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  // fundalurile efective sub un element (mai multe dacă trece peste un gradient)
  window.__bgs = (el) => {
    const layers = []; let n = el;
    while (n && n.nodeType === 1) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') {
        const stops = [...cs.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].map(m => __parse(m[0]));
        if (stops.length) { layers.push({ stops }); break; }
      }
      const c = __parse(cs.backgroundColor);
      if (c && c.a > 0) { layers.push({ c }); if (c.a >= 1) break; }
      n = n.parentElement;
    }
    let bases = [{ r: 255, g: 255, b: 255, a: 1 }];
    const last = layers[layers.length - 1];
    if (last && last.stops) bases = last.stops.map(s => ({ ...s, a: 1 }));
    else if (last && last.c.a >= 1) bases = [last.c];
    const rest = layers.slice(0, last && (last.stops || last.c.a >= 1) ? -1 : layers.length).reverse();
    return bases.map(b => rest.reduce((acc, l) => __blend(l.c, acc), b));
  };
  window.__opacity = (el) => { let o = 1, n = el; while (n && n.nodeType === 1) { o *= +getComputedStyle(n).opacity; n = n.parentElement; } return o; };
};

(async () => {
  const browser = await chromium.launch();
  const report = { computed: {}, fonts: {}, contrast: [], focus: [], motion: {} };

  // ── 1. Valori calculate + lungimea rândului ─────────────────────────
  for (const w of [390, 1440]) {
    const p = await browser.newPage({ viewport: { width: w, height: 900 } });
    for (const [key, path, para] of [['home', '/', '.scrisoare-in p'], ['articol', '/blog/ce-este-terapia-cognitiv-comportamentala/', '.prose p']]) {
      await p.goto(BASE + path, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
      report.computed[`${key}@${w}`] = await p.evaluate(({ para, PHRASE }) => {
        const g = (sel) => { const el = document.querySelector(sel); if (!el) return null; const c = getComputedStyle(el); return `${c.fontSize} / ${c.lineHeight} · ${c.fontFamily.split(',')[0].replace(/'/g, '')} ${c.fontWeight}`; };
        const ps = [...document.querySelectorAll(para)].sort((a, b) => b.textContent.length - a.textContent.length);
        const el = ps[0]; const c = getComputedStyle(el);
        const cv = document.createElement('canvas').getContext('2d'); cv.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
        const avg = cv.measureText(PHRASE).width / PHRASE.length;
        const width = el.clientWidth;
        return { body: g('body'), h1: g('h1'), h2: g('main h2:not(.toc h2)'), h3: g('main h3'),
          para: { sel: para, chars: el.textContent.length, width, avgChar: +avg.toFixed(3), cpl: +(width / avg).toFixed(1) } };
      }, { para, PHRASE });
    }
    await p.close();
  }

  // ── 2. Fonturi: fețe încărcate + fontul real folosit pe fiecare glifă ─
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    await p.evaluate((PHRASE) => {
      const box = document.createElement('div'); box.id = 'dia-test';
      box.style.cssText = 'position:fixed;top:120px;left:40px;z-index:999;background:#FAF7F2;padding:24px 32px;border:1px solid #ccc;border-radius:12px';
      box.innerHTML = `<p id="dt-head" style="font-family:var(--font-head);font-weight:500;font-size:48px;line-height:1.3;color:var(--text)">${PHRASE}</p>
        <p id="dt-it" style="font-family:var(--font-head);font-style:italic;font-weight:500;font-size:48px;line-height:1.3;color:var(--accent)">${PHRASE}</p>
        <p id="dt-body" style="font-family:var(--font-body);font-weight:400;font-size:48px;line-height:1.3;color:var(--text)">${PHRASE}</p>`;
      document.body.appendChild(box);
    }, PHRASE);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
    const used = {};
    for (const id of ['dt-head', 'dt-it', 'dt-body', 'hero-h1', 'hero-em']) {
      let sel = `#${id}`; if (id === 'hero-h1') sel = '.coperta-h1'; if (id === 'hero-em') sel = '.coperta-h1 em';
      const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: sel });
      const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
      used[sel] = fonts.map(f => `${f.familyName}${f.isCustomFont ? ' (web)' : ' (SISTEM)'}: ${f.glyphCount} glife`);
    }
    report.fonts.used = used;
    report.fonts.loaded = await p.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family} ${f.style} ${f.weight}`));
    const buf = await p.locator('#dia-test').screenshot();
    await sharp(buf).webp({ quality: 90 }).toFile(`${OUT}/diacritice-zoom.webp`);
    await ctx.close();
  }

  // ── 3. Contrast pe toate paginile, 390 și 1440 ───────────────────────
  const pairs = new Map();
  for (const w of [390, 1440]) {
    const p = await browser.newPage({ viewport: { width: w, height: 900 } });
    for (const path of PAGES) {
      await p.goto(BASE + path, { waitUntil: 'networkidle' });
      await p.evaluate(HELPERS);
      await p.evaluate(() => document.querySelectorAll('.reveal').forEach(e => e.classList.add('in')));
      await p.waitForTimeout(800);
      const rows = await p.evaluate(() => {
        const out = [];
        for (const el of document.querySelectorAll('body *')) {
          const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
          if (!own) continue;
          const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
          if (cs.visibility === 'hidden' || cs.display === 'none' || r.width === 0 || r.height === 0) continue;
          if (el.closest('.skip-link')) continue;              // în afara ecranului până la focus
          if (el.closest('.nav-links') && innerWidth <= 860) continue; // meniul mobil închis (translateY -130%)
          const fg0 = __parse(cs.color); const op = __opacity(el);
          const size = parseFloat(cs.fontSize), wt = +cs.fontWeight;
          const large = size >= 24 || (size >= 18.66 && wt >= 700);
          for (const bg of __bgs(el)) {
            const fg = __blend({ ...fg0, a: fg0.a * op }, bg);
            out.push({ fg: __hex(fg), bg: __hex(bg), ratio: +__ratio(fg, bg).toFixed(2), large, sel: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).filter(c => !['reveal', 'in'].includes(c)).join('.') : ''), size: Math.round(size * 10) / 10 });
          }
        }
        return out;
      });
      for (const r of rows) {
        const k = `${r.fg}|${r.bg}|${r.large ? 'mare' : 'normal'}`;
        if (!pairs.has(k)) pairs.set(k, { ...r, pages: new Set(), sels: new Set(), n: 0 });
        const e = pairs.get(k); e.n++; e.pages.add(path); e.sels.add(r.sel);
      }
    }
    await p.close();
  }
  report.contrast = [...pairs.values()].map(e => ({ fg: e.fg, bg: e.bg, ratio: e.ratio, tip: e.large ? 'mare' : 'normal', prag: e.large ? 3 : 4.5, ok: e.ratio >= (e.large ? 3 : 4.5), n: e.n, pagini: e.pages.size, exemple: [...e.sels].slice(0, 4).join(' ') })).sort((a, b) => a.ratio - b.ratio);

  // ── 4. Focus vizibil (Tab prin pagină) ───────────────────────────────
  for (const [w, path] of [...PAGES.map(x => [1440, x]), [390, '/'], [390, '/blog/ce-este-terapia-cognitiv-comportamentala/']]) {
    const p = await browser.newPage({ viewport: { width: w, height: 900 } });
    await p.goto(BASE + path, { waitUntil: 'networkidle' }); await p.evaluate(HELPERS);
    await p.evaluate(() => document.querySelectorAll('.reveal').forEach(e => e.classList.add('in')));
    const seen = new Set();
    for (let i = 0; i < 200; i++) {
      await p.keyboard.press('Tab'); await p.waitForTimeout(30);
      const r = await p.evaluate(() => {
        const el = document.activeElement; if (!el || el === document.body) return null; if (el.dataset.fx) return { dup: true }; el.dataset.fx = '1';
        const cs = getComputedStyle(el); const fv = el.matches(':focus-visible');
        const oc = __parse(cs.outlineColor);
        // inelul stă în afara elementului: fundalul relevant e al părintelui
        const bg = __bgs(el.parentElement)[0];
        const r = el.getBoundingClientRect();
        return { id: el.tagName.toLowerCase() + '.' + (typeof el.className === 'string' ? el.className.split(' ')[0] : '') + ' «' + (el.textContent || '').trim().slice(0, 24) + '»',
          fv, style: cs.outlineStyle, width: cs.outlineWidth, color: __hex(oc), bg: __hex(bg), ratio: +__ratio(oc, bg).toFixed(2), onscreen: r.bottom > 0 && r.right > 0 && r.left < innerWidth };
      });
      if (!r) continue; if (r.dup) break;
      report.focus.push({ page: `${path}@${w}`, ...r });
    }
    await p.close();
  }

  // ── 5. prefers-reduced-motion ────────────────────────────────────────
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    report.motion.reveal = await p.evaluate(() => { const els = [...document.querySelectorAll('.reveal')]; return { total: els.length, opacity1: els.filter(e => getComputedStyle(e).opacity === '1').length, transformNone: els.filter(e => getComputedStyle(e).transform === 'none').length }; });
    report.motion.btnTransition = await p.evaluate(() => getComputedStyle(document.querySelector('.btn')).transitionDuration);
    await p.hover('.coperta-btn'); await p.waitForTimeout(100);
    report.motion.btnHoverTransform = await p.evaluate(() => getComputedStyle(document.querySelector('.coperta-btn:hover')).transform);
    report.motion.scrollBehavior = await p.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
    await ctx.close();
  }

  await browser.close();
  console.log(JSON.stringify(report, null, 1));
})();
