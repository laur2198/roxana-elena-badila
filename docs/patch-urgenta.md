# Patch de urgență — limitare de daune

**Dată:** 2026-08-04
**Branch-uri:** `hotfix/noindex` → merge în `main` (`162e42c`, deployat și verificat live) · `develop` (commit-urile 2-8, nedeployate)
**Scop:** limitare de daune pe un site live în producție care era indexabil, afișa placeholdere, nu avea niciun canal de contact funcțional și afirma existența unui cabinet fizic inexistent.
**Explicit în afara scopului:** tokenizare, stilizare, restructurare de conținut, dependențe noi, problemele de arhitectură din secțiunea 11 a [auditului inițial](audit-initial.md).

---

## 1. Placeholdere `[[...]]` rămase

**Zero placeholdere active.** Toate cele 16 apariții funcționale au fost eliminate. Ce rămâne sunt **exclusiv mențiuni în comentarii sau documentație**, care descriu ce a fost eliminat — nu valori randate.

| Fișier:linie | Text | Tip |
| --- | --- | --- |
| [src/consts.ts:4](../src/consts.ts#L4) | „valorile marcate cu `[[DE COMPLETAT]]`" | comentariu-doc (istoric) |
| [src/consts.ts:15](../src/consts.ts#L15) | „toate placeholderele `[[...]]` să fie completate" | precondiție pentru `isLive = true` |
| [src/consts.ts:50](../src/consts.ts#L50) | „`[[TELEFON]]`, `tel:+407XXXXXXXX`" | comentariu care documentează eliminarea |
| [src/consts.ts:51](../src/consts.ts#L51) | „`mailto:[[EMAIL]]`, `wa.me/407XXXXXXXX`" | idem |
| [src/consts.ts:66](../src/consts.ts#L66) | „`copsiCode` (placeholder `[[COD COPSI]]`)" | idem |
| README.md:83 | „Caută în cod marcajele `[[DE COMPLETAT]]`" | **documentație depășită** |
| README.md:94 | „Înlocuiește `[[WEB3FORMS_ACCESS_KEY]]` din `src/pages/contact.astro`" | **documentație depășită — fișierul nu mai conține formularul** |

**În `dist/`: zero.** Verificat pe toate cele 13 pagini HTML, pe `llms.txt` și pe `robots.txt`.

Cele două linii din `README.md` descriu o procedură care nu mai există. Nu le-am modificat — actualizarea README-ului e o sarcină de documentație, nu de limitare de daune. **De rezolvat separat.**

---

## 2. Mențiuni de cabinet / adresă / hartă rămase

**În HTML-ul generat (`dist/**/*.html`): zero.** Verificat pentru `cabinet`, `hartă`, `google.com/maps`, `<iframe`, `față în față`, `poți alege`, `preferința ta`, `în Brașov`.

Ce rămâne, în afara HTML-ului:

| Fișier:linie | Text | De ce e acceptabil |
| --- | --- | --- |
| [public/llms.txt:13](../public/llms.txt#L13) | „Modalități: exclusiv ședințe online (video). **Nu există cabinet fizic.**" | **negație explicită**, intenționată — spune crawlerelor AI exact opusul afirmației false |
| [src/consts.ts:44-45](../src/consts.ts#L44-L45) | „NU există cabinet fizic. Câmpurile de adresă […] au fost ELIMINATE" | comentariu-doc |
| [src/consts.ts:54](../src/consts.ts#L54) | „după eliminarea nodului de adresă din JSON-LD" | comentariu-doc |
| [src/lib/schema.ts:12](../src/lib/schema.ts#L12) | „Nu se emit: address, geo, openingHoursSpecification, hasMap" | comentariu-doc |

Falsuri pozitive verificate și excluse: `alumniOf` (conține „adres"? nu — potrivire pe `geo` în „Georgia"), `font-family: 'Fraunces', Georgia, serif` din [global.css:41](../src/styles/global.css#L41), și `Georgia` din `public/favicon.svg`.

**„Brașov" rămâne în 75 de locuri în HTML**, ca marcaj geografic — exact cum s-a cerut. Formularea e uniform „pentru adulți **din** Brașov — online", niciodată „**în** Brașov".

---

## 3. Output-ul validatorului de schema

**Nu a fost rulat de mine.** `validator.schema.org` nu expune un API de GET; nu pot garanta output real, deci nu inventez unul. Blocurile JSON-LD extrase din `dist/` sunt mai jos, gata de validat.

Site-ul produce **trei forme distincte de graf**. Validarea uneia din fiecare acoperă toate cele 13 pagini.

### 3.1. Formă „pagină simplă" — `dist/index.html`

Aceeași structură pe `/despre`, `/servicii`, `/blog`, `/contact`, `/404` (cele interne au în plus un `BreadcrumbList`).

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://laur2198.github.io/roxana-elena-badila/#website",
      "url": "https://laur2198.github.io/roxana-elena-badila/",
      "name": "Roxana Elena Bădilă",
      "inLanguage": "ro-RO",
      "publisher": { "@id": "https://laur2198.github.io/roxana-elena-badila/#roxana" }
    },
    {
      "@type": "Person",
      "@id": "https://laur2198.github.io/roxana-elena-badila/#roxana",
      "name": "Roxana Elena Bădilă",
      "jobTitle": "Psiholog clinician (sub supervizare) & Psihoterapeut CBT",
      "url": "https://laur2198.github.io/roxana-elena-badila/despre",
      "image": "https://laur2198.github.io/roxana-elena-badila/images/og-default.png",
      "alumniOf": {
        "@type": "CollegeOrUniversity",
        "name": "Universitatea Babeș-Bolyai, Cluj-Napoca"
      },
      "knowsAbout": [
        "Terapie cognitiv-comportamentală (CBT)",
        "Psihologie clinică",
        "Anxietate",
        "Depresie"
      ],
      "memberOf": {
        "@type": "Organization",
        "name": "Colegiul Psihologilor din România (COPSI)"
      },
      "hasOccupation": {
        "@type": "Occupation",
        "name": "Psiholog clinician (sub supervizare) & Psihoterapeut CBT",
        "occupationalCategory": "Psiholog / Psihoterapeut"
      },
      "sameAs": ["https://www.linkedin.com/in/roxana-elena-badila-542b5632b/"]
    }
  ]
}
```

### 3.2. Formă „pagină de serviciu" — `dist/servicii/sedinte-online/index.html`

Identică structural pe toate cele 4 servicii. `WebSite` și `Person` sunt cele de mai sus; mai jos doar nodurile specifice.

```json
{
  "@type": "Service",
  "name": "Ședințe de psihoterapie online pentru adulți",
  "description": "Ședințe de psihoterapie online pentru adulți, în terapie cognitiv-comportamentală (CBT), de oriunde te-ai afla.",
  "serviceType": "Psihoterapie online",
  "url": "https://laur2198.github.io/roxana-elena-badila/servicii/sedinte-online",
  "provider": { "@id": "https://laur2198.github.io/roxana-elena-badila/#roxana" },
  "areaServed": [{ "@type": "Country", "name": "România" }],
  "availableChannel": {
    "@type": "ServiceChannel",
    "name": "Ședințe online",
    "serviceUrl": "https://laur2198.github.io/roxana-elena-badila/servicii/sedinte-online"
  },
  "audience": { "@type": "PeopleAudience", "suggestedMinAge": 18 }
}
```

Plus `FAQPage` (întrebările serviciului) și `BreadcrumbList` (3 niveluri).

### 3.3. Formă „articol" — `dist/blog/atac-de-panica-ce-sa-faci/index.html`

Identică structural pe toate cele 3 articole.

```json
{
  "@type": "Article",
  "headline": "Atac de panică: ce să faci în primele minute",
  "description": "Ghid practic despre atacul de panică: ce este, de ce apare și ce poți face în primele minute pentru a-l gestiona, plus când să ceri ajutor de specialitate.",
  "image": "https://laur2198.github.io/roxana-elena-badila/images/og-default.png",
  "datePublished": "2026-06-10T00:00:00.000Z",
  "dateModified": "2026-06-10T00:00:00.000Z",
  "author": { "@id": "https://laur2198.github.io/roxana-elena-badila/#roxana" },
  "publisher": { "@id": "https://laur2198.github.io/roxana-elena-badila/#roxana" },
  "mainEntityOfPage": {
    "@type": "WebPage",
    "@id": "https://laur2198.github.io/roxana-elena-badila/blog/atac-de-panica-ce-sa-faci"
  },
  "inLanguage": "ro-RO"
}
```

Plus `BreadcrumbList` și `FAQPage`.

### 3.4. Verificare structurală proprie (offline)

Ce am putut verifica singur, fără validator extern:

| Verificare | Rezultat |
| --- | --- |
| JSON parsabil pe toate cele 13 pagini | da |
| `@id`-uri unice per graf (fără noduri duplicate) | da — verificat explicit pe `/despre`, unde `Person` era emisă de două ori înainte |
| Toate referințele `{"@id": …}` se rezolvă în graf | da — `#roxana` și `#website` există ca noduri |
| Zero `LocalBusiness`, `Psychologist`, `PostalAddress`, `GeoCoordinates`, `openingHoursSpecification`, `hasMap`, `alternateName` | da |
| Tipuri folosite, existente în schema.org | `WebSite`, `Person`, `Occupation`, `CollegeOrUniversity`, `Organization`, `Service`, `ServiceChannel`, `Country`, `PeopleAudience`, `Article`, `WebPage`, `BreadcrumbList`, `ListItem`, `FAQPage`, `Question`, `Answer` — toate valide |
| `Person.hasOccupation` acceptă `Occupation` | da, conform definiției schema.org |
| `WebSite.publisher` / `Article.publisher` acceptă `Person` | da — domeniul e `Organization` **sau** `Person` |
| `Service.availableChannel` acceptă `ServiceChannel` | da |

**Secțiune de completat după validarea ta:**

> _Output validator.schema.org: (de lipit)_

---

## 4. Cele trei locuri unde apare URL-ul de bază

Doar inventariate, **neunificate** — unificarea e refactorizare, în afara scopului.

| # | Locație | Formă |
| --- | --- | --- |
| 1 | [astro.config.mjs:14-15](../astro.config.mjs#L14-L15) | `export const SITE_URL = 'https://laur2198.github.io'` + `export const BASE_PATH = '/roxana-elena-badila'` |
| 2 | [src/consts.ts:24](../src/consts.ts#L24) | `url: 'https://laur2198.github.io'` — duplică valoarea de la (1) |
| 3 | [public/llms.txt](../public/llms.txt) | **9 URL-uri absolute** hardcodate (liniile 16-19 servicii, 25-30 pagini cheie) |

`robots.txt` **nu mai apare pe listă**: linia `Sitemap:` se compune acum din `SITE.url` + `withBase()` în [src/pages/robots.txt.ts](../src/pages/robots.txt.ts), deci urmează automat mutarea pe domeniu propriu. Înainte era hardcodată.

Risc: (1) și (2) se pot desincroniza tăcut; (3) trebuie editat manual la comutarea pe domeniu — pas documentat în README, secțiunea „Trecere la domeniu propriu".

---

## 5. Diff-ul pe commit-uri

### Commit 0 — `a1b5d89` (pe `main`) · `docs: adaugă auditul inițial al repo-ului`

```
 docs/audit-initial.md | + (fișier nou)
```

### Commit 1 — `cd3df5a` (pe `hotfix/noindex`, merge `162e42c` în `main`) · noindex

```
 public/robots.txt        |  5 -----
 src/components/SEO.astro |  7 +++++--
 src/consts.ts            | 13 ++++++++++++
 src/pages/robots.txt.ts  | 51 ++++++++++++++++++++++++++++++++++++++++++++++++
 4 files changed, 69 insertions(+), 7 deletions(-)
```

- `consts.ts`: `export const isLive = false` + comentariu-doc cu precondițiile pentru `true`
- `SEO.astro`: `const isNoindex = noindex || !isLive`, aplicat la `<meta name="robots">`
- `src/pages/robots.txt.ts`: rută nouă, `Allow: /` cât timp `isLive === false`, `Sitemap:` compus din `SITE.url` + base
- `public/robots.txt`: șters (intra în conflict cu ruta)

**Singurul commit deployat în producție.** Verificat live: 13/13 pagini cu `noindex, nofollow`.

### Commit 2 — `2c39c2d` · schema și declarațiile de locație

```
 src/consts.ts           | 22 +++--------
 src/layouts/Base.astro  |  6 ++-
 src/lib/schema.ts       | 97 +++++++++++++++----------------------------------
 src/pages/contact.astro | 28 --------------
 src/pages/despre.astro  |  4 +-
 5 files changed, 41 insertions(+), 116 deletions(-)
```

`src/lib/schema.ts` — eliminat integral:

```diff
-export function psychologistSchema() {
-  return {
-    '@type': ['LocalBusiness', 'Psychologist'],
-    '@id': BUSINESS_ID,
-    alternateName: 'Cabinet psihologic Roxana Elena Bădilă',
-    telephone: CONTACT.phone,
-    email: CONTACT.email,
-    address: postalAddress(),
-    geo: {
-      '@type': 'GeoCoordinates',
-      latitude: CONTACT.geo.latitude,
-      longitude: CONTACT.geo.longitude,
-    },
-    openingHoursSpecification: CONTACT.openingHoursSpec.map(...),
-    ...
-  };
-}
-export function organizationSchema() { ... }
-const postalAddress = () => ({ '@type': 'PostalAddress', streetAddress: CONTACT.addressStreet, ... });
```

Înlocuit cu:

```diff
+/** Țările deservite — practică online, fără localizare fizică. */
+const AREA_SERVED = [{ '@type': 'Country', name: 'România' }];

 export function personSchema() {
-    worksFor: { '@id': BUSINESS_ID },
+    hasOccupation: {
+      '@type': 'Occupation',
+      name: CREDENTIALS.jobTitle,
+      occupationalCategory: 'Psiholog / Psihoterapeut',
+    },
 }

 export function serviceSchema(opts) {
-    provider: { '@id': BUSINESS_ID },
-    areaServed: [{ '@type': 'City', name: 'Brașov' }, { '@type': 'Country', name: 'România' }],
+    provider: { '@id': PERSON_ID },
+    areaServed: AREA_SERVED,
+    availableChannel: {
+      '@type': 'ServiceChannel',
+      name: 'Ședințe online',
+      serviceUrl: abs(opts.url),
+    },
 }

-    publisher: { '@id': ORG_ID },   // websiteSchema + articleSchema
+    publisher: { '@id': PERSON_ID },
```

`src/consts.ts` — eliminate din `CONTACT`:

```diff
-  addressStreet: '[[ADRESĂ CABINET]]',
-  addressRegion: 'Brașov',
-  postalCode: '[[COD POȘTAL]]',
-  geo: { latitude: '45.6580', longitude: '25.6012' },
-  openingHours: 'Luni–Vineri, pe bază de programare',
-  openingHoursSpec: [{ days: [...], opens: '09:00', closes: '19:00' }],
-  mapsEmbedUrl: 'https://www.google.com/maps?q=Bra%C8%99ov...',
-  mapsLink: 'https://www.google.com/maps?q=Bra%C8%99ov...',
```

`src/layouts/Base.astro`:

```diff
-import { graph, websiteSchema, organizationSchema, psychologistSchema } from '../lib/schema';
+import { graph, websiteSchema, personSchema } from '../lib/schema';
-const globalSchema = graph(websiteSchema(), organizationSchema(), psychologistSchema(), ...extraSchema);
+const globalSchema = graph(websiteSchema(), personSchema(), ...extraSchema);
```

`src/pages/contact.astro` — eliminate secțiunea hărții (`<iframe>`, „Unde mă găsești"), rândurile „Cabinet" și „Program".
`src/pages/despre.astro` — `personSchema()` scoasă din `extraSchema` (era emisă și global → două noduri cu același `@id`).

### Commit 3 — `3d29057` · canalele de contact

```
 public/llms.txt             |  7 ++--
 src/components/Footer.astro |  3 +-
 src/consts.ts               | 32 ++++++++++-------
 src/pages/contact.astro     | 88 +++------------------------------------------
 src/pages/despre.astro      |  5 ++-
 5 files changed, 29 insertions(+), 106 deletions(-)
```

Verificat înainte de eliminare: `email` era `'[[EMAIL]]'`, **nu o adresă reală** → nu exista niciun canal de păstrat.

```diff
 export const CONTACT = {
-  phone: '[[TELEFON]]',
-  phoneHref: 'tel:+407XXXXXXXX',
-  email: '[[EMAIL]]',
-  emailHref: 'mailto:[[EMAIL]]',
-  whatsapp: '[[TELEFON]]',
-  whatsappHref: 'https://wa.me/407XXXXXXXX',
   addressLocality: 'Brașov',
   addressCountry: 'RO',
 } as const;

 export const CREDENTIALS = {
-  copsiCode: '[[COD COPSI]]',
-  copsiProfileUrl: '',
 } as const;

-export const SAME_AS: string[] = [SOCIAL.linkedin, CREDENTIALS.copsiProfileUrl].filter(Boolean);
+export const SAME_AS: string[] = Object.values(SOCIAL).filter(Boolean);
```

`contact.astro` — formularul Web3Forms (cu `access_key="[[WEB3FORMS_ACCESS_KEY]]"`), scriptul de `fetch` și lista de contact eliminate, înlocuite cu:

```html
<h1>Programările se deschid în curând</h1>
<p>Formularul de contact și datele de contact vor fi publicate pe această pagină
   în momentul în care programările devin disponibile.</p>
```

`Footer.astro` — linkurile de telefon și e-mail înlocuite cu un link simplu spre `/contact`.
`despre.astro` — cardul „Cod Registrul psihologilor" și fraza „Numărul atestatului — de completat" eliminate **ca elemente**, nu doar ca text.
`llms.txt` — liniile cu telefon, e-mail și adresă eliminate.

### Commit 4 — `872ebdc` · reformularea Brașov

```
 public/llms.txt                |  8 ++++----
 src/components/Footer.astro    |  2 +-
 src/consts.ts                  |  8 ++++----
 src/lib/services-content.ts    | 42 +++++++++++++++++++++---------------------
 src/pages/blog/[slug].astro    |  2 +-
 src/pages/contact.astro        |  2 +-
 src/pages/despre.astro         |  6 +++---
 src/pages/index.astro          | 10 +++++-----
 src/pages/servicii/index.astro |  6 +++---
 9 files changed, 43 insertions(+), 43 deletions(-)
```

Exemple reprezentative:

| Înainte | După |
| --- | --- |
| „Cabinet individual de psihologie în Brașov. […] Ședințe la cabinet și online." | „Psihoterapie individuală online pentru adulți din Brașov și din toată țara, în terapie cognitiv-comportamentală (CBT)." |
| „Brașov · Cabinet & online" (badge hero) | „Brașov · Ședințe online" |
| „Lucrez cu adulți, la cabinetul meu din Brașov și online." | „Lucrez online cu adulți din Brașov și din toată țara." |
| „Poți alege ședințe la cabinetul din Brașov sau online — ambele oferă în general aceeași calitate a lucrului." | „Ședințele au loc online, video. Pentru psihoterapia adulților, lucrul online este o formă de sine stătătoare, cu eficacitate susținută de cercetare." |
| „Dacă preferi întâlnirile față în față, te aștept oricând la cabinetul din Brașov — alegerea îți aparține." | „Lucrul se desfășoară integral online, indiferent de orașul în care te afli." |
| „Ședințele online sunt la fel de eficiente ca cele la cabinet?" (FAQ) | „Cât de eficiente sunt ședințele online?" |
| „Ai un program care îți face greu deplasarea la cabinet." | „Ai un program încărcat și ai nevoie de flexibilitate." |
| „Psihoterapie individuală pentru adulți **în** Brașov" (H1) | „Psihoterapie individuală online pentru adulți **din** Brașov" |
| „Servicii de psihologie și psihoterapie **în** Brașov" (title) | „Servicii de psihologie și psihoterapie online — Brașov" |

Formulările despre eficacitatea lucrului online nu mai sunt **comparative** cu ședințele fizice, ci afirmate direct — comparația implica existența alternativei fizice.

URL-urile nu au fost atinse.

### Commit 5 — `6afce86` · og:image PNG

```
 public/images/README.md      |   4 +++-
 public/images/og-default.png | Bin 0 -> 25396 bytes
 public/images/og-default.svg |   7 -------
 src/consts.ts                |   8 ++++++--
 4 files changed, 9 insertions(+), 10 deletions(-)
```

```diff
-  /** Imagine OG implicită (în /public). Placeholder SVG — înlocuiește cu un .jpg/.png real 1200×630. */
-  defaultOgImage: '/images/og-default.svg',
+  /**
+   * Imagine OG implicită (în /public), PNG 1200×630.
+   * Card temporar, doar nume + titlu profesional, pe culorile din global.css.
+   * Fonturile sunt fallback de sistem (Fraunces/Inter nu sunt self-hosted încă).
+   */
+  defaultOgImage: '/images/og-default.png',
```

PNG generat cu `sharp` (dependență existentă), printr-un script rulat din scratchpad și **necomis**. Culori strict din `global.css`: `--cream` fundal, `--sage-deep` text și bandă superioară, `--sage` accent, `--ink-soft` subtitlu. Diacriticele se randează corect.

`og:image` și `twitter:image` ies absolute: `https://laur2198.github.io/roxana-elena-badila/images/og-default.png`.

### Commit 6 — `5dc3067` · ștergere `design-reference.html`

```
 design-reference.html | 599 --------------------------------------------------
 1 file changed, 599 deletions(-)
```

### Commit 7 — `76aa246` · dezinstalare `@astrojs/rss`

```
 package-lock.json | 132 ------------------------------------------------------
 package.json      |   1 -
 2 files changed, 133 deletions(-)
```

`dependencies` rămase: `@astrojs/mdx`, `@astrojs/sitemap`, `astro`, `sharp`. Build verificat după dezinstalare.

### Commit 8 — `3337dbf` · ultima mențiune de cabinet dintr-un fișier servit public

```
 public/images/README.md | 2 +-
```

`public/images/README.md` ajunge în `dist/` și e servit la `/images/README.md`. Conținea „portret/fotografii cabinet".

### Commit 9 — `CTA_LABEL` · coerența butoanelor

Cele șase butoane spre `/contact` promiteau „Programează o ședință", acțiune imposibilă cât timp programările nu sunt deschise. **Structura CTA-urilor a rămas intactă** — doar eticheta vine acum dintr-o sursă unică, derivată din `isLive`.

```diff
+/**
+ * Eticheta butoanelor care duc spre /contact — sursă unică pentru toate cele 6 CTA-uri.
+ * Când `isLive` devine `true`, eticheta revine singură la textul de lansare.
+ */
+export const CTA_LABEL = isLive ? 'Programează o ședință' : 'Cum luăm legătura';
```

Aplicat în: [Header.astro:38](../src/components/Header.astro#L38), [ContactCta.astro:27](../src/components/ContactCta.astro#L27), [index.astro:50](../src/pages/index.astro#L50), [index.astro:175](../src/pages/index.astro#L175), [servicii/[slug].astro:55](../src/pages/servicii/[slug].astro#L55), [blog/[slug].astro:125](../src/pages/blog/[slug].astro#L125).

Din cele două variante propuse am ales **„Cum luăm legătura"**, nu „Scrie-mi": a doua implică un canal de scris care nu există încă. Prima descrie destinația, nu o acțiune.

Fraza din articol, reformulată neutru:

```diff
-Dacă nu ești sigur ce ți se potrivește, putem clarifica împreună la o primă întâlnire.
+Dacă nu ești sigur ce ți se potrivește, un specialist acreditat te poate ajuta să
+clarifici de ce tip de sprijin ai nevoie.
```

Verificat: **zero apariții „Programează" în `dist/`** cât timp `isLive === false`.

**Rămas neatins, intenționat:** butoanele păstrează iconița `calendar`, care semnalează tot booking. Nu am derivat-o din `isLive` — instrucțiunea a fost explicit despre text. De decis dacă merită o a doua constantă (`CTA_ICON`) sau dacă rămâne așa. Tot neatinse, fiind descrieri de proces și nu CTA-uri: [index.astro:23](../src/pages/index.astro#L23) („Stabilim împreună o primă întâlnire online") și [despre.astro:91](../src/pages/despre.astro#L91) („Cel mai bun mod de a afla este o primă întâlnire").

### Cumulat, `main..develop`

```
 design-reference.html          | 599 -----------------------------------------
 package-lock.json              | 132 ---------
 package.json                   |   1 -
 public/images/README.md        |   6 +-
 public/images/og-default.png   | Bin 0 -> 25396 bytes
 public/images/og-default.svg   |   7 -
 public/llms.txt                |  15 +-
 src/components/Footer.astro    |   5 +-
 src/consts.ts                  |  70 ++---
 src/layouts/Base.astro         |   6 +-
 src/lib/schema.ts              |  97 ++-----
 src/lib/services-content.ts    |  42 +--
 src/pages/blog/[slug].astro    |   2 +-
 src/pages/contact.astro        | 118 +-------
 src/pages/despre.astro         |  15 +-
 src/pages/index.astro          |  10 +-
 src/pages/servicii/index.astro |   6 +-
 17 files changed, 123 insertions(+), 1008 deletions(-)
```

---

## 6. Verificarea criteriilor de acceptare

| Criteriu | Verificare | Rezultat |
| --- | --- | --- |
| Zero pagini indexabile | `<meta name="robots" content="noindex, nofollow">` în `dist/**/*.html` | **13/13** |
| Zero coordonate GEO în build | `GeoCoordinates`, `latitude`, `longitude`, `45.658`, `25.601` | **0** |
| Zero telefon/e-mail fals afișat | `407XXXXXXXX`, `[[TELEFON]]`, `[[EMAIL]]`, `wa.me`, `mailto:` | **0** |
| Nicio afirmație despre spațiu fizic | `cabinet`, `hartă`, `google.com/maps`, `<iframe`, `față în față`, `în Brașov` | **0** |
| Fără placeholdere vizibile | `class="placeholder"` randat | **0** |
| Formular nefuncțional eliminat | `web3forms`, `access_key` | **0** |
| og:image nu mai e SVG | `og-default.svg` | **0** |

Verificat pe live, după deploy-ul hotfix-ului: `https://laur2198.github.io/roxana-elena-badila/robots.txt` → HTTP 200 cu conținutul corect; toate cele 13 pagini servesc `noindex`.

---

## 7. Ce blochează `isLive = true`

Ordonat după gravitate. **Niciunul nu se rezolvă din cod.**

1. ~~**Credențiala COPSI este o afirmație neverificată.**~~ **Actualizare 15.12.2026: verificată** în Registrul Unic COPSI (versiunea 09.12.2026, atestat 34335). `Person.memberOf` și „Membră a COPSI” au acum sursă; vezi [docs/prelansare.md](prelansare.md). Textul de mai jos e istoric.

   **Credențiala COPSI era o afirmație neverificată.** [Footer.astro:32](../src/components/Footer.astro#L32) și [despre.astro:87](../src/pages/despre.astro#L87) afirmă „Membră a Colegiul Psihologilor din România (COPSI)". Nu a fost ștearsă — poate fi adevărată și e o credențială importantă. Dar pe conținut YMYL de sănătate, o credențială **afirmată și neconfirmată** nu trebuie să ajungă în producție. Necesită numărul de atestat din Registrul unic al psihologilor, verificat.

   **Dimensiunea de date structurate**, adăugată după verificarea JSON-LD: aceeași afirmație este publicată și ca `Person.memberOf` → `{ "@type": "Organization", "name": "Colegiul Psihologilor din România (COPSI)" }`, **pe toate cele 13 pagini**. Diferența față de textul din footer este că JSON-LD e consumat de motoare și de LLM-uri ca **fapt declarat despre entitate**, nu ca frază de marketing. Un text nefondat e o exagerare; același lucru în date structurate e o declarație formală. Se elimină din `personSchema()` sau se completează cu numărul de atestat verificat — nu se lasă așa la `isLive = true`.
2. **Niciun canal de contact.** Site-ul nu poate primi programări. Necesită cel puțin un canal real și testat.
3. **Fotografii inexistente.** Trei casete text vizibile: [index.astro:61](../src/pages/index.astro#L61), [index.astro:76](../src/pages/index.astro#L76), [despre.astro:35](../src/pages/despre.astro#L35) — „[ fotografie portret — de înlocuit ]".
4. ~~Incoerență CTA↔destinație.~~ **Rezolvat în commit 9** — vezi mai jos.

---

## 8. Dezindexarea în Search Console — procedură

`<meta name="robots">` funcționează deja, dar Google o procesează abia la recrawl (zile–săptămâni). Pentru ascundere imediată:

1. Search Console → adaugă o proprietate **URL-prefix** pentru `https://laur2198.github.io/roxana-elena-badila/`.
2. Verifică proprietatea. Metoda **fișier HTML** funcționează: pui fișierul în `public/`, se copiază în `dist/`. Verificarea prin DNS **nu** e disponibilă — domeniul e `github.io`.
3. **Removals → New request → Temporarily remove URL** → `https://laur2198.github.io/roxana-elena-badila/` cu opțiunea **„Remove all URLs with this prefix"**.
4. Ascunderea durează ~6 luni. În acest interval, recrawl-ul citește `noindex` și dezindexarea devine permanentă.
5. Confirmă în **Pages → Why pages aren't indexed** că apare `Excluded by 'noindex' tag`.
6. **Abia după această confirmare** se poate adăuga `Disallow: /` în [robots.txt.ts](../src/pages/robots.txt.ts). Mai devreme ar bloca recrawl-ul și ar îngheța paginile în index.

### Limitare pe project site — confirmată empiric

Crawlerele citesc `robots.txt` **exclusiv din rădăcina originului**. `https://laur2198.github.io/robots.txt` returnează **HTTP 404** (verificat) și aparține repo-ului `laur2198.github.io`, nu acestuia. Fișierul generat de noi ajunge la `/roxana-elena-badila/robots.txt` și **nu e citit de niciun crawler**.

Ruta există fiindcă devine funcțională automat la mutarea pe domeniu propriu. Până atunci, `<meta name="robots">` face toată munca — și e suficientă, fiind per-pagină.

---

## 9. Datorie tehnică

Identificată pe parcurs, **neremediată intenționat** — în afara scopului de limitare de daune.

| # | Problemă | Detaliu | Soluție |
| --- | --- | --- | --- |
| 1 | **`pages-build-deployment` eșuează la fiecare push** | Workflow-ul legacy Jekyll (`dynamic/pages/pages-build-deployment`, event `dynamic`) a eșuat la **fiecare** push din istoric: `182adc7`, `07ccc93` (×3), `2dfe50b`, `162e42c`. Preexistent, nu blochează deploy-ul real — `Deploy to GitHub Pages` iese `success` și site-ul e live. Dar produce zgomot permanent în Actions și **maschează eșecuri reale viitoare**: cine se uită la lista de rulări vede mereu roșu și încetează să mai verifice. Cauză probabilă: sursa Pages e pe „GitHub Actions", dar builderul legacy rămâne armat și eșuează pe un proiect Astro fără Jekyll. | Settings → Pages → confirmă „Source: GitHub Actions"; dacă rulările persistă, dezarmează builderul legacy din setările Pages. **Task separat.** |
| 2 | **`Person.image` arată spre un card OG brandat** | Proprietatea `image` a lui `Person` așteaptă o **fotografie a persoanei**, nu un card de partajare cu nume și titlu. Semantic greșit. `Article.image` cu același fișier este corect ca fallback. | Se rezolvă când există fotografii reale. Nu acum. |
| 3 | **`CONTACT` are un nume înșelător** | După eliminarea nodului de adresă din JSON-LD, cele două câmpuri rămase (`addressLocality`, `addressCountry`) nu mai alimentează schema, ci doar afișarea din footer. `addressCountry` nu mai e citit de nimeni. | Redenumire la o curățenie ulterioară. Documentat în comentariul din `consts.ts`. |
| 4 | **`onlineVsOffice` are un nume înșelător** | Câmpul din `ServiceContent` descria alegerea online↔cabinet. Conținutul a fost rescris în commit 4, dar **numele a rămas** — redenumirea ar fi fost restructurare. | Redenumire la o curățenie ulterioară. |
| 5 | **`@astrojs/mdx` instalat, zero fișiere `.mdx`** | Aceeași situație ca `@astrojs/rss`, dar **nu l-am dezinstalat**: loaderul colecției folosește pattern-ul `**/*.{md,mdx}`, deci scoaterea integrării ar rupe articolele viitoare scrise în MDX. | De decis: fie se scriu articole MDX, fie se restrânge pattern-ul și se dezinstalează. |
| 6 | **`README.md` e depășit** | Liniile 83 și 94 descriu completarea placeholderelor și a cheii Web3Forms — procedură care nu mai există. Secțiunea „Structura proiectului" menționează `design-reference.html` implicit prin „din `index.html`", fișier inexistent. | Actualizare de documentație. |
| 7 | **Sursă dublă de adevăr pentru servicii** | `SERVICES` (consts.ts) și `SERVICES_CONTENT` (services-content.ts) dublează slug, titlu, descriere scurtă și `serviceType`. Rutele se generează din al doilea, nav/footer/carduri din primul → un slug schimbat într-un singur loc produce 404-uri tăcute. `serviceIcons` e duplicat în [index.astro:15-20](../src/pages/index.astro#L15-L20) și [servicii/index.astro:15-20](../src/pages/servicii/index.astro#L15-L20), deși `SERVICES_CONTENT[].icon` există. | Secțiunea 11 din [auditul inițial](audit-initial.md). Refactorizare, explicit în afara scopului. |
| 8 | **Fără tooling de calitate** | Zero linter, formatter, `astro check` în CI, teste, `devDependencies`. Versiunea Node nu e pinnată: fără `.nvmrc`, fără `engines`, iar `deploy.yml` nu setează `node-version`. | Secțiunea 11 din auditul inițial. |
| 9 | **Anul din footer e înghețat la build** | `new Date().getFullYear()` rulează la build time ([Footer.astro:4](../src/components/Footer.astro#L4)). Pe un site static fără rebuild periodic, va afișa 2026 și în 2027. | Rebuild anual sau calcul pe client. |
| 10 | **`public/images/README.md` e servit public** | Ajunge în `dist/` și e accesibil la `/images/README.md`. Inofensiv, dar nedorit. | Mutare în afara `public/`. |
| 11 | **Nodurile `Service` nu au `@id`** | Cele 4 noduri `Service` din JSON-LD nu sunt adresabile: nu pot fi referite din alt graf și se re-declară integral la fiecare pagină, fără identitate stabilă. | `@id` de forma `<SITE_ROOT>#service-<slug>`, ca la `#roxana` și `#website`. |
| 12 | **Organizația COPSI nu e dezambiguizată** | `Person.memberOf` e un `Organization` doar cu `name`. Fără `url` (`copsi.ro`) sau `sameAs`, entitatea nu poate fi legată de organizația reală — motorul primește un șir de caractere, nu o referință. | Adăugat `url` la nodul `Organization`, împreună cu verificarea credențialei (blocant 7.1). |
| 13 | **`FAQPage` nu mai produce rezultate îmbogățite** | Google a restrâns rich results pentru `FAQPage` în august 2023 la site-uri guvernamentale și medicale autorizate. Schema rămâne validă și utilă pentru extragere în LLM-uri și pentru `llms.txt`, dar **nu trebuie contabilizată ca beneficiu SERP**. Se păstrează cu această așteptare, decizie explicită. | Niciuna. Notat ca să nu fie reevaluat greșit. |
| 14 | **Versiunea Node e definită în două locuri** | `.nvmrc` și `node-version` din `deploy.yml`. `withastro/action@v3` nu citește `.nvmrc`, acceptă doar inputul `node-version`. | Unificare doar dacă se înlocuiește acțiunea cu `setup-node` + pași expliciți de build (`node-version-file: .nvmrc`). Schimbare mai mare, task separat. |

---

## 10. Decizie de arhitectură — coordonatele de plată

**Datele bancare nu intră în repo, nici măcar ca placeholdere.**

Contextul deciziei: la proiectarea lui `src/site.config.ts` s-a propus inițial o secțiune `banking` (IBAN RON, IBAN EUR, sort code + account number GBP), cu valori placeholder până la lansare. Secțiunea a fost **eliminată complet** înainte de a fi scrisă.

Motivele, în ordinea greutății:

1. **Repo-ul este public.** Orice valoare reală pusă în `site.config.ts` devine publică la push, **indiferent dacă e randată vreodată pe site**. Garda de build din `scripts/check-placeholders.mjs` scanează `dist/`, deci nu ar prinde niciodată o scurgere din config.
2. **Structura invită completarea.** Un câmp gol cu nume clar și comentariu de avertizare este, peste șase luni, doar un câmp gol care cere completat. Cine îl completează nu va reciti comentariul.
3. **Sort code + account number sunt, împreună, suficiente** pentru inițierea de debite directe frauduloase în sistemul bancar britanic.
4. **Git păstrează istoricul.** Un secret comis și șters ulterior rămâne recuperabil din obiectele repo-ului. Ștergerea nu e remediere; singura remediere reală e schimbarea coordonatelor bancare.

**Arhitectura adoptată:** coordonatele de plată se transmit **privat, în e-mailul de confirmare a programării**, generat de un worker care citește valorile din **variabile de mediu**. Nu se randează niciodată pe site și nu intră niciodată în repo.

`commercial` (prețuri RON/EUR/GBP, durata ședinței, politica de anulare) **rămâne în config** — prețurile sunt informație publică prin natura lor și vor fi afișate pe `/preturi`.

Regula e consemnată permanent în [CLAUDE.md](../CLAUDE.md).

---

## 11. Stare curentă a branch-urilor

| Branch | Stare |
| --- | --- |
| `main` | `162e42c` — conține commit 0 + hotfix-ul de noindex, **deployat și verificat live** |
| `hotfix/noindex` | `cd3df5a` — **păstrat**, local și pe origin, conform cererii |
| `develop` | `3337dbf` — commit-urile 2-8, **nedeployate**; 7 commituri peste `main` |
| `origin/claude/laughing-lamport-e440co` | **șters** (zero commituri neintegrate, reverificat înainte) |

Deploy-ul se declanșează **exclusiv** la push în `main`. `develop` nu are deploy de preview, deci nu există risc de conținut duplicat indexat.

Revert al hotfix-ului, dacă e nevoie: `git revert -m 1 162e42c`.
