/**
 * Verificările din browser pentru paginile mutate (etapa 2): V3 fără JS, V4 axe, D24 (overflow
 * orizontal și cuvinte rupte la 320/375 px), plus capturi ale primului ecran.
 *
 *   AXE=/cale/axe.min.js node docs/redesign-etapa-2/page-check.cjs <dist> <pagina> [<pagina>…]
 *
 * Exit 1 la orice problemă: H1 invizibil, conținut ascuns fără JS, footer / 112 invizibile,
 * overflow orizontal, cuvânt rupt pe două rânduri în h1–h3 / .lead, încălcare axe.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const sharp = require(path.join(process.cwd(), 'node_modules', 'sharp'));

const DIST = path.resolve(process.argv[2]);
const PAGES = process.argv.slice(3);
const AXE = process.env.AXE ? fs.readFileSync(process.env.AXE, 'utf8') : null;
const OUT = path.join(__dirname, 'capturi');
const BASE = '/roxana-elena-badila';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon', '.avif': 'image/avif', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.JPG': 'image/jpeg' };
fs.mkdirSync(OUT, { recursive: true });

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

const PROBE = () => {
  const eff = (el) => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return o; };
  const h1 = document.querySelector('h1');
  const footer = document.querySelector('footer');
  const note = footer && [...footer.querySelectorAll('p')].find((p) => /112/.test(p.textContent));
  // Cuvinte rupte: un cuvânt (secvență fără spațiu) ale cărui dreptunghiuri sunt pe mai multe rânduri.
  const broken = [];
  for (const el of document.querySelectorAll('h1, h2, h3, .lead')) {
    if (!el.getClientRects().length) continue;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const re = /\S+/g; let m;
      while ((m = re.exec(n.data))) {
        const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        const tops = new Set([...r.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top)));
        if (tops.size < 2) continue;
        // Unde se rupe? Primul caracter de pe rândul următor.
        const w = m[0]; let at = -1, top0 = null;
        for (let k = 0; k < w.length; k++) {
          const c = document.createRange(); c.setStart(n, m.index + k); c.setEnd(n, m.index + k + 1);
          const q = [...c.getClientRects()].find((x) => x.width > 0); if (!q) continue;
          const t = Math.round(q.top); if (top0 === null) top0 = t; else if (t !== top0) { at = k; break; }
        }
        // Permis: ruperea DUPĂ cratima unui compus cu ambele părți de cel puțin 5 litere.
        const left = w.slice(0, at), right = w.slice(at), L = (s) => s.replace(/[^\p{L}]/gu, '').length;
        const ok = at > 0 && left.endsWith('-') && L(left.split('-').slice(-2, -1)[0] || '') >= 5 && L(right.split('-')[0]) >= 5;
        if (!ok) broken.push(`${el.tagName.toLowerCase()}: „${left}|${right}”`);
      }
    }
  }
  return {
    h1: h1 ? { text: h1.textContent.trim().replace(/\s+/g, ' ').slice(0, 70), opacity: eff(h1) } : null,
    hidden: [...document.querySelectorAll('.reveal, [data-reveal]')].filter((e) => eff(e) < 0.99).length,
    footer: !!footer && eff(footer) > 0.99 && getComputedStyle(footer).display !== 'none',
    urgenta: !!note && eff(note) > 0.99,
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    broken,
  };
};

(async () => {
  await new Promise((r) => server.listen(0, r));
  const port = server.address().port;
  const url = (p) => `http://localhost:${port}${BASE}${p}`;
  const b = await chromium.launch();
  const R = {};
  const problems = [];
  for (const p of PAGES) {
    const slug = p.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'acasa';
    R[p] = {};
    for (const js of [false, true]) {
      for (const w of [320, 375, 1440]) {
        const ctx = await b.newContext({ javaScriptEnabled: js, viewport: { width: w, height: 900 } });
        const page = await ctx.newPage();
        await page.goto(url(p), { waitUntil: js ? 'networkidle' : 'load' });
        await page.evaluate(() => document.fonts.ready);
        if (js) { // ca reveal-ul să fi rulat pe tot: derulare până jos și înapoi
          await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } window.scrollTo(0, 0); });
          await page.waitForTimeout(1100);
        }
        const r = await page.evaluate(PROBE);
        const key = `${js ? 'js' : 'fara-js'} ${w}`;
        R[p][key] = r;
        const tag = `${p} (${key})`;
        if (!r.h1 || r.h1.opacity < 0.99) problems.push(`${tag}: H1 invizibil`);
        if (r.hidden) problems.push(`${tag}: ${r.hidden} element(e) ascunse`);
        if (!r.footer || !r.urgenta) problems.push(`${tag}: footer sau mesajul 112 invizibil`);
        if (r.overflowX > 0) problems.push(`${tag}: overflow orizontal ${r.overflowX}px`);
        if (r.broken.length) problems.push(`${tag}: cuvinte rupte ${r.broken.join(', ')}`);
        if (js && (w === 375 || w === 1440)) {
          await page.screenshot({ path: path.join(OUT, `${slug}-${w}.png`) });
          await sharp(path.join(OUT, `${slug}-${w}.png`)).webp({ quality: 70 }).toFile(path.join(OUT, `${slug}-${w}.webp`));
          fs.unlinkSync(path.join(OUT, `${slug}-${w}.png`));
          if (AXE) {
            await page.evaluate(AXE);
            const v = await page.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.map((x) => ({ id: x.id, impact: x.impact, nodes: x.nodes.length, target: x.nodes[0] && x.nodes[0].target.join(' ') })));
            R[p][`axe ${w}`] = v;
            for (const x of v) problems.push(`${p} axe ${w}: ${x.id} (${x.impact}, ${x.nodes} noduri, ex. ${x.target})`);
          }
        }
        if (!js && w === 375) {
          await page.screenshot({ path: path.join(OUT, `${slug}-fara-js-375.png`), fullPage: true });
          // WebP are limita de 16383 px pe înălțime; paginile mai lungi ies JPEG.
          const img = sharp(path.join(OUT, `${slug}-fara-js-375.png`)).resize({ width: 375 });
          const { height } = await sharp(path.join(OUT, `${slug}-fara-js-375.png`)).metadata();
          R[p]['înălțime fără JS 375'] = height;
          if (height > 16383) await img.jpeg({ quality: 60 }).toFile(path.join(OUT, `${slug}-fara-js-375.jpg`));
          else await img.webp({ quality: 60 }).toFile(path.join(OUT, `${slug}-fara-js-375.webp`));
          fs.unlinkSync(path.join(OUT, `${slug}-fara-js-375.png`));
        }
        await ctx.close();
      }
    }
  }
  await b.close();
  server.close();
  fs.writeFileSync(path.join(__dirname, 'page-check.json'), JSON.stringify(R, null, 1));
  for (const [p, r] of Object.entries(R)) {
    const k = r['fara-js 375'];
    console.log(`${p}  H1 „${k.h1 && k.h1.text}” · ascunse fără JS ${k.hidden} · overflow 320/375: ${r['fara-js 320'].overflowX}/${k.overflowX} px · cuvinte rupte ${[...new Set(Object.values(r).flatMap((x) => x.broken || []))].length} · axe ${AXE ? (r['axe 375'].length + r['axe 1440'].length) : 'n/a'}`);
  }
  if (problems.length) { console.log(`\n✗ page-check: ${problems.length} problemă(e)\n  ${problems.join('\n  ')}`); process.exit(1); }
  console.log(`\n✓ page-check: ${PAGES.length} pagin(i), 320/375/1440 px, cu și fără JS: fără conținut ascuns, fără overflow, fără cuvinte rupte${AXE ? ', axe 0' : ''}`);
})();
