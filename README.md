# Roxana Elena Bădilă — site (Astro, static)

Site profesional pentru **Roxana Elena Bădilă** — psiholog clinician (sub supervizare) și
psihoterapeut CBT, Brașov. Construit cu [Astro](https://astro.build) (output static), optimizat
pentru SEO și pentru trafic AI (GEO/AEO): schema JSON-LD, `sitemap`, `robots.txt`, `llms.txt`.

## Cuprins
- [Cerințe](#cerințe)
- [Comenzi](#comenzi)
- [Structura proiectului](#structura-proiectului)
- [Cum adaugi un articol de blog](#cum-adaugi-un-articol-de-blog)
- [Ce trebuie completat (placeholdere)](#ce-trebuie-completat-placeholdere)
- [Conectarea formularului de contact](#conectarea-formularului-de-contact)
- [Deploy](#deploy)
- [Trecere la domeniu propriu](#trecere-la-domeniu-propriu)
- [Checklist Local SEO & taskuri în afara codului](#checklist-local-seo--taskuri-în-afara-codului)

## Cerințe
- Node.js **≥ 18** (recomandat 20+).

## Comenzi
| Comandă             | Ce face                                            |
| ------------------- | -------------------------------------------------- |
| `npm install`       | Instalează dependențele                            |
| `npm run dev`       | Pornește serverul de dezvoltare la `localhost:4321`|
| `npm run build`     | Generează site-ul static în `dist/`                |
| `npm run preview`   | Servește local build-ul din `dist/`                |

## Structura proiectului
```
├─ CLAUDE.md               # regulile permanente ale proiectului
├─ astro.config.mjs        # integrări (sitemap, mdx); adresa vine din site.config.ts
├─ .nvmrc                  # versiunea Node (24)
├─ scripts/
│  └─ check-placeholders.mjs  # gardă de build: oprește build-ul dacă dist/ conține regresii
├─ public/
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
4. `git add`, `git commit`, `git push`. Build-ul (Cloudflare/Netlify) publică automat.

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

Garda de build (`npm run build`) oprește build-ul dacă vreun placeholder ajunge în `dist/`,
deci nu poți publica din greșeală unul necompletat. Verificările stricte de lansare se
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
Site static (`output: 'static'`), output în `dist/`. Deploy curent: **GitHub Pages**
(project site) prin GitHub Actions.

**GitHub Pages (activ):**
1. Workflow-ul `.github/workflows/deploy.yml` rulează la fiecare push în `main`
   (build cu `withastro/action@v3`, publicare cu `actions/deploy-pages@v4`).
2. **Pas manual unic:** în GitHub → **Settings → Pages → Build and deployment →
   Source: „GitHub Actions"** (NU „Deploy from a branch"). Altfel rulează Jekyll.
3. Site-ul apare la `https://laur2198.github.io/roxana-elena-badila/`.

> `public/.nojekyll` dezactivează Jekyll, iar `base: '/roxana-elena-badila'` din
> `astro.config.mjs` face ca toate căile (assets + linkuri) să funcționeze pe subcale.

**Alternativ (Cloudflare Pages / Netlify):** Build command `npm run build`, output `dist`,
Node 18+. Pe aceste platforme site-ul stă în rădăcină ⇒ vezi „Trecere la domeniu propriu"
(fără `base`).

## Trecere la domeniu propriu
Când cabinetul are un domeniu (ex. `roxanabadila.ro`), treci de la project site (cu subcale)
la rădăcina domeniului (fără subcale). Pașii **exacți**:

1. **`src/site.config.ts`** — două linii, în `urls`:
   ```ts
   origin: 'https://roxanabadila.ro',
   basePath: '',
   ```
2. **`public/CNAME`** — creează fișierul cu o singură linie: domeniul, fără `https://` și fără slash:
   ```
   roxanabadila.ro
   ```
   (Astro îl copiază automat în `dist/`, iar GitHub Pages îl folosește ca domeniu propriu.)
3. **GitHub → Settings → Pages → Custom domain** — introdu domeniul și bifează „Enforce HTTPS”.
   Configurează la registrar DNS-ul cerut de GitHub (CNAME spre `laur2198.github.io` sau înregistrările A).
4. `npm run build` local pentru verificare, apoi `git commit` + `git push`. Workflow-ul redeployează.

**Nimic altceva de modificat.** `astro.config.mjs` citește adresa din `site.config.ts`;
`withBase()` devine no-op automat (`import.meta.env.BASE_URL` ajunge `/`); `robots.txt` și
`llms.txt` sunt rute generate și își recompun singure URL-urile.

> Verificare rapidă după build: în `dist/index.html`, căile de assets încep cu `/_astro/...`
> (fără `/roxana-elena-badila`), iar `canonical`/sitemap arată domeniul propriu.

## Checklist Local SEO & taskuri în afara codului
Acestea **nu** se rezolvă din cod, dar aduc cei mai mulți clienți:

- [ ] **Google Business Profile** — creează/revendică, categorie „Psiholog", adresă/program/telefon,
      poze, link site. (Cel mai mare impact pentru „psiholog Brașov".)
- [ ] **Google Search Console** — verifică domeniul, trimite `sitemap-index.xml`.
- [ ] **Bing Webmaster Tools** — contează tot mai mult pentru AI/Copilot.
- [ ] **NAP consistent** (Nume-Adresă-Telefon identic) pe site, GBP și toate directoarele.
- [ ] Profil COPSI + directoare psihologi (ex. la-psiholog.ro) pentru backlink-uri și consistență.

### Realism (de comunicat clientului)
- Domeniu nou ⇒ 3–6 luni până la organic relevant.
- Pentru „psiholog Brașov", Google Business Profile (harta/local pack) bate blogul.
- Conținut de sănătate = YMYL ⇒ E-E-A-T strict: autor cu credențiale, ton prudent, fără promisiuni
  de „vindecare", fără testimoniale false, disclaimer informativ pe articole.
