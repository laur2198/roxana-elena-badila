# Etapa 2 a portului: mutarea paginilor publice pe layout-ul nou

Branch: `redesign/port` (local, fără push) · Planul: `docs/redesign-port-pregatire-etapa-2.md`, partea B ·
Deciziile: D20–D30 (`docs/redesign-port-decizii.md`). Câte un paragraf pe pas, cu verificările rulate.

**Verificările standard** (B.3 din plan), rulate la fiecare pas:

| Script | Ce verifică |
| --- | --- |
| `npm run build` | toate gărzile (inclusiv `check-config` și `check-font-coverage` per layout, D26) |
| `docs/redesign-etapa-1/assets-snapshot.cjs` | V2: CSS/JS ale paginilor încă nemutate, față de `docs/redesign-etapa-2/baza-assets.json` |
| `docs/redesign-etapa-2/page-facts.cjs` + `page-compare.cjs` | V6–V9: meta/OG, canonical, JSON-LD, textul din `<main>`/header/footer față de `baza-facts.json`; unicitatea title/description |
| `docs/redesign-etapa-2/page-check.cjs` | V3, V4, D24: fără JS, axe, overflow și cuvinte rupte la 320/375/1440 px |
| `docs/redesign-etapa-2/fold-diff.cjs` | V5: primul ecran față de capturile v2 |

## Înainte de pasul 0

### D27: corecția `.reveal` și garda D19 pe `develop`

Branch-ul `fix/reveal-fara-js-garda-whatsapp`, din `develop` (`37779ce`), conține cherry-pick doar pentru `da67de9`
(`.reveal`) și `d9c7082` (D19). Într-un worktree separat, cu `npm ci` propriu:

```
$ npm run build
✓ build-headers: CSP cu 4 hash(uri) de script, 0 de stil, din 15 pagini · …
✓ check-site-url: 227 URL-uri absolute … · toate link-urile interne cu bară finală
✓ check-outline: 15 pagini, 167 titluri, fără salturi, câte un <h1>
✓ check-og: OG 1200×630 55.0 KB (text = config) · foto 800×1200 50.5 KB, fără EXIF
check-font-coverage: toate caracterele au glifă în fonturile web.
check-placeholders: fără erori blocante (doar avertismentele de mai sus).
build exit 0
$ PRODUCTION_BUILD=1 npm run build
check-placeholders: 74 problem(e) găsite în dist/        ← exit 1, aceeași listă ca înainte
$ … wa.me/40722123456 + wa.me/407XXXXXXXX injectate în dist/contact/:
    găsit : wa.me/407XXXXXXXX
    motiv : link WhatsApp fictiv                         ← exit 1; numărul real trece
```

Îmbinat în `develop` (local, fără push): `fb2ba01 Merge branch 'fix/reveal-fara-js-garda-whatsapp' into develop`,
2 fișiere (`global.css`, `check-placeholders.mjs`). Apoi `develop` → `redesign/port` (`f68788b`), fără diferență
de conținut. `main` nu a fost atins.

**De știut:** comentariul din garda D19 spune că formatul numărului real e validat de `check-config.mjs`, care pe
`develop` nu există încă (rămâne în port, D27). Până la îmbinarea portului, comentariul descrie o gardă care vine;
regula însăși e corectă pe `develop`.

### D28: Fraunces SOFT 60 — adoptat

Instanța din fișierul „full” (`@fontsource-variable/fraunces`), cu SOFT 60 și WONK 1 (valoarea implicită, aceeași
ca în fișierele „standard”), păstrează opsz și wght (italicul la wght 500):

```
fraunces-soft60-latin-normal.woff2           66140 B  axe: ['opsz', 'wght']
fraunces-soft60-latin-ext-normal.woff2        6956 B  axe: ['opsz', 'wght']
fraunces-soft60-latin-italic-500.woff2       42368 B  axe: ['opsz']
fraunces-soft60-latin-ext-italic-500.woff2    3808 B  axe: ['opsz']
total actual 120356 B · total SOFT 60 119272 B · diferență -1084 B (-1.1 KB)
```

**Adaugă −1 084 B** (e mai mic), deci sub pragul de 30 KB: adoptat (`ece2be2`), doar pe `Site.astro`. Paginile
vechi rămân pe fișierele lor (V2: identice). Virgula dedesubt e verificată (componenta `commaaccentbelowcmb` în
Fraunces); captura `docs/redesign-pregatire-etapa-2/virgula-vs-sedila.webp` arată SOFT 60 lângă Fraunces-ul vechi.

## Pasul 0: infrastructura

Commit-uri: `4f3ad30`, `7b43d78`, `31468c6`, `248aab2`.

- **Componentele de conținut** (Preact, statice, 0 JS), în `src/components/site/`: `PageIntro`, `Steps`, `Faq`,
  `CtaBlock` (evantaiul de cartonașe pe clase, fără `style=`), `Breadcrumbs`, `Eyebrow`.
- **`Photo.astro`** (D20): `<Picture>` 2:3, colțuri de 12 px, fotografia întreagă, arcul (contur sau roz pal) în
  spate, `aria-hidden`.
- **`Words`:** cuvintele cu cratimă care au o parte de cel mult 4 litere (clitice și articole: „să-ți”, „într-o”,
  „site-ului”) nu se rup la capăt de rând. Compusele lungi („cognitiv-comportamentală”) se pot rupe la cratimă,
  altfel ar ieși din ecran la 320 px.
- **Treapta `display-article`** (32–44 px, D24).
- **Footer:** „Membră a Colegiului Psihologilor din România (COPSI)” (D18), din câmpul nou
  `professional.copsiMembershipGenitive`.
- **Submeniul Servicii:** `aria-label`-ul lui e acum „Servicii” (textul existent). Formularea din etapa 1 nu exista
  în Astro (D21).
- **Pagina `/dev/componente/`** randează componentele cu cele mai lungi titluri reale ale site-ului.
- **`check-font-coverage` per layout și blocantă** (D26): `<html data-layout="site">` pe `Site.astro`. Demonstrația,
  pe o copie în `/tmp/guard-fonts`:

```
### 1) „½” (U+00BD) pe o pagină din layout-ul VECHI: Inter are glifa, deci trece
check-font-coverage: toate caracterele au glifă în fonturile layout-ului lor.
exit=0
### 2) aceeași pagină marcată data-layout="site": Instrument Sans nu are „½” → pică
✗ check-font-coverage: 1 caracter(e) fără glifă în fonturile layout-ului lor (s-ar desena cu fontul de rezervă)
  [layout nou] „½” U+00BD — lipsește din: Instrument Sans normal · 1 pagină
      /despre/  (dist/despre/index.html, ×1)  …Despre mine ½ Bună, sunt Roxana. Sunt p…
Build oprit. Înlocuiește caracterul în sursă sau adaugă-l în fontul layout-ului (build-fonts*.py).
exit=1
### 3) „Ł ó ź” (latin-ext nesubsetat) pe o pagină din layout-ul VECHI → pică în continuare
✗ check-font-coverage: 2 caracter(e) fără glifă în fonturile layout-ului lor (s-ar desena cu fontul de rezervă)
  [layout vechi] „Ł” U+0141 — lipsește din: Inter normal, Fraunces normal, Fraunces italic · 1 pagină
  [layout vechi] „ź” U+017A — lipsește din: Inter normal, Fraunces normal, Fraunces italic · 1 pagină
exit=1
```

- **Instrumentele de verificare** (tabelul de sus) și **baza** (`baza-facts.json`, `baza-assets.json`), luate
  înaintea oricărei mutări.
- **Declarația `*.JPG`** (`src/env.d.ts`, D29 adus înainte, ca paginile mutate să nu adune erori de tip):
  `astro check` scade de la 6 la 1 eroare (rămâne Buffer/Response, pentru pasul 8).

**Verificări:**

```
$ npm run build                          → exit 0, 17 pagini, toate gărzile verzi
V2: paginile vechi IDENTICE cu baza: 14
✓ page-compare: 14 pagini; meta, canonical, JSON-LD și text identice cu baza …; fără title/description duplicate
$ page-check /dev/componente/ /dev/site/
/dev/componente/  H1 „Evaluare psihologică clinică online pentru adulți” · ascunse fără JS 0 · overflow 320/375: 0/0 px · cuvinte rupte 0 · axe 0
/dev/site/  H1 „Sistemul nou: fundația” · ascunse fără JS 0 · overflow 320/375: 0/0 px · cuvinte rupte 0 · axe 0
✓ page-check: 2 pagin(i), 320/375/1440 px, cu și fără JS: fără conținut ascuns, fără overflow, fără cuvinte rupte, axe 0
```

Prima rulare a prins două probleme, corectate înainte de commit: overflow-ul de 27 px la 320 px venea din cardurile
de logo de pe `/dev/site/` (doar pagina de dezvoltare), iar „site-|ului” era rupt într-un `.lead` (de aici `Words`).

## Pasul 1: `/404.html`

Pe `Site.astro`, cu designul `NotFound.tsx` din v2 (ușa goală cu un cartonaș „404” căzut din pachet, decorativ,
`aria-hidden`) și textele de dinainte: „Eroare 404”, titlul, lead-ul, „Acasă” și CTA-ul. `noindex`, fără canonical,
ca înainte.

Diferențele de text față de bază, toate permise explicit în `docs/redesign-etapa-2/permise.json`:

- **`main +404`:** cifra din cartonașul decorativ (`aria-hidden`).
- **`header -Toate serviciile`:** în meniul nou, link-ul „Servicii” duce chiar la pagina de ansamblu, ca în v2
  (header-ul aprobat în etapa 1). Valabil pe toate paginile mutate (cheia `*`).
- **footer:** mesajul 112 e mutat la începutul footer-ului (aceeași frază), iar „Membră Colegiul…” devine „Membră a
  Colegiului…” (D18). Valabil pe toate paginile mutate.

```
· /404.html [base → site]
    · main +404 (permis)
    · header -Toate serviciile (permis)
    · footer … (permis) ×4
✓ page-compare: 14 pagini; meta, canonical, JSON-LD și text identice cu baza (în afară de cele permise); fără title/description duplicate
V2: paginile încă nemutate IDENTICE cu baza: 13
/404.html  H1 „Pagina nu a fost găsită” · ascunse fără JS 0 · overflow 320/375: 0/0 px · cuvinte rupte 0 · axe 0
✓ page-check: 1 pagin(i), 320/375/1440 px, cu și fără JS: …, axe 0
check-font-coverage: … layout vechi: 13 … · layout nou: 1 … · toate caracterele au glifă în fonturile layout-ului lor.
```

V5: nu există captură v2 pentru 404. Capturile noi sunt în `docs/redesign-etapa-2/capturi/404.html-*.webp`.

## Pasul 2: `/confidentialitate/`

Designul `Privacy.tsx` din v2: cuprins lateral pe desktop (`aria-label="Cuprins"`, eticheta existentă din articole),
lista de definiții pe două coloane și nota într-o casetă salvie. Textele sunt cele de dinainte; markerii
`<Provizoriu>` (denumirea juridică, politica) rămân. Placeholderele `[[sediu]]` și `[[politica-confidentialitate]]`
rămân vizibile, ca înainte (D21). **CIF-ul 54705159** intră în `legal.fiscalCode`, cum prevedea planul (B.4, pasul 2).

- **Garda „cabinet”:** trece. Denumirea juridică apare doar aici, ca șir exact.
- **Producție:** 73 de placeholdere (înainte 74); singura diferență e `[[CIF]]`.
- **Diferențe permise:** cuprinsul (aceleași două titluri de secțiune) și `-[[CIF]] +54705159`.

```
✓ page-compare: 14 pagini; meta, canonical, JSON-LD și text identice cu baza (în afară de cele permise); …
V2: paginile încă nemutate IDENTICE cu baza: 12
/confidentialitate/  H1 „Confidențialitate și date de identificare” · ascunse fără JS 0 · overflow 320/375: 0/0 px · cuvinte rupte 0 · axe 0
/confidentialitate/ @375: pixeli diferiți 6.6% · monogramă Δx 0 Δy 0 · CTA n/a
/confidentialitate/ @1440: pixeli diferiți 2.9% · monogramă Δx 0 Δy 0 · CTA Δx 2 Δw -2
```

V5 (`capturi/v2-vs-acum-confidentialitate-1440.webp`): același layout ca v2. Diferențele sunt „Tarife” în nav
(ascuns, D16) și CIF-ul completat în loc de pastila „De completat”.

## Pasul 3: `/blog/` și cele trei articole

Indexul folosește `PageIntro` și cardurile din `Blog.tsx` (v2); textul pentru lista goală rămâne cel vechi.
Articolele urmează `Article.tsx`: titlul la treapta `display-article` (D24, 32–44 px prin `clamp()`), linia de meta
(autor, dată, minute de citire), cuprinsul lateral (`aria-label="Cuprins"`), textul cu literă inițială, sursele
(placeholderul `[[SURSE: …]]` rămâne și blochează producția, ca înainte), caseta autoarei (fotografia reală,
2:3, colțuri de 12 px, D20), nota informativă, „Pe scurt” (FAQ), invitația și articolele similare pe rânduri.
JSON-LD (Article, BreadcrumbList, FAQPage) e generat de aceleași funcții. Componentă nouă: `ArticleList.tsx`
(carduri sau rânduri).

- **Overflow la 320 px (31 px), reparat:** butonul principal are `white-space: nowrap`, iar în caseta invitației
  rămâneau 211 px pentru un buton de 296 px. Acum `.btn-primary` are `max-width: 100%` și, sub 640 px,
  eticheta trece pe două rânduri. Caseta are `p-6` pe mobil. Schimbarea atinge doar sistemul nou.
- **Linia de meta la 320 px:** „•” rămânea la capătul rândului după nume. Pe mobil, numele stă pe rândul lui.
- **Diferențe permise:** `-RE` (inițialele din caseta veche a autoarei, înlocuite de fotografie), `+01` (numărul
  rândului din articolele similare) și `+·` (separatorul din meta cardurilor, pe index).
- **Paginile vechi:** numele chunk-ului CSS comun s-a schimbat din `_slug_.*.css` în `contact.*.css`, pentru că
  Vite numește chunk-ul după prima rută care îl folosește, iar articolele nu-l mai folosesc. Conținutul e același
  (același sha), deci V2 compară conținutul, nu numele fișierului: 8 pagini nemutate, toate identice.
- **Producție:** aceleași 80 de apariții blocante ca înainte de pas (niciun placeholder nou, niciunul eliminat).

```
✓ page-compare: 14 pagini; meta, canonical, JSON-LD și text identice cu baza (în afară de cele permise); …
V2 (conținut CSS/JS): nemutate identice cu baza: 8
/blog/  H1 „Resurse despre sănătatea ta emoțională” · ascunse fără JS 0 · overflow 320/375: 0/0 px · cuvinte rupte 0 · axe 0
/blog/atac-de-panica-ce-sa-faci/  H1 „Atac de panică: ce să faci în primele minute” · … 0/0 px · cuvinte rupte 0 · axe 0
/blog/ce-este-terapia-cognitiv-comportamentala/  H1 „Ce este terapia cognitiv-comportamentală (CBT) și pentru ce funcționează” · … 0/0 px · 0 · axe 0
/blog/diferenta-psiholog-psihoterapeut-psihiatru/  H1 „Diferența dintre psiholog, psihoterapeut și psihiatru” · … 0/0 px · 0 · axe 0
✓ page-check: 4 pagin(i), 320/375/1440 px, cu și fără JS: …, axe 0
/blog/ @375: pixeli diferiți 7.8% · monogramă Δx 0 Δy 0 · CTA n/a
/blog/ @1440: pixeli diferiți 4.6% · monogramă Δx 0 Δy 0 · CTA Δx -230 Δw 230
```

V5 (`capturi/v2-vs-acum-blog-*.webp`): același layout ca v2. „CTA Δx −230” e un artefact al detectorului: linkul
activ „Blog” e fucsia, în jumătatea dreaptă a benzii, și detectorul îl lipește de cutia CTA; în captură butonul
are aceeași poziție și lățime. Pentru articole nu există captură v2; le-am verificat pe captura completă la 320 și 1440 px.

## Pasul 4: `/contact/`

Designul `Contact.tsx` din v2, **fără formular** (D7). Coloana din dreapta, unde v2 avea formularul, ține acum
datele de contact (e-mail, „Față în față, în Brașov” cu „La cerere”) și mesajul 112 (`CrisisNotice`). Coloana din
stânga ține intro-ul și butonul de calendar. Urmează pașii (`Steps`, pe fond salvie) și întrebările frecvente.
Ancorele `#cum-decurge` și `#intrebari` rămân, pentru că homepage-ul trimite la `/contact#intrebari`.

- **Textele:** aceleași, pe ambele variante `isLive`. E-mailul rămâne text simplu, ca înainte: placeholderul
  `[[EMAIL]]` într-un `mailto:` ar produce un link stricat.
- **FAQ:** toate cele 6 întrebări actuale, într-o singură listă. Grupurile din v2 ar cere titluri de grup noi,
  deci rămân pentru etapa 3 (D21).
- **Calendarul:** `href` rămâne exact valoarea din config (`[[URL CALENDAR]]`), fără `withBase()`, fără `target`.
- **`isLive=true`, simulat pe două copii în `/tmp`** (înainte și după pas): build exit 0, mod „LANSAT”. H1-ul,
  paragraful, description-ul și markerul `[[PROVIZORIU: contact.texte-lansare …]]` sunt identice înainte și după
  (page-compare între cele două copii: doar diferențele permise de header/footer). Testul negativ: cu
  „Programările se deschid în curând” injectat în `dist/contact/`, garda WHEN_LIVE pică (exit 1, „blocul de
  contact provizoriu”).
- **Diferențe permise:** niciuna în `main`.

```
✓ page-compare: 14 pagini; meta, canonical, JSON-LD și text identice cu baza (în afară de cele permise); …
V2 (conținut CSS/JS): nemutate identice cu baza: 7
/contact/  H1 „Programările se deschid în curând” · ascunse fără JS 0 · overflow 320/375: 0/0 px · cuvinte rupte 0 · axe 0
✓ page-check: 1 pagin(i), 320/375/1440 px, cu și fără JS: …, axe 0
/contact/ @375: pixeli diferiți 11.7% · monogramă Δx 0 Δy 0 · CTA n/a
/contact/ @1440: pixeli diferiți 6.6% · monogramă Δx 0 Δy 0 · CTA Δx 2 Δw -2
```

V5 (`capturi/v2-vs-acum-contact-1440.webp`): titlul, coloanele și caseta 112 au aceeași poziție ca în v2.
Diferența mare de pixeli vine din formularul care lipsește și din ordinea blocurilor de date (în v2, e-mailul
apărea doar în formular).

## Pasul 5: `/servicii/` și cele 4 pagini de serviciu

**O singură sursă pentru servicii (datoria tehnică 7, închisă).** `src/lib/services-content.ts` → `src/content/servicii.ts`
(`SERVICII`, date pure). Câmpul `list` ține ce apare în liste (nav, footer, carduri, `llms.txt`); „Ședințe online” are
`list: null`. `consts.ts` derivă `SERVICES` din ea. Verificare: `dist/` **identic byte cu byte** înainte și după
refactorizare (build pe un worktree al commit-ului anterior, `diff -rq`).

**`/servicii/`** urmează `Services.tsx` din v2: intro cu fotografia (`IMG_9806`, D20, doar de la `lg` în sus, ca în v2,
`lazy` ca să nu se descarce pe mobil), cele 3 carduri numerotate (textele din `SERVICES`, „Detalii”), secțiunea
**„Pentru ce este eficientă CBT” (D9)** și invitația. Secțiunea D9 (`src/content/cbt.ts`, `CbtEvidence.tsx`) e
textul v2, fără link-ul spre chestionar, marcată `<Provizoriu>`. Producția are un blocaj nou: 79 → 80, doar markerul D9.

**Paginile de serviciu** urmează `ServiceDetail.tsx`: intro cu fotografia (individuală și ședințe online: `IMG_9806`,
formă roz; evaluare: `IMG_9807`; consiliere: `IMG_9825`, contur), introducerea pe două coloane, „Pentru cine” pe
panoul roz, pașii cu notele de format, FAQ-ul și invitația. Fără `ServiceFormat` (D22): sub buton rămâne fraza
`identity.reach`. Textele alternative ale fotografiilor sunt cele existente în Astro. JSON-LD (`Service`, `FAQPage`,
`BreadcrumbList`) e identic.

- **Diferențe permise:** pe `/servicii/`, numerotarea cardurilor (`+01..03`) și textul D9; pe paginile de serviciu,
  butonul vine înaintea frazei `reach` (ordinea din v2; același text, `±Programează o primă discuție`).
- **`PageIntro`** primește `asideClassName`: cu fotografia ascunsă pe mobil, rândul gol din grilă lăsa 48 px în plus.
- **`page-compare.cjs --full`:** afișează segmentele întregi, pentru `permise.json`.
- `llms.txt`, `robots.txt` și sitemap-ul: identice cu baza. Paginile încă vechi (`/`, `/despre/` la acel moment):
  CSS/JS identic.

```
✓ page-compare: 14 pagini; meta, canonical, JSON-LD și text identice cu baza (în afară de cele permise); …
✓ page-check: 5 pagin(i), 320/375/1440 px, cu și fără JS: …, axe 0
/servicii/ @1440: pixeli diferiți 8.6% · monogramă Δx 0 Δy 0 · CTA Δx -328 Δw 328   (artefact: linkul activ „Servicii”, ca la blog)
/servicii/psihoterapie-individuala/ @1440: 7.4% · … · /servicii/evaluare-psihologica/ @1440: 7.6% · …
```

### V11 (performanță): ce am găsit și ce am reparat

Lighthouse 12.8.2, mobil simulat, mediana din 3 rulări, A = baza (`dist-baza2`), B = layout-ul nou. Prima măsurare
folosea serverul din `docs/typography-tokens/scripts/serve.cjs`, care **nu comprimă**: HTML-ul nou (42 KB brut,
din clasele Tailwind și SVG-urile inline) ieșea penalizat nerealist. Cloudflare și GitHub Pages servesc comprimat,
deci am măsurat cu un server cu gzip (scratchpad, `serve-gz.cjs`), pentru ambele variante.

Cu gzip, layout-ul nou avea **FCP +600 ms** și **LCP +150 ms** pe toate paginile mutate. Am izolat cauzele pe copii în `/tmp`:

| Cauza | Efectul | Reparația (commit `0b9a3ce`) |
| --- | --- | --- |
| Fraunces italic latin (42 KB) se descărca pe fiecare pagină, înaintea primei randări, pentru „Roxana” din footer și cifrele 01–04 | FCP +450 ms, LCP +150 ms | Italicul e împărțit pe `unicode-range`: un fișier de 5,3 KB cu cifrele și literele din „Roxana”; cel mare se descarcă doar unde apare text italic lung (azi doar `/despre/`). Generat de `build-fonts-site.py`; celelalte fișiere au rămas identice byte cu byte, iar `coverage.json` nu s-a schimbat. |
| Vite punea inline, în base64, Caveat și Fraunces italic latin-ext (12,9 KB în CSS-ul care blochează randarea) | CSS 18,7 KB gz față de 14,2 KB | `assetsInlineLimit` ca funcție: `false` doar pentru aceste fonturi ale sistemului nou; în rest rămâne regula implicită, deci CSS-ul paginilor vechi nu se schimbă (același hash). CSS nou: 11,25 KB gz. |
| Fraunces latin-ext (ă, ș, ț din titluri) se descoperea abia după CSS | FCP +150 ms pe paginile cu H1 cu diacritice | `preload` în `Site.astro` (7 KB). |
| `fetchpriority="high"` pe fotografia paginilor de serviciu | niciun efect (testat: fără `fetchpriority`, cu `lazy`) | — |

Rezultatul final (`docs/redesign-etapa-2/lighthouse-pasii-5-6.json`):

| Pagina | FCP vechi | FCP nou | LCP vechi | LCP nou | Δ LCP |
| --- | --- | --- | --- | --- | --- |
| `/contact/` | 905 | 909 | 1804 | 1806 | +2 |
| `/despre/` | 1353 | 1354 | 2102 | 2102 | 0 |
| `/servicii/` | 903 | 905 | 1802 | 1803 | +1 |
| `/servicii/consiliere-psihologica/` | 904 | 902 | 1802 | **1951** | **+149** |
| `/servicii/evaluare-psihologica/` | 903 | 907 | 1802 | **1955** | **+153** |
| `/servicii/psihoterapie-individuala/` | 905 | 911 | 1803 | **1957** | **+154** |
| `/servicii/sedinte-online/` | 910 | 911 | 1807 | **1957** | **+150** |

CLS 0 peste tot. **V11 pică pe cele 4 pagini de serviciu**, cu +150 ms. Cauza e fotografia însăși (AVIF de 32,6 KB, la
marginea primului ecran pe 412×823): fără ea, pe o copie, LCP-ul e 1806 ms, egal cu baza. Cu `loading="lazy"` se
descarcă oricum, fiindcă e în marja de încărcare a browserului. Repararea cere o decizie de design (vezi raportul de
oprire). Valorile rămân sub pragul „bun” de 2,5 s, dar criteriul planului este „≤ baseline”.

## Pasul 6: `/despre/`

Designul `About.tsx` din v2: intro cu portretul (`IMG_9807`, D20, eager, contur de arc în dreapta), citatul pe o bandă
roz pal, abordarea cu lista numerotată (aceleași 4 puncte) și „Lucrez doar cu adulți…” într-o casetă salvie,
formarea (**cele 3 carduri actuale**, D30; fără cardul „profesor consilier școlar” din v2), membra COPSI și atestatul
(textul și link-ul de dinainte, fără `target`), invitația cu titlul și textul de dinainte. Credențialele nu se schimbă (Î9).

- **D18:** „Membră a **Colegiului** Psihologilor din România (COPSI).” (`copsiMembershipGenitive`).
- **Cuvânt rupt la 320 px:** „Cluj-|Napoca.” în lead. Numele orașului (cu punctul) stă acum într-un `whitespace-nowrap`;
  textul e identic.
- **Diferențe permise:** `+—` (liniuța decorativă a citatului, `aria-hidden`), `+01..04`, `-Colegiul +Colegiului`.
- **JSON-LD:** identic (`Person` vine tot din layout, nu din pagină).
- **V11:** LCP 2102 ms, egal cu baza.

```
✓ page-compare: 14 pagini; … (în afară de cele permise); fără title/description duplicate
✓ page-check: 13 pagin(i) (toate paginile mutate), 320/375/1440 px, cu și fără JS: …, axe 0
/despre/ @375: pixeli diferiți 16.6% · monogramă Δx 0 Δy 0 · /despre/ @1440: 7.9% · CTA Δx 2 Δw -2
check-font-coverage: layout vechi: 1 · layout nou: 13 · toate caracterele au glifă în fonturile layout-ului lor.
Producție: 80 de blocaje (doar D9 în plus față de pasul 4).
```

V5 (`capturi/v2-vs-acum-despre-*.webp`): în v2, H1-ul e un titlu lung („Psiholog clinician…”) cu salutul separat.
Aici rămâne H1-ul actual, „Bună, sunt Roxana.”, deci primul ecran diferă ca text, nu ca structură.

## Oprire după pasul 6

Mă opresc aici, conform condiției (a): V11 pică pe paginile de serviciu, iar repararea cere o decizie de design.
Pasul 7 (homepage) nu e început.

## Deciziile D31 și D32

**D31:** accepți +150 ms la LCP-ul mobil pe cele 4 pagini de serviciu (1951–1957 ms față de 1802–1807 ms; tabelul
din pasul 5). Fotografia rămâne vizibilă pe mobil. Este excepția de la criteriul V11 „≤ baseline”.

**D32:** frazele care exclud copiii sunt marcate `<Provizoriu>`, fără să fie rescrise. Producția a trecut de la 80 la
84 de blocaje. Textul vizibil nu se schimbă (page-compare: identic).

### Frazele marcate

| Pagina | Fraza actuală | Înlocuitorul din v2 (etapa 3) |
| --- | --- | --- |
| `/servicii/` | description: „Servicii de psihologie online pentru adulți, de oriunde: …” | `content/services.ts`, `servicesMeta.description` („Psihoterapie CBT pentru adulți, copii și adolescenți, consiliere pentru părinți…”) |
| `/servicii/` | lead: „Servicii de psihologie și psihoterapie online pentru adulți, de oriunde ai fi — …” | `content/services.ts`, `servicesIndex.lead` („…pentru adulți, copii și părinți…”) |
| `/servicii/` | cardul Evaluare: „Evaluare și psihodiagnostic clinic pentru adulți, în context terapeutic sau la solicitare.” | `content/services-evaluare.ts`, `cardText` |
| `/servicii/evaluare-psihologica/` | H1 „Evaluare psihologică clinică online pentru adulți” (deci și numele din JSON-LD `Service` și din breadcrumb), lead „Evaluare și psihodiagnostic clinic pentru adulți, …”, description „…online pentru adulți, de oriunde, …” | `content/services-evaluare.ts`: `title` („Evaluare psihologică — copii și adulți”), `lead`, `meta.description`; pagina e rescrisă integral în v2 |
| `/despre/` | „Lucrez doar cu adulți, individual: online sau, în Brașov, față în față, la cerere.” | `content/about.ts`, `aboutApproach.closing` („Lucrez individual cu adulți, cu copii și adolescenți și cu părinți: …”). Atenție: varianta v2 nu mai are „la cerere” (contrazice D22), de corectat în etapa 3. |

### Verificate, nemarcate (v2 păstrează formularea pentru adulți)

| Pagina | Fraza | De ce nu e marcată |
| --- | --- | --- |
| `/servicii/psihoterapie-individuala/` | H1, lead, description, cardul și nav-ul „…adulți” | Serviciul rămâne cel pentru adulți; v2 îl numește „Psihoterapie adulți”, iar copiii au pagina lor. |
| `/servicii/psihoterapie-individuala/` | FAQ: „Lucrez cu adulți pe teme precum…” | Identic în v2 (răspunsul e despre serviciul pentru adulți). |
| `/servicii/consiliere-psihologica/` | H1 și description „…pentru adulți” | v2 spune explicit că serviciul e doar pentru adulți. |
| `/servicii/sedinte-online/` | H1 și description „…pentru adulți” | Identice în v2. |
| Paginile de serviciu, `/contact/` (FAQ) | „Pentru psihoterapia adulților, lucrul online are eficacitate susținută de cercetare.” | Afirmație despre dovezi, nu despre public; identică în v2. |
| `/despre/` | lead: „Lucrez online cu adulți de oriunde, inclusiv din afara țării; …” | Textul Roxanei, păstrat cuvânt cu cuvânt în v2 („What is hers, word for word”). |

### În afara paginilor mutate (de tratat la pasul 7 sau în etapa 3)

- `site.config.ts`, `defaultDescription`: „Psihoterapie individuală online pentru adulți, …”. Se folosește pe homepage,
  deci îl verific la pasul 7.
- `llms.txt`: „Public: adulți” exclude copiii. Nu e o pagină mutată și nu are layout; nu l-am marcat. Se actualizează
  în etapa 3, odată cu paginile noi (garda nu ar ști să blocheze aici fără un marker vizibil în text).

## Pasul 7: homepage-ul

Designul `Home.tsx` din v2, pe textele de dinainte (D21). Componente noi în `src/components/site/home/`:

| Secțiunea | Ce s-a portat | Ce NU s-a portat (și de ce) |
| --- | --- | --- |
| Coperta (`Hero.astro`) | kicker, H1 cu „ce simți” subliniat roz, subtitlul, butonul, titulatura (`credentialLine`, aceleași cuvinte, pe cele două cartonașe din v2), portretul `IMG_9806` (2:3 întreg, D20, eager + `fetchpriority=high`), filele pastel, eticheta „Aici poți veni așa cum ești.” | Banda de fapte („Online · Fizic: Brașov · …”): text nou + „Fizic” fără „la cerere” (D22). Titlul și subtitlul noi ai Roxanei: etapa 3. |
| Scrisoarea (`Letter.astro`) | foaia cu linii, ușor rotită, washi, linia de margine, semnătura „Roxana” în Caveat, cu linia care se desenează (doar când secțiunea apare; fără JS sau cu reduced motion, întreagă); titlul „O scrisoare de la Roxana” devine vizibil, ca eyebrow | Fotografia de lângă scrisoare (D6). |
| Cartonașele (`CardDeck.astro`) | evantaiul (≥1280 px) / teancul de fișe, cartonașul tras pe „masă”, pânza cu fața în jos, pagina goală pentru gândurile nescrise. **Vanilla, tot conținutul în HTML** (în v2, 4 din 5 gânduri lipseau). Link-urile din D23 (`emotii.json`, cu `<Provizoriu>` pe fiecare) | Citatul, „Un prim pas”, notele de siguranță și disclaimerul (texte noi, etapa 3). |
| Banda închisă (`HowWeWork.astro`) | titlul, cele 4 fapte cu iconițe și `<Provizoriu>`, „Cum funcționează terapia online”, **ambele** acțiuni (v2 o scotea pe cea principală; textul rămâne cel de dinainte) | Faptul „Fizic: Brașov” (D22). |
| Interviul (`Interview.astro`) | portretul `IMG_9807` (2:3, forma roz în spate), citatul, „Roxana Bădilă, despre de ce face meseria asta” (forma de dinainte), paragraful, „Povestea mea” | — |
| Întrebări, invitație, articole | `FAQ_HOME` (și `FAQPage`, identic), „Toate întrebările”, `CtaBlock` fără eyebrow, ultimele 3 articole pe rânduri, „Toate articolele” | „Pentru cine lucrez” și teaserul chestionarului (trimit spre pagini din etapa 3). |
| Mărturiile | nimic de randat (`REVIEWS` gol) | Componenta: titlul și nota de consimțământ din v2 sunt texte noi; vine în etapa 3. `check-config` oprește oricum build-ul dacă apar mărturii fără `reviewsApproved`. |

- **D32 pe homepage:** description-ul (`identity.defaultDescription`, „Psihoterapie individuală online pentru adulți, …”)
  e marcat `<Provizoriu>`; înlocuitorul din v2: `content/home.ts`, `homeMeta.description`.
- **Producție:** 80 de blocaje (84 − 5 placeholdere `[[LINK cartonaș]]`, înlocuite de D23, + 1 marker D32 pe homepage).
- **Diferențe permise pe `/`:** doar reordonări și decor: titlurile cartonașelor stau acum într-o listă, iar gândurile
  dedesubt (înainte alternau); separatoarele „·” (titulatura, eticheta cartonașelor); acțiunile benzii închise, „Toate
  întrebările” și „Toate articolele” stau înaintea conținutului lor, ca în v2; numerotarea și data articolelor.
  JSON-LD și meta: identice.
- **Toate paginile publice sunt acum pe `Site.astro`:** `check-font-coverage` raportează „layout vechi: 0”.
- **Defect reparat:** pe mobil, banda de washi acoperea finalul titlului scrisorii. Spațiul de sub titlu e mai mare
  doar sub 640 px; verificat la 320–1440 px (fără suprapunere).

```
✓ page-compare: 14 pagini; meta, canonical, JSON-LD și text identice cu baza (în afară de cele permise); …
✓ page-check: 14 pagin(i), 320/375/1440 px, cu și fără JS: fără conținut ascuns, fără overflow, fără cuvinte rupte, axe 0
✓ deck-check: toate verificările trec   (docs/redesign-etapa-2/deck-check.cjs: 375 și 1440 px, mouse, Enter, Space,
   săgeți cu rotire, Escape cu focusul înapoi, aria-expanded/aria-controls/inert/aria-live, link-urile D23, meniul mobil,
   reveal, reduced motion fără animație, fără JS: 5 h3, 0 butoane, toate gândurile vizibile)
/ @375: pixeli diferiți 20.1% · monogramă Δx 0 Δy 0 · / @1440: 16.1% · CTA Δx 2 Δw -2
```

V5 (`capturi/v2-vs-acum--root-*.webp`): structura primului ecran e cea din v2. Diferă textul (H1-ul actual, nu cel nou
al Roxanei), lipsa benzii de fapte și fotografia 2:3 în locul ramei 4:5 cu arc.

### V11 pe homepage: ce am găsit

Baza (homepage-ul vechi): FCP 1505 ms, LCP 2479 ms (elementul LCP: H1-ul).

1. **Prima variantă:** FCP 1658 ms (+153), LCP 2480 ms. Cauza: HTML-ul a crescut de la 8 KB la 16,5 KB gz (clasele
   Tailwind, SVG-urile inline, cartonașele cu tot conținutul). Trece de fereastra TCP inițială (~14,6 KB), iar Lantern
   simulează un dus-întors în plus pe 4G lent. Fonturile și imaginile încărcate înainte de FCP au, de fapt, mai puțini
   bytes decât la bază (253 KB față de 270 KB).
2. **Toate scripturile procesate în fișiere separate + comentariile explicative scoase din HTML:** homepage FCP 1505,
   LCP 2253–2334 (sub bază), HTML 14,5 KB. Dar celelalte pagini au pierdut 150–300 ms la FCP: cele trei cereri de
   script intră înaintea primei randări (`/contact/` 903 → 1057, `/servicii/psihoterapie-individuala/` LCP +299).
   Variantă respinsă.
3. **Starea commit-uită:** doar scriptul cartonașelor (care există numai pe homepage) e în fișier separat; header-ul
   și reveal-ul rămân inline. Celelalte pagini au revenit la bază. Homepage-ul are HTML-ul de 15,3 KB gz:

| Pagina | FCP bază | FCP nou | LCP bază | LCP nou |
| --- | --- | --- | --- | --- |
| `/` | 1506 | **1656 (+150)** | 2479 | 2404 (−75) |
| `/contact/` | 903 | 904 | 1802 | 1802 |
| `/servicii/` | 903 | 906 | 1802 | 1804 |
| `/servicii/psihoterapie-individuala/` | 907 | 908 | 1804 | 1956 (D31) |

Datele: `docs/redesign-etapa-2/lighthouse-pasul-7.json`. LCP-ul homepage-ului e sub bază și sub 2,5 s. **FCP-ul e cu
150 ms peste bază**, deci condiția de oprire se aplică. Ca homepage-ul să intre sub fereastra TCP fără să atingă
celelalte pagini, trebuie tăiați ~900 bytes gz din HTML-ul lui. Singurele bucăți invizibile de mărimea asta sunt
markerele `<Provizoriu>` (775 bytes gz), care nu se scot. Restul înseamnă schimbări vizibile sau de structură
(variantele, în raportul de oprire).

## Oprire după pasul 7 (condiția c)

Pasul 7 e făcut. Mă opresc înainte de curățenie (pasul 8) și de îmbinare, cum ai cerut. Decizia deschisă: FCP-ul
homepage-ului (+150 ms).

## Deciziile D33–D35

- **D33:** FCP +150 ms pe homepage, acceptat. Reducerea invizibilă propusă a fost încercată pe o copie (mai jos,
  pasul 8): fără efect măsurabil, deci nu a intrat în cod.
- **D34:** regula pentru `llms.txt` în `scripts/check-placeholders.mjs` (doar producție). Demonstrată pe o copie în
  `/tmp`: (1) cu „Public: adulți” și markere D32 → pică (81 de blocaje, motiv „llms.txt exclude copiii…”); (2) cu
  „Public: adulți, copii și adolescenți, părinți” → regula D34 nu mai apare (80); (3) fără markere D32 → regula nu se
  aplică. Regex-ul folosește proprietăți Unicode (`\b` nu funcționează după „ț” în JS).
- **D35:** notat pentru etapa 3: „la cerere” rămâne în textul `/despre/` preluat din v2.

## Pasul 8: curățenia

| Ce | Rezultat |
| --- | --- |
| Reziduuri Biela | Niciunul în repo (căutat: Dockerfile, `data/`, `tests/ui`, `.docx`, Pexels, `data-ai-id`, `data-testid`, `data-ui`). `package.json` spunea „exclusiv online” (contrazicea regula 1): acum „online pe primul loc”. |
| Paginile de dezvoltare | `/dev/tokens/` (pe `Base.astro`) ștearsă. `/dev/site/` și `/dev/componente/` rămân: nu se generează în producție (`build-env.mjs`), au `noindex` permanent și sunt excluse din sitemap. |
| Sistemul vechi | Șterse: `layouts/Base.astro`, 6 componente vechi + `components/home/*` (8), `src/styles/{fonts,global,home,signature,tokens}.css`, fonturile Inter / Fraunces fără SOFT / semnătura, `coverage.json` vechi, `scripts/build-fonts.py`. Dovada: grep fără nicio referință rămasă în cod (doar în comentarii, actualizate), build verde, `check-font-coverage`: 14 pagini, toate pe `Site.astro`. |
| PostCSS | Fără limitare (`postcss.config.cjs`): CSS-ul generat e **identic byte cu byte** cu cel de dinainte. |
| `check-font-coverage` | Un singur set (fonturile site-ului). Pică și la o pagină fără `data-layout="site"`. Demonstrat pe o copie: „½” → exit 1; pagină fără layout → exit 1. |
| Imaginea OG (D25) | `scripts/build-og.mjs` portat: paleta din `tailwind.config.cjs`, fonturile din `site/` (Fraunces SOFT 60, Instrument Sans), monograma din `public/favicon.svg`. `check-og` trece (1200×630, 74,3 KB, textul = config). |
| `astro check` (D29) | 0 erori, 0 avertismente (4 sugestii, în scripturi vechi din `docs/`). Fotografiile `.JPG` → `.jpg` (declarația de tip provizorie din `env.d.ts` scoasă); `Response` primește `Uint8Array` (fotografia JSON-LD iese identică byte cu byte). |
| Documentația | `CLAUDE.md` (secțiunea „Sistemul de stiluri”, garda D34), `docs/cloudflare-pages.md` (sistemul unic, scripturile din CSP, `font-src data:`, D34). |

### D33: reducerea invizibilă, încercată

Pe o copie a `dist/index.html`: (a) iconițele lucide ca un singur set de `<symbol>` cu `<use>` → **−50 bytes gz**
(gzip elimina deja repetițiile); (b) plus cele 20 de liste lungi de clase repetate, scurtate → **−590 bytes gz în
total**. HTML-ul ar coborî de la 15,4 la 14,8 KB gz, tot peste fereastra TCP. Lighthouse pe copie: FCP 1659 ms,
LCP 2403 ms, adică fără schimbare. Refactorizarea nu a intrat în cod: risc fără efect.

**Pe lista de lansare:** markerele `<Provizoriu>` (azi ~0,8 KB gz pe homepage) dispar la lansare, odată cu textele
confirmate. Atunci FCP-ul homepage-ului se remăsoară (Lighthouse mobil față de baza din
`docs/redesign-etapa-2/lighthouse-final.json`).

### Verificările finale (toate paginile)

```
✓ page-compare: 14 pagini; meta, canonical, JSON-LD și text identice cu baza (în afară de cele permise); …
✓ page-check: 14 pagin(i), 320/375/1440 px, cu și fără JS: fără conținut ascuns, fără overflow, fără cuvinte rupte, axe 0
✓ deck-check: toate verificările trec
✓ check-outline: 17 pagini · ✓ check-site-url · ✓ check-og · check-font-coverage: toate caracterele au glifă
sitemap, robots.txt, llms.txt: identice cu baza
astro check: 0 errors, 0 warnings
Producție (PRODUCTION_BUILD=1): 79 de blocaje (−2 din /dev/tokens/, ștearsă, care oricum nu se genera în producție; +1 D34)
```

Lighthouse mobil (simulat, mediana din 3, server cu gzip; `docs/redesign-etapa-2/lighthouse-final.json`):

| Pagina | FCP bază | FCP nou | LCP bază | LCP nou | Δ LCP |
| --- | --- | --- | --- | --- | --- |
| `/` | 1513 | **1656 (+143, D33)** | 2484 | 2404 | −80 |
| `/404.html` | 903 | 904 | 1802 | 1803 | +1 |
| `/confidentialitate/` | 905 | 906 | 1803 | 1654 | −149 |
| `/blog/` | 908 | 905 | 1805 | 1803 | −2 |
| 3 articole | 904–906 | 904–905 | 1803–1804 | 1803–1804 | 0 |
| `/contact/` | 907 | 905 | 1804 | 1803 | −1 |
| `/servicii/` | 906 | 905 | 1804 | 1803 | −1 |
| 4 pagini de serviciu | 904–907 | 906–908 | 1803–1805 | 1954–1955 | **+150 (D31)** |
| `/despre/` | 1354 | 1355 | 2103 | 2103 | 0 |

CLS 0 (homepage 0,002, ca la bază), TBT 0 pe toate. Singurele abateri sunt cele acceptate (D31, D33).

## Preview

**Dovada noindex** (build simulat ca un preview Cloudflare: `CF_PAGES_BRANCH=redesign/port`, `CF_PAGES_URL` de
preview, într-un worktree separat):

- 16/16 pagini HTML (14 publice + 2 `/dev/`) au `<meta name="robots" content="noindex, nofollow">` (`isLive = false`);
- `_headers`: `X-Robots-Tag: noindex` pe `/*`, pe `https://:project.pages.dev/*` și pe `https://:version.:project.pages.dev/*`;
- build tratat ca neproducție; canonical, `og:url`, sitemap și `robots.txt` trimit spre adresa preview-ului, nu spre domeniu;
- `main` și domeniul nu sunt atinse: `deploy.yml` (GitHub Pages) rulează doar la push pe `main`; producția
  Cloudflare e branch-ul `main`.

**Blocajul:** în configurația Cloudflare documentată (`docs/cloudflare-pages.md`, „Branch control”), preview-urile
se construiesc doar pentru `develop`, `feat/*`, `fix/*`, `chore/*`, `perf/*`, `design/*`, `docs/*`. Branch-ul
`redesign/port` nu se potrivește cu niciun prefix, deci un push al lui nu produce niciun preview și n-aș avea ce URL
să-ți dau. Setările din dashboard nu le pot verifica din sesiune. **Nu am făcut push**; variantele sunt în raportul
de oprire.
