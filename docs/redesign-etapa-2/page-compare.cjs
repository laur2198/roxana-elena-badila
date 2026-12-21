/**
 * Compară faptele a două build-uri (page-facts.cjs): V6 JSON-LD, V7 meta/OG + unicitate,
 * V8 canonical și lista de pagini, V9 textul vizibil (diff pe cuvinte, în <main>).
 *
 *   node docs/redesign-etapa-2/page-compare.cjs baza-facts.json acum-facts.json [--allow=fisier.json]
 *
 * --full: segmentele de text întregi (altfel trunchiate la 160 de caractere).
 * --allow: diferențele intenționate, { "/pagina/": { "main": ["text adăugat", "-text scos"], "meta": {...}, "footer": [...] } };
 * orice altă diferență de meta/canonical/JSON-LD sau de text = eșec (exit 1).
 */
const fs = require('fs');
const [A, B] = process.argv.slice(2, 4).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const allowArg = process.argv.find((a) => a.startsWith('--allow='));
const FULL = process.argv.includes('--full'); // segmentele întregi, pentru permise.json
const ALLOW = allowArg ? JSON.parse(fs.readFileSync(allowArg.slice(8), 'utf8')) : {};
const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
const J = (v) => JSON.stringify(canon(v));

/** Diff pe cuvinte (LCS); întoarce segmentele adăugate (+) și scoase (-). */
function wordDiff(a, b) {
  const x = a.split(' '), y = b.split(' ');
  const n = x.length, m = y.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = x[i] === y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = []; let i = 0, j = 0, cur = null;
  const push = (s, w) => { if (!cur || cur.s !== s) { cur = { s, w: [] }; out.push(cur); } cur.w.push(w); };
  while (i < n && j < m) { if (x[i] === y[j]) { cur = null; i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) push('-', x[i++]); else push('+', y[j++]); }
  while (i < n) push('-', x[i++]);
  while (j < m) push('+', y[j++]);
  return out.map((o) => `${o.s}${o.w.join(' ')}`);
}

let fail = 0;
const report = [];
const pagesA = Object.keys(A), pagesB = Object.keys(B);
// Paginile noi permise (etapa 3): ALLOW._noi = ["/servicii/…/"].
const missing = pagesA.filter((p) => !B[p]), extra = pagesB.filter((p) => !A[p] && !(ALLOW._noi || []).includes(p));
if ((ALLOW._noi || []).length) report.push(`· pagini noi permise: ${(ALLOW._noi || []).filter((p) => B[p]).join(', ')}`);
if (missing.length || extra.length) { fail++; report.push(`✗ lista de pagini diferă: lipsă ${JSON.stringify(missing)}, în plus ${JSON.stringify(extra)}`); }

for (const p of pagesA.filter((q) => B[q])) {
  const a = A[p], b = B[p];
  // Diferențele de header/footer valabile pe orice pagină mutată stau sub cheia "*".
  const star = b.layout === 'site' ? ALLOW['*'] || {} : {};
  // Etapa 3 (D36): o pagină al cărei conținut e înlocuit de v3 se verifică cu docs/redesign-etapa-3/v3-text-check.py.
  if ((ALLOW[p] || {}).replaced) { report.push(`· ${p} [înlocuită: ${ALLOW[p].replaced}]`); continue; }
  const own = ALLOW[p] || {};
  const al = { ...own, header: [...(star.header || []), ...(own.header || [])], footer: [...(star.footer || []), ...(own.footer || [])] };
  const lines = [];
  // meta (inclusiv canonical)
  for (const k of new Set([...Object.keys(a.meta), ...Object.keys(b.meta)])) {
    if (a.meta[k] !== b.meta[k]) {
      const ok = al.meta && al.meta[k] === b.meta[k];
      lines.push(`${ok ? '·' : '✗'} meta ${k}: „${a.meta[k]}” → „${b.meta[k]}”${ok ? ' (permis)' : ''}`);
      if (!ok) fail++;
    }
  }
  if (J(a.ld) !== J(b.ld)) {
    const ok = al.ld === true;
    lines.push(`${ok ? '·' : '✗'} JSON-LD diferit${ok ? ' (permis)' : ''}`);
    if (!ok) fail++;
  }
  for (const part of ['main', 'header', 'footer']) {
    if (a[part] === b[part]) continue;
    const d = wordDiff(a[part], b[part]);
    const allowed = new Set(al[part] || []);
    for (const seg of d) {
      const ok = allowed.has(seg);
      lines.push(`${ok ? '·' : '✗'} ${part} ${FULL ? seg : seg.slice(0, 160)}${!FULL && seg.length > 160 ? '…' : ''}${ok ? ' (permis)' : ''}`);
      if (!ok) fail++;
    }
  }
  report.push(`${lines.length ? (lines.some((l) => l.startsWith('✗')) ? '✗' : '·') : '='} ${p} [${a.layout} → ${b.layout}]`);
  for (const l of lines) report.push(`    ${l}`);
}

// unicitate
for (const k of ['title', 'description', 'og:title', 'og:description', 'canonical', 'og:url']) {
  const seen = {};
  for (const p of pagesB) { const v = B[p].meta[k]; if (v == null) continue; (seen[v] ||= []).push(p); }
  for (const [v, ps] of Object.entries(seen)) if (ps.length > 1) { fail++; report.push(`✗ ${k} duplicat pe ${ps.join(', ')}: „${v}”`); }
}
console.log(report.join('\n'));
console.log(fail ? `\n✗ page-compare: ${fail} diferență(e) nepermisă(e)` : `\n✓ page-compare: ${pagesB.length} pagini; meta, canonical, JSON-LD și text identice cu baza (în afară de cele permise); fără title/description duplicate`);
process.exit(fail ? 1 : 0);
