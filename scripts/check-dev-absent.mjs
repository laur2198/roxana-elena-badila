/**
 * D44: în build-ul de PRODUCȚIE nu există nimic din /dev/ (/dev/site/, /dev/componente/, /dev/aprobari/).
 * Excepția gărzii „cabinet” pentru documentul de aprobare (check-placeholders.mjs) se sprijină pe asta: pagina
 * există doar pe preview, cu noindex, în afara sitemap-ului.
 *
 * Producție: pică dacă dist/dev/ există, dacă sitemap-ul are vreun URL /dev/ sau dacă vreo pagină trimite spre /dev/.
 * În afara producției: doar confirmă că documentul de aprobare e acolo, exclus din sitemap.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { isProductionBuild, buildReason } from './build-env.mjs';

const DIST = 'dist';
const errors = [];

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const files = walk(DIST);
const sitemaps = files.filter((f) => /sitemap.*\.xml$/.test(f));
const devInSitemap = sitemaps.filter((f) => /\/dev\//.test(readFileSync(f, 'utf8')));

if (isProductionBuild()) {
  if (existsSync(join(DIST, 'dev'))) errors.push(`${DIST}/dev/ există în build-ul de producție`);
  for (const f of devInSitemap) errors.push(`${f}: conține un URL /dev/`);
  for (const f of files.filter((x) => x.endsWith('.html'))) {
    if (/href="[^"]*\/dev\//.test(readFileSync(f, 'utf8'))) errors.push(`${f}: link spre /dev/`);
  }
  if (errors.length) {
    console.error(`\n✗ check-dev-absent (producție: ${buildReason()}):\n${errors.map((e) => `  ${e}`).join('\n')}\n`);
    process.exit(1);
  }
  console.log('✓ check-dev-absent: producție, fără /dev/ în dist/, în sitemap sau în link-uri');
} else {
  if (devInSitemap.length) {
    console.error(`\n✗ check-dev-absent: /dev/ în sitemap (${devInSitemap.join(', ')})\n`);
    process.exit(1);
  }
  console.log(`✓ check-dev-absent: preview (/dev/ prezent: ${existsSync(join(DIST, 'dev')) ? 'da' : 'nu'}, exclus din sitemap)`);
}
