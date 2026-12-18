/**
 * V12 pentru „Trage un cartonaș” (homepage): tastatură, mouse, Escape, aria, fără JS, reduced motion.
 *   node docs/redesign-etapa-2/deck-check.cjs <url-homepage>   (ex. http://localhost:4702/roxana-elena-badila/)
 */
const { chromium } = require('playwright');
const URL = process.argv[2];
let fail = 0;
const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) fail++; };

(async () => {
  const b = await chromium.launch();
  // ── cu JS
  for (const W of [375, 1440]) {
    const p = await b.newPage({ viewport: { width: W, height: 900 } });
    await p.goto(URL, { waitUntil: 'networkidle' });
    const st = () => p.evaluate(() => {
      const btns = [...document.querySelectorAll('[data-deck] h3 > button')];
      const backs = [...document.querySelectorAll('[data-deck] .deck-back')];
      return {
        n: btns.length,
        exp: btns.map((x) => x.getAttribute('aria-expanded')),
        ctrl: btns.every((x, i) => x.getAttribute('aria-controls') === backs[i].id),
        vis: backs.map((x) => getComputedStyle(x).display !== 'none'),
        inert: backs.map((x) => x.inert),
        cloth: getComputedStyle(document.querySelector('.deck-cloth')).display !== 'none',
        live: document.querySelector('[data-anunt]').textContent,
        focus: document.activeElement?.closest('[data-deck-item]')?.dataset.title || null,
      };
    });
    let s = await st();
    ok(s.n === 5 && s.ctrl, `${W}px: 5 butoane h3 > button, aria-controls spre gândul lor`);
    ok(s.exp.join() === 'false,true,false,false,false' && s.vis.join() === 'false,true,false,false,false' && !s.cloth, `${W}px: la încărcare e deschis doar „Dor de casă”, fără pânza cu fața în jos`);
    ok(s.inert.join() === 'true,false,true,true,true', `${W}px: gândurile închise sunt inert`);
    await p.locator('[data-deck] h3 > button').nth(0).click();
    s = await st();
    ok(s.exp.join() === 'true,false,false,false,false' && s.vis.join() === 'true,false,false,false,false', `${W}px: click pe 01 → doar 01 deschis`);
    ok(s.live.startsWith('Copleșire:'), `${W}px: aria-live anunță „${s.live.slice(0, 40)}…”`);
    await p.locator('[data-deck] h3 > button').nth(0).click();
    s = await st();
    ok(s.exp.every((x) => x === 'false') && s.vis.every((x) => !x) && s.cloth && s.live === '', `${W}px: click din nou pe 01 → pus înapoi, pânza cu fața în jos vizibilă`);
    await p.locator('[data-deck] h3 > button').nth(2).focus();
    await p.keyboard.press('Enter');
    s = await st();
    ok(s.exp[2] === 'true' && s.vis[2], `${W}px: Enter pe 03 → 03 deschis`);
    await p.keyboard.press('ArrowRight');
    s = await st();
    ok(s.focus === 'Un gol pe care nu-l pot numi', `${W}px: săgeata dreapta mută focusul pe 04`);
    await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft');
    s = await st();
    ok(s.focus === 'Nu sunt destul', `${W}px: săgețile se rotesc (din 04, de 4 ori stânga → 05)`);
    await p.keyboard.press('Escape');
    s = await st();
    ok(s.exp.every((x) => x === 'false') && s.focus === 'Nopți fără somn', `${W}px: Escape închide 03 și întoarce focusul pe butonul lui`);
    await p.keyboard.press(' ');
    s = await st();
    ok(s.exp[2] === 'true', `${W}px: Space redeschide 03`);
    const link = await p.evaluate(() => [...document.querySelectorAll('.deck-back.is-open a')].map((a) => a.getAttribute('href')));
    ok(link.length === 1 && /\/roxana-elena-badila\/blog\/ce-este-terapia-cognitiv-comportamentala\/$/.test(link[0]), `${W}px: link-ul cartonașului 03: ${link[0]}`);
    // meniul (script extern) și reveal
    const reveal = await p.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((e) => e.dataset.reveal === 'shown' || e.dataset.reveal === 'pending').length);
    ok(reveal > 0, `${W}px: scriptul de reveal (fișier separat) a rulat (${reveal} elemente)`);
    if (W === 375) {
      const tog = p.locator('[data-site-menu-btn]');
      await tog.click();
      ok((await tog.getAttribute('aria-expanded')) === 'true', '375px: meniul mobil se deschide (script separat)');
      await p.keyboard.press('Escape');
      ok((await tog.getAttribute('aria-expanded')) === 'false', '375px: Escape închide meniul');
    }
    await p.close();
  }
  // ── reduced motion: fără animația de tragere
  {
    const ctx = await b.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(URL, { waitUntil: 'networkidle' });
    await p.locator('[data-deck] h3 > button').nth(0).click();
    const d = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.deck-back.is-open')).animationDuration));
    ok(d <= 0.0001, `reduced motion: animația cartonașului tras durează ${d}s`);
    await ctx.close();
  }
  // ── fără JS
  {
    const ctx = await b.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(URL, { waitUntil: 'networkidle' });
    const s = await p.evaluate(() => ({
      btn: document.querySelectorAll('[data-deck] button').length,
      h3: document.querySelectorAll('[data-deck] h3').length,
      vis: [...document.querySelectorAll('.deck-back')].map((x) => getComputedStyle(x).display !== 'none'),
      cloth: getComputedStyle(document.querySelector('.deck-cloth')).display !== 'none',
    }));
    ok(s.btn === 0 && s.h3 === 5, 'fără JS: 5 titluri h3, niciun buton fără efect');
    ok(s.vis.every(Boolean) && !s.cloth, 'fără JS: toate cele 5 gânduri vizibile, fără pânza decorativă');
    await ctx.close();
  }
  await b.close();
  console.log(fail ? `\n✗ deck-check: ${fail} problemă(e)` : '\n✓ deck-check: toate verificările trec');
  process.exit(fail ? 1 : 0);
})();
