# Token-uri tipografice și de spațiere — studiu design 14 dec. 2026

**Branch:** `design/typography-tokens`, creat din `origin/develop` (`d8867b1`).
**Stare (final):** review aprobat. `a748ee1` e în `develop` prin merge-ul `01ee381`; build-ul și garda trec pe `develop`.

**Stare (după review):** H1 de articol separat (§17) și LCP măsurat (§18). Notă: `develop` conține deja versiunea de la `daab21d` (merge `2bd84a6`). Commit-urile de mai jos sunt doar pe `design/typography-tokens`.

**Stare inițială:** implementat, cu recomandările din §8 confirmate („OK cu recomandările”). Build-ul și garda trec. **Nu e făcut merge în `develop`**: aștept decizia.

**Pe scurt:** valorile calculate se potrivesc cu ținta. Contrastul nu are niciun eșec AA real; singurul „eșec” e un fals pozitiv, explicat în §11. Focusul e vizibil pe toate cele 4 fundaluri, iar reduced-motion e respectat. Diacriticele nu cad niciodată pe fontul de rezervă (verificat cu CDP). **Câștigul de greutate la fonturi e practic zero** (−0,7%), nu −12% cum estimasem în §2.4. Motivul e explicat în §12.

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

## 8. Decizii (confirmate: „OK cu recomandările”)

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
`--gutter` (24→48px) înlocuiește `--layout-gutter` 56px și cele două media query-uri (48, 32). Gap-urile de 56px din `.hero-grid`, `.about-grid` și `.contact-grid` sunt documentate în `tokens.css:138-145` ca „se mută împreună cu gutiera sau deloc”. **Recomandare:** trec și ele pe `var(--gutter)`. La 1440px, conținutul crește de la 988 la 1004px. *(Corectat după implementare: la 1440px clamp-ul dă 44,8px, nu 48px, pentru că 48px se atinge abia la 1600px. Conținutul are deci **1010,4px**. Vezi §17.)*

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

## 9. Fișiere modificate

| Fișier | Ce s-a schimbat |
| --- | --- |
| `package.json`, `package-lock.json` | `devDependencies`: `@fontsource-variable/fraunces@5.3.2`, `@fontsource-variable/inter@5.3.2`, fixate exact. Sunt doar sursă pentru script; build-ul nu le folosește. |
| `scripts/build-fonts.py` *(nou)* | Copiază 4 fișiere, generează cele 2 instanțe italice (wght 500, opsz păstrat) și verifică diacriticele. Iese cu eroare dacă lipsește vreuna. |
| `src/assets/fonts/*.woff2` *(nou, 6 fișiere, 340 268 B)* | Fraunces drept latin / latin-ext, Fraunces italic 500 latin / latin-ext, Inter latin / latin-ext. |
| `src/styles/fonts.css` *(nou)* | 6 `@font-face`, câte unul pe subset, cu `unicode-range`-ul lui și `font-display: swap`. |
| `src/layouts/Base.astro` | **Eliminat Google Fonts** (2× preconnect + foaia CSS). Adăugat preload pentru Inter latin și Fraunces latin drept, prin import `?url` (URL hashuit identic cu cel din CSS, verificat în `dist/`). `theme-color` vine acum din config. |
| `src/site.config.ts` | `identity.themeColor: '#FAF7F2'`, adică `--bg`. Înlocuiește `#5B7468`, rămas pe valoarea veche. |
| `src/styles/tokens.css` | Rescris pe token-urile din studiu (§8.1–8.7). Eliminate: `--sage-deep`, `--sage-hover`, `--sage-soft`, `--cream`, `--cream-2`, `--ink`, `--font-display`, `--fs-sm/base/md/lg/xl/2xl`, `--radius-lg/sm/xs`, `--layout-gutter`, `--layout-narrow`. Adăugate: `--fs-lead`, `--lh-*`, `--measure`, `--s-*`, `--section-y`, `--gutter`, `--card-pad`, `--link`. |
| `src/styles/global.css` | Rescris pe token-uri. Titluri h1–h4 cu mărimi și line-height din token-uri; accentul `em`; regula `--link` pe fundalurile nuanțate; butoane pe `--accent`; `--sage` doar ca decor; `.sec`/`.hero` pe `--section-y`, carduri pe `--card-pad`, gutiera pe `--gutter`. Eliminate regulile din media query-uri care schimbau paddingul (gutieră 48/32, `.sec` 64/48, `.hero`, `.card`, `.form`): acum vin din token-uri. |
| `src/pages/index.astro`, `despre.astro`, `contact.astro`, `404.astro`, `servicii/index.astro`, `servicii/[slug].astro`, `blog/index.astro`, `blog/[slug].astro` | **Toate stilurile inline din §3.1 au fost eliminate.** Au fost înlocuite cu clase pe token-uri: `.sec-follow`, `.prose.flush`, `.steps-3`, `.page-head-cta`, `.page-error*`, `.article-faq`, `.empty-note`. Cele 4 mărimi de h1/h2 scrise direct trec pe token-uri. În `blog/[slug]` am adăugat containerul `.article-col` (§14.12). |
| `src/pages/dev/tokens.astro` | Actualizat la noile token-uri. Are în plus o mostră de `--measure`, una de accent în titlu și diacritice în cele 3 fețe. |
| `.gitignore` | `.venv-fonts/`, mediul Python pentru `build-fonts.py` |
| `docs/typography-tokens/` | Capturi înainte/după, captura cu diacritice mărite și `scripts/` (scripturile de măsurare folosite mai jos) |

---

## 10. Comenzi rulate și output

```bash
git fetch origin develop
git checkout -b design/typography-tokens origin/develop
npm ci
npm i -D -E @fontsource-variable/fraunces@5.3.2 @fontsource-variable/inter@5.3.2
python3 -m venv .venv-fonts && .venv-fonts/bin/pip install "fonttools[woff]==4.*" brotli   # fonttools 4.69.1
.venv-fonts/bin/python scripts/build-fonts.py
```
```
Fișiere în src/assets/fonts:
  fraunces-latin-normal.woff2            67380 B  axe: opsz 9–144, wght 100–900 U+00C2 U+00E2 U+00CE U+00EE
  fraunces-latin-ext-normal.woff2        59472 B  axe: opsz 9–144, wght 100–900 U+0218 U+0219 U+021A U+021B U+0102 U+0103
  inter-latin-normal.woff2               48368 B  axe: wght 100–900           U+00C2 U+00E2 U+00CE U+00EE
  inter-latin-ext-normal.woff2           85164 B  axe: wght 100–900           U+0218 U+0219 U+021A U+021B U+0102 U+0103
  fraunces-latin-italic-500.woff2        42200 B  axe: opsz 9–144             U+00C2 U+00E2 U+00CE U+00EE
  fraunces-latin-ext-italic-500.woff2    37684 B  axe: opsz 9–144             U+0218 U+0219 U+021A U+021B U+0102 U+0103
Total: 340268 B · italic 500: 79884 B
Diacritice românești: toate prezente.
```

Verificare fonttools separată, pe reuniunea cmap-urilor fiecărei familii (`.venv-fonts/bin/python -I docs/typography-tokens/scripts/union.py`):

```
fraunces-*-normal      U+0218:latin-ext U+0219:latin-ext U+021A:latin-ext U+021B:latin-ext U+0102:latin-ext U+0103:latin-ext U+00C2:latin U+00E2:latin U+00CE:latin U+00EE:latin
fraunces-*-italic-500  U+0218:latin-ext U+0219:latin-ext U+021A:latin-ext U+021B:latin-ext U+0102:latin-ext U+0103:latin-ext U+00C2:latin U+00E2:latin U+00CE:latin U+00EE:latin
inter-*-normal         U+0218:latin-ext U+0219:latin-ext U+021A:latin-ext U+021B:latin-ext U+0102:latin-ext U+0103:latin-ext U+00C2:latin U+00E2:latin U+00CE:latin U+00EE:latin
```

Toate cele 10 codepoint-uri sunt prezente în fiecare familie, fiecare în subsetul al cărui `unicode-range` îl acoperă.

```bash
npm run build
```
```
> astro build && node scripts/check-placeholders.mjs
09:13:15 [content] Syncing content
09:13:15 [content] Synced content
09:13:15 [build] 14 page(s) built in 1.17s
09:13:15 [build] Complete!
check-placeholders: 19 fișiere scanate în dist/ · mod: nelansat (doar verificări de regresie)
check-placeholders: curat.
```

```bash
grep -rl "googleapis\|gstatic" dist src      # → nimic: zero referințe Google Fonts
npx astro preview --port 4321
node docs/typography-tokens/scripts/measure.cjs docs/typography-tokens dupa   # valori, lungime de rând, rețea, capturi
node docs/typography-tokens/scripts/verify.cjs  docs/typography-tokens        # valori, fonturi (CDP), contrast, focus, mișcare
node docs/typography-tokens/scripts/grad.cjs                                  # contrast exact pe gradienții placeholder
```

Scripturile folosesc Playwright cu Chromium-ul preinstalat în mediu și `sharp` din proiect.

---

## 11. Valori măsurate (`getComputedStyle`, Chromium)

| | Țintă 390px | **Măsurat 390px** | Țintă 1440px | **Măsurat 1440px** |
| --- | --- | --- | --- | --- |
| body | 18px / 29.7px | **18px / 29.7px** ✔ | 19px / 31.35px | **19px / 31.35px** ✔ |
| H1 | 36px | **36.13px** / 41.55px | 60px | **60px** / 69px ✔ |
| H2 | 28px | **28.08px** / 33.69px | 40px | **40px** / 48px ✔ |
| H3 | 22px | **22px** / 27.5px ✔ | 26px | **26px** / 32.5px ✔ |
| Lead | (20px) | 20.05px | (22px) | 22px |
| Familie / greutate titluri | Fraunces 500 | Fraunces 500 ✔ | | ✔ |
| `h1 em` | `--accent`, italic 500 | `rgb(200,30,120)` ✔ | | ✔ |

H1 și H2 dau 36.13 / 28.08 la 390px, nu 36 / 28. Așa e definit clamp-ul din prompt: minimul se atinge doar sub 385px (H1: 25.6px + 2.7vw = 36px ⇒ vw = 385px) și sub 384px (H2). Valorile sunt corecte față de token-uri.

**Lungimea rândului.** Lățimea elementului împărțită la lățimea medie a caracterului, măsurată cu canvas `measureText` pe „Ștefan își țese țesătura în Brașov”, în fontul și la mărimea paragrafului:

| Paragraf | 390px | 1440px | Țintă |
| --- | --- | --- | --- |
| articol CBT, `.prose p` (cel mai lung, 383 car.) | 342px / 8.174 = **41.8** | 608px / 8.628 = **70.5** | ~44 / ~70 |
| homepage, `.about-grid p` (cel mai lung, 228 car.) | 342px → **41.8** | 555px → **64.3** | limitat de coloana grilei, nu de `--measure` |

La 1440px ținta se atinge datorită lui `32em` (§8.5). La 390px rezultatul e 41.8, nu 44, cum era prevăzut în §7.1: 44 de caractere la 18px ar cere 362px de text, adică o gutieră de 14px.

---

## 12. Fonturi

**`document.fonts`** pe homepage, fețele cu status `loaded`: `Fraunces normal 100 900` ×2 (latin, latin-ext) · `Fraunces italic 500` ×2 · `Inter normal 100 900` ×2.

**Fontul folosit efectiv pe fiecare glifă** (CDP `CSS.getPlatformFontsForNode`, care raportează fontul real din care a fost randată fiecare glifă). Pe textul injectat „Ștefan își țese țesătura în Brașov”, la 48px:

| Element | Fonturi raportate |
| --- | --- |
| Fraunces drept 500 | `Fraunces (web): 34 glife` |
| Fraunces italic 500 | `Fraunces (web): 34 glife` |
| Inter 400 | `Inter (web): 34 glife` |
| `.hero h1` | `Fraunces (web): 8 glife`, `Fraunces (web): 43 glife` (două fețe: italicul pentru „nespusul”) |

Fraza are 34 de caractere: zero glife de sistem, deci **nimic nu cade pe fontul de rezervă**.

![diacritice](typography-tokens/diacritice-zoom.webp)

**Greutatea transferată** (CDP `Network.loadingFinished.encodedDataLength`, încărcare la rece):

| Pagină | Înainte (Google Fonts) | După (self-hosted) | Diferență |
| --- | --- | --- | --- |
| Homepage | 6 fișiere, **344 506 B** | 6 fișiere, **342 188 B (334,2 KiB)** | −2 318 B (−0,7%) |
| Articol CBT | 4 fișiere, 263 500 B | 4 fișiere, 261 664 B | −1 836 B |

Fișierele de pe homepage după: Inter latin 48 688 · Inter latin-ext 85 484 · Fraunces latin 67 700 · Fraunces latin-ext 59 792 · italic latin 42 520 · italic latin-ext 38 004. Valorile includ headerele HTTP. Fiecare fișier se descarcă o singură dată, deci preload-ul nu dublează nimic.

**De ce nu e câștig de bytes, deși instanța italică are −48% față de sursă:** Google servea deja Fraunces italic ca o singură greutate (400), subsetat, la 81 006 B (38 239 + 42 767). Instanța noastră are 80 524 B. Comparația „149 KB vs 78 KB” din prompt e față de fișierul variabil fontsource, nu față de ce se încărca efectiv. Estimarea mea din §2.4 (−12%) era greșită: am presupus că pe homepage italicul ar avea nevoie doar de subsetul latin. Citatul din „Despre” conține însă ș/ț, deci se încarcă și latin-ext italic.

Câștigurile reale sunt altele:
- dispar două origini terțe (`fonts.googleapis.com` și `fonts.gstatic.com`, adică DNS + TLS);
- dispare foaia CSS externă care bloca randarea;
- Inter latin și Fraunces latin sunt descoperite din `<head>`, prin preload, nu după parsarea CSS-ului.

Nu am măsurat LCP sau FCP: n-am avut un mediu de rețea controlat. Afirmația e calitativă.

---

## 13. Contrast WCAG

Am parcurs **toate cele 14 pagini**, la 390px și la 1440px. Pentru fiecare element cu text propriu și vizibil, am calculat culoarea efectivă: am înmulțit opacitățile strămoșilor și am compus straturile de fundal semitransparente până la primul fundal opac. Pe gradienți, am testat textul față de fiecare capăt al gradientului. Pragul e 4.5 pentru text normal și 3 pentru text mare (≥24px sau ≥18.66px bold). Rezultatul: 24 de perechi distincte.

| Text | Fundal | Raport | Tip (prag) | AA | Apariții / pagini | Exemple |
| --- | --- | --- | --- | --- | --- | --- |
| `#2F4A3A` | `#9FB3A4` | 4.38 | normal (4.5) | ✘ **fals pozitiv**, vezi mai jos | 8 / 4 | div.portrait-img span.av |
| `#C81E78` | `#FAF7F2` | 5.02 | mare (3) | ✔ | 6 / 2 | em |
| `#C81E78` | `#FAF7F2` | 5.02 | normal (4.5) | ✔ | 16 / 12 | a.btn-ghost, a.active |
| `#FFFFFF` | `#C81E78` | 5.37 | normal (4.5) | ✔ | 46 / 14 | a.btn |
| `#C81E78` | `#FFFFFF` | 5.37 | normal (4.5) | ✔ | 16 / 2 | span.card-link |
| `#2F4A3A` | `#B7C6BB` | 5.46 | normal (4.5) | ✔ | 4 / 2 | div.about-photo |
| `#5A5A55` | `#E3EAE1` | 5.65 | normal (4.5) | ✔ | 14 / 6 | p (sec-head pe salvie) |
| `#A3175F` | `#E3EAE1` | 6.02 | normal (4.5) | ✔ | 4 / 1 | a.btn-ghost pe salvie |
| `#5A5A55` | `#FAF7F2` | 6.49 | normal (4.5) | ✔ | 348 / 14 | p.lead, breadcrumbs, `.sep` |
| `#5A5A55` | `#FFFFFE` | 6.91 | normal (4.5) | ✔ | 2 / 1 | small (badge) |
| `#5A5A55` | `#FFFFFF` | 6.93 | normal (4.5) | ✔ | 118 / 12 | p, div.ans |
| `#2F4A3A` | `#D3DDD5` | 6.97 | normal (4.5) | ✔ | 8 / 4 | placeholder, capătul deschis |
| `#D4DFD6` | `#2F4A3A` | 7.09 | normal (4.5) | ✔ | 196 / 14 | footer h5, foot-note |
| `#D6DFD8` | `#2F4A3A` | 7.11 | normal (4.5) | ✔ | 280 / 14 | link-uri footer (opacity .9) |
| `#2F4A3A` | `#E3E9E2` | 7.87 | normal (4.5) | ✔ | 4 / 2 | about-photo |
| `#2F4A3A` | `#E3EAE1` | 7.92 | normal (4.5) | ✔ | 113 / 14 | eyebrow, disclaimer, li |
| `#2F4A3A` | `#E3EAE1` | 7.92 | mare (3) | ✔ | 33 / 10 | h2, h3 |
| `#2F4A3A` | `#FAF7F2` | 9.09 | normal (4.5) | ✔ | 405 / 14 | brand, quote, h4 |
| `#2F4A3A` | `#FAF7F2` | 9.09 | mare (3) | ✔ | 167 / 14 | h1, h2, .num |
| `#2F4A3A` | `#FFFFFE` | 9.68 | normal (4.5) | ✔ | 2 / 1 | strong (badge) |
| `#2F4A3A` | `#FFFFFF` | 9.72 | normal (4.5) | ✔ | 138 / 12 | summary, post-cat |
| `#FFFFFF` | `#2F4A3A` | 9.72 | normal (4.5) | ✔ | 14 / 14 | foot-brand |
| `#2F4A3A` | `#FFFFFF` | 9.72 | mare (3) | ✔ | 16 / 5 | h3 |
| `#FFFFFF` | `#2F4A3A` | 9.72 | mare (3) | ✔ | 14 / 14 | foot-brand |

**Singurul ✘ e un fals pozitiv al metodei conservatoare.** Textul placeholder (`[ fotografie … ]`) și inițialele din `.av` sunt centrate, deci nu stau niciodată pe capătul închis al gradientului. Calculat exact, prin proiecția dreptunghiului textului pe axa gradientului de 155° (`grad.cjs`), cel mai închis punct de sub text dă:

| Element | Poziția textului pe gradient | Cel mai închis fundal sub text | Raport |
| --- | --- | --- | --- |
| `.portrait-img` 1440 / 390 | 0.42–0.58 / 0.37–0.63 | `#B5C5B9` / `#B2C3B6` | **5.38 / 5.25** ✔ |
| `.about-photo` 1440 | 0.42–0.58 | `#CAD5CB` | **6.41** ✔ |
| `.av` 1440 / 390 | 0.23–0.77 | `#ABBDAF` | **4.91 / 4.93** ✔ |

Deci **zero eșecuri AA reale la text normal.** Cutiile placeholder dispar oricum când apar fotografiile.

Stările de hover nu le prinde parcurgerea paginii, așa că le-am calculat separat:

| Stare | Raport |
| --- | --- |
| `.btn:hover`: alb pe `--accent-hover` | 7.38 |
| nav / dropdown / breadcrumbs `:hover`: `--accent` pe `--bg` | 5.02 |
| `.toc a:hover`, `.btn-ghost:hover`: `--accent` pe alb | 5.37 |
| `.btn-ghost:hover` pe salvie: `--accent-hover` pe alb | 7.38 |
| `.prose a:hover`: `--accent-hover` pe `--bg` | 6.91 |
| `.prose a` pe salvie: `--accent-hover` pe `--sage-light` | 6.02 |

`--sage` nu apare nicăieri ca text: nu există nicio pereche cu `#8FA58C` în tabel. Se folosește doar la `.dot`, `.eyebrow::before`, bordura citatelor, bordura inputului la focus și bara din `/dev/tokens`.

---

## 14. Fără regresii

**Build + gardă:** trec (§10).

**Focus vizibil:** am apăsat Tab pe toate cele 14 pagini la 1440px, plus homepage și articolul la 390px. Asta înseamnă 436 de opriri, toate cu `:focus-visible` activ și `outline: solid 2px`. Raportul inelului față de fundalul de lângă element (WCAG 1.4.11, prag 3:1):

| Inel | Fundal | Raport | Opriri |
| --- | --- | --- | --- |
| `--text` | `--bg` | 9.09 | 153 |
| `--text` | alb | 9.72 | 112 |
| `--text` | `--sage-light` | 7.92 | 27 |
| `--bg` (footer) | `--text` | 9.09 | 144 |

**Problemă preexistentă, nerezolvată aici:** la 390px, cele 10 link-uri din meniul mobil **închis** primesc focus deși sunt în afara ecranului. Meniul e ascuns doar cu `transform: translateY(-130%)`, fără `visibility: hidden`. Exista și înainte și nu ține de acest task. Recomand un task separat: `visibility: hidden` pe starea închisă și `inert` sau tabindex gestionat din JS.

**`prefers-reduced-motion: reduce`** (context Playwright `reducedMotion: 'reduce'`, fără să forțez `.in`):
- 25 din 25 de elemente `.reveal` au `opacity: 1` și `transform: none`;
- `.btn` are `transition-duration: 1e-05s`;
- `.card:hover` are `transform: none`;
- `scroll-behavior: auto`.

---

## 15. Capturi

Pagină întreagă, `deviceScaleFactor 2`, cu `.reveal` forțat vizibil. Pagina de conținut e `/blog/ce-este-terapia-cognitiv-comportamentala/`.

| | Înainte | După |
| --- | --- | --- |
| Homepage 390 | ![](typography-tokens/inainte-home-390.webp) | ![](typography-tokens/dupa-home-390.webp) |
| Homepage 1440 | ![](typography-tokens/inainte-home-1440.webp) | ![](typography-tokens/dupa-home-1440.webp) |
| Articol 390 | ![](typography-tokens/inainte-articol-390.webp) | ![](typography-tokens/dupa-articol-390.webp) |
| Articol 1440 | ![](typography-tokens/inainte-articol-1440.webp) | ![](typography-tokens/dupa-articol-1440.webp) |

`dupa-home-390.webp` e redusă proporțional la 771×16383. WebP acceptă maximum 16 383px pe latură, iar pagina, cu textul mai mare, are 8 289px CSS de înălțime (16 578px la dsf 2).

---

## 16. Abateri de la prompt și efecte secundare

1. **`--measure: 32em`, nu 30em.** 30em dă 65,5 caractere pe rând pe textul real; 32em dă 70,5 (aprobat, §8.5).
2. **`--fs-lead` (20→22px) adăugat.** Fără el, lead-ul ar fi ieșit ≤ corpul (aprobat, §8.3). Am păstrat `--fs-overline`, `--fs-caption`, `--fs-numeral`, `--ink-soft`, `--white`, `--line`, `--c-*`, umbrele, mișcarea și `--layout-max/nav-h`, care nu sunt în studiu.
3. **`--font-display` redenumit `--font-head`**, cum îl numește promptul. Stiva lui `--font-body` pierde `-apple-system`, tot ca în prompt.
4. **Instanța italică are 79 884 B**, nu 79 768 B. Scriptul salvează prin API (`instantiateVariableFont` + `flavor='woff2'`), iar testul din §2.3 a folosit CLI-ul. Diferența e de 116 B, din tabelele de metadate.
5. **Greutatea fonturilor: −0,7%, nu −12%** (§12). Estimarea din inventar era greșită.
6. **Chip-ul `.eyebrow` e alb pe secțiunile salvie.** Altfel `--sage-light` pe `--sage-light` dispare. Nu era în §8, e o consecință vizuală a lui §8.2.
7. **Separatorul din breadcrumbs: `--line` → `--ink-soft`.** Era 1.26:1 și înainte. E `aria-hidden`, deci tehnic decor, dar e un glif de text.
8. **Mobil:** `.sec` sub 560px trece de la 48 la 64px, iar hero-ul de la 48/64 la 64/64 (`--section-y`). Gutiera la 390px scade de la 32 la 24px, deci textul are 342px în loc de 326px.
9. **`.steps-3`:** stilul inline vechi (`grid-template-columns: repeat(3,1fr)`) bătea media query-urile, așa că pașii cu 3 itemi **nu se strângeau pe mobil**. Era un bug preexistent. Clasa nouă respectă breakpointurile, deci acum se strâng.
10. **`.prose.flush`** pe intro-ul serviciilor pierde marginea de jos de 8px (`margin: 0 0 8px` → `0`). Diferența e de 8px, absorbită de paddingul secțiunii.
11. **Citatele italice trec la 500** (§8.8). `.tk-note` din `/dev/tokens` nu mai e italic: Inter italic nu se încarcă, deci ar fi fost sintetizat.
12. **`blog/[slug]`: am adăugat containerul `.article-col`.** `--measure` e în em, deci nota (`--fs-small`) ieșea mai îngustă decât textul. Containerul aliniază cuprinsul, textul, nota, FAQ-ul și CTA-ul la aceeași coloană de 608px. Ca efect secundar, titlul „Pe scurt” se aliniază acum cu FAQ-ul de sub el; înainte stătea la marginea `.wrap`, adică nealiniat.
13. **H1 pe articole:** la 60px, într-o coloană de 608px, titlul articolului CBT ocupă 5 rânduri la 1440px. E consecința directă a lui `--fs-h1` + `--measure`. Dacă te deranjează, se poate limita doar h1-ul de articol, de exemplu la `--fs-h2`. Nu am schimbat nimic fără decizia ta.
14. **`/dev/tokens`** are acum un `<h2>` cu `<em>`: un accent, deci maximul.
15. **Rămase preexistente, în afara scope-ului:** focusul pe meniul mobil închis (§14); `og-default.png` folosește încă fonturi de sistem (`public/images/README.md` spune că se refac odată cu fotografiile); Node 22 în mediu față de `engines >=24`; CSS-ul pentru `.map-embed`, regula `<iframe>` și formular a rămas, deși nu e folosit.
16. **Push:** `design/typography-tokens` a fost acceptat de remote. Nu e nevoie de branch-ul `claude/…`.

---

## 17. H1 de articol (după review)

**Problema:** la `--fs-h1` (60px), într-o coloană de 608px, titlul articolului CBT (78 de caractere, cel mai lung) ocupa 5 rânduri și pe mobil, și pe desktop.

**Ce s-a schimbat:**

| Fișier | Schimbare |
| --- | --- |
| `src/styles/tokens.css` | `--fs-h1-article: clamp(2rem, 1.6rem + 1.5vw, 2.75rem)` (32 → 44px) · `--lh-h1-article: 1.12` |
| `src/styles/global.css` | `.article-head h1` folosește noul token. `max-width: 22em`, în fontul titlului. Lățimea efectivă e `min(22em, (lățimea .wrap + coloana) / 2)`. Am eliminat `.wrap-narrow`, care nu mai era folosit nicăieri. |
| `src/pages/blog/[slug].astro` | Antetul: `.wrap-narrow` → `.wrap > .article-head-in`. Coloana `--measure` e centrată, ca cea a textului. |

**Decizie de layout: aprobată la review.** Varianta lărgită doar spre dreapta, cu marginea stângă comună cu textul. Fără antet centrat. Textul inițial al propunerii: promptul spune că blocul de titlu poate fi mai lat decât coloana, dar nu spune în ce direcție. Am păstrat marginea stângă comună cu eyebrow-ul, meta-row-ul și paragrafele. Titlul se poate întinde doar spre dreapta, până la marginea conținutului din `.wrap`. La 1440px, asta înseamnă 809,2px (`416 + 809,2 = 1225,2`, exact marginea dreaptă a `.wrap`). 22em la 44px ar fi 968px, deci la 1440px limita vine din `.wrap`, nu din `22em`. Alternativa ar fi un antet centrat, mai lat pe ambele părți. Asta ar însemna titlu și meta centrate deasupra unui text aliniat la stânga; n-am ales-o fără decizia ta.

`text-wrap: balance` rămâne, deci rândurile sunt echilibrate și titlul nu umple toată lățimea disponibilă (vezi captura).

**H1-ul paginilor landing nu s-a schimbat.** `getComputedStyle` pe `develop` și pe branch, pe `/`, `/servicii/`, `/servicii/psihoterapie-individuala/`, `/despre/` și `/blog/`, dă identic: **36.13px / 41.55px** la 390px și **60px / 69px** la 1440px.

**Numărul de rânduri ale H1**, numărate ca linii distincte din `Range.getClientRects()` și confirmate prin înălțime împărțită la line-height:

| Articol (lungimea titlului) | 390px înainte → după | 1440px înainte → după |
| --- | --- | --- |
| **Ce este terapia cognitiv-comportamentală (CBT) și pentru ce funcționează** (78) | 5 → **4** | 5 → **3** ✔ |
| Diferența dintre psiholog, psihoterapeut și psihiatru (57) | 4 → 3 | 3 → 2 |
| Atac de panică: ce să faci în primele minute (49) | 3 → 2 | 2 → 2 |

| | înainte | după |
| --- | --- | --- |
| mărime / line-height la 390px | 36.13px / 41.55px | **32px / 35.84px** |
| mărime / line-height la 1440px | 60px / 69px | **44px / 49.28px** |
| lățimea titlului la 390px | 342px (= coloana) | 342px (= coloana) |
| lățimea titlului la 1440px | 608px (= coloana) | **809.2px** (coloana are 608px) |
| marginea stângă a titlului / a textului, la 1440px | 416 / 416 | 416 / 416 |

Ținta „maximum 3 rânduri la 1440px” e atinsă pentru toate titlurile. La 390px titlul cel mai lung are 4 rânduri; acolo n-a fost stabilită o țintă.

**Verificări reluate pe build-ul final** (`verify.cjs`): rezultatele sunt identice cu §13–14.
- 24 de perechi de contrast, cu același unic fals pozitiv pe gradient (§13);
- 436 de opriri de focus, zero probleme, raport minim 7.92;
- reduced-motion: 25/25 elemente;
- diacritice: toate glifele din fonturile web.

Capturile de pagină întreagă `dupa-articol-*.webp` din §15 au fost refăcute cu noul H1. `npm run build` + garda: `14 page(s) built`, `check-placeholders: curat.`

**Capturi** (dsf 2, articolul CBT, de sus până sub antet):

| | Înainte | După |
| --- | --- | --- |
| 390px | ![](typography-tokens/inainte-articol-h1-390.webp) | ![](typography-tokens/dupa-articol-h1-390.webp) |
| 1440px | ![](typography-tokens/inainte-articol-h1-1440.webp) | ![](typography-tokens/dupa-articol-h1-1440.webp) |

---

## 18. LCP pe mobil (Lighthouse)

**Condiții, exact cum au fost:**
- Lighthouse 12.8.2, presetul implicit: `formFactor: mobile`, `throttlingMethod: simulate` (Lantern; Moto G Power, slow 4G, CPU 4×).
- Chromium 1243 headless, doar categoria performance, câte 3 rulări pe URL; raportez mediana.
- Toate cele trei versiuni au fost servite din `dist/`, pe `localhost`, de același server static (`scripts/serve.cjs`, fără compresie, `Cache-Control: no-cache`).
- La `d8867b1`, fonturile vin de la `fonts.googleapis.com` / `fonts.gstatic.com`, prin rețeaua reală a containerului, adică prin proxy. Toate cererile au răspuns 200.
- Cel mai lung articol e `/blog/ce-este-terapia-cognitiv-comportamentala/`.

**Versiunile măsurate:**
- **`develop` (înainte)**: `develop` de acum, `2bd84a6`, cu același conținut ca `daab21d`. Conține deja token-urile și fonturile self-hosted, dar nu și schimbarea de H1 de articol.
- **branch (după)**: `design/typography-tokens`, cu schimbarea din §17.
- **`d8867b1`**: `develop` dinainte de merge (Google Fonts, paleta veche), ca referință. Promptul a cerut „develop” ca stare de dinainte. Fiindcă merge-ul era deja făcut, `develop` actual nu mai e starea de dinainte de tipografie, așa că am adăugat și acest punct.

| Versiune | Pagină | LCP rulările 1 / 2 / 3 (ms) | **LCP median** | FCP median | Element LCP |
| --- | --- | --- | --- | --- | --- |
| `d8867b1` | homepage | 3981 / 4085 / 3959 | **3981 ms** | 3959 ms | `p.lead` (hero) |
| `d8867b1` | articol | 3655 / 3700 / 3662 | **3662 ms** | 2612 ms | `h1` |
| `develop` | homepage | 3302 / 3303 / 3302 | **3302 ms** | 2552 ms | `p.lead` (hero) |
| `develop` | articol | 2703 / 2702 / 2703 | **2703 ms** | 1952 ms | `h1` |
| branch | homepage | 3303 / 3303 / 3304 | **3303 ms** | 2553 ms | `p.lead` (hero) |
| branch | articol | 2705 / 2703 / 2703 | **2703 ms** | 1953 ms | `h1` |

Fonturile descărcate în rularea 1 (auditul `network-requests`):
- `d8867b1`: foaia CSS Google + 6 woff2 pe homepage, foaia CSS + 4 woff2 pe articol;
- `develop` și branch: 6 woff2 pe homepage, 4 pe articol, toate self-hosted.

> **Notă (după review):** valorile LCP de mai sus sunt **locale și simulate**. Lighthouse cu throttling Lantern, pe `localhost`, cu un server fără compresie. Sunt utile doar pentru a compara versiunile între ele, în aceleași condiții. **Referința reală vine din datele de teren**, raportul Core Web Vitals din Search Console (CrUX), după lansare. Acum nu există date de teren: site-ul are `noindex` cât timp `isLive === false`, iar traficul e zero.

```bash
node docs/typography-tokens/scripts/serve.cjs <dist> <port>     # un server pentru fiecare versiune: 4400 / 4401 / 4402
docs/typography-tokens/scripts/lh.sh                            # 3 versiuni × 2 pagini × 3 rulări
node docs/typography-tokens/scripts/h1lines.cjs <port> <prefix> docs/typography-tokens
```

`lh.sh` și `h1lines.cjs` au căile din scratchpad-ul sesiunii. Le-am păstrat ca referință verbatim pentru ce s-a rulat.

