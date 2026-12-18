/**
 * Verificările din browser pentru etapa 1 (docs/redesign-port-etapa-1.md).
 *
 *   AXE=/cale/către/axe.min.js node docs/redesign-etapa-1/verify.cjs [dist] [dir-capturi]
 *
 * Pornește un server static pe dist/ (cu prefixul /roxana-elena-badila/, ca build-ul implicit)
 * și scrie rezultatele în docs/redesign-etapa-1/verify.json + capturi .webp.
 * Necesită playwright (Chromium preinstalat) și sharp (din proiect).
 *
 *  A. Fără JS, 375 și 1440 px: /dev/site/, / și /despre/ — H1 vizibil, nimic ascuns
 *     (.reveal / [data-reveal] cu opacity 0), meniul ca listă, footer + 112 vizibile.
 *  B. Meniul mobil cu JS pe /dev/site/ (390 px): deschidere, focus, Escape, focusout,
 *     tap în afară (fără activarea elementului de dedesubt), mobil ↔ desktop, inert, axe.
 *  C. Submeniul Servicii pe desktop (1440 px): buton, Escape, focusout, hover.
 *  D. Header „derulat”, reveal sub pliu, prefers-reduced-motion.
 *  E. Rețeaua pe /dev/site/: nicio cerere .js.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const sharp = require(path.join(process.cwd(), 'node_modules', 'sharp'));

const DIST = path.resolve(process.argv[2] || 'dist');
const OUT = path.resolve(process.argv[3] || path.join(__dirname));
const AXE = process.env.AXE ? fs.readFileSync(process.env.AXE, 'utf8') : null;
const BASE = '/roxana-elena-badila';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon', '.avif': 'image/avif', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.JPG': 'image/jpeg' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (!p.startsWith(BASE)) { res.statusCode = 404; return res.end(); }
  p = p.slice(BASE.length) || '/';
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
  res.setHeader('content-type', TYPES[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(res);
});

const R = {};
const shot = async (page, name, full = false) => {
  const png = await page.screenshot({ fullPage: full });
  await sharp(png).webp({ quality: 70 }).toFile(path.join(OUT, `${name}.webp`));
};

// Elemente vizibile pentru utilizator? opacitatea efectivă (produsul pe strămoși), display, visibility.
const HIDDEN_PROBE = () => {
  const effOpacity = (el) => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return o; };
  const h1 = document.querySelector('h1');
  const hiddenReveal = [...document.querySelectorAll('.reveal, [data-reveal]')].filter((e) => effOpacity(e) < 0.99).length;
  const footer = document.querySelector('footer');
  const note = [...document.querySelectorAll('footer *')].find((e) => /112/.test(e.textContent) && e.children.length === 0 || (e.tagName === 'P' && /112/.test(e.textContent)));
  return {
    h1: h1 ? { text: h1.textContent.trim().replace(/\s+/g, ' ').slice(0, 60), opacity: effOpacity(h1), display: getComputedStyle(h1).display } : null,
    revealTotal: document.querySelectorAll('.reveal, [data-reveal]').length,
    revealHidden: hiddenReveal,
    footerVisible: !!footer && getComputedStyle(footer).display !== 'none' && effOpacity(footer) > 0.99,
    urgentaVisible: !!note && effOpacity(note) > 0.99,
  };
};

(async () => {
  await new Promise((r) => server.listen(0, r));
  const PORT = server.address().port;
  const url = (p) => `http://localhost:${PORT}${BASE}${p}`;
  const b = await chromium.launch();

  // ── A. Fără JS ────────────────────────────────────────────────────────────
  R.nojs = {};
  for (const [p, slug] of [['/dev/site/', 'dev-site'], ['/', 'acasa'], ['/despre/', 'despre']]) {
    for (const w of [375, 1440]) {
      const ctx = await b.newContext({ javaScriptEnabled: false, viewport: { width: w, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(url(p), { waitUntil: 'load' });
      const r = await page.evaluate(HIDDEN_PROBE);
      if (p === '/dev/site/') {
        r.menu = await page.evaluate(() => {
          const sheet = document.getElementById('site-menu');
          const btn = document.querySelector('[data-site-menu-btn]');
          const links = [...sheet.querySelectorAll('a')];
          return {
            sheetDisplay: getComputedStyle(sheet).display,
            sheetLinksVisible: links.filter((a) => a.getClientRects().length > 0).length,
            sheetLinksTotal: links.length,
            menuButtonDisplay: getComputedStyle(btn).display,
            headerPosition: getComputedStyle(document.querySelector('[data-site-header]')).position,
            desktopNavDisplay: getComputedStyle(document.querySelector('nav ul')).display,
          };
        });
      }
      R.nojs[`${p} @${w}`] = r;
      await shot(page, `fara-js-${slug}-${w}`);
      await ctx.close();
    }
  }

  // ── B. Meniul mobil cu JS (390 px) ────────────────────────────────────────
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto(url('/dev/site/'), { waitUntil: 'networkidle' });
    const st = () => page.evaluate(() => {
      const btn = document.querySelector('[data-site-menu-btn]');
      const sheet = document.getElementById('site-menu');
      const a = document.activeElement;
      return {
        expanded: btn.getAttribute('aria-expanded'),
        label: btn.getAttribute('aria-label'),
        sheetDisplay: getComputedStyle(sheet).display,
        inert: sheet.inert,
        focus: a && a !== document.body ? `${a.tagName.toLowerCase()}${a.dataset.siteMenuBtn !== undefined ? '[menu-btn]' : ''} "${(a.getAttribute('aria-label') || a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30)}"` : null,
        headerPosition: getComputedStyle(document.querySelector('[data-site-header]')).position,
      };
    });
    const M = {};
    M.initial = await st();
    await page.focus('[data-site-menu-btn]');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    M.openKeyboard = await st();
    await shot(page, 'js-meniu-deschis-390');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    M.afterEscape = await st();
    // focusout: deschis, apoi Tab până iese focusul din header
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    let steps = 0;
    for (; steps < 40; steps++) {
      await page.keyboard.press('Tab');
      const inHeader = await page.evaluate(() => !!document.activeElement.closest('[data-site-header]'));
      if (!inHeader) break;
    }
    M.afterTabOut = { ...(await st()), tabs: steps + 1 };
    // tap în afară: deschis, tap pe logo (în bară, în afara foii și a butonului) → închis, fără navigare
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.click('[data-site-menu-btn]');
    await page.waitForTimeout(200);
    const before = page.url();
    const logo = await page.locator('[data-site-header] nav > a').first().boundingBox();
    await page.mouse.click(logo.x + 20, logo.y + logo.height / 2);
    await page.waitForTimeout(400);
    M.afterTapOutside = { ...(await st()), navigated: page.url() !== before };
    // mobil → desktop cu meniul deschis
    await page.click('[data-site-menu-btn]');
    await page.waitForTimeout(150);
    await page.setViewportSize({ width: 1280, height: 844 });
    await page.waitForTimeout(250);
    M.afterResizeDesktop = await st();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(250);
    M.backToMobile = await st();
    if (AXE) {
      await page.evaluate(AXE);
      await page.click('[data-site-menu-btn]');
      await page.waitForTimeout(200);
      M.axeOpen = await page.evaluate(async () => (await axe.run('[data-site-header]', { resultTypes: ['violations'] })).violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })));
      await page.keyboard.press('Escape');
    }
    R.menuMobile = M;
    await ctx.close();
  }

  // ── C. Submeniul Servicii (desktop, 1440 px) ──────────────────────────────
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(url('/dev/site/'), { waitUntil: 'networkidle' });
    const sub = () => page.evaluate(() => {
      const btn = document.querySelector('[data-site-drop-btn]');
      const menu = document.getElementById('site-services-menu');
      const cs = getComputedStyle(menu);
      return { expanded: btn.getAttribute('aria-expanded'), visibility: cs.visibility, opacity: cs.opacity, focusOnButton: document.activeElement === btn };
    });
    const S = {};
    S.initial = await sub();
    await page.focus('[data-site-drop-btn]');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    S.openKeyboard = await sub();
    await page.keyboard.press('Tab');
    S.firstChildFocus = await page.evaluate(() => document.activeElement.textContent.trim());
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    S.afterEscape = await sub();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    await page.focus('[data-site-header] nav > a');
    await page.waitForTimeout(400);
    S.afterFocusOut = await sub();
    await page.mouse.move(10, 600);
    await page.hover('[data-site-drop] > a');
    await page.waitForTimeout(400);
    S.hover = await sub();
    if (AXE) {
      await page.evaluate(AXE);
      S.axeHeaderFooter = await page.evaluate(async () => (await axe.run({ include: [['[data-site-header]'], ['footer']] }, { resultTypes: ['violations'] })).violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })));
      S.axePage = await page.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })));
    }
    R.submenuDesktop = S;
    await shot(page, 'js-submeniu-hover-1440');

    // ── D. Header „derulat” + reveal ────────────────────────────────────────
    await page.mouse.move(10, 600);
    const D = {};
    D.top = await page.evaluate(() => ({ scrolledClass: document.querySelector('[data-site-header]').classList.contains('is-scrolled'), position: getComputedStyle(document.querySelector('[data-site-header]')).position }));
    D.revealBeforeScroll = await page.evaluate(() => [...document.querySelectorAll('[data-reveal]')].map((e) => `${e.dataset.reveal}:${getComputedStyle(e).opacity}`));
    await page.evaluate(() => document.getElementById('aparitie').scrollIntoView());
    await page.waitForTimeout(1500);
    D.scrolled = await page.evaluate(() => document.querySelector('[data-site-header]').classList.contains('is-scrolled'));
    D.revealAfterScroll = await page.evaluate(() => [...document.querySelectorAll('[data-reveal]')].map((e) => `${e.dataset.reveal}:${getComputedStyle(e).opacity}`));
    R.scrollAndReveal = D;
    await shot(page, 'dev-site-1440-pagina-intreaga', true);
    await ctx.close();
  }

  // ── D'. prefers-reduced-motion ──────────────────────────────────────────────
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(url('/dev/site/'), { waitUntil: 'networkidle' });
    R.reducedMotion = await page.evaluate(() => ({
      reveal: [...document.querySelectorAll('[data-reveal]')].map((e) => `${e.dataset.reveal}:${getComputedStyle(e).opacity}`),
      btnTransition: getComputedStyle(document.querySelector('.btn-primary')).transitionDuration,
    }));
    await ctx.close();
  }

  // ── E. Rețeaua pe /dev/site/ ──────────────────────────────────────────────
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const reqs = [];
    page.on('request', (r) => reqs.push(r.url().replace(`http://localhost:${PORT}`, '')));
    await page.goto(url('/dev/site/'), { waitUntil: 'networkidle' });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    R.network = { total: reqs.length, js: reqs.filter((u) => /\.m?js(\?|$)/.test(u)), external: reqs.filter((u) => /^https?:/.test(u)), list: reqs };
    await ctx.close();
  }

  await b.close();
  server.close();
  fs.writeFileSync(path.join(__dirname, 'verify.json'), JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
})();
