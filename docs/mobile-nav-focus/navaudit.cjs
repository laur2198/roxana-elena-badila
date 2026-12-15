// Inventar/verificare meniu: node navaudit.cjs <port> <out.json>
const { chromium } = require('playwright'); const fs = require('fs');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const URL = p => `http://localhost:${process.argv[2]}/roxana-elena-badila${p}`;
const desc = () => { const el = document.activeElement; if (!el || el === document.body) return null; const r = el.getBoundingClientRect();
  const inNav = !!el.closest('#navLinks'); const vis = r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && getComputedStyle(el).visibility !== 'hidden';
  return { el: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : ''), text: (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30), inNav, visible: vis }; };
async function tabSeq(p, max = 60) { const out = []; await p.evaluate(() => document.activeElement && document.activeElement.blur());
  for (let i = 0; i < max; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(40); const d = await p.evaluate(desc); if (!d) continue;
    if (out.length && out[0].el === d.el && out[0].text === d.text && i > 2) break; out.push(d); if (d.el.startsWith('a.') && d.text.startsWith('Psihoterapie online pentru')) break; }
  return out; }
async function axe(p, sel) { await p.evaluate(AXE); return p.evaluate(async (sel) => { const r = await axe.run(sel, { resultTypes: ['violations'] });
  return r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help, targets: v.nodes.slice(0, 3).map(n => n.target.join(' ')) })); }, sel); }
const state = () => { const b = document.getElementById('menuBtn'), n = document.getElementById('navLinks'), cs = getComputedStyle(n);
  return { btn: { 'aria-expanded': b.getAttribute('aria-expanded'), 'aria-controls': b.getAttribute('aria-controls'), 'aria-label': b.getAttribute('aria-label'), display: getComputedStyle(b).display },
    panel: { class: n.className, hidden: n.hidden, inert: n.inert, 'aria-hidden': n.getAttribute('aria-hidden'), visibility: cs.visibility, display: cs.display, transform: cs.transform, top: Math.round(n.getBoundingClientRect().top), bottom: Math.round(n.getBoundingClientRect().bottom) } }; };
(async () => { const b = await chromium.launch(); const R = {};
  // 390, JS activ
  { const p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.goto(URL('/'), { waitUntil: 'networkidle' });
    R.m_closed_state = await p.evaluate(state);
    R.m_closed_tab = await tabSeq(p);
    // arborele de accesibilitate: link-urile din panou expuse cu meniul închis?
    const snap = await p.locator('#navLinks').ariaSnapshot().catch(e => 'ERR ' + e.message); R.m_closed_aria = snap;
    R.m_closed_axe = await axe(p, 'nav.site-nav');
    // deschidere cu tastatura: focus pe buton, Enter
    await p.focus('#menuBtn'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    R.m_open_state = await p.evaluate(state); R.m_open_focus = await p.evaluate(desc);
    const seq = []; for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(40); seq.push(await p.evaluate(desc)); } R.m_open_tab = seq;
    await p.keyboard.press('Escape'); await p.waitForTimeout(300); R.m_after_esc_state = await p.evaluate(state); R.m_after_esc_focus = await p.evaluate(desc);
    await p.click('#menuBtn'); await p.waitForTimeout(300); R.m_open_axe = await axe(p, 'nav.site-nav');
    await p.close(); }
  // 390, fără JS
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false }); const p = await ctx.newPage(); await p.goto(URL('/'), { waitUntil: 'networkidle' });
    R.nojs_state = await p.evaluate(`(${state})()`).catch(e => 'ERR ' + e.message);
    R.nojs_links_visible = await p.evaluate(`[...document.querySelectorAll('#navLinks a')].map(a=>{const r=a.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}).filter(Boolean).length + '/' + document.querySelectorAll('#navLinks a').length`);
    await p.screenshot({ path: process.argv[3].replace('.json', '-nojs-390.png') }); await ctx.close(); }
  // 1440
  { const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(URL('/'), { waitUntil: 'networkidle' });
    R.d_state = await p.evaluate(state); R.d_tab = await tabSeq(p); R.d_axe = await axe(p, 'nav.site-nav'); await p.close(); }
  fs.writeFileSync(process.argv[3], JSON.stringify(R, null, 1)); await b.close(); })();
