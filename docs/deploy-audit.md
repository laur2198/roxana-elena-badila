# Audit de deploy — GitHub Pages vs Cloudflare Pages

Data: 15 decembrie 2026 · Doar citire: nicio modificare în cod, configurație sau setări.
Stare la audit: `origin/main` = `da8a16b`, `origin/develop` = `34c9413`.

---

## 1. Workflow-uri (`.github/workflows/`)

Toate cele 10 branch-uri remote conțin **un singur** workflow: `deploy.yml`.

| Workflow | Fișier | Declanșare | Ce face | Unde publică |
| --- | --- | --- | --- | --- |
| „Deploy to GitHub Pages” | `.github/workflows/deploy.yml` | `push` pe `main` + `workflow_dispatch` | build cu `withastro/action@v3` (rulează `npm run build`), deploy cu `actions/deploy-pages@v4` | environment `github-pages` → `https://laur2198.github.io/roxana-elena-badila/` |
| „pages-build-deployment” | `dynamic/pages/pages-build-deployment` (nu e în repo) | eveniment `dynamic`, la push | builderul Jekyll legacy al GitHub Pages | nimic: **eșuează la fiecare rulare** |

Diferența `deploy.yml` între `main` și `develop`: doar `with: node-version: 24` și comentarii (7+/3−).
Pe `main` acțiunea folosește versiunea implicită de Node.

Rulări reușite ale „Deploy to GitHub Pages”, toate de pe `main`:

| Commit | Data |
| --- | --- |
| `da8a16b` („Add files via upload”) | 15 dec. 2026, 10:47 |
| `162e42c` | 4 aug. 2026 |
| `1b6d1a1`, `2dfe50b` | 20 iun. 2026 |

„pages build and deployment” a eșuat la fiecare declanșare, inclusiv o dată pe `claude/laughing-lamport-e440co`.
Pe commit-urile de pe `develop` (`34c9413`, `10f50d5`) nu există niciun check sau status: workflow-ul nu pornește în afara lui `main`.

**Deployments (API):** un singur environment, `github-pages`, cu 4 deployments, toate de pe `main`.
Ultimul: `da8a16b`, `success`, `environment_url = https://laur2198.github.io/roxana-elena-badila/`.

Nu am putut citi: `repos/…/pages` (sursa configurată în Settings → Pages, domeniul propriu, HTTPS enforce), `/environments` (reguli de protecție) și `/hooks` (webhook-uri, de exemplu Cloudflare).
Proxy-ul sesiunii a răspuns 403 la toate trei. Lipsa unui webhook Cloudflare **nu** e deci verificată direct prin API; e dedusă din absența oricărui check sau status Cloudflare pe commit-uri (vezi §5).

## 2. `wrangler.toml`, `_headers`, `_redirects`

```
git log --all --diff-filter=AD -- '*_headers' wrangler.toml '*_redirects' 'wrangler.*'
```

**Niciun rezultat.** Niciun commit, de pe niciun branch, nu a adăugat sau șters vreodată aceste fișiere. Nu există nici în working tree.
Niciun mesaj de commit nu menționează `cloudflare`, `wrangler`, `pages.dev`, `_headers` sau `immutable`.

Ce spune documentația din repo despre deploy:

| Sursă | Text |
| --- | --- |
| `README.md` (pe `main`, l. 101–106) | „Deploy curent: **GitHub Pages**” · „GitHub Pages (activ)” |
| `README.md` l. 114 | „**Alternativ** (Cloudflare Pages / Netlify): Build command `npm run build`, output `dist`” |
| `README.md` l. 76 | „Build-ul (Cloudflare/Netlify) publică automat.” — inconsecvent cu l. 101, rest dintr-o versiune anterioară |
| `docs/audit-initial.md` l. 52 | „nu există wrangler.toml… Nicio urmă de Cloudflare” |
| `CLAUDE.md` | listează `CF_PAGES_BRANCH=main` ca semnal de producție, alături de workflow-ul GitHub Actions |

**Varianta „documentată” în repo e GitHub Pages, nu Cloudflare Pages.**
O migrare pe Cloudflare cu `wrangler.toml` și `_headers` cu cache `immutable` nu e descrisă nicăieri în repo. Dacă există, e în afara lui (notițe, dashboard Cloudflare, altă conversație).
Singura urmă de Cloudflare în cod e `CF_PAGES_BRANCH` din `scripts/build-env.mjs`, pusă preventiv.

## 3. URL-uri care servesc site-ul

Rețeaua sesiunii a fost extinsă **doar** cu `laur2198.github.io` (mediu cloud personal, aprobat prin card).
`roxana-elena-badila.pages.dev` și domeniul dat atunci ca exemplu în README au fost refuzate de proxy înainte de extindere. Nu le-am cerut pentru că nimic din repo sau din API nu indică faptul că ar servi site-ul.
Corecție 16.12.2026: acel domeniu-exemplu nu e al nostru; domeniul de producție e `psihologroxanabadila.ro`.
**Nu sunt verificate.** Dacă există un proiect Cloudflare Pages, starea lui se vede doar din dashboard-ul Cloudflare.

### `https://laur2198.github.io/roxana-elena-badila/`

```
curl -sSI https://laur2198.github.io/roxana-elena-badila/
```

| Resursă | Status | Header-e relevante |
| --- | --- | --- |
| `/` | **200** (fără redirect) | `server: GitHub.com` · `cache-control: max-age=600` · `expires` · `etag: "6b211ae2-4e0a"` · `last-modified: Tue, 15 Dec 2026 10:48:02 GMT` · `via: 1.1 varnish` · `x-served-by: cache-chi-…` · `x-cache: MISS` · `x-github-request-id` · `strict-transport-security: max-age=31556952` · `access-control-allow-origin: *` |
| `/robots.txt` | 200 | idem, `content-type: text/plain` |
| `/sitemap-index.xml` | 200 | idem |
| `/despre/` | 200 | idem |
| `/_astro/_slug_.Gfn1LvKN.css` | 200 | **`cache-control: max-age=600`**: asset cu hash, fără `immutable` |
| `/_astro/` | 404 | — |
| `https://laur2198.github.io/` | 404 | nu există user site |

Absente pe toate răspunsurile: **`x-robots-tag`**, **`cf-ray`** / `cf-cache-status` (nimic nu trece prin Cloudflare), `content-security-policy`, `x-content-type-options`, `referrer-policy`, `permissions-policy`.
GitHub Pages nu permite header-e custom, deci nu pot fi adăugate pe platforma actuală.

**Conținutul servit:**

| Ce | Valoare |
| --- | --- |
| `<meta name="robots">` | `noindex, nofollow` — **prezent** |
| `<title>` | „Roxana Elena Bădilă · Psiholog & Psihoterapeut CBT Brașov” |
| H1 | „Un spațiu sigur, în care nespusul își găsește numele.” (versiunea veche) |
| Fonturi | **Google Fonts e încă referit** (1 apariție) |
| `theme-color` | `#5B7468` |
| `robots.txt` | comentariu „Site nepublicat (isLive === false în src/consts.ts)”, `Allow: /`, sitemap pe github.io |

Protecția împotriva indexării se bazează doar pe `meta robots`. `robots.txt` permite crawl-ul, ceea ce e corect: altfel crawler-ul nu ar vedea `noindex`.
Nu există `x-robots-tag` ca a doua barieră, deci fișierele non-HTML (XML, PDF, imagini) nu au nicio directivă.

## 4. Variabilele de producție ale gărzii

**Pe `develop`**, sursa unică e `scripts/build-env.mjs`:

```js
env.CF_PAGES_BRANCH === 'main' ||
(env.GITHUB_ACTIONS === 'true' && /deploy/i.test(env.GITHUB_WORKFLOW || '')) ||
env.PRODUCTION_BUILD === '1'
```

| Variabilă | Cine o setează | Se aplică azi? |
| --- | --- | --- |
| `CF_PAGES_BRANCH=main` | Cloudflare Pages, automat, la build-ul branch-ului de producție | **Nu, nicăieri**: nu există proiect Cloudflare Pages legat de repo (§5) |
| `GITHUB_ACTIONS=true` + `GITHUB_WORKFLOW` ~ `/deploy/i` | GitHub Actions; `GITHUB_WORKFLOW` = numele workflow-ului, „Deploy to GitHub Pages” | Da, în `deploy.yml`: la push pe `main` **și** la `workflow_dispatch` de pe orice branch (un dispatch manual de pe `develop` ar rula tot garda de producție) |
| `PRODUCTION_BUILD=1` | manual | doar local sau explicit |
| `GITHUB_REF_NAME` | GitHub Actions | doar în mesajul de eroare, nu în decizie |

**Pe `main` — constatare importantă:** nu există nicio gardă.
`main` nu are directorul `scripts/`, iar `package.json` are `"build": "astro build"`.
Deploy-ul de producție de azi publică **fără** verificarea de placeholdere, sedile, Google Fonts, adrese sau IBAN, și fără verificarea de acoperire a fonturilor.
Comentariul din `deploy.yml` de pe `develop` („Acțiunea rulează `npm run build`, care include scripts/check-placeholders.mjs”) devine adevărat abia când `develop` ajunge pe `main`.

## 5. Concluzie

**Unde e publicat site-ul azi:** exclusiv pe **GitHub Pages**, la `https://laur2198.github.io/roxana-elena-badila/`, din `main` (`da8a16b`).
Aceeași concluzie reiese din patru surse independente:
- singurul environment de deployment e `github-pages`;
- singurele check-uri sunt `github-actions`;
- header-ele sunt `server: GitHub.com` + varnish, fără `cf-ray`;
- `astro.config.mjs` de pe `main` are `site: https://laur2198.github.io`, `base: /roxana-elena-badila` și niciun `public/CNAME`.

**Deploy-uri în paralel:** niciun deploy Cloudflare Pages detectabil:
- niciun check sau status Cloudflare pe niciun commit;
- niciun environment în afară de `github-pages`;
- nicio configurație în istoric.

Un proiect Cloudflare Pages conectat la repo prin integrarea Git ar lăsa un check sau status pe fiecare commit. Lipsa lui e un indiciu puternic, dar nu o dovadă: un proiect cu upload direct prin `wrangler pages deploy` din altă parte nu lasă urme în repo.
Singura „paralelă” reală e builderul legacy **„pages-build-deployment”**, care rulează și eșuează la fiecare push. E zgomot inofensiv, dar înseamnă că sursa din Settings → Pages nu e (sau n-a fost mereu) setată exclusiv pe „GitHub Actions”. Nu am putut verifica, din cauza 403 pe `/pages`.

**Ce e publicat e vechi:** `main` e cu **41 de commit-uri** în urma lui `develop`. Pe `main` există un singur commit care nu e pe `develop`: `da8a16b`, cu fișierele urcate la rădăcină; curățenia lui e în PR #1, încă deschis.
Toată munca din sesiunile recente nu e live: tipografie, LCP, meniul mobil, homepage-ul editorial, fonturile self-hosted, cartonașele, garda.

**Ce lipsește față de varianta Cloudflare (dacă asta e ținta):**
1. proiectul Cloudflare Pages, adică integrarea Git sau un workflow cu `wrangler pages deploy`;
2. `wrangler.toml`: opțional pentru Pages cu integrare Git, necesar doar pentru deploy prin Wrangler sau Workers;
3. `public/_headers`: `Cache-Control: public, max-age=31536000, immutable` pe `/_astro/*` (azi `max-age=600`), `X-Robots-Tag: noindex` cât timp `isLive = false`, plus CSP, `X-Content-Type-Options`, `Referrer-Policy`;
4. domeniul: `*.pages.dev` sau un domeniu propriu, cu `urls.origin` + `urls.basePath` actualizate în `site.config.ts` (pe Cloudflare, `basePath` devine probabil gol);
5. dezactivarea deploy-ului GitHub Pages, ca să nu rămână două surse publice cu conținut divergent (conținut duplicat, alt canonical).

**Ce lipsește față de varianta GitHub Pages documentată (cea reală):**
1. promovarea `develop` → `main`, după merge-ul PR #1;
2. sursa din Settings → Pages confirmată pe „GitHub Actions”, ca să dispară „pages-build-deployment”;
3. acceptarea limitelor platformei: fără header-e custom, deci fără `immutable`, `x-robots-tag` sau CSP prin header (CSP rămâne doar prin `<meta>`).

**Contradicția cu premisa:** documentația din repo **nu** descrie o migrare pe Cloudflare cu `wrangler.toml` și `_headers` `immutable`. Dacă decizia a fost luată, ea nu e consemnată în repo, iar `README.md` l. 76 și 114 rămân ambigue.
