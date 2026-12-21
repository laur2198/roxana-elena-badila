#!/usr/bin/env node
/**
 * Gardă de build. Scanează `dist/` și oprește build-ul dacă găsește regresii.
 *
 * Rulează automat după `astro build` (vezi package.json). Fiindcă
 * `withastro/action@v3` execută `npm run build`, garda blochează și DEPLOY-ul,
 * nu doar build-ul local.
 *
 * ─── PRODUCȚIE vs. RESTUL ─────────────────────────────────────────────────
 * Placeholderele `[[…]]` (texte provizorii, date necompletate) opresc build-ul
 * DOAR în producție. Pe celelalte branch-uri și local, aceeași listă apare ca
 * AVERTISMENT, iar build-ul trece, ca să se poată lucra cu texte provizorii.
 * Toate celelalte reguli (cabinet, GEO, sedile, contacte false) opresc build-ul
 * peste tot, mereu.
 *
 * Producție = oricare dintre:
 *   CF_PAGES_BRANCH=main                    Cloudflare Pages, branch-ul de producție
 *   GITHUB_ACTIONS=true + workflow de deploy deploy-ul activ (.github/workflows/
 *                                           deploy.yml: push pe main + rulare
 *                                           manuală, care publică orice branch)
 *   PRODUCTION_BUILD=1                      forțat manual (ex. verificare locală)
 *
 * Escape hatch:  ALLOW_PLACEHOLDERS=1 npm run build
 * (variabila se citește din mediu; nu e pusă inline în scriptul npm, fiindcă
 * sintaxa `VAR=1 cmd` nu funcționează în cmd.exe, iar `cross-env` ar fi o
 * dependență nouă)
 *
 * ─── LIMITARE CUNOSCUTĂ ───────────────────────────────────────────────────
 * `isLive` se citește din `src/site.config.ts` ca TEXT, prin regex (scris când
 * Node nu importa `.ts`; `legal.entityName` se importă direct, Node ≥ 22.18). Funcționează cât timp `isLive`
 * rămâne un literal boolean pe un singur rând. Dacă devine expresie calculată,
 * detecția pică — scriptul semnalează explicit și tratează site-ul ca NElansat
 * (varianta permisivă), ca să nu blocheze build-ul pe o eroare proprie.
 *
 * ─── CE NU VERIFICĂ ───────────────────────────────────────────────────────
 * Ghilimelele drepte ("…") în loc de cele românești („…"). Nu se pot distinge
 * fiabil de ghilimelele din HTML, JSON-LD și atribute. Rămâne regulă în
 * CLAUDE.md, aplicată de om.
 *
 * Scanează DOAR `dist/`. O valoare sensibilă pusă în `src/site.config.ts` și
 * nerandată NU e prinsă aici — dar ajunge oricum publică în repo. Vezi CLAUDE.md.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { isProductionBuild, buildReason } from './build-env.mjs';
import { siteConfig } from '../src/site.config.ts';

const DIST = 'dist';
const CONFIG = 'src/site.config.ts';
const SCANNED_EXT = new Set(['.html', '.txt', '.xml', '.json', '.md']);
/** Singura pagină pe care apare denumirea juridică (vezi regula „cabinet”). */
const LEGAL_PAGE = 'dist/confidentialitate/index.html';
/** Documentul de aprobare (scripts/build-aprobari.mjs): există DOAR în afara producției, cu noindex, în afara sitemap-ului.
 *  Roxana trebuie să vadă acolo denumirea juridică ca s-o confirme (markerul `legal.entityName`). */
const APPROVALS_PAGE = 'dist/dev/aprobari/index.html';
const ENTITY_NAME = siteConfig.legal.entityName;

/** `index` cade în interiorul unei apariții exacte a lui `needle` în `line`? */
function occursAt(line, needle, index) {
  for (let i = line.indexOf(needle); i !== -1; i = line.indexOf(needle, i + 1)) {
    if (index >= i && index < i + needle.length) return true;
  }
  return false;
}

/** Tipare blocante MEREU — regresii care nu trebuie să reapară niciodată. */
/** Placeholder: blocant în producție, avertisment în rest. */
const PLACEHOLDER = [
  { re: /\[\[[^\]\n]*\]\]/g, why: 'placeholder necompletat' },
  // Placeholdere VIZUALE, în afara formatului [[…]]: la fel de blocante în producție.
  // (Au existat: caseta „[ fotografie — de înlocuit ]” de pe /despre.)
  { re: />\s*\[ [^\]<\n]{1,80} \]/g, why: 'casetă-placeholder vizibilă („[ … ]”)' },
  { re: /\[ ?fotografie/gi, why: 'casetă-placeholder în locul unei fotografii reale' },
  { re: /de înlocuit/gi, why: 'marcaj „de înlocuit”' },
  { re: /de completat/gi, why: 'marcaj „de completat”' },
  { re: /\b(?:TODO|FIXME|XXX)\b/g, why: 'marcaj de lucru (TODO/FIXME/XXX)' },
  { re: /\blorem\b|\bipsum\b/gi, why: 'text de umplutură (lorem ipsum)' },
  { re: /text provizoriu/gi, why: 'marcaj „Text provizoriu” vizibil publicului' },
];

/** Blocante MEREU, pe orice branch. */
const ALWAYS = [

  // Spațiu fizic. ORICE „cabinet” e interzis, cu o singură excepție exactă:
  // denumirea juridică `legal.entityName` („Cabinet individual de psihologie …”,
  // forma de exercitare), DOAR pe pagina legală /confidentialitate/ (Legea
  // 365/2002, art. 5). Pe orice altă pagină, inclusiv aceeași denumire, pică.
  // Singura altă excepție: aceeași denumire exactă în documentul de aprobare de pe preview (APPROVALS_PAGE).
  {
    re: /cabinet/gi,
    why: 'afirmă un cabinet fizic (nu există); denumirea juridică e permisă doar pe /confidentialitate/',
    allow: (file, line, index) => (file === LEGAL_PAGE || file === APPROVALS_PAGE) && occursAt(line, ENTITY_NAME, index),
  },
  // Ședințele față în față în Brașov sunt reale (ocazional, la cerere, spațiu închiriat):
  // „față în față” e permis. Interzise sunt afirmațiile de EXCLUSIVITATE online, care
  // ar contrazice realitatea (CLAUDE.md, regula 1).
  { re: /\b(?:doar|numai|exclusiv|integral|strict)\s+(?:prin\s+)?online\b/gi, why: 'afirmă „doar online”; există și ședințe față în față, la cerere' },
  { re: /\bexclusiv\b[^.\n<]{0,40}\bonline\b/gi, why: 'afirmă „exclusiv … online”; există și ședințe față în față, la cerere' },
  { re: /\b100\s?%\s*online\b/gi, why: 'afirmă „100% online”; există și ședințe față în față, la cerere' },
  { re: /\bfără\s+(?:întâlniri|ședințe)\s+(?:fizice|față în față)/gi, why: 'neagă ședințele față în față (există, la cerere)' },
  { re: /\bnu\s+(?:există|ofer|oferim|am|se fac|au loc|organizez)\s+(?:ședințe|întâlniri)\s+(?:fizice|față în față)/gi, why: 'neagă ședințele față în față (există, la cerere)' },

  // Locație în date structurate.
  { re: /GeoCoordinates/g, why: 'coordonate GEO în JSON-LD' },
  { re: /PostalAddress/g, why: 'adresă poștală în JSON-LD' },
  { re: /streetAddress/g, why: 'adresă poștală în JSON-LD' },
  { re: /openingHoursSpecification/g, why: 'program de cabinet în JSON-LD' },
  { re: /hasMap/g, why: 'referință la hartă în JSON-LD' },
  { re: /"LocalBusiness"/g, why: 'nod de business (implică sediu fizic)' },
  { re: /"Psychologist"/g, why: 'subtip de LocalBusiness (implică sediu fizic)' },
  { re: /google\.com\/maps/gi, why: 'hartă încorporată' },
  { re: /<iframe/gi, why: 'iframe (a fost folosit pentru hartă)' },

  // Canale de contact false.
  { re: /407XXXXXXXX/g, why: 'număr de telefon fictiv' },
  // Doar forma placeholderului (cifre urmate de X-uri, ex. wa.me/407XXXXXXXX). Un număr real,
  // inclusiv orice mobil românesc (+407…), trece: formatul lui e validat de check-config.mjs (E.164).
  // Regula veche, /wa\.me\/407/, bloca orice mobil românesc real (decizia D19).
  { re: /wa\.me\/\d*[Xx]{4,}/g, why: 'link WhatsApp fictiv' },
  { re: /mailto:\[\[/g, why: 'mailto cu placeholder' },
  { re: /web3forms|access_key/gi, why: 'formular fără cheie configurată' },

  // Diacritice cu sedilă în loc de virgulă dedesubt (regulă din CLAUDE.md).
  { re: /[şţŞŢ]/g, why: 'diacritic cu sedilă (ş/ţ) în loc de virgulă dedesubt (ș/ț)' },
];

// Sediul înregistrat (CLAUDE.md, regula 1, excepția): odată completat, șirul exact
// apare DOAR pe /confidentialitate/. Cât timp e placeholder, îl prinde PLACEHOLDER.
const ADDRESS = siteConfig.legal.registeredAddress;
if (ADDRESS && !ADDRESS.startsWith('[[')) {
  ALWAYS.push({
    re: new RegExp(ADDRESS.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'),
    why: 'sediul înregistrat apare doar în „Date de identificare” din /confidentialitate/',
    allow: (file) => file === LEGAL_PAGE,
  });
}

/** Tipare blocante DOAR la `isLive === true`. Normale acum, inacceptabile la lansare. */
const WHEN_LIVE = [
  { re: /Programările se deschid în curând/gi, why: 'blocul de contact provizoriu' },
  { re: /Programările nu sunt încă deschise/gi, why: 'blocul de contact provizoriu' },
];

function readIsLive() {
  try {
    const src = readFileSync(CONFIG, 'utf8');
    const m = src.match(/^\s*export\s+const\s+isLive\s*=\s*(true|false)\s*;/m);
    if (!m) return { value: false, detected: false };
    return { value: m[1] === 'true', detected: true };
  } catch {
    return { value: false, detected: false };
  }
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (SCANNED_EXT.has(extname(full))) out.push(full);
  }
  return out;
}

/** Context scurt în jurul potrivirii, pe un singur rând. */
function context(line, index, matchLen) {
  const start = Math.max(0, index - 45);
  const end = Math.min(line.length, index + matchLen + 45);
  return (start > 0 ? '…' : '') + line.slice(start, end).trim() + (end < line.length ? '…' : '');
}

function scan(files, rules) {
  const findings = [];
  for (const file of files) {
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, i) => {
      for (const rule of rules) {
        rule.re.lastIndex = 0;
        let m;
        const rel = relative(process.cwd(), file).replace(/\\/g, '/');
        while ((m = rule.re.exec(line)) !== null) {
          if (rule.allow && rule.allow(rel, line, m.index)) continue;
          findings.push({
            file: rel,
            line: i + 1,
            match: m[0],
            why: rule.why,
            context: context(line, m.index, m[0].length),
          });
          if (m[0].length === 0) rule.re.lastIndex++;
        }
      }
    });
  }
  return findings;
}

// ─────────────────────────────────────────────────────────────────────────────

if (process.env.ALLOW_PLACEHOLDERS === '1') {
  console.log('check-placeholders: SĂRIT (ALLOW_PLACEHOLDERS=1)');
  process.exit(0);
}

let files;
try {
  files = walk(DIST);
} catch {
  console.error(`check-placeholders: nu găsesc "${DIST}/". Rulează întâi "astro build".`);
  process.exit(1);
}

const { value: isLive, detected } = readIsLive();
if (!detected) {
  console.warn(
    `check-placeholders: nu am putut citi "isLive" din ${CONFIG}. ` +
      'Tratez site-ul ca NElansat și sar peste verificările de lansare.'
  );
}

const production = isProductionBuild();
const why = buildReason();

const blocking = isLive ? [...ALWAYS, ...WHEN_LIVE] : ALWAYS;
const hard = scan(files, production ? [...PLACEHOLDER, ...blocking] : blocking);

// D34, actualizat în etapa 3 (docs/redesign-port-etapa-3-plan.md §8). Doar în producție:
//   - llms.txt nu poate spune „doar/numai/exclusiv (cu/pentru) adulți”;
//   - linia „Public:” din llms.txt trebuie să numească fiecare public pentru care există o pagină de serviciu.
const LLMS_EXCLUSIVE = {
  re: /(?<!\p{L})(?:doar|numai|exclusiv)\s+(?:cu\s+|pentru\s+)?adulți(?!\p{L})/giu,
  why: 'llms.txt exclude copiii sau părinții (D34)',
};
const AUDIENCE_PAGES = [
  { page: 'servicii/psihoterapie-copii-adolescenti/index.html', word: 'copii', label: 'copii și adolescenți' },
  { page: 'servicii/consiliere-parinti/index.html', word: 'părinți', label: 'părinți' },
];
if (production) {
  const llmsFile = files.find((f) => relative(DIST, f).replace(/\\/g, '/') === 'llms.txt');
  if (llmsFile) {
    hard.push(...scan([llmsFile], [LLMS_EXCLUSIVE]));
    const text = readFileSync(llmsFile, 'utf8');
    const line = (text.match(/^- Public: (.*)$/m) || [, ''])[1];
    for (const a of AUDIENCE_PAGES) {
      if (existsSync(join(DIST, a.page)) && !line.toLowerCase().includes(a.word)) {
        hard.push({ file: relative(process.cwd(), llmsFile).replace(/\\/g, '/'), line: 0, match: `- Public: ${line}`, why: `llms.txt nu numește publicul „${a.label}”, deși pagina /${a.page.replace('index.html', '')} există (D34)`, context: `- Public: ${line}` });
      }
    }
  }
}
const soft = production ? [] : scan(files, PLACEHOLDER);
const findings = hard;

const mode = isLive ? 'LANSAT (verificări complete)' : 'nelansat (doar verificări de regresie)';
console.log(`check-placeholders: ${files.length} fișiere scanate în ${DIST}/ · mod: ${mode} · build: ${production ? 'PRODUCȚIE' : 'neproducție'} — ${why}`);

if (soft.length > 0) {
  // Aceeași listă pe care producția o tratează ca eroare — vizibilă, dar nu blocantă.
  console.warn(`\n⚠ check-placeholders: ${soft.length} placeholder(e) în ${DIST}/ — AVERTISMENT (build neproducție). În producție, build-ul pică.\n`);
  for (const f of soft) {
    console.warn(`  ${f.file}:${f.line}`);
    console.warn(`    găsit : ${f.match}`);
    console.warn(`    context: ${f.context}\n`);
  }
}

if (findings.length === 0) {
  console.log(soft.length ? 'check-placeholders: fără erori blocante (doar avertismentele de mai sus).' : 'check-placeholders: curat.');
  process.exit(0);
}

console.error(`\ncheck-placeholders: ${findings.length} problem(e) găsite în ${DIST}/\n`);
for (const f of findings) {
  console.error(`  ${f.file}:${f.line}`);
  console.error(`    găsit : ${f.match}`);
  console.error(`    motiv : ${f.why}`);
  console.error(`    context: ${f.context}\n`);
}
console.error('Build oprit. Corectează sursa, nu dist/.');
console.error('Ca să treci peste intenționat: ALLOW_PLACEHOLDERS=1\n');
process.exit(1);
