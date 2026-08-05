# Rafinări vizuale — starea finală

**Dată:** 2026-08-04 · **Branch:** `develop` · **Commituri:** `6a196ce` … `7c89e77`

Acesta e documentul de referință pentru întrebarea „de ce e valoarea asta așa".
[docs/audit-vizual.md](audit-vizual.md) rămâne diagnosticul care a dus la aceste
schimbări; aici e rezultatul și raționamentul din spatele fiecărei decizii.

**Ce NU s-a schimbat:** identitatea vizuală. Sage + crem, Fraunces + Inter,
aceeași structură de secțiuni. Planul anterior de redesign, cu paletă nouă și
Newsreader, a fost anulat înainte de execuție.

---

## 1. Cele cinci commituri

| Commit | Ce | Fișiere |
| --- | --- | --- |
| `6a196ce` | Accesibilitate: focus vizibil, mișcare redusă completă, contrast AA, `text-wrap` | `global.css` |
| `a357147` | Raze consolidate, tokenuri de mișcare, `.skip-link` pe `transform` | `global.css` |
| `46d042a` | `tokens.css` cu `@layer`, scală tipografică 39 → 11, fonturi, culori scăpate, `/dev/tokens` | `tokens.css`, `global.css`, `Base.astro`, `astro.config.mjs`, `dev/tokens.astro` |
| `b23d3e7` | Migrarea spațierii pe grila de 8px | `global.css`, 4 pagini `.astro` |
| `7c89e77` | Cifre tabulare, despărțire în silabe, strângere pe display | `global.css` |

Plus ajustarea finală a celor două paddinguri verticale de 56px (vezi §4.2).

---

## 2. Sistemul de tokenuri

Tot ce e vizual stă acum în [src/styles/tokens.css](../src/styles/tokens.css),
importat în `Base.astro` **înaintea** lui `global.css`.

Ordinea de cascadă e declarată explicit: `@layer tokens, base, components, utilities`.
`global.css` rămâne **nelayered**, deci păstrează prioritatea de dinainte —
CSS nelayered bate orice strat. Mutarea componentelor în `@layer components`
ar schimba specificitatea și e un pas separat, neefectuat.

Pagina de dezvoltare **[/dev/tokens](../src/pages/dev/tokens.astro)** randează
vizual tot sistemul. `noindex` explicit și permanent — nu derivat din `isLive`,
ca să rămână neindexabilă și după lansare. Exclusă din sitemap prin filtrul
`/dev/` din `astro.config.mjs`.

### 2.1 Paleta — de ce s-au mutat trei culori

| Token | Vechi | Nou | De ce |
| --- | --- | --- | --- |
| `--sage-deep` | `#5B7468` | `#4F655A` | `.eyebrow` cădea la 4.07:1 pe crem și 3.76:1 pe crem-2 |
| `--sage` | `#7C9885` | `#708E79` | `.step .num` (38.4px) cădea la 2.86:1, sub pragul de 3:1 pentru text mare |
| `--sage-hover` | *(inexistent)* | `#627D6B` | alb pe `--sage` la hover dădea 3.14:1; imposibil de reparat prin luminanță, fiindcă albul nu poate deveni mai deschis |
| footer secundar | `#C2D2C5` | `#D4DFD6` | 3.21:1 pe fundalul footerului |

Nuanța și saturația sunt păstrate în toate trei; se mișcă **doar luminozitatea**,
cu ΔL ≤ 5%. Identitatea nu se schimbă perceptibil.

**`--sage-soft` a rămas derivat din sage-ul VECHI**, intenționat. Verificat, nu
presupus: păstrat dă 5.05:1 pe chip, rederivat din sage-ul nou ar da 4.98:1.
Valoarea mai bună a câștigat.

**`--line` și `--c-ghost-border` au rămas** derivate tot din sage-ul vechi. Sunt
borduri, nu text, deci fără prag de contrast — și erau în afara celor patru
valori aprobate.

### 2.2 Scala tipografică — 39 → 11

Scala e **multiplicativă** (raport ≈1.125–1.25), nu aliniată la grila de 8.
Grila e pentru spațiere; dimensiunile de font urmează un raport, nu un pas fix.

| Token | Valoare | px | Absoarbe |
| --- | --- | --- | --- |
| `--fs-overline` | `.75rem` | 12.0 | .7, .72, .74, .78 |
| `--fs-caption` | `.85rem` | 13.6 | .8, .82, .85 |
| `--fs-sm` | `.92rem` | 14.7 | .88, .9, .92, .93, .94 |
| `--fs-base` | `.97rem` | 15.5 | .95, .96, .97 |
| `--fs-md` | `1.05rem` | 16.8 | 1, 1.04, 1.05, 1.06 |
| `--fs-lg` | `1.18rem` | 18.9 | 1.12, 1.15, 1.18, 1.2 |
| `--fs-xl` | `1.3rem` | 20.8 | 1.22, 1.28, 1.3, 1.35 |
| `--fs-2xl` | `1.5rem` | 24.0 | 1.5 |
| `--fs-h2` | `clamp(1.85rem, 1.2rem + 2.2vw, 2.3rem)` | 29.6 → 36.8 | 1.8, 2.25, 2.3 |
| `--fs-h1` | `clamp(1.85rem, 1.1rem + 3.6vw, 3.25rem)` | 29.6 → 52.0 | 2.6, 2.8, 3.25 |
| `--fs-numeral` | `2.4rem` | 38.4 | 2.4 |

69 de declarații migrate. Cele două `clamp()` au permis **eliminarea a 6
suprascrieri responsive** de h1/h2 din 3 media query-uri — dimensiunile scalează
acum continuu cu viewportul, nu în trepte.

`--fs-numeral` e treaptă proprie ca `.step .num` să NU devină responsive: e un
element decorativ de dimensiune fixă, nu un titlu.

Singurele valori literale rămase sunt cele două în `em` — `.prose code` și
`.placeholder` — relative intenționat față de textul din jur.

### 2.3 Fonturi — 18 declarații, 4 stive → 2 tokenuri

```
--font-display: 'Fraunces', Georgia, serif
--font-body:    'Inter', system-ui, -apple-system, sans-serif
```

Stivele scurte (`'Fraunces', serif` și `'Inter', sans-serif`) primesc acum
fallback-urile complete. Diferență vizibilă **doar** dacă fontul web nu se
încarcă — caz în care rezultatul e mai bun decât înainte.

### 2.4 Raze — 13 → 7, nu 4

| Token | Valoare | Absoarbe | Δ max |
| --- | --- | --- | --- |
| `--radius-pill` | 999px | — | 0 |
| `--radius-full` | 50% | — | 0 |
| `--radius-lg` | 24px | — | 0 |
| `--radius` | 18px | 16px | 2px |
| `--radius-sm` | 14px | 15px | 1px |
| `--radius-xs` | 11px | 12px, 10px | 1px |
| `--radius-chip` | 6px | 5px | 1px |

Planul cerea 4 tokenuri. **Nu s-a putut fără a schimba aspectul** — vezi §4.1.

### 2.5 Mișcare — 5 durate → 3

`--dur-fast: .15s` · `--dur-base: .2s` · `--dur-slow: .7s` ·
`--ease: cubic-bezier(.2, 0, .2, 1)`

`.25s` (4 apariții) și `.3s` (1) au intrat în `--dur-base`; Δ ≤ 100ms,
imperceptibil. `--dur-slow` rămâne rezervat intrării elementelor `.reveal`.

Curba era implicitul browserului (`ease`). Acum e o decelerare lină, fără
supra-depășire — o alegere care ține de regula 4 din `CLAUDE.md`: publicul e
format din persoane anxioase, iar mișcarea nu trebuie să tresară.

`.skip-link` anima `top`, ceea ce declanșează layout la fiecare cadru. Acum se
mișcă prin `transform`, pe compositor. Poziția finală e identică.

---

## 3. Contrast — tabelul final

**39 de perechi verificate, 0 eșecuri.** Praguri WCAG 2.1 AA: 4.5:1 text normal,
3:1 text mare (≥24px la weight <700) și componente grafice.

Calculate din CSS-ul livrat în `dist/`, nu din sursă.

| Pereche | Raport | Prag | Context | |
| --- | --- | --- | --- | --- |
| corp text `.prose` | 12.38:1 | 4.5 | 16.6px | PASS |
| text secundar @cream | 6.32:1 | 4.5 | 16.8px | PASS |
| text secundar @cream-2 | 5.79:1 | 4.5 | 16.8px | PASS |
| text secundar @alb | 6.93:1 | 4.5 | 15.4px | PASS |
| `.step p` | 6.32:1 | 4.5 | 14.9px | PASS |
| `.hero-meta` | 6.32:1 | 4.5 | 14.7px | PASS |
| `.post-meta` | 6.93:1 | 4.5 | 13.1px | PASS |
| `.cred-note` | 6.32:1 | 4.5 | 13.6px | PASS |
| `.breadcrumbs` | 6.32:1 | 4.5 | 13.6px | PASS |
| `.badge-float small` | 6.93:1 | 4.5 | 12.5px | PASS |
| `.ci-list .lbl` | 6.32:1 | 4.5 | 12.5px | PASS |
| `.brand span` | 6.32:1 | 4.5 | 11.2px | PASS |
| `.post-cat` | 6.28:1 | 4.5 | 11.5px | PASS |
| nav link | 6.32:1 | 4.5 | 14.9px | PASS |
| **buton primar** | **6.28:1** | 4.5 | 15.5px | PASS |
| **buton primar HOVER** | **4.50:1** | 4.5 | 15.5px | PASS |
| `.btn-ghost` | 5.73:1 | 4.5 | 15.5px | PASS |
| **`.eyebrow` @cream** | **5.05:1** | 4.5 | 12px | PASS |
| **`.eyebrow` @cream-2** | **4.67:1** | 4.5 | 12px | PASS |
| `.card-link` | 6.28:1 | 4.5 | 14.7px | PASS |
| `.quote` | 5.73:1 | 4.5 | 20.8px | PASS |
| **`.disclaimer`** | **5.05:1** | 4.5 | 14.4px | PASS |
| **`.placeholder`** | **5.05:1** | 4.5 | 14.7px | PASS |
| `.prose a` | 5.73:1 | 4.5 | 16.6px | PASS |
| **footer paragraf @.9** | **4.72:1** | 4.5 | 14.7px | PASS |
| **footer linkuri @.9** | **4.72:1** | 4.5 | 15.2px | PASS |
| **footer titluri coloane** | **4.59:1** | 4.5 | 12px | PASS |
| **footer `.foot-note`** | **4.59:1** | 4.5 | 14.7px | PASS |
| **footer bara de jos** | **4.59:1** | 4.5 | 13.6px | PASS |
| footer brand | 6.28:1 | 4.5 | 20.8px | PASS |
| eroare formular | 5.84:1 | 4.5 | 14.7px | PASS |
| `.toc h2` | 6.93:1 | 4.5 | 13.1px | PASS |
| `.form .privacy` | 6.93:1 | 4.5 | 12.8px | PASS |
| `.form label` | 13.58:1 | 4.5 | 13.6px | PASS |
| **`.step .num` @cream** | **3.28:1** | 3 | 38.4px | PASS |
| **`.step .num` @cream-2** | **3.00:1** | 3 | 38.4px | PASS |
| `.dot` / `.eyebrow::before` | 3.28:1 | 3 | grafic | PASS |
| inel focus @cream | 5.73:1 | 3 | grafic | PASS |
| inel focus footer | 5.73:1 | 3 | grafic | PASS |

Îngroșate: cele 12 perechi care **eșuau** înainte de `6a196ce`.

Două rămân la limită și merită atenție dacă se atinge paleta:
`.step .num` pe crem-2 (3.00:1, exact pe prag) și butonul primar la hover
(4.50:1). Orice deschidere a lui `--sage` sau `--sage-hover` le rupe.

### 3.1 Focus vizibil

Înainte exista **doar** pe `.skip-link` și pe inputurile formularului. Linkurile,
butoanele, itemii de meniu și `summary`-urile FAQ nu aveau niciun indicator —
navigarea cu tastatura era efectiv oarbă.

Acum: inel de 2px `--sage-deep`, `outline-offset: 3px`, pe `a`, `button`,
`summary`, `input`, `textarea`, `select` și `[tabindex]`.

**În footer inelul e `--cream`, nu `--sage-deep`.** Fundalul footerului *este*
`--sage-deep`, deci inelul implicit ar fi avut 1.00:1 — invizibil. Pe butonul
primar `outline-offset` crește la 4px, ca inelul să nu se piardă pe marginea
pilulei.

### 3.2 Mișcare redusă

`prefers-reduced-motion: reduce` acoperă acum toate cele 8 mișcări identificate
în audit, nu doar `.reveal` și `scroll-behavior`.

Distincția aplicată: **deplasările decorative de hover se elimină** (lifturile
de card și buton, translația săgeții), **schimbările de stare devin
instantanee** (rotația chevronului FAQ, deschiderea dropdownului, glisarea
meniului mobil). O rotație instantanee rămâne un indicator de stare util; una
animată e mișcare inutilă.

`.drop-menu` NU primește `transform: none`, fiindcă `translateX(-50%)` e
poziționare, nu mișcare — anulat, dropdownul ar sări lateral.

---

## 4. Cele trei abateri de la plan

Toate trei în favoarea constrângerii „nu schimba aspectul".

### 4.1 Raze: 7 tokenuri, nu 4

Consolidarea la 4 ar fi însemnat:

- containerele foto de la **24px la 18px** — Δ6px, vizibil pe casete de ~400px
- chip-urile inline din `.prose code` și `.placeholder` de la **6px/5px la 14px** —
  Δ8-9px, le-ar fi transformat în bule

Cele două goluri ale planului — „13 → 4" și „ca să nu se schimbe aspectul" — sunt
incompatibile. Al doilea a fost tratat ca cel obligatoriu. Cele 7 tokenuri au
deviație maximă de 2px și acoperă tot; niciun literal nu a rămas.

### 4.2 Cele 5 apariții de 56px

Din cele 5 rămase după migrare, **3 au rămas și 2 s-au mutat**:

**Rămân la 56px** — familia gutierei: `--layout-gutter` plus gap-urile din
`.hero-grid`, `.about-grid`, `.contact-grid`. Gutiera e lățimea de gardă a
paginii: la 64px lățimea de conținut ar scădea de la 988px la 972px, deci toate
coloanele s-ar redimensiona. Cele trei gap-uri oglindesc vizual gutiera — ochiul
le citește ca același interval; despărțite, ritmul orizontal s-ar rupe.

**Au trecut la 48px** — `.page-head` padding-top și `.sec` padding sub 560px.
Sunt paddinguri **verticale**, fără nicio legătură cu gutiera. Aveau aceeași
valoare din întâmplare.

### 4.3 `--sage-soft` neatins

Descris în §2.1. Decizia s-a luat pe măsurătoare, nu pe presupunerea că un token
derivat trebuie rederivat automat.

---

## 5. Grila de 8px

Set închis: **4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128 / 160**, cu 4 și 12
permise doar sub 16px.

Din 194 de declarații de spațiere în px, **130 erau în afara scalei (67%)**.
120 au fost migrate; restul erau deja pe grilă.

### 5.1 Deciziile pe intenție

Două valori s-au împărțit după ce *fac*, nu după cât sunt:

| Valoare | Merge la | Când |
| --- | --- | --- |
| 14px | **16** (15 apariții) | padding de buton, gap-uri flex |
| | **12** (3 apariții) | margin-bottom de titlu mic, padding-top de pas |
| 20px | **24** (9 apariții) | padding de panou |
| | **16** (2 apariții) | gap-uri de listă |

### 5.2 Ce nu s-a atins

| Valoare | Motiv |
| --- | --- |
| 56px, 3 apariții | familia gutierei — §4.2 |
| 76px, 88px | `--layout-nav-h` și `scroll-margin-top`. Derivă din conținutul navului. Aliniate la 64/96, titlurile de secțiune ar ajunge sub bara sticky |
| `top: -16px` | puntea de hover a dropdownului — poziționare funcțională, nu spațiere |
| 6 valori în `em` din `.prose` | `.2em`, `.4em`, `1.1em`, `1.4em`, `1.8em`, `2em`. Se scalează cu textul; pe px ar rupe ritmul articolelor |

### 5.3 Verificarea

**32 de capturi reale** în [docs/capturi-grila-8px/](capturi-grila-8px/) — 8 tipuri
de pagină × 2 lățimi × înainte/după. Chrome headless peste `astro preview`;
browser de sistem, nicio dependență adăugată.

Capturile „înainte" includ deja commiturile A și C, deci diferența izolează
exclusiv spațierea.

Cea mai vizibilă deplasare: ritmul vertical al secțiunilor, `.sec` de la 84 la
96px și `.hero` de la 80 la 96px.

---

## 6. Micro-detalii

| Ce | Unde | De ce |
| --- | --- | --- |
| `text-wrap: balance` | h1-h4 | echilibrează rândurile în loc să lase un cuvânt singur pe ultimul rând |
| `text-wrap: pretty` | `p`, `.lead` | evită orfanii la finalul paragrafelor |
| `hyphens: auto` | text curgător | româna are cuvinte lungi („cognitiv-comportamentală"); în coloane înguste apăreau goluri mari între cuvinte. Aplicat **doar** textului, nu titlurilor sau interfeței |
| `font-variant-numeric: tabular-nums` | `.step .num`, `.post-meta`, `.meta-row` | numeralele pașilor, datele și timpul de citire aveau cifre proporționale, deci nu se aliniau vertical |
| `letter-spacing` diferențiat | h1 `-.022em`, h2 `-.016em`, restul `-.01em` | toate titlurile aveau aceeași valoare, de la 52px la 18px. La corp mare, spațiile dintre litere par mai largi decât sunt |

---

## 7. Datorie tehnică rămasă

| # | Ce | De ce nu acum |
| --- | --- | --- |
| 1 | **`theme-color` duplicat și învechit** — `Base.astro` are `#5B7468`, valoarea veche a lui `--sage-deep` | Un atribut HTML nu poate citi o proprietate CSS. Ar trebui să vină din `site.config.ts`, ceea ce înseamnă atins markup-ul — în afara scopului. Se rezolvă la prima schimbare care atinge `<head>` |
| 2 | **`global.css` e nelayered** | Mutarea în `@layer components` schimbă specificitatea față de CSS-ul nelayered. Merită, dar e o schimbare care poate muta lucruri și are nevoie de verificare proprie |
| 3 | **Breakpointurile rămân literale**, 6 valori | `var()` nu funcționează în `@media` prin specificație; `@custom-media` ar cere PostCSS, adică o dependență nouă. Lista e documentată în `tokens.css` și în `/dev/tokens`, sincronizată manual |
| 4 | **Ghilimelele drepte nu sunt verificate automat** | Nu se pot distinge fiabil de cele din HTML, JSON-LD și atribute. Rămâne regulă în `CLAUDE.md`, aplicată de om |
| 5 | **Gradienții de placeholder foto** — 4 tokenuri `--c-photo-*` | Există doar cât timp nu există fotografii reale. Se elimină odată cu ele |
| 6 | **`.form*` e CSS mort** | Formularul a fost eliminat în patch-ul de urgență. Stilurile rămân pentru când revine. Verificate la contrast oricum |
| 7 | **`--line` și `--c-ghost-border`** derivă din sage-ul vechi | Borduri, nu text — fără prag de contrast. În afara celor 4 valori aprobate. De rearmonizat dacă se mai atinge paleta |
| 8 | **Două perechi de contrast la limită** | `.step .num` pe crem-2 (3.00:1) și butonul la hover (4.50:1). Orice deschidere a verzilor le rupe |

---

## 8. Cum verifici că nu s-a stricat nimic

```bash
npm run build          # build + garda de placeholdere
npm run check          # doar garda, pe dist/ existent
npx astro preview      # apoi deschide /roxana-elena-badila/dev/tokens
```

Pagina `/dev/tokens` randează întregul sistem: swatch-uri, scala tipografică cu
exemple live, scala de spațiere, raze, mișcare, umbre, test de diacritice și
lista de breakpointuri.

Testul de diacritice conține **doar formele corecte** (ș ț cu virgulă). Un
contraexemplu cu sedilă ar opri build-ul prin garda din `scripts/check-placeholders.mjs` —
exact mecanismul construit ca să prevină regresia.
