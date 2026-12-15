/**
 * Verifică ierarhia titlurilor în fiecare pagină HTML din dist/:
 *   - exact un <h1>;
 *   - primul titlu din pagină e <h1>;
 *   - niciun salt în jos peste un nivel (h2 → h4, h3 → h5 etc.).
 * Urcarea oricâte niveluri e permisă (h4 → h2 închide o secțiune).
 *
 * Verifică HTML-ul static, adică ce citește un crawler și un cititor de ecran
 * înainte de JavaScript. Scripturile pot schimba outline-ul după încărcare
 * (cartonașele transformă h3-ul de pe față în <p>); asta se verifică separat,
 * în browser.
 *
 * Aspectul nu depinde de nivel: dacă un titlu trebuie să arate ca un nivel
 * diferit, primește o clasă (ex. h2.card-title = aspect de h3).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = 'dist';

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}

const problems = [];
let pages = 0;
let headings = 0;

for (const file of walk(DIST).sort()) {
  const rel = relative(DIST, file).split(sep).join('/');
  const html = readFileSync(file, 'utf8')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, '');
  const found = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({
    level: Number(m[1]),
    text: m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 50),
  }));
  pages++;
  headings += found.length;

  const h1 = found.filter((h) => h.level === 1).length;
  if (h1 !== 1) problems.push(`${rel}: ${h1} titluri <h1> (trebuie exact unul)`);
  if (found.length && found[0].level !== 1) {
    problems.push(`${rel}: primul titlu e <h${found[0].level}> „${found[0].text}”, nu <h1>`);
  }
  for (let i = 1; i < found.length; i++) {
    const a = found[i - 1];
    const b = found[i];
    if (b.level > a.level + 1) {
      problems.push(`${rel}: salt h${a.level} → h${b.level} („${a.text}” → „${b.text}”)`);
    }
  }
}

if (problems.length) {
  console.error(`\n✗ check-outline: ${problems.length} problemă(e) de ierarhie a titlurilor:\n`);
  for (const p of problems) console.error(`  ${p}`);
  console.error('\nSchimbă nivelul titlului și păstrează aspectul printr-o clasă.\n');
  process.exit(1);
}
console.log(`✓ check-outline: ${pages} pagini, ${headings} titluri, fără salturi, câte un <h1>`);
