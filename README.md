# Roxana Elena Bădilă — site (Astro, static)

Site profesional pentru **Roxana Elena Bădilă** — psiholog clinician și psihoterapeut CBT, în
supervizare (Registrul Unic COPSI, atestat 34335); ședințe online, de oriunde (publicul principal e diaspora); față în față în Brașov, ocazional, la cerere. Construit cu [Astro](https://astro.build) (output static), optimizat
pentru SEO și pentru trafic AI (GEO/AEO): schema JSON-LD, `sitemap`, `robots.txt`, `llms.txt`.

## Cuprins
- [Cerințe](#cerințe)
- [Comenzi](#comenzi)
- [Structura proiectului](#structura-proiectului)
- [Cum adaugi un articol de blog](#cum-adaugi-un-articol-de-blog)
- [Ce trebuie completat (placeholdere)](#ce-trebuie-completat-placeholdere)
- [Formularul de contact](#formularul-de-contact)
- [Deploy](#deploy)
- [Adresa site-ului (`SITE_URL`)](#adresa-site-ului-site_url)
- [Mutarea pe domeniul propriu](#mutarea-pe-domeniul-propriu)
- [Checklist SEO & taskuri în afara codului](#checklist-seo--taskuri-în-afara-codului)

## Cerințe
- Node.js **24** (`.nvmrc`, `engines` din `package.json`). Pe Cloudflare Pages se setează
  explicit `NODE_VERSION=24`: imaginea de build are implicit Node 22.

## Comenzi
| Comandă             | Ce face                                            |
| ------------------- | -------------------------------------------------- |
| `npm install`       | Instalează dependențele                            |
| `npm run dev`       | Pornește serverul de dezvoltare la `localhost:4321`|
| `npm run build`     | `dist/` + `_headers` (CSP) + verificările de build |
| `npm run check`     | Doar verificările, pe un `dist/` existent          |
| `npm run preview`   | Servește local build-ul din `dist/`                |

`npm run build` rulează, în ordine: `astro build` → `build-headers` → `check-site-url` →
`check-font-coverage` → `check-placeholders`. Oricare pică, build-ul (și deploy-ul) se oprește.
Variante și variabile: tabelul „Comenzi” din [CLAUDE.md](CLAUDE.md).

## Structura proiectului
```
├─ CLAUDE.md               # regulile permanente ale proiectului
├─ astro.config.mjs        # integrări (sitemap, mdx); adresa: site.config.ts sau SITE_URL
├─ .nvmrc                  # versiunea Node (24)
├─ .github/workflows/deploy.yml  # GitHub Pages (temporar), doar din main
├─ docs/cloudflare-pages.md      # setările exacte ale proiectului Cloudflare Pages
├─ scripts/
│  ├─ build-env.mjs           # „e build de producție?” (CF_PAGES_BRANCH=main, deploy.yml, PRODUCTION_BUILD)
│  ├─ site-url.mjs            # adresa build-ului: SITE_URL > CF_PAGES_URL (preview) > site.config.ts
│  ├─ build-headers.mjs       # completează dist/_headers cu CSP-ul (hash-uri sha256) și noindex
│  ├─ check-site-url.mjs      # toate URL-urile absolute indică adresa build-ului
│  ├─ check-font-coverage.mjs # fiecare caracter din pagini are glifă în fonturile web
│  └─ check-placeholders.mjs  # gardă de build: oprește build-ul dacă dist/ conține regresii
├─ public/
│  ├─ _headers             # header-e Cloudflare Pages (partea statică)
│  ├─ favicon.svg
│  └─ images/              # imagini (portret, blog, OG) — de adăugat
├─ src/
│  ├─ site.config.ts       # ⚙️ SURSA UNICĂ DE ADEVĂR
│  ├─ consts.ts            # servicii + navigație
│  ├─ content.config.ts    # schema zod pentru blog
│  ├─ styles/global.css    # tokens + componente (portate din design-reference.html, șters)
│  ├─ components/          # Header, Footer, SEO, JsonLd, Icon, Faq, Breadcrumbs, ContactCta
│  ├─ layouts/Base.astro   # layout global (head, schema globală, reveal)
│  ├─ lib/                 # schema.ts (JSON-LD), services-content.ts, reading-time.ts, url.ts
│  ├─ content/blog/*.md    # articolele de blog
│  └─ pages/               # rutele site-ului
│     ├─ robots.txt.ts     # robots.txt generat, controlat de isLive
│     └─ llms.txt.ts       # rezumat pentru modelele AI (GEO/AEO), generat
└─ README.md
```

> **Sursa unică de adevăr:** tot ce ține de date variabile — identitate, contact, credențiale,
> prețuri, programare, adresa site-ului, `isLive` — se editează într-un singur loc:
> **`src/site.config.ts`**. `astro.config.mjs` importă de acolo, nu invers.
> Singura excepție: adresa site-ului e acolo doar **implicit** și o suprascrie `SITE_URL`
> la build (vezi [Adresa site-ului](#adresa-site-ului-site_url)).
> `robots.txt` și `llms.txt` sunt rute generate, deci nu conțin URL-uri hardcodate.
>
> **Datele bancare nu intră în acest fișier și nici în repo.** Vezi `CLAUDE.md`.

## Cum adaugi un articol de blog
1. Creează un fișier nou în `src/content/blog/`, de exemplu `burnout-semne-si-cauze.md`.
   Numele fișierului devine slug-ul URL-ului: `/blog/burnout-semne-si-cauze`.
   (Folosește slug fără diacritice: `sedinte`, nu `ședințe`.)
2. Adaugă frontmatter-ul la început:
   ```yaml
   ---
   title: "Burnout: semne, cauze și ce poți face"
   description: "Rezumat de 150–160 de caractere pentru Google și rețele sociale."
   publishDate: 2026-06-20
   updatedDate: 2026-06-20        # opțional
   author: "Roxana Elena Bădilă"
   category: "Stres"
   tags: ["burnout", "stres"]
   cover: "/images/blog/burnout.webp"   # opțional
   draft: false                    # true = ascuns din producție
   faq:                            # opțional → generează blocuri FAQ + schema FAQPage
     - q: "Care sunt primele semne de burnout?"
       a: "Răspuns scurt și factual."
   ---
   ```
   > ⚠️ În interiorul valorilor între ghilimele duble `"..."` **nu** folosi ghilimele drepte `"`.
   > Pentru citate în text folosește `„...”` (ghilimele românești).
3. Scrie conținutul în Markdown sub frontmatter. Folosește titluri `##` (apar automat în cuprins).
4. `git add`, `git commit`, `git push` pe un branch de lucru. Preview-ul Cloudflare apare automat
   (vezi [Deploy](#deploy)); în producție ajunge abia după merge în `main`.

Articolele cu `draft: false` apar pe `/blog`, în „articole recente" de pe homepage și
generează automat: meta tags, schema `Article`, breadcrumb, timp de citire și (dacă există `faq`)
schema `FAQPage`.

## Ce trebuie completat (placeholdere)
Toate placeholderele `[[...]]` sunt într-un singur fișier: **`src/site.config.ts`** —
`contact` (telefon, e-mail, WhatsApp), `professional` (cod COPSI, număr atestat, supervizor),
`booking` (URL calendar). Plus `commercial`, unde prețurile sunt `null`.

**Datele bancare nu se completează aici și nu intră în repo.** Se transmit privat, din
variabile de mediu. Vezi [CLAUDE.md](CLAUDE.md), regula 3.

De adăugat separat, în **`public/images/`**: portret pentru hero și `/despre` (înlocuiesc
casetele placeholder), imagine OG reală, covere de blog. Fără imagini de stock — regula 7.

Garda de build (`npm run build`) oprește build-ul de **producție** dacă vreun placeholder
ajunge în `dist/`, deci nu poți publica din greșeală unul necompletat. Local și pe preview-uri,
placeholderele apar doar ca avertisment. Verificările stricte de lansare se
activează când treci `isLive` pe `true`.

## Formularul de contact
**Nu există momentan.** Formularul Web3Forms a fost eliminat: rula cu `access_key` necompletată,
deci eșua la fiecare trimitere. Pagina `/contact` afișează în schimb un bloc factual care spune
că programările se deschid în curând.

Când se reintroduce, ține cont de **regula 6 din [CLAUDE.md](CLAUDE.md)**: mesajele către un
psihoterapeut pot conține date de sănătate (GDPR art. 9), deci nimic nu se stochează — fără
bază de date, fără log-uri cu conținutul mesajelor, fără analytics pe câmpuri, fără terți care
rețin submisiile.

## Deploy
Site static (`output: 'static'`), output în `dist/`.

| Mediu | Unde | Se publică la | Stare |
| --- | --- | --- | --- |
| **Producție** | Cloudflare Pages → `https://psihologroxanabadila.ro` | push pe `main` | pregătit; activ după mutarea serverelor de nume |
| **Preview** | Cloudflare Pages → `https://<hash>.<proiect>.pages.dev`, plus alias `https://<branch>.<proiect>.pages.dev` | push pe `develop`, `feat/*`, `fix/*`, `chore/*`, `perf/*`, `design/*`, `docs/*` | idem |
| **Temporar** | GitHub Pages → `https://laur2198.github.io/roxana-elena-badila/` | push pe `main` (`.github/workflows/deploy.yml`) | activ până la mutarea domeniului |

`main` rămâne neschimbat până la lansare. Munca curentă se integrează în `develop`, care are
preview, dar nu ajunge în producție. Build-ul de producție (de pe oricare platformă) pică cât
timp există placeholdere `[[…]]`.

### Cloudflare Pages (producție și preview-uri)
Setările exacte (build command, output, Node, variabile, branch control, header-e):
**[docs/cloudflare-pages.md](docs/cloudflare-pages.md)**. Pe scurt:

- Build command `npm run build`, output `dist`, build system v3, production branch `main`.
- Variabile: `NODE_VERSION=24` pe ambele medii; `SITE_URL=https://psihologroxanabadila.ro` **doar pe
  Production**. Producția fără `SITE_URL` oprește build-ul, intenționat.
- Branch control: preview doar pentru branch-urile din tabelul de mai sus; `claude/*` exclus.
  Cloudflare filtrează după nume, nu după existența unui PR.
- `public/_headers` + `scripts/build-headers.mjs`: CSP strict cu hash-uri generate la build,
  HSTS, cache `immutable` pe `/_astro/*`, `noindex` pe `*.pages.dev` și pe tot site-ul cât timp
  `isLive === false`.
- Preview-urile sunt publice (oricine are URL-ul), dar neindexabile.

### GitHub Pages (temporar)
1. `.github/workflows/deploy.yml` rulează la push în `main` și la rulare manuală. Joburile
   rulează **doar** pentru `refs/heads/main`: pornit manual de pe alt branch, nu publică nimic.
2. Settings → Pages → Build and deployment → Source: **„GitHub Actions”** (nu „Deploy from a
   branch”; altfel rulează Jekyll).
3. Settings → Environments → `github-pages` → Deployment branches: **doar `main`**. E bariera
   de pe server: protejează și față de branch-urile cu o versiune veche a workflow-ului.
4. Fără domeniu propriu pe GitHub Pages: domeniul se leagă de Cloudflare Pages. GitHub Pages
   rămâne pe adresa `github.io` până se oprește.

> `public/.nojekyll` dezactivează Jekyll. Subcalea `/roxana-elena-badila` vine din valoarea
> implicită din `site.config.ts` (`basePath`); `withBase()` o aplică pe toate linkurile.

## Adresa site-ului (`SITE_URL`)
Implicit în `src/site.config.ts` (`urls.origin` + `urls.basePath`), suprascrisă doar de
variabila de mediu `SITE_URL` la build ([CLAUDE.md](CLAUDE.md), regula 2).
Regulile stau în `scripts/site-url.mjs`:

| Build | `SITE_URL` | Adresa rezultată |
| --- | --- | --- |
| Cloudflare, producție (`main`) | `https://psihologroxanabadila.ro` | `https://psihologroxanabadila.ro/` |
| Cloudflare, producție, fără `SITE_URL` | — | **build oprit** |
| Cloudflare, preview | nesetat | URL-ul deployment-ului (`CF_PAGES_URL`) |
| GitHub Pages / local | nesetat | `https://laur2198.github.io/roxana-elena-badila/` |

Canonical, `og:*`, JSON-LD, sitemap, `robots.txt` și `llms.txt` se compun cu `absoluteUrl()`
din `src/lib/url.ts`; nu folosi `siteConfig.urls.origin` direct. `check-site-url` oprește
build-ul dacă vreun URL absolut al site-ului iese de sub adresa build-ului.

Verificare locală a unui mod:
```bash
CF_PAGES=1 CF_PAGES_BRANCH=develop CF_PAGES_URL=https://test.exemplu.pages.dev npm run build
```

## Mutarea pe domeniul propriu
Domeniul `psihologroxanabadila.ro` se leagă de **Cloudflare Pages**, nu de GitHub Pages. În repo nu
se schimbă nimic: nici `site.config.ts`, nici fișiere noi. Adresa vine din `SITE_URL`.

1. Zona `psihologroxanabadila.ro` în contul Cloudflare, cu serverele de nume mutate pe Cloudflare.
2. Proiectul Pages creat cu setările din [docs/cloudflare-pages.md](docs/cloudflare-pages.md).
3. Pages → Custom domains → `psihologroxanabadila.ro` (și `www.`, cu redirect spre domeniul principal).
4. Verificare pe domeniu: `curl -I https://psihologroxanabadila.ro/` arată CSP, HSTS și `x-robots-tag`;
   canonical-ul și sitemap-ul indică `psihologroxanabadila.ro`.
5. GitHub Pages se oprește (Settings → Pages) și se dezactivează `deploy.yml`, ca să nu existe
   două surse publice divergente.
6. După verificarea Google Workspace: `includeSubDomains` în HSTS (`public/_headers`).

> GitHub Pages nu poate trimite redirect 301 de pe `github.io` spre domeniul nou. Cât timp
> rulează în paralel, ambele adrese au `noindex` (`isLive === false`).

## Checklist SEO & taskuri în afara codului
Practica e **online pe primul loc**; față în față în Brașov doar ocazional, la cerere, într-un spațiu închiriat ([CLAUDE.md](CLAUDE.md), regula 1). Ce urmează nu se rezolvă din
cod, dar contează pentru vizibilitate:

- [ ] **Google Search Console** — verifică domeniul `psihologroxanabadila.ro` (după mutarea pe Cloudflare
      Pages) și trimite `sitemap-index.xml`.
- [ ] **Bing Webmaster Tools** — contează tot mai mult pentru căutarea AI (Copilot).
- [ ] **Registrul Unic COPSI** — profilul public e sursa externă verificabilă a titulaturii și a
      atestatului (34335); `/despre` trimite la el.
- [ ] **Directoare de psihologi** care listează explicit ședințele online, cu aceeași titulatură
      ca pe site (`identity.credentialShort`) și link spre site.
- [ ] **Brașovul doar pentru ședințele față în față:** „Online, de oriunde ai fi — inclusiv din
      afara țării. Față în față în Brașov, la cerere.” Publicul principal e diaspora: fără „pentru
      adulți din Brașov” în H1 și în texte; „Brașov” poate rămâne în `<title>` (SEO). Niciodată
      „la cabinet”, adresă sau hartă.

> **GBP nu, cât timp ședințele fizice sunt ocazionale în spațiu închiriat. Se reevaluează dacă apare un spațiu fix.**
> Un profil Google Business Profile cere o adresă unde se primesc clienți; un spațiu închiriat
> ocazional, cu adresă variabilă, nu îndeplinește condiția și ar contrazice site-ul.

### Realism (de comunicat clientului)
- Domeniu nou ⇒ 3–6 luni până la organic relevant.
- Fără Google Business Profile, căutările locale de tipul „psiholog Brașov” sunt dominate de
  profilurile cu adresă (local pack). Site-ul concurează pe „psihoterapie online”, pe întrebări
  și pe articole, unde contează conținutul, nu harta.
- Conținut de sănătate = YMYL ⇒ E-E-A-T strict: autor cu credențiale verificabile (registrul
  COPSI), ton prudent, fără promisiuni de „vindecare”, fără testimoniale false, disclaimer
  informativ pe articole.
