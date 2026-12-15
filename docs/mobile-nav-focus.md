# Focus pe link-uri invizibile în meniul mobil închis

**Branch:** `fix/mobile-nav-focus`, creat din `develop` (`eb9f090`).
**Stare (final):** review aprobat, plus închiderea la tap în afara meniului (§8). După commit, merge în `develop`; hash-ul e în mesajul final.

**Stare (după primul review):** implementat (§5), cu soluția din §3 și recomandările din §4, aprobate. Toate verificările trec (§6). **Nu e făcut merge în `develop`**: aștept review-ul.

**Pe scurt:**
- la 390px, cu meniul închis, sunt **0 opriri** de Tab în meniu (erau 9) și **0 din 9** link-uri în arborele de accesibilitate (erau 9);
- fără JS, **9 din 9** link-uri sunt vizibile și se pot atinge cu Tab (erau 0);
- la 1440px, secvența de Tab e **identică** cu cea de dinainte (36 de opriri);
- axe: 0 încălcări în toate stările;
- cele două condiții suplimentare sunt îndeplinite (§6.4, §6.5).

Măsurătorile sunt făcute cu Playwright (Chromium) și axe-core 4.14.1, pe build-ul de pe `develop`, servit local. Scriptul e `docs/mobile-nav-focus/navaudit.cjs`.

---

## 1. Inventar

### 1.1 Componenta

- **Fișier:** [src/components/Header.astro](../src/components/Header.astro), inclus o singură dată în [Base.astro](../src/layouts/Base.astro).
- **Același DOM pentru desktop și mobil:**
  - `<nav class="site-nav">` conține brandul, butonul `#menuBtn` și panoul `div#navLinks.nav-links`;
  - panoul conține: Despre mine · Servicii (`.drop-toggle`) + `.drop-menu` cu 5 link-uri · Blog · CTA `.btn`.
  - În total sunt **9 link-uri** în panou.
- `<nav>` **nu are `aria-label`**. Celelalte două `<nav>` din site au: „Breadcrumb” și „Cuprins”.

### 1.2 Cum se deschide și se închide

**CSS** ([global.css:190-209](../src/styles/global.css#L190), `@media (max-width: 860px)`):

```css
.nav-links      { position: fixed; inset: var(--layout-nav-h) 0 auto 0; transform: translateY(-130%); transition: transform … }
.nav-links.open { transform: translateY(0); }
.menu-btn       { display: block; }   /* peste 860px: display: none */
```

Starea închisă e **doar o translație**. Nu se folosește `visibility`, `display`, `hidden` sau `inert`, așa că link-urile rămân în ordinea tab-ului și în arborele de accesibilitate.

**JS** ([Header.astro:45-60](../src/components/Header.astro#L45), script de tip modul, rulat după parsare):
- un click pe buton face toggle pe `.open` și pune `aria-expanded = open`;
- un click pe orice link din panou scoate `.open` și pune `aria-expanded = "false"`;
- **lipsesc:** schimbarea etichetei, mutarea focusului, Escape, închiderea când focusul părăsește meniul și tratarea redimensionării ferestrei.

### 1.3 Atributele ARIA de acum

| Element | Atribut | Valoare | Observație |
| --- | --- | --- | --- |
| `#menuBtn` | `aria-expanded` | `false` → `true` la click | e sincronizat la click și la click pe link |
| `#menuBtn` | `aria-controls` | `navLinks` | corect |
| `#menuBtn` | `aria-label` | „Deschide meniul” | **nu se schimbă niciodată**: rămâne „Deschide meniul” și cu meniul deschis |
| `#menuBtn` | iconiță | `menu` | aceeași în ambele stări; `Icon.astro` nu are o iconiță „închide” |
| `#navLinks` | `hidden`, `inert`, `aria-hidden` | absente | |

### 1.4 Comportament măsurat la 390px, cu JS

**Secvența de Tab cu meniul închis** (homepage):

| # | Element | În panou | Pe ecran |
| --- | --- | --- | --- |
| 1 | `a.skip-link` „Sari la conținut” | | apare la focus |
| 2 | `a.brand` | | ✔ |
| 3 | `button#menuBtn` „Deschide meniul” | | ✔ |
| **4–12** | **Despre mine · Servicii · Toate serviciile · Psihoterapie individuală adulți · Evaluare psihologică clinică · Consiliere psihologică · Ședințe online · Blog · Cum luăm legătura** | **da** | **✘, panoul e la y = −666 … −95px** |
| 13 | `a.btn` „Cum luăm legătura” (hero) | | ✔ |
| 14–37 | conținutul paginii și footer-ul | | |

**Rezultat: 9 opriri de focus invizibile**, între buton și conținut. Coordonatele panoului nu depind de scroll, pentru că e `position: fixed`.

Coloana „Pe ecran” din scriptul brut apare ca „INVIZIBIL” și pentru conținutul de sub pliu. Acolo e doar un artefact de măsurare: `scroll-behavior: smooth` nu termină scroll-ul în 40ms. Pentru panou, valoarea e corectă.

**Arborele de accesibilitate cu meniul închis** (`locator('#navLinks').ariaSnapshot()`): toate cele 9 link-uri sunt expuse. Un cititor de ecran le citește deși nu se văd.

**Cu meniul deschis** (focus pe buton, apoi Enter):
- `aria-expanded = "true"`, dar eticheta rămâne „Deschide meniul”;
- **focusul rămâne pe buton**;
- Tab parcurge cele 9 link-uri, apoi **iese din panou în conținutul de dedesubt, cu meniul încă deschis**. Primul element de după panou e CTA-ul din hero, aflat la y ≈ 600px, **sub panoul deschis** (care acoperă y = 76 … 647px). Focusul ajunge astfel pe un element acoperit (WCAG 2.4.11);
- **Escape nu face nimic**: meniul rămâne deschis, cu `aria-expanded = "true"`.

**axe-core pe `nav.site-nav`:** 0 încălcări cu meniul închis și 0 cu meniul deschis. **Atenție:** axe nu detectează elemente focusabile mutate în afara ecranului cu transform. „Zero încălcări” e condiție necesară, dar nu demonstrează că problema e rezolvată. Dovada e secvența de Tab și snapshot-ul ARIA.

### 1.5 Fără JS (390px, `javaScriptEnabled: false`)

**Meniul e complet inaccesibil.** Panoul stă la translație −130%, iar butonul nu face nimic. **0 din 9 link-uri** sunt vizibile sau accesibile pe mobil. E mai grav decât presupunea promptul. Captura: `docs/mobile-nav-focus/inainte-nojs-390.png`.

### 1.6 Desktop (1440px)

Butonul are `display: none`, iar panoul e afișat permanent pe rând (`transform: none`).

**Secvența de Tab de referință** (36 de opriri), pe care trebuie să o regăsesc identic după fix:

1. skip-link
2. brand
3. Despre mine
4. Servicii
5. Toate serviciile
6. Psihoterapie individuală adulți
7. Evaluare psihologică clinică
8. Consiliere psihologică
9. Ședințe online
10. Blog
11. Cum luăm legătura (nav)
12. Cum luăm legătura (hero)
13. Vezi serviciile
14. Mai multe despre mine
15–18. 4 carduri de servicii
19. Toate serviciile
20–22. 3 carduri de articole
23. Toate articolele
24–26. 3 × `summary` FAQ
27. Cum luăm legătura
28–36. 9 link-uri din footer

Opririle 5–9 sunt link-urile din dropdown. Pe desktop sunt în ordinea tab-ului intenționat: dropdown-ul se deschide prin `:focus-within`.

axe 1440: 0 încălcări.

---

## 2. Cauze

1. Starea închisă e ascunsă doar vizual (`transform`), nu și semantic.
2. Nu există o stare „fără JS”: CSS-ul presupune că există JS care să deschidă panoul.
3. JS-ul tratează doar click-ul. Lipsesc tastatura (Escape), focusul (mutarea la deschidere, revenirea la închidere, ieșirea din panou) și eticheta.

---

## 3. Soluția propusă

Folosesc **modelul „disclosure”** din WAI-ARIA APG: un buton cu `aria-expanded` care controlează un panou. Meniul de navigare nu e un dialog modal, așa că **nu blochez focusul în panou**. Când focusul iese din panou, meniul se închide.

### 3.1 Stări

| Stare | Condiție | Panou |
| --- | --- | --- |
| Fără JS, orice lățime | `<html>` nu are clasa `js` | Mobil: listă statică sub header, cu butonul ascuns. Desktop: neschimbat. |
| JS, mobil, închis | `html.js`, ≤ 860px, fără `.open` | **atributul `inert`** + `visibility: hidden` (după terminarea tranziției) |
| JS, mobil, deschis | `.open` | fără `inert`, `visibility: visible` |
| JS, desktop | > 860px | **niciodată `inert`**; CSS-ul de desktop rămâne identic |

`inert` scoate link-urile din ordinea tab-ului și din arborele de accesibilitate, cum cere promptul. `visibility: hidden` e o a doua barieră, în CSS, pentru browserele fără `inert` (Safari < 15.5). Ambele sunt legate de media query, deci desktopul nu e atins.

### 3.2 Ce schimb, concret

1. **`Base.astro`, în `<head>`:** un script inline de o linie, `document.documentElement.classList.add('js')`, rulat înainte de randare, ca să nu existe un flash de meniu deschis. Toate regulile CSS ale meniului pliabil trec sub `html.js`.
2. **`global.css`, în `@media (max-width: 860px)`:**
   - `html:not(.js)`: panoul `position: static`, `transform: none`, ca listă sub brand; `.menu-btn { display: none }`;
   - `html.js .nav-links:not(.open)`: `visibility: hidden`, cu `transition: transform …, visibility 0s linear var(--dur-base)`, ca vizibilitatea să dispară după animația de închidere, nu înainte;
   - reduced-motion e deja acoperit de regula globală.
3. **`Header.astro`, script:**
   - `setOpen(open, { focus })` sincronizează `.open`, `aria-expanded`, `aria-label` („Deschide meniul” / „Închide meniul”), iconița și `inert`;
   - **deschidere** → focus pe primul link (Despre mine);
   - **Escape** (focus în panou sau pe buton) → închide și mută focusul pe buton;
   - **`focusout`**: dacă focusul pleacă în afara butonului și a panoului, meniul se închide fără să mute focusul. Așa dispare și problema de la 2.4.11, cu focusul sub panou;
   - click pe link → închide, ca acum;
   - **`matchMedia('(max-width: 860px)')`** → la trecerea pe desktop scoate `inert` și `.open`; la revenirea pe mobil pune `inert`.
4. **`Icon.astro`:** adaug iconița `close` (un X din două linii, în același stil cu `menu`). Butonul își schimbă iconița după stare.
5. **`<nav aria-label="Principal">`:** o îmbunătățire mică. Diferențiază navigația principală de „Breadcrumb” și „Cuprins” pentru cititoarele de ecran. **De confirmat**, pentru că nu e cerută explicit.

### 3.3 Ce nu schimb

- Desktopul: markup, CSS și ordinea de Tab. Verificarea 4 compară cu lista din §1.6.
- Comportamentul dropdown-ului „Servicii” pe desktop (`:hover` / `:focus-within`).
- Aspectul meniului deschis pe mobil.

### 3.4 Verificări după implementare

Exact cele cerute:
1. secvența de Tab la 390px, cu meniul închis;
2. deschidere, Tab, Escape, cu focusul înapoi pe buton;
3. axe pe header, închis și deschis;
4. secvența de Tab la 1440px, identică cu §1.6;
5. build + gardă.

Plus:
- snapshot-ul ARIA cu meniul închis (0 link-uri expuse);
- testul fără JS (9 din 9 link-uri accesibile);
- `focusout`: Tab după ultimul link închide meniul;
- redimensionare 390 → 1440 → 390 cu meniul deschis.

---

## 4. Decizii (aprobate)

1. **Soluția din §3**: aprobată.
2. **Fără JS pe mobil:** panoul afișat ca listă statică sub header (recomandat). Alternativa e `<details>`, dar ar complica desktopul. Lista ocupă ~500px verticali deasupra conținutului, doar pentru vizitatorii fără JS.
3. **`aria-label="Principal"`** pe `<nav>`: da sau nu.
4. **Iconița X** pentru starea deschisă: da sau nu. Fără ea, se schimbă doar eticheta citită, iar vizual butonul rămâne același.

Aprobat: listă simplă fără JS · `aria-label="Principal"` · iconița X și eticheta „Închide meniul” când meniul e deschis. Două condiții suplimentare: (1) focusout nu închide meniul când focusul merge pe buton; (2) `visibility: hidden` se aplică după tranziție, iar cu reduced-motion se aplică instant.

---

## 5. Implementare

| Fișier | Schimbare |
| --- | --- |
| `src/layouts/Base.astro` | În `<head>`, imediat după `viewport`: `<script is:inline>document.documentElement.classList.add('js');</script>`. Rulează înainte de CSS și de randare, deci meniul nu apare deschis pentru o clipă. |
| `src/components/Icon.astro` | Iconița nouă `close` (X din două linii, în stilul lui `menu`). |
| `src/components/Header.astro` | `<nav aria-label="Principal">`. Butonul conține ambele iconițe (`.menu-ic-open`, `.menu-ic-close`). Scriptul e rescris (detalii mai jos). |
| `src/styles/global.css` | Iconița se afișează după `[aria-expanded]`. Sub 860px: panoul pliabil doar sub `html.js`, cu `visibility: hidden` întârziat cât durează tranziția. `html:not(.js)` primește lista statică și bara nesticky. În blocul de reduced-motion: `transition-delay: 0s` pe panou. |

**Scriptul** (`Header.astro`):
- `setOpen(open, focus)` e singurul loc care schimbă starea: `.open`, `aria-expanded`, `aria-label`, `inert` (doar când `matchMedia('(max-width: 860px)')` e adevărat), iar opțional mută focusul pe primul link sau pe buton.
- **Click pe buton:** toggle. La deschidere, focusul trece pe primul link.
- **Escape**, ascultat pe `<nav>` (deci cu focusul în panou sau pe buton): închide meniul și duce focusul pe buton.
- **`focusout` pe `<nav>`:** închide meniul doar dacă `relatedTarget` e un element din afara butonului și a panoului. Nu închide în două cazuri:
  - **focusul merge pe buton** (condiția 1);
  - **`relatedTarget` lipsește:** click pe o zonă nefocusabilă, schimbare de fereastră, sau Safari, unde click-ul pe `<button>` nu îi dă focus. Fără excepția asta, pe Safari click-ul pe buton ar declanșa întâi `focusout` (închidere) și apoi `click` (redeschidere).
- **Click pe un link din panou:** închide meniul, ca înainte.
- **Trecerea mobil ↔ desktop** (`change` pe `matchMedia`): închide meniul și resincronizează `inert`.
- **La încărcare:** `setOpen(false)`. Pe mobil, panoul primește `inert`.

**CSS-ul pentru tranziție** (condiția 2):

```css
html.js .nav-links      { transform: translateY(-130%); visibility: hidden;
                          transition: transform var(--dur-base) var(--ease), visibility 0s linear var(--dur-base); }
html.js .nav-links.open { transform: translateY(0); visibility: visible;
                          transition: transform var(--dur-base) var(--ease), visibility 0s linear 0s; }
@media (prefers-reduced-motion: reduce) { html.js .nav-links { transition-delay: 0s !important; } }
```

La deschidere, `visibility` devine `visible` instant. La închidere, devine `hidden` după `--dur-base` (200ms), când s-a terminat translația. Regula globală de reduced-motion scurta doar durata, nu și întârzierea; regula nouă o anulează.

---

## 6. Verificări (Playwright Chromium, axe-core 4.14.1, CDP)

```bash
npm run build
node docs/typography-tokens/scripts/serve.cjs <dist> 4411
NODE_PATH="$(npm root -g):<dir-cu-axe-core>/node_modules" node docs/mobile-nav-focus/navverify.cjs 4411 docs/mobile-nav-focus
```

Rezultatele brute sunt în `docs/mobile-nav-focus/dupa.json`. Referința „înainte” e `inainte.json`.

### 6.1 Secvența de Tab la 390px, cu meniul închis

**28 de opriri, 0 în meniu.** Înainte erau 37 de opriri, dintre care 9 în meniu.

1. skip-link
2. brand
3. `button#menuBtn` „Deschide meniul”
4. Cum luăm legătura (hero)
5. Vezi serviciile
6. Mai multe despre mine
7–10. 4 carduri de servicii
11. Toate serviciile
12–14. 3 carduri de articole
15. Toate articolele
16–18. 3 × `summary` FAQ
19. Cum luăm legătura
20–28. 9 link-uri din footer

Starea închisă: `aria-expanded="false"`, eticheta „Deschide meniul”, iconița ☰, `panel.inert = true`, `visibility: hidden`.

### 6.2 Arborele de accesibilitate (CDP `Accessibility.getFullAXTree`), cu meniul închis

Am căutat cele 9 `<a>` din `#navLinks` după `backendDOMNodeId`.

| Stare | Link-uri în arbore (neignorate) |
| --- | --- |
| închis, înainte | 9 / 9 (la §1.4: `ariaSnapshot`) |
| **închis, după** | **0 / 9**: nici nu apar în arbore, nici ca noduri ignorate |
| deschis, după | 9 / 9 |

### 6.3 Deschidere, Tab, Escape (390px, tastatură)

| Pas | Rezultat |
| --- | --- |
| focus pe buton + Enter | `aria-expanded="true"`, eticheta **„Închide meniul”**, iconița **X**, `inert = false`, `visibility: visible` |
| focusul după deschidere | **„Despre mine”**, primul link |
| Tab ×8 | Servicii → Toate serviciile → Psihoterapie individuală adulți → Evaluare psihologică clinică → Consiliere psihologică → Ședințe online → Blog → Cum luăm legătura |
| **Escape** | `aria-expanded="false"`, „Deschide meniul”, ☰, `inert = true`, `visibility: hidden`; **focusul e pe `button#menuBtn`** ✔ |
| Tab după ultimul link (focusout) | meniul se închide; focusul trece pe „Cum luăm legătura” din hero, care nu mai e acoperit |

### 6.4 Condiția 1: click pe buton cu meniul deschis

| Scenariu | Stare după 600ms |
| --- | --- |
| deschis (click) → **click real pe buton** | `aria-expanded="false"`, `open = false`, `inert = true`: **rămâne închis** ✔ |
| deschis, focus pe un link → `btn.click()` fără ca butonul să primească focus (comportamentul din Safari) | **rămâne închis** ✔ |
| deschis → focusul pleacă pe `body` (`relatedTarget = null`) | rămâne deschis, intenționat (§5) |

### 6.5 Condiția 2: momentul lui `visibility: hidden` la închidere

Eșantionat cu `requestAnimationFrame` de la click, timp de 400ms:

| Context | `visibility` devine `hidden` la | Observație |
| --- | --- | --- |
| mișcare normală | **205 ms** | durata tranziției e 200ms; în 12 cadre panoul era `visible` în timp ce se translata ✔ |
| `prefers-reduced-motion: reduce` | **18 ms** (primul cadru) | `transition-delay: 0s` ✔ |

### 6.6 axe-core pe `nav.site-nav`

| Stare | Încălcări (orice nivel) |
| --- | --- |
| 390px, închis | **0** |
| 390px, deschis | **0** |
| 1440px | **0** |

Cum am notat în §1.4, axe dădea 0 și înainte de fix. Dovada reală e în §6.1 și §6.2.

### 6.7 Fără JS, la 390px

| | Înainte | După |
| --- | --- | --- |
| link-uri vizibile în viewport | 0 / 9 | **9 / 9** |
| butonul de meniu | vizibil, nu face nimic | `display: none` |
| bara de navigație | sticky | `position: static`, ca lista să nu acopere conținutul la scroll |
| `<html>` are clasa `js` | — | nu |

Secvența de Tab fără JS: skip-link → brand → **Despre mine → Servicii → Toate serviciile → Psihoterapie individuală adulți → Evaluare psihologică clinică → Consiliere psihologică → Ședințe online → Blog → Cum luăm legătura** → hero…

![fără JS](mobile-nav-focus/dupa-nojs-390.png)

### 6.8 Desktop, 1440px

- **Secvența de Tab: 36 de opriri, identică element cu element** cu referința din §1.6 (`identical: true`, `diff: []`).
- Butonul are `display: none`, iar panoul are `inert = false` și `visibility: visible`.
- Singura diferență pe desktop e `aria-label="Principal"` pe `<nav>`, aprobată. Nu schimbă ordinea de Tab și nici aspectul.

### 6.9 Redimensionare cu meniul deschis

| Pas | Stare |
| --- | --- |
| 390px, deschis | `open`, `inert = false` |
| → 1440px | `open = false`, `aria-expanded = false`, **`inert = false`**, link-uri vizibile pe rând |
| → 390px | închis, `inert = true`, `visibility: hidden` |

### 6.10 Build și gardă

```
> astro build && node scripts/check-placeholders.mjs
10:09:36 [build] 14 page(s) built in 1.17s
10:09:36 [build] Complete!
check-placeholders: 19 fișiere scanate în dist/ · mod: nelansat (doar verificări de regresie)
check-placeholders: curat.
```

### 6.11 Capturi (390px, dsf 2)

| Închis | Deschis (cu tastatura; focusul pe primul link) |
| --- | --- |
| ![](mobile-nav-focus/dupa-inchis-390.png) | ![](mobile-nav-focus/dupa-deschis-390.png) |

---

## 7. Abateri și note

1. **`relatedTarget = null` nu închide meniul prin `focusout`.** E necesar pentru condiția 1 pe Safari (§5). *Actualizare: tap-ul sau click-ul în afara meniului îl închide acum prin `pointerdown` (§8).*
2. **Dublă barieră pentru starea închisă:** `inert` (JS) și `visibility: hidden` (CSS). `visibility` acoperă și intervalul dintre parsarea HTML și rularea scriptului (care e de tip modul, deci amânat), plus browserele fără `inert`.
3. **Fără JS, bara de navigație nu e sticky pe mobil.** Altfel lista de ~530px ar rămâne fixă peste conținut la scroll.
4. **Iconița urmează `aria-expanded`, prin CSS.** Nu există o a doua sursă de stare care să iasă din sincron.
5. **Scripturile de verificare** (`navaudit.cjs`, `navverify.cjs`) au nevoie de axe-core. Nu l-am adăugat ca dependență a proiectului: l-am instalat în scratchpad și l-am pus în `NODE_PATH`.

---

## 8. Adăugare după review: tap sau click în afara meniului

### 8.1 Cerința
- Un tap sau click în afara panoului și a butonului închide meniul.
- Se folosește `pointerdown` pe `document`, activ doar cât meniul e deschis și doar pe mobil.
- **Focusul nu se mută pe buton**, pentru că utilizatorul a ales alt loc. Escape rămâne cum era.
- Tap-ul care închide meniul nu trebuie să activeze și elementul de dedesubt.

### 8.2 Implementare (`Header.astro`)

| Piesă | Ce face |
| --- | --- |
| `onOutsidePointer` | `pointerdown` în faza de captură pe `document`. Dacă ținta nu e în buton și nici în panou, închide meniul cu `setOpen(false)`, fără să mute focusul, și memorează ținta. |
| Activarea listener-ului | `setOpen` adaugă listener-ul doar când `open && matchMedia('(max-width: 860px)').matches` și îl scoate la orice închidere. Pe desktop nu există niciodată. |
| `onClickCapture` | `click` în captură pe `document`, înregistrat permanent. Face ceva doar dacă există o țintă memorată. Când click-ul vine pe **aceeași țintă** (sau pe un părinte ori copil al ei) în cel mult **1000ms**, cheamă `preventDefault()` + `stopImmediatePropagation()`. Link-ul nu navighează, iar butoanele și `<summary>` nu se activează. Ținta memorată se consumă la primul click, oricare ar fi el. |
| `pointercancel` | Dacă gestul devine scroll, browserul nu mai trimite click. Ținta memorată se șterge, deci următorul click legitim nu e blocat. |
| Click pe buton cu focusul în panou | **Adăugat în timpul verificărilor.** În varianta Safari, unde butonul nu primește focus, panoul devenea `inert` cu focusul în el, iar focusul cădea pe `<body>`. Acum, la închiderea din buton, focusul trece pe buton dacă era în panou. În Chromium focusul era deja pe buton, deci comportamentul e același. |

### 8.3 Verificări (touch real: context Playwright cu `hasTouch` și `isMobile`, `page.tap` / `touchscreen.tap`)

| # | Scenariu | Rezultat |
| --- | --- | --- |
| **(a)** | deschis → tap pe conținut, pe textul `.hero-meta` de la (195, 765), sub panoul care se termină la y = 647 | **închis** după 600ms (`aria-expanded="false"`, `inert`, `visibility: hidden`); **focusul nu e pe buton** (`activeElement = body`); URL-ul e neschimbat ✔ |
| **(2)** | deschis → tap pe un **link** de sub meniu („Vezi serviciile”, la (195, 670)) | **închis; link-ul NU navighează** (URL-ul rămâne `/` după 800ms) ✔. Browserul dă totuși focus link-ului la tap (comportament implicit la `pointerdown`), dar nu îl activează. |
| (2) urmare | al doilea tap pe același link, cu meniul închis | **navighează** la `/servicii` ✔: blocarea nu „rămâne agățată” |
| (2') | deschis → tap pe **brand** (`a.brand`, în `<nav>`, dar în afara panoului și a butonului), pe `/despre/` | închis, **fără navigare** (rămâne `/despre/`). Brandul se comportă ca orice alt element din afara meniului: e consecința directă a regulii. Dacă vrei ca brandul să navigheze din primul tap, e o excepție de o linie. |
| **(b)** | deschis → tap pe buton | închis și **rămâne închis** după 600ms; focusul e pe buton, ca înainte ✔ |
| **(c)** | deschis → tap pe „Blog” din meniu | **navighează** la `/blog` ✔ |
| **(d)** | Safari: `pointerdown` + `pointerup` + `click()` pe buton, cu focusul rămas pe „Despre mine” | închis, rămâne închis după 600ms; **focusul trece pe buton** ✔ (înainte de corecția din §8.2 ajungea pe `body`) |
| (e') | gest anulat: `pointerdown` în afară + `pointercancel` (scroll) → tap pe un link | meniul s-a închis la `pointerdown`; următorul tap **navighează** la `/servicii` ✔ |
| desktop | 1440px, click pe „Blog” | navighează ✔: pe desktop nu există niciun listener de tap exterior |

### 8.4 (e): verificările existente, rulate din nou

| Verificare | Rezultat |
| --- | --- |
| Tab la 390px, închis | 28 de opriri, **0 în meniu** ✔ |
| Arborele AX (CDP), închis / deschis | **0 / 9** · 9 / 9 ✔ |
| Deschidere → focus | „Despre mine” ✔ |
| Escape | închis, focusul pe `button#menuBtn` ✔ |
| focusout după ultimul link | închis, focusul pe „Cum luăm legătura” (hero) ✔ |
| Condiția 1 (click real / Safari) | rămâne închis / rămâne închis ✔ |
| `relatedTarget = null` (blur pe body) | rămâne deschis, cum era proiectat (închiderea la tap vine acum din §8) |
| Condiția 2: `visibility: hidden` la închidere | **192ms** cu mișcare normală (11 cadre vizibile în timpul animației); **21ms** cu reduced-motion, cu `delay: 0s` ✔. În rularea dinainte era 205 / 18ms. Diferența de câteva ms față de 200ms vine din granularitatea cadrului: momentul de start al tranziției e timpul cadrului (~16ms), nu `performance.now()` de la click. |
| Fără JS, 390px | 9 / 9 link-uri vizibile, butonul ascuns, nav static ✔ |
| Tab la 1440px | **36 / 36, identic** (`diff: []`) ✔ |
| Redimensionare 390 → 1440 → 390 | deschis → închis cu `inert = false` → închis cu `inert = true` ✔ |
| axe (390 închis, 390 deschis, 1440) | 0 / 0 / 0 ✔ |
| Build + gardă | `14 page(s) built`, `check-placeholders: curat.` ✔ |

Rezultatele brute sunt în `docs/mobile-nav-focus/dupa.json`, cheia `tap` pentru §8.

### 8.5 Note
- **Un gest de scroll care începe în afara meniului îl închide la `pointerdown`.** E comportamentul obișnuit pentru meniurile pliabile; dacă gestul devine scroll, nu se blochează niciun click.
- **Fereastra de 1000ms** pentru anularea click-ului acoperă întârzierea dintre `pointerup` și `click` pe touch. Ținta memorată se consumă oricum la primul click, deci nu poate bloca un click ulterior pe alt element.

