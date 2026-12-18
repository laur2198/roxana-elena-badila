# Pregătirea etapei 2 și planul ei

Data: 18.12.2026 · Branch: `redesign/port` (local, fără push) · Pornește de la etapa 1
(`docs/redesign-port-etapa-1.md`) și garda D19 (`d9c7082`), acceptată.

**Etapa 2 nu a început.** Documentul are două părți:

- **A. Cele trei lucruri cerute înainte de etapa 2**, fiecare cu commit separat: `astro check`, documentația,
  fonturile.
- **B. Planul etapei 2**, cu întrebările deschise copiate verbatim din inventar și recomandarea mea la fiecare.

```
$ git log --oneline d4879dd..HEAD
5ae4d68 feat(fonturi): Instrument Sans (corp), Fraunces (titluri), Caveat (semnătura) în sistemul nou
fced774 docs: check-config, telefon opțional, reviewsApproved, PostCSS limitat, garda WhatsApp (D19)
30ee768 build: @astrojs/check 0.9.10 + typescript 5.9.3 (devDependencies, versiuni fixe)
```

(+ commit-ul acestui raport)

---

# A. Pregătirea

## A.1 `@astrojs/check`

**Versiunile.** `@astrojs/check` **0.9.10** și `typescript` **5.9.3** (cel deja folosit de Astro), ca devDependencies
fixe, plus `"overrides": { "@astrojs/language-server": "2.16.16" }`.

De ce e nevoie de override: ultima versiune (`@astrojs/check` 0.9.12, cu language-server 2.17.4) nu merge cu
compilatorul din Astro 5 (`@astrojs/compiler` 2.13.1). Același lucru se întâmplă cu 0.9.10, care rezolvă la 2.17.4
prin caret:

```
$ npx astro check          # cu @astrojs/check 0.9.12
There was an error transforming /home/user/roxana-elena-badila/src/components/Breadcrumbs.astro to TSX. …
Error: TypeError: (0 , astro2tsx_1.convertToTsx) is not a function.
exit 1
```

Ultima linie 2.16.x (2.16.16) depinde de `@astrojs/compiler ^2.13.1`, deci e compatibilă:

```
$ npm ls @astrojs/language-server @astrojs/compiler
+-- @astrojs/check@0.9.10
| `-- @astrojs/language-server@2.16.16 overridden
|   `-- @astrojs/compiler@2.13.1 deduped
`-- astro@5.18.2
  `-- @astrojs/compiler@2.13.1
```

Override-ul se scoate odată cu upgrade-ul de Astro (task separat).

**Rezultatul:**

```
$ npx astro check
Result (81 files):
- 6 errors
- 0 warnings
- 5 hints
```

Pe fișiere (toate **existau înainte de etapa 1**; nu le-am atins):

| Fișier | Tip | Diagnostic |
| --- | --- | --- |
| `src/components/home/Coperta.astro:8` | eroare | ts(2307) Cannot find module `'../../assets/photos/IMG_9806.JPG'` |
| `src/components/home/CutiaEmotii.astro:17` | eroare | ts(2307) Cannot find module `'../../assets/photos/IMG_9825.JPG'` |
| `src/components/home/Interviu.astro:7` | eroare | ts(2307) Cannot find module `'../../assets/photos/IMG_9807.JPG'` |
| `src/pages/blog/[slug].astro:13` | eroare | ts(2307) Cannot find module `'../../assets/photos/IMG_9806.JPG'` |
| `src/pages/despre.astro:8` | eroare | ts(2307) Cannot find module `'../assets/photos/IMG_9807.JPG'` |
| `src/pages/images/roxana-badila.jpg.ts:27` | eroare | ts(2345) `Buffer` nu e `BodyInit` (`new Response(jpg, …)`) |
| `src/content.config.ts:6` | sugestie | ts(6133) `image` nefolosit |
| `docs/homepage-editorial/verify-home.cjs:138` | sugestie | ts(6133) `seen` nefolosit |
| `docs/perf-hero-lcp/perfverify.cjs:49` | sugestie | ts(6133) `n` nefolosit |
| `docs/typography-tokens/scripts/measure.cjs:3` | sugestie | ts(6133) `fs` nefolosit |
| `docs/typography-tokens/scripts/verify.cjs:138` | sugestie | ts(6133) `seen` nefolosit |

(CLI-ul afișează sugestiile pe rând drept „warning”, dar în total le numără ca „hints”.)

Ce înseamnă erorile, fără să le repar acum:

- **Primele 5** sunt aceeași cauză: tipurile din Astro declară `*.jpg` cu litere mici, iar fotografiile se numesc
  `IMG_98xx.JPG`. Build-ul merge (Vite nu ține cont de majuscule la extensie). Remedierea: o declarație `*.JPG` în
  `src/env.d.ts` sau redenumirea fișierelor în `.jpg`. Recomand redenumirea, odată cu mutarea paginilor care le
  folosesc (etapa 2).
- **A șasea** e o nepotrivire de tipuri Node/DOM. Remedierea: `new Response(new Uint8Array(jpg), …)`.

**Fișierele din etapa 1: 0 erori.** Ca să fiu sigur că `.tsx`-urile noi chiar sunt verificate, am introdus temporar
o eroare în `Logo.tsx` și am anulat-o după:

```
src/components/site/Logo.tsx:66:14 - error ts(2322): Type 'string' is not assignable to type 'number'.
- 7 errors
```

`astro check` nu e în lanțul de build (ar pica din cauza erorilor vechi); comanda e documentată în `CLAUDE.md`.

## A.2 Documentația (`fced774`)

- **`CLAUDE.md`:**
  - comenzile: `check-config` în `build` și în `check`, plus `npx astro check`;
  - secțiunea nouă „Garda de configurare”: ce verifică, că rulează înainte de `astro build`, pe orice branch, fără
    escape hatch, și cum pică;
  - convenția „șir gol = fără telefon”, cu e-mailul obligatoriu;
  - `reviewsApproved`;
  - garda WhatsApp restrânsă (D19);
  - secțiunea „Sistemul nou de stiluri”: limitarea PostCSS la `src/styles/site/` și motivul ei, regula „fără CSS
    comun în ambele layout-uri”.
- **`docs/cloudflare-pages.md`:**
  - lanțul complet de build (lipseau și `check-outline` și `check-og`, nu doar `check-config`);
  - un tabel al gărzilor (unde rulează, ce le face să pice);
  - convențiile pentru telefon, `reviewsApproved`, limitarea PostCSS și garda WhatsApp.

## A.3 Fonturile (`5ae4d68`)

**Decizia: Instrument Sans (corp), Fraunces (titluri), Caveat (doar „Roxana”).**

| Font | Sursă | Fișiere (în `src/assets/fonts/site/`) | Mărime |
| --- | --- | --- | --- |
| Instrument Sans | `@fontsource-variable/instrument-sans` 5.3.1 (OFL-1.1), fișierele „wght” (fără axa `wdth`) | `instrument-sans-latin-normal.woff2` (wght 400–700) | 30 092 B |
| | | `instrument-sans-latin-ext-normal.woff2` (redus: Ă ă Ş ş Ș ș Ț ț) | 2 284 B |
| Caveat 600 | `@fontsource/caveat` 5.3.1 (OFL-1.1) | `caveat-600-roxana.woff2` (subset la „Roxana”: R a n o x) | 3 508 B |
| Fraunces | fișierele existente din `src/assets/fonts/` (opsz + wght; italic 500) | — | refolosite |

- **Generare:** `scripts/build-fonts-site.py`, separat de `build-fonts.py`, ca fonturile paginilor vechi să nu se
  regenereze. Rulat de două ori: aceleași hash-uri (determinist). Scrie și `src/assets/fonts/site/coverage.json`
  (Instrument Sans 212 · Fraunces 229 · Fraunces italic 229 codepoint-uri).
- **`@font-face`:** în `src/styles/site/fonts.css`, inclus prin `@import` doar în `site.css`.
- **Tokenurile:** schimbate doar în `src/styles/site/tokens.css` (`--font-body: 'Instrument Sans'…`,
  `--font-hand: 'Caveat'…`).
- **Preload:** `Site.astro` preîncarcă Instrument Sans latin + Fraunces latin, în loc de Inter.

**Paginile vechi** (instantaneul de la sfârșitul etapei 1): `IDENTIC cu sfârșitul etapei 1: 14 pagini`. Nimic nu s-a
activat pe ele.

**Verificarea cu fonttools** (`build-fonts-site.py`, pe sursa cu nume de glife, apoi pe fișierul generat):

```
Instrument Sans — sursa (@fontsource-variable/instrument-sans):
    Ș U+0218  glifă uni0218    componente ['S', 'uni0326']
    ș U+0219  glifă uni0219    componente ['s', 'uni0326']
    Ț U+021A  glifă uni021A    componente ['T', 'uni0326']
    ț U+021B  glifă uni021B    componente ['t', 'uni0326']
  instrument-sans-latin-normal.woff2      30092 B  axe: wght 400–700  Â â Î î: da
  instrument-sans-latin-ext-normal.woff2   2284 B  cmap: Ă ă Ş ş Ș ș Ț ț
Caveat 600 — sursa (@fontsource/caveat), latin-ext, pentru verificarea virgulei:
    Ș U+0218  glifă uni0218    componente ['S', 'uni0326']
    ș U+0219  glifă uni0219    componente ['s', 'uni0326']
    Ț U+021A  glifă uni021A    componente ['T', 'uni0326']
    ț U+021B  glifă uni021B    componente ['t', 'uni0326']
  caveat-600-roxana.woff2                  3508 B  static, glife: Ranox (pentru „Roxana”: toate)
Fraunces — fișierele existente din src/assets/fonts/ (refolosite):
  fraunces-latin-ext-normal.woff2        Ș ș Ț ț Ă ă: da
  coverage.json: Instrument Sans normal 212 · Fraunces normal 229 · Fraunces italic 229 codepoint-uri
Total fișiere noi: 35884 B
Diacritice românești: prezente, Ș ș Ț ț cu virgulă dedesubt.
```

`uni0326` = U+0326, virgula de dedesubt combinantă. Sedilele din aceleași fonturi folosesc `uni0327` (Instrument Sans)
și `cedilla` (Caveat), deci sunt glife diferite. În fișierul Instrument Sans generat (glifele fără nume), Ș ș Ț ț au
componenta `glyph00016`, iar Ş ş `glyph00017`: aceeași separare, păstrată după subset.

**Randarea** (`docs/redesign-pregatire-etapa-2/fonts-check.cjs`). Prin DevTools (`CSS.getPlatformFontsForNode`) se
vede fontul care a desenat efectiv fiecare mostră de pe `/dev/site/`:

```
"body":    ["Instrument Sans (web) ×19"]
"display": ["Fraunces (web) ×19"]
"hand":    ["Caveat SemiBold (web) ×6"]
"h1":      ["Fraunces (web) ×22"]
"lead":    ["Instrument Sans (web) ×140"]
```

Niciun caracter nu cade pe un font de sistem. Capturi (densitate 2):

- `docs/redesign-pregatire-etapa-2/fonturi-dev-site.webp`: cele trei fonturi, cu „Ș ș Ț ț Ă ă Â â Î î”,
  „Ședința, în Brașov, față în față.” și semnătura „Roxana”.
- `docs/redesign-pregatire-etapa-2/virgula-vs-sedila.webp`: Ș ș Ț ț (virgulă) lângă Ş ş (sedilă, cu fucsia), la
  88 px, pentru fiecare font. Pagină de test separată de site, pentru că sedilele nu pot apărea în `dist/`.

**Patru lucruri de știut:**

1. **În Instrument Sans, sedila arată ca o virgulă** (vezi captura): Ş și Ș sunt aproape identice vizual. Un text
   lipit greșit, cu sedile, n-ar putea fi deosebit cu ochiul. Garda din `dist/` le respinge oricum, deci nu ajung
   publice; la verificarea manuală a textelor, captura nu ajută, garda da.
2. **Instrument Sans are 23 de codepoint-uri pe care Inter le are**, între ele ± ² ½ ′ ″ ʼ, spațiile fine și Ţ ţ cu
   sedilă. Niciunul nu apare în textul vizibil al site-ului (verificat pe `dist/`). La etapa 2, `check-font-coverage`
   trebuie să folosească noul `coverage.json` pentru paginile mutate.
3. **Fraunces nu are axa SOFT** (fișierele refolosite sunt opsz + wght). `font-variation-settings: 'SOFT' 60` din
   redesign rămâne fără efect, deci titlurile sunt puțin mai „tăioase” decât în capturile v2. Dacă vrei aspectul
   exact: o instanță cu SOFT fixat la 60, din fișierul „full” al `@fontsource-variable/fraunces` (deja instalat),
   la aceeași greutate. Nu am făcut-o: decizia a fost „Fraunces”, fără SOFT.
4. **CSS-ul nou crește la 40 111 B brut / 16 568 B gzip** (era 36 649 / 14 064). Vite inlinează fișierele de font sub
   4 KB ca `data:` (latin-ext și Caveat), lucru permis de CSP (`font-src 'self' data:`), ca la paginile vechi.

**Header-ul față de v2, cu fonturile noi** (același `header-diff.cjs`; rezultatele etapei 1 au rămas neschimbate,
cele noi sunt în `docs/redesign-pregatire-etapa-2/header-diff-fonturi*`):

```
== 1440px  pixeli diferiți 4.90%   (etapa 1: 5.73%)
 CTA v2 {"x":1049,"y":14,"w":290,"h":48}  acum {"x":1051,"y":14,"w":288,"h":48}  Δ {"dx":2,"dy":0,"dw":-2,"dh":0}
 segmente v2   [[101,367],[531,624],[657,709],[728,737],[781,823],[857,887],[1049,1338]]
 segmente acum [[101,367],[569,662],[695,747],[766,775],[820,851],[1051,1338]]
== 1920px  pixeli diferiți 3.57%   (etapa 1: 4.32%)
 CTA Δ {"dx":2,"dy":0,"dw":-2,"dh":0}
```

Logo-ul e acum identic (101–367). CTA-ul intră în ±2 px. Lățimile elementelor din nav sunt identice cu v2
(„Despre mine” 93 px, „Servicii” 52 px); lista e doar mutată, pentru că lipsește „Tarife” (D16).

Testele din browser ale etapei 1, rulate din nou cu fonturile noi: axe 0 încălcări, nimic ascuns fără JS, 0 cereri
JS.

---

# B. Planul etapei 2: mutarea paginilor publice pe layout-ul nou

## B.1 Principii

1. **Etapa 2 mută designul, nu textul.** Fiecare pagină păstrează textul actual din Astro, cu excepția deciziilor
   deja luate: D9 (textul CBT din v2), D18 (corectura „Membră a Colegiului…”, odată cu footer-ul public), D6 (fără
   poza de lângă scrisoare). Drafturile Biela (✎) intră doar după Î7. Așa, fiecare diff de text din etapa 2 e mic și
   explicabil.
2. **URL-urile, canonical-ul, JSON-LD-ul și meta/OG rămân identice** (în afară de schimbările listate explicit pe
   pagină). Diferențele se verifică automat.
3. **Paginile noi** (copii și adolescenți, părinți, dezvoltare personală, `/chestionar/`, `/tarife/`) **nu intră în
   etapa 2**. Depind de Î7, Î8, Î9 și de insula chestionarului, deci vin în etapa 3.

## B.2 Cum evit o perioadă în care `develop` are două stiluri amestecate

**`develop` nu primește nimic până nu sunt mutate toate paginile publice.** Tot portul stă pe `redesign/port`; când
toate cele 13 URL-uri publice + 404 sunt pe `Site.astro` și curățenia e făcută (B.4, pasul 9), se face **o singură
îmbinare** `redesign/port` → `develop`. Pe `develop` se trece direct de la vechi la nou, fără stare intermediară.

- **Pentru verificare pe parcurs:** preview Cloudflare pe branch-ul publicat drept `design/redesign-port`
  (prefixul e deja în lista de preview, `noindex`). Starea mixtă există doar acolo. Push-ul îl fac doar când îmi
  ceri.
- **Variantă, la alegerea ta:** commit-urile din etapa 1 care nu țin de stil (garda D19, corecția `.reveal` fără JS,
  `check-config`, documentația) pot ajunge pe `develop` mai devreme, prin cherry-pick. Nu amestecă stiluri.
- **Ce evit:** un flag care comută layout-ul per pagină pe `develop`. Ar fi exact starea mixtă pe care vrei s-o
  eviți, plus cod de șters.
- **Riscul îmbinării unice:** conflicte cu ce se mai modifică pe `develop` între timp. Le reduc îmbinând `develop` în
  `redesign/port` la începutul fiecărei pagini.

## B.3 Verificările care rulează la fiecare pagină

Le automatizez la începutul etapei (pasul 0), extinzând scripturile din etapa 1:

| Cod | Verificare | Cum | Criteriu |
| --- | --- | --- | --- |
| V1 | Build + toate gărzile | `npm run build`; `PRODUCTION_BUILD=1 npm run build` (aceeași listă de placeholdere ca înainte) | verde; `astro check` fără erori noi |
| V2 | Paginile încă nemutate | `assets-snapshot.cjs` | CSS și JS identice cu instantaneul precedent |
| V3 | Fără JS | `verify.cjs`, extins cu lista paginii | H1 vizibil, nimic ascuns, nav ca listă, footer + 112 vizibile |
| V4 | axe | la 375 și 1440 px, toată pagina | 0 încălcări |
| V5 | Diff vizual față de v2 | `header-diff.cjs` generalizat la primul ecran (capturile v2 sunt doar 900 px, fără articole și 404) | geometrie ±2 px pe elementele comune; diferențe de text doar unde textul e intenționat diferit (principiul 1) |
| V6 | JSON-LD | script nou: extrage `application/ld+json` înainte/după, normalizează, face diff | identic, în afară de schimbările listate pe pagină |
| V7 | Meta/OG unice | script nou: `title`, `description`, `og:title/description/url/image/type`, `twitter:*` pe toate paginile | identice cu înainte pe pagina mutată; **niciun `title` sau `description` duplicat** pe site |
| V8 | Canonical + sitemap | `check-site-url` + comparația `<link rel="canonical">` și `sitemap-0.xml` | aceleași URL-uri, cu bară finală |
| V9 | Textul vizibil | `cdiff.mjs`, adaptat înainte/după | doar diferențele intenționate |
| V10 | Acoperirea fonturilor | `check-font-coverage` cu `coverage.json` per layout (paginile cu `data-layout="site"` contra fonturilor noi) | 0 caractere fără glifă |
| V11 | Performanță (paginile cu fotografii) | Lighthouse mobil, ca în `docs/perf-hero-lcp.md` | LCP și CLS ≤ baseline-ul paginii vechi |
| V12 | Interacțiuni | tastatură, `prefers-reduced-motion` (FAQ, cartonașe, meniu) | ca în etapa 1 |

V10 înseamnă o modificare a unei gărzi existente (`check-font-coverage.mjs`, care doar avertizează). E necesară ca
să nu se verifice paginile noi contra lui Inter. O fac în pasul 0, cu acordul tău.

## B.4 Ordinea și conținutul fiecărui pas

Ordinea merge de la simplu la complex: întâi paginile fără fotografii și fără interacțiuni, ca layout-ul și
verificările să fie testate pe conținut real înainte de homepage. Paginile care depind de o întrebare deschisă vin
după ce ai răspuns.

| # | Pagina | Motivul ordinii | Ce se portează | Depinde de | Verificări în plus față de B.3 | Efort |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | **Infrastructura etapei** | Totul o folosește | Componentele de conținut (`PageIntro`, `Steps`, `Faq`, `CtaBlock` cu evantaiul pe clase, `ServiceFormat`, `Breadcrumbs`, `ArticleList`, `Eyebrow`) + `Picture.astro` (2:3, fără crop); scripturile V5–V7, V9; V10; footer-ul cu corectura D18 | Î4 (doar forma cadrului foto: componenta acceptă ambele variante) | pagină `/dev/componente/` | 1–1,5 zile |
| 1 | `/404.html` | Nu e în sitemap, nu are canonical: cel mai mic risc; primul test pe conținut real | `PageIntro` + două link-uri; arcul gol din v2 (decorativ, fără fotografie) | — | V7: `noindex`, fără canonical | 0,25 zi |
| 2 | `/confidentialitate/` | Fără fotografii; validează garda „cabinet” (excepția legală) pe layout-ul nou | `PageIntro`, lista de definiții, nota; placeholderele `[[…]]` rămân (CIF-ul 54705159 intră în config, era decis) | — | garda „cabinet” doar aici; diff de text: doar CIF-ul | 0,5 zi |
| 3 | `/blog/` + 3 articole | Fără insule; testează tipografia lungă, cuprinsul, `Article` + `FAQPage` | carduri `ArticleList`, `prose-article`, caseta de autor, nota informativă, CTA; textul din colecția Markdown, neschimbat | **Î12** (treapta H1 a articolelor), **Î4** (avatarul 2:3) | V6: `Article`, `FAQPage`, `BreadcrumbList` identice; V9: corpul articolelor identic | 1 zi |
| 4 | `/contact/` | Fără fotografii; cele două variante `isLive` | intro, mesajul 112, calendar/e-mail (placeholdere), pașii, FAQ; **fără formular** (D7); FAQ-ul pe grupuri doar cu întrebările actuale | **Î7** (întrebările noi din FAQ) | `isLive=true` simulat pe o copie în `/tmp`: textele de programare + garda `WHEN_LIVE` | 0,5 zi |
| 5 | `/servicii/` + 4 pagini de serviciu (inclusiv `sedinte-online`) | Primul grup cu fotografii; închide datoria tehnică 7 (o singură colecție de servicii) | colecția unică `src/content/servicii/`, cardurile, secțiunea CBT (D9, textul v2, cu `<details>`), `ServiceFormat` (doar online + „Brașov, la cerere”), FAQ-urile actuale | **Î4**, **Î8** (formulările „Fizic”), **Î7** | V6: `Service` identic (fără audiențe noi); V11; nav, footer, `llms.txt` din colecție | 1,5 zile |
| 6 | `/despre/` | Fotografie mare + credențiale: după ce Î4 e închisă | intro cu portret 2:3, abordarea, credențialele (3 carduri actuale), nota COPSI corectată (D18), CTA | **Î4**, **Î7**, **Î9** (rămâne deschisă; nu intră nimic nou) | V11 (LCP portret) | 0,75 zi |
| 7 | `/` (homepage) | Cea mai complexă și cea mai vizibilă: la final, pe componente deja verificate | hero (LCP), scrisoarea fără fotografie (D6), cartonașele (vanilla, tot conținutul în HTML, textele actuale + `<Provizoriu>`), banda închisă, interviul, FAQ, `Reviews` (ascunsă), CTA, articole. **Fără** „Pentru cine lucrez” și fără teaserul chestionarului (trimit spre pagini din etapa 3) | **Î4**, **Î7**, **Î8**, **Î10** | V11 (LCP ≤ baseline), V12 (cartonașe: tastatură, Escape, fără JS), V6: `FAQPage` identic | 1,5–2 zile |
| 8 | Curățenia | Fără ea, îmbinarea ar aduce cod mort pe `develop` | ștergerea `Base.astro`, `global.css`, `home.css`, `tokens.css`, `signature.css`, componentele vechi, `/dev/tokens/`, `build-fonts.py` și fișierele Inter (dacă nu mai sunt folosite); scoaterea limitării PostCSS; `check-font-coverage` doar pe noul `coverage.json`; redenumirea `.JPG` → `.jpg` (închide erorile `astro check`); `CLAUDE.md` | **Î16** (imaginea OG) | V1–V10 pe tot site-ul; `astro check` 0 erori | 0,5–1 zi |
| 9 | Îmbinarea în `develop` | — | `redesign/port` → `develop` (după acordul tău) | — | build pe `develop`; preview Cloudflare | — |

**Total: ~7,5–9,5 zile-om.**

## B.5 Întrebările deschise (verbatim din `docs/redesign-port-inventar.md`) și recomandarea mea

> 4. **Fotografii:** cadre 2:3 fără `object-cover` (recomandat). Arcul rotunjește colțurile de sus ale fotografiei.
>    Accepți masca de arc sau vrei fotografiile în dreptunghi cu colțuri mici?

**Recomandare:** fotografia în **dreptunghi 2:3 cu colțuri de 12 px**, iar arcul ca formă decorativă **în spatele**
ei (contur salvie sau fundal roz pal), nu ca mască. După D6 („nicio fotografie nu se decupează”), masca de arc ar
tăia colțurile de sus ale fiecărei fotografii. Metafora „ușii” rămâne, iar fotografia rămâne integrală. Blochează
pașii 3 (avatar), 5, 6 și 7.

> 7. **Drafturile Biela** (toate rândurile ✎ din C): le portăm marcate cu `<Provizoriu>` (develop le arată, producția e
>    blocată până confirmă Roxana; recomandat) sau așteptăm confirmarea înainte de port?

**Recomandare:** **niciun draft în etapa 2** (principiul 1). Etapa 2 mută designul pe textul actual. Drafturile intră
în etapa 3, cu `<Provizoriu>`, după ce Roxana le citește într-un singur document (`docs/confirmari-roxana.md`, cu
draftul lângă textul actual). Motivul: dacă le amestecăm acum, fiecare diff de pagină devine „design + text nou” și
nu mai poate fi verificat separat. Excepție: D9 (textul CBT), deja decis.

> 8. **Poziționare:** copiii „în Brașov, față în față” și „Fizic: Brașov” pe copertă schimbă regula 1 din `CLAUDE.md`.
>    Actualizăm regula („online și față în față în Brașov”), sau păstrăm „la cerere” peste tot, inclusiv la copii?

**Recomandare:** **păstrăm „la cerere” peste tot în etapa 2.** Faptele de pe copertă rămân cele actuale
(fără „Fizic: Brașov”), `ServiceFormat` arată doar „Online” și „Față în față, în Brașov, la cerere”. Regula 1 se
schimbă doar după ce Roxana confirmă în scris cum lucrează cu copiii (punctul deschis 3 din notele redesign-ului), și
atunci odată cu `identity.reach`, `defaultDescription` și JSON-LD-ul, în etapa 3.

> 10. **Link-urile cartonașelor:** accepți rutele propuse de redesign (C, Acasă) în locul `[[LINK cartonaș]]`?

**Recomandare:** **da, pentru cele 4 care duc la pagini existente** (consiliere, ședințe online, articolul CBT ×2,
psihoterapie individuală), marcate `<Provizoriu>` până confirmă Roxana. Pentru „Nu sunt destul”, redesign-ul trimite
la `/servicii/dezvoltare-personala/`, care intră abia în etapa 3. Până atunci, link-ul spre articolul CBT (cum era în
v1).

> 12. **Lățimea și scara:** confirmi trecerea la 1440 px și la titlurile mari (până la 92 px) ale redesign-ului,
>     păstrând o treaptă separată pentru H1-ul articolelor (F.7.9)?

**Recomandare:** **da, cu treapta separată pentru articole**: H1 de articol `clamp(2rem, 1.6rem + 1.5vw, 2.75rem)`
(32 → 44 px), ca acum în Astro. Cu `display-xl` (până la 92 px), titlurile de 60–78 de caractere ar avea 5–6 rânduri
pe desktop. Blochează pasul 3.

> 16. **(v2) Logo și favicon:** adoptăm monograma nouă (SVG-ul ei + `npm run icons`) și o regenerăm și pe imaginea OG?

**Stare:** logo-ul și favicon-ul sunt **decise și făcute** (D8, etapa 1). Rămâne doar imaginea OG.
**Recomandare:** **da, în pasul 8** (curățenia), o singură dată, cu fonturile acum decise (Fraunces + Instrument
Sans) și monograma. `check-og` cere `npm run og` oricum dacă se schimbă textul; schimbarea de design trebuie
comandată explicit.

**Notă:** **Î9** (credențialele: „Profesor Consilier Școlar”, fișa pentru comisie) rămâne și ea deschisă, dar n-ai
cerut-o în lista de mai sus. Pe planul de față nu blochează nimic: etapa 2 nu introduce nicio credențială nouă
(pasul 6 păstrează cele 3 carduri actuale).

## B.6 Ce cer de la tine înainte de etapa 2

1. Răspunsurile la Î4 și Î12 (blochează pașii 3, 5, 6 și 7; pașii 0, 1, 2 și 4 pot începe fără ele).
2. Acordul pentru V10 (`check-font-coverage` per layout: modificarea unei gărzi existente).
3. Confirmarea strategiei din B.2: o singură îmbinare în `develop`, preview doar pe `design/redesign-port`, și dacă
   vrei cherry-pick-ul timpuriu pentru D19, corecția `.reveal` și `check-config`.
4. Opțional: Fraunces cu SOFT 60 (A.3, punctul 3).
