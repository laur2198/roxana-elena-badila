/**
 * Instantaneu CSS + JS pentru fiecare pagină HTML din dist/ (în afară de dist/dev/).
 * Pentru fiecare pagină: foile de stil (href + sha256 al conținutului), scripturile externe
 * (src + sha256) și scripturile inline executabile (sha256). JSON-LD e ignorat.
 *
 *   node docs/redesign-etapa-1/assets-snapshot.cjs dist > snapshot.json
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const DIST = process.argv[2] || 'dist';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);
const walk = (d, o = []) => { for (const e of fs.readdirSync(d)) { const p = path.join(d, e); if (fs.statSync(p).isDirectory()) { if (path.relative(DIST, p) !== 'dev') walk(p, o); } else if (p.endsWith('.html')) o.push(p); } return o; };
const fileAt = (href) => path.join(DIST, href.replace(/^\/roxana-elena-badila\//, '/').replace(/^\//, ''));
const out = {};
for (const f of walk(DIST).sort()) {
  const html = fs.readFileSync(f, 'utf8');
  const css = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => ({ href: m[1].replace(/\.[A-Za-z0-9_-]{8}\.css$/, '.[hash].css'), sha: sha(fs.readFileSync(fileAt(m[1]))) }));
  const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => sha(m[1]));
  const ext = [...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)].map((m) => ({ src: m[1], sha: sha(fs.readFileSync(fileAt(m[1]))) }));
  const inline = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].filter((m) => !/\ssrc=/.test(m[1]) && !/ld\+json/.test(m[1])).map((m) => sha(m[2]));
  out[path.relative(DIST, f)] = { css, styles, ext, inline };
}
console.log(JSON.stringify(out, null, 1));
