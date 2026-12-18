# Inventar: portul redesign-ului (Biela, Vite + React 19) în repo-ul Astro

Data: 18.12.2026 · Branch: `redesign/port` (din `develop` @ `37779ce`) · Doar inventar: niciun fișier de cod,
config sau conținut nu a fost modificat. Singurul fișier creat în repo e acesta.

**Revizia 2 (18.12.2026):** secțiunile B, C, D și E sunt refăcute pentru **v2** a redesign-ului, iar secțiunea
„Diff v1 → v2” e nouă. A și F sunt cele din prima versiune, cu completări marcate „(v2)”; planul și întrebările sunt
actualizate.

Surse: **v1** = arhiva `redisign_rox.zip` (470 de fișiere, 21,7 MB), acum în `../redesign-rox-v1/`; **v2** = arhiva
`redisign_rox_1.zip` (249 de fișiere, 7,8 MB), în `../redesign-rox/`. `../redesign-rox/` **nu exista** la începutul
sesiunii (vezi „Setup”); am dezarhivat arhivele acolo. Din ele nu s-a executat nimic (nici `npm install`, nici scripturi, nici build). Măsurătorile de bundle s-au făcut
într-un proiect separat, în scratchpad: pachetele instalate direct din npm, iar pentru chestionar o copie a surselor,
doar împachetată cu esbuild (fără execuție), secțiunea B.4.

## Rezumat

**Concluzia principală: portul e fezabil, dar trei premise din brief nu se țin.**

1. **Repo-ul Astro nu are Tailwind.** Folosește CSS simplu, cu tokenuri în `src/styles/tokens.css` (`@layer`) și
   `global.css` (593 de rânduri) + `home.css` (254). Nu e o problemă de versiune (v3 vs v4): e de adăugat un sistem nou
   de stiluri. Recomandare: Tailwind **v3.4**, exact ca în redesign, prin PostCSS, cu un layout nou paralel și
   eliminarea CSS-ului vechi la final (F.2).
2. **`wrangler.toml` și `_redirects` nu există**, nici pe `develop`, nici pe vreun branch, nici în istoric. Cloudflare
   Pages e configurat din dashboard (documentat în `docs/cloudflare-pages.md`), iar header-ele vin din `public/_headers`
   + `scripts/build-headers.mjs`. Nimic de păstrat acolo.
3. **Practic nu e nevoie de insule React.** Toate părțile interactive (meniu, cartonașe, FAQ, reveal) există deja în
   repo ca scripturi vanilla, accesibile, compatibile cu CSP-ul strict. Recomand portul componentelor TSX în `.astro`
   (clasele Tailwind se copiază 1:1) și **fără** `@astrojs/react`. O insulă React ar costa ~67 KB gzip doar pentru
   runtime, iar formularul încă ~40 KB (măsurat, B.4). Repo-ul trimite azi 0 fișiere JS și 1,3 KB de JS inline (gzip)
   pe homepage.

4. **(v2) Chestionarul `/chestionar/` e singura parte care justifică o insulă.** Am confirmat în cod că răspunsurile
   nu pleacă nicăieri (fără fetch, storage, analytics, URL) și că panoul de criză blochează rezultatul cât opțiunea
   „gânduri de a-mi face rău” e bifată. În React costă ~87 KB gzip; în Preact ~16–21 KB (B.4). Mărturiile și
   telefonul nu randează nimic cât sunt goale (E).

**Blocante pentru conținut, înainte de port:**

- **Formularul de contact simulează trimiterea.** `sendContactMessage.ts` nu trimite nimic, dar afișează „Mulțumesc!
  Mesajul a fost trimis.” Pentru un public anxios, unii poate în criză, asta e periculos. Nu se portează în forma asta.
- **Fotografiile sunt decupate** (`object-cover` în cadre 4:5 și 3:4, cu `object-position` „art-directed”). Contrazice
  „fără crop”. Cadrele trebuie să devină 2:3.
- **Conținutul nou depășește regulile din `CLAUDE.md`:** titlul „Profesor Consilier Școlar” (regula 8, credențiale
  neverificate), fișa pentru certificatul de handicap și CES, emisă de un practicant în supervizare (deschis chiar în
  notele lor, #6), și terapia copiilor „în Brașov, față în față” ca format principal. Ultimul schimbă premisa regulii 1
  („online pe primul loc”).

---

## Setup

```
$ git checkout develop && git pull && git checkout -b redesign/port
Switched to a new branch 'develop'
branch 'develop' set up to track 'origin/develop'.
…
Already up to date.
Switched to a new branch 'redesign/port'

$ git log --oneline -3
37779ce Merge branch 'fix/claritate-cta' into develop
8e67ce0 docs: raport claritate CTA, cartonașe, inventarul de gen, capturi
e7d3620 feat: „Ședințe online” iese din lista de servicii; pagină separată, legată din footer și din blocul verde

$ ls ../redesign-rox
ls: cannot access '../redesign-rox': No such file or directory
```

`../redesign-rox/` lipsea, dar arhiva era atașată conversației. Am verificat că nu conține căi absolute sau `../`, apoi
am dezarhivat-o:

```
$ unzip -Z1 redisign_rox.zip | grep -E '(^/|\.\./)'      # (nimic)
$ mkdir ../redesign-rox && cd ../redesign-rox && unzip -q redisign_rox.zip
$ cat package.json   # există
  "name": "roxana-elena-badila-site", … "build": "tsc -b && vite build", …
```

**(v2)** Pentru a doua arhivă: v1 mutat în `../redesign-rox-v1/`, v2 dezarhivat în `../redesign-rox/`, după
aceeași verificare a căilor:

```
$ unzip -Z1 redisign_rox_1.zip | grep -E '(^/|\.\./)'      # (nimic)
$ mv ../redesign-rox ../redesign-rox-v1 && mkdir ../redesign-rox && cd ../redesign-rox && unzip -q redisign_rox_1.zip
$ ls  → .gitignore .oxlintrc.json ARCHITECTURE.md CONTENT_NOTES.md Dockerfile README.md data/ design_planning.md docs/
        index.html package-lock.json package.json postcss.config.js public/ site infomatii si clarificari.docx src/
        tailwind.config.js tests/ tsconfig*.json vite.config.ts
```

Mediu: `node v22.23.5`, `npm 10.9.9`. `engines` cere Node ≥ 24 (`npm ci` dă `EBADENGINE`, dar build-ul trece).

---

## A. Repo-ul Astro actual

### A.1 Versiuni și integrări

```
$ npm ls astro @astrojs/mdx @astrojs/sitemap sharp vite
+-- @astrojs/mdx@4.3.14
+-- @astrojs/sitemap@3.7.3
+-- astro@5.18.2
| +-- vite@6.4.3
`-- sharp@0.34.5
```

| Întrebare | Răspuns |
| --- | --- |
| `@astrojs/react`? | **Nu.** Integrări: `mdx()`, `sitemap()` (filtru: fără `/404` și `/dev/`). |
| Tailwind? | **Nu există.** Nici `tailwindcss`, nici `postcss.config.*`. Stiluri: `fonts.css` → `tokens.css` (`@layer tokens, base, components, utilities`) → `global.css` (**fără layer**, deci câștigă peste orice layer) + `home.css` (doar homepage) + `signature.css`. |
| devDependencies | `@fontsource-variable/fraunces 5.3.2`, `@fontsource-variable/inter 5.3.2`, `@fontsource/mrs-saint-delafield 5.3.1` (sursă pentru `scripts/build-fonts.py`; fonturile rezultate sunt commitate). |
| `astro.config.mjs` | `output: 'static'`, `trailingSlash: 'always'`, `build.format: 'directory'`, `site`/`base` din `resolveSiteUrl(process.env, siteConfig.urls)`, imagini cu `sharp`. |

Astro e la **5.18.2**; ultima versiune publicată e **7.5.2**. Upgrade-ul nu intră în port (F.1).

### A.2 Rute (`src/pages/` → URL final)

| Fișier | URL | Notă |
| --- | --- | --- |
| `index.astro` | `/` | FAQPage (primele 4 întrebări) |
| `despre.astro` | `/despre/` | |
| `servicii/index.astro` | `/servicii/` | 3 carduri (`SERVICES` din `consts.ts`) |
| `servicii/[slug].astro` | `/servicii/psihoterapie-individuala/`, `/servicii/evaluare-psihologica/`, `/servicii/consiliere-psihologica/`, `/servicii/sedinte-online/` | din `lib/services-content.ts` |
| `blog/index.astro` | `/blog/` | |
| `blog/[slug].astro` | `/blog/atac-de-panica-ce-sa-faci/`, `/blog/ce-este-terapia-cognitiv-comportamentala/`, `/blog/diferenta-psiholog-psihoterapeut-psihiatru/` | colecția `blog` (Markdown) |
| `contact.astro` | `/contact/` (+ `#cum-decurge`, `#intrebari`) | texte dependente de `isLive` |
| `confidentialitate.astro` | `/confidentialitate/` | singura pagină cu „Cabinet…” și sediul |
| `404.astro` | `/404.html` | `noindex`, fără canonical; Cloudflare îl servește pentru orice URL necunoscut |
| `dev/[pagina].astro` | `/dev/tokens/` | doar în afara producției; `noindex` permanent; CSP detașat |
| `robots.txt.ts` | `/robots.txt` | generat (vezi A.7) |
| `llms.txt.ts` | `/llms.txt` | listează serviciile din `SERVICES` |
| `images/roxana-badila.jpg.ts` | `/images/roxana-badila.jpg` | `Person.image`: 800 px, 2:3, fără EXIF |
| (integrare sitemap) | `/sitemap-index.xml`, `/sitemap-0.xml` | 13 URL-uri (fără 404, fără `/dev/`) |

### A.3 Layout-uri și componente

| Fișier | Rol |
| --- | --- |
| `layouts/Base.astro` | Shell-ul paginii: fonturi + preload, SEO, JSON-LD global (`WebSite` + `Person`), markerii `PROVISIONAL`, skip link, Header, Footer, scriptul de reveal. |
| `components/SEO.astro` | `<title>`, description, canonical, `robots noindex` cât `!isLive`, OG, Twitter. |
| `components/JsonLd.astro` | Emite `<script type="application/ld+json">`. |
| `components/Provizoriu.astro` | Comentariu invizibil `<!-- [[PROVIZORIU: id]] -->` (blochează producția). |
| `components/Header.astro` | Nav sticky, dropdown Servicii, meniu mobil de tip disclosure (inert, Escape, focusout, tap în afara meniului). |
| `components/Footer.astro` | 4 coloane, mesajul 112, membru COPSI, link la confidențialitate. |
| `components/ContactCta.astro` | Blocul „Hai să facem primul pas împreună” cu CTA unic. |
| `components/Faq.astro` | `<details>`/`<summary>` nativ. |
| `components/Breadcrumbs.astro` | Breadcrumb vizual (`BreadcrumbList` vine din `lib/schema.ts`). |
| `components/Icon.astro` | Set de iconițe SVG inline (outline 24×24). |
| `components/home/Coperta.astro` | Coperta homepage-ului (H1, LCP: portretul `IMG_9806`, eager + `fetchpriority=high`). |
| `components/home/Scrisoare.astro` | „Dragă tu…” + semnătura. |
| `components/home/Semnatura.astro` | Semnătura (font provizoriu; pregătită pentru SVG). |
| `components/home/CutiaEmotii.astro` | „Trage un cartonaș.”: 5 cartonașe, progressive enhancement, script vanilla. |
| `components/home/CumLucram.astro` | Banda închisă cu cele 4 fapte. |
| `components/home/Interviu.astro` | Citatul + portretul în picioare. |
| `components/home/IntrebariFrecvente.astro` | FAQ_HOME (4). |
| `components/home/DinArticole.astro` | Ultimele 3 articole. |
| `lib/schema.ts` | Generatoarele JSON-LD. |
| `lib/url.ts` | `withBase()` (bară finală) și `absoluteUrl()`. |
| `lib/services-content.ts` | Conținutul paginilor de serviciu (dublează `SERVICES` din `consts.ts`: datoria tehnică 7). |
| `lib/proces.ts` | `STEPS`, `FAQ_GENERAL`, `FAQ_HOME`. |
| `lib/reading-time.ts` | Timp de citire, formatare dată. |
| `consts.ts` | `NAV_LINKS`, `SERVICES`, `ONLINE_PAGE`, `URGENTA`. |
| `content.config.ts` | Colecțiile `blog` (Markdown) și `emotii` (`src/content/emotii.json`). |

### A.4 `src/site.config.ts`: toate câmpurile

`⚠` = placeholder (`[[…]]`) · `≈` = provizoriu (în `PROVISIONAL`: faptul e verificat, formularea nu e confirmată) ·
`∅` = necompletat (`null`).

| Câmp | Valoare | |
| --- | --- | --- |
| `identity.name` / `shortName` | Roxana Elena Bădilă | |
| `identity.subtitle` | Psihoterapie CBT online | |
| `identity.reach` | Online, de oriunde ai fi — inclusiv din afara țării. Față în față în Brașov, la cerere. | |
| `identity.credentialShort` | Psiholog clinician și psihoterapeut CBT, în supervizare | ≈ |
| `identity.credentialLine` | Psiholog clinician practicant în supervizare · Psihoterapeut cognitiv-comportamental practicant în supervizare | ≈ |
| `identity.cardName` | Roxana Bădilă | |
| `identity.defaultTitle` | Roxana Elena Bădilă · Psihoterapie CBT online | |
| `identity.defaultDescription` | Psihoterapie individuală online pentru adulți, de oriunde, în terapie cognitiv-comportamentală (CBT). Față în față în Brașov, la cerere. | se schimbă dacă intră copiii |
| `identity.lang` / `locale` | `ro` / `ro_RO` | |
| `identity.city` / `country` | Brașov / România | |
| `identity.themeColor` | `#FAF7F2` (= `--bg`) | |
| `contact.phone` / `phoneE164` / `email` / `whatsapp` | `[[TELEFON]]` / `[[TELEFON_E164]]` / `[[EMAIL]]` / `[[WHATSAPP]]` | ⚠ ×4 |
| `professional.copsiCode` | `[[COD COPSI]]` | ⚠ |
| `professional.attestationNumber` | 34335 (verificat 09.12.2026) | |
| `professional.copsiMembership` | Colegiul Psihologilor din România (COPSI) | |
| `professional.copsiUrl` / `registryUrl` | `https://www.copsi.ro/` / `https://www.copsi.ro/registre` | |
| `professional.lawUrl` / `deontologyCodeUrl` | `…/DetaliiDocument/155198` / `…/DetaliiDocument/267043` | |
| `professional.university` | Universitatea Babeș-Bolyai, Cluj-Napoca | |
| `professional.supervisor` | `[[SUPERVIZOR]]` | ⚠ |
| `legal.entityName` | Cabinet individual de psihologie Bădilă Roxana-Elena | ≈ (`<Provizoriu>` pe pagină) |
| `legal.rupNumber` | 1BV18269 | |
| `legal.fiscalCode` | `[[CIF]]` | ⚠, **cunoscut: 54705159** |
| `legal.registeredAddress` | `[[sediu]]` | ⚠ |
| `commercial.sessionPriceRON` / `EUR` / `GBP` | `null` / `null` / `null` | ∅ ×3 |
| `commercial.sessionDurationMin` | 50 | |
| `commercial.cancellationNoticeHours` | 24 | |
| `booking.calendarUrl` | `[[URL CALENDAR]]` | ⚠ |
| `booking.baseTimezone` | Europe/Bucharest | |
| `urls.origin` / `basePath` | `https://laur2198.github.io` / `/roxana-elena-badila` | implicite; `SITE_URL` le suprascrie |
| `urls.ogImage` / `personImage` | `/images/og-default.png` / `/images/roxana-badila.jpg` | |
| `urls.social.linkedin` | `https://www.linkedin.com/in/roxana-elena-badila-542b5632b/` | |
| `isLive` | `false` | |
| `CTA_LABEL` | Programează o primă discuție | |
| `PROVISIONAL` | 2 intrări (titulaturile) | |

Comentariul de la `commercial` spune „se afișează pe /preturi”. Pagina nu există. Redesign-ul o numește `/tarife/`
(întrebarea 6).

### A.5 Gărzile de build

`npm run build` = `astro build && build-headers && check-site-url && check-outline && check-og && check-font-coverage && check-placeholders`.
Orice exit ≠ 0 oprește build-ul, deci și deploy-ul (Cloudflare și GitHub Actions rulează `npm run build`).

| Script | Ce verifică | Când pică |
| --- | --- | --- |
| `build-headers.mjs` | Construiește CSP-ul cu hash-uri sha256 pentru fiecare `<script>`/`<style>` inline, adaugă `X-Robots-Tag: noindex` cât `!isLive`, prefixează basePath. | Atribut `style=`, handler `on…=`, URL `javascript:` în orice pagină din afara `/dev/`; linie > 2000 de caractere; > 100 de reguli; regula `/*` lipsă. **Mereu.** |
| `check-site-url.mjs` | Toate URL-urile absolute ale site-ului sunt sub adresa build-ului; toate link-urile interne au bară finală; fiecare pagină (în afară de 404) are canonical. | Mereu. Producția Cloudflare fără `SITE_URL` pică încă din `astro.config`. |
| `check-outline.mjs` | Exact un `<h1>`, primul titlu e `h1`, fără salturi în jos (h2 → h4). | Mereu. |
| `check-og.mjs` | OG: PNG 1200×630, ≤ 200 KB, hash = `og-default.json`, text = config. Person.image: JPEG 800 px, 2:3, ≤ 120 KB, fără EXIF/XMP. | Mereu. |
| `check-font-coverage.mjs` | Caractere fără glifă în fonturile servite. | **Niciodată** (doar avertisment). |
| `check-placeholders.mjs` | `ALWAYS`: „cabinet” (cu excepția `entityName` exact pe `/confidentialitate/`), „doar/exclusiv/100% online”, negarea ședințelor față în față, `GeoCoordinates`/`PostalAddress`/`LocalBusiness`/`Psychologist`/`hasMap`/`<iframe`/Google Maps, contacte fictive, `web3forms`, sedile ş ţ. `PLACEHOLDER`: `[[…]]`, casete „[ … ]”, „de înlocuit”, „de completat”, TODO/FIXME/XXX, lorem, „text provizoriu”. `WHEN_LIVE`: textele „Programările se deschid în curând”. | `ALWAYS`: pe orice branch. `PLACEHOLDER`: doar în producție (`CF_PAGES_BRANCH=main`, workflow-ul de deploy sau `PRODUCTION_BUILD=1`), altfel avertisment. `WHEN_LIVE`: la `isLive = true`. Escape hatch: `ALLOW_PLACEHOLDERS=1`. |

**Demonstrația că pică**, pe o copie în `/tmp/guard-test` (`dist/`, `scripts/` și `site.config.ts` copiate; repo-ul nu
a fost atins):

```
$ T=/tmp/guard-test; mkdir -p $T/src && cp -r dist scripts $T/ && cp src/site.config.ts $T/src/ \
  && ln -s $PWD/node_modules $T/node_modules && cp package.json $T/ && cd $T

### 1) copie curată, neproducție
$ node scripts/check-placeholders.mjs >/dev/null 2>&1; echo "exit=$?"
exit=0

### 2) sedilă (ş) + „cabinet” introduse în dist/despre/index.html
$ sed -i 's#<h1>Bună, sunt Roxana.</h1>#<h1>Bună, sunt Roxana. Te aştept la cabinet.</h1>#' dist/despre/index.html
$ node scripts/check-placeholders.mjs; echo "exit=$?"
check-placeholders: 2 problem(e) găsite în dist/
  dist/despre/index.html:6
    găsit : cabinet
    motiv : afirmă un cabinet fizic (nu există); denumirea juridică e permisă doar pe /confidentialitate/
    context: …e</span> <h1>Bună, sunt Roxana. Te aştept la cabinet.</h1> <!-- [[PROVIZORIU: despre.paragraf-1 (…
  dist/despre/index.html:6
    găsit : ş
    motiv : diacritic cu sedilă (ş/ţ) în loc de virgulă dedesubt (ș/ț)
Build oprit. Corectează sursa, nu dist/.
Ca să treci peste intenționat: ALLOW_PLACEHOLDERS=1
exit=1

### 3) copie curată + PRODUCTION_BUILD=1 (placeholderele existente)
$ PRODUCTION_BUILD=1 node scripts/check-placeholders.mjs; echo "exit=$?"
check-placeholders: 20 fișiere scanate în dist/ · mod: nelansat (doar verificări de regresie) · build: PRODUCȚIE — PRODUCTION_BUILD=1
check-placeholders: 76 problem(e) găsite în dist/
…
exit=1

### 4) telefon fictiv introdus în footer, neproducție
  dist/contact/index.html:7
    găsit : 407XXXXXXXX
    motiv : număr de telefon fictiv
Build oprit. Corectează sursa, nu dist/.
exit=1

### 5) build-headers: atribut style= (exact ce emite React pentru style={{…}})
$ sed -i 's#<h1>Bună, sunt Roxana.</h1>#<h1 style="opacity:0">Bună, sunt Roxana.</h1>#' dist/despre/index.html
$ node scripts/build-headers.mjs; echo "exit=$?"
✗ build-headers: 1 problemă(e) incompatibile cu CSP-ul strict:
  despre/index.html: atribut style= (blocat de CSP) → <h1 style="opacity:0">
exit=1

### 6) check-outline: două h1
✗ check-outline: 1 problemă(e) de ierarhie a titlurilor:
  despre/index.html: 2 titluri <h1> (trebuie exact unul)
exit=1
```

### A.6 `public/_headers`, `_redirects`, `wrangler.toml`

```
$ ls wrangler.toml public/_redirects
ls: cannot access 'wrangler.toml': No such file or directory
ls: cannot access 'public/_redirects': No such file or directory
$ for b in $(git branch -r | grep -v HEAD); do git ls-tree -r --name-only $b | grep -E 'wrangler|_redirects'; done
(nimic)
$ git log --all --oneline -- wrangler.toml public/_redirects
(nimic)
```

`public/_headers`, integral:

```
# Header-e HTTP pentru Cloudflare Pages. GitHub Pages nu le aplică (servește
# fișierul ca static, inofensiv).
#
# Partea statică stă aici. La build, scripts/build-headers.mjs completează
# dist/_headers cu:
#   - Content-Security-Policy, cu hash-uri sha256 calculate din HTML-ul generat
#     (scripturile inline se schimbă la fiecare modificare; nu le scrie de mână);
#   - X-Robots-Tag: noindex pe tot site-ul cât timp isLive === false;
#   - CSP detașat pe /dev/* (paginile de dezvoltare există doar pe preview);
#   - prefixul basePath pe regulile de cale, dacă SITE_URL are o cale.
# Setările proiectului: docs/cloudflare-pages.md.

/*
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Frame-Options: DENY

# Fișiere cu hash în nume: conținutul nu se schimbă niciodată la același URL.
/_astro/*
  Cache-Control: public, max-age=31536000, immutable

# Domeniul pages.dev de producție dublează psihologroxanabadila.ro: nu se indexează.
https://:project.pages.dev/*
  X-Robots-Tag: noindex

# Preview-uri (hash și alias de branch). Cloudflare adaugă oricum noindex aici;
# regula rămâne explicită.
https://:version.:project.pages.dev/*
  X-Robots-Tag: noindex
```

CSP-ul generat (relevant pentru port): `default-src 'none'; script-src 'self' <hash-uri>; style-src 'self' <hash-uri>;
img-src 'self'; font-src 'self' data:; connect-src 'none'; form-action 'self'; base-uri 'none'; object-src 'none';
frame-ancestors 'none'; upgrade-insecure-requests`.

### A.7 Mecanismul de noindex

Depinde de **`isLive`** din `src/site.config.ts`, **nu de branch și nu de o variabilă de mediu**. Trei bariere:

1. `SEO.astro`: `<meta name="robots" content="noindex, nofollow">` pe toate paginile cât `!isLive` (sau `noindex` explicit: 404, `/dev/`).
2. `build-headers.mjs`: `X-Robots-Tag: noindex` pe `/*` cât `!isLive`.
3. `_headers` static: `X-Robots-Tag: noindex` pe `*.pages.dev` (producție și preview), indiferent de `isLive`.

`robots.txt` permite intenționat crawling-ul (`Allow: /`), ca meta-ul noindex să poată fi citit. Branch-ul contează
doar pentru garda de placeholdere (`CF_PAGES_BRANCH=main` = producție) și pentru `/dev/` (nu se generează în producție).

### A.8 SEO tehnic

- **Canonical**: `absoluteUrl(canonicalPath)` → `import.meta.env.SITE` (respectă `SITE_URL`), cu bară finală. Lipsește doar pe 404 (verificat de `check-site-url`).
- **JSON-LD** (un singur `@graph` pe pagină, `lib/schema.ts`):
  - global: `WebSite` (`@id #website`, `url`, `name`, `inLanguage ro-RO`, `publisher → #roxana`) + `Person` (`@id #roxana`, `name`, `jobTitle = credentialShort`, `url /despre/`, `image /images/roxana-badila.jpg`, `alumniOf CollegeOrUniversity`, `knowsAbout` [CBT, Psihologie clinică, Anxietate, Depresie], `memberOf Organization COPSI`, `hasOccupation`, `sameAs` [LinkedIn]);
  - servicii: `Service` (`name`, `description`, `serviceType`, `url`, `provider → #roxana`, `areaServed` [City Brașov ⊂ Country România, „Worldwide”], `availableChannel ServiceChannel „Ședințe online”`, `audience PeopleAudience suggestedMinAge 18`) + `FAQPage` + `BreadcrumbList`;
  - articole: `Article` (`headline`, `description`, `image`, `datePublished`, `dateModified`, `author`/`publisher → #roxana`, `mainEntityOfPage`) + `BreadcrumbList` + `FAQPage` (din frontmatter);
  - homepage: `FAQPage` (FAQ_HOME); despre, contact, confidențialitate, blog: `BreadcrumbList`.
  - Interzise și verificate în gardă: `address`, `geo`, `LocalBusiness`, `Psychologist`, `openingHoursSpecification`, `hasMap`.
- **OG/Twitter**: `og:title/description/type/url/image/locale/site_name`, `article:published_time/modified_time` pe articole, `twitter:card summary_large_image` + title/description/image. Imagine unică: `og-default.png` (generată de `npm run og`).
- **Sitemap**: `@astrojs/sitemap`, 13 URL-uri, fără 404 și `/dev/`. `robots.txt` îl referă.

### A.9 Fonturi

Self-hosted din `src/assets/fonts/`, generate de `scripts/build-fonts.py` din `@fontsource-variable/*`, cu
`unicode-range` (latin + un latin-ext redus la Ă ă Ș ș Ț ț + Ş ş Ţ ţ). Preload pe `inter-latin-normal` și
`fraunces-latin-normal`.

| Familie | Fișiere | Axe / instanță | Mărime |
| --- | --- | --- | --- |
| Fraunces (titluri) | `fraunces-latin(-ext)-normal.woff2` | variabil „standard” = **opsz + wght** (fără SOFT, fără WONK) | 67,4 + 7,0 KB |
| Fraunces italic | `fraunces-latin(-ext)-italic-500.woff2` | instanță **wght 500**, opsz păstrat | 42,3 + 3,7 KB |
| Inter (text) | `inter-latin(-ext)-normal.woff2` | wght | 48,4 + 3,4 KB |
| Semnătură (provizorie) | `signature-latin.woff2` | Mrs Saint Delafield, doar pe homepage | 18,8 KB |

### A.10 CI/CD

- `.github/workflows/deploy.yml`: „Deploy to GitHub Pages”, la push pe `main` și `workflow_dispatch`, joburi limitate la `refs/heads/main`, `withastro/action@v3` cu Node 24 (rulează `npm run build`, deci și gărzile).
- Cloudflare Pages: **nicio setare în repo** (fără `wrangler.toml`). Setările sunt documentate în `docs/cloudflare-pages.md`: preset Astro, `npm run build`, `dist`, build system v3, branch de producție `main`, `NODE_VERSION=24`, `SITE_URL=https://psihologroxanabadila.ro` doar pe Production. Preview branches incluse: `develop, feat/*, fix/*, chore/*, perf/*, design/*, docs/*`; exclus: `claude/*`. **`redesign/*` nu e în listă**, deci `redesign/port` nu primește preview (întrebarea 11).

### A.11 Baseline: `npm run build`

```
$ (time npm run build) > build-baseline.txt 2>&1; echo "exit $?"
exit 0
…
10:19:56 [build] 15 page(s) built in 35.95s
✓ build-headers: CSP cu 4 hash(uri) de script, 0 de stil, din 15 pagini · 5 reguli · linia CSP 464 caractere · X-Robots-Tag: noindex global (isLive=false) · CSP detașat pe /dev/* · site https://laur2198.github.io/roxana-elena-badila/ (src/site.config.ts (implicit))
✓ check-site-url: 227 URL-uri absolute, toate sub https://laur2198.github.io/roxana-elena-badila/ (src/site.config.ts (implicit)) · toate link-urile interne cu bară finală
✓ check-outline: 15 pagini, 167 titluri, fără salturi, câte un <h1>
✓ check-og: OG 1200×630 55.0 KB (text = config) · foto 800×1200 50.5 KB, fără EXIF
check-font-coverage: 14 pagini HTML · Inter normal 235 · Fraunces normal 229 · Fraunces italic 229 codepoint-uri servite
check-font-coverage: toate caracterele au glifă în fonturile web.
check-placeholders: 20 fișiere scanate în dist/ · mod: nelansat (doar verificări de regresie) · build: neproducție — local / preview
⚠ check-placeholders: 76 placeholder(e) în dist/ — AVERTISMENT (build neproducție). În producție, build-ul pică.
check-placeholders: fără erori blocante (doar avertismentele de mai sus).

real	0m37.390s
user	1m37.817s
sys	0m1.671s
```

| Metrică | Valoare |
| --- | --- |
| Timp total | **37,4 s** (din care ~33,7 s generarea imaginilor: 66 de variante AVIF/WebP/JPEG) |
| Pagini HTML | **15** (13 publice + 404 + `/dev/tokens/`) |
| `dist/` | **4,8 MB** (din care `_astro/` 4,3 MB: 22 AVIF + 22 WebP + 22 JPG + 3 JPG originale + 5 woff2 + 2 CSS) |
| JS trimis clientului | **0 fișiere `.js`**. Inline: homepage 3 209 B brut / **1 316 B gzip** (meniu + reveal + cartonașe); `/despre/` 1 906 B / **858 B gzip** |
| CSS | `_slug_.css` 39 043 B / 14 269 B gzip (comun) + `index.css` 9 107 B / 2 549 B gzip (homepage) |
| HTML | homepage 31,5 KB; `/despre/` 16,9 KB |

Observație: originalele `IMG_98xx.JPG` (1,07 MB în total) ajung în `dist/_astro/`, deși paginile folosesc variantele.
Nu sunt referite din HTML; costă doar spațiu la deploy.

---

## Diff v1 → v2 (redesign)

v2 = arhiva `redisign_rox_1.zip` (249 de fișiere, 7,8 MB), din 18.12.2026. v1 a rămas în `../redesign-rox-v1/`, pentru
comparație. Nimic nu s-a rulat din niciuna dintre ele.

```
$ diff -rq ../redesign-rox-v1 ../redesign-rox -x tests
Files …/.gitignore differ
Files …/CONTENT_NOTES.md differ
Only in redesign-rox: Dockerfile
Only in redesign-rox: data
Files …/design_planning.md differ
Files …/public/apple-touch-icon.png differ
Files …/public/favicon.ico differ
Files …/public/favicon.svg differ
Files …/src/App.tsx differ
Files …/src/components/Footer.tsx differ
Files …/src/components/Header.tsx differ
Only in redesign-rox/src/components: Logo.tsx
Only in redesign-rox/src/components: PhoneLink.tsx
Files …/src/content/cbt.ts differ
Files …/src/content/contact.ts differ
Files …/src/content/home.ts differ
Only in redesign-rox/src/content: quiz.ts
Only in redesign-rox/src/content: reviews.ts
Files …/src/content/site.ts differ
Files …/src/index.css differ
Files …/src/pages/Contact.tsx differ
Files …/src/pages/Home.tsx differ
Only in redesign-rox/src/pages: Quiz.tsx
Files …/src/pages/Services.tsx differ
Files …/src/sections/CbtEvidence.tsx differ
Only in redesign-rox/src/sections: Reviews.tsx
Files …/src/sections/home/Hero.tsx differ
Files …/src/sections/home/Letter.tsx differ
Only in redesign-rox/src/sections/home: QuizTeaser.tsx
Only in redesign-rox/src/sections: quiz
```

Neschimbate: `package.json`, `package-lock.json` (deci nicio dependență nouă), `tailwind.config.js`, `index.html`
(scriptul Biela e tot acolo), `public/images/*`, toate celelalte fișiere de conținut și componente.

| Schimbare | Fișiere | Ce înseamnă pentru port |
| --- | --- | --- |
| **Ruta nouă `/chestionar/`**: chestionar în 5 pași, cu rezultat și panou de criză | `App.tsx`, `pages/Quiz.tsx`, `sections/quiz/*` (5 fișiere), `content/quiz.ts` (288 de rânduri, draft) | Singura parte cu adevărat interactivă din tot site-ul: aici are sens o insulă (B.2, B.4). |
| **Teaser pe homepage**, după „Pentru cine lucrez” | `sections/home/QuizTeaser.tsx`, `pages/Home.tsx` | Static. |
| **Linkuri spre chestionar** de pe /servicii/ și din secțiunea CBT | `pages/Services.tsx`, `sections/CbtEvidence.tsx`, `content/quiz.ts` (`quizLinks`) | Static. |
| **„Ce spun clienții” (mărturii)**: secțiune care nu randează nimic cât `REVIEWS` e gol | `content/reviews.ts`, `sections/Reviews.tsx`, pe homepage și pe /servicii/ | Static, generat condiționat la build. |
| **Telefon și WhatsApp**: constantele `PHONE`, `PHONE_E164`, `WHATSAPP` și `PhoneLink`/`WhatsAppLink` (header, meniul mobil, footer, /contact/, panoul de criză) | `content/site.ts`, `components/PhoneLink.tsx`, `Header.tsx`, `Footer.tsx`, `pages/Contact.tsx`, `content/contact.ts` | Dublează `contact.phone/phoneE164/whatsapp` din `site.config.ts`: la port se citesc de acolo (E). |
| **Logo nou**: monogramă SVG (R italic Fraunces ca path, în arc roz pal, contur salvie, punct fucsia) + nume + rol | `components/Logo.tsx`, `Header.tsx`, `Footer.tsx` | Static, fără dependență de font. Înlocuiește `.brand` din `Header.astro`. |
| **Favicon-uri noi**, cu aceeași monogramă (SVG 2 005 B; ICO cu 3 imagini 16/32/…; apple-touch 180×180) | `public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | Repo-ul generează ICO și PNG din SVG (`scripts/build-favicon-svg.py`, `npm run icons`). Se adoptă SVG-ul nou și se regenerează. Nu se copiază binarele. |
| **Hero**: titulaturile devin două carduri (rol + „practicant în supervizare”) | `sections/home/Hero.tsx`, `content/home.ts` | Textul vine din `identity.credentialLine` (config, `PROVISIONAL`), nu din a doua copie hardcodată din `home.ts`. |
| **Scrisoarea**: portretul așezat (`seatedStool`) în arc, lângă scrisoare; ștampila poștală devine o bandă washi roz | `sections/home/Letter.tsx`, `content/home.ts` | ⚠ crop mai agresiv (`aspect-[3/4]` + `scale-[1.2]`); ⚠ al treilea `style=` (clip-path, gradient); ⚠ aceeași fotografie apare de două ori pe homepage (scrisoare + cartonașe). |
| **Secțiunea CBT scurtată** la cererea Roxanei („text prea aglomerat”): doar numele în coloane, explicațiile în `<details>` „Vezi detalii”; părinții devin a treia coloană; nota de subsol scurtată | `content/cbt.ts`, `sections/CbtEvidence.tsx` | Static (`<details>` nativ). Textul e mai nou decât v1 și decât Astro (C). |
| **Animație pe pașii chestionarului** (`.quiz-step`, 450 ms, dezactivată cu `prefers-reduced-motion`) | `src/index.css` | Se portează în CSS-ul insulei. |
| **Reziduuri Biela noi**: `Dockerfile` (Node 22 + nginx cu fallback SPA), folderul gol `data/`, reguli noi în `.gitignore` (`/.deepsec/`, `/data/workspace/*`); `tests/ui` regenerat (117 fișiere, 7,9 MB, tot cu `.biela-managed.json` și host-ul hubdesk) | rădăcină, `tests/` | Nimic de portat (D). |
| **Documentația**: secțiunile „Chestionar” și „Ce spun clienții” în `CONTENT_NOTES.md` (reguli de consimțământ, anonimizare, fără promisiuni), punctele deschise #10 și #11; componentele noi în `design_planning.md` | `CONTENT_NOTES.md`, `design_planning.md` | Material pentru E și pentru întrebările deschise. |

Ce **nu** s-a schimbat de la v1 și rămâne blocant: formularul de contact cu succes fals
(`sendContactMessage.ts`), mesajul de eroare cu „WhatsApp” (care apare acum condiționat în header, dar textul de
eroare rămâne fix), fotografiile decupate, scriptul Pexels din `index.html`, Google Fonts, `SHOW_PRICING = true` cu
prețuri `null`.

---

## B. Redesign-ul (`../redesign-rox/`, v2)

Stack (neschimbat față de v1): Vite 8.4.4, React 19.3.1, react-router-dom 7.18.8, Tailwind 3.4.19 (PostCSS clasic),
TypeScript 7.0.2, react-hook-form 7.93.0, zod 4.6.7, @hookform/resolvers 7.0.22, lucide-react 1.94.0 (din
`package-lock.json`).

### B.1 Rute → componentă → conținut

| Rută (`App.tsx`) | Pagină | Conținut |
| --- | --- | --- |
| `/` | `pages/Home.tsx` + `sections/home/*` + `sections/Reviews.tsx` | `home.ts`, `audience.ts`, `quiz.ts` (`quizTeaser`), `cards.ts`, `faq.ts` (`homeFaq`), `reviews.ts`, `blog.ts`, `site.ts` |
| `/despre/` | `pages/About.tsx` | `about.ts` |
| `/servicii/` (+ `#eficienta-cbt`) | `pages/Services.tsx` + `sections/Reviews.tsx` | `services.ts`, `cbt.ts`, `quiz.ts` (`quizLinks`), `reviews.ts` |
| `/servicii/:slug/` (7) | `pages/ServiceDetail.tsx` | `services.ts`, `services-familie.ts`, `services-evaluare.ts`, `service-shared.ts`, `faq.ts` |
| **`/chestionar/` (nouă în v2)** | `pages/Quiz.tsx` + `sections/quiz/*` | `quiz.ts` (draft); refolosește `cbt.ts`, `services.ts`, `cards.ts`, `site.ts` (`phone`) |
| `/blog/` | `pages/Blog.tsx` | `blog.ts` |
| `/blog/:slug/` (3) | `pages/Article.tsx` + `sections/ArticleBody.tsx` | `articles/*.ts` |
| `/tarife/` (nouă în v1) | `pages/Pricing.tsx` | `pricing.ts` |
| `/contact/` | `pages/Contact.tsx` + `sections/ContactForm.tsx` | `contact.ts`, `faq.ts` (`contactFaqGroups`), `site.ts` (`phone`) |
| `/confidentialitate/` | `pages/Privacy.tsx` | `privacy.ts` |
| `*` | `pages/NotFound.tsx` | `notFound.ts` |

Paginile noi de serviciu (din v1): `psihoterapie-copii-adolescenti`, `consiliere-parinti`, `dezvoltare-personala`.
Niciun URL existent nu s-a schimbat, deci nu e nevoie de redirect-uri. `/chestionar/` nu apare în nav-ul principal și
nici în footer. E legat din teaserul de pe homepage, de sub cardurile de pe /servicii/ și din secțiunea CBT.

**Sitemap-ul propus după port** (`@astrojs/sitemap`, același filtru: fără `/404` și `/dev/`). 18 URL-uri, plus
`/tarife/` doar dacă flag-ul de prețuri e activ:

```
/
/despre/
/servicii/
/servicii/psihoterapie-individuala/
/servicii/psihoterapie-copii-adolescenti/        (nou)
/servicii/consiliere-parinti/                    (nou)
/servicii/dezvoltare-personala/                  (nou)
/servicii/evaluare-psihologica/
/servicii/consiliere-psihologica/
/servicii/sedinte-online/
/chestionar/                                     (nou, v2)
/blog/
/blog/atac-de-panica-ce-sa-faci/
/blog/ce-este-terapia-cognitiv-comportamentala/
/blog/diferenta-psiholog-psihoterapeut-psihiatru/
/contact/
/confidentialitate/
/tarife/                                         (nou; generat doar cu flag-ul activ, întrebarea 6)
```

Azi sunt 13. `/chestionar/` intră și în `llms.txt` (cu mențiunea că nu pune diagnostic) și primește doar
`BreadcrumbList` în JSON-LD. Fără `Quiz` din schema.org: tipul e gândit pentru materiale educaționale, nu pentru un
instrument de orientare.

### B.2 Clasificarea componentelor

Comanda (rezultat pe scurt mai jos):

```
$ for f in $(find components sections pages -name '*.tsx' -o -name '*.ts' | sort); do … grep -oE "use(State|Effect|Ref|…)|IntersectionObserver|on(Click|…)=|\b(Link|NavLink|Outlet|Suspense)\b|document\.|window\.|style=\{|react-router-dom|zodResolver|lucide-react" $f …; done
components/Header.tsx   …  Link NavLink document. onClick= useEffect useLocation useRef useState window. (+ Logo, PhoneLink în v2)
sections/home/CardDeck.tsx  140  document.×1 onClick=×1 onKeyDown=×1 style={×2 useRef×2 useState×3 window.×1
sections/ContactForm.tsx    144  lucide-react×1 onClick=×1 onSubmit=×1 useForm×2 useState×2 zodResolver×2
sections/quiz/QuizCard.tsx  247  useState×5 useEffect×1 useRef×2 onSubmit=×1 onClick=×1 (v2)
$ grep -rn "style={" src
components/Photo.tsx:23 · components/CtaBlock.tsx:51 · components/Reveal.tsx:16 · sections/Reviews.tsx:34 (v2)
sections/home/Letter.tsx:12 (v2), :46, :52 · sections/home/CardDeck.tsx:91, :100
```

Legendă: **S** = STATIC · **I** = INSULĂ · **A** = NECESITĂ ADAPTARE. `⚑style` = atribut `style=` în SSR, pe care
`build-headers` îl respinge. `Rv` = folosește `<Reveal>`, care se înlocuiește cu scriptul comun (F.4). (v2) = nou
sau schimbat în v2.

| Fișier | Clasă | Ce trebuie făcut |
| --- | --- | --- |
| `components/Layout.tsx` | A | `Outlet`, `Suspense`: devine layout-ul Astro (skip link, Header, `<main>`, Footer). |
| `components/ScrollToTop.tsx` | A | Specific SPA: **se elimină**. |
| `components/usePageMeta.ts` | A | `document.title`: **se elimină**; titlu și description prin props pe layout. |
| `components/Header.tsx` (v2) | I + A | `NavLink`, `useLocation`, `useState` ×5, scroll listener, foaie mobilă modală. v2: `Logo` și `PhoneLink` (număr la ≥ 1280 px, buton-iconiță sub, plus în meniul mobil). Port: vanilla (insulele, mai jos). |
| `components/Footer.tsx` (v2) | A | `Link` → `<a>`. v2: `Logo tone="dark"` și telefonul în coloana Contact. |
| `components/Logo.tsx` (v2) | S | SVG inline, fără hooks. Se portează ca `Logo.astro`; numele și rolul din `identity.name` / `identity.subtitle`. |
| `components/PhoneLink.tsx` (v2) | S | `<a href="tel:…">` și `<a href="https://wa.me/…">`; `onClick` servește doar la închiderea meniului (o face scriptul meniului). Randat doar dacă numărul există (E). |
| `components/Breadcrumbs.tsx` | A | `Link` → `<a>`; repo-ul are deja `Breadcrumbs.astro`. |
| `components/ArticleList.tsx` | A, Rv | `Link` → `<a>`. |
| `components/RichText.tsx` | A | `Link` → `<a href={withBase()}>`. |
| `components/ui/ButtonLink.tsx` | A | `Link` → `<a>`. |
| `components/Reveal.tsx`, `useReveal.ts` | I → script | Se înlocuiesc cu scriptul comun (F.4). |
| `components/CtaBlock.tsx` | S, ⚑style, Rv | Evantaiul: clase fixe în loc de `style={{transform}}`. |
| `components/Photo.tsx` | S, ⚑style | `object-cover` + `objectPosition` = crop. Devine `<Picture>` 2:3. |
| `components/PageIntro.tsx`, `Faq.tsx`, `CrisisNotice.tsx`, `ServiceFormat.tsx`, `InstagramLink.tsx`, `ui/Eyebrow.tsx` | S | |
| `components/Steps.tsx` | S, Rv | |
| `components/ui/PendingTag.tsx` | S | Pastila „De completat”. Garda o prinde în producție (E). |
| `sections/ArticleBody.tsx` | S | Nu se portează (articolele rămân în Markdown). |
| `sections/CbtEvidence.tsx` (v2) | S, Rv | v2: etichete + `<details>` nativ „Vezi detalii” pe coloană + link spre chestionar. Zero JS. |
| `sections/Reviews.tsx` (v2) | S, ⚑style, Rv | `return null` cât `SHOW_REVIEWS` e fals (confirmat mai jos). Rotația pe card (`style={{transform: rotate(…)}}`) → clase `rotate-[-0.6deg]` etc. |
| `sections/home/Hero.tsx` (v2) | S | Imaginea LCP. v2: titulaturile ca două carduri, cu iconițe lucide. |
| `sections/home/Letter.tsx` (v2) | S, ⚑style ×3, Rv | v2: portret + bandă washi cu `style={{clipPath, backgroundImage}}` → `[clip-path:polygon(…)]` și `bg-[repeating-linear-gradient(…)]`; `--rule` și `lineHeight` → clase. |
| `sections/home/QuizTeaser.tsx` (v2) | A, Rv | `Link` → `<a>`. Cardul de previzualizare e un link decorativ duplicat (`aria-hidden`, `tabIndex=-1`); se păstrează așa sau devine `<div>` fără link. |
| `sections/home/Audience.tsx`, `HowWeWork.tsx`, `Interview.tsx`, `HomeFaq.tsx` | S/A, Rv | `Link` → `<a>` (Audience). |
| `sections/home/ArticlesTeaser.tsx` | S | |
| `sections/home/CardDeck.tsx` + `DeckCards.tsx` | I, ⚑style ×2, Rv | Vanilla pe HTML complet (insulele, mai jos). |
| `sections/ContactForm.tsx` | I | Nu se portează până nu există endpoint (F.5). |
| `pages/Quiz.tsx` (v2) | A | `usePageMeta` → props; `Photo` cu crop (3:4 + focus) → `<Picture>` 2:3; `<QuizCard>` devine insula. |
| `sections/quiz/QuizCard.tsx` (v2) | **I** | Mașina de stări: `useState` ×5 (răspunsuri, pas, criză, eroare, anunț), `useEffect` (focus pe titlul pasului nou), `useRef`, `onSubmit`. |
| `sections/quiz/QuizQuestion.tsx` (v2) | I (în insulă) | `fieldset` + `legend > h2`; radio/checkbox controlate (`onChange`). |
| `sections/quiz/QuizCrisis.tsx` (v2) | I (în insulă) | `onClick` „Înapoi la întrebare”, `tel:112`, `PhoneLink`, link spre /contact/. |
| `sections/quiz/QuizResult.tsx` (v2) | I (în insulă) + A | `Link` → `<a>`; `onClick` „Refă chestionarul”. |
| `sections/quiz/buildResult.ts` (v2) | logică pură | Funcție pură; nu atinge DOM-ul sau rețeaua. |
| `pages/Home.tsx`, `Blog.tsx`, `NotFound.tsx`, `Contact.tsx` (v2), `About.tsx`, `Privacy.tsx` | A | `usePageMeta` → props. `Contact.tsx` v2: rândul „Telefon” condiționat. |
| `pages/Article.tsx`, `ServiceDetail.tsx` | A | `useParams` → `getStaticPaths()`. |
| `pages/Services.tsx` (v2), `Pricing.tsx` | A | `Link`; v2: link spre chestionar + `<Reviews/>`. |

**Insulele și ce propun pentru fiecare.**

| Insulă | Ce face | Dacă rămâne React | Recomandare |
| --- | --- | --- | --- |
| Header (v2: + Logo, telefon) | Nav sticky cu blur, dropdown, meniu mobil modal, stare activă, telefon. | `client:load` pe fiecare pagină: ~67 KB gzip runtime. | **Vanilla** (modelul disclosure existent). Logo și telefon sunt markup static. |
| CardDeck + DeckCards | Evantai/stivă, un singur spate în zona `aria-live`. În SSR există doar spatele cartonașului deschis inițial. | `client:visible`. | **Vanilla pe HTML complet**, ca în `CutiaEmotii.astro`. |
| ContactForm | RHF + zod, succes fals. | `client:visible`: 67 + 40 KB gzip. | Doar după endpoint; **vanilla + validare nativă**. |
| **Chestionarul (v2)** | 5 pași, o întrebare pe ecran, listă de dificultăți dependentă de primul răspuns, panou de criză, rezultat compus din `cbt.ts`, `services.ts` și `cards.ts`, focus pe titlu la fiecare pas, regiune `aria-live`. | Măsurat (B.4): **~87 KB gzip** (67 runtime + 20,4 insula). | **Singura insulă justificată.** Recomand **Preact** (`@astrojs/preact` 4.x, linia pentru Astro 5 / Vite 6), cu `client:load` (e conținutul principal al paginii). Insula primește ca props doar datele de care are nevoie (slug, titlu, text de card, format; pasul și nota de siguranță din cartonașe), nu toate textele serviciilor. Estimare: **~15–20 KB gzip în total** (B.4). Alternativa vanilla (~8–12 KB) înseamnă rescrierea a ~650 de rânduri de JSX în manipulare DOM, cu mai mult risc pentru accesibilitate. |
| QuizTeaser, Reviews, CbtEvidence, Logo, PhoneLink | — | Nu sunt insule. | Statice. |

**Chestionarul: ce am confirmat din cod.**

1. **Răspunsurile nu pleacă nicăieri.** În tot `src/` nu există `fetch`, `XMLHttpRequest`, `sendBeacon`,
   `localStorage`, `sessionStorage`, `indexedDB`, cookie-uri, `history.pushState`, parametri de URL, `postMessage`,
   `WebSocket`, `window.open`, gtag, dataLayer sau vreo bibliotecă de analytics:

   ```
   $ grep -rnE "fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|document\.cookie|navigator\.|gtag|dataLayer|plausible|umami|analytics|posthog|history\.(push|replace)State|useSearchParams|URLSearchParams|location\.(search|hash)|navigate\(|window\.open|postMessage|WebSocket|EventSource|import\(" src
   src/App.tsx:5:  const Home = lazy(() => import('./pages/Home'));      ← doar importurile lazy ale rutelor
   …
   src/App.tsx:15: const NotFound = lazy(() => import('./pages/NotFound'));
   ```

   Răspunsurile stau în `useState` în `QuizCard` (`answers`, `step`, `crisis`); `buildResult()` e o funcție pură;
   `onSubmit` face `e.preventDefault()`. Formularul (`<form onSubmit noValidate>`) nu are `action`. Singurele navigări
   sunt linkurile spre /contact/, /servicii/… și `tel:112`.

   **O scăpare de verificat la port:** inputurile au `name` (`pentru-cine`, `dificultati`, `durata`…). Dacă insula
   e randată server-side, cineva poate apăsa „Continuă” înainte de hidratare. Atunci browserul face un GET nativ spre
   `/chestionar/?pentru-cine=adult`, iar valoarea ajunge în URL, în istoricul browserului și în logurile
   Cloudflare. Doar primul pas e în HTML-ul inițial, deci nu pleacă date despre dificultăți, dar remedierea e simplă:
   `client:load`, butonul `disabled` până la hidratare și un `<noscript>` care explică faptul că chestionarul cere
   JavaScript.

2. **Panoul de criză blochează rezultatul.** Opțiunea cu `crisis: true` există la `adult` („Am gânduri de a-mi face
   rău”), `adolescent` („Are gânduri de a-și face rău”) și `parinte`. Bifarea ei apelează imediat `showCrisis()`
   (`toggleProblem`). În `onSubmit`, la pasul 2: `if (step === 1 && selfHarmChosen) { showCrisis(); return; }`.
   Rezultatul (`step === RESULT`) e accesibil doar prin `goTo(step + 1)` din `onSubmit`. Celelalte apeluri `goTo` sunt
   „Înapoi” (`step - 1`), „Refă” (`0`) și „Înapoi la întrebare” din panoul de criză (`1`), deci **nu există drum spre
   rezultat cât opțiunea e bifată**. Schimbarea publicului la pasul 1 filtrează dificultățile la lista nouă, iar
   oricum orice drum trece din nou prin validarea pasului 2. Ce rămâne de discutat (nu e un bug):
   - **Lista „copil” (sub 13 ani) nu are opțiunea de criză** (a fost cerut așa; notele lor spun că Roxana ar putea
     s-o adauge). Întrebarea 13.
   - După „Înapoi la întrebare”, vizitatorul poate debifa opțiunea și ajunge la rezultat. Rezultatul nu mai amintește
     de criză. Mesajul 112 (`CrisisNotice`) rămâne totuși vizibil permanent sub chestionar (`Quiz.tsx`). Recomand ca
     la port `QuizResult` să verifice și el starea (apărare în adâncime) și, dacă opțiunea a fost bifată vreodată în
     sesiune, să afișeze nota de siguranță în rezultat.
   - Panoul afișează `PhoneLink` (numărul Roxanei) lângă „Sună la 112”. Cât `PHONE` e gol, nu apare nimic. Odată
     completat, numărul ei stă lângă 112, deși textul spune „Nu pot răspunde la urgențe pe loc”. De decis dacă îl
     vrea acolo (întrebarea 13).

### B.3 Tokenuri: redesign vs. Astro (`⚠` = conflict)

`tailwind.config.js` e **identic în v2**. Singurul adaos în `index.css` e animația `.quiz-step` (450 ms,
`translateX(14px)`, oprită de regula globală pentru `prefers-reduced-motion`). Logo-ul și banda washi folosesc
culorile din paletă sau valori arbitrare (`shadow-[0_1px_2px_rgba(47,74,58,0.08)]`). Tabelul din v1 rămâne valabil:

**Culori.** Paleta de bază e aceeași („Roxana”). Diferențele sunt în nuanțele derivate și în strategia pentru accent.

| Rol | Astro (`tokens.css`) | Redesign (`tailwind.config.js` + `index.css`) | |
| --- | --- | --- | --- |
| Fundal | `--bg #FAF7F2` | `cream #FAF7F2` | = |
| Suprafață hârtie | `--white #FFFFFF` | `cream-light #FFFDF9` (fără alb pur) | ⚠ minor |
| Text / titluri | `--text #2F4A3A` | `forest #2F4A3A` | = |
| Text secundar | `--ink-soft #5A5A55` (gri cald) | `forest-soft #425B4C` (corp), `forest-muted #4F6858` (meta) | ⚠ |
| Accent | `--accent #C81E78`, hover `#A3175F` | `fuchsia #C81E78`, hover `#A3175F` | = |
| Accent pe roz pal / salvie deschis | `--link: --accent-hover #A3175F` | `fuchsia-deep #B51A6B` (variabila `--accent` se schimbă pe suprafață) | ⚠ strategie |
| Accent pe verde închis | link-uri albe (`.link-alb`) | `--accent` = roz pal `#F6DCE7` | ⚠ |
| Salvie | `--sage #8FA58C` (doar decor) | `sage #8FA58C` (doar decor) | = |
| Salvie închis | — | `sage-deep #7A9177` (borduri de formular, pastila „De completat”) | nou |
| Salvie deschis | `--sage-light #E3EAE1` | `sage-light #E3EAE1` | = |
| Roz pal | `--blush #F6DCE7` (definit, nefolosit) | `blush #F6DCE7` (folosit intens), `blush-50 #FBEEF3` | nou ca utilizare |
| Nisip | `--sand #EFEBE3` (fundalul cartonașelor) | — | ⚠ dispare |
| Linii | `--line rgba(47,74,58,.14)` | `sage/30–50`, `forest/10–15` | ⚠ |
| Eroare | `--c-error #9A3B3B`, bg `rgba(180,80,80,.12)` | `danger #9E3A2E`, `danger-soft #F8EAE6` | ⚠ minor |
| Footer | fundal `--text`, text `#E9EFE9` / `#D4DFD6` | fundal `forest`, text `sage-light`, link-uri `blush` | ⚠ |

**Fonturi.**

| Rol | Astro | Redesign | |
| --- | --- | --- | --- |
| Titluri | Fraunces opsz + wght, italic doar instanța 500 | Fraunces opsz + wght 300–600 + **`'SOFT' 60`** pe h1–h4, italic | ⚠ subsetul actual **nu are axa SOFT**, deci aspectul „soft” nu apare. |
| Text | **Inter** | **Instrument Sans** 400/500/600 | ⚠ |
| Semnătură | Mrs Saint Delafield (provizoriu) | Caveat 600, doar glifele din „Roxana” | ⚠ (ambele provizorii până la SVG) |
| Sursă | self-hosted, subset, preload | **Google Fonts** (`fonts.googleapis.com`) | ⚠ blocat de CSP (`font-src 'self'`, `style-src 'self'`); GDPR (transfer IP către Google). Se face self-hosting. |

Variantele Fraunces din `@fontsource-variable/fraunces` (deja instalat): standard (opsz + wght) 67 KB; full (+ SOFT
+ WONK) **121 KB** normal / 150 KB italic; „soft” 62 KB. Recomandare: `fontTools.varLib.instancer` cu **SOFT fixat la
60** (și WONK 0) în `build-fonts.py`, deci aceeași greutate ca acum. Instrument Sans: `@fontsource-variable/instrument-sans@5.3.1`.

**Scară tipografică, spațiere, raze, umbre, mișcare.**

| Token | Astro | Redesign | |
| --- | --- | --- | --- |
| H1 pagini | `--fs-h1` 36 → 60 px | `display-xl` 40 → 92 px, pe **toate** paginile | ⚠ |
| H1 homepage | `--fs-display` 46 → 104 px | `display-lg` 36 → 68 px (hero) | ⚠ |
| H2 | `--fs-h2` 28 → 40 px | `display-lg` 36 → 68 px (titluri de secțiune) | ⚠ |
| H3 | `--fs-h3` 22 → 26 px | `display-sm` 24 → 32 px, `display-md` 30 → 48 px | ⚠ |
| Corp | 18 → 19 px, lh 1,65 | 18 px fix (`text-lg`), lh 1,6–1,65; articol 19 px / 1,7 | ~ |
| Lead | 20 → 22 px | 20 px | ~ |
| Eyebrow | 12 px (`--fs-overline`) | 14 px, +0,1em, cu linie de 28 px | ⚠ |
| Măsură | `32em` (~70 car.) | `68ch` | ⚠ măsurat diferit; de verificat cu fontul nou |
| Lățime layout | `--layout-max 1100px`, gutter 24 → 48 px | `.shell` max **1440 px**, gutter `clamp(20px, 7vw, 120px)` | ⚠ |
| Secțiuni | 64 / 96 px | `py-24 md:py-32` (96 / 128 px) | ⚠ |
| Grilă | 8 px (`--s-1`…`--s-8`) | scara Tailwind de 4 px | ⚠ |
| Breakpoint-uri | 380 / 560 / 680 / 820 / 860 / 900 / 980 | Tailwind: 640 / 768 / 1024 / 1280 | ⚠ |
| Raze | 12 px; pastilă; chip 6; foto 4 | `card` 20 px, `arch` (999 999 24 24 px), `rounded-2xl/xl`, colțuri arbitrare 3–12 rem | ⚠ |
| Umbre | `0 14px 40px -22px` / `0 8px 30px -20px` | `paper` (2 straturi), `lift` | ⚠ |
| Easing | `cubic-bezier(.2,0,.2,1)`, .15 / .2 / .7 s | `calm cubic-bezier(.22,.61,.36,1)`, 200 ms UI, 900 ms reveal, 950 ms flip, 1400 ms semnătură | ⚠ |
| Reveal | `translateY(22px)` | `translateY(18px)` | ~ |
| `theme-color` | `#FAF7F2` | `#FAF7F2` | = |

Concluzie: redesign-ul păstrează paleta, dar schimbă tipografia (corp, scară), grila, lățimea și formele. Asta e chiar
redesign-ul, nu o derivă. Tokenurile Astro nu se „aliniază”, ci se înlocuiesc. Atenție la trei lucruri: `--sand`,
`--ink-soft` și `--white` dispar.

### B.4 Dependențe de runtime: cost și alternative

Măsurat într-un proiect separat (`scratchpad/spike`): Astro 5.18.2 + `@astrojs/react` 4.4.2 + React 19.3.1, un
contor `client:visible` și formularul redesign-ului, `astro build`:

```
Counter.DkusExV0.js        223 raw     217 gzip     157 br
Form.Bl46c2ni.js        126043 raw   39623 gzip   35524 br
client.DfokBjuf.js      215568 raw   66829 gzip   57947 br     ← runtime React (react-dom/client)
index.BSQ5xiZn.js         8324 raw    3244 gzip    2844 br
jsx-runtime.D_zvdyIk.js    725 raw     481 gzip     376 br
```

**Chestionarul (v2).** O copie a surselor în scratchpad, cu bundle făcut de esbuild (fără execuție), React extern,
`react-router-dom` înlocuit cu un shim `<a>` (exact ce face portul):

```
$ esbuild entry.tsx --bundle --minify --format=esm --jsx=automatic --alias:react-router-dom=./rr-shim.js \
    --external:react --external:react-dom --external:react/jsx-runtime --external:react-dom/client --metafile=meta.json
quiz island (fără runtime React): 70664 raw / 20367 gzip / 18542 br
  13430 sections/quiz            ← logica și markup-ul chestionarului
  11131 content/quiz.ts
   8294 content/services-familie.ts   ┐
   7870 content/services.ts           │ aduse integral de findService(): ~27 KB brut din care
   6670 content/faq.ts                │ rezultatul folosește doar titlul, slug-ul, textul de card
   4466 content/services-evaluare.ts  ┘ și formatul
   6365 content/cards.ts
   5725 lucide-react
   2135 content/cbt.ts
   1761 content/site.ts
    …
```

| Variantă | JS pe `/chestionar/` (gzip) |
| --- | --- |
| React, ca în redesign | 66,8 (runtime) + 20,4 = **~87 KB** |
| React, cu props tăiate (doar datele folosite) | 66,8 + ~11 = ~78 KB |
| Preact + `preact/compat` (codul TSX aproape neschimbat) | 9,7 (măsurat) + ~11 = **~21 KB** |
| Preact + hooks (importuri `preact/hooks`, fără compat) | 5,4 (măsurat) + ~11 = **~16 KB** |
| Vanilla (rescriere) | estimat ~8–12 KB |

„~11 KB” e o estimare: logica (13,4 KB brut) + `quiz.ts` (11,1) + lucide (5,7) + feliile din `cbt`, `cards` și
servicii (~7), în total ~37 KB brut, deci ~11 KB gzip la raportul măsurat aici. Restul site-ului nu plătește nimic:
insula există doar pe `/chestionar/`.

Separat, cu esbuild (React extern): `react-hook-form` 13,1 KB gzip; `@hookform/resolvers/zod` 2,2 KB; lucide
1 iconiță 1,9 KB, 4 iconițe 2,2 KB. Zod 4 rezultă prin diferență: ~22 KB gzip în bundle-ul Vite.

| Dependență | Cost într-o insulă | Alternativă |
| --- | --- | --- |
| react + react-dom | **~67 KB gzip** (o dată pe pagină) | Fără insule: 0. Pentru chestionar: Preact (5,4–9,7 KB). |
| lucide-react (38 de iconițe în v1 + `MessageCircle`, `Phone`, `BookOpen`, `HeartHandshake`, `ShieldCheck`, `RotateCcw`, `ChevronDown` în v2) | 0 la randare statică; ~5,7 KB brut în insula chestionarului | `@lucide/astro@1.94.0` pentru componentele statice; în insulă, `lucide-preact` sau SVG inline. |
| react-hook-form | ~13 KB gzip | Validare nativă HTML. |
| zod 4 | ~22 KB gzip | Atribute HTML; validarea autoritară pe server. |
| @hookform/resolvers | ~2 KB gzip | Dispare odată cu RHF. |
| react-router-dom | (nu se portează) | `<a href>` + `withBase()`. |

### B.5 Imaginile din `public/images`

`public/images/*` e **identic în v2** (verificat cu `diff -rq`).

```
og-default.png                             1200×630   png      55.0 KB   (identic cu repo-ul: sha256 ba0bb189…)
roxana-asezata-scaunel-caiet-roz.jpg       1600×2400  jpeg    142.8 KB   (re-encodare a IMG_9825.JPG, 331.5 KB)
roxana-in-picioare-zambind.jpg             1600×2400  jpeg    130.1 KB   (re-encodare a IMG_9807.JPG, 324.8 KB)
roxana-zambind-caiet-roz.jpg               1600×2400  jpeg    164.2 KB   (re-encodare a IMG_9806.JPG, 396.1 KB)
roxana-autor-avatar.jpg                     168×252   jpeg      6.8 KB   (IMG_9806 redimensionată, 2:3)
```

Favicon-urile s-au schimbat în v2 (monograma nouă): `favicon.svg` 2 005 B (path-uri, fără font),
`favicon.ico` 3 365 B (3 imagini PNG, 16 și 32 px), `apple-touch-icon.png` 180×180 (4 308 B). În repo,
`npm run icons` generează ICO și PNG din `public/favicon.svg`. Se adoptă doar SVG-ul nou (sau monograma în
`scripts/build-favicon-svg.py`) și se regenerează restul. Imaginea OG (`npm run og`) conține încă vechiul text; se
regenerează doar dacă vrei monograma și pe ea (`check-og` compară textul, nu designul).

JPG-urile din redesign sunt **copii re-comprimate** ale originalelor din `src/assets/photos/`. **Nu se importă.**
Variante propuse prin `<Picture>` (`astro:assets`): `formats={['avif','webp']}`, fallback JPEG, `quality={70}`,
`widths={[360, 540, 720, 960, 1440]}`, `sizes` per cadru, hero `loading="eager"` + `fetchpriority="high"`, avatar
`widths={[56, 112, 168]}`. **Fără crop:** cadre `aspect-[2/3]`, fără `object-cover`, fără `object-position`, fără
`scale`; color.

Cadrele cu crop din v2 (toate trebuie aduse la 2:3):

| Unde | Cadru în redesign | Pierdere din fotografia 2:3 |
| --- | --- | --- |
| Hero, Interviu, paginile de serviciu | `aspect-[4/5]` + `object-cover` + focus | ~17 % din înălțime |
| Despre, /servicii/, cartonașe | `aspect-[3/4]` + `object-cover` + focus | ~11 % din înălțime |
| **Scrisoarea (v2)** | `aspect-[3/4]` + `object-cover` + **`scale-[1.2]`** | ~11 % din înălțime, apoi zoom 1,2: rămâne ~62 % din suprafață |
| **/chestionar/ (v2)** | `aspect-[3/4]` + `object-cover` + focus „50% 22%” | ~11 % din înălțime |

(Corecție față de v1: la 3:4, pierderea e 1 − (2/3)/(3/4) ≈ 11 %, nu 25 %; la 4:5, 1 − (2/3)/(4/5) ≈ 17 %.)

În v2, aceeași fotografie (`seatedStool`, IMG_9825) apare de două ori pe homepage: lângă scrisoare și lângă
cartonașe. Cu trei fotografii disponibile, fiecare fiind deja folosită o dată pe homepage (hero, scrisoare/cartonașe,
interviu), una dintre secțiuni rămâne fără fotografie sau o repetă (întrebarea 4).

---

## C. Diff de conținut (v2)

Metoda: aceeași ca în v1 (scriptul din Anexă). Literalele din `redesign-rox/src/content/**/*.ts` căutate în textul
vizibil din `dist/` (Astro), și invers.

```
$ node cdiff.mjs ../redesign-rox dist
### about.ts: 26 identice, 11 noi/modificate
### articles/atac-de-panica-ce-sa-faci.ts: 33 identice, 0 noi/modificate
### articles/ce-este-terapia-cognitiv-comportamentala.ts: 29 identice, 0 noi/modificate
### articles/diferenta-psiholog-psihoterapeut-psihiatru.ts: 29 identice, 0 noi/modificate
### audience.ts: 1 identice, 10 noi/modificate
### blog.ts: 11 identice, 3 noi/modificate
### cards.ts: 10 identice, 34 noi/modificate
### cbt.ts: 1 identice, 28 noi/modificate          ← v1: 3 / 21
### contact.ts: 19 identice, 16 noi/modificate
### faq.ts: 14 identice, 24 noi/modificate
### home.ts: 22 identice, 9 noi/modificate          ← v1: 18 / 9
### notFound.ts: 2 identice, 1 noi/modificate
### pricing.ts: 1 identice, 26 noi/modificate
### privacy.ts: 21 identice, 1 noi/modificate
### quiz.ts: 1 identice, 116 noi/modificate        ← nou în v2
### reviews.ts: 0 identice, 5 noi/modificate       ← nou în v2 (doar etichete; REVIEWS e gol)
### services-evaluare.ts: 1 identice, 37 noi/modificate
### services-familie.ts: 3 identice, 72 noi/modificate
### services.ts: 44 identice, 28 noi/modificate
### site.ts: 22 identice, 13 noi/modificate         ← v1: 22 / 12 (+ „Scrie-mi pe WhatsApp”)
```

Legendă: **🆕 redesign mai nou** (clarificările Roxanei din decembrie 2026, verbatim sau la cererea ei explicită) ·
**✎ draft** (scris de Biela, de aprobat de Roxana) · **🔧 corectură** · **(v2)** = schimbat sau nou în v2.

### `/` Acasă

| Element | Astro | Redesign v2 | |
| --- | --- | --- | --- |
| H1 | „Nu trebuie să știi exact *ce simți* ca să începi.” | „Terapia care se potrivește *nevoii tale*, oriunde te-ai afla.” | 🆕 |
| Kicker | Psihoterapie online, în limba română | Psihoterapie CBT, în limba română | ✎ |
| Subtitlu | Pentru românii din țară și din diaspora… | Psihoterapie cognitiv-comportamentală pentru adulți, copii și părinți — online… și față în față în Brașov. | ✎ |
| Fapte sub subtitlu | — | Online · Fizic: Brașov · În română · În fusul tău orar · 50 de minute | 🆕 |
| Titulaturile (v2) | un rând (`credentialLine`) | două carduri: „Psiholog clinician / practicant în supervizare”, „Psihoterapeut cognitiv-comportamental / practicant în supervizare” | aceeași informație, altă formă; textul rămâne `PROVISIONAL` |
| Eticheta fotografiei | „Aici poți veni așa cum ești.” | „Nu e nevoie să știi exact ce simți ca să începi.” | 🆕 |
| Scrisoarea (v2) | text identic, fără fotografie | text identic + portretul așezat în arc lângă scrisoare; bandă washi în loc de ștampilă | layout |
| „Pentru cine lucrez” | — | 5 rânduri | 🆕 |
| **Teaserul chestionarului (v2)** | — | „Vezi dacă terapia CBT este potrivită pentru tine” · „Cinci întrebări scurte, cam două minute. La final vezi ce spun studiile despre ce trăiești și de unde poți începe.” · „Răspunsurile tale nu sunt trimise și nu sunt salvate.” · „Începe chestionarul” | ✎ |
| Cartonașe | 4 × „Text provizoriu”, 1 gând real, `[[LINK]]` ×5 | 5 gânduri + citate + „Un prim pas” + note de siguranță, rute reale | ✎ |
| Banda închisă | „Terapie care se potrivește vieții tale, oriunde ai fi.” + 4 fapte | „Online sau față în față, în ritmul tău.” + 5 fapte | ✎ |
| Interviu: legenda | Roxana Bădilă, despre… | Roxana Elena Bădilă, despre… | 🔧 |
| **„Ce spun clienții” (v2)** | — | ascunsă (`REVIEWS = []`) | — |
| Description | doar adulți | adulți, copii și părinți, evaluare | ✎ |

### `/despre/`

Neschimbat între v1 și v2:

| Element | Astro | Redesign | |
| --- | --- | --- | --- |
| H1 | Bună, sunt Roxana. | „Roxana Bădilă — de ce am ales meseria de psiholog”, cu „Bună, sunt Roxana.” ca salut | 🆕 |
| Paragraful 1 | „…inclusiv din afara țării; în Brașov, și față în față, la cerere.” | „…inclusiv din afara țării. În Brașov, lucrez și față în față, la cerere.” | 🆕 |
| Profesor Consilier Școlar | — | paragraf + al 4-lea card de credențiale | ✎ **regula 8** |
| Dezvoltare personală, grupuri, Instagram | — | paragraf nou | ✎ |
| Închiderea | „…relație de încredere și dintr-un demers personalizat…” | „…relație de încredere și susținere și dintr-un traseu personalizat…” | 🆕 |
| „Lucrez doar cu adulți…” | da | „Lucrez individual cu adulți, cu copii și adolescenți și cu părinți: online sau, în Brașov, față în față.” | ✎ |
| Fotografia | IMG_9807 | slot „cu cărțile în brațe” (lipsește) | 🆕 cerință |

### `/servicii/` și paginile de serviciu

| Element | Astro | Redesign v2 | |
| --- | --- | --- | --- |
| Lead /servicii/ | „…online pentru adulți…” | „…pentru adulți, copii și părinți — online… și față în față în Brașov…” | ✎ |
| Carduri | 3 | 6 | 🆕 structură |
| **Link spre chestionar (v2)** | — | „Nu știi ce ți se potrivește? Fă chestionarul” (lângă „Vezi tarifele”) | ✎ |
| **„Pentru ce este eficientă CBT” (v2)** | — | intro de 2 propoziții; trei coloane cu nume (Adulți: Anxietate, Atacuri de panică, Depresie, TOC, Insomnie, Stres posttraumatic; Copii și adolescenți: Anxietate, Dificultăți de comportament, Crize de furie, Dificultăți legate de școală; Lucrul cu părinții: Atenție pozitivă, Limite clare, Rutine), explicațiile în „Vezi detalii”, nota „Dovezile vin din studii, la nivel de grup…”, link „Vezi dacă CBT este potrivită pentru tine” | **🆕 formă (scurtată la cererea Roxanei: „text prea aglomerat”) · ✎ text** |
| **„Ce spun clienții” (v2)** | — | ascunsă cât `REVIEWS` e gol | — |
| Psihoterapie individuală, Consiliere, Evaluare, Ședințe online | (ca în v1: vezi tabelul de mai jos) | neschimbate în v2 | |

Din v1, valabil în continuare: psihoterapia individuală adaugă „sau față în față în Brașov” (✎) și corectează
„(cbt)” → „(CBT)” (🔧); evaluarea e rescrisă integral pentru copii și adulți, cu fișa pentru certificatul de handicap
și CES (✎ YMYL, de verificat); consilierea psihologică adaugă formatul față în față și trimiterile spre copii și
părinți (✎); ședințele online sunt identice.

### Pagini noi

| URL | Conținut | |
| --- | --- | --- |
| `/servicii/psihoterapie-copii-adolescenti/` | lead, intro (Profesor Consilier Școlar), 4 situații, 4 pași, „în Brașov, față în față; online, în funcție de vârstă” (de confirmat), 3 întrebări FAQ | ✎ |
| `/servicii/consiliere-parinti/` | inclusiv părinți ai copiilor cu autism; „nu înlocuiește intervenția de specialitate… diagnosticul TSA îl pune psihiatrul” | ✎ |
| `/servicii/dezvoltare-personala/` | puncte forte, emoții, încredere în sine; grupuri pentru copii pe Instagram | ✎ |
| `/tarife/` | 6 rânduri + pachet, toate `null`; politici (plata `null`) | ✎ |
| **`/chestionar/` (v2)** | Titlu „Vezi dacă terapia CBT este potrivită pentru tine”; lead „Cinci întrebări scurte, cam două minute…”; două garanții: „Răspunsurile tale nu sunt trimise și nu sunt salvate. Rămân doar în pagina asta și dispar când o închizi.” și „Acest chestionar nu pune un diagnostic.” · Pasul 1: pentru cine (adult / copil / adolescent 13–18 / părinte pentru sine) · Pasul 2: dificultăți, cu listă dependentă de public (10 la adulți, 7 la copii, 8 la adolescenți, 6 la părinți), multiplă alegere · Pașii 3–5: durată, impact, format · Rezultatul: ce ai ales, „Ce spun studiile” (doar numele din `cbt.ts`, cu nota că nu e diagnostic), „Unde poți începe” (servicii), „Poate fi util și” (evaluarea, pentru școală/CES și autism), formatul, „Un prim pas” din cartonașul potrivit, CTA, „Refă chestionarul” · Panoul de criză (variantă adult/părinte și variantă adolescent): 112 primul, „Nu ești singur(ă) cu asta.”, „Nu pot răspunde la urgențe pe loc” · Mesajul 112 permanent sub chestionar | ✎ tot (`CONTENT_NOTES` → „Chestionar”, punctul deschis #10) |

Observații de conținut pe chestionar (pentru Roxana, nu blocante tehnic):

- Corespondențele „Tristețe sau lipsă de energie” → Depresie, „Gânduri care nu-ți dau pace” → TOC și „Timiditate” →
  Anxietate pun un nume clinic pe un răspuns în cuvinte simple. Nota „nu înseamnă că ai un diagnostic” atenuează
  riscul, dar formularea e a ei de aprobat.
- Opțiunea părinte „Am un copil cu autism” trimite spre fișa pentru certificatul de handicap. E aceeași afirmație
  YMYL de pe pagina de evaluare, care așteaptă confirmarea despre supervizare.
- Panoul pentru adolescent recomandă „medicul de familie sau un psihiatru pentru copii și adolescenți”, iar formatul
  pentru copii repetă „Cu copiii lucrez în Brașov, față în față”. Ambele depind de punctul deschis 3 (copii: online
  sau față în față).

### `/contact/`

| Element | Astro | Redesign v2 | |
| --- | --- | --- | --- |
| H1 / text | „Programările se deschid în curând” + paragraf | același H1; paragraful nu se afișează, pentru că formularul e pe pagină | ⚠ contradicție |
| **Telefon (v2)** | — (config: `[[TELEFON]]`) | rândul „Telefon” cu `tel:` și, opțional, „Scrie-mi pe WhatsApp”; ascuns cât `PHONE` e gol | ✎ |
| Formular | — | succes fals; eroarea trimite spre „WhatsApp” | ✎ **blocant** |
| Pasul 01 | „…o primă întâlnire online.” | „…online sau în Brașov.” | ✎ |
| FAQ | 6 | 14, în 3 grupuri | ✎ |

### `/blog/`, articolele, `/confidentialitate/`, 404

Neschimbate față de v1. Textul articolelor e identic cu Astro (colecția Markdown rămâne sursa). Confidențialitatea e
identică ca text (redesign-ul afișează „De completat” în loc de `[[…]]`). La 404 diferă doar `<title>`.

### Ce există doar în Astro și se pierde dacă nu e păstrat explicit

- marcajele `<Provizoriu>` (redesign-ul are doar comentarii `// Draft` în TS);
- `credentialShort`/`credentialLine` din config: v2 le **dublează de două ori** (`person.credentials` în `site.ts` și
  `hero.credentials` ca obiecte în `home.ts`);
- `contact.phone/phoneE164/whatsapp` din config: v2 le dublează ca `PHONE`/`PHONE_E164`/`WHATSAPP` în `site.ts`;
- „© {an curent}” calculat (redesign: „© 2026” fix);
- „Lucrez doar cu adulți” (eliminat intenționat);
- FAQ-ul vechi de pe pagina de evaluare.

---

## D. Reziduuri Biela (de șters la port), v2

```
$ grep -rniI --exclude=package-lock.json -E "biela|pexels|hubdesk|data-ai-id" . | grep -v '^./tests/ui/'
./index.html:24:  <!-- Biela: broken-image fallback — replaces missing local-path images with a neutral placeholder -->
./index.html:25:  <script data-biela-img-guard="1">
./index.html:27:      var PLACEHOLDER = 'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=800';
./vite.config.ts:3–11: bielaDesignBridge (./.biela/vite-design-bridge.mjs)
./.gitignore:32–39: .biela/ports.json, /.biela/*, !/.biela/ports.mjs, !/.biela/ports.d.mts
./.gitignore:41–49 (v2): # Biela — written by the platform (the agent's MCP access tokens, the security scanner's files). Never commit.
                         /.deepsec/  /data/workspace/files/  /data/workspace/runs/  /data/workspace/reports/
                         /data/workspace/project.json  /data/workspace/tech.json  /data/workspace/config.json  /data/workspace/INFO.md
./Dockerfile:3: # Generated by Biela Enterprise so the deploy does not depend on a builder …
./components/Photo.tsx:21:  data-ai-id={id}
./pages/About.tsx:92:  data-ai-id="auto-l8e1nq"
$ find . -name '.deepsec*' -o -name '.biela*'
./tests/ui/.biela-managed.json
$ ls -la data/
(gol)
$ grep -rho 'data-testid' src | wc -l     → 39   (v1: 31)
$ grep -rho 'data-ui="[^"]*"' src         → 3 × one-line, 1 × may-truncate (v2, atribute pentru testele Biela)
$ grep -rnI -oE "https?://[a-z0-9.-]*hubdesk[a-z0-9.-]*" tests | sort -u
http://redisign-rox-26037.reserve.hubdesk.ai
```

| Reziduu | Unde | Acțiune |
| --- | --- | --- |
| Scriptul `data-biela-img-guard` (fallback Pexels gri; încalcă regula 7 și CSP-ul) | `index.html:24–38` | Nu se portează. |
| `bielaDesignBridge` + `server.allowedHosts: true` | `vite.config.ts` | Nu se portează. |
| **`Dockerfile` (v2)**: Node 22 Alpine + nginx cu `try_files … /index.html` (fallback SPA, deci orice URL greșit răspunde 200 cu homepage-ul) | rădăcină | Nu se portează. Cloudflare Pages servește static și răspunde 404 cu `404.html`. |
| **`data/` (v2)**, folder gol | rădăcină | Nu se portează. |
| Regulile Biela din `.gitignore` (`.biela/*` din v1 și, nou în v2, `/.deepsec/` și `/data/workspace/*`: „the agent's MCP access tokens, the security scanner's files”) | `.gitignore:32–49` | Nu se portează. **`.deepsec/` nu există în arhivă** (căutat cu `find`); niciun token nu a ajuns în zip. |
| `tests/ui/*`: Playwright + axe + `.biela-managed.json`, legat de `redisign-rox-26037.reserve.hubdesk.ai`; în v2, 117 fișiere, 7,9 MB (v1: 307, 21 MB) | `tests/` | Nu se portează. |
| `data-ai-id` (2), `data-testid` (39), `data-ui` (4) | componente | Se elimină la port. |
| README-ul de template | `README.md` | Nu se portează. |
| `site infomatii si clarificari.docx` (documentul Roxanei, neschimbat) | rădăcină | **Nu intră în repo-ul public.** |
| Referințe la `research/*.md` (evaluare, prețuri), fișiere absente din arhivă | `CONTENT_NOTES.md`, `services.ts`, `pricing.ts` | Afirmațiile de pe pagina de evaluare rămân fără sursă atașată. |
| `docs/variante-texte-roxana.md` (neschimbat) | `docs/` | Material de lucru; nu intră în repo fără verificare. |

---

## E. Placeholdere și date lipsă (ambele surse, v2)

| Fișier:linie | Ce lipsește | Unde apare public | Cine furnizează |
| --- | --- | --- | --- |
| `src/site.config.ts:161–162` (`contact.phone`, `phoneE164`) · **`redesign site.ts:62–63` (`PHONE = ''`, `PHONE_E164 = ''`) (v2)** | numărul de telefon, afișat și E.164 | **Cât e gol: nicăieri.** `phone` devine `null`, iar `PhoneLink`/`WhatsAppLink` returnează `null` (verificat în cod). Când e completat: header (numărul la ≥ 1280 px, buton-iconiță sub), meniul mobil, footer (coloana Contact), /contact/ (rândul „Telefon”), **panoul de criză din chestionar, lângă „Sună la 112”** | Roxana. La port, sursa e `site.config.ts` (regula 2); constantele din `site.ts` nu se portează. |
| `src/site.config.ts:164` (`contact.whatsapp`) · **`redesign site.ts:65` (`WHATSAPP = false`) (v2)** | dacă oferă WhatsApp pe același număr | Cât e `false` sau numărul lipsește: nicăieri. Altfel: „Scrie-mi pe WhatsApp” în meniul mobil, footer, /contact/ | Roxana (decizie + GDPR: WhatsApp e Meta; de menționat în politică) |
| ⚠ comportament `redesign site.ts:71–75` (v2) | dacă `PHONE_E164` rămâne gol, E.164 se deduce din cifrele lui `PHONE`: `'0722 123 456'` → `tel:0722123456` (merge doar în România) și **`https://wa.me/0722123456` (link WhatsApp invalid: cere prefixul țării)** | /contact/, footer, meniu | Laurentiu: la port, E.164 obligatoriu când există numărul (o verificare la build) |
| ⚠ `redesign contact.ts:62` | eroarea formularului trimite spre „WhatsApp”, indiferent de `WHATSAPP` | /contact/ | Laurentiu (text) |
| `src/site.config.ts:163` / `redesign contact.ts:32` | e-mail | /contact/ | Roxana |
| `src/site.config.ts:168` | cod COPSI | (nerandat) | Roxana |
| `src/site.config.ts:182` | supervizor | (nerandat) | Roxana |
| `src/site.config.ts:189` / `redesign privacy.ts:35` | CIF | /confidentialitate/ | **cunoscut: 54705159** (Laurentiu, în config la port) |
| `src/site.config.ts:190` / `redesign privacy.ts:36` | sediul înregistrat | /confidentialitate/ (doar acolo) | Roxana |
| `src/pages/confidentialitate.astro:74` / `redesign privacy.ts:71` | politica de confidențialitate | /confidentialitate/#politica | Roxana; inventarul datelor de la Laurentiu. v2 adaugă de menționat: chestionarul nu colectează nimic; telefonul și WhatsApp (dacă există); mărturiile (dacă apar) |
| `src/site.config.ts:268–271` (`PROVISIONAL`) | formularea titulaturilor | JSON-LD, OG, llms.txt, copertă, /despre/; **v2: și cardurile din hero** | Roxana |
| `src/site.config.ts:203` / `redesign contact.ts:26` | URL calendar | /contact/ | Roxana + Laurentiu |
| `redesign src/lib/sendContactMessage.ts:12` | **endpointul formularului (succes fals)** | /contact/ | Laurentiu, după decizia 5 |
| `redesign pricing.ts:10` | `SHOW_PRICING = true` cu toate prețurile `null` | /tarife/, meniu, footer, /servicii/ | Roxana (prețuri) + decizia 6 |
| `redesign pricing.ts:54–112, 131` | 6 prețuri, pachetul, metoda de plată | /tarife/ | Roxana (fără coordonate bancare: regula 3) |
| `src/site.config.ts:194–196` | `sessionPriceRON/EUR/GBP = null` | (nerandat) | Roxana |
| `redesign site.ts:55` | `INSTAGRAM_URL = ''` | /despre/, /servicii/dezvoltare-personala/ | Roxana |
| **`redesign reviews.ts:17` (`REVIEWS = []`) (v2)** | mărturii reale, cu consimțământ scris | **Cât e gol: nicăieri** (`SHOW_REVIEWS = false`, `Reviews()` returnează `null`; verificat). Altfel: homepage (înainte de panoul final) și /servicii/ | Roxana: consimțământ scris, anonimizare. **De verificat înainte de prima mărturie:** dacă și în ce condiții Codul deontologic COPSI (`professional.deontologyCodeUrl`) permite mărturii de la clienți. Multe coduri profesionale interzic solicitarea lor de la clienți actuali; regula exactă din codul românesc n-am verificat-o. |
| **`redesign quiz.ts` (tot fișierul, 288 de rânduri) (v2)** | aprobarea textelor chestionarului (întrebări, liste, corespondențe cu `cbt.ts`, rezultate, panoul de criză) | /chestionar/, teaserul de pe homepage, linkurile de pe /servicii/ | Roxana (punctul deschis #10). La port: `<Provizoriu>` pe pagină și pe teaser |
| **`redesign quiz.ts:130` (lista `copil`) (v2)** | opțiunea de criză lipsește pentru copii sub 13 ani | /chestionar/ | Roxana (întrebarea 13) |
| `src/content/emotii.json:8,28,38,48` / `redesign cards.ts:55–136` | gândurile cartonașelor (Astro: 4 × „Text provizoriu”; redesign: 5 drafturi, **niciunul marcat `pending`**) | homepage; v2: și „Un prim pas” din rezultatul chestionarului | Roxana |
| `src/content/emotii.json:9–49` | `[[LINK cartonaș]]` ×5 (redesign: rute propuse) | homepage | Roxana (aprobare) |
| `redesign about.ts:26–27` | poza „cu cărțile în brațe” | /despre/ | Roxana |
| `src/pages/blog/[slug].astro:112` / `redesign articles/*.ts` | sursele articolelor ×3 | articole | Roxana |
| `redesign services-familie.ts` (+ v2: `quiz.ts` `quizResult.format.copii`, panoul pentru adolescent) | copii: online sau față în față? | pagina de copii, rezultatul chestionarului | Roxana |
| `redesign CONTENT_NOTES #5, #7` | vârsta minimă; confidențialitatea la minori | FAQ (lăsate deoparte) | Roxana |
| `redesign CONTENT_NOTES #6` | contrasemnarea supervizorului pe fișă/raport | evaluare; v2: și rezultatul chestionarului (școală, autism) | Roxana + supervizorul / COPSI |
| `redesign about.ts`, `services-familie.ts` | dovada calității de „Profesor Consilier Școlar” (regula 8) | /despre/, copii | Roxana |
| `redesign CONTENT_NOTES #8, #9` | grupuri (loc, preț); anularea târzie | dezvoltare personală, /tarife/ | Roxana |
| `src/components/home/CumLucram.astro:19,30,35` | trei fapte „DE VERIFICAT CA FAPT” | banda închisă (păstrate în redesign) | Laurentiu + Roxana |
| `src/components/home/*.astro` (Provizoriu ×13) | texte neconfirmate pe homepage | homepage | Roxana |
| semnătura (font provizoriu) | SVG-ul semnăturii | scrisoarea | Roxana |
| **Logo (v2)** | aprobarea monogramei (R italic în arc, punct fucsia) și a favicon-urilor | header, footer, tab-ul browserului | Roxana |


---

## F. Riscuri tehnice ale portului

### F.1 React 19 + `@astrojs/react` + Astro 5.18

- Ultima versiune de `@astrojs/react` (7.1.10) e pentru Astro 7 / Vite 8. **Linia compatibilă cu Astro 5 e 4.x
  (4.4.2):** `vite ^6.4.1`, `@vitejs/plugin-react ^4.7.0`, peer `react ^17 || ^18 || ^19`, Node ≥ 22.
- Verificat în spike: Astro 5.18.2 + `@astrojs/react@4.4.2` + React 19.3.1 construiește fără erori. Markup-ul insulei
  (`<astro-island … client="visible">`) **nu are atribut `style=`**. Scripturile de hidratare sunt inline și primesc
  hash de la `build-headers` (compatibil cu CSP-ul).
- Instalarea `@astrojs/react` aduce `@vitejs/plugin-react` 4.7 (nu 6.x ca redesign-ul). Codul nu depinde de asta.
- **Nu actualizăm Astro în port** (5 → 7 sunt două versiuni majore). Separat, după.
- Recomandarea rămâne: fără React (B.2). Dacă alegi totuși React static (`.tsx` randat fără directivă client), costul în
  JS e 0, dar repo-ul ar avea două limbaje de componente, iar `withBase`, `siteConfig` și `astro:assets` (`<Picture>`
  e componentă Astro, nu merge în TSX) ar trebui trecute prin props. Efortul de adaptare e cam același ca la conversia
  în `.astro`.

### F.2 Tailwind: repo-ul nu are niciunul

Strategie recomandată: **Tailwind 3.4 (aceeași versiune ca redesign-ul) prin PostCSS**: `tailwindcss@3.4` +
`autoprefixer` + `postcss.config.cjs`. Vite îl preia singur; `@astrojs/tailwind` e depreciat și nu trebuie. Avantaj:
clasele și `tailwind.config.js` se copiază 1:1, deci nu există risc de conversie. Tailwind 4 ar cere conversia
configului în `@theme`, plus redenumiri (`shadow-sm → shadow-xs`, `ring` 3 px → 1 px, `outline-none`…) și scoate
`theme()` din CSS. Asta e risc fără beneficiu pentru un site static de 20 de pagini.

Conflictul de cascadă: `global.css` e **fără layer**, iar utilitarele Tailwind v3 sunt și ele CSS fără layer, deci
ordinea importului decide. Selectorii de element din `global.css` (`h1`, `p`, `a`, `.btn`, `.wrap`, `.sec`) ar intra
peste markup-ul nou. Soluția: un **layout nou, paralel** (`src/layouts/Site.astro`), care importă doar CSS-ul nou.
Paginile trec una câte una de pe `Base.astro` pe `Site.astro`. La final se șterg `Base.astro`, `global.css`,
`home.css` și `tokens.css`. Nicio pagină nu e „pe jumătate” într-un sistem. Preview-ul `develop` arată un amestec de
stiluri între etape (acceptabil, e `noindex`; `main` nu se atinge până la final). `/dev/tokens` se refă pentru tokenurile noi.

### F.3 Rutare client-side → link-uri statice

| Redesign | Astro |
| --- | --- |
| `<Link to="/despre/">` | `<a href={withBase('/despre/')}>` (bara finală vine din `withBase`; `check-site-url` o verifică) |
| `<NavLink>` + `useLocation()` | `Astro.url.pathname` comparat cu `withBase(href)`, ca în `Header.astro` actual (`aria-current="page"` pe link-ul activ) |
| `useParams()` + `findService(slug)` | `getStaticPaths()` din colecție |
| `usePageMeta(title, desc)` | props pe layout → `SEO.astro`. **Atenție:** titlurile din redesign au deja sufixul „· Roxana Elena Bădilă”, iar `SEO.astro` îl adaugă din nou la `title`, deci apare dublu. Se folosește `fullTitle` sau se scoate sufixul. Mai multe titluri depășesc 60 de caractere. |
| `ScrollToTop` | dispare (multi-page). `scroll-padding-top` pentru ancore rămâne în CSS. |
| `<Suspense>` + `lazy()` | dispare |

### F.4 Animațiile de apariție: un singur script comun

Repo-ul are deja un script de reveal în `Base.astro`, dar cu un **bug existent**: `.reveal { opacity: 0 }`
(`global.css:514`) nu e condiționat de `html.js`. **Fără JavaScript, conținutul marcat `.reveal` rămâne invizibil**,
inclusiv H1-ul de pe `/despre/` și H1-ul de pe `/servicii/`. Varianta propusă repară asta:

```html
<!-- în <head>, deja existent: document.documentElement.classList.add('js') -->
<script>
  // Un singur observer pentru toate paginile. Conținutul vizibil la încărcare nu e ascuns niciodată.
  const els = document.querySelectorAll('[data-reveal]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach((el) => (el.dataset.reveal = 'shown'));
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.dataset.reveal = 'shown'; io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px' });
    for (const el of els) {
      if (el.getBoundingClientRect().top < innerHeight) el.dataset.reveal = 'shown';
      else { el.dataset.reveal = 'pending'; io.observe(el); }
    }
  }
</script>
```

CSS: `html.js [data-reveal='pending'] { opacity: 0; transform: translateY(18px) }` și tranziția pe `shown`.
Întârzierea în cascadă (`delay`) devine clase `[--reveal-delay:120ms]` (Tailwind), nu `style=`. ~0,4 KB gzip,
hash-uit în CSP, o singură dată pe pagină. Cu `prefers-reduced-motion: reduce` nu se ascunde nimic.

### F.5 Formularul de contact

- **Succesul fals** (`Promise.resolve()` + „Mesajul a fost trimis”) nu se portează în nicio formă.
- CSP: `connect-src 'none'` blochează `fetch`. Un `<form method="post" action="/api/contact">` same-origin trece prin
  `form-action 'self'` fără să atingă CSP-ul. Un `fetch` spre același origin cere `connect-src 'self'`.
- Regula 6 (GDPR art. 9): transport direct spre căsuța de e-mail, nimic stocat, fără terți care rețin mesajele. Asta
  cere un **Cloudflare Pages Function** (`functions/api/contact.ts`) și un furnizor de e-mail tranzacțional cu retenție
  minimă și contract de prelucrare. Alegerea furnizorului e o decizie (întrebarea 5). Politica de confidențialitate
  trebuie să-l numească.
- Pe `/contact/`, cât `isLive = false`, H1-ul spune „Programările se deschid în curând”, iar redesign-ul pune formularul
  dedesubt. Cele două se contrazic. Formularul apare abia odată cu `isLive` (sau cu endpointul).
- `web3forms|access_key` e blocat de gardă. Varianta veche cu Web3Forms nu se reînvie.

### F.6 CSP: ce din redesign ar pica azi

| Sursă | Efect | Remediere |
| --- | --- | --- |
| Google Fonts (`<link>` extern) | blocat (`style-src 'self'`, `font-src 'self'`) | self-hosting (B.3) |
| `style={{…}}` în 6 locuri (B.2, `⚑style`) | `build-headers` pică | clase Tailwind (inclusiv valori arbitrare `[--r:-10deg]`) |
| `Element.animate()`, `el.style.x = …` după încărcare | permise (CSSOM nu e blocat de CSP) | — |
| Scriptul Biela | ar intra cu hash, dar încalcă regula 7 | eliminat |

### F.7 Alte riscuri găsite

1. **Poziționare vs. regula 1.** Copiii „în Brașov, față în față” ca format principal și „Fizic: Brașov” în faptele de
   pe copertă (fără „la cerere”) schimbă premisa „online pe primul loc; față în față ocazional, într-un spațiu
   închiriat”. Garda nu pică (nu e „cabinet”, nici „doar online”), dar `CLAUDE.md`, `identity.reach`,
   `defaultDescription` și JSON-LD-ul trebuie aliniate conștient (întrebarea 8).
2. **JSON-LD pentru serviciile noi.** `serviceSchema()` pune `audience.suggestedMinAge: 18` și
   `availableChannel: „Ședințe online”` pe orice serviciu. Pentru copii și părinți și pentru evaluare (recomandat față
   în față), trebuie parametrizat. Fără `address` și fără `LocalBusiness`: canalul față în față poate fi un
   `ServiceChannel` fără `serviceLocation`, iar zona `areaServed: City Brașov`. `Person.knowsAbout` se extinde.
3. **Afirmații YMYL fără sursă atașată.** Pagina de evaluare (fișa pentru handicap și CES, valabilitatea de 3 luni,
   numărul de întâlniri, „Ce nu realizez”) se bazează pe `research/…md`, care nu e în arhivă. Notele lor spun că nu e
   clar dacă un practicant în supervizare poate semna singur fișa sau raportul. Recomand ca pagina să intre cu
   `<Provizoriu>`, iar serviciul „fișa pentru comisie” să nu apară public până la confirmare.
4. **Cartonașele în SSR** (B.2): în redesign, conținutul a 4 din 5 cartonașe lipsește din HTML. Portul vanilla îl
   păstrează integral.
5. **Outline.** În pachet, butoanele sunt `h3 > button` (5 × h3), plus `h3` în `DrawnCard`, iar titlurile ascunse
   („O scrisoare de la Roxana”) devin h2. `check-outline` va valida. Dacă scriptul transformă titlurile, se verifică
   separat în browser (ca acum).
6. **Datele din config sunt dublate în redesign:** `person.credentials`, `nr. 34335`, `1BV18269`, link-urile COPSI și
   legislative, „© 2026” sunt hardcodate. La port vin din `site.config.ts` (regula 2), altfel o schimbare de titulatură
   nu mai ajunge peste tot (și `check-og` compară OG-ul cu config-ul).
7. **`SERVICES` (consts) vs. `SERVICES_CONTENT`** (datoria tehnică 7): portul e momentul bun pentru o singură colecție
   (`src/content/servicii/*.md` sau `.json` cu schemă), din care se generează nav-ul, footer-ul, `/servicii/`, paginile,
   `llms.txt` și JSON-LD-ul.
8. **`/tarife/` și sitemap-ul.** Dacă pagina e ascunsă printr-un flag, ruta nu trebuie generată deloc (altfel intră în
   sitemap și în `check-site-url`). Flag-ul și prețurile stau în `site.config.ts` (`commercial`), nu într-un fișier de
   conținut.
9. **Mărimea titlurilor:** `display-xl` (până la 92 px) pe H1-urile de articol de 78 de caractere dă 5–6 rânduri.
   Repo-ul a rezolvat deja asta cu `--fs-h1-article` (`docs/typography-tokens.md`). De păstrat o treaptă separată pentru
   articole.
10. **Greșeală gramaticală în ambele surse:** „Membră a Colegiul Psihologilor…” (corect: „a Colegiului”), pe
    `/despre/` (`despre.astro:111`, `about.ts`).
11. **Preview:** `redesign/*` nu e în lista de branch-uri cu preview pe Cloudflare (A.10).
12. **Node:** local 22.23.5, CI și Cloudflare 24. Nu blochează nimic (spike-ul și build-ul au mers pe 22), dar
    `engines` cere 24.
13. **Originalele JPG în `dist/`** (~1 MB, A.11): o optimizare separată, nu ține de port.
14. **(v2) Insula chestionarului și CSP-ul.** Scripturile de hidratare Astro sunt inline și primesc hash (verificat în
    spike), iar bundle-ul insulei e extern (`'self'`). Animația `.quiz-step` și clasele condiționale sunt CSS, deci
    nimic nu cere `unsafe-inline`. Ce trebuie evitat la port: `style={…}` în markup-ul SSR al insulei.
15. **(v2) Trimiterea nativă înainte de hidratare** (B.2): `client:load`, buton dezactivat până la hidratare și
    `<noscript>`. Fără asta, primul răspuns poate ajunge în URL și în logurile Cloudflare.
16. **(v2) Telefonul în format național.** Derivarea E.164 din `PHONE` produce un link `wa.me` invalid fără prefixul
    țării (E). La port: `phoneE164` obligatoriu, verificat de gardă (format `+` și cifre) când `phone` e completat.
17. **(v2) Mărturiile** (`REVIEWS`): YMYL plus cod deontologic. De verificat regula COPSI înainte de prima mărturie
    (E). Tehnic: secțiunea nu se generează deloc cât lista e goală (nici în HTML, nici în CSS).

---

## Planul de port propus

Fiecare etapă: commit-uri pe `redesign/port` (sau pe branch-ul ales la întrebarea 11), `npm run build` verde cu toate
gărzile, iar la final o verificare manuală descrisă mai jos. Estimările sunt pentru o persoană, cu verificare inclusă.

| # | Etapă | Fișiere atinse | Efort | Verificare la final |
| --- | --- | --- | --- | --- |
| 0 | **Deciziile** de mai jos + datele Roxanei care blochează textul (E) | — | — | răspunsuri scrise |
| 1 | **Fundația**: Tailwind 3.4 + PostCSS, `tailwind.config.mjs` (paleta și scara redesign-ului), `src/styles/site.css` (stratul `index.css` portat, fără `@import` extern), fonturi self-hosted (Fraunces cu SOFT 60 fixat, Instrument Sans, semnătura) prin `build-fonts.py` + `coverage.json`, `layouts/Site.astro` (SEO, JSON-LD, Provizoriu, scriptul de reveal), `Header`/`Footer`/`CrisisNotice` noi (Astro + scriptul vanilla de meniu), `/dev/tokens` refăcut | `package.json`, `postcss.config.cjs`, `tailwind.config.mjs`, `src/styles/site.css`, `src/styles/fonts.css`, `src/assets/fonts/*`, `scripts/build-fonts.py`, `src/layouts/Site.astro`, `src/components/site/*`, `src/pages/dev/[pagina].astro` | 1–1,5 zile | build verde; `check-font-coverage` fără lipsuri; CSP fără `style=`; `/dev/tokens` randat la 375 și 1440 px; meniul mobil: Escape, focus, fără JS; Lighthouse pe `/dev/` |
| 2 | **Componente partajate** în `.astro`: ButtonLink, Eyebrow, PageIntro, Steps, Faq, CtaBlock (evantai pe clase), ServiceFormat, Breadcrumbs, ArticleList, Photo (`<Picture>` 2:3), iconițe (`@lucide/astro` sau `Icon.astro` extins) | `src/components/site/*`, `package.json` | 0,5–1 zi | pagina `/dev/componente` (non-producție); `check-outline`; diferențe vizuale față de capturile redesign-ului |
| 3 | **Pagini simple** pe `Site.astro`: 404, `/confidentialitate/` (CIF 54705159 în config), `/blog/` + articole (rămân Markdown; caseta de autor, nota, CTA) | `src/pages/404.astro`, `confidentialitate.astro`, `blog/*.astro`, `src/site.config.ts` (`fiscalCode`) | 1 zi | textul articolelor din `dist/` identic cu baseline-ul (diff pe text vizibil); JSON-LD `Article` neschimbat; `check-site-url`; cuprins și ancore |
| 4 | **Servicii existente + Despre**: colecția unică de servicii (închide datoria 7), `/servicii/` (6 carduri + CbtEvidence), cele 4 pagini existente restilizate, `/despre/` (cu `<Provizoriu>` pe drafturi), `serviceSchema()` parametrizat | `src/content/servicii/*`, `src/content.config.ts`, `src/consts.ts`, `src/lib/schema.ts`, `src/pages/servicii/*`, `despre.astro`, `llms.txt.ts` | 1,5 zile | URL-uri neschimbate; JSON-LD validat (Schema Markup Validator pe preview); `llms.txt` și sitemap cu serviciile corecte; garda fără „cabinet” sau „doar online” |
| 5 | **Pagini noi**: copii și adolescenți, părinți, dezvoltare personală (toate cu `<Provizoriu>`); `/tarife/` generată doar dacă flag-ul din `site.config.ts` e `true`, prețurile din `commercial` | `src/content/servicii/*`, `src/pages/tarife.astro`, `src/site.config.ts` | 1 zi | cu flag-ul `false`: ruta lipsește din `dist/` și din sitemap; cu `true`: „de completat” = avertisment pe develop, eroare în producție |
| 6 | **Homepage**: Hero (LCP), Scrisoarea, „Pentru cine lucrez”, pachetul de cartonașe (vanilla, tot conținutul în HTML, `emotii.json` extins cu citat, pas și notă de siguranță), banda închisă, Interviul, FAQ, CTA, articole | `src/pages/index.astro`, `src/components/home/*` (noi), `src/content/emotii.json`, `src/content.config.ts` | 1,5–2 zile | LCP ≤ baseline (`docs/perf-hero-lcp.md`); fără JS: toate cartonașele lizibile; tastatură (Enter, săgeți, Escape); `prefers-reduced-motion`; axe 0 erori la 375 și 1440 px |
| 6b | **(v2) Chestionarul**: `/chestionar/` ca pagină Astro statică (intro, garanții, 112) + o insulă Preact (`@astrojs/preact` 4.x, `client:load`) cu QuizCard, QuizQuestion, QuizCrisis și QuizResult portate; props tăiate la datele folosite; teaserul de pe homepage și linkurile de pe /servicii/ și din CBT statice; `<Provizoriu>` pe texte | `package.json`, `astro.config.mjs`, `src/pages/chestionar.astro`, `src/components/quiz/*`, `src/content/chestionar.ts` | 1–1,5 zile | JS pe `/chestionar/` ≤ ~25 KB gzip, 0 pe celelalte pagini; DevTools → Network: nicio cerere la răspunsuri, nimic în storage; panoul de criză blochează rezultatul (test manual pe toate cele 3 liste cu opțiunea); tastatură și cititor de ecran (focus pe titlul fiecărui pas); `prefers-reduced-motion`; fără JS: mesajul `<noscript>`, butonul nu trimite |
| 7 | **Contact** fără formular (cât `isLive = false`): textele, calendarul, e-mail, 112, pașii, FAQ-ul pe grupuri. Formularul doar după decizia 5, ca etapă separată (Pages Function + furnizor + politică) | `src/pages/contact.astro`, `src/lib/proces.ts` | 0,5 zi (+1,5–2 zile cu formularul) | `WHEN_LIVE` funcționează; nicio confirmare fără trimitere reală; CSP neschimbat (sau `form-action` documentat) |
| 8 | **Curățenie**: ștergerea `Base.astro`, `global.css`, `home.css`, `tokens.css` și a componentelor vechi; `CLAUDE.md` și `docs/typography-tokens.md` actualizate; comparație cu baseline-ul (timp, `dist/`, JS, CSS) | `src/layouts/Base.astro`, `src/styles/*`, `src/components/*`, `CLAUDE.md`, `docs/*` | 0,5 zi | build verde; niciun import orfan; JS inline ≤ ~2 KB gzip pe pagină; CSS ≤ ~20 KB gzip; capturi înainte/după |

**Total: 8–10,5 zile-om** fără formular (v2: +1–1,5 zile pentru chestionar). Formularul: încă 1,5–2 zile plus decizia de furnizor. `main` nu se atinge până
după etapa 8 și aprobarea ta.

---

## Întrebări deschise (decizia ta)

1. **React sau `.astro`?** Recomand `.astro` pentru tot, fără `@astrojs/react` (B.2, F.1). Un „da” aici înseamnă că
   brief-ul se schimbă: nu mai randăm TSX static.
2. **Tailwind 3.4 prin PostCSS, cu layout paralel și eliminarea CSS-ului vechi la final** (F.2)? Alternativele: v4, sau
   conversia tokenurilor în CSS simplu (mai lentă, fără câștig).
3. **Fonturi:** Instrument Sans în locul lui Inter? Fraunces cu SOFT 60 fixat (aceeași greutate) în loc de varianta
   „full” (+54 KB)? Semnătura: Caveat (redesign) sau Mrs Saint Delafield (actual), oricum provizorie până la SVG?
4. **Fotografii:** cadre 2:3 fără `object-cover` (recomandat). Arcul rotunjește colțurile de sus ale fotografiei.
   Accepți masca de arc sau vrei fotografiile în dreptunghi cu colțuri mici?
5. **Formularul de contact:** îl lăsăm deoparte până la `isLive` (recomandat), sau îl facem acum cu Pages Function?
   Dacă acum: care furnizor de e-mail (cu DPA, fără retenție) și ce intră în politica de confidențialitate?
6. **Tarife:** URL `/tarife/` (redesign) sau `/preturi/` (comentariul din `site.config.ts`)? Pagina rămâne ascunsă
   până există prețuri (recomandat) sau apare pe develop cu „de completat”? GBP rămâne (config) sau doar RON/EUR (redesign)?
7. **Drafturile Biela** (toate rândurile ✎ din C): le portăm marcate cu `<Provizoriu>` (develop le arată, producția e
   blocată până confirmă Roxana; recomandat) sau așteptăm confirmarea înainte de port?
8. **Poziționare:** copiii „în Brașov, față în față” și „Fizic: Brașov” pe copertă schimbă regula 1 din `CLAUDE.md`.
   Actualizăm regula („online și față în față în Brașov”), sau păstrăm „la cerere” peste tot, inclusiv la copii?
9. **Credențiale și servicii de verificat:** „Profesor Consilier Școlar” (regula 8) și fișa pentru comisia de handicap
   și CES. Intră doar după confirmare (recomandat), sau cu `<Provizoriu>`, care oricum blochează producția?
10. **Link-urile cartonașelor:** accepți rutele propuse de redesign (C, Acasă) în locul `[[LINK cartonaș]]`?
11. **Branch-ul:** `redesign/port` nu primește preview pe Cloudflare. Îl redenumesc `design/redesign-port` (intră în
    `design/*`) sau adaugi `redesign/*` în Branch control?
12. **Lățimea și scara:** confirmi trecerea la 1440 px și la titlurile mari (până la 92 px) ale redesign-ului,
    păstrând o treaptă separată pentru H1-ul articolelor (F.7.9)?
13. **(v2) Chestionarul, siguranța:** adăugăm opțiunea de criză și pentru lista „copil” (sub 13 ani)? Recomand da.
    Numărul Roxanei rămâne lângă „Sună la 112” în panoul de criză, sau doar 112 + „Scrie-mi un mesaj”? Recomand doar
    112, pentru că textul spune chiar „Nu pot răspunde la urgențe pe loc”.
14. **(v2) Chestionarul, tehnic:** Preact (recomandat, ~16–21 KB) sau vanilla (~8–12 KB, rescriere completă)? În
    React (~87 KB) nu recomand. Intră în sitemap și în `llms.txt` (recomandat) sau rămâne `noindex`?
15. **(v2) Mărturiile:** păstrăm secțiunea pregătită (nu apare nimic cât lista e goală), cu condiția ca regula din
    Codul deontologic COPSI să fie verificată înainte de prima mărturie? Sau o scoatem complet până atunci?
16. **(v2) Logo și favicon:** adoptăm monograma nouă (SVG-ul ei + `npm run icons`) și o regenerăm și pe imaginea OG?

---

## Anexă: scriptul de diff de conținut (C)

Rulat din `/home/user/roxana-elena-badila`, cu `dist/` din baseline: `node cdiff.mjs ../redesign-rox dist`.

```js
// Diff de conținut: literale din redesign/src/content vs. textul vizibil din dist/ Astro.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const [,, RED, DIST] = process.argv;
const norm = (s) => s.replace(/\\u00a0|\u00a0/g, ' ').replace(/\\'/g, "'").replace(/\\n/g,' ').replace(/[„”"]/g, '"').replace(/\s+/g, ' ').trim();
function lits(src) {
  const out = []; const re = /'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`|"((?:[^"\\\n]|\\.)*)"/g; let m;
  while ((m = re.exec(src))) { const s = m[1] ?? m[2] ?? m[3]; if (s && s.length >= 14 && /\s/.test(s) && !/^[a-z-]+(\s[a-z-:/[\]0-9.!]+)+$/.test(s) && !/^\/|^https?:/.test(s) && !/\$\{/.test(s)) out.push(norm(s)); }
  return out;
}
const walk = (d, o = []) => { for (const e of readdirSync(d)) { const p = join(d, e); statSync(p).isDirectory() ? walk(p, o) : o.push(p); } return o; };
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' };
const vis = (h) => norm(h.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&#x([0-9a-f]+);/gi,(_, h)=>String.fromCodePoint(parseInt(h,16))).replace(/&([a-z]+);/gi, (m, n) => ENT[n] ?? m));
const pages = Object.fromEntries(walk(DIST).filter(f => f.endsWith('.html') && !f.includes('/dev/')).map(f => [relative(DIST, f).replace(/index\.html$/, '') || '/', vis(readFileSync(f, 'utf8'))]));
const all = Object.values(pages).join(' \n ');
const files = walk(join(RED, 'src/content')).filter(f => f.endsWith('.ts') && !f.endsWith('types.ts'));
const res = {};
for (const f of files) {
  const rel = relative(join(RED, 'src/content'), f);
  for (const s of lits(readFileSync(f, 'utf8'))) {
    const found = all.includes(s);
    (res[rel] ??= { same: 0, new: [] });
    if (found) res[rel].same++; else res[rel].new.push(s);
  }
}
for (const [f, r] of Object.entries(res)) { console.log(`\n### ${f}: ${r.same} identice, ${r.new.length} noi/modificate`); for (const s of r.new) console.log('  + ' + s); }
const redAll = files.map(f => lits(readFileSync(f,'utf8')).join(' \n ')).join(' \n ');
console.log('\n\n=== Texte Astro (p/li/h/dd/summary/blockquote) absente din redesign ===');
for (const f of walk(DIST).filter(f => f.endsWith('.html') && !f.includes('/dev/'))) {
  const h = readFileSync(f, 'utf8').replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<!--[\s\S]*?-->/g,'');
  const page = relative(DIST, f).replace(/index\.html$/, '') || '/';
  const blocks = [...h.matchAll(/<(p|li|h[1-4]|dd|summary|figcaption|blockquote|span class="eyebrow[^"]*")\b[^>]*>([\s\S]*?)<\/(?:p|li|h[1-4]|dd|summary|figcaption|blockquote|span)>/gi)].map(m => vis(m[2])).filter(s => s.length >= 14 && !/\[\[/.test(s));
  const miss = [...new Set(blocks)].filter(s => !redAll.includes(s));
  if (miss.length) { console.log(`\n## ${page}`); for (const s of miss) console.log('  - ' + s); }
}
```
