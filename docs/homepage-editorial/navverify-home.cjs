// Verificări meniu mobil după fix. Rulare: node navverify.cjs <port> <dir-out>
// Necesită playwright (Chromium preinstalat) și axe-core (npm i axe-core).
const { chromium } = require('playwright'); const fs = require('fs');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const [PORT, OUT] = [process.argv[2], process.argv[3]];
const URL = (p = '/') => `http://localhost:${PORT}/roxana-elena-badila${p}`;
const BASELINE = JSON.parse(fs.readFileSync(process.env.BASELINE || (__dirname + '/inainte.json'), 'utf8'));
const R = {};

const desc = () => { const el = document.activeElement; if (!el || el === document.body) return null;
  return { el: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : ''),
    text: (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30), inNav: !!el.closest('#navLinks') }; };
const state = () => { const b = document.getElementById('menuBtn'), n = document.getElementById('navLinks'), cs = getComputedStyle(n);
  const vis = (s) => { const e = b.querySelector(s); return e ? getComputedStyle(e).display !== 'none' : null; };
  return { expanded: b.getAttribute('aria-expanded'), label: b.getAttribute('aria-label'), iconMenu: vis('.menu-ic-open'), iconX: vis('.menu-ic-close'),
    open: n.classList.contains('open'), inert: n.inert, visibility: cs.visibility, navLabel: document.querySelector('nav.site-nav').getAttribute('aria-label') }; };

async function tabSeq(p, max = 80) {
  await p.evaluate(() => { document.querySelectorAll('[data-fx]').forEach(e => delete e.dataset.fx); document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
  const out = [];
  for (let i = 0; i < max; i++) {
    await p.keyboard.press('Tab');
    const d = await p.evaluate(() => { const el = document.activeElement; if (!el || el === document.body) return null; if (el.dataset.fx) return 'DUP'; el.dataset.fx = '1'; return 'NEW'; });
    if (d === 'DUP') break; if (!d) continue; out.push(await p.evaluate(desc));
  }
  return out;
}
async function axe(p) { await p.evaluate(AXE); return p.evaluate(async () => (await axe.run('nav.site-nav', { resultTypes: ['violations'] })).violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }))); }
// Arborele de accesibilitate prin CDP: câte dintre link-urile panoului sunt noduri neignorate.
async function axLinks(p) {
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('DOM.enable'); await cdp.send('Accessibility.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '#navLinks a' });
  const backend = new Set(); for (const id of nodeIds) backend.add((await cdp.send('DOM.describeNode', { nodeId: id })).node.backendNodeId);
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  const exposed = nodes.filter(n => backend.has(n.backendDOMNodeId) && !n.ignored).map(n => `${n.role && n.role.value} "${n.name && n.name.value}"`);
  const ignored = nodes.filter(n => backend.has(n.backendDOMNodeId) && n.ignored).map(n => (n.ignoredReasons || []).map(r => r.name).join('+'));
  await cdp.detach();
  return { total: backend.size, exposed: exposed.length, exposedList: exposed, ignoredReasons: [...new Set(ignored)] };
}

(async () => {
  const b = await chromium.launch();

  // ── A. 390px, JS, meniu închis ──────────────────────────────────────
  { const p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.goto(URL(), { waitUntil: 'networkidle' });
    R.closed_state = await p.evaluate(state);
    R.closed_tab = await tabSeq(p);
    R.closed_ax = await axLinks(p);
    R.closed_axe = await axe(p);

    // ── B. deschidere cu tastatura → focus pe primul link; Tab prin link-uri; Escape
    await p.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
    await p.focus('#menuBtn'); await p.keyboard.press('Enter'); await p.waitForTimeout(350);
    R.open_state = await p.evaluate(state); R.open_focus = await p.evaluate(desc);
    R.open_ax = await axLinks(p);
    R.open_axe = await axe(p);
    const seq = [R.open_focus]; for (let i = 0; i < 8; i++) { await p.keyboard.press('Tab'); seq.push(await p.evaluate(desc)); } R.open_tab = seq;
    await p.keyboard.press('Escape'); await p.waitForTimeout(350);
    R.esc_state = await p.evaluate(state); R.esc_focus = await p.evaluate(desc);

    // ── C. focusout: deschis, Tab după ultimul link → se închide
    await p.keyboard.press('Enter'); await p.waitForTimeout(350);           // focus e pe buton după Escape
    for (let i = 0; i < 9; i++) await p.keyboard.press('Tab');             // de la primul link: 8 Tab-uri până la ultimul, al 9-lea iese
    await p.waitForTimeout(350);
    R.focusout_state = await p.evaluate(state); R.focusout_focus = await p.evaluate(desc);

    // ── D. condiția 1: deschis → click pe buton → rămâne închis
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.click('#menuBtn'); await p.waitForTimeout(350);
    R.c1_after_open = await p.evaluate(state); R.c1_focus_after_open = await p.evaluate(desc);
    await p.click('#menuBtn'); await p.waitForTimeout(600);
    R.c1_after_click = await p.evaluate(state);
    // varianta Safari: click pe buton FĂRĂ ca butonul să primească focus (focusul rămâne pe link)
    await p.click('#menuBtn'); await p.waitForTimeout(350);
    await p.evaluate(() => { document.querySelector('#navLinks a').focus(); document.getElementById('menuBtn').click(); });
    await p.waitForTimeout(600);
    R.c1_safari = await p.evaluate(state);
    // varianta: focusul pleacă pe body (relatedTarget null) — nu închide
    await p.click('#menuBtn'); await p.waitForTimeout(350);
    await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(100);
    R.blur_null = await p.evaluate(state);
    await p.click('#menuBtn'); await p.waitForTimeout(350);

    // ── E. condiția 2: momentul lui visibility:hidden la închidere (fără reduced-motion)
    await p.click('#menuBtn'); await p.waitForTimeout(350);  // deschis
    R.c2_motion = await p.evaluate(() => new Promise(res => { const n = document.getElementById('navLinks'); const t0 = performance.now(); const samples = [];
      document.getElementById('menuBtn').click();
      const tick = () => { const t = performance.now() - t0; samples.push([Math.round(t), getComputedStyle(n).visibility, getComputedStyle(n).transform]);
        if (t < 400) requestAnimationFrame(tick); else { const first = samples.find(s => s[1] === 'hidden'); res({ firstHiddenAtMs: first ? first[0] : null, visibleWhileAnimating: samples.filter(s => s[1] === 'visible' && s[2] !== 'matrix(1, 0, 0, 1, 0, 0)').length, samples: samples.length }); } };
      requestAnimationFrame(tick); }));
    await p.close(); }

  // ── E'. condiția 2 cu prefers-reduced-motion: reduce ─────────────────
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); const p = await ctx.newPage(); await p.goto(URL(), { waitUntil: 'networkidle' });
    await p.click('#menuBtn'); await p.waitForTimeout(100);
    R.c2_reduced = await p.evaluate(() => new Promise(res => { const n = document.getElementById('navLinks'); const t0 = performance.now(); const s = [];
      document.getElementById('menuBtn').click();
      const tick = () => { const t = performance.now() - t0; s.push([Math.round(t), getComputedStyle(n).visibility]); if (t < 200) requestAnimationFrame(tick); else { const f = s.find(x => x[1] === 'hidden'); res({ firstHiddenAtMs: f ? f[0] : null, delay: getComputedStyle(n).transitionDelay }); } };
      requestAnimationFrame(tick); }));
    await ctx.close(); }

  // ── F. fără JS, 390px ───────────────────────────────────────────────
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false }); const p = await ctx.newPage(); await p.goto(URL(), { waitUntil: 'networkidle' });
    R.nojs = await p.evaluate(() => { const links = [...document.querySelectorAll('#navLinks a')];
      return { htmlJs: document.documentElement.classList.contains('js'), btnDisplay: getComputedStyle(document.getElementById('menuBtn')).display, navPosition: getComputedStyle(document.querySelector('nav.site-nav')).position,
        visible: links.filter(a => { const r = a.getBoundingClientRect(), c = getComputedStyle(a); return r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && c.visibility === 'visible'; }).length, total: links.length,
        panelBottom: Math.round(document.getElementById('navLinks').getBoundingClientRect().bottom) }; });
    R.nojs_tab = await tabSeq(p, 14);
    await p.screenshot({ path: `${OUT}/dupa-nojs-390.png` }); await ctx.close(); }

  // ── G. 1440px: secvența de Tab vs. referință; axe; inert ─────────────
  { const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(URL(), { waitUntil: 'networkidle' });
    R.d_state = await p.evaluate(state);
    R.d_tab = await tabSeq(p);
    const key = x => `${x.el}|${x.text}`;
    const before = BASELINE.d_tab.map(key), after = R.d_tab.map(key);
    R.d_compare = { before: before.length, after: after.length, identical: before.length === after.length && before.every((k, i) => k === after[i]),
      diff: before.map((k, i) => k === after[i] ? null : { i: i + 1, before: k, after: after[i] }).filter(Boolean) };
    R.d_axe = await axe(p);
    // ── H. redimensionare cu meniul deschis: 390 → 1440 → 390
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(200);
    await p.click('#menuBtn'); await p.waitForTimeout(350); R.rs_390_open = await p.evaluate(state);
    await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(350); R.rs_1440 = await p.evaluate(state);
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(350); R.rs_390_back = await p.evaluate(state);
    await p.close(); }

  // ── I. capturi: meniul închis și deschis, 390px ──────────────────────
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const p = await ctx.newPage(); await p.goto(URL(), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.querySelectorAll('.reveal').forEach(e => e.classList.add('in')));
    await p.screenshot({ path: `${OUT}/dupa-inchis-390.png` });
    await p.focus('#menuBtn'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    await p.screenshot({ path: `${OUT}/dupa-deschis-390.png` }); await ctx.close(); }

  // ── J. tap în afara meniului (touch real: hasTouch + page.tap) ──────
  {
    // homepage editorial: viewport 390×1200, ca țintele de sub panou (y≈970…1090) să fie pe ecran fără derulare
    const mk = async () => { const ctx = await b.newContext({ viewport: { width: 390, height: 1200 }, hasTouch: true, isMobile: true }); const p = await ctx.newPage();
      await p.goto(URL(), { waitUntil: 'networkidle' }); await p.evaluate(() => document.querySelectorAll('.reveal').forEach(e => e.classList.add('in'))); return { ctx, p }; };
    // homepage editorial: ținta se aduce sub panoul deschis (panoul ocupă y = 76…647)
    const sub = async () => {};  // fără derulare: viewport-ul înalt ține ținta pe ecran
    const at = async (p, sel) => p.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; }, sel);
    const panelBottom = async (p) => p.evaluate(() => Math.round(document.getElementById('navLinks').getBoundingClientRect().bottom));
    const J = {};
    // (a) deschis → tap pe conținut (text, nu link) → închis, rămâne închis după 600ms; focusul NU e pe buton
    { const { ctx, p } = await mk(); await sub(p, '.coperta-sub'); await p.tap('#menuBtn'); await p.waitForTimeout(350);
      const pb = await panelBottom(p); const pt = await at(p, '.coperta-sub');
      J.a_target = { ...pt, panelBottom: pb, sub_panou: pt.y > pb, pe_ecran: pt.y < 1200 };
      await p.touchscreen.tap(pt.x, pt.y); await p.waitForTimeout(600);
      J.a_state = await p.evaluate(state); J.a_focus = await p.evaluate(desc); J.a_url = p.url().replace(/^.*badila/, ''); await ctx.close(); }
    // (2) deschis → tap pe un LINK de sub meniu → închis, link-ul NU navighează
    { const { ctx, p } = await mk(); await sub(p, '.coperta-btn'); await p.tap('#menuBtn'); await p.waitForTimeout(350);
      const pt = await at(p, '.coperta-btn'); J.link_target = { ...pt, panelBottom: await panelBottom(p), pe_ecran: pt.y < 1200, text: 'Programează o primă discuție' };
      await p.touchscreen.tap(pt.x, pt.y); await p.waitForTimeout(800);
      J.link_state = await p.evaluate(state); J.link_url = p.url().replace(/^.*badila/, ''); J.link_focus = await p.evaluate(desc);
      // același link, al doilea tap (meniul e închis) → navighează normal
      await Promise.all([p.waitForURL(/URL%20CALENDAR|%5B%5B/, { timeout: 3000 }).catch(() => {}), p.touchscreen.tap(pt.x, pt.y)]);
      J.link_second_tap_url = p.url().replace(/^.*badila/, ''); await ctx.close(); }
    // (2') deschis → tap pe brand (în <nav>, dar în afara panoului și a butonului) → închis, fără navigare
    { const { ctx, p } = await mk(); await p.goto(URL('/despre/'), { waitUntil: 'networkidle' }); await p.tap('#menuBtn'); await p.waitForTimeout(350);
      await p.tap('a.brand'); await p.waitForTimeout(800); J.brand_state = await p.evaluate(state); J.brand_url = p.url().replace(/^.*badila/, ''); await ctx.close(); }
    // (b) deschis → tap pe buton → închis, rămâne închis după 600ms
    { const { ctx, p } = await mk(); await p.tap('#menuBtn'); await p.waitForTimeout(350); await p.tap('#menuBtn'); await p.waitForTimeout(600);
      J.b_state = await p.evaluate(state); J.b_focus = await p.evaluate(desc); await ctx.close(); }
    // (c) deschis → tap pe un link din meniu → navighează normal
    { const { ctx, p } = await mk(); await p.tap('#menuBtn'); await p.waitForTimeout(350);
      await Promise.all([p.waitForURL(/\/blog\/?$/, { timeout: 3000 }).catch(() => {}), p.tap('#navLinks a[href$="/blog"]')]);
      J.c_url = p.url().replace(/^.*badila/, ''); await ctx.close(); }
    // (d) Safari: pointerdown + click pe buton FĂRĂ ca butonul să primească focus (focusul rămâne pe primul link)
    { const { ctx, p } = await mk(); await p.tap('#menuBtn'); await p.waitForTimeout(350);
      J.d_focus_before = await p.evaluate(desc);
      await p.evaluate(() => { const btn = document.getElementById('menuBtn');
        btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
        btn.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' })); btn.click(); });
      await p.waitForTimeout(600); J.d_state = await p.evaluate(state); J.d_focus_after = await p.evaluate(desc); await ctx.close(); }
    // (e') gest anulat (scroll): pointerdown în afară + pointercancel → următorul tap pe un link navighează
    { const { ctx, p } = await mk(); await sub(p, '.coperta-btn'); await p.tap('#menuBtn'); await p.waitForTimeout(350);
      await p.evaluate(() => { const t = document.querySelector('.coperta-sub'); t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' })); t.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerType: 'touch' })); });
      await p.waitForTimeout(300); J.cancel_state = await p.evaluate(state);
      const pt = await at(p, '.coperta-btn');
      await Promise.all([p.waitForURL(/URL%20CALENDAR|%5B%5B/, { timeout: 3000 }).catch(() => {}), p.touchscreen.tap(pt.x, pt.y)]);
      J.cancel_next_tap_url = p.url().replace(/^.*badila/, ''); await ctx.close(); }
    // desktop: niciun listener de tap exterior; click pe link navighează
    { const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(URL(), { waitUntil: 'networkidle' });
      await Promise.all([p.waitForURL(/\/blog\/?$/, { timeout: 3000 }).catch(() => {}), p.click('#navLinks a[href$="/blog"]')]);
      J.desktop_click_url = p.url().replace(/^.*badila/, ''); await p.close(); }
    R.tap = J;
  }

  fs.writeFileSync(`${OUT}/dupa.json`, JSON.stringify(R, null, 1));
  await b.close();
})();
