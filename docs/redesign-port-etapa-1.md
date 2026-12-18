# Etapa 1 a portului: fundația

Data: 18.12.2026 · Branch: `redesign/port` (local, fără push) · Planul: `docs/redesign-port-decizii.md` (aprobat,
D13), commit-urile `470e41d` … `d9ac383`. Nicio pagină publică nu a trecut pe layout-ul nou.

## Rezumat

**Etapa 1 e gata și toate verificările trec.**

- **Infrastructura e pusă:** Preact (compat) și Tailwind 3.4 sunt instalate, iar `src/layouts/Site.astro` rulează în paralel cu `Base.astro`.
- **Componentele noi sunt statice, deci 0 JS trimis:** header, footer, logo, mesajul 112 și link-urile de telefon.
- **Favicon-ul e nou**, din monograma v2.
- **Telefonul are o singură sursă**, în `site.config.ts`, iar garda nouă `check-config` rulează înainte de build.
- **Corecția fără JS** a fost aplicată și pe paginile existente.
- **Pagina de verificare** e `/dev/site/` (nu se generează în producție).

**Paginile existente:** JS-ul (inline și extern) e identic pe toate cele 14 pagini. CSS-ul e identic, cu o singură
excepție, aprobată în plan (pasul 14): două selectoare `.reveal` → `html.js .reveal`. Dovezile sunt în
secțiunea 3.

Trei lucruri găsite pe parcurs, rezolvate în etapă:

1. **Config-ul PostCSS e global în Vite.** Fără limitare, autoprefixer rescria CSS-ul tuturor celor 14 pagini vechi.
   Acum Tailwind și autoprefixer rulează doar pe `src/styles/site/`.
2. **Un `fonts.css` importat de ambele layout-uri** devenea un chunk CSS comun, iar paginile vechi primeau două
   fișiere CSS în loc de unul. Acum fonturile intră în CSS-ul nou prin `@import`.
3. **lucide-react prin Preact compat** cere `vite.ssr.noExternal: ['lucide-react']` (deja documentat în D1).

**O constatare care cere decizia ta** (nu am atins-o, pentru că e o gardă existentă): regula
`wa\.me/407` din `check-placeholders.mjs` („link WhatsApp fictiv”) respinge **orice număr mobil românesc real**
(toate încep cu +407). Când Roxana își completează numărul cu WhatsApp activ, build-ul va pica. Detalii și propunere
în secțiunea 6.

## 1. Commit-urile

```
$ git log --oneline 38fa651..HEAD
d9ac383 docs(etapa-1): scripturile și rezultatele verificărilor
da67de9 fix(a11y): .reveal ascuns doar cu JS pe paginile existente
6aabc63 feat(dev): /dev/site/, pagina de verificare a sistemului nou
1455cda feat(site): layout-ul Site.astro, paralel cu Base.astro
ebe6849 feat(site): componentele statice ale sistemului nou (Preact, 0 JS)
62fdcbe feat(brand): favicon din monograma redesign-ului v2 (D8)
66653ab style: sistemul nou de stiluri (Tailwind 3.4), limitat la src/styles/site/
f842b85 feat(config): telefon opțional (phoneDisplay + E.164), mărturii cu aprobare explicită, garda check-config
470e41d build: Preact (compat) pentru componentele portate, Tailwind 3.4 ca dependență
21d63a2 docs: decizii Î6, Î14, telefon opțional, corectura COPSI
```

Plus acest raport, într-un commit separat.

## 2. Ce s-a făcut, pe pașii din plan

| # | Pas | Rezultat | Abateri de la plan |
| --- | --- | --- | --- |
| 1 | Dependențe | `@astrojs/preact` 4.1.3, `preact` 10.29.8, `lucide-react` 1.94.0; dev: `tailwindcss` 3.4.19, `autoprefixer` 10.4.21, `postcss` 8.5.15. Toate fixate exact. `build` și `check` încep cu `node scripts/check-config.mjs`. | `postcss` fixat pe 8.5.15, versiunea deja existentă în arbore: prima instalare (8.5.6) ar fi retrogradat-o. `@preact/preset-vite` aduce Babel 7.29.20 în locul lui 7.29.7 (dependență tranzitivă); CSS-ul și JS-ul vechi au rămas identice (secțiunea 3). |
| 2 | Astro + TS | `preact({ compat: true })`, `vite.ssr.noExternal: ['lucide-react']`; `tsconfig`: `jsx: react-jsx`, `jsxImportSource: preact`, `paths` pentru `react`/`react-dom` → `preact/compat`. | `astro check` nu e instalat (ar cere `@astrojs/check`); nu l-am adăugat. Tipurile se verifică la build doar prin transformare, nu strict. |
| 3 | `site.config.ts` | `contact.phoneDisplay: ''`, `contact.phoneE164: ''`, `contact.whatsapp: false` (boolean), `reviewsApproved: false`. | — |
| 4 | `src/content/reviews.ts` | `REVIEWS = []`, date pure, cu regulile de publicare în comentariu. | — |
| 5 | `scripts/check-config.mjs` | Pică la `phoneDisplay` completat cu `phoneE164` ≠ `^\+[1-9]\d{7,14}$`, la `[[…]]` în câmpurile de telefon și la `REVIEWS` nevid fără `reviewsApproved: true`. | **Două reguli în plus**, ca să nu existe stări „pe jumătate”: `phoneE164` completat fără `phoneDisplay` ⇒ eroare; `whatsapp: true` fără număr ⇒ eroare. |
| 6 | `src/lib/phone.ts` | `{ display, telHref, whatsappHref, label }` sau `null`; `wa.me` doar din E.164 și doar cu `whatsapp: true`. | — |
| 7 | `llms.txt.ts` | Rândul „Telefon” apare doar dacă există număr (și doar la `isLive`). `dist/llms.txt` e identic. | — |
| 8 | Tailwind + PostCSS | `tailwind.config.cjs` (paleta și scara v2; fonturile din variabile); `postcss.config.cjs` **limitat la `src/styles/site/`**. | Limitarea nu era în plan: e necesară (secțiunea 3.3). |
| 9 | Stiluri | `src/styles/site/tokens.css` (**singurul loc pentru fonturi**: `--font-display` Fraunces, `--font-body` Inter, `--font-hand` semnătura actuală; accentul pe suprafață) și `site.css` (base/components din `index.css` v2, header cu și fără JS, reveal). | `fonts.css` intră prin `@import` în `site.css`, nu ca import separat în layout (secțiunea 3.4). Niciun font nou, nimic descărcat (D15). |
| 10 | Favicon | `public/favicon.svg` = SVG-ul v2 (verificat: doar `<svg>`, `<rect>`, 2 × `<path>`, fără scripturi sau referințe externe); ICO și PNG regenerate cu `npm run icons`; `scripts/build-favicon-svg.py` șters. | Favicon-ul se schimbă pe tot site-ul, inclusiv pe paginile vechi (era prevăzut). Comentariul din `Base.astro` care pomenește scriptul șters a rămas, ca HTML-ul paginilor vechi să nu se schimbe; dispare odată cu `Base.astro`. |
| 11 | Componente | `src/components/site/`: `Logo`, `Header`, `Footer`, `CrisisNotice`, `ButtonLink`, `PhoneLink`/`WhatsAppLink` (Preact, statice). Textele vin din `site.config`/`consts`, telefonul din `lib/phone`, fără `data-testid`/`data-ai-id`, fără `style=`. Nav: Despre mine, Servicii (3 servicii actuale), Blog + CTA. | Footer-ul păstrează formularea actuală „Membră …” (corectura intră cu footer-ul public, D18). |
| 12 | `SiteHeader.astro` | Scriptul meniului adaptat din `Header.astro` (disclosure, foaie full-screen, fără blocarea scroll-ului), submeniul Servicii, starea „derulat” prin IntersectionObserver pe o santinelă. | Cu JS, submeniul nu mai rămâne deschis prin `:focus-within` după Escape (focusul revine pe buton, în listă); `:focus-within` se aplică doar fără JS. |
| 13 | `Site.astro` | Același `<head>` ca `Base.astro`, skip link, header, `<main>`, footer, un singur script de reveal. | — |
| 14 | `global.css` | `.reveal` → `html.js .reveal` (și în `prefers-reduced-motion`). | Regula din reduced motion a trebuit schimbată la fel: altfel, la specificitate mai mică, nu mai câștiga. |
| 15 | `/dev/site/` | Fișier de rută separat (`src/pages/dev/site/[...rest].astro`): doar în afara producției, `noindex`, exclus din sitemap. | Nu în `dev/[pagina].astro`: acela importă `Base.astro`, deci `global.css` ar fi ajuns și pe pagina nouă. |
| 16 | Documentație | `docs/redesign-etapa-1/` (scripturi, `.json`, capturi `.webp`, 428 KB) + acest raport. | `CLAUDE.md` (tabelul de comenzi) și `docs/cloudflare-pages.md` (lanțul de build) nu menționează încă `check-config`: propun actualizarea la începutul etapei 2 (sau acum, la cererea ta). |

## 3. Paginile existente: CSS și JS

### 3.1 Metoda

`docs/redesign-etapa-1/assets-snapshot.cjs` citește fiecare pagină HTML din `dist/` (fără `dist/dev/`) și scrie,
pentru fiecare: foile de stil (sha256 al conținutului), `<style>` inline, scripturile externe (sha256) și scripturile
inline executabile (sha256). Baseline-ul s-a luat pe `21d63a2` (înaintea oricărei schimbări de cod):

```
$ rm -rf dist && npm run build          # pe 21d63a2
$ node docs/redesign-etapa-1/assets-snapshot.cjs dist > docs/redesign-etapa-1/snapshot-inainte.json
```

Comparația s-a făcut după fiecare pas de cod. Rezultatul a fost `IDENTIC` după pașii 1–2, 3–7, 8–9 și 11–13 (după
corecția din 3.4). Exemplu, după pașii 11–13:

```
$ node docs/redesign-etapa-1/assets-snapshot.cjs dist > snap5.json
$ node -e '…compară snapshot-inainte.json cu snap5.json, pagină cu pagină…'
IDENTIC: 14 pagini
```

### 3.2 Starea finală (după pasul 14)

```
$ node docs/redesign-etapa-1/assets-snapshot.cjs dist > docs/redesign-etapa-1/snapshot-dupa.json
$ node -e '…pe tip: css / styles / inline / ext…'
pagini cu diferențe, pe tip: {"css":14,"styles":0,"inline":0,"ext":0} din 14

$ diff <(tr '}' '\n' < dist-inainte/_astro/_slug_.D9z__aUN.css) <(tr '}' '\n' < dist/_astro/_slug_.CmObwIm2.css)
252c252
< .reveal{opacity:0;transform:translateY(22px);transition:opacity var(--dur-slow) var(--ease),transform var(--dur-slow) var(--ease)
---
> html.js .reveal{opacity:0;transform:translateY(22px);transition:opacity var(--dur-slow) var(--ease),transform var(--dur-slow) var(--ease)
282c282
< .reveal{opacity:1;transform:none
---
> html.js .reveal{opacity:1;transform:none
```

- **JS:** identic pe toate cele 14 pagini (`inline: 0`, `ext: 0` diferențe). Hash-urile CSP rămân aceleași 4.
- **CSS:** singura diferență e cea de mai sus, aceeași foaie comună pe toate paginile. `home.css`
  (`index.C_-Rpj1Z.css`) e identic, inclusiv ca nume de fișier.

### 3.3 De ce PostCSS e limitat la `src/styles/site/`

Am încercat temporar varianta standard (`tailwindcss` + `autoprefixer` pentru tot CSS-ul) și am revenit:

```
$ printf "module.exports = { plugins: { tailwindcss: { config: './tailwind.config.cjs' }, autoprefixer: {} } };\n" > postcss.config.cjs
$ npm run build && node docs/redesign-etapa-1/assets-snapshot.cjs dist > snap-unscoped.json
pagini cu CSS diferit fără limitare: 14 din 14
97c97
< .portrait-img{…;object-fit:cover;width:100%
---
> .portrait-img{…;-o-object-fit:cover;object-fit:cover;width:100%
224c224
< .post-card .post-cover{aspect-ratio:16/9;width:100%;object-fit:cover;…
---
> .post-card .post-cover{aspect-ratio:16/9;width:100%;-o-object-fit:cover;object-fit:cover;…
$ cp postcss.scoped.cjs postcss.config.cjs   # restaurat
```

### 3.4 Chunk-ul CSS comun (găsit și corectat)

Prima variantă a layout-ului nou importa `src/styles/fonts.css` direct, ca și `Base.astro`. Vite a scos modulul
comun într-un chunk separat:

```
DIFERIT 404.html
  inainte: [{"href":"…/_slug_.[hash].css","sha":"dd3cf695c0c30d76"}]
  acum:    [{"href":"…/_slug_.[hash].css","sha":"e0d1cd3650a68d88"},{"href":"…/_slug_.[hash].css","sha":"eee5e3ce43206bf4"}]
… (la fel pe toate cele 14 pagini)
```

Corecția: `site.css` începe cu `@import '../fonts.css'`, deci fonturile sunt inline în CSS-ul nou și nu mai există
un modul comun. După corecție: `IDENTIC: 14 pagini`.

## 4. Build și gărzi

### 4.1 Build-ul normal

```
$ npm run build
> node scripts/check-config.mjs && astro build && node scripts/build-headers.mjs && node scripts/check-site-url.mjs && node scripts/check-outline.mjs && node scripts/check-og.mjs && node scripts/check-font-coverage.mjs && node scripts/check-placeholders.mjs
✓ check-config: telefon absent (opțional) · mărturii: 0
14:06:55 [build] 16 page(s) built in 4.58s
✓ build-headers: CSP cu 4 hash(uri) de script, 0 de stil, din 16 pagini · 5 reguli · linia CSP 464 caractere · X-Robots-Tag: noindex global (isLive=false) · CSP detașat pe /dev/* · site https://laur2198.github.io/roxana-elena-badila/ (src/site.config.ts (implicit))
✓ check-site-url: 237 URL-uri absolute, toate sub https://laur2198.github.io/roxana-elena-badila/ (src/site.config.ts (implicit)) · toate link-urile interne cu bară finală
✓ check-outline: 16 pagini, 177 titluri, fără salturi, câte un <h1>
✓ check-og: OG 1200×630 55.0 KB (text = config) · foto 800×1200 50.5 KB, fără EXIF
check-font-coverage: 14 pagini HTML · Inter normal 235 · Fraunces normal 229 · Fraunces italic 229 codepoint-uri servite
check-font-coverage: toate caracterele au glifă în fonturile web.
check-placeholders: 21 fișiere scanate în dist/ · mod: nelansat (doar verificări de regresie) · build: neproducție — local / preview
⚠ check-placeholders: 78 placeholder(e) în dist/ — AVERTISMENT (build neproducție). În producție, build-ul pică.
check-placeholders: fără erori blocante (doar avertismentele de mai sus).
```

- 16 pagini = cele 15 de dinainte + `/dev/site/`. `check-outline` include `/dev/site/` (un `<h1>`, fără salturi).
- `/dev/site/`: **0 atribute `style=`, 0 handlere `on…=`** (`grep` pe HTML), deși CSP-ul e detașat pe `/dev/*`.
- Avertismentele: 78 = cele 76 de dinainte + 2 (markerii `PROVISIONAL` emiși de layout și pe `/dev/site/`,
  intenționat, ca pe orice pagină).

### 4.2 Build-ul de producție, înainte și după

```
$ PRODUCTION_BUILD=1 npm run build        # pe da67de9
✓ check-config: telefon absent (opțional) · mărturii: 0
14:06:30 [build] 14 page(s) built in 4.56s
check-placeholders: 74 problem(e) găsite în dist/
exit dupa=1
$ ls dist/dev
ls: cannot access 'dist/dev': No such file or directory

$ PRODUCTION_BUILD=1 npm run build        # pe 21d63a2 (worktree temporar, șters după)
14:06:35 [build] 14 page(s) built in 2.30s
check-placeholders: 74 problem(e) găsite în dist/
exit inainte=1

$ diff <(… lista „găsit” înainte, sortată …) <(… după …) && echo "ACEEAȘI LISTĂ DE PLACEHOLDERE"
ACEEAȘI LISTĂ DE PLACEHOLDERE
```

Producția pică la fel ca înainte (placeholderele existente), cu aceeași listă; `/dev/site/` nu se generează.

### 4.3 Garda nouă pică: copie în `/tmp`

Pe `/tmp/guard-config` (doar `scripts/check-config.mjs`, `src/site.config.ts`, `src/content/reviews.ts` copiate;
repo-ul nu a fost atins):

```
### 0) copie curată
✓ check-config: telefon absent (opțional) · mărturii: 0
exit=0

    phoneDisplay: '0722 123 456',
    phoneE164: '',
### 1) phoneDisplay completat, phoneE164 gol
✗ check-config: 1 problemă(e) în src/site.config.ts / src/content/reviews.ts:
  contact.phoneDisplay = "0722 123 456", dar contact.phoneE164 = "" nu e în format E.164 (^\+[1-9]\d{7,14}$, ex. +40722123456). Link-urile tel: și wa.me se generează din el.
Build oprit înainte de astro build.
exit=1

    phoneE164: '0722123456',
### 2) phoneE164 fără prefix internațional
  contact.phoneDisplay = "0722 123 456", dar contact.phoneE164 = "0722123456" nu e în format E.164 (…)
exit=1

    phoneE164: '+40 722 123 456',
### 3) phoneE164 cu spații
  contact.phoneDisplay = "0722 123 456", dar contact.phoneE164 = "+40 722 123 456" nu e în format E.164 (…)
exit=1

    phoneDisplay: '[[TELEFON]]',
    phoneE164: '[[TELEFON_E164]]',
### 4) placeholdere [[…]] în câmpurile de telefon
✗ check-config: 3 problemă(e) în src/site.config.ts / src/content/reviews.ts:
  contact.phoneDisplay = "[[TELEFON]]": placeholderele [[…]] nu sunt permise aici. Gol = fără telefon.
  contact.phoneE164 = "[[TELEFON_E164]]": placeholderele [[…]] nu sunt permise aici. Gol = fără telefon.
  contact.phoneDisplay = "[[TELEFON]]", dar contact.phoneE164 = "[[TELEFON_E164]]" nu e în format E.164 (…)
exit=1

    phoneE164: '+40722123456',
### 5) număr valid (E.164)
✓ check-config: telefon 0722 123 456 (+40722123456) · mărturii: 0
exit=0

    whatsapp: true,       (cu phoneDisplay și phoneE164 goale)
### 6) WhatsApp activ fără număr
  contact.whatsapp = true, dar nu există număr de telefon.
exit=1

export const REVIEWS: readonly Review[] = [{ text: 'Exemplu de test, nu se publică.', who: 'A., test', context: 'test' }];
  reviewsApproved: false,
### 7) REVIEWS cu un element, reviewsApproved: false
✗ check-config: 1 problemă(e) în src/site.config.ts / src/content/reviews.ts:
  REVIEWS are 1 mărturi(i), dar reviewsApproved nu e true în src/site.config.ts. Publicarea cere consimțământ scris, anonimizare și verificarea Codului deontologic (decizia D10).
Build oprit înainte de astro build.
exit=1

  reviewsApproved: true,
### 8) același element, reviewsApproved: true
✓ check-config: telefon absent (opțional) · mărturii: 1 (aprobate)
exit=0
```

Pe o copie completă a repo-ului (`/tmp/guard-build`, cu `node_modules` legat simbolic), `npm run build` se oprește
**înainte** de `astro build`:

```
### A) npm run build cu phoneE164 = '0722123456'
> node scripts/check-config.mjs && astro build && …
✗ check-config: 1 problemă(e) în src/site.config.ts / src/content/reviews.ts:
  contact.phoneDisplay = "0722 123 456", dar contact.phoneE164 = "0722123456" nu e în format E.164 (…)
Build oprit înainte de astro build.
exit=1
ls: cannot access 'dist': No such file or directory

### B') npm run build cu phoneE164 = '+40722123456', whatsapp: false
✓ check-config: telefon 0722 123 456 (+40722123456) · mărturii: 0
14:07:34 [build] 16 page(s) built in 4.58s
check-placeholders: fără erori blocante (doar avertismentele de mai sus).
exit=0
link-uri în /dev/site/:   4 href="tel:+40722123456"
pagini vechi cu tel: (header-ul nou e doar pe /dev/site/): 0
```

Varianta B, cu `whatsapp: true`, generează corect `https://wa.me/40722123456`, dar build-ul pică într-o **gardă
existentă** (secțiunea 6):

```
  dist/dev/site/index.html:2
    găsit : wa.me/407
    motiv : link WhatsApp fictiv
    context: …/path></svg>0722 123 456</a><a href="https://wa.me/40722123456" rel="noopener" class="inline-flex m…
```

Numărul de test există doar în copiile din `/tmp`. Repo-ul are câmpurile goale și lista de mărturii goală.

## 5. Verificări în browser (`docs/redesign-etapa-1/verify.cjs`)

```
$ AXE=…/axe-core/axe.min.js node docs/redesign-etapa-1/verify.cjs dist docs/redesign-etapa-1
exit 0          (rezultatele complete: docs/redesign-etapa-1/verify.json)
```

`axe-core` 4.10.3 a fost instalat doar în scratchpad, nu în proiect.

### 5.1 Fără JS: 3 pagini, 375 și 1440 px

| Pagina | Lățime | H1 (opacitate efectivă) | `.reveal`/`[data-reveal]` ascunse | Footer + 112 | Meniu |
| --- | --- | --- | --- | --- | --- |
| `/dev/site/` (nou) | 375 | „Sistemul nou: fundația” (1) | 0 din 3 | vizibile | listă vizibilă (7/7 link-uri), buton de meniu ascuns, header `relative` |
| `/dev/site/` (nou) | 1440 | 1 | 0 din 3 | vizibile | nav desktop `flex`, lista mobilă ascunsă |
| `/` (vechi) | 375 / 1440 | „Nu trebuie să știi exact ce simți ca să începi.” (1) | 0 din 6 | vizibile | — |
| `/despre/` (vechi) | 375 / 1440 | „Bună, sunt Roxana.” (1) | 0 din 10 | vizibile | — |

Efectul corecției `.reveal` pe paginile vechi (același test fără JS, 1440 px):

```
ÎNAINTE (21d63a2):
{"/":{"h1Opacity":1,"revealHidden":6,"revealTotal":6},"/despre/":{"h1Opacity":0,"revealHidden":10,"revealTotal":10},"/servicii/":{"h1Opacity":0,"revealHidden":8,"revealTotal":8}}
DUPĂ (da67de9):
{"/":{"h1Opacity":1,"revealHidden":0,"revealTotal":6},"/despre/":{"h1Opacity":1,"revealHidden":0,"revealTotal":10},"/servicii/":{"h1Opacity":1,"revealHidden":0,"revealTotal":8}}
```

Capturi: `fara-js-{dev-site,acasa,despre}-{375,1440}.webp`.

### 5.2 Meniul mobil cu JS (`/dev/site/`, 390 px)

| Pas | `aria-expanded` | Foaia | `inert` | Focus |
| --- | --- | --- | --- | --- |
| Inițial | false | `display: none` | true | — (header `sticky`) |
| Enter pe buton | true („Închide meniul”) | `block` | false | primul link, „Despre mine” |
| Escape | false | `none` | true | butonul de meniu |
| Deschis, apoi Tab până iese din header (7 Tab-uri) | false | `none` | true | CTA-ul din pagină |
| Deschis, tap pe logo (în afara foii și a butonului) | false | `none` | true | **fără navigare** (click-ul înghițit) |
| Deschis, apoi lățime 1280 px | false | `none` | false (desktop) | — |
| Înapoi la 390 px | false | `none` | true | — |

axe pe header, cu meniul deschis: **0 încălcări**. Captură: `js-meniu-deschis-390.webp`.

### 5.3 Submeniul Servicii (1440 px)

| Pas | `aria-expanded` | Vizibilitate / opacitate | Focus pe buton |
| --- | --- | --- | --- |
| Inițial | false | hidden / 0 | — |
| Enter pe buton | true | visible / 1 | da; Tab → „Psihoterapie individuală adulți” |
| Escape | false | hidden / 0 | da |
| Focusul pleacă pe logo | false | hidden / 0 | — |
| Hover pe „Servicii” | false | visible / 1 | — |

axe: header + footer **0 încălcări**; toată pagina `/dev/site/` **0 încălcări**. Captură:
`js-submeniu-hover-1440.webp`.

### 5.4 Header „derulat”, reveal, mișcare redusă

```
"scrollAndReveal": { "top": { "scrolledClass": false, "position": "sticky" },
  "revealBeforeScroll": ["pending:0","pending:0","pending:0"], "scrolled": true,
  "revealAfterScroll": ["shown:1","shown:1","shown:1"] },
"reducedMotion": { "reveal": ["shown:1","shown:1","shown:1"], "btnTransition": "1e-05s" }
```

Cu `prefers-reduced-motion: reduce`, nimic nu e ascuns, nici sub pliu.

### 5.5 JS și rețea pe `/dev/site/`

```
"network": { "total": 6, "js": [], "external": [],
  "list": [ "/roxana-elena-badila/dev/site/", "…/inter-latin-normal.B-_oQOMI.woff2", "…/fraunces-latin-normal.CKNOLCeG.woff2",
            "…/_rest_.CPonLBvJ.css", "…/fraunces-latin-italic-500.olcYwXu3.woff2", "…/fraunces-latin-ext-normal.AsHP2QOw.woff2" ] }

/dev/site/ inline: 3 scripturi, 2772 B brut / 1088 B gzip      (html.js, meniul, reveal)
```

**Niciun fișier `.js` încărcat, nicio cerere externă.** Pentru comparație, homepage-ul vechi are 1 316 B gzip de JS
inline.

`@astrojs/preact` emite totuși 3 fișiere în `dist/_astro/`, pe care **nu le referă nicio pagină**:

```
client.B8H5s3jV.js 63 B · referit din HTML: 0
client.CQWD5DZ7.js 12609 B · referit din HTML: 0
signals.module.BfEy-Kvj.js 9746 B · referit din HTML: 0
```

Sunt renderer-ul client al integrării, gata pentru prima insulă (chestionarul). Nu se descarcă.

**CSS-ul nou** (`_rest_.CPonLBvJ.css`, doar pe `/dev/site/`): 36 649 B brut / **14 064 B gzip**. Din ele, ~11 KB
brut sunt `@font-face` cu subseturile latin-ext inline (aceleași ca pe paginile vechi); Tailwind + stilurile site-ului
au ~25 KB brut / ~5,8 KB gzip.

## 6. Diff vizual față de capturile v2 (`docs/redesign-etapa-1/header-diff.cjs`)

```
$ node docs/redesign-etapa-1/header-diff.cjs dist ../redesign-rox/tests/ui/__screenshots__
```

Banda de sus (76 px) din `-root--ro--{375,1440,1920}.png` (v2, pagina de pornire), comparată cu `/dev/site/`,
derulată sus. Geometria e măsurată din imagini: segmente de coloane cu „cerneală”, butonul fucsia (jumătatea
dreaptă), monograma roz (treimea stângă).

```
== 375px  pixeli diferiți 3.51%
 monograma v2 {"x":31,"y":25,"w":22,"h":32}  acum {"x":31,"y":25,"w":22,"h":32}  Δ {"dx":0,"dy":0,"dw":0,"dh":0}
 segmente v2   [[26,238],[305,348]]
 segmente acum [[26,239],[305,348]]
== 1440px  pixeli diferiți 5.73%
 monograma v2 {"x":107,"y":22,"w":27,"h":39}  acum {"x":107,"y":22,"w":27,"h":39}  Δ {"dx":0,"dy":0,"dw":0,"dh":0}
 CTA v2 {"x":1049,"y":14,"w":290,"h":48}  acum {"x":1045,"y":14,"w":294,"h":48}  Δ {"dx":-4,"dy":0,"dw":4,"dh":0}
 segmente v2   [[101,367],[531,624],[657,709],[728,737],[781,823],[857,887],[1049,1338]]
 segmente acum [[101,368],[564,658],[692,747],[765,774],[819,851],[1045,1338]]
== 1920px  pixeli diferiți 4.32%
 monograma v2 {"x":366,"y":22,"w":27,"h":39}  acum {"x":366,"y":22,"w":27,"h":39}  Δ {"dx":0,"dy":0,"dw":0,"dh":0}
 CTA v2 {"x":1270,"y":14,"w":290,"h":48}  acum {"x":1266,"y":14,"w":294,"h":48}  Δ {"dx":-4,"dy":0,"dw":4,"dh":0}
 segmente v2   [[360,626],[771,864],[897,949],[968,977],[1021,1063],[1097,1127],[1270,1559]]
 segmente acum [[360,628],[804,898],[932,987],[1005,1014],[1059,1091],[1266,1559]]
```

Verdict pe geometrie (toleranța din plan: ±2 px):

| Element | Rezultat |
| --- | --- |
| Înălțimea header-ului | 76 px + 1 px bordură (DOM: 77), ca în v2 |
| Monograma | **identică** (Δ 0) la toate lățimile |
| Logo (monogramă + nume + rol) | marginea stângă identică; marginea dreaptă +1/+2 px (ultimul caracter al rolului, randat cu Inter în loc de Instrument Sans) |
| Mobil 375 px | logo și butonul de meniu identice (±1 px) |
| CTA (1440/1920) | marginea dreaptă, înălțimea și poziția verticală identice; **lățimea +4 px** (textul butonului în Inter): **peste toleranță, explicat de D12** |
| Nav (1440/1920) | **diferit, intenționat**: v2 are „Tarife” (ascuns la noi, D16); fără el, lista de 3 elemente se centrează între logo și CTA și se mută cu ~33 px |

Compoziții (sus v2, la mijloc acum, jos pixelii diferiți): `header-diff-{375,1440,1920}.webp`. Diferențele de pixeli
vin doar din textul cu fontul de corp și din poziția nav-ului; la decizia de font, CTA-ul și textele nav se vor
alinia de la sine.

## 7. Favicon

```
$ npm run icons
✓ build-icons: apple-touch-icon.png 180×180 (3563 B) · favicon.ico 32×32 (913 B)
$ file public/favicon.ico public/apple-touch-icon.png
public/favicon.ico:          MS Windows icon resource - 1 icon, 32x32 with PNG image data, 32 x 32, 8-bit/color RGBA, non-interlaced, 32 bits/pixel
public/apple-touch-icon.png: PNG image data, 180 x 180, 8-bit/color RGBA, non-interlaced
```

`favicon.svg`: 2 035 B. Monograma: R italic în arc roz pal, pe verde pădure.

## 8. Ce rămâne deschis

1. **Rezolvat după raport (decizia D19, commit `d9c7082`):** garda a fost restrânsă la `/wa\.me\/\d*[Xx]{4,}/`.
   Pe o copie în `/tmp`, `+40722123456` cu WhatsApp trece (`npm run build`, exit 0, `href="https://wa.me/40722123456"`),
   iar `wa.me/407XXXXXXXX` și `wa.me/407xxxxxxxx` pică („link WhatsApp fictiv”, exit 1). Textul inițial:
   **Garda `wa\.me/407` (existentă, `check-placeholders.mjs`) blochează orice mobil românesc real cu WhatsApp.**
   Regula voia să prindă placeholderul fictiv vechi (`wa.me/407XXXXXXXX`), dar prinde orice `+407…`. Propunere:
   restrângerea la `wa\.me\/\d*X{4,}` (cifre urmate de cel puțin patru litere X, adică forma placeholderului), cu numărul real validat oricum de `check-config` (E.164). Nu
   am atins-o: e o gardă existentă și ține de decizia ta.
2. **`CLAUDE.md` și `docs/cloudflare-pages.md`** nu pomenesc încă `check-config` în lanțul de build și în tabelul de
   comenzi. Propun să le actualizez la începutul etapei 2.
3. **Rămân deschise și neatinse în etapa 1:** Î4 (masca de arc), Î7 (drafturi cu `<Provizoriu>`), Î8 (regula 1),
   Î9 (credențiale), Î10 (link-urile cartonașelor), Î12 (treapta H1 a articolelor), Î16 (imaginea OG), plus decizia
   de font (D12).
4. **Etapa 2** (componentele de conținut: PageIntro, Steps, Faq, CtaBlock, ServiceFormat, Breadcrumbs, ArticleList,
   Photo 2:3) începe doar după confirmarea ta.
