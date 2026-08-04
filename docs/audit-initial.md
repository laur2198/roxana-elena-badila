# Audit inițial — roxana-elena-badila

**Dată:** 2026-08-04
**Branch:** `main` (working tree curat la momentul auditului)
**Ultim commit:** `1b6d1a1` — *Pregătește comutarea viitoare la domeniu propriu (fără a schimba deploy-ul activ)*
**Natura acestui document:** doar inventariere. Nu s-a modificat, creat sau șters niciun fișier de proiect
și nu s-a rulat nicio instalare. Singurul fișier scris este acest raport.

> **Limitare importantă:** `node_modules/` **nu există** în repo, deci nu s-a putut rula `astro build`
> sau `astro check`. Toate observațiile de mai jos sunt din citirea codului și a `package-lock.json`,
> nu dintr-un build verificat.

---

## 1. Stack

| Element | Valoare |
| --- | --- |
| Framework | **Astro 5** — `^5.7.0` în `package.json`, **5.18.2** rezolvat în lockfile |
| Package manager | **npm** — există doar `package-lock.json` (lockfileVersion 3). Fără `yarn.lock` / `pnpm-lock.yaml` |
| Node declarat de proiect | **niciunde** — nu există `.nvmrc`, nu există câmp `engines` în `package.json` |
| Node cerut de dependențe | din lockfile: astro `18.20.8 \|\| ^20.3.0 \|\| >=22.0.0`, sharp `^18.17.0 \|\| ^20.3.0 \|\| >=21.0.0` |
| Node menționat în docs | `README.md` linia 19: „Node.js **≥ 18** (recomandat 20+)" — doar text, neaplicat tehnic |
| TypeScript | `tsconfig.json` extinde `astro/tsconfigs/strict` |
| Type module | `"type": "module"` |

### Dependențe (toate în `dependencies`, `devDependencies` inexistent)

| Pachet | Range în package.json | Versiune în lockfile | Folosit efectiv? |
| --- | --- | --- | --- |
| `astro` | `^5.7.0` | 5.18.2 | da |
| `@astrojs/mdx` | `^4.2.0` | 4.3.14 | integrarea e activă, dar **0 fișiere `.mdx`** în repo |
| `@astrojs/sitemap` | `^3.3.0` | 3.7.3 | da (integrare + `robots.txt` îl referă) |
| `@astrojs/rss` | `^4.0.11` | 4.0.18 | **nu** — zero referințe în `src/`, `public/` sau config |
| `sharp` | `^0.34.1` | 0.34.5 | configurat ca image service; niciun `<Image>`/asset local procesat momentan |

Tranzitiv relevant: `vite` 6.4.3.

### Scripturi

`dev` / `start` → `astro dev` · `build` → `astro build` · `preview` → `astro preview` · `astro` → `astro`.
Nu există script de lint, format, typecheck sau test.

---

## 2. Adaptor și deploy

- **Adaptor Astro: NICIUNUL.** `astro.config.mjs` nu importă și nu declară `adapter`. Site 100% static.
- **Mod output:** `output: 'static'` ([astro.config.mjs:31](../astro.config.mjs#L31)). Nu există `hybrid`/`server`.
- **Prerender:** **zero directive `export const prerender`** în tot `src/`. Nu e nevoie — în modul `static`
  totul e prerenderat implicit.
- **Wrangler:** **nu există** `wrangler.toml`, nici `wrangler.jsonc`. Nicio urmă de Cloudflare în cod
  (README menționează Cloudflare Pages doar ca alternativă teoretică de hosting, la linia 114).
- **Deploy activ: GitHub Pages, project site**, prin `.github/workflows/deploy.yml`:
  - trigger: push pe `main` + `workflow_dispatch`;
  - build: `withastro/action@v3` (fără `node-version` pinnat, fără `path:`);
  - publish: `actions/deploy-pages@v4`, environment `github-pages`;
  - `concurrency: group: pages, cancel-in-progress: false`.
- **Base path:** `site: 'https://laur2198.github.io'` + `base: '/roxana-elena-badila'`
  → URL live: `https://laur2198.github.io/roxana-elena-badila/`.
- `trailingSlash: 'ignore'`, `build.inlineStylesheets: 'auto'`, `image.service` = sharp.
- `public/.nojekyll` prezent (dezactivează Jekyll pe Pages).
- **Comutarea la domeniu propriu e pregătită, dar nu activată:** `astro.config.mjs` are două seturi
  comentate (A = activ, GitHub Pages; B = domeniu propriu). `src/lib/url.ts` (`withBase()`) citește
  `import.meta.env.BASE_URL`, deci devine no-op automat când se șterge `base`. `public/CNAME` **nu există**
  (corect — încă nu s-a comutat).
- Integrări: `mdx()` + `sitemap({ filter: (page) => !page.includes('/404') })`.

---

## 3. Arborele `src/` (27 fișiere)

```
src/
├─ consts.ts                     # CONFIG CENTRAL: SITE, CONTACT (NAP), CREDENTIALS, SOCIAL, SAME_AS, NAV_LINKS, SERVICES
├─ content.config.ts             # Content Collections: definește colecția `blog` (glob loader + schema zod)
│
├─ components/
│  ├─ Breadcrumbs.astro          # <nav aria-label=Breadcrumb> cu <ol>, ultimul item = span + aria-current
│  ├─ ContactCta.astro           # Secțiune CTA reutilizabilă (titlu/text default + buton spre /contact)
│  ├─ Faq.astro                  # Listă de <details>/<summary>; răspunsul e injectat cu set:html
│  ├─ Footer.astro               # Footer 4 coloane: brand, navigare, servicii (din SERVICES), contact (NAP)
│  ├─ Header.astro               # Nav sticky + dropdown Servicii + burger mobil (script inline vanilla)
│  ├─ Icon.astro                 # 22 iconițe SVG outline 24×24 inline, dintr-un Record<string,string>
│  ├─ JsonLd.astro               # Wrapper <script type="application/ld+json" is:inline>
│  └─ SEO.astro                  # <title>, description, canonical, robots, OG, Twitter Card
│
├─ layouts/
│  └─ Base.astro                 # Shell HTML: head, Google Fonts, SEO, JSON-LD global, Header/Footer, script reveal
│
├─ lib/
│  ├─ reading-time.ts            # readingTime() (200 wpm) + formatDate() cu Intl ro-RO
│  ├─ schema.ts                  # 9 generatoare JSON-LD (website, org, psychologist, person, service, breadcrumb, faq, article, graph)
│  ├─ services-content.ts        # Conținut lung al celor 4 pagini de serviciu (interfață ServiceContent)
│  └─ url.ts                     # withBase() — prefixează căile cu import.meta.env.BASE_URL
│
├─ styles/
│  └─ global.css                 # 419 linii: tokens :root + tot CSS-ul componentelor (portat din design-reference.html)
│
├─ content/
│  └─ blog/
│     ├─ atac-de-panica-ce-sa-faci.md                  # 42 linii · categoria „Anxietate" · 3 întrebări FAQ
│     ├─ ce-este-terapia-cognitiv-comportamentala.md   # 47 linii · categoria „Despre terapie" · 3 întrebări FAQ
│     └─ diferenta-psiholog-psihoterapeut-psihiatru.md # 41 linii · categoria „Despre terapie" · 3 întrebări FAQ
│
└─ pages/
   ├─ 404.astro                  # Pagina 404, noindex, două butoane de întoarcere
   ├─ index.astro                # Homepage: hero, despre (rezumat), servicii, cum lucrez, blog recent, FAQ
   ├─ despre.astro               # /despre: bio, abordare CBT, grilă de acreditări, ContactCta
   ├─ contact.astro              # /contact: date NAP, formular Web3Forms (fetch JS), iframe hartă
   ├─ blog/
   │  ├─ index.astro             # /blog: listă articole sortate desc după publishDate, filtrate draft
   │  └─ [slug].astro            # /blog/<slug>: getStaticPaths din colecție; TOC, prose, disclaimer, FAQ, articole similare
   └─ servicii/
      ├─ index.astro             # /servicii: grilă 2 coloane cu cele 4 servicii din SERVICES
      └─ [slug].astro            # /servicii/<slug>: getStaticPaths din SERVICES_CONTENT; intro, forWho, how, FAQ
```

Absente (relevant): `src/env.d.ts`, `src/pages/rss.xml.ts`, `src/assets/`, orice fișier de tokens separat,
orice test.

---

## 4. Rutare

Toate rutele sunt statice, prerenderate, și sunt servite sub prefixul `/roxana-elena-badila`.

| Rută logică | URL live | Fișier sursă | Tip |
| --- | --- | --- | --- |
| `/` | `…/roxana-elena-badila/` | [src/pages/index.astro](../src/pages/index.astro) | statică |
| `/despre` | `…/despre` | [src/pages/despre.astro](../src/pages/despre.astro) | statică |
| `/contact` | `…/contact` | [src/pages/contact.astro](../src/pages/contact.astro) | statică |
| `/servicii` | `…/servicii` | [src/pages/servicii/index.astro](../src/pages/servicii/index.astro) | statică |
| `/blog` | `…/blog` | [src/pages/blog/index.astro](../src/pages/blog/index.astro) | statică |
| `/404` | `…/404.html` | [src/pages/404.astro](../src/pages/404.astro) | statică, `noindex` |

### Rute dinamice

**`/servicii/[slug]`** — [src/pages/servicii/[slug].astro](../src/pages/servicii/[slug].astro),
`getStaticPaths()` iterează `Object.values(SERVICES_CONTENT)` din [src/lib/services-content.ts](../src/lib/services-content.ts).
4 pagini generate:

| Slug | H1 |
| --- | --- |
| `psihoterapie-individuala` | Psihoterapie individuală pentru adulți în Brașov |
| `evaluare-psihologica` | Evaluare psihologică clinică pentru adulți în Brașov |
| `consiliere-psihologica` | Consiliere psihologică (titlu în `services-content.ts`) |
| `sedinte-online` | Ședințe online / psiholog online |

**`/blog/[slug]`** — [src/pages/blog/[slug].astro](../src/pages/blog/[slug].astro),
`getStaticPaths()` din `getCollection('blog', ({data}) => !data.draft)`, `params.slug = post.id`.
3 pagini generate (toate cu `draft: false`):

| Slug | Titlu | publishDate |
| --- | --- | --- |
| `atac-de-panica-ce-sa-faci` | Atac de panică: ce să faci în primele minute | 2026-06-10 |
| `ce-este-terapia-cognitiv-comportamentala` | Ce este terapia cognitiv-comportamentală (CBT)… | 2026-06-05 |
| `diferenta-psiholog-psihoterapeut-psihiatru` | Diferența dintre psiholog, psihoterapeut și psihiatru | 2026-05-28 |

### Generate de integrări / `public/`

`/sitemap-index.xml` + `/sitemap-0.xml` (@astrojs/sitemap), `/robots.txt`, `/llms.txt`, `/favicon.svg`,
`/images/og-default.svg`, `/images/README.md` (⚠️ acest ultim fișier ajunge public în `dist/`).

**Total: 13 pagini HTML.**

---

## 5. Stilizare

- **Tailwind: NU.** Zero dependențe Tailwind, zero `tailwind.config.*`, zero `@astrojs/tailwind`,
  zero clase utilitare de tip Tailwind în markup.
- **CSS scris de mână**, un singur fișier global: [src/styles/global.css](../src/styles/global.css) (419 linii),
  importat o singură dată în [src/layouts/Base.astro:2](../src/layouts/Base.astro#L2).
- **Zero `<style>` scoped** în componente sau pagini. Toate componentele consumă clase globale
  (`.wrap`, `.sec`, `.btn`, `.card`, `.prose`, `.reveal`…). Stilizarea punctuală se face prin
  **atribute `style=""` inline** în pagini (ex. [despre.astro:39](../src/pages/despre.astro#L39),
  [404.astro:7-17](../src/pages/404.astro#L7-L17), [blog/[slug].astro:91](../src/pages/blog/[slug].astro#L91)).

### Unde sunt definite tokenurile acum

**Nu există fișier de tokens separat.** Totul stă într-un bloc `:root` la începutul `global.css`
([liniile 6-20](../src/styles/global.css#L6-L20)), amestecat în același fișier cu tot CSS-ul de componente:

```css
--sage: #7C9885;   --sage-deep: #5B7468;   --sage-soft: rgba(124,152,133,.14);
--cream: #F7F4EF;  --cream-2: #EFEAE1;
--ink: #2E2E2E;    --ink-soft: #5A5A55;    --white: #FFFFFF;
--line: rgba(91,116,104,.14);
--radius: 18px;    --radius-sm: 14px;
--shadow: 0 14px 40px -22px rgba(46,46,46,.35);
--shadow-soft: 0 8px 30px -20px rgba(46,46,46,.4);
```

| Categorie | Stare |
| --- | --- |
| **Culori** | 9 tokeni + 2 umbre în `:root`. **Dar** multe culori scapă de tokeni — vezi mai jos. |
| **Fonturi** | **Fără tokeni.** `'Fraunces', serif` și `'Inter', sans-serif` sunt scrise literal în **~14 locuri** din `global.css` (liniile 25, 41, 52, 88, 92, 179, 202, 231, 247, 257, 300, 301, 303, 334, 361). |
| **Scală tipografică** | **Nu există.** Dimensiunile sunt valori `rem` ad-hoc (`.7rem`, `.78rem`, `.82rem`, `.85rem`, `.9rem`, `.92rem`, `.93rem`, `.95rem`, `.97rem`, `1.05rem`, `1.18rem`, `1.3rem`, `2.4rem`, `3.25rem`…). |
| **Spațieri** | **Nu există tokeni.** Toate paddingurile/gap-urile sunt px hardcodați (24px, 32px, 44px, 56px…). Breakpointuri repetate manual: 980px, 860px, 680px. |
| **Radius / shadow** | Tokenizate parțial (`--radius`, `--radius-sm`, `--shadow`, `--shadow-soft`), dar apar și valori libere: `14px`, `24px`, `10px`, `999px`, `5px`. |
| **Dark mode** | Inexistent. Niciun `prefers-color-scheme`. |

**Culori care ocolesc tokenii** (le-am găsit după linia 140):

- footer: `#e9efe9`, `#c2d2c5`, `#fff`, `rgba(255,255,255,.18)` (liniile 298-307)
- gradienți placeholder foto: `linear-gradient(155deg,#d3ddd5,#9fb3a4)` și `…#e3e9e2,#b7c6bb` (liniile 164, 194, 345, 358)
- stare de eroare formular: `rgba(180,80,80,.12)` / `#9a3b3b` (linia 291)
- `<meta name="theme-color" content="#5B7468">` hardcodat în [Base.astro:45](../src/layouts/Base.astro#L45) — duplică `--sage-deep`

Sursa vizuală originală e `design-reference.html` din rădăcină (38 KB) — conține exact același bloc `:root`,
duplicat. Nu e referit din nicăieri în cod sau README.

---

## 6. Componente (`src/components/`)

| Componentă | Props | Note |
| --- | --- | --- |
| [Breadcrumbs.astro](../src/components/Breadcrumbs.astro) | `items: { name: string; path: string }[]` *(obligatoriu)* | Ultimul item devine `<span>` + `aria-current="page"`. Restul trec prin `withBase()`. |
| [ContactCta.astro](../src/components/ContactCta.astro) | `title?: string` (default: „Hai să facem primul pas împreună")<br>`text?: string` (default lung)<br>`alt?: boolean` (default `false` → adaugă clasa `.sec-alt`) | — |
| [Faq.astro](../src/components/Faq.astro) | `items: { q: string; a: string }[]` *(obligatoriu)*<br>`openFirst?: boolean` (default `true`) | Răspunsul e randat cu `set:html` — acceptă HTML din conținut. |
| [Footer.astro](../src/components/Footer.astro) | **niciunul** | Consumă `SITE`, `CONTACT`, `CREDENTIALS`, `SERVICES`. Calculează `year` la build (`new Date()`), deci anul îngheață la data build-ului. |
| [Header.astro](../src/components/Header.astro) | **niciunul** | Consumă `SITE`, `SERVICES`. Are `<script>` inline (burger). `isActive()` compară `Astro.url.pathname` cu `withBase(href)`. |
| [Icon.astro](../src/components/Icon.astro) | `name: string` *(obligatoriu)*<br>`class?: string`<br>`width?: number \| string` (default 24)<br>`height?: number \| string` (default 24) | 22 iconițe. `name` e `string` liber, nu union type → o denumire greșită randează un SVG gol, în tăcere. |
| [JsonLd.astro](../src/components/JsonLd.astro) | `schema: Record<string, any> \| Record<string, any>[]` *(obligatoriu)* | `JSON.stringify` + `set:html` + `is:inline`. |
| [SEO.astro](../src/components/SEO.astro) | `title?`, `description?` (default `SITE.defaultDescription`), `canonicalPath?`, `image?` (default `SITE.defaultOgImage`), `type?: 'website' \| 'article'` (default `'website'`), `noindex?: boolean` (default `false`), `publishedTime?: string`, `modifiedTime?: string` | Titlu final = `${title} · ${SITE.shortName}`, sau `SITE.defaultTitle` dacă `title` lipsește. |

**Layout** — [Base.astro](../src/layouts/Base.astro): aceleași props ca `SEO`, plus
`extraSchema?: Record<string, any>[]` (default `[]`), fuzionat cu schema globală
(`websiteSchema + organizationSchema + psychologistSchema`) într-un singur `@graph`.
Expune două sloturi: `<slot name="head">` și slotul implicit.

---

## 7. Conținut

**Da, există Content Collections** — o singură colecție, definită în
[src/content.config.ts](../src/content.config.ts) (API-ul nou Astro 5, `glob` loader — nu `src/content/config.ts` legacy).

**Colecția `blog`:**

```ts
loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' })
```

| Câmp | Tip | Obligatoriu | Default / constrângere |
| --- | --- | --- | --- |
| `title` | `string` | da | — |
| `description` | `string` | da | `.max(170)` — mesaj de eroare menționează 160 |
| `publishDate` | `coerce.date()` | da | — |
| `updatedDate` | `coerce.date()` | nu | — |
| `author` | `string` | nu | `'Roxana Elena Bădilă'` |
| `category` | `string` | da | — |
| `tags` | `string[]` | nu | `[]` |
| `cover` | `string` | nu | **string simplu, nu `image()`** |
| `draft` | `boolean` | nu | `false` |
| `faq` | `{ q: string; a: string }[]` | nu | — |

3 intrări (`.md`), toate `draft: false`, toate cu `faq` completat, niciuna cu `cover`.

### Conținutul care NU e în colecții

Restul conținutului editorial este **hardcodat în TypeScript / în pagini**, în trei locuri distincte:

1. **[src/consts.ts](../src/consts.ts)** — NAP, credențiale, social, `NAV_LINKS`, și `SERVICES`
   (slug, title, navLabel, short, serviceType pentru cele 4 servicii).
2. **[src/lib/services-content.ts](../src/lib/services-content.ts)** (145 linii) — conținutul lung
   al paginilor de serviciu: `h1`, `metaTitle`, `metaDescription`, `lead`, `intro[]`, `forWho[]`,
   `how[]`, `onlineVsOffice`, `faq[]`, `icon`. Un `Record<string, ServiceContent>` tipizat.
3. **Direct în pagini** — text de marketing scris inline în `.astro`:
   - [index.astro:22-27](../src/pages/index.astro#L22-L27) — array-ul `steps` (4 pași „Cum lucrez")
   - [index.astro:29-33](../src/pages/index.astro#L29-L33) — array-ul `faqItems` (3 întrebări homepage)
   - [despre.astro:14-19](../src/pages/despre.astro#L14-L19) — array-ul `creds` (4 acreditări)
   - toate paragrafele de bio, hero, secțiunile „Abordarea mea" etc. — text literal în JSX

**Nu există JSON, YAML sau CMS.** Nu există `src/data/`.

---

## 8. Fonturi

**Google Fonts prin CDN**, încărcare clasică, doar în [Base.astro:47-52](../src/layouts/Base.astro#L47-L52):

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
```

- **Nu** e `@fontsource/*` — zero pachete fontsource în `package.json`/lockfile.
- **Nu** e self-hosted — zero `@font-face`, zero fișiere `.woff2` în `public/` sau `src/`.
- **Nu** folosește `astro:assets` / experimental fonts API.
- Familii: **Fraunces** (variable, 4 tăieturi incl. italic — titluri) și **Inter** (400/500/600 — text).
- `display=swap` prezent; `preconnect` prezent. **Dar** `<link rel="stylesheet">` rămâne
  **render-blocking** (fără pattern `preload` + `onload`), iar fallbackurile (`Georgia`, `system-ui`)
  nu au metrici ajustate → CLS probabil la prima încărcare.
- Aceleași fonturi, aceeași metodă, în `design-reference.html`.

---

## 9. Inventar de placeholdere `[[...]]`

### În `src/` (16 apariții, 2 fișiere)

| Fișier:linie | Placeholder | Context |
| --- | --- | --- |
| [consts.ts:4](../src/consts.ts#L4) | `[[DE COMPLETAT]]` | comentariu-doc care explică convenția |
| [consts.ts:29](../src/consts.ts#L29) | `[[TELEFON]]` | `phone: '[[TELEFON]]'` — **valoare afișată** |
| [consts.ts:30](../src/consts.ts#L30) | `[[TELEFON]]` | comentariu lângă `phoneHref: 'tel:+407XXXXXXXX'` |
| [consts.ts:31](../src/consts.ts#L31) | `[[EMAIL]]` | `email: '[[EMAIL]]'` — **valoare afișată** |
| [consts.ts:32](../src/consts.ts#L32) | `[[EMAIL]]` | `emailHref: 'mailto:[[EMAIL]]'` — **href invalid** |
| [consts.ts:33](../src/consts.ts#L33) | `[[TELEFON]]` | `whatsapp: '[[TELEFON]]'` |
| [consts.ts:34](../src/consts.ts#L34) | `[[TELEFON]]` | comentariu lângă `whatsappHref: 'https://wa.me/407XXXXXXXX'` |
| [consts.ts:35](../src/consts.ts#L35) | `[[ADRESĂ CABINET]]` | `addressStreet` — **valoare afișată + în JSON-LD** |
| [consts.ts:38](../src/consts.ts#L38) | `[[COD POȘTAL]]` | `postalCode` — **în JSON-LD** |
| [consts.ts:40](../src/consts.ts#L40) | `[[GEO lat/lng]]` | comentariu-doc |
| [consts.ts:41](../src/consts.ts#L41) | `[[DE COMPLETAT]]` | comentariu lângă `geo: { 45.6580, 25.6012 }` — **valori demo** |
| [consts.ts:42](../src/consts.ts#L42) | `[[PROGRAM]]` | comentariu-doc peste `openingHours` |
| [consts.ts:47](../src/consts.ts#L47) | `[[GOOGLE MAPS EMBED]]` | comentariu-doc peste `mapsEmbedUrl` |
| [consts.ts:57](../src/consts.ts#L57) | `[[COD COPSI]]` | `copsiCode` — **valoare afișată pe /despre** |
| [consts.ts:60](../src/consts.ts#L60) | `[[DE COMPLETAT]]` | comentariu lângă `copsiProfileUrl: ''` |
| [contact.astro:53](../src/pages/contact.astro#L53) | `[[WEB3FORMS_ACCESS_KEY]]` | `<input name="access_key">` — **formularul nu funcționează** |

### În afara `src/` (5 apariții — nu au fost cerute, dar sunt relevante)

| Fișier:linie | Placeholder |
| --- | --- |
| [public/llms.txt:33](../public/llms.txt#L33) | `Telefon: [[DE COMPLETAT]]` — **live pe site** |
| [public/llms.txt:34](../public/llms.txt#L34) | `E-mail: [[DE COMPLETAT]]` — **live pe site** |
| [public/llms.txt:35](../public/llms.txt#L35) | `Adresă cabinet: [[DE COMPLETAT]], Brașov` — **live pe site** |
| README.md:83 | referință la convenție |
| README.md:94 | instrucțiune despre `[[WEB3FORMS_ACCESS_KEY]]` |

**8 valori distincte de completat:** telefon, e-mail, adresă stradă, cod poștal, coordonate GEO reale,
cod COPSI, URL profil COPSI (opțional), cheia Web3Forms.

---

## 10. Inventar „cabinet fizic" (case-insensitive: `cabinet`, `Brașov`, `adresă`, `hartă`, `maps`)

### A. Date structurate ale locației — `src/consts.ts`

| Linie | Ce | Stare |
| --- | --- | --- |
| [17](../src/consts.ts#L17) | `defaultDescription`: „Cabinet individual de psihologie în Brașov…" | text real |
| [35](../src/consts.ts#L35) | `addressStreet: '[[ADRESĂ CABINET]]'` | **placeholder** |
| [36-37](../src/consts.ts#L36-L37) | `addressLocality: 'Brașov'`, `addressRegion: 'Brașov'` | real |
| [40](../src/consts.ts#L40) | comentariu `[[GEO lat/lng]] — coordonate cabinet pentru schema + hartă` | — |
| [47](../src/consts.ts#L47) | comentariu `[[GOOGLE MAPS EMBED]]` | — |
| [48-49](../src/consts.ts#L48-L49) | `mapsEmbedUrl` = `google.com/maps?q=Brașov,+România&output=embed` | **generic, orașul, nu cabinetul** |
| [50](../src/consts.ts#L50) | `mapsLink` = `google.com/maps?q=Brașov,+România` | **generic** |
| [86](../src/consts.ts#L86), [110](../src/consts.ts#L110) | „la cabinet sau online" în `SERVICES[].short` | copy |

### B. Pagina de contact — `src/pages/contact.astro`

| Linie | Ce |
| --- | --- |
| [15](../src/pages/contact.astro#L15) | meta description: „…la cabinet în Brașov sau online" |
| [42](../src/pages/contact.astro#L42) | rândul „Cabinet" din lista de contact: `{CONTACT.addressStreet}, {CONTACT.addressLocality}` cu clasa `.placeholder` |
| [65](../src/pages/contact.astro#L65) | *fals pozitiv* — `placeholder="adresa ta de e-mail"` (atribut HTML de input) |
| [85](../src/pages/contact.astro#L85) | comentariu `<!-- HARTĂ (lazy-load) -->` |
| [89](../src/pages/contact.astro#L89) | eyebrow „Cabinet" |
| [91](../src/pages/contact.astro#L91) | `<p class="placeholder">Adresă exactă cabinet — de completat.</p>` — **text vizibil pe site** |
| [95](../src/pages/contact.astro#L95) | `<iframe src={CONTACT.mapsEmbedUrl}>` |
| [96](../src/pages/contact.astro#L96) | `title="Locația cabinetului pe hartă"` |

### C. JSON-LD — `src/lib/schema.ts`

| Linie | Ce |
| --- | --- |
| [20-27](../src/lib/schema.ts#L20-L27) | `postalAddress()` — folosește `addressStreet` (placeholder) și `postalCode` (placeholder) |
| [44](../src/lib/schema.ts#L44) | `'@type': ['LocalBusiness','Psychologist']` |
| [47](../src/lib/schema.ts#L47) | `alternateName: 'Cabinet psihologic Roxana Elena Bădilă'` |
| [53-58](../src/lib/schema.ts#L53-L58) | `address` + `geo` (coordonate demo) publicate ca date structurate |
| [60](../src/lib/schema.ts#L60), [119](../src/lib/schema.ts#L119) | `areaServed: City „Brașov"` |

### D. Copy în conținut (referințe la cabinetul fizic în text)

| Fișier:linie | Fragment |
| --- | --- |
| [Footer.astro:11](../src/components/Footer.astro#L11) | „Cabinet individual de psihologie… la cabinet în Brașov și online." |
| [index.astro:23](../src/pages/index.astro#L23) | pas 01: „…la cabinet sau online" |
| [index.astro:32](../src/pages/index.astro#L32) | FAQ: „…ca cele la cabinet" |
| [index.astro:44](../src/pages/index.astro#L44) | eyebrow hero: „Brașov · Cabinet & online" |
| [index.astro:80](../src/pages/index.astro#L80) | „…la cabinetul meu din Brașov și online" |
| [index.astro:94](../src/pages/index.astro#L94) | „…la cabinet în Brașov și online" |
| [despre.astro:40](../src/pages/despre.astro#L40) | „…la cabinetul meu din Brașov și online" |
| [despre.astro:64](../src/pages/despre.astro#L64) | „…la cabinet în Brașov sau online" |
| [servicii/index.astro:23-24](../src/pages/servicii/index.astro#L23-L24) | titlu + descriere cu „Brașov" |
| [servicii/index.astro:34](../src/pages/servicii/index.astro#L34) | lead: „…la cabinet în Brașov și online" |
| [blog/[slug].astro:122](../src/pages/blog/[slug].astro#L122) | CTA articol: „…la cabinet în Brașov sau online" |
| [services-content.ts:28,29,44,48](../src/lib/services-content.ts) | psihoterapie individuală — 4 mențiuni |
| [services-content.ts:61,80](../src/lib/services-content.ts) | evaluare psihologică — 2 mențiuni |
| [services-content.ts:92,110](../src/lib/services-content.ts) | consiliere — 2 mențiuni |
| [services-content.ts:121,122,126,130,134,139,141](../src/lib/services-content.ts) | ședințe online — 7 mențiuni (comparație cu cabinetul) |

**Total: 42 apariții în `src/` (1 fals pozitiv).** Premisa „cabinet fizic în Brașov" e țesută în toată
copia site-ului și în datele structurate — dar **adresa reală nu există nicăieri**. Dacă premisa se
schimbă (doar online, sau altă localitate), impactul e larg: `consts.ts`, `schema.ts`, `services-content.ts`,
4 pagini, footer, `llms.txt`, `robots.txt`.

---

## 11. Ce e stricat sau incomplet

### Blocant — funcționalitate ruptă în producție

1. **Formularul de contact nu trimite nimic.** `access_key="[[WEB3FORMS_ACCESS_KEY]]"`
   ([contact.astro:53](../src/pages/contact.astro#L53)). Web3Forms va respinge cererea; utilizatorul
   vede mesajul de eroare din `catch` care îl trimite „pe e-mail sau WhatsApp" — dar acelea sunt și ele rupte (2, 3).
2. **`mailto:` invalid.** `emailHref: 'mailto:[[EMAIL]]'` ([consts.ts:32](../src/consts.ts#L32)) —
   link mort în footer și pe /contact.
3. **Telefon și WhatsApp fictive.** `tel:+407XXXXXXXX` și `https://wa.me/407XXXXXXXX`
   ([consts.ts:30,34](../src/consts.ts#L30-L34)) — click-to-call eșuează; `wa.me` cu număr invalid
   duce la o pagină de eroare WhatsApp.
   → **Concluzie: site-ul e live, dar nu există niciun canal funcțional de contact.**

### Serios — SEO / date structurate / încredere

4. **`LocalBusiness` + `Psychologist` publică date false.** `streetAddress = '[[ADRESĂ CABINET]]'`,
   `postalCode = '[[COD POȘTAL]]'`, `telephone = '[[TELEFON]]'`, `email = '[[EMAIL]]'`, iar `geo`
   sunt coordonate demonstrative ale centrului Brașovului. Pentru un site YMYL, structured data
   inconsistent cu Google Business Profile e activ dăunător, nu doar inutil.
5. **`og:image` este un SVG.** `defaultOgImage: '/images/og-default.svg'` ([consts.ts:21](../src/consts.ts#L21)).
   Facebook, LinkedIn, WhatsApp și X **nu randează SVG** ca og:image → previewurile la share vor fi goale.
   Necesar `.jpg`/`.png` 1200×630.
6. **Placeholderele sunt vizibile publicului.** Clasa `.placeholder` ([global.css:309](../src/styles/global.css#L309))
   le colorează ca „chip" verde. În acest moment vizitatorul vede literal `[[TELEFON]]`, `[[EMAIL]]`,
   `[[ADRESĂ CABINET]]`, `[[COD COPSI]]` și textul „Adresă exactă cabinet — de completat."
7. **`public/llms.txt` conține `[[DE COMPLETAT]]`** la telefon/e-mail/adresă (liniile 33-35) — servit
   live către crawlerele AI.
8. **Credențialele COPSI sunt incomplete.** Footerul afirmă „Membră Colegiul Psihologilor din România"
   ([Footer.astro:33](../src/components/Footer.astro#L33)) fără număr de atestat, iar /despre spune
   explicit „Numărul atestatului — de completat" ([despre.astro:88](../src/pages/despre.astro#L88)).
   Pentru E-E-A-T pe conținut de sănătate, e chiar punctul cel mai important.
9. **Harta arată orașul, nu cabinetul.** Iframe generic Brașov ([consts.ts:48](../src/consts.ts#L48)).

### Vizual incomplet

10. **Toate fotografiile lipsesc**, înlocuite cu casete text:
    - [index.astro:61](../src/pages/index.astro#L61) — `[ fotografie portret — de înlocuit ]` (hero)
    - [index.astro:76](../src/pages/index.astro#L76) — `[ fotografie — de înlocuit ]`
    - [despre.astro:36](../src/pages/despre.astro#L36) — `[ fotografie — de înlocuit ]`
    Niciun articol nu are `cover`. `public/images/` conține doar un SVG placeholder și un README.

### Arhitectură / întreținere

11. **Sursă dublă de adevăr pentru servicii.** `SERVICES` în [consts.ts:80-113](../src/consts.ts#L80-L113)
    și `SERVICES_CONTENT` în [services-content.ts](../src/lib/services-content.ts) dublează slug,
    titlu (`title` vs `h1`), descriere scurtă (`short` vs `lead`) și `serviceType`. Rutele se generează
    din al doilea, nav/footer/carduri din primul → un slug schimbat într-un singur loc produce 404-uri tăcute.
12. **`serviceIcons` duplicat** identic în [index.astro:15-20](../src/pages/index.astro#L15-L20) și
    [servicii/index.astro:15-20](../src/pages/servicii/index.astro#L15-L20), deși `SERVICES_CONTENT[].icon`
    conține deja exact aceleași valori. Trei surse pentru aceeași informație.
13. **`@astrojs/rss` instalat, dar niciun feed.** Nu există `src/pages/rss.xml.ts`. Dependență moartă
    — sau feature uitat la jumătate.
14. **`@astrojs/mdx` activ, zero fișiere `.mdx`.** Costă timp de build fără beneficiu actual (loaderul
    acceptă `.mdx`, deci e o pregătire, nu o eroare).
15. **`content.config.ts` destructurează `({ image })` fără să-l folosească** ([linia 6](../src/content.config.ts#L6)),
    iar `cover` e `z.string()` în loc de `image()` → coperțile nu trec prin `astro:assets` (fără optimizare,
    fără dimensiuni verificate). `sharp` e instalat degeaba deocamdată.
16. **Aliasurile din `tsconfig.json` (`@/*`, `@components/*`, `@layouts/*`, `@styles/*`) sunt definite,
    dar nu folosite nicăieri** — toate importurile sunt relative (`../../components/…`).
17. **Versiunea Node nu e pinnată nicăieri.** Fără `.nvmrc`, fără `engines`, iar `deploy.yml` nu setează
    `node-version` pe `withastro/action@v3`. README cere ≥18, dar nimic nu impune.
18. **Fără tooling de calitate:** zero linter, zero formatter, zero `astro check` în CI, zero teste,
    zero `devDependencies`. Workflow-ul face doar build + deploy.
19. **Tokenii de design sunt subdimensionați și amestecați cu CSS-ul de componente** (vezi secțiunea 5):
    fără tokeni de tipografie/spațiere, `'Fraunces'`/`'Inter'` scrise literal de ~14 ori,
    culori scăpate în afara `:root`, `theme-color` duplicat în layout.
20. **`public/images/README.md` ajunge în `dist/`** și e servit la
    `…/roxana-elena-badila/images/README.md`. Inofensiv, dar nedorit.
21. **Anul din footer e înghețat la build.** `new Date().getFullYear()` rulează la build time
    ([Footer.astro:4](../src/components/Footer.astro#L4)) — pe un site static fără rebuild periodic,
    va afișa 2026 și în 2027.
22. **URL-uri absolute hardcodate în `public/`.** `robots.txt` (sitemap) și `llms.txt` (10 URL-uri)
    conțin `https://laur2198.github.io/roxana-elena-badila/…`. La comutarea pe domeniu propriu trebuie
    editate manual — README documentează pașii (secțiunea „Trecere la domeniu propriu", pașii 4-5),
    dar rămâne o a treia copie a URL-ului de bază (după `astro.config.mjs` și `consts.ts`).
23. **`SITE.url` e duplicat.** `astro.config.mjs` exportă `SITE_URL = 'https://laur2198.github.io'`
    și `consts.ts:11` repetă aceeași valoare. Cele două se pot desincroniza.
24. **`README.md` e ușor depășit:** secțiunea „Structura proiectului" (liniile 29-51) nu menționează
    `design-reference.html` și descrie `global.css` ca fiind „din `index.html`" — fișier care nu mai
    există sub acest nume în rădăcină.

### Mărunte / de verificat

25. `404.astro` are `canonicalPath="/404"` **și** `noindex` — canonical pe o pagină noindex e inofensiv,
    dar inutil.
26. `Icon.astro` primește `name: string` liber; un nume inexistent produce `<svg>` gol, în tăcere,
    fără eroare de build sau de tip.
27. `Faq.astro` randează răspunsul cu `set:html` ([linia 18](../src/components/Faq.astro#L18)). Sigur
    acum (conținut propriu), dar e o cale de injecție dacă vreodată intră conținut din altă sursă.
28. Filtrul de sitemap `!page.includes('/404')` e o potrivire pe substring — ar exclude și un viitor
    articol cu slug ce conține „404". Practic irelevant.
29. `astro build` **nu a fost rulat** — fără `node_modules/`, nu pot confirma că proiectul chiar
    compilează în starea curentă. Codul citit nu prezintă erori evidente de sintaxă sau de tip.

---

## Ce m-a surprins / ce contrazice descrierea inițială

Descrierea primită a fost: *„repo Astro în dezvoltare, pentru site-ul unui cabinet de psihologie".*
Corect ca stack, dar câteva lucruri nu se potrivesc cu așteptarea:

1. **Nu e „în dezvoltare" — e deja live în producție.** Există un workflow GitHub Actions activ care
   deployează la fiecare push în `main`, și trei commituri dedicate exclusiv reparării deploy-ului.
   Site-ul e public la `https://laur2198.github.io/roxana-elena-badila/` — **cu placeholderele
   `[[TELEFON]]` / `[[EMAIL]]` / `[[ADRESĂ CABINET]]` vizibile pe ecran** și cu formularul de contact
   nefuncțional. Nu e un WIP local; e un site publicat neterminat.

2. **Maturitatea e foarte inegală.** Partea de SEO tehnic e peste medie pentru un site de cabinet:
   `@graph` JSON-LD complet cu `@id` și referințe încrucișate (`LocalBusiness` + `Psychologist`,
   `Person`, `Service`, `FAQPage`, `BreadcrumbList`, `Article`), `llms.txt` pentru GEO/AEO, canonical
   corect cu `base`, disclaimer YMYL pe articole, skip-link, `prefers-reduced-motion` respectat.
   În același timp, nu există niciun linter, niciun test, nicio versiune de Node pinnată, și adresa
   cabinetului lipsește. Efortul a mers aproape integral în SEO, aproape deloc în infrastructură.

3. **`design-reference.html` — 38 KB în rădăcina repo-ului.** Un mockup HTML complet, autonom, care
   duplică integral blocul `:root` de tokeni și încărcarea de fonturi din `global.css`. Nu e referit
   din niciun cod, nu e menționat în structura din README, și nu e în `.gitignore`. E sursa vizuală
   originală din care a fost portat CSS-ul — deci un al doilea design system, care va diverge silențios
   de `global.css` de la prima modificare de stil.

4. **`@astrojs/rss` instalat, zero feed.** Un blog cu 3 articole, dependența de RSS în `dependencies`
   și niciun endpoint. Fie a fost șters, fie nu a fost scris niciodată.

5. **Zero `devDependencies`.** Tot ce e instalat (inclusiv `sharp`, folosit doar la build) stă în
   `dependencies`. Pe un site static deployat prin Actions nu produce un bug, dar semnalează că
   distincția nu a fost avută în vedere.

6. **Coordonatele GEO sunt valori demo comentate ca atare** (`45.6580, 25.6012` = centrul Brașovului),
   dar sunt totuși **publicate în JSON-LD ca locație reală a cabinetului**. Comentariul avertizează;
   codul le trimite oricum la Google.

7. **Trecerea la domeniu propriu e deja proiectată complet** — două seturi de config comentate în
   `astro.config.mjs`, `withBase()` scris explicit să devină no-op automat, un capitol întreg de README
   cu 8 pași. E mai multă planificare pentru un domeniu care nu există încă decât pentru datele de
   contact care lipsesc.

8. **Datele articolelor sunt din mai–iunie 2026**, adică cu ~2 luni în urmă față de data auditului
   (2026-08-04). Nu e o eroare, dar înseamnă că blogul e static de la lansare — iar `updatedDate`
   e identic cu `publishDate` la toate trei.
