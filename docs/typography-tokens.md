# Token-uri tipografice și de spațiere — studiu design 14 dec. 2026

**Branch:** `design/typography-tokens`, creat din `origin/develop` (`d8867b1`).
**Stare:** PAS 1 (inventar) încheiat. Implementarea așteaptă confirmarea deciziilor din §8.

---

## 0. Abateri de context față de prompt (măsurate)

| Promptul spune | Realitatea din repo | Impact |
| --- | --- | --- |
| Deploy pe Cloudflare Pages | `.github/workflows/deploy.yml` → **GitHub Pages**, la push în `main`. Nu există `wrangler.*`. | Niciunul pentru task. Doar notat. |
| Branch activ `develop` | Checkout-ul local avea doar `main`. `develop` există pe remote, la `d8867b1`. Am pornit din `origin/develop`. | — |
| „Nu redeschide alegerea paletei” | Paleta din repo e **sage + crem**, cu `--sage-deep #4F655A` ca accent. Nu există fucsia, roz pal sau verde închis pentru text. Token-urile din prompt **introduc o paletă nouă**. | Trebuie stabilită corespondența celor 14 token-uri de culoare existente → §8.1 |
| „Secțiuni cu fundal salvie deschis sau roz pal” | Nu există niciuna. Fundalurile alternante sunt `--cream-2 #EFEAE1` (bej). | §5, §8.2 |
| „ă/â/î sunt în latin” | **â/î/Â/Î** sunt în `latin`. **ă/Ă** (U+0103/U+0102) sunt în **`latin-ext`**, împreună cu ș/ț. | Planul nu se schimbă (se iau ambele subseturi). Orice pagină în română încarcă însă `latin-ext`. |
| „149 KB, fișierul variabil italic” | 149 720 B = `fraunces-latin-full-italic` (4 axe, doar latin). Sursa reală, `standard-italic` latin + latin-ext, are **152 560 B**. | Concluzia rămâne valabilă (§2.3). |
| `--measure:30em` ≈ 70 car./rând; ~44 la 390px | Măsurat: **65,5** la 1440px și **41,5** la 390px. `65ch` dă **89,6**, nu 95. | §8.5 |
| Node | Containerul are Node v22.23.5; `engines` cere `>=24`. Build-ul trece pe 22. | Notat. |

---

## 1. Fișiere de stil și token-uri

Ordinea de import este [Base.astro:2-3](../src/layouts/Base.astro#L2): `tokens.css`, apoi `global.css`.
`tokens.css` declară `@layer tokens, base, components, utilities;`. `global.css` nu e pus în niciun layer.

**[src/styles/tokens.css](../src/styles/tokens.css)** (singurul loc cu token-uri):

| Grup | Linii | Conținut |
| --- | --- | --- |
| Paletă | 22-33 | `--sage #708E79`, `--sage-deep #4F655A`, `--sage-hover #627D6B`, `--sage-soft rgba(124,152,133,.14)`, `--cream #F7F4EF`, `--cream-2 #EFEAE1`, `--ink #2E2E2E`, `--ink-soft #5A5A55`, `--white`, `--line rgba(91,116,104,.14)` |
| Culori derivate | 37-49 | `--c-nav-bg`, `--c-badge-bg`, `--c-ghost-border`, `--c-footer-text #E9EFE9`, `--c-footer-muted #D4DFD6`, `--c-footer-line`, `--c-error`, `--c-error-bg`, 4× `--c-photo-*` |
| Familii | 56-57 | `--font-display: 'Fraunces', Georgia, serif` · `--font-body: 'Inter', system-ui, -apple-system, sans-serif` |
| Scală | 64-74 | 11 trepte: `--fs-overline .75rem` · `--fs-caption .85rem` · `--fs-sm .92rem` · `--fs-base .97rem` · `--fs-md 1.05rem` · `--fs-lg 1.18rem` · `--fs-xl 1.3rem` · `--fs-2xl 1.5rem` · `--fs-h2 clamp(1.85rem,1.2rem+2.2vw,2.3rem)` · `--fs-h1 clamp(1.85rem,1.1rem+3.6vw,3.25rem)` · `--fs-numeral 2.4rem` |
| Raze | 80-86 | `--radius-pill 999px`, `--radius-full 50%`, `--radius-lg 24px`, `--radius 18px`, `--radius-sm 14px`, `--radius-xs 11px`, `--radius-chip 6px` |
| Umbre | 89-90 | `--shadow`, `--shadow-soft` |
| Mișcare | 95-98 | `--dur-fast/base/slow`, `--ease` |
| Layout | 101-104 | `--layout-max 1100px`, `--layout-narrow 760px`, `--layout-gutter 56px`, `--layout-nav-h 76px` |
| **Line-height** | — | **Nu există token-uri.** Sunt 10 valori literale în `global.css` (§3). |
| **Spațiere** | — | **Nu există token-uri.** Valorile sunt literale pe grila de 8px, în **135** declarații `padding`/`margin`/`gap` din `global.css`. |

**[src/styles/global.css](../src/styles/global.css)** conține regulile de bază și toate componentele. Nu există `<style>` în componente, cu excepția paginii de dezvoltare [`src/pages/dev/tokens.astro:186`](../src/pages/dev/tokens.astro#L186).

---

## 2. Încărcarea fonturilor

### 2.1 Starea actuală: CDN Google Fonts

[Base.astro:50-55](../src/layouts/Base.astro#L50):

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
```

- **Fraunces:** axa opsz 9–144. Drept la 400, 500 și 600. **Italic doar la 400.** `display=swap`.
- **Inter:** 400, 500, 600. Fără italic.
- **Subseturi:** le alege Google prin `unicode-range`. Nu există `<link rel="preload">`.
- Nu există fișiere de font self-hosted în repo.

**Măsurat din rețea** (Playwright + CDP `Network.loadingFinished.encodedDataLength`):

| Pagină | Fișiere | Total transferat |
| --- | --- | --- |
| Homepage (390 și 1440) | 6: Inter latin 49 147 · Inter latin-ext 85 943 · Fraunces drept latin 68 159 + latin-ext 60 251 · Fraunces italic 38 239 + 42 767 | **344 506 B (336,4 KiB)** |
| Articol CBT | 4 (fără italic) | **263 500 B** |

Lipsește din total foaia CSS de la `fonts.googleapis.com`, care blochează randarea.

### 2.2 Fișierele sursă propuse (`@fontsource-variable/*@5.3.2`, inspectate cu fonttools 4.69.1)

| Fișier | Bytes | Axe (min, default, max) | Diacritice prezente |
| --- | --- | --- | --- |
| fraunces-latin-standard-normal | 67 380 | opsz 9-9-144, wght 100-900-900 | U+00C2 U+00E2 U+00CE U+00EE |
| fraunces-latin-ext-standard-normal | 59 472 | idem | U+0218 U+0219 U+021A U+021B U+0102 U+0103 |
| fraunces-latin-standard-italic | 81 544 | idem | Â â Î î |
| fraunces-latin-ext-standard-italic | 71 016 | idem | Ș ș Ț ț Ă ă |
| inter-latin-wght-normal | 48 368 | wght 100-400-900 | Â â Î î |
| inter-latin-ext-wght-normal | 85 164 | idem | Ș ș Ț ț Ă ă |

Fișierele `standard` nu au axele SOFT și WONK. Le-am randat în Chromium la 60px, wght 500, comparând cu `full` setat la `'SOFT' 0,'WONK' 0` și `'WONK' 1`. Hash-urile de pixeli:
`standard-italic` = `full-italic WONK 0` = `25cacddec5` ≠ `full-italic WONK 1` = `41b158ed41`. La drept: `d6eaadcd45` = `d6eaadcd45` ≠ `4b0c3c32d7`.
**Concluzie:** fișierele standard sunt deja fixate la SOFT 0 și WONK 0. `font-variation-settings:'SOFT' 0,'WONK' 0` nu are efect pe ele. Îl păstrez ca siguranță, în caz că sursa se schimbă vreodată la `full`.

### 2.3 Test de fezabilitate pentru instanța italică (în scratchpad, nu în repo)

```
fonttools varLib.instancer fraunces-latin-standard-italic.woff2     wght=500 -o fraunces-latin-italic-500.woff2
fonttools varLib.instancer fraunces-latin-ext-standard-italic.woff2 wght=500 -o fraunces-latin-ext-italic-500.woff2
```

| Fișier | Bytes | Axe rămase | Diacritice |
| --- | --- | --- | --- |
| fraunces-latin-italic-500 | 42 092 | opsz 9-9-144 | Â â Î î |
| fraunces-latin-ext-italic-500 | 37 676 | opsz 9-9-144 | Ș ș Ț ț Ă ă |
| **Total** | **79 768 B (77,9 KiB)** | | față de 152 560 B sursa: −47,7% |

Ținta de ~78 KB se confirmă.

### 2.4 Estimare de transfer după schimbare (de confirmat prin măsurare la PAS 3)

Homepage: Inter latin + latin-ext (133 532) + Fraunces drept latin + latin-ext (126 852) + italic latin (42 092; „nespusul” nu conține caractere din latin-ext) = **302 476 B ≈ 295 KiB**, față de 344 506 B acum.

Câștigul de bytes e modest: −12%, aproape tot din italic. Câștigul real e altul: dispar două origini terțe (DNS + TLS) și foaia CSS de la Google, care bloca randarea.

---

## 3. Valori hardcodate

### 3.1 Stiluri inline în pagini

| Fișier:linie | Valoare |
| --- | --- |
| [index.astro:84](../src/pages/index.astro#L84) | `margin-top:8px` |
| [despre.astro:33](../src/pages/despre.astro#L33) | `padding-top:48px` |
| [despre.astro:38](../src/pages/despre.astro#L38) | **`h1 font-size:2.6rem`**; `margin-bottom:16px` |
| [despre.astro:54](../src/pages/despre.astro#L54) | `margin:0` |
| [contact.astro:19](../src/pages/contact.astro#L19) | `padding-top:48px` |
| [contact.astro:23](../src/pages/contact.astro#L23) | **`h1 font-size:2.4rem`**; `margin-bottom:16px` |
| [404.astro:7](../src/pages/404.astro#L7) | `padding:128px 0` |
| [404.astro:10](../src/pages/404.astro#L10) | **`h1 font-size:3rem`**; `margin-bottom:16px` |
| [404.astro:11](../src/pages/404.astro#L11) | `font-size:1.1rem`, `max-width:34em`, `margin:0 auto 32px`, `color:var(--ink-soft)` |
| [404.astro:14](../src/pages/404.astro#L14) | `gap:16px` |
| [servicii/index.astro:38](../src/pages/servicii/index.astro#L38) | `padding-top:48px` |
| [servicii/[slug].astro:52](../src/pages/servicii/[slug].astro#L52) | `margin-top:24px` |
| [servicii/[slug].astro:61](../src/pages/servicii/[slug].astro#L61) | `padding-top:48px` |
| [servicii/[slug].astro:63](../src/pages/servicii/[slug].astro#L63) | `margin:0 0 8px` |
| [servicii/[slug].astro:76](../src/pages/servicii/[slug].astro#L76) | `margin:0` |
| [servicii/[slug].astro:91](../src/pages/servicii/[slug].astro#L91) | `grid-template-columns:repeat(3,1fr)` (condiționat) |
| [servicii/[slug].astro:100](../src/pages/servicii/[slug].astro#L100) | `max-width:46em` |
| [blog/index.astro:34](../src/pages/blog/index.astro#L34) | `padding-top:48px` |
| [blog/index.astro:37](../src/pages/blog/index.astro#L37) | `text-align:center;color:var(--ink-soft)` |
| [blog/[slug].astro:91](../src/pages/blog/[slug].astro#L91) | `padding-top:48px` |
| [blog/[slug].astro:111-112](../src/pages/blog/[slug].astro#L111) | `margin-top:48px`, `margin-bottom:24px` |
| [blog/[slug].astro:114](../src/pages/blog/[slug].astro#L114) | **`h2 font-size:1.9rem`** |
| [Base.astro:48](../src/layouts/Base.astro#L48) | `<meta name="theme-color" content="#5B7468">`. E valoarea **veche** a lui `--sage-deep`, notată deja ca datorie în `tokens.css:127-132`. |

Componentele din `src/components/` nu au culori sau mărimi hardcodate: zero potriviri pentru hex, `rgb()`, `px`, `rem` sau `em`.

### 3.2 Literale rămase în `global.css`

- **Culori:** 0. Toate trec prin token-uri.
- **font-size:** 2 valori, `.93em` la 340 (`.placeholder`) și `.92em` la 369 (`.prose code`). Sunt relative la context și intenționate.
- **line-height:** 10 valori: 15 `1.7` (body) · 30 `1.18` (h1-h4) · 101 `1` (.btn) · 117 `1.1` (.brand) · 207 `1.2` · 208 `1.4` (badge) · 231 `1.4` (.quote) · 259 `1` (.step .num) · 366 `1.5` (blockquote) · 379 `1.25` (.post-card h3).
- **max-width de lectură, în em:** 184 `31em` (.hero .lead) · 213 `38em` (.sec-head) · 333 `24em` · 353 `40em` (.page-head .lead) · 400 `36em` (.article-cta p).
- **max-width de containere, în px:** `760px` de 5 ori (280 .faq, 356 .prose, 391 .disclaimer, 393 .toc, 398 .article-cta), adică duplicate ale lui `--layout-narrow`. Plus 264 `880px`, 390 `900px`, 200/412 `240px`, 411 `380px`, 417 `320px`, 418/422 `440px`.
- **Spațiere:** 135 declarații literale. Valorile folosite sunt 4, 8, 12, 16, 24, 32, 48, 56, 64, 96 și 128px. **4px și 12px nu au echivalent** în scala `--s-*` din prompt, care pornește de la 8px.
- **Padding vertical de secțiune:** `.sec` 96px (211), 64px sub 860px (413), 48px sub 560px (426). `.hero` 96/96 (180), 48/64 pe mobil (409, 427).
- **Paddingul cardurilor:** `.card` 32 (239) → 24 sub 560px (433) · `.form` 32 (305) → 24 (434) · `.cred` 24 (267) · `.post-body` 24 (377) · `.toc` 24 (393) · `.article-cta` 32 (398) · `.faq summary/.ans` 24 (285, 291).
- **Tranziții:** `.25s` de 2 ori (240, 374), în afara token-urilor de durată.

---

## 4. Accente în titluri (`<em>` și italic)

Am căutat în surse (`.astro`, `.md`, `.ts`) și în tot `dist/` construit:

| Unde | Element | Stil actual |
| --- | --- | --- |
| [index.astro:46](../src/pages/index.astro#L46) | `<h1>Un spațiu sigur, în care <em>nespusul</em> își găsește numele.</h1>` | [global.css:183](../src/styles/global.css#L183): italic, `--sage-deep`. Măsurat: Fraunces italic, 500 cerut. Se randează însă cu fața **italic 400**, singura încărcată. |

Este **singurul `<em>` din tot site-ul**, deci regula „maximum un accent pe pagină” e respectată. Nu există conflicte de raportat. Articolele markdown nu conțin emfază (`*…*` / `_…_`), iar `<i>` apare doar ca punct decorativ (`.dot`, `.dot-sep`).

Alte utilizări ale lui Fraunces italic, care nu sunt accente în titluri dar depind de fișierul italic:

- `.about-grid .quote` ([global.css:229-232](../src/styles/global.css#L229)), pe homepage ([index.astro:82](../src/pages/index.astro#L82)) și pe [despre.astro:41](../src/pages/despre.astro#L41). Azi la 400.
- `.prose blockquote` ([global.css:364-367](../src/styles/global.css#L364)). Momentan niciun articol nu are citat.

→ Cu o singură instanță italică (500), ambele vor trece de la 400 la **500**. Decizia e în §8.8.

---

## 5. Fundaluri colorate și link-urile din ele

Am parcurs cu Playwright, la 1440px, toate cele 14 pagini construite. Pentru fiecare element cu fundal netransparent, am notat link-urile care stau direct pe el (fără alt fundal intermediar).

| Element | Fundal | Pagini | Link-uri directe (culoare calculată) |
| --- | --- | --- | --- |
| `section.sec.sec-alt` | `#EFEAE1` (`--cream-2`, bej) | /, /despre, /servicii, 4× /servicii/*, 2 articole | `.btn-ghost` → `#4F655A`; `.btn` → alb pe `#4F655A`; `.card` și `.post-card` sunt link-uri bloc cu fundal alb propriu |
| `div.article-cta` | `#EFEAE1` | 3 articole | `.btn` (alb) |
| `div.disclaimer` | `--sage-soft` peste crem ≈ `#E6E7E0` (salvie-gri foarte deschis) | 3 articole | — |
| `.eyebrow`, `.placeholder`, `.form-status.ok`, iconițe | `--sage-soft` | peste tot | — (nu sunt link-uri) |
| `footer.site-footer` | `#4F655A` | toate | `a` → `#E9EFE9` |
| `nav.site-nav` | crem 85% + blur | toate | `.brand`/activ → `#4F655A`, restul → `#5A5A55` |
| Alb: `.card`, `.post-card`, `.toc`, `.cred`, `details`, `.drop-menu`, `.form`, `.badge-float` | `#FFF` | diverse | `.toc a` → `#2E2E2E` |

**Nicio secțiune nu are fundal `--sage-light` (#E3EAE1) sau `--blush` (#F6DCE7).** Culorile acestea nu există încă în repo. Cel mai apropiat de „salvie deschis” e `.disclaimer`, care nu are link-uri.

---

## 6. Pipeline-ul de imagini

- **`astro:assets` nu e folosit nicăieri.** Zero `<Image>`, `<Picture>`, `getImage`.
- `image.service` este configurat pe sharp ([astro.config.mjs:33-34](../astro.config.mjs#L33)), iar `sharp` e în dependențe. Nu e folosit de nimic.
- Singurul `<img>` e în [blog/[slug].astro:87](../src/pages/blog/[slug].astro#L87), pentru `cover` opțional din frontmatter, cu `src` brut prin `withBase`, `width=900 height=506`. **Niciunul dintre cele 3 articole nu are `cover`.**
- Nu există srcset. Nu se generează niciun format. `dist/` nu conține nicio imagine raster, în afară de `public/images/og-default.png`.
- Portretele sunt casete placeholder: `div`-uri cu gradient CSS (`.portrait-img`, `.about-photo`, `.post-cover`, `.av`).
- Nu am adăugat nicio poză.

---

## 7. Starea „înainte”, măsurată (Playwright, Chromium, `getComputedStyle`)

| Element | 390px | 1440px |
| --- | --- | --- |
| body | 16px / 27.2px, Inter 400, `#2E2E2E` | 16px / 27.2px |
| h1 (home) | 31.64px / 37.34px, Fraunces 500 | 52px / 61.36px |
| h2 (home) | 29.6px / 34.93px | 36.8px / 43.42px |
| h3 (`.card h3`) | 20.8px / 24.54px | 20.8px / 24.54px |
| `.lead` (hero) | 16.8px (max 520.8px) | 18.88px (max 585.28px) |
| `h1 em` | `#4F655A`, italic | idem |
| Cel mai lung paragraf, home (`.about-grid p`) | 326px lățime → **44,3** car./rând | 536px → **72,9** |
| Cel mai lung paragraf, articol (`.prose p`, 16.8px) | 326px → **42,3** | 760px → **98,5** |

Lățimea medie a caracterului am măsurat-o cu canvas `measureText` pe o frază românească cu diacritice: 0,4596em în Inter 400.

**Screenshot-uri „înainte”**, pagină întreagă, `deviceScaleFactor 2`, cu `.reveal` forțat vizibil:
`docs/typography-tokens/inainte-home-390.webp`, `inainte-home-1440.webp`, `inainte-articol-390.webp`, `inainte-articol-1440.webp`.
Pagina de conținut aleasă e `/blog/ce-este-terapia-cognitiv-comportamentala/`, pentru că are cel mai lung text continuu.

### 7.1 Lungimea rândului cu token-urile propuse (calculată)

| Lățime medie a caracterului (Inter 400) | 30em @19px | 390px (342px @18px, gutieră 24px) | 65ch @19px |
| --- | --- | --- | --- |
| fraza din prompt, 0,4541em | 66,1 | 41,8 | 90,3 |
| textul real al articolului CBT (1569 car.), 0,4578em | **65,5** | **41,5** | 89,6 |

Pentru ~70 de caractere e nevoie de `32em` (69,9). La 390px, 44 de caractere ar cere 362px de conținut, adică o gutieră de 14px. La 18px, ținta de 44 nu se poate atinge cu gutiera de 24px.

### 7.2 Contrastul paletei propuse (WCAG 2.x, calculat)

| Text | Fundal | Raport | AA text normal |
| --- | --- | --- | --- |
| `--accent #C81E78` | `--bg #FAF7F2` | 5.02 | ✔ |
| `--accent` | alb | 5.37 | ✔ |
| `--accent` | `--sage-light #E3EAE1` | 4.38 | ✘ (de aceea regula cu hover) |
| `--accent` | `--blush #F6DCE7` | 4.17 | ✘ |
| `--accent` | `--cream-2 #EFEAE1` (sec-alt actual) | **4.48** | **✘, la limită** |
| `--accent-hover #A3175F` | sage-light / blush / bg | 6.02 / 5.73 / 6.91 | ✔ |
| alb | `--accent` / `--accent-hover` | 5.37 / 7.38 | ✔ |
| `--text #2F4A3A` | bg / alb / sage-light / blush / cream-2 | 9.09 / 9.72 / 7.92 / 7.55 / 8.11 | ✔ |
| `--ink-soft #5A5A55` | bg / sage-light / blush | 6.49 / 5.65 / 5.39 | ✔ |
| `--sage #8FA58C` | bg / alb | 2.48 / 2.65 | ✘, deci doar decor |

Ce iese de aici:
- [global.css:259](../src/styles/global.css#L259) `.step .num { color: var(--sage) }` folosește azi sage **ca text**. Trebuie mutat pe altă culoare.
- Dacă `.sec-alt` rămâne bej (`--cream-2`), linkurile de acolo cad și ele sub AA cu `--accent`.

---

## 8. Decizii necesare înainte de implementare

Fiecare are o recomandare. „OK cu recomandările” ajunge ca răspuns.

### 8.1 Corespondența culorilor existente → paleta nouă

| Token existent | Folosit la | Recomandare |
| --- | --- | --- |
| `--ink #2E2E2E` | text principal, titluri | → `--text` (redenumit) |
| `--cream #F7F4EF` | fundalul paginii, inputuri | → `--bg` (redenumit) |
| `--sage #708E79` | puncte, linii, bordura input la focus, **`.step .num` (text)** | → `#8FA58C`, doar decor. `.step .num` trece pe `--text`. |
| `--sage-deep #4F655A` | butoane, link-uri, `em`, brand, eyebrow, citate, iconițe, disclaimer, inel de focus, fundal footer | butoane, `.prose a`, `.card-link`, `h1 em`, nav activ/hover → `--accent`. Brand, eyebrow, citate, iconițe, text disclaimer → `--text`. Footer → fundal `--text` (`#E9EFE9` pe el: 8,32:1; `#D4DFD6`: 7,09:1). Inelul de focus → `--text` (9:1 pe toate fundalurile deschise; în footer rămâne crem). Token-ul se elimină. |
| `--sage-hover` | hover buton | → `--accent-hover` (se elimină) |
| `--sage-soft` | fundal eyebrow, chip, iconițe, disclaimer | → `--sage-light` (se elimină) |
| `--cream-2 #EFEAE1` | `.sec-alt`, `.article-cta`, `.ic`, `code` | → `--sage-light` (vezi 8.2) |
| `--ink-soft #5A5A55` | text secundar | se păstrează (AA peste tot, min. 5,39) |
| `--line`, `--c-*` | borduri, footer, erori, placeholdere foto | `--line` și `--c-ghost-border` se derivă din `--accent` / `--text`. Restul rămân. |

### 8.2 Fundalurile alternante și roz pal
- **Recomandare:** `.sec-alt` și `.article-cta` trec pe `--sage-light`. Asta dă sens regulii cu link-urile pe fundal salvie.
- **`--blush`:** promptul spune doar unde *nu* apare (hero). Recomandare: îl definesc acum, dar nu-l folosesc nicăieri până nu spui tu unde. Altfel aș inventa o decizie de design.

### 8.3 Scala tipografică: 11 trepte existente → 5 din studiu

| Existent | Recomandare |
| --- | --- |
| `--fs-md` (corp) | → `--fs-body` |
| `--fs-sm` (meta) + `--fs-base` (UI, butoane, text de card) | → `--fs-small` (16→17px). Altfel butoanele (15,5px) ar ieși mai mici decât „small”. |
| `--fs-2xl` (h3) + `--fs-xl` (h3 de card, citat) | → `--fs-h3` |
| `--fs-h2`, `--fs-h1` | → valorile noi. Cele 4 mărimi inline (§3.1) trec pe token. |
| `--fs-lg` (lead, intertitluri mici, 18,9px) | **Problemă:** devine ≤ corpul (18-19px), deci lead-ul își pierde ierarhia. Recomandare: `clamp(1.25rem,1.18rem+0.3vw,1.375rem)` (20→22px). **Nu e în studiu**, deci cere aprobare. |
| `--fs-overline`, `--fs-caption`, `--fs-numeral` | se păstrează (etichete uppercase, legende, numeral decorativ) |

Line-height: `--lh-body` înlocuiește `1.7`, iar `--lh-h1/h2/h3` înlocuiesc `1.18`. Valorile pentru butoane (`1`), brand și badge rămân literale, fiind de interfață.

### 8.4 Raze
`--radius` devine 12px (azi 18px). Dacă `--radius-lg` (24) și `--radius-sm` (14) rămân, panourile mici ar avea colțuri mai rotunde decât cele mari. **Recomandare:** `lg`, `sm` și `xs` → `var(--radius)`. Rămân `pill`, `full` și `chip`.

### 8.5 Lățimea textului
- `30em` dă 65,5 car./rând, nu 70. **Recomandare:** `--measure:32em` (69,9), dacă 70 e ținta reală. Dacă ținta e „~65-70”, rămâne `30em`.
- Unde se aplică: `.prose` are 760px, iar `.toc`, `.disclaimer`, `.article-cta` și `.faq` sunt aliniate la aceeași coloană. Dacă pun `max-width` doar pe `p`, titlurile și listele din articol rămân la 760px, iar paragrafele la 570-608px: coloana arată zimțată. **Recomandare:** toată coloana `.prose` (și blocurile aliniate cu ea) primește `--measure`, calculat la mărimea corpului. Separat, paragrafele din `.sec-head`, `.about-grid` și `.lead` primesc `max-width:var(--measure)`.

### 8.6 Gutiera
`--gutter` (24→48px) înlocuiește `--layout-gutter` 56px și cele două media query-uri (48, 32). Gap-urile de 56px din `.hero-grid`, `.about-grid` și `.contact-grid` sunt documentate în `tokens.css:138-145` ca „se mută împreună cu gutiera sau deloc”. **Recomandare:** trec și ele pe `var(--gutter)`. La 1440px, conținutul crește de la 988 la 1004px.

### 8.7 Spațiere
Migrez pe `--s-*` valorile cu echivalent exact (8, 16, 24, 32, 48, 64). **4px și 12px** (sub-grilă, optice) rămân literale și le listez în raport. `128px` din 404 → `calc(var(--section-y) * 2)` sau `--s-8 * 2`; recomand varianta cu `--section-y`. `.sec` și `.hero` trec pe `--section-y` (64→96 la 900px). Pe ecrane sub 560px, secțiunile cresc de la 48 la 64px.

### 8.8 Citatele italice
`.quote` și `blockquote` vor apărea la 500, singura instanță italică. **Recomandare:** acceptat, cu `font-weight:500` setat explicit, ca să fie o decizie și nu un accident al potrivirii de fonturi.

### 8.9 Extinderi mici de scope
- **`/dev/tokens`** e inclus în `dist/` (cu noindex) și afișează token-urile vechi. Recomandare: îl actualizez, altfel devine o sursă falsă de adevăr.
- **`theme-color`** e pe valoarea veche (`#5B7468`). `<head>` se atinge oricum pentru preload. Recomandare: `#FAF7F2` (`--bg`).
- Nu am atins `<button>`-urile ghost (`.btn-ghost`): promptul nu le definește. Recomandare: text și bordură `--accent` (`--accent-hover` pe fundal salvie), hover pe fundal `--sage-light`.

### 8.10 Push
Mediul acestei sesiuni are ca branch de push desemnat `claude/magical-cannon-9z2b0c`. Încerc push pe `design/typography-tokens`, cum ai cerut. Dacă e refuzat, împing pe branch-ul `claude/…` și îți spun.

---

## 9-14. (de completat după implementare)

Fișiere modificate · comenzi și output · valori măsurate după · contrast pe paginile reale · greutatea fonturilor · screenshot-uri după · abateri.
