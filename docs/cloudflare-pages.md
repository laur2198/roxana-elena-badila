# Cloudflare Pages: setări și pregătire

Stare: **pregătit, neactivat.** Repo-ul poate fi construit pe Cloudflare Pages.
GitHub Pages rămâne deploy-ul activ până la mutare. Nimic din acest document nu
oprește GitHub Pages.

Domeniul de producție: `psihologroxanabadila.ro`. (Corecție 16.12.2026: documentele mai vechi
indicau greșit un alt domeniu, care nu e al nostru.) Zona trebuie să fie în contul Cloudflare,
cu serverele de nume mutate, înainte de legarea domeniului de proiectul Pages.

---

## 1. Setările proiectului Pages

Workers & Pages → Create → Pages → Connect to Git → `laur2198/roxana-elena-badila`.

| Setare | Valoare |
| --- | --- |
| Framework preset | `Astro` (sau `None`; comanda de mai jos e cea care contează) |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` (gol) |
| Build system version | **v3** |
| Production branch | `main` |
| Automatic production branch deployments | activat |

`npm run build` rulează, în ordine: `check-config` → `astro build` → `build-headers` →
`check-site-url` → `check-outline` → `check-og` → `check-font-coverage` → `check-placeholders`.
Oricare pică, deploy-ul nu se face (excepție: `check-font-coverage` doar avertizează).

### Gărzile din build, pe scurt

| Gardă | Rulează pe | Pică dacă |
| --- | --- | --- |
| `check-config` | sursă (`src/site.config.ts`, `src/content/reviews.ts`), **înainte** de `astro build`, pe orice branch, fără escape hatch | telefon incoerent: `phoneDisplay` completat fără `phoneE164` valid (`^\+[1-9]\d{7,14}$`), `phoneE164` fără `phoneDisplay`, `[[…]]` în câmpurile de telefon, `whatsapp: true` fără număr; mărturii în `REVIEWS` fără `reviewsApproved: true` |
| `build-headers` | `dist/` | `style=`, `on…=`, `javascript:` în afara `/dev/`; linie > 2000 de caractere; > 100 de reguli |
| `check-site-url` | `dist/` | URL absolut în afara adresei build-ului, link intern fără bară finală, pagină fără canonical |
| `check-outline` | `dist/` | ≠ un `<h1>`, primul titlu nu e `<h1>`, salt de nivel |
| `check-og` | `dist/` | imaginea OG sau fotografia `Person.image` nu respectă formatul, mărimea sau textul din config |
| `check-placeholders` | `dist/` | mereu: „cabinet” în afara excepției legale, „doar online”, date GEO în JSON-LD, sedile, contacte fictive (inclusiv „link WhatsApp fictiv” = doar forma placeholderului, `wa.me/` + cifre + `XXXX…`; un mobil românesc real trece); în producție și `[[…]]` |

Convenții care afectează gărzile:

- **Telefonul e opțional: șir gol = fără telefon**, nimic randat. `[[…]]` nu mai e permis în
  `contact.phoneDisplay` / `contact.phoneE164`. Link-urile `tel:` și `wa.me` vin doar din E.164.
- **`reviewsApproved`** (în `src/site.config.ts`) rămâne `false` până la consimțământul scris,
  anonimizare și verificarea Codului deontologic COPSI.
- **Un singur sistem de stiluri:** toate paginile sunt pe `layouts/Site.astro`, cu Tailwind 3.4 +
  autoprefixer (`postcss.config.cjs`) peste `src/styles/site/`. Layout-ul și CSS-ul vechi au fost
  șterse în etapa 2 a portului (`docs/redesign-port-etapa-2.md`, pasul 8).
- **`check-font-coverage`** oprește build-ul dacă un caracter vizibil nu are glifă în fonturile
  site-ului (`src/assets/fonts/site/coverage.json`) sau dacă o pagină nu e pe `Site.astro`.
- **D34:** în producție, cât timp există markere `[[PROVIZORIU: D32 …]]`, `llms.txt` nu poate
  conține „Public: adulți” sau „doar cu adulți”.

### Node.js

Imaginea v3 are implicit Node 22. Proiectul cere Node 24 (`.nvmrc`, `engines`).
v3 citește `.nvmrc`, dar **nu** citește `engines` din `package.json`. Setează
explicit `NODE_VERSION`, ca să nu depindă de detecție.

### Variabile de mediu

Settings → Variables and secrets. Sunt separate pe Production și Preview.

| Variabilă | Production | Preview | Rol |
| --- | --- | --- | --- |
| `NODE_VERSION` | `24` | `24` | versiunea de Node la build |
| `SITE_URL` | `https://psihologroxanabadila.ro` | **nu se setează** | adresa canonică: canonical, og:*, sitemap, robots, llms, JSON-LD |

Setate automat de Cloudflare, folosite de build:

| Variabilă | Valoare | Folosită de |
| --- | --- | --- |
| `CF_PAGES` | `1` | — |
| `CF_PAGES_BRANCH` | branch-ul build-ului | `scripts/build-env.mjs`: `main` = producție (placeholderele `[[…]]` blochează, `/dev/` nu se generează); altceva = preview (avertisment) |
| `CF_PAGES_URL` | URL-ul deployment-ului | `scripts/site-url.mjs`: adresa preview-ului, când `SITE_URL` lipsește |

**Nu seta `PRODUCTION_BUILD`** pe Cloudflare: ar face fiecare preview build de producție.

**Producție fără `SITE_URL` = build oprit**, cu mesajul „SITE_URL lipsește în build-ul
de PRODUCȚIE Cloudflare Pages”. E intenționat: altfel canonical-ul de pe
`psihologroxanabadila.ro` ar indica GitHub Pages.

Nu există secrete de build. Coordonatele de plată nu intră nici aici, nici în repo
(CLAUDE.md, regula 3): le citește doar worker-ul de e-mail, din variabilele lui.

### Branch control (preview-uri)

Settings → Builds → Branch control → Preview branch: **Custom branches**.

| Câmp | Valoare |
| --- | --- |
| Include preview branches | `develop`, `feat/*`, `fix/*`, `chore/*`, `perf/*`, `design/*`, `docs/*` |
| Exclude preview branches | `claude/*` |

Cloudflare filtrează doar după **numele** branch-ului. Nu știe dacă un branch are PR.
„Preview doar pentru `develop` și PR-uri” se obține prin convenție: PR-urile pornesc
din branch-uri cu prefixele de mai sus. Un branch cu prefix inclus primește preview și
fără PR. Branch-urile de lucru `claude/*` nu primesc niciodată.

Preview-urile sunt publice (oricine are URL-ul). Au `X-Robots-Tag: noindex` de la
Cloudflare și din `_headers`. Pentru acces restricționat: Settings → General →
Enable access policy (Cloudflare Access).

## 2. Header-e HTTP (`public/_headers` → `dist/_headers`)

Partea statică stă în `public/_headers`. `scripts/build-headers.mjs` o completează la
build. Rezultatul, pentru producție:

| Cale | Header | Valoare |
| --- | --- | --- |
| `/*` | `Content-Security-Policy` | vezi §3 |
| `/*` | `X-Robots-Tag` | `noindex` (doar cât timp `isLive === false`) |
| `/*` | `Strict-Transport-Security` | `max-age=31536000` |
| `/*` | `X-Content-Type-Options` | `nosniff` |
| `/*` | `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `/*` | `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` |
| `/*` | `X-Frame-Options` | `DENY` |
| `/_astro/*` | `Cache-Control` | `public, max-age=31536000, immutable` |
| `https://:project.pages.dev/*` | `X-Robots-Tag` | `noindex` (duplicat al domeniului propriu) |
| `https://:version.:project.pages.dev/*` | `X-Robots-Tag` | `noindex` (preview-uri) |
| `/dev/*` | `! Content-Security-Policy` | doar în build-urile de preview, unde există `/dev/` |

Paginile HTML păstrează cache-ul implicit Cloudflare
(`public, max-age=0, must-revalidate`): conținutul nou apare imediat după deploy.

### HSTS: `includeSubDomains` se adaugă mai târziu

Acum: `max-age=31536000`, **fără** `includeSubDomains` și **fără** `preload`.

Zona `psihologroxanabadila.ro` va primi subdomeniile Google Workspace (verificare de domeniu,
eventual `mail.`). `includeSubDomains` obligă browserul să folosească HTTPS pe **toate**
subdomeniile timp de un an. Un subdomeniu fără certificat devine inaccesibil, iar
efectul nu se poate retrage înainte de expirare.

**Se adaugă după ce verificarea Google Workspace e completă** și fiecare subdomeniu
răspunde pe HTTPS. Linia devine
`Strict-Transport-Security: max-age=31536000; includeSubDomains`.
`preload` e o decizie separată, practic ireversibilă (lista de preload a browserelor).

## 3. Content-Security-Policy

Construit de `scripts/build-headers.mjs` din ce încarcă site-ul de fapt:

```
default-src 'none';
script-src 'self' 'sha256-…' × 4;
style-src 'self';
img-src 'self';
font-src 'self' data:;
connect-src 'none';
form-action 'self';
base-uri 'none';
object-src 'none';
frame-ancestors 'none';
upgrade-insecure-requests
```

**Scripturi inline (hash sha256, recalculate la fiecare build):**
- clasa `js` (`layouts/Site.astro`, `is:inline`);
- meniul mobil (`components/site/SiteHeader.astro`);
- reveal-ul la scroll (`layouts/Site.astro`).

**Scripturi externe (`script-src 'self'`):** cartonașele de pe homepage
(`components/site/home/CardDeck.astro`), în fișier separat ca HTML-ul homepage-ului să nu
crească (`assetsInlineLimit` din `astro.config.mjs`).

**Ce nu are nevoie de hash:**
- JSON-LD (`application/ld+json`), pentru că nu se execută.

**`font-src data:`:** Vite inlinează ca data URI fișierele sub 4 KB, adică subsetul
latin-ext al Instrument Sans (Caveat și Fraunces italic latin-ext rămân fișiere separate,
prin `assetsInlineLimit`). Nu e un vector de atac relevant.

**Build-ul pică** dacă o pagină din afara `/dev/` are:
- atribut `style="…"`;
- handler `on…="…"`;
- URL `javascript:`;
- o linie de header peste 2000 de caractere (limita Cloudflare).

Toate cele trei sunt blocate de CSP în tăcere în browser. Pagina ar arăta sau s-ar
comporta altfel fără nicio eroare vizibilă.

### Când se schimbă CSP-ul

Orice resursă externă nouă cere o directivă explicită în `scripts/build-headers.mjs`:

| Schimbare | Directivă necesară |
| --- | --- |
| Pagina de programare Google încorporată ca **iframe** | `frame-src https://calendar.google.com` (domeniul exact al paginii de programare) |
| Formular cu `fetch` către Web3Forms | `connect-src https://api.web3forms.com` |
| Formular cu `action` către Web3Forms | `form-action 'self' https://api.web3forms.com` |
| Fonturi, imagini sau scripturi de pe alt domeniu | `font-src` / `img-src` / `script-src` cu acel domeniu |

**Programarea e azi doar un link** (`<a href>`), deci nu cere `frame-src`. Un link
către alt domeniu nu e restricționat de CSP. `frame-src` devine necesar doar dacă
pagina de programare e încorporată în site.

## 4. Adresa site-ului (`SITE_URL`)

Regula (CLAUDE.md, punctul 2): adresa e definită implicit în `src/site.config.ts`
(`urls.origin` + `urls.basePath`), suprascrisă doar de `SITE_URL` la build.

| Build | `SITE_URL` | Adresă rezultată | Sursa |
| --- | --- | --- | --- |
| Cloudflare producție (`main`) | `https://psihologroxanabadila.ro` | `https://psihologroxanabadila.ro/` | `SITE_URL` |
| Cloudflare producție, fără `SITE_URL` | — | **build oprit** | — |
| Cloudflare preview | nesetat | `CF_PAGES_URL`, ex. `https://4f2a9c1e.<proiect>.pages.dev/` | `CF_PAGES_URL` |
| GitHub Pages (Actions) | nesetat | `https://laur2198.github.io/roxana-elena-badila/` | `site.config.ts` |
| Local | nesetat | ca GitHub Pages | `site.config.ts` |

În cod, URL-urile absolute se compun **doar** cu `absoluteUrl()` din `src/lib/url.ts`.
`scripts/check-site-url.mjs` oprește build-ul dacă un URL absolut către site
(canonical, og:*, sitemap, robots, llms, JSON-LD) nu e sub adresa build-ului.

`npm run check` rulează pe un `dist/` existent: dă-i aceleași variabile ca build-ului.

## 5. Mutarea de pe GitHub Pages (când se face)

Nu acum. Ordinea, când `develop` e gata de producție:

1. Proiectul Pages creat cu setările din §1. Primul build de producție pică până
   dispar placeholderele `[[…]]` (garda de producție), ca orice deploy de producție.
2. Domeniul propriu: Pages → Custom domains → `psihologroxanabadila.ro` (și `www.`, cu redirect).
   Necesită serverele de nume mutate pe Cloudflare.
3. Verificare pe `https://psihologroxanabadila.ro`: header-ele din §2, canonical, sitemap.
4. Redirect de pe GitHub Pages: un project site nu poate trimite 301. Se publică acolo
   o pagină cu `<link rel="canonical">` spre domeniul nou, sau se oprește site-ul GitHub
   Pages din Settings → Pages. Decizie separată.
5. Dezactivarea workflow-ului `.github/workflows/deploy.yml`, ca să nu existe două
   surse publice divergente.

## 6. GitHub Pages: protecția environment-ului

`deploy.yml` rulează joburile doar pentru `refs/heads/main`, inclusiv la rularea
manuală (`workflow_dispatch`). Limita: la o rulare manuală, GitHub folosește
`deploy.yml` din branch-ul **ales**. Un branch cu versiunea veche a fișierului (fără
`if`) poate publica în continuare.

Bariera reală e pe server și se setează manual (API-ul nu e accesibil din sesiunile Claude):

Settings → Environments → `github-pages` → **Deployment branches and tags** →
„Selected branches and tags” → adaugă regula `main`.

Cu ea, orice job care cere environment-ul `github-pages` de pe alt branch e respins de
GitHub, indiferent de conținutul workflow-ului.
