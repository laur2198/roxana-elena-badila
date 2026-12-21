/**
 * Testul chestionarului (/chestionar/, etapa 3, pasul 6): D2 (confidențialitate, hidratare), D3 (criza fără telefon),
 * D4/D40 (criza și pentru copii), tastatura, focusul, axe pe fiecare pas, fără JS, reduced motion.
 *
 *   AXE=/cale/axe.min.js node docs/redesign-etapa-3/quiz-check.cjs <dist>
 *
 * Serverul local trimite CSP-ul din dist/_headers (același ca pe Cloudflare), ca hidratarea să fie testată sub CSP.
 * Confidențialitatea: toate cererile se înregistrează de la început; după încărcare (după hidratare) nu are voie să
 * plece NICIO cerere, iar cele de la încărcare trebuie să fie doar fișiere statice de pe același server (GET).
 * După fiecare pas: URL-ul neschimbat, localStorage/sessionStorage goale, fără cookie-uri.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const DIST = path.resolve(process.argv[2] || 'dist');
const AXE = process.env.AXE ? fs.readFileSync(process.env.AXE, 'utf8') : null;
const BASE = '/roxana-elena-badila';
const PAGE = `${BASE}/chestionar/`;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon', '.avif': 'image/avif', '.webp': 'image/webp', '.jpg': 'image/jpeg' };

// CSP-ul paginilor (regula `/roxana-elena-badila/*` din dist/_headers).
const headers = fs.readFileSync(path.join(DIST, '_headers'), 'utf8');
const CSP = (headers.match(new RegExp(`^${BASE}/\\*\\n(?:  .*\\n)*?  Content-Security-Policy: (.*)$`, 'm')) || [])[1];

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (!p.startsWith(BASE)) { res.statusCode = 404; return res.end(); }
  p = p.slice(BASE.length) || '/';
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
  res.setHeader('content-type', TYPES[path.extname(f)] || 'application/octet-stream');
  if (CSP && f.endsWith('.html')) res.setHeader('content-security-policy', CSP);
  fs.createReadStream(f).pipe(res);
});

let fail = 0;
const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) fail++; };

async function open(b, opts = {}) {
  const ctx = await b.newContext({ viewport: { width: opts.width || 375, height: 900 }, javaScriptEnabled: opts.js !== false, reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const requests = [];
  const violations = [];
  page.on('request', (r) => requests.push({ url: r.url(), method: r.method(), at: Date.now() }));
  page.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) violations.push(m.text()); });
  await page.goto(`${ORIGIN}${PAGE}`, { waitUntil: 'networkidle' });
  return { ctx, page, requests, violations };
}

async function privacy(t, label) {
  const s = await t.page.evaluate(() => ({ href: location.href, ls: localStorage.length, ss: sessionStorage.length, cookie: document.cookie }));
  const cookies = await t.ctx.cookies();
  const clean = s.href === `${ORIGIN}${PAGE}` && s.ls === 0 && s.ss === 0 && s.cookie === '' && cookies.length === 0;
  if (!clean) ok(false, `${label}: URL/storage/cookie-uri ${JSON.stringify(s)} cookies=${cookies.length}`);
  return clean;
}

async function axe(page, label) {
  if (!AXE) return;
  // Pasul nou intră cu o animație de opacitate (450 ms): contrastul se măsoară după ea.
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
  await page.evaluate(AXE);
  const v = await page.evaluate(async () => (await axe.run(document.querySelector('[data-testid="quiz"]'), { resultTypes: ['violations'] })).violations.map((x) => `${x.id} (${x.nodes[0]?.target.join(' ')})`));
  ok(v.length === 0, `axe ${label}${v.length ? ': ' + v.join(', ') : ''}`);
}

const q = (page) => ({
  heading: () => page.evaluate(() => document.querySelector('[data-testid="quiz"] h2')?.textContent),
  // Focusul se mută într-un efect, după desenare: se așteaptă cel mult o secundă.
  focusIsHeading: () => page.waitForFunction(() => document.activeElement?.tagName === 'H2' && !!document.activeElement.closest('[data-testid="quiz"]'), null, { timeout: 1000 }).then(() => true, () => false),
  choose: async (label) => { await page.locator('[data-testid="quiz"] label', { hasText: label }).first().click(); await page.waitForTimeout(50); },
  next: async () => { await page.locator('[data-testid="quiz"] button[type="submit"]').click(); await page.waitForTimeout(50); },
});

let ORIGIN;
(async () => {
  await new Promise((r) => server.listen(0, r));
  ORIGIN = `http://localhost:${server.address().port}`;
  const b = await chromium.launch();

  // ── HTML-ul static: controale dezactivate, formular fără action, noscript, fără telefonul Roxanei în pagină.
  const html = fs.readFileSync(path.join(DIST, 'chestionar', 'index.html'), 'utf8');
  const island = html.slice(html.indexOf('<astro-island'), html.indexOf('</astro-island>'));
  ok(/<fieldset[^>]*\bdisabled/.test(island) && /<button[^>]*type="submit"[^>]*\bdisabled|<button[^>]*\bdisabled[^>]*type="submit"/.test(island), 'HTML static: fieldset-ul și butonul de trimitere sunt disabled până la hidratare (D2)');
  ok(!/<form[^>]*\baction=/.test(island) && !/<form[^>]*\bmethod=/.test(island), 'HTML static: formularul nu are action/method');
  ok(/<noscript>[\s\S]*href="[^"]*\/contact\/"[\s\S]*<\/noscript>/.test(html), '<noscript> cu link spre /contact/');
  const props = (island.match(/props="([^"]*)"/) || [])[1] || '';
  ok(!/quote|author|thought|intro|faq|meta|steps/i.test(props.replace(/&quot;/g, '"').replace(/"(slug|title|text|format|kind|label|value|services|cards|id|firstStep|approach|safetyNote|cardsDisclaimer|evidence|groups|lead|items|footnote|ctaLabel|data)"/g, '')), 'props-urile insulei: doar proiecțiile minime (D2)');
  ok(!/tel:(?!112)/.test(html), 'fără link tel: în afară de 112 pe pagină (D3)');
  ok(!!CSP, 'CSP-ul din dist/_headers e aplicat de serverul de test');

  // ── Fără JS
  {
    const t = await open(b, { js: false });
    const s = await t.page.evaluate(() => ({ ns: !!document.querySelector('noscript'), disabled: document.querySelector('[data-testid="quiz"] button[type="submit"]').disabled, h1: document.querySelector('h1').textContent }));
    ok(s.disabled, 'fără JS: butonul „Continuă” e dezactivat (nimic nu se poate trimite)');
    // Controalele dezactivate nu primesc focus, deci nici Enter nu poate trimite formularul.
    const enabled = await t.page.evaluate(() => document.querySelectorAll('[data-testid="quiz"] input:enabled, [data-testid="quiz"] button:enabled').length);
    ok(enabled === 0, `fără JS: niciun input sau buton activ în chestionar (${enabled}), deci nicio trimitere nativă`);
    await t.ctx.close();
  }

  // ── Drumul complet (adult), cu tastatura la primul pas
  for (const width of [375, 1440]) {
    const t = await open(b, { width });
    const { page } = t;
    const quiz = q(page);
    await page.waitForSelector('[data-testid="quiz"][data-ready="true"]');
    const loadDone = Date.now();
    ok(t.violations.length === 0, `${width}px: nicio încălcare CSP la încărcare${t.violations.length ? ': ' + t.violations[0] : ''}`);
    ok(await page.evaluate(() => !document.querySelector('[data-testid="quiz"] button[type="submit"]').disabled), `${width}px: după hidratare butonul e activ`);
    await axe(page, `${width}px pasul 1`);

    // validare
    await quiz.next();
    ok(await page.locator('[data-testid="quiz"] [role="alert"]').textContent() === 'Alege un răspuns ca să mergi mai departe.', `${width}px: fără răspuns → mesaj role=alert`);

    // tastatura: focus pe primul radio, săgeată jos → al doilea, săgeată sus → primul, Enter → pasul 2
    await page.locator('[data-testid="quiz"] input[type="radio"]').first().focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    const checked = await page.evaluate(() => document.querySelector('[data-testid="quiz"] input[type="radio"]:checked')?.value);
    ok(checked === 'adult', `${width}px: săgețile schimbă alegerea (${checked})`);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    ok((await quiz.heading()) === 'Cu ce te confrunți?' && (await quiz.focusIsHeading()), `${width}px: Enter → pasul 2, focusul pe titlul nou`);
    ok((await page.locator('[aria-live="polite"]').textContent()) === 'Întrebarea 2 din 5', `${width}px: aria-live anunță „Întrebarea 2 din 5”`);
    await privacy(t, `${width}px pasul 2`);
    await axe(page, `${width}px pasul 2`);

    // „Nu știu” stă singur
    await quiz.choose('Îngrijorare sau anxietate');
    await quiz.choose('Altceva sau nu știu exact');
    let sel = await page.evaluate(() => [...document.querySelectorAll('[data-testid="quiz"] input:checked')].map((i) => i.value));
    ok(sel.join() === 'nu-stiu', `${width}px: „Altceva sau nu știu exact” le scoate pe celelalte (${sel})`);
    await quiz.choose('Îngrijorare sau anxietate');
    await quiz.choose('Somn greu, nopți fără somn');
    sel = await page.evaluate(() => [...document.querySelectorAll('[data-testid="quiz"] input:checked')].map((i) => i.value));
    ok(sel.join() === 'anxietate,somn', `${width}px: alegerile multiple (${sel})`);
    await quiz.next();
    await quiz.choose('De câteva luni');
    await quiz.next();
    await quiz.choose('Destul de mult');
    await quiz.next();
    await quiz.choose('Online');
    await privacy(t, `${width}px pasul 5`);
    await axe(page, `${width}px pasul 5`);
    await quiz.next();
    await page.waitForSelector('[data-testid="quiz-result"]');
    const r = await page.evaluate(() => {
      const el = document.querySelector('[data-testid="quiz-result"]');
      return { text: el.textContent, links: [...el.querySelectorAll('a')].map((a) => a.getAttribute('href')) };
    });
    ok(r.text.includes('Anxietate') && r.text.includes('Insomnie') && r.text.includes('Din cartonașul „Nopți fără somn”') && r.text.includes('Acest chestionar nu pune un diagnostic'), `${width}px: rezultatul: dovezile (Anxietate, Insomnie), primul pas din „Nopți fără somn”, „nu pune un diagnostic”`);
    ok(r.links.includes(`${BASE}/servicii/psihoterapie-individuala/`) && r.links.includes(`${BASE}/servicii/consiliere-psihologica/`) && r.links.includes(`${BASE}/contact/`), `${width}px: rezultatul trimite la serviciile pentru adulți și la /contact/`);
    ok(await quiz.focusIsHeading(), `${width}px: focusul pe titlul rezultatului`);
    await privacy(t, `${width}px rezultat`);
    await axe(page, `${width}px rezultat`);
    await page.locator('[data-testid="quiz-result"] button', { hasText: 'Refă chestionarul' }).click();
    ok((await quiz.heading()) === 'Pentru cine cauți sprijin?' && !(await page.evaluate(() => document.querySelector('[data-testid="quiz"] input:checked'))), `${width}px: „Refă chestionarul” → pasul 1, fără răspunsuri păstrate`);

    // După încărcare: doar fișiere statice cu hash (fonturi încărcate leneș, ex. Fraunces italic în rezultat): GET, același
    // server, /_astro/, fără query. Orice altceva (inclusiv o cerere spre pagină) ar putea purta răspunsuri.
    const after = t.requests.filter((x) => x.at > loadDone);
    const bad = after.filter((x) => x.method !== 'GET' || !x.url.startsWith(`${ORIGIN}${BASE}/_astro/`) || x.url.includes('?') || !/\.(woff2|js|css|avif|webp|jpg|svg)$/.test(x.url));
    ok(bad.length === 0, `${width}px: după încărcare, nicio cerere care poate purta date (${after.length} fișiere statice: ${after.map((x) => x.url.split('/').pop()).join(', ') || '—'})`);
    const foreign = t.requests.filter((x) => !x.url.startsWith(`${ORIGIN}${BASE}/`) || x.method !== 'GET');
    ok(foreign.length === 0, `${width}px: la încărcare, doar GET-uri spre fișiere de pe același server (${t.requests.length} cereri)`);
    await t.ctx.close();
  }

  // ── Drumurile de criză: fiecare public, panoul potrivit, doar 112 (D3), întoarcerea
  const CRISIS = [
    ['Pentru mine (adult)', 'Am gânduri de a-mi face rău', 'self', 'Nu ești singur(ă) cu asta.'],
    ['Sunt părinte și vreau sprijin pentru mine, ca părinte', 'Am gânduri de a-mi face rău', 'self', 'Nu ești singur(ă) cu asta.'],
    ['Pentru adolescentul meu (13–18 ani)', 'Are gânduri de a-și face rău', 'teen', 'Nu sunteți singuri cu asta.'],
    ['Pentru copilul meu', 'Are gânduri de a-și face rău sau vorbește despre asta', 'child', 'Nu sunteți singuri cu asta.'],
  ];
  for (const [who, option, variant, title] of CRISIS) {
    const t = await open(b, {});
    const { page } = t;
    const quiz = q(page);
    await page.waitForSelector('[data-testid="quiz"][data-ready="true"]');
    await quiz.choose(who);
    await quiz.next();
    await quiz.choose(option);
    await page.waitForSelector('[data-testid="quiz-crisis"]');
    await page.waitForTimeout(100);
    const c = await page.evaluate(() => {
      const el = document.querySelector('[data-testid="quiz-crisis"]');
      return { variant: el.dataset.variant, h: el.querySelector('h2').textContent, tels: [...el.querySelectorAll('a[href^="tel:"]')].map((a) => a.getAttribute('href')), text: el.textContent };
    });
    ok(c.variant === variant && c.h === title && (await quiz.focusIsHeading()), `criză „${who}”: panoul „${variant}” apare imediat, focusul pe „${title}”`);
    ok(c.tels.join() === 'tel:112', `criză „${who}”: singurul număr e 112 (D3)`);
    if (variant === 'child') ok(c.text.includes('Când copilul tău are gânduri de a-și face rău'), 'criză copil: textul spune „copilul tău” (D40)');
    await axe(page, `criza ${variant}`);
    await privacy(t, `criza ${variant}`);
    await page.locator('[data-testid="quiz-crisis"] button', { hasText: 'Înapoi la întrebare' }).click();
    await page.waitForSelector('[data-testid="quiz"] input[type="checkbox"]');
    ok(!!(await page.$('[data-testid="quiz"] input[type="checkbox"]')) && (await quiz.focusIsHeading()), `criză „${who}”: „Înapoi la întrebare” → pasul 2`);
    // Cu opțiunea încă bifată, „Continuă” duce din nou la panou, nu la pasul 3.
    await quiz.next();
    ok(!!(await page.$('[data-testid="quiz-crisis"]')), `criză „${who}”: cu opțiunea bifată, „Continuă” readuce panoul, nu continuă spre rezultat`);
    await t.ctx.close();
  }

  // ── Copil: rezultatul și formatul pentru copii
  {
    const t = await open(b, {});
    const { page } = t;
    const quiz = q(page);
    await page.waitForSelector('[data-testid="quiz"][data-ready="true"]');
    await quiz.choose('Pentru copilul meu');
    await quiz.next();
    await quiz.choose('Dificultăți la școală');
    await quiz.next();
    await quiz.choose('De câteva săptămâni');
    await quiz.next();
    await quiz.choose('Puțin');
    await quiz.next();
    await quiz.choose('Nu știu încă');
    await quiz.next();
    const text = await page.locator('[data-testid="quiz-result"]').textContent();
    ok(text.includes('Dificultăți legate de școală') && text.includes('orientare școlară (CES)') && text.includes('Evaluarea e recomandată față în față, în Brașov.') && text.includes('Cu copiii lucrez în Brașov, față în față'), 'copil, școală: dovada, nota de evaluare și formatul pentru copii');
    await t.ctx.close();
  }

  // ── Reduced motion
  {
    const t = await open(b, { reduced: true });
    const { page } = t;
    const quiz = q(page);
    await page.waitForSelector('[data-testid="quiz"][data-ready="true"]');
    ok(!(await page.$('.quiz-step')), 'la încărcare: fără animație de intrare');
    await quiz.choose('Pentru mine (adult)');
    await quiz.next();
    const d = await page.evaluate(() => getComputedStyle(document.querySelector('.quiz-step')).animationDuration);
    ok(parseFloat(d) < 0.001, `reduced motion: tranziția dintre pași durează ${d}`);
    await t.ctx.close();
  }

  await b.close();
  server.close();
  console.log(fail ? `\n✗ quiz-check: ${fail} verificări picate` : '\n✓ quiz-check: toate verificările trec');
  process.exit(fail ? 1 : 0);
})();
