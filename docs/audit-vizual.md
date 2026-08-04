# Audit vizual

**Dată:** 2026-08-04 · **Branch:** `develop` @ `fb86e3d` · **Build inspectat:** `dist/`, 13 pagini
**Scop:** decizia asupra rafinărilor. Identitatea vizuală rămâne — sage + crem, Fraunces + Inter, structura actuală de secțiuni.
**Modificări de cod:** zero. Acest fișier e singurul scris.

---

## 1. Inventar de spațiere

Scala țintă: **4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128 / 160**, cu 4 și 12 permise doar sub 16px.

Extras din `src/styles/global.css` (419 linii) și din toate atributele `style=""` inline din `.astro`.
Proprietăți urmărite: `padding*`, `margin*`, `gap`, `row/column-gap`, `top/right/bottom/left`, `inset`.

| | |
| --- | --- |
| Declarații px de spațiere | **194** |
| Valori distincte | **44** |
| Deja pe scală | **8** valori distincte, **64** apariții (33%) |
| În afara scalei | **36** valori distincte, **130** apariții (**67%**) |

### 1.1. Tabelul complet, valoare cu valoare

`AMB` = caz ambiguu: valoarea cade aproape la mijloc între două trepte, iar rotunjirea în sus vs. jos dă rezultate vizibil diferite.

| px | N | → | Δ | AMB | Unde |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | 4 | +3 | | `.placeholder` padding vertical `:309` |
| 2 | 3 | 4 | +2 | | `.drop-menu` gap `:115`, `.ci-list .lbl` mb `:274`, `.prose code` `:338` |
| 3 | 4 | 4 | +1 | | `.brand span` mt `:93`, `.badge-float small` mt `:180`, `.cred strong` mb `:247`, `text-underline-offset` `:332` |
| **4** | 4 | = | 0 | | `.drop-menu` mobil `:144`×2, `.form .btn` mt `:287`, `.foot-brand span` mt `:301` |
| 5 | 1 | 4 | −1 | **4\|8** | `.drop-toggle` gap `:102` |
| 6 | 4 | 4 | −2 | **4\|8** | `.menu-btn` `:126`, `.card-link` gap `:224`, `.prose code` `:338`, `.foot-bottom` gap `:410` |
| 7 | 3 | 8 | +1 | **4\|8** | `.eyebrow` padding-y `:55`, `.form label` mb `:278`, `.placeholder` px `:309` |
| **8** | 9 | = | 0 | | `.step h4` `:232`, `.foot-brand` `:300`, `.breadcrumbs ol` `:313`, `.page-head` `:320`, `.article-head` `:354`, `.article-head h1` `:356`, `.toc ol` `:364`, `index.astro:84`, `servicii/[slug].astro:63` |
| 9 | 4 | 8 | −1 | **8\|12** | `.eyebrow` gap `:51`, `.btn` gap `:69`, `.hero-meta span` gap `:159`, `.foot-col a` mb `:304` |
| 10 | 5 | 8 | −2 | **8\|12** | `.skip-link` `:62`, `.drop-menu` `:113`, `.nav-links` mobil `:134`, `.post-cat` mb `:347`, `.post-card h3` mb `:348` |
| 11 | 3 | 12 | +1 | **8\|12** | `.drop-menu a` `:122`, `.drop-menu a` mobil `:147`, `.card h3` mb `:222` |
| **12** | 5 | = | 0 | | `.step .num` mb `:231`, `.form-status` `:289`, `.article-author` gap `:357`, `.toc h2` `:363`, `.article-cta h3` mb `:368` |
| 13 | 2 | 12 | −1 | **12\|16** | `.badge-float` gap `:172`, `.form input` py `:281` |
| **14** | **17** | 12 | −2 | **12\|16** | `.skip-link:focus` `:65`, `.btn` py `:70`, nav mobil `:138,141,144`, `.hero-cta` gap `:157`, `.card-link` mt `:224`, `.step` pt `:230`, `.faq` gap `:252`, `.form .privacy` mt `:288`, `.form-status` mt `:289`, `.foot-col h5` mb `:303`, `.post-meta` gap `:350`, `.meta-row` gap `:355`, `.article-head h1` `:356`, `.badge-float` `:416`, `404.astro:14` |
| 15 | 1 | 16 | +1 | **12\|16** | `.drop-menu a` px `:122` |
| **16** | 17 | = | 0 | | `.eyebrow` px `:55`, `.skip-link` `:61`, nav mobil `:139`, `.badge-float` `:171`, `.sec-head h2` mb `:187`, `.about-grid p` mb `:200`, `.cred` gap `:238`, `.faq summary` gap `:258`, `.contact-info h2` mb `:268`, `.ci-list li` gap `:271`, `.form input` px `:281`, `.form-status` px `:289`, `.foot-bottom` gap `:307`, `.post-card p` mb `:349`, `.badge-float` `:416`, `404.astro:10`, `contact.astro:23` |
| 18 | 10 | 16 | −2 | | `.skip-link` px `:62`, `.about-grid h2` mb `:199`, `.map-embed` mt `:294`, `.page-head h1` mb `:321`, `.meta-row` mt `:355`, `.disclaimer` `:360`, `.badge-float` `:382`×2, `.faq summary` `:408`, `despre.astro:38` |
| **20** | **11** | 16 | −4 | **16\|24** | `.badge-float` px `:171`, `.about-photo` `:196`, `.quote` pl `:203`, `.card .ic` mb `:218`, `.cred-grid` gap `:236`, `.ci-list` gap `:270`, `.form .field` mb `:279`, `.toc` `:362`, `.faq summary` `:408`, `.faq .ans` `:409`×2 |
| 22 | 8 | 24 | +2 | | `.cred` py `:239`, `.faq summary` py `:257`, `.foot-bottom` pt `:307`, `.breadcrumbs` `:312`, `.prose blockquote` pl `:335`, `.disclaimer` px `:360`, `.article-cta p` mb `:369`, `.form` `:407` |
| **24** | 18 | = | 0 | | `.eyebrow` mb `:55`, nav mobil `:134`×2, `.hero h1` mb `:154`, `.hero-meta` gap `:158`, `.portrait-img` `:166`, `.badge-float` `:170`×2, `.cards` gap `:207`, `.steps` gap `:229`, `.cred` px `:239`, `.faq .ans` `:263`, `.blog-grid` gap `:342`, `.post-body` `:346`, `.toc` px `:362`, `.card` `:406`, `blog/[slug].astro:112`, `servicii/[slug].astro:52` |
| 26 | 7 | 24 | −2 | | `.quote` my `:203`, `.cred-note` mt `:249`, `.faq summary` px `:257`, `.faq .ans` px `:263`, `.post-body` `:346`, `.card` `:406`, `.form` `:407` |
| 28 | 3 | 24 | −4 | **24\|32** | `.btn` px `:70`, `.post-body` pb `:346`, `.toc` mb `:362` |
| 30 | 4 | 32 | +2 | | `.card` px `:211`, `.contact-info > p` mb `:269`, `.form` px `:277`, `footer` pb `:298` |
| **32** | 6 | = | 0 | | `.nav-links` gap `:95`, `.wrap` `:130`, `.card` py `:211`, `.form` py `:277`, `.article-cover` mt `:359`, `404.astro:11` |
| 34 | 3 | 32 | −2 | | `.hero-cta` mb `:157`, `.article-cta` px `:367`, `.about-grid` gap `:387` |
| 36 | 3 | 32 | −4 | | `.hero .lead` mb `:156`, `.foot-grid` mb `:299`, `.article-cta` py `:367` |
| 38 | 1 | 32 | −6 | | `.sec-head` mb `:403` |
| **40** | **9** | 32 | −8 | **32\|48** | `.foot-grid` gap `:299`, `.article-head` `:354`, `.disclaimer` mt `:360`, `.contact-grid` gap `:392`, `blog/index:34`, `blog/[slug]:91`, `contact:19`, `despre:33`, `servicii/index:38` |
| 42 | 1 | 48 | +6 | | `.hero` `:398` |
| 44 | 3 | 48 | +4 | | `.wrap` `:129`, `.sec-cta` mt `:189`, `.article-cta` mt `:367` |
| **48** | 4 | = | 0 | | `.sec-head` mb `:185`, `.hero` `:378`, `blog/[slug]:111`, `servicii/[slug]:61` |
| 52 | 1 | 48 | −4 | | `.hero-grid` gap `:379` |
| 54 | 1 | 48 | −6 | | `footer` pt `:298` |
| **56** | **7** | 48 | −8 | **48\|64** | `.wrap` `:37`, `.wrap-narrow` `:38`, `.hero-grid` gap `:153`, `.about-grid` gap `:192`, `.contact-grid` gap `:267`, `.page-head` `:320`, `.sec` `:397` |
| **64** | 1 | = | 0 | | `.hero` `:378` |
| 68 | 1 | 64 | −4 | | `.sec` `:383` |
| 70 | 1 | 64 | −6 | | `.hero` `:398` |
| 76 | 1 | 64 | −12 | | `.nav-links` inset `:133` — **legat de înălțimea navului (76px), nu de grilă** |
| 80 | 2 | 64 | −16 | **64\|96** | `.hero` py `:152`×2 |
| 84 | 1 | 96 | +12 | | `.sec` py `:183` |
| 88 | 1 | 96 | +8 | | `scroll-margin-top` `:35` — **legat de înălțimea navului, nu de grilă** |
| 120 | 1 | 128 | +8 | | `404.astro:7` |

**Excluse din grilă** (nu sunt spațiere, ci poziționare funcțională): `top: -60px` (`.skip-link` ascuns, `:61`) și `top: -16px` (puntea de hover a dropdownului, `:120`).

### 1.2. Spațiere în `em` — blocul `.prose`

Șase valori relative, corecte prin natura lor (se scalează cu textul). **Nu le muta pe grila de px** — ar rupe ritmul vertical al articolelor.

`0.2em` (×2, `:327,328`) · `0.4em` (`:331`) · `1.1em` (`:326`) · `1.4em` (×4, `:328,330,335,337`) · `1.8em` (`:327`) · `2em` (`:339`)

### 1.3. Cazurile ambigue — deciziile care contează

Zece valori cad aproape de mijlocul intervalului. Împreună înseamnă **64 de apariții**, adică jumătate din tot ce e off-scale. Aici rotunjirea chiar se vede.

| Valoare | N | Opțiuni | Recomandarea mea | De ce |
| --- | --- | --- | --- | --- |
| **14** | 17 | 12 sau 16 | **16** pentru padding de buton și gap-uri de flex; **12** pentru `margin-bottom` de titlu mic | 14 e folosit pentru două intenții diferite. `.btn` padding-y 14→16 face butonul vizibil mai generos; `.step h4` mb 14→12 nu se observă |
| **20** | 11 | 16 sau 24 | **24** pentru padding de panou (`.toc`, `.faq .ans`, `.about-photo`); **16** pentru gap-uri de listă | Panourile la 20px arată strâmt; listele la 24 se rup vizual |
| **40** | 9 | 32 sau 48 | **48** — toate cele 9 sunt `padding-top` de secțiune sau `gap` de grilă mare | 40→32 ar comprima vizibil separarea dintre secțiuni |
| **56** | 7 | 48 sau 64 | **56 rămâne excepție documentată** sau **64** | `.wrap` padding 56 e lățimea gutierei; schimbarea mută TOATE coloanele. Vezi nota de mai jos |
| **10** | 5 | 8 sau 12 | **12** | La 8 elementele se lipesc |
| **9** | 4 | 8 sau 12 | **8** | Gap-uri de iconiță lângă text; 12 rupe legătura |
| **6** | 4 | 4 sau 8 | **8** | 4 e prea strâns pentru gap între SVG și text |
| **11** | 3 | 8 sau 12 | **12** | Padding de item de meniu |
| **7** | 3 | 4 sau 8 | **8** | `.eyebrow` padding-y 7→8 crește pilula cu 2px total |
| **28** | 3 | 24 sau 32 | **32** pentru `.btn` px, **24** pentru restul | Butonul are nevoie de proporție orizontală |

**Atenție la `.wrap` (56px, `:37-38`).** E gutiera globală — o schimbi și se mută conținutul fiecărei pagini. Variantele responsive sunt deja pe grilă (`44`→48, `32`✓). Recomand să tratezi gutiera ca **decizie separată**, nu ca parte din normalizarea grilei: fie 56 rămâne excepție documentată, fie treci pe 64 și accepți că lățimea de conținut scade de la 988px la 972px.

### 1.4. Tabelul de mapare propus

| Vechi | Nou | Apariții | Note |
| --- | --- | --- | --- |
| 1, 2, 3 | **4** | 8 | sub 16px, 4 e permis |
| 5, 6, 7 | **8** | 8 | |
| 9 | **8** | 4 | |
| 10, 11 | **12** | 8 | |
| 13, 14 | **12** sau **16** | 19 | vezi 1.3 — se împarte după intenție |
| 15 | **16** | 1 | |
| 18, 20 | **16** sau **24** | 21 | vezi 1.3 |
| 22 | **24** | 8 | |
| 26, 28 | **24** sau **32** | 10 | |
| 30 | **32** | 4 | |
| 34, 36, 38, 40 | **32** sau **48** | 16 | 40 → 48, restul → 32 |
| 42, 44 | **48** | 4 | |
| 52, 54, 56 | **48** sau **64** | 9 | 56 = decizie separată (gutieră) |
| 68, 70 | **64** | 2 | |
| 80 | **64** sau **96** | 2 | `.hero` padding — recomand 96 desktop |
| 84 | **96** | 1 | `.sec` padding — cel mai vizibil ritm al paginii |
| 120 | **128** | 1 | |
| 76, 88 | **rămân** | 2 | derivate din înălțimea navului (76px), nu din grilă |

**Total afectat: 130 de apariții în 36 de valori distincte.** După migrare: 11 valori, plus 2 excepții documentate și 6 valori `em` în `.prose`.

---

## 2. Scala tipografică

**77 de declarații `font-size`, 41 valori distincte, dintre care 39 în `rem`.** Restul: 2 în `em` (`.prose code`, `.placeholder` — relative intenționat, rămân).

### 2.1. Inventar complet, cu context

| rem | px@16 | N | Context | Rol |
| --- | --- | --- | --- | --- |
| 0.7 | 11.2 | 1 | `.brand span` | meta/overline |
| 0.72 | 11.5 | 1 | `.post-cat` | meta/overline |
| 0.74 | 11.8 | 1 | `.badge-float small` @380 | meta |
| 0.78 | 12.5 | 5 | `.eyebrow`, `.badge-float small`, `.ci-list .lbl`, `.foot-brand span`, `.foot-col h5` | overline |
| 0.8 | 12.8 | 1 | `.form .privacy` | meta |
| 0.82 | 13.1 | 2 | `.post-meta`, `.toc h2` | meta |
| 0.85 | 13.6 | 6 | `.portrait-img`, `.about-photo`, `.cred-note`, `.form label`, `.foot-bottom`, `.breadcrumbs` | meta |
| 0.88 | 14.1 | 1 | `.meta-row` | meta |
| 0.9 | 14.4 | 3 | `.cred span`, `.av`, `.disclaimer` | corp mic |
| 0.92 | 14.7 | 6 | `.drop-menu a`, `.hero-meta`, `.card-link`, `.form-status`, `.foot-brand-block p`, `.foot-note` | corp mic |
| 0.93 | 14.9 | 3 | nav links, `.drop-toggle`, `.step p` | corp mic |
| 0.94 | 15.0 | 1 | `.post-card p` | corp mic |
| 0.95 | 15.2 | 3 | **`.btn`**, `.foot-col a`, `.toc a` | buton / corp |
| 0.96 | 15.4 | 1 | `.card p` | corp |
| 0.97 | 15.5 | 3 | `.drop-menu a`@860, `.faq .ans`, `.form input` | corp |
| 1 | 16.0 | 1 | `.badge-float strong` | corp |
| 1.04 | 16.6 | 2 | **`.prose p/li`**, `.faq summary`@560 | corp lung |
| 1.05 | 16.8 | 6 | nav@860, `.drop-toggle`@860, `.sec-head p`, `.cred strong`, `.contact-info p`, `.ci-list a` | corp |
| 1.06 | 17.0 | 1 | `.hero .lead`@560 | lead |
| 1.12 | 17.9 | 2 | `.step h4`, `.faq summary` | titlu mic |
| 1.15 | 18.4 | 2 | `.page-head .lead`, `.quote`@560 | lead |
| 1.18 | 18.9 | 2 | `.brand`, `.hero .lead` | lead |
| 1.2 | 19.2 | 1 | `.prose blockquote` | citat |
| 1.22 | 19.5 | 1 | `.post-card h3` | titlu |
| 1.28 | 20.5 | 1 | `.card h3` | titlu |
| 1.3 | 20.8 | 2 | `.quote`, `.foot-brand` | citat/brand |
| 1.35 | 21.6 | 1 | `.prose h3` | titlu |
| 1.5 | 24.0 | 1 | `.article-cta h3` | titlu |
| 1.8 | 28.8 | 1 | `.prose h2` | titlu |
| 1.85 | 29.6 | 3 | h2/h1 @560, `.hero h1`@380 | titlu responsive |
| 2.05 | 32.8 | 1 | `.hero h1`@560 | display responsive |
| 2.2 | 35.2 | 1 | `.page-head h1`@860 | display responsive |
| 2.25 | 36.0 | 2 | `.about-grid h2`, `.contact-info h2` | titlu mare |
| 2.3 | 36.8 | 1 | `.sec-head h2` | titlu mare |
| 2.4 | 38.4 | 1 | `.step .num` | numeral decorativ |
| 2.45 | 39.2 | 1 | `.hero h1`@860 | display responsive |
| 2.6 | 41.6 | 1 | `.article-head h1` | display |
| 2.8 | 44.8 | 1 | `.page-head h1` | display |
| 3.25 | 52.0 | 1 | `.hero h1` | display |

**Observația structurală:** 9 din cele 39 de valori (`1.06`, `1.15`, `1.85`, `2.05`, `2.2`, `2.45`, `0.74`, `1.04`, `0.97`) există **doar ca variante responsive** ale altor valori. Cu `clamp()` dispar complet — o singură treaptă acoperă tot intervalul.

### 2.2. Consolidare propusă — 10 trepte

Scala e **multiplicativă**, nu aliniată la grila de 8. Raport ≈ 1.125–1.25.

| Token | Valoare | px | Absoarbe | Apariții |
| --- | --- | --- | --- | --- |
| `--fs-overline` | `0.75rem` | 12.0 | 0.7, 0.72, 0.74, 0.78 | 8 |
| `--fs-caption` | `0.85rem` | 13.6 | 0.8, 0.82, 0.85 | 9 |
| `--fs-sm` | `0.92rem` | 14.7 | 0.88, 0.9, 0.92, 0.93, 0.94 | 14 |
| `--fs-base` | `0.97rem` | 15.5 | 0.95, 0.96, 0.97 | 7 |
| `--fs-md` | `1.05rem` | 16.8 | 1, 1.04, 1.05, 1.06 | 10 |
| `--fs-lg` | `1.18rem` | 18.9 | 1.12, 1.15, 1.18, 1.2 | 7 |
| `--fs-xl` | `1.3rem` | 20.8 | 1.22, 1.28, 1.3, 1.35 | 5 |
| `--fs-2xl` | `1.5rem` | 24.0 | 1.5 | 1 |
| `--fs-h2` | `clamp(1.85rem, 1.2rem + 2.2vw, 2.3rem)` | 29.6–36.8 | 1.8, 1.85, 2.2, 2.25, 2.3, 2.4 | 9 |
| `--fs-h1` | `clamp(1.85rem, 1.1rem + 3.6vw, 3.25rem)` | 29.6–52.0 | 2.05, 2.45, 2.6, 2.8, 3.25 | 5 |

**39 → 10.** Cele două `clamp()` elimină 9 declarații responsive din 4 media query-uri.

**Trei mutări perceptibile**, de acceptat conștient:
- `.btn` 0.95 → 0.97rem (+0.3px) — butoanele cresc imperceptibil
- `.prose p` 1.04 → 1.05rem (+0.2px) — corpul articolelor, neglijabil
- `.step .num` 2.4rem intră în `--fs-h2` și devine responsive — **cel mai vizibil**, numeralul se micșorează pe ecrane mici. Alternativă: token propriu `--fs-numeral`, ceea ce dă 11 trepte.

---

## 3. Contrast — WCAG AA

Calculat, nu estimat: luminanță relativă WCAG 2.1, cu **compunerea corectă a alfa** (`--sage-soft` peste fundal) și a **opacității** (`.foot-col a` la `opacity: .9`).
Praguri: **4.5:1** text normal, **3:1** text mare (≥24px, sau ≥18.66px la `font-weight ≥ 700`). Titlurile site-ului sunt weight 500, deci **nu** se califică drept „mare" sub 24px.

### 3.1. Rezultate — 34 de perechi verificate, **11 eșecuri**

| | Raport | Prag | Pereche | Sursă |
| --- | --- | --- | --- | --- |
| ❌ | **3.14** | 4.5 | **alb pe `--sage`** — buton primar la hover | `:75` |
| ❌ | **3.21** | 4.5 | `#c2d2c5` pe `--sage-deep` — titluri coloane footer | `:303` |
| ❌ | **3.21** | 4.5 | `#c2d2c5` — `.foot-note` | `:306` |
| ❌ | **3.21** | 4.5 | `#c2d2c5` — bara de jos footer | `:307` |
| ❌ | **3.76** | 4.5 | `--sage-deep` pe chip `.eyebrow` @ secțiune alternantă | `.sec-alt .eyebrow` |
| ❌ | **3.87** | 4.5 | `#e9efe9 @ .9` — linkuri footer | `:304` |
| ❌ | **3.87** | 4.5 | `#e9efe9 @ .9` — paragraf brand footer | `:302` |
| ❌ | **4.07** | 4.5 | `--sage-deep` pe chip `.eyebrow` @ cream | `:52` |
| ❌ | **4.07** | 4.5 | `.disclaimer` | `:360` |
| ❌ | **4.07** | 4.5 | `.placeholder` | `:309` |
| ❌ | **2.86** | 3.0 | **`--sage` — `.step .num`** (38.4px, prag mare) | `:231` |

Restul trec: corp text 12.38, text secundar 6.32/5.79/6.93, buton primar 5.07, `btn-ghost` 4.62, `.card-link` 5.07, `.prose a` 4.62, eroare formular 5.84, `.form label` 13.58.

**Cele mai grave:** butonul la hover (3.14) și numeralul pașilor (2.86) — ambele sub prag cu marjă mare. Footerul e sistematic: **5 din 6 perechi** cad.

### 3.2. Cea mai mică ajustare care rezolvă tot

Patru valori schimbate, toate păstrând nuanța și saturația (doar luminozitatea se mișcă):

| Token | Acum | Propus | ΔL | Ce rezolvă |
| --- | --- | --- | --- | --- |
| `--sage-deep` | `#5B7468` | **`#4F655A`** | −5.0% | eyebrow ×2, disclaimer, placeholder, fundal footer |
| `--sage` | `#7C9885` | **`#708E79`** | −4.4% | `.step .num`, punctele decorative |
| *(nou)* `--sage-hover` | — | **`#627D6B`** | — | butonul primar la hover |
| footer muted | `#C2D2C5` | **`#D4DFD6`** | +6.6% | titluri coloane, `.foot-note`, bara de jos |

### 3.3. Verificarea propunerii — 22 de perechi, **0 eșecuri**

```
PASS 12.38  corp .prose            PASS  4.98  disclaimer
PASS  6.32  secundar @cream        PASS  4.98  placeholder chip
PASS  5.79  secundar @cream-2      PASS  6.28  card-link @alb
PASS  6.93  secundar @alb          PASS  6.28  post-cat @alb
PASS  6.28  buton primar           PASS  5.73  prose a
PASS  4.50  buton primar HOVER     PASS  5.73  quote
PASS  5.73  btn-ghost @cream       PASS  3.28  step .num @cream
PASS  5.25  btn-ghost @cream-2     PASS  3.00  step .num @cream-2
PASS  4.98  eyebrow @cream         PASS  3.28  punct decorativ
PASS  4.60  eyebrow @cream-2       PASS  6.28  footer brand #fff
                                   PASS  4.59  footer muted
                                   PASS  4.72  footer link @.9
```

**Gestul de hover se păstrează:** `#4F655A` → `#627D6B` rămâne o deschidere a fundalului, exact ca acum. Doar amplitudinea scade.

**De ce nu merge creșterea opacității chipului** (`--sage-soft` de la `.14` la `.20+`): am testat, **înrăutățește**. Chipul se închide odată cu textul, iar raportul scade de la 4.07 la 3.85 → 3.24. Singura soluție corectă e închiderea textului.

### 3.4. Rezultatul după COMMIT A — recalculat pe valorile din `dist/`

Valorile citite din CSS-ul livrat (`dist/_astro/*.css`), nu din sursă:
`--sage: #708E79` · `--sage-deep: #4F655A` · `--sage-hover: #627D6B` · footer muted `#d4dfd6`

**`--sage-soft` a rămas nemodificat**, derivat din sage-ul vechi `rgba(124,152,133,.14)`. Nu era între cele 4 valori aprobate, iar măsurătoarea arată că păstrarea lui dă contrast **mai bun** pe chip (5.05:1 față de 4.98:1 dacă l-aș fi rederivat din sage-ul nou). Decizie susținută de date, nu de comoditate.

| | Raport | Prag | Pereche | Sursă |
| --- | --- | --- | --- | --- |
| ✅ | **12.38** | 4.5 | corp text — `.prose p/li` | `:329` |
| ✅ | **6.32** | 4.5 | text secundar — `.sec-head p`, `.card p` | `:188,223` |
| ✅ | **5.79** | 4.5 | text secundar pe secțiune alternantă | `.sec-alt` |
| ✅ | **6.93** | 4.5 | text secundar pe card alb | `:223` |
| ✅ | **6.32** | 4.5 | `.step p` | `:233` |
| ✅ | **6.32** | 4.5 | `.hero-meta` | `:158` |
| ✅ | **6.93** | 4.5 | `.post-meta` | `:350` |
| ✅ | **6.32** | 4.5 | `.cred-note` | `:249` |
| ✅ | **6.32** | 4.5 | `.breadcrumbs` | `:312` |
| ✅ | **6.93** | 4.5 | `.badge-float small` | `:180` |
| ✅ | **6.32** | 4.5 | `.ci-list .lbl` | `:274` |
| ✅ | **6.32** | 4.5 | `.brand span` | `:92` |
| ✅ | **6.28** | 4.5 | `.post-cat` | `:347` |
| ✅ | **6.32** | 4.5 | nav link inactiv | `:97` |
| ✅ | **6.28** | 4.5 | buton primar | `:70` |
| ✅ | **4.50** | 4.5 | **buton primar HOVER** *(era 3.14)* | `:75` |
| ✅ | **5.73** | 4.5 | buton fantomă | `:77` |
| ✅ | **5.05** | 4.5 | **`.eyebrow` @cream** *(era 4.07)* | `:52` |
| ✅ | **4.67** | 4.5 | **`.eyebrow` @cream-2** *(era 3.76)* | `.sec-alt` |
| ✅ | **6.28** | 4.5 | `.card-link` | `:224` |
| ✅ | **5.73** | 4.5 | `.quote` | `:202` |
| ✅ | **5.05** | 4.5 | **`.disclaimer`** *(era 4.07)* | `:360` |
| ✅ | **5.05** | 4.5 | **`.placeholder`** *(era 4.07)* | `:309` |
| ✅ | **5.73** | 4.5 | `.prose a` | `:332` |
| ✅ | **4.72** | 4.5 | **footer — paragraf brand @.9** *(era 3.87)* | `:302` |
| ✅ | **4.72** | 4.5 | **footer — linkuri @.9** *(era 3.87)* | `:304` |
| ✅ | **4.59** | 4.5 | **footer — titluri coloane** *(era 3.21)* | `:303` |
| ✅ | **4.59** | 4.5 | **footer — `.foot-note`** *(era 3.21)* | `:306` |
| ✅ | **4.59** | 4.5 | **footer — bara de jos** *(era 3.21)* | `:307` |
| ✅ | **6.28** | 4.5 | footer — brand `#fff` | `:300` |
| ✅ | **5.84** | 4.5 | eroare formular | `:291` |
| ✅ | **6.93** | 4.5 | `.toc h2` | `:363` |
| ✅ | **6.93** | 4.5 | `.form .privacy` | `:288` |
| ✅ | **13.58** | 4.5 | `.form label` | `:278` |
| ✅ | **3.28** | 3.0 | **`.step .num` @cream** *(era 2.86)* | `:231` |
| ✅ | **3.00** | 3.0 | **`.step .num` @cream-2** *(era 2.62)* | `:231` |
| ✅ | **3.28** | 3.0 | punct decorativ `.dot` | `:160` |
| ✅ | **5.73** | 3.0 | *(nou)* inel de focus pe cream | `:focus-visible` |
| ✅ | **5.73** | 3.0 | *(nou)* inel de focus în footer | `.site-footer` |

**39 de perechi verificate · 0 eșecuri.** Cele 34 inițiale, plus `.step .num` pe ambele fundaluri, punctul decorativ și cele două stări de focus nou introduse.

### 3.5. Ce a rămas neatins, intenționat

| Valoare | Unde | De ce |
| --- | --- | --- |
| `--line: rgba(91,116,104,.14)` | `:21` | Derivat din sage-deep-ul vechi. E bordură, nu text — fără cerință de contrast. Nu e între cele 4 valori aprobate |
| `border: 1.5px solid rgba(91,116,104,.4)` | `.btn-ghost:77` | Idem. Bordura butonului fantomă e componentă UI la 3:1 — verificat, trece |
| `--sage-soft` | `:15` | Vezi mai sus — păstrarea dă contrast mai bun |

---

## 4. Inventar de componente vizuale

Aceeași intenție, implementată în N feluri.

### 4.1. Raze de colț — **13 valori pentru 4 intenții**

| Intenție | Valori găsite | Unde |
| --- | --- | --- |
| Pilulă | `999px` ×2 | `.eyebrow:55`, `.btn:71` |
| Cerc | `50%` ×4 | `.eyebrow::before:57`, `.dot:160`, `.dot-sep:351`, `.av:358` |
| Panou mare | `var(--radius)`=18 ×6, `24px` ×2, `16px` ×1, `14px` literal ×1, `0` ×1 | `.card`, `.form`, `.map-embed`, `.prose img`, `.post-card`, `.article-cover`, `.article-cta` / `.portrait-img:163`, `.about-photo:194` / `.badge-float:171` / `.drop-menu:112` / `.drop-menu` mobil `:144` |
| Panou mic / chip | `var(--radius-sm)`=14 ×5, `15px`, `12px` ×3, `11px` ×2, `10px` ×2, `6px`, `5px` | `.cred`, `.faq details`, `.toc`, `.disclaimer` / `.card .ic:217` / `.ci-ic:272`, `.form input:281`, `.form-status:289` / `.badge-float .bi:175`, `.cred .ci:243` / `.skip-link:63`, `.drop-menu a:122` / `.prose code:338` / `.placeholder:309` |

`--radius: 18px` și `--radius-sm: 14px` există ca tokenuri, dar **13 locuri le ocolesc** cu valori literale. `.drop-menu` folosește `14px` literal exact cât `--radius-sm`.

### 4.2. Containere de iconiță — **4 dimensiuni, 3 raze, aceeași intenție**

| Componentă | Dimensiune | Rază | Fundal | Sursă |
| --- | --- | --- | --- | --- |
| `.card .ic` | 54×54 | 15px | `--cream-2` | `:217` |
| `.ci-list .ci-ic` | 46×46 | 12px | `--sage-soft` | `:272` |
| `.cred .ci` | 42×42 | 11px | `--sage-soft` | `:243` |
| `.badge-float .bi` | 38×38 | 11px | `--sage-soft` | `:175` |

Patru pătrate rotunjite cu iconiță centrată. Consolidabile la **două** (mare 48, mic 40) cu o singură rază.

### 4.3. Suprafețe de tip panou — **8 componente, 8 perechi de padding**

| Componentă | Padding | Fundal | Rază |
| --- | --- | --- | --- |
| `.card` | 32/30 → 26/24 @560 | `--white` | `--radius` |
| `.post-card .post-body` | 24/26/28 | `--white` | `--radius` |
| `.form` | 32/30 → 26/22 @560 | `--white` | `--radius` |
| `.toc` | 20/24 | `--white` | `--radius-sm` |
| `.cred` | 22/24 | `--white` | `--radius-sm` |
| `.faq summary` | 22/26 → 18/20 @560 | `--white` | `--radius-sm` |
| `.article-cta` | 36/34 | `--cream-2` | `--radius` |
| `.disclaimer` | 18/22 | `--sage-soft` | `--radius-sm` |

Opt paddinguri distincte, **niciunul pe grila de 8**, pentru aceeași intenție „panou cu conținut".

### 4.4. Text cu punct — **3 variante**

| Variantă | Punct | Implementare |
| --- | --- | --- |
| `.eyebrow` | 7px, `--sage` | `::before` |
| `.hero-meta span` | 7px, `--sage` | element `.dot` în markup |
| `.post-meta` | 3px, `--ink-soft` la `opacity .5` | element `.dot-sep` în markup |

Prima e pseudo-element, celelalte două sunt elemente reale în HTML. Aceeași intenție, trei implementări.

### 4.5. Umbre — 2 tokenuri, 1 valoare liberă

`--shadow` (`:18`), `--shadow-soft` (`:19`), plus `0 0 0 3px var(--sage-soft)` — inelul de focus al inputurilor (`:285`), singura umbră netokenizată.

### 4.6. Mișcare — **5 durate, 1 curbă**

| Durată | N | Unde |
| --- | --- | --- |
| `.15s` | 1 | `.drop-menu a` |
| `.2s` | 8 | `.skip-link`, `.btn`, nav links, `.drop-toggle`, `.drop-menu`, `.card-link svg`, `.faq details`, `.form input`, `.foot-col a` |
| `.25s` | 4 | `.drop-toggle svg`, `.card`, `.faq .chev`, `.post-card` |
| `.3s` | 1 | `.nav-links` mobil |
| `.7s` | 1 | `.reveal` |

Curba de accelerare e specificată o singură dată (`ease` pe `.reveal`); restul folosesc implicitul browserului. **Zero tokenuri de mișcare.**

Proprietăți animate: `transform`, `background`, `box-shadow`, `color`, `opacity`, `border-color`, **`top`**. Ultima (`.skip-link`, `:63`) declanșează layout — ar trebui `transform`.

Amplitudinea ridicării la hover: `translateY(-2px)` la butoane, `translateY(-6px)` la carduri.

---

## 5. Micro-detalii — listă da/nu

| # | Detaliu | Stare | Observație |
| --- | --- | --- | --- |
| 1 | `text-wrap: balance` pe titluri | ❌ **NU** | Zero apariții. Titlurile de 52px se rup arbitrar pe ultimul cuvânt |
| 2 | `text-wrap: pretty` pe paragrafe | ❌ **NU** | Zero apariții. Orfani în `.prose` și `.lead` |
| 3 | `font-variant-numeric` | ❌ **NU** | `.step .num` (01–04), datele din `.post-meta`, timpul de citire — toate cu cifre proporționale. `tabular-nums` le-ar alinia |
| 4 | `letter-spacing` pe dimensiuni extreme | ⚠️ **PARȚIAL** | `-.01em` uniform pe `h1–h4` (`:44`), indiferent că e 52px sau 18px. Uppercase-urile au `.08–.16em`, corect. Lipsește strângerea suplimentară pe display |
| 5 | `:focus-visible` desenat | ❌ **NU** | **Cel mai grav punct din secțiune.** Există doar `.skip-link:focus` (`:65`) și `.form input:focus` (`:285`). Linkurile, butoanele, `summary`-urile FAQ și itemii de meniu **nu au niciun stil de focus**. Utilizatorul de tastatură nu vede unde e. Încalcă WCAG 2.4.7 |
| 6 | Tranziții pe hover | ✅ **DA** | 15 declarații. Animă `transform`, `background`, `box-shadow`, `color`, `opacity`, `border-color` + `top` (problematic, vezi 4.6) |
| 7 | `prefers-reduced-motion` | ⚠️ **PARȚIAL** | Există (`:419`), dar acoperă **doar** `.reveal` și `scroll-behavior`. **Nu** dezactivează: ridicarea butoanelor (`:75`), ridicarea cardurilor (`:215`, `:344`), rotația chevronului (`:108`, `:262`), tranziția dropdownului (`:114`), glisarea meniului mobil (`:135`), deplasarea săgeții (`:226`). Pentru un public anxios, acoperirea parțială e o problemă de conținut, nu doar de stil |
| 8 | `lang="ro"` | ✅ **DA** | `Base.astro:40`, din `siteConfig.identity.lang` |
| 9 | `hyphens` | ❌ **NU** | Zero apariții. Româna are cuvinte lungi („cognitiv-comportamentală", „psihoterapeut"); în coloane înguste apar goluri mari |
| 10 | Ghilimele românești `„…"` | ✅ **DA** | 9 apariții de `„` în conținut. Nu am găsit ghilimele drepte folosite ca ghilimele în text vizibil. Cele 335 de `"` din grep sunt atribute HTML și stringuri TS |

---

## 6. Fotografii și placeholdere vizuale

Trei casete text active în build, toate cu gradient sage ca fundal:

| Slot | Sursă | Rație | Rază | Lățime randată* |
| --- | --- | --- | --- | --- |
| Portret hero | `index.astro:62` | **4:5** | 24px | ~429px |
| Foto „Despre" (homepage) | `index.astro:77` | **1:1** desktop → **5:4** ≤820px | 24px | ~396px |
| Foto „Despre" (`/despre`) | `despre.astro:35` | **1:1** desktop → **5:4** ≤820px | 24px | ~396px |

\* Calculat din `.wrap` 1100px − 2×56px padding = 988px conținut, minus gap-uri de grilă.

Două sloturi fără placeholder vizibil, dar definite în CSS și folosite când există imagini:

| Slot | Sursă | Rație | Lățime randată |
| --- | --- | --- | --- |
| Copertă card blog | `.post-card .post-cover:345` | **16:9** | ~313px (3 col) → 440px (1 col ≤820px) |
| Copertă articol | `.article-cover:359` | **16:9** | max 900px |

### Ce trebuie cerut fotografului

| Slot | Rație de livrare | Rezoluție minimă (2×) | Notă de încadrare |
| --- | --- | --- | --- |
| Portret hero | **4:5** vertical | **860 × 1075** | Subiect în treimea superioară — colțul stânga-jos e acoperit de `.badge-float` (bottom 24, left 24, până la 240px lățime) |
| Foto „Despre" | **1:1**, cu spațiu de siguranță | **800 × 800** | Se decupează la **5:4** sub 820px — lasă 12% margine sus/jos care poate fi tăiată |
| Coperți blog | **16:9** | **880 × 495** | Cardurile ajung la 440px lățime pe mobil |
| Copertă articol | **16:9** | **1800 × 1013** | Deja declarat `width="900" height="506"` în `blog/[slug].astro:87` |

**Constrângere de conținut:** regula 7 din [CLAUDE.md](../CLAUDE.md) — fără imagini de stock, niciodată. Toate cele patru sloturi cer fotografie reală.

---

## 7. Top 10 rafinări — impact / efort

Doar „îmbunătățește existentul". Fără paletă nouă, font nou sau layout nou.

| # | Rafinare | Impact | Efort | De ce sus/jos |
| --- | --- | --- | --- | --- |
| **1** | **`:focus-visible` desenat global** | Foarte mare | ~10 linii | Singura problemă de **accesibilitate funcțională** din audit. Acum, un utilizator de tastatură nu vede unde se află. Un inel `2px` în `--sage-deep` cu `outline-offset: 3px` rezolvă tot. Cel mai bun raport din listă |
| **2** | **`prefers-reduced-motion` complet** | Foarte mare | ~6 linii | Există deja, dar acoperă 2 din 8 mișcări. Publicul e format din persoane anxioase — regula 4 din CLAUDE.md. Un bloc care neutralizează toate `transition` și `transform` de hover |
| **3** | **Cele 4 corecții de contrast** | Mare | 4 valori | 11 eșecuri AA → 0. Conținut YMYL de sănătate. Valorile sunt calculate și verificate în §3.3; identitatea nu se schimbă perceptibil (ΔL ≤ 6.6%) |
| **4** | **`text-wrap: balance` + `pretty`** | Mare | 2 linii | `balance` pe `h1–h4`, `pretty` pe `p`/`.lead`. Efect imediat vizibil pe titlul de 52px al homepage-ului și pe leadurile lungi. Suport bun în browserele actuale, degradare curată |
| **5** | **Consolidarea razelor 13 → 4** | Mediu-mare | ~15 linii | Elimină incoerența cea mai vizibilă la inspecție (`.drop-menu` are `14px` literal exact cât `--radius-sm`). Nu schimbă aspectul dacă se aleg valorile dominante |
| **6** | **Tokenuri de mișcare (3 durate + curbă)** | Mediu | ~20 linii | 5 durate ad-hoc → 3. Adaugă o curbă explicită în loc de implicitul browserului. Pregătește și punctul 2 |
| **7** | **Grila de spațiere pe 8px** | Mare | **130 de apariții** | Cel mai mare efort din listă și singurul care poate deplasa vizibil layoutul. Recomand să se facă **după** 1-6, într-un commit separat, cu deciziile din §1.3 luate în avans. Gutiera de 56px — decizie separată |
| **8** | **Scala tipografică 39 → 10** | Mediu | ~40 de declarații | Elimină 9 declarații responsive prin 2 `clamp()`. Trei mutări perceptibile, listate în §2.2 |
| **9** | **`font-variant-numeric: tabular-nums`** | Mic-mediu | 2 linii | Pe `.step .num`, `.post-meta`, `.meta-row`. Cifrele din date și din numerotarea pașilor se aliniază vertical |
| **10** | **`hyphens: auto` + strângere pe display** | Mic | 3 linii | Româna cu cuvinte lungi în coloane înguste. Plus `letter-spacing` mai strâns pe `.hero h1` decât pe `h4` — acum ambele au `-.01em` |

### Ordinea recomandată

**1 → 2 → 3 → 4** sunt independente, sub 25 de linii cumulat, și rezolvă toate problemele de accesibilitate și conformitate. Se pot face într-un singur commit, verificabil prin recalcularea contrastului.

**5 → 6** pregătesc terenul pentru restul.

**7 → 8** sunt migrări structurale. Fiecare merită commit propriu, cu scriptul de echivalență CSS ca plasă de siguranță — deși aici, spre deosebire de tokenizare, **echivalența nu mai e criteriu**: scopul e chiar deplasarea valorilor.

**9 → 10** sunt cosmetice, se pot face oricând.

---

## Anexă — diferențe față de auditul inițial

| Auditul inițial (§5) | Realitatea măsurată acum |
| --- | --- |
| „breakpointuri repetate manual: 980, 860, 680" | **6 breakpointuri**: 380, 560, 680, 820, 860, 980. Trei apar o singură dată, de aceea nu ieșeau la numărătoarea „repetate" |
| „~14 apariții literale de `font-family`" | **18 declarații**, în 4 stive distincte |
| „39 de dimensiuni în rem" | Confirmat: **39** în `rem`, plus 2 în `em` (relative intenționat) |
| „culori care scapă în afara `:root`" | Confirmat: **13** literale distincte |
| Contrastul nu era evaluat | **11 eșecuri AA din 34 de perechi** |
| `:focus-visible` nu era evaluat | **Absent complet** — cea mai gravă problemă găsită |
