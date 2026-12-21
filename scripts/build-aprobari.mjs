#!/usr/bin/env node
/**
 * Documentul de aprobare pentru Roxana (etapa 3 a portului, docs/redesign-port-etapa-3-plan.md §6).
 *
 *   node scripts/build-aprobari.mjs          — după `astro build`: verifică markerele și scrie dist/dev/aprobari/
 *   node scripts/build-aprobari.mjs --md     — scrie și docs/aprobari-roxana.md (lista versionată)
 *
 * Citește markerele `<Provizoriu>` din dist/**\/*.html:
 *   început: `<!-- [[PROVIZORIU: id]] -->` sau `<template data-pz="id">…</template>` (din Preact)
 *   sfârșit: `<!-- /provizoriu: id -->`      sau `<template data-pz-end="id"></template>`
 * și textul vizibil dintre ele. Markerele vechi, fără sfârșit, iau textul blocului care urmează.
 *
 * OPREȘTE build-ul (exit 1), pe orice branch, dacă:
 *   - un marker `draft:` / `blocker:` nu are sfârșit (textul n-ar putea fi aprobat);
 *   - același ID încadrează texte diferite pe pagini diferite (o aprobare ar acoperi două formulări).
 *
 * Pagina /dev/aprobari/ se scrie doar în afara producției (ca /dev/site/): `noindex`, fără link-uri spre ea,
 * exclusă din sitemap (filtrul /dev/ din astro.config.mjs). Bifele rămân doar în pagina deschisă; butonul
 * „Copiază răspunsurile” pune lista în clipboard. Nimic nu se trimite și nimic nu se salvează.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { isProductionBuild } from './build-env.mjs';
import { resolveSiteUrl } from './site-url.mjs';
import { siteConfig, PROVISIONAL } from '../src/site.config.ts';

const DIST = 'dist';
const SITE = resolveSiteUrl(process.env, siteConfig.urls);
const OUT_DIR = join(DIST, 'dev', 'aprobari');
const MD = 'docs/aprobari-roxana.md';
const writeMd = process.argv.includes('--md');

if (!existsSync(DIST)) {
  console.error('build-aprobari: lipsește dist/. Rulează întâi "astro build".');
  process.exit(1);
}

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { if (relative(DIST, p).replace(/\\/g, '/') !== 'dev') walk(p, out); }
    else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const BLOCK = /<\/?(?:p|h[1-6]|li|ul|ol|dt|dd|dl|div|section|article|figure|figcaption|blockquote|summary|details|br|tr|td|th)\b[^>]*>/gi;
/** Scoate elementele decorative (`aria-hidden="true"`) cu tot conținutul lor, inclusiv elementele imbricate. */
function stripHidden(html) {
  const open = /<([a-z][a-z0-9-]*)\b[^>]*\saria-hidden="true"[^>]*>/gi;
  let out = html;
  for (let m = open.exec(out); m; m = open.exec(out)) {
    const tag = m[1].toLowerCase();
    if (m[0].endsWith('/>')) { out = out.slice(0, m.index) + out.slice(m.index + m[0].length); open.lastIndex = m.index; continue; }
    const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
    re.lastIndex = m.index + m[0].length;
    let depth = 1, end = -1;
    for (let t = re.exec(out); t; t = re.exec(out)) {
      depth += t[1] ? -1 : 1;
      if (depth === 0) { end = t.index + t[0].length; break; }
    }
    if (end < 0) break;
    // Fără spațiu în loc: elementele decorative stau de obicei lipite de text (sublinierea din H1).
    out = out.slice(0, m.index) + out.slice(end);
    open.lastIndex = m.index;
  }
  return out;
}

function textOf(html) {
  return stripHidden(html)
    .replace(/<template[\s\S]*?<\/template>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]*\saria-hidden="true"[^>]*>[^<]*<\/[^>]+>/gi, ' ')
    .replace(BLOCK, ' ¶ ')
    .replace(/<[^>]+>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)
    .replace(/[ \t\r\n]+/g, ' ')
    .replace(/(?:\s*¶\s*)+/g, '\n')
    .trim();
}

const pageUrl = (file) => '/' + relative(DIST, file).replace(/\\/g, '/').replace(/index\.html$/, '').replace(/\.html$/, '');
const titleOf = (html) => textOf((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [, ''])[1]).replace(/\n/g, ' ') || '(fără H1)';

const START = /<!-- \[\[PROVIZORIU: ([^\]]*)\]\] -->|<template data-pz="([^"]*)">/g;
const errors = [];
const items = new Map(); // id → { id, text, pages: [{url, title}] }
const pages = [];

for (const file of walk(DIST)) {
  const html = readFileSync(file, 'utf8');
  const url = pageUrl(file);
  const page = { url, title: titleOf(html), ids: [] };
  START.lastIndex = 0;
  let m;
  while ((m = START.exec(html)) !== null) {
    const id = (m[1] ?? m[2]).trim();
    if (id.startsWith('config ')) continue; // câmpurile din config: secțiunea separată
    // Forma Preact (<template data-pz>[[PROVIZORIU: id]]</template>): textul începe după </template>, nu în el.
    let from = START.lastIndex;
    if (m[2] !== undefined) {
      const close = html.indexOf('</template>', from);
      if (close >= 0) from = close + '</template>'.length;
    }
    const ends = [`<!-- /provizoriu: ${id} -->`, `<template data-pz-end="${id}"></template>`];
    const endAt = Math.min(...ends.map((e) => { const i = html.indexOf(e, from); return i < 0 ? Infinity : i; }));
    let text;
    if (endAt !== Infinity) {
      const seg = html.slice(from, endAt);
      const note = seg.match(/<!-- pz-text: ([\s\S]*?) -->/);
      // Textul vizibil și, dacă există, nota invizibilă (description, destinația unui link).
      text = [textOf(seg.replace(/<!-- pz-text: [\s\S]*? -->/, '')), note && note[1].trim()].filter(Boolean).join(' · ');
    } else {
      if (/^(draft|blocker):/.test(id)) errors.push(`${url}: markerul „${id}” nu are sfârșit (<Provizoriu id="…">…</Provizoriu>)`);
      // Forma veche: textul primului bloc de după marker.
      const rest = html.slice(from, from + 6000);
      const block = rest.match(/<(p|h[1-6]|li|blockquote|figcaption|dd|ul|ol)\b[\s\S]*?<\/\1>/i);
      text = block ? textOf(block[0]) : '';
    }
    if (!items.has(id)) items.set(id, { id, text, pages: [] });
    const it = items.get(id);
    if (it.text !== text && /^(draft|blocker):/.test(id) && text && it.text) {
      errors.push(`„${id}” încadrează texte diferite: ${it.pages[0]?.url} vs ${url}`);
    }
    if (!it.pages.some((p) => p.url === url)) it.pages.push({ url, title: page.title });
    if (!page.ids.includes(id)) page.ids.push(id);
  }
  if (page.ids.length) pages.push(page);
}

if (errors.length) {
  console.error(`\n✗ build-aprobari: ${errors.length} problemă(e) cu markerele\n`);
  for (const e of errors) console.error(`  ${e}`);
  console.error('\nBuild oprit.\n');
  process.exit(1);
}

pages.sort((a, b) => a.url.localeCompare(b.url, 'ro'));
const kind = (id) => (id.startsWith('blocker:') ? 'blocker' : id.startsWith('draft:') ? 'draft' : 'vechi');
const configFields = PROVISIONAL;
const counts = { draft: 0, blocker: 0, vechi: 0 };
for (const it of items.values()) counts[kind(it.id)]++;
const summary = `${items.size} texte (${counts.draft} drafturi, ${counts.blocker} fapte de confirmat, ${counts.vechi} texte mai vechi, încă neconfirmate) pe ${pages.length} pagini`;

// Literele „[[” din textele aprobate nu trebuie să arate ca un placeholder nou în dist/.
const safeText = (t) => t.replace(/\[\[/g, '[ [').replace(/\]\]/g, '] ]');
const esc = (s) => safeText(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const para = (t) => t.split('\n').map((l) => `<p>${esc(l)}</p>`).join('');

if (!isProductionBuild()) {
  const firstPage = (id) => pages.find((p) => p.ids.includes(id))?.url;
  const sections = pages.map((p) => {
    const own = p.ids.filter((id) => firstPage(id) === p.url);
    const shared = p.ids.filter((id) => firstPage(id) !== p.url);
    const cards = own.map((id) => {
      const it = items.get(id);
      const also = it.pages.filter((x) => x.url !== p.url).map((x) => x.url);
      return `<li class="item ${kind(id)}" data-id="${esc(id)}">
  <h3>${kind(id) === 'blocker' ? 'De confirmat' : kind(id) === 'draft' ? 'Text nou' : 'Text de pe site, neconfirmat'} <code>${esc(id)}</code></h3>
  <div class="text">${para(it.text || '(text în afara paginii statice)')}</div>
  ${also.length ? `<p class="also">Apare și pe: ${also.map(esc).join(', ')}</p>` : ''}
  <label class="ok"><input type="checkbox"> ${kind(id) === 'blocker' ? 'Confirm' : 'Aprob'}</label>
  <label class="obs">Observații <textarea rows="2"></textarea></label>
</li>`;
    });
    return `<section><h2>${esc(p.title)} <small>${esc(p.url)}</small></h2>
${shared.length ? `<p class="also">Tot aici, aprobate o singură dată pe pagina unde apar prima dată: ${shared.map((id) => `<code>${esc(id)}</code>`).join(', ')}</p>` : ''}
${cards.length ? `<ol>${cards.join('\n')}</ol>` : ''}</section>`;
  });
  const cfg = configFields.map((f) => {
    const [path] = f.split(' — ');
    const value = path.split('.').reduce((o, k) => o?.[k], siteConfig);
    return `<li class="item vechi" data-id="config ${esc(path)}"><h3>Câmp din config <code>${esc(path)}</code></h3><div class="text">${para(String(value ?? ''))}</div><p class="also">${esc(f)}</p><label class="ok"><input type="checkbox"> Aprob</label><label class="obs">Observații <textarea rows="2"></textarea></label></li>`;
  });
  const html = `<!doctype html>
<html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><link rel="canonical" href="${SITE.root}dev/aprobari/"><title>Texte de aprobat · ${esc(siteConfig.identity.name)}</title>
<style>
body{margin:0;font:17px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;color:#2F4A3A;background:#FAF7F2}
main{max-width:46rem;margin:0 auto;padding:1.25rem}
h1{font-size:1.6rem;line-height:1.2;margin:.5rem 0}
h2{font-size:1.2rem;margin:2.25rem 0 .75rem;padding-top:1rem;border-top:2px solid #E3EAE1}
h2 small{display:block;font-size:.8rem;font-weight:400;color:#4F6858}
h3{font-size:.85rem;margin:0 0 .5rem;font-weight:600;color:#4F6858}
code{font-size:.8rem;background:#E3EAE1;padding:.05rem .35rem;border-radius:4px;word-break:break-all}
ol{list-style:none;padding:0;margin:0}
.item{background:#FFFDF9;border:1px solid #d9e1d7;border-radius:12px;padding:1rem;margin:0 0 1rem}
.item.blocker{border-color:#C81E78}
.text p{margin:.35rem 0}
.also{font-size:.85rem;color:#4F6858}
label{display:block;margin-top:.6rem}
.ok{font-weight:600}.ok input{transform:scale(1.4);margin-right:.5rem}
textarea{display:block;width:100%;box-sizing:border-box;margin-top:.25rem;font:inherit;border:1px solid #b8c6b5;border-radius:8px;padding:.4rem}
.bar{position:sticky;bottom:0;background:#FAF7F2;padding:.75rem 0;border-top:1px solid #d9e1d7}
button{font:inherit;font-weight:600;background:#C81E78;color:#fff;border:0;border-radius:999px;padding:.7rem 1.2rem}
#status{margin-left:.75rem;font-size:.9rem}
</style></head><body><main>
<h1>Texte de aprobat</h1>
<p>${esc(summary)}. Fiecare text e scris exact cum apare pe site. Bifează „Aprob” sau scrie o observație; la final, apasă „Copiază răspunsurile” și trimite lista (e-mail sau WhatsApp).</p>
<p class="also">Nimic din pagina asta nu se trimite și nu se salvează: bifele dispar când o închizi. Pagina e doar pe site-ul de test, nu pe cel public.</p>
${sections.join('\n')}
${cfg.length ? `<section><h2>Titulatura, din setările site-ului <small>apare pe toate paginile</small></h2><ol>${cfg.join('\n')}</ol></section>` : ''}
<div class="bar"><button type="button" id="copy">Copiază răspunsurile</button><span id="status" role="status"></span></div>
</main>
<script>
document.getElementById('copy').addEventListener('click', async () => {
  const lines = [...document.querySelectorAll('.item')].map((li) => {
    const ok = li.querySelector('input').checked ? 'APROB' : '—';
    const obs = li.querySelector('textarea').value.trim();
    return li.dataset.id + ': ' + ok + (obs ? ' · ' + obs : '');
  });
  const text = 'Texte de aprobat (' + new Date().toLocaleDateString('ro-RO') + ')\\n' + lines.join('\\n');
  const s = document.getElementById('status');
  try { await navigator.clipboard.writeText(text); s.textContent = 'Copiat. Lipește lista într-un mesaj.'; }
  catch { s.textContent = 'Nu am putut copia automat.'; }
});
</script>
</body></html>
`;
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(join(OUT_DIR, 'index.html'), html);
}

if (writeMd) {
  const lines = [
    '# Texte de aprobat (generat)',
    '',
    `> Generat de \`scripts/build-aprobari.mjs --md\` din markerele \`<Provizoriu>\` din dist/. Nu edita manual. ${summary}.`,
    '',
  ];
  for (const p of pages) {
    lines.push(`## ${p.title} (\`${p.url}\`)`, '');
    for (const id of p.ids) {
      const it = items.get(id);
      if (it.pages[0].url !== p.url) { lines.push(`- \`${id}\`: vezi ${it.pages[0].url}`); continue; }
      lines.push(`- [ ] \`${id}\``);
      for (const l of safeText(it.text || '(text în afara paginii statice)').split('\n')) lines.push(`  > ${l}`);
    }
    lines.push('');
  }
  writeFileSync(MD, lines.join('\n'));
}

console.log(`✓ build-aprobari: ${summary}${isProductionBuild() ? ' (producție: /dev/aprobari/ nu se generează)' : ' · /dev/aprobari/'}${writeMd ? ` · ${MD}` : ''}`);
