// Verificări „Trage un cartonaș”. Rulare: NODE_PATH=<global>:<axe> node cardsverify.cjs <port> <dir-out>
const { chromium } = require('playwright'); const fs = require('fs');
const sharp = require(process.cwd() + '/node_modules/sharp');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const [PORT, OUT] = process.argv.slice(2);
const URL = `http://localhost:${PORT}/roxana-elena-badila/`;
const R = {};
const state = () => [...document.querySelectorAll('.carton')].map((li, i) => {
  const b = li.querySelector('.carton-btn'), sp = li.querySelector('.carton-spate');
  return { i: i + 1, id: li.dataset.id, open: li.classList.contains('carton--deschis'), expanded: b && b.getAttribute('aria-expanded'), inert: sp.inert, vis: getComputedStyle(sp).visibility };
});
const openList = (st) => st.filter((x) => x.open).map((x) => x.i);
const toSection = async (p) => { await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector('.cartonase').scrollIntoView(); }); await p.waitForTimeout(400); };
const shot = async (p, name) => { const buf = await (await p.$('.deck')).screenshot(); await sharp(buf).webp({ quality: 85 }).toFile(`${OUT}/${name}.webp`); };
const desc = () => { const el = document.activeElement; if (!el || el === document.body) return null; const li = el.closest('.carton');
  return { el: el.tagName.toLowerCase() + '.' + (el.className || ''), text: (el.textContent || '').trim().slice(0, 30), card: li ? li.dataset.id : null, inBack: !!el.closest('.carton-spate') }; };

(async () => {
  const b = await chromium.launch();

  // 1. mouse, 390 și 1440
  for (const w of [390, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    await p.goto(URL, { waitUntil: 'networkidle' }); await toSection(p);
    const s0 = await p.evaluate(state); await shot(p, `mouse-${w}-0-initial`);
    await p.click('.carton:nth-child(3) .carton-btn'); await p.waitForTimeout(700); const s1 = await p.evaluate(state); await shot(p, `mouse-${w}-1-deschis-3`);
    await p.click('.carton:nth-child(3) .carton-btn'); await p.waitForTimeout(700); const s2 = await p.evaluate(state); await shot(p, `mouse-${w}-2-inchis-3`);
    R[`mouse@${w}`] = { initial: openList(s0), dupaClick3: openList(s1), dupaClick3Iar: openList(s2), stari: s1, erori: errs };
    await p.close();
  }

  // 2. tap real, 390
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); const p = await ctx.newPage();
    await p.goto(URL, { waitUntil: 'networkidle' }); await toSection(p);
    const s0 = await p.evaluate(state); await p.tap('.carton:nth-child(3) .carton-btn'); await p.waitForTimeout(700); const s1 = await p.evaluate(state); await shot(p, 'tap-390-1-deschis-3');
    await p.tap('.carton:nth-child(3) .carton-btn'); await p.waitForTimeout(700); const s2 = await p.evaluate(state); await shot(p, 'tap-390-2-inchis-3');
    R['tap@390'] = { initial: openList(s0), dupaTap3: openList(s1), dupaTap3Iar: openList(s2) }; await ctx.close(); }

  // 3. tastatură (390 și 1440)
  for (const w of [390, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } }); await p.goto(URL, { waitUntil: 'networkidle' });
    await p.focus('.coperta-btn');   // ultimul element focusabil înaintea secțiunii
    const seq = [];
    for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); const d = await p.evaluate(desc); seq.push(d); if (d && !d.card && seq.length > 1) break; }
    // Enter pe cartonașul 3 → Tab în link-ul de pe spate → Escape
    await p.focus('.carton:nth-child(3) .carton-btn'); await p.keyboard.press('Enter'); await p.waitForTimeout(600);
    const dupaEnter = { open: openList(await p.evaluate(state)), focus: await p.evaluate(desc) };
    await p.keyboard.press('Tab'); const dupaTab = await p.evaluate(desc);
    await p.keyboard.press('Escape'); await p.waitForTimeout(600);
    const dupaEsc = { open: openList(await p.evaluate(state)), focus: await p.evaluate(desc) };
    // Space redeschide, Space închide
    await p.keyboard.press('Space'); await p.waitForTimeout(600); const dupaSpace = openList(await p.evaluate(state));
    await p.keyboard.press('Space'); await p.waitForTimeout(600); const dupaSpace2 = openList(await p.evaluate(state));
    // link-urile de pe fețele ascunse: niciunul în secvența de Tab
    const linkuriAscunseFocusate = seq.filter((d) => d && d.inBack && d.card !== 'dor-de-casa').length;
    R[`tastatura@${w}`] = { secventa: seq, dupaEnter, dupaTab, dupaEsc, dupaSpace, dupaSpace2, linkuriAscunseFocusate };
    await p.close();
  }

  // 4. axe + arborele AX (CDP): nume, stare, fețe ascunse
  { const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(URL, { waitUntil: 'networkidle' }); await toSection(p);
    const axe = async () => { await p.evaluate(AXE); return p.evaluate(async () => (await axe.run('.cartonase', { resultTypes: ['violations'] })).violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }))); };
    const cdp = await p.context().newCDPSession(p); await cdp.send('DOM.enable'); await cdp.send('Accessibility.enable');
    const ax = async () => {
      const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
      const q = async (sel) => { const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: sel }); const out = []; for (const id of nodeIds) out.push((await cdp.send('DOM.describeNode', { nodeId: id })).node.backendNodeId); return out; };
      const btns = await q('.carton-btn'), spate = await q('.carton-spate *'), fata = await q('.carton-fata *');
      const { nodes } = await cdp.send('Accessibility.getFullAXTree');
      const by = new Map(nodes.map((n) => [n.backendDOMNodeId, n]));
      const butoane = btns.map((id) => { const n = by.get(id); return n ? { role: n.role.value, name: n.name && n.name.value, expanded: (n.properties || []).find((x) => x.name === 'expanded')?.value.value } : null; });
      const expusSpate = nodes.filter((n) => spate.includes(n.backendDOMNodeId) && !n.ignored && n.name && n.name.value).map((n) => `${n.role.value} "${n.name.value.slice(0, 40)}"`);
      const expusFata = nodes.filter((n) => fata.includes(n.backendDOMNodeId) && !n.ignored && n.name && n.name.value).map((n) => `${n.role.value} "${n.name.value.slice(0, 40)}"`);
      return { butoane, expusSpate, expusFata };
    };
    R.axe_initial = await axe(); R.ax_initial = await ax();
    await p.click('.carton:nth-child(3) .carton-btn'); await p.waitForTimeout(700);
    R.axe_deschis3 = await axe(); R.ax_deschis3 = await ax();
    R.anunt = await p.evaluate(() => ({ text: document.querySelector('[data-anunt]').textContent, live: document.querySelector('[data-anunt]').getAttribute('aria-live'), regiuni: document.querySelectorAll('.cartonase [aria-live]').length }));
    await p.close(); }

  // 5. prefers-reduced-motion
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const p = await ctx.newPage(); await p.goto(URL, { waitUntil: 'networkidle' }); await toSection(p);
    await p.click('.carton:nth-child(3) .carton-btn');
    const samples = []; for (let t = 0; t < 6; t++) { samples.push(await p.evaluate(() => [...document.querySelectorAll('.carton-rotire, .carton-fata, .carton-spate')].map((e) => getComputedStyle(e).transform).filter((x) => x !== 'none'))); await p.waitForTimeout(80); }
    R.reducedMotion = { transformariNenule: [...new Set(samples.flat())], deschise: openList(await p.evaluate(state)), opacitate: await p.evaluate(() => [...document.querySelectorAll('.carton:nth-child(3) .carton-fata, .carton:nth-child(3) .carton-spate')].map((e) => getComputedStyle(e).opacity)) };
    await shot(p, 'reduced-motion-1440-deschis-3'); await ctx.close(); }

  // 6. fără JS
  for (const w of [390, 1440]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, javaScriptEnabled: false }); const p = await ctx.newPage(); await p.goto(URL, { waitUntil: 'networkidle' });
    await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector('.cartonase').scrollIntoView(); }); await p.waitForTimeout(300);
    R[`nojs@${w}`] = await p.evaluate(() => ({ ganduri: [...document.querySelectorAll('.carton-gand')].map((g) => { const r = g.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(g).visibility === 'visible' && getComputedStyle(g.closest('.carton-spate')).opacity === '1'; }), butoane: document.querySelectorAll('.carton-btn').length, scrollWidth: document.documentElement.scrollWidth, innerWidth,
      depasiri: [...document.querySelectorAll('.cartonase *')].filter((e) => e.getBoundingClientRect().right > innerWidth + .5).length }));
    const buf = await (await p.$('.cartonase')).screenshot(); await sharp(buf).webp({ quality: 85 }).toFile(`${OUT}/fara-js-${w}.webp`); await ctx.close();
  }

  // 7. CLS: la încărcare și la deschidere
  for (const w of [390, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    await p.addInitScript(() => { window.__ls = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__ls.push({ v: e.value, rec: e.hadRecentInput, t: e.startTime }); }).observe({ type: 'layout-shift', buffered: true }); });
    await p.goto(URL, { waitUntil: 'networkidle' }); await p.waitForTimeout(500); await toSection(p);
    const laIncarcare = await p.evaluate(() => window.__ls.filter((e) => !e.rec).reduce((a, e) => a + e.v, 0));
    const n0 = await p.evaluate(() => window.__ls.length);
    await p.click('.carton:nth-child(3) .carton-btn'); await p.waitForTimeout(1200);
    const dupa = await p.evaluate((n0) => window.__ls.slice(n0), n0);
    R[`cls@${w}`] = { laIncarcare: +laIncarcare.toFixed(4), deschidere_CLS: +dupa.filter((e) => !e.rec).reduce((a, e) => a + e.v, 0).toFixed(4), deschidere_brut: +dupa.reduce((a, e) => a + e.v, 0).toFixed(4), intrari: dupa.length };
    await p.close();
  }

  // 8. poza: întreagă, format/KB, lazy
  for (const [w, dsf] of [[390, 3], [1440, 1], [1440, 2]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, deviceScaleFactor: dsf }); const p = await ctx.newPage();
    const got = []; p.on('response', async (r) => { if (r.url().includes('IMG_9825')) got.push({ url: r.url().split('/').pop(), type: r.headers()['content-type'], bytes: (await r.body().catch(() => Buffer.alloc(0))).length, t: Date.now() }); });
    await p.goto(URL, { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
    const laIncarcare = got.length; const distanta = await p.evaluate(() => Math.round(document.querySelector('.cartonase-foto').getBoundingClientRect().top - innerHeight));
    await toSection(p); await p.waitForTimeout(1200);
    const foto = await p.evaluate(() => { const i = document.querySelector('.cartonase-foto img'); const r = i.getBoundingClientRect(); return { frame: `${Math.round(r.width)}x${Math.round(r.height)}`, ratio: +(r.width / r.height).toFixed(4), objectFit: getComputedStyle(i).objectFit, filter: getComputedStyle(i).filter, loading: i.getAttribute('loading'), sizes: i.getAttribute('sizes'), alt: i.alt, current: i.currentSrc.split('/').pop() }; });
    if (dsf !== 2) { const buf = await (await p.$('.cartonase-foto')).screenshot(); await sharp(buf).webp({ quality: 85 }).toFile(`${OUT}/poza-${w}.webp`); }
    R[`poza@${w}dsf${dsf}`] = { ...foto, cereriLaIncarcare: laIncarcare, distantaSubViewportPx: distanta, descarcat: got };
    await ctx.close();
  }

  fs.writeFileSync(`${OUT}/cardsverify.json`, JSON.stringify(R, null, 1)); await b.close();
})();
