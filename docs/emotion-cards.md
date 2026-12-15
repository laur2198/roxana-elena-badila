# „Trage un cartonaș.” — interacțiune, poza secțiunii, săgețile din link-uri

**Branch:** `feat/emotion-cards`, cu rebase pe `develop` `f8f5d87` (merge-ul lui `perf/hero-lcp`).
**Stare:** implementat (§8–§11). Toate cele 10 verificări au fost rulate. **Nu e făcut merge în `develop`**: aștept decizia ta.

**Pe scurt:**
- interacțiunea merge cu mouse, tap și tastatură;
- axe: 0 încălcări; AX prin CDP: fețele ascunse nu apar, iar numele butoanelor sunt titlurile;
- reduced-motion fără 3D; fără JS, toate gândurile sunt vizibile;
- CLS standard la deschidere: **0**. Suma brută a deplasărilor e 0,07 (§9.7);
- poza e întreagă, 2:3, avif 17–30 KB;
- LCP mobil: **2703 ms față de 2782 ms** pe `develop` (în zgomot, sub pragul de +50 ms);
- acoperirea fonturilor: **„toate caracterele au glifă”**;
- scriptul are **1 303 B** minificat / 626 B gzip.

Planul (pas 1) e în §0–§7; mai jos e raportul de implementare.

---

## 0. Starea de pornire (măsurată)

- **`perf/hero-lcp` (`8ba23fd`) NU e în `develop`.** Nu ai confirmat merge-ul, iar `develop` a rămas la `9c635c4`. Din cauza asta `develop` **nu are** `scripts/check-font-coverage.mjs`, latin-ext redus și nici `coverage.json`. Verificarea 10 („acoperirea fonturilor nu mai raportează nimic”) și pragul de LCP de la verificarea 9 depind de această decizie (D1).
- **Markup-ul de acum** (`src/components/home/CutiaEmotii.astro`) e static: `<ul class="deck">`, iar primul `<li>` e „deschis”, cu `h3` + gândul + link. Celelalte au doar număr și `h3`.
- **Datele** stau în `src/content/emotii.json` (colecția `emotii`): `id`, `ordine`, `numar`, `titlu`, `gand`, `link`, `placeholder`. Doar primul cartonaș are un gând real (provizoriu); celelalte 4 au „Text provizoriu: gândul îl scrie Roxana.”, care **va deveni vizibil** pe spatele cartonașelor.
- **„→” apare ca text** în 6 link-uri:
  - pe homepage: `CutiaEmotii` „Citește mai mult →”, `CumLucram` „Vezi serviciile →”, `Interviu` „Povestea mea →”, `IntrebariFrecvente` „Toate întrebările →”, `DinArticole` „Toate articolele →”;
  - pe `/dev/tokens`: 8 apariții, ca notație de interval („16 → 17px”), nu în link-uri.

  Comentariile din cod care conțin „→” nu ajung în `dist/`.
- **Iconița `arrow`** există în `Icon.astro`. Componenta are deja `aria-hidden="true"` și `stroke="currentColor"`.
- **Scripturile componentelor** (de exemplu meniul din `Header.astro`) ies în HTML ca `<script type="module">` inline, nu ca fișier separat. Scriptul cartonașelor va ieși la fel: zero cereri în plus.
- **`IMG_9825.JPG`** are 1600×2400 (2:3 exact), fără EXIF.

---

## 1. Markup propus

```html
<section class="cartonase" aria-labelledby="cartonase-titlu" data-cartonase>
  <div class="wrap cartonase-grid">
    <div class="cartonase-text">
      <h2 id="cartonase-titlu">Trage un cartonaș.</h2>
      <!-- [[PROVIZORIU: home.cartonase.intro]] -->
      <p class="cartonase-intro">…</p>
    </div>
    <div class="cartonase-foto"><picture>… IMG_9825, 2/3 …</picture></div>

    <ul class="deck" role="list">
      <li class="carton" data-deschis>                         <!-- primul: deschis la încărcare -->
        <!-- [[PROVIZORIU: emotii.json dor-de-casa]] -->
        <h3 class="carton-h">
          <button type="button" class="carton-btn" id="carton-btn-dor-de-casa"
                  aria-expanded="true" aria-controls="carton-spate-dor-de-casa">
            <span class="sr-only">02, Dor de casă</span>
          </button>
        </h3>
        <div class="carton-rotire">                            <!-- elementul care se rotește -->
          <div class="carton-fata" aria-hidden="true">          <!-- doar vizual -->
            <span class="carton-n">02</span> <span class="carton-titlu">Dor de casă</span>
          </div>
          <div class="carton-spate" id="carton-spate-dor-de-casa">
            <p class="carton-n" aria-hidden="true">02 · Dor de casă</p>
            <p class="carton-gand">Dorul nu e o slăbiciune…</p>
            <a class="carton-link" href="…">Citește mai mult<Icon name="arrow" class="ic-sageata" /></a>
          </div>
        </div>
      </li>
      … (celelalte 4, cu aria-expanded="false" și spatele inert)
    </ul>
    <p class="sr-only" aria-live="polite" data-anunt></p>     <!-- O SINGURĂ regiune live -->
  </div>
</section>
```

**De ce butonul nu e una dintre fețe:** promptul cere un singur `<button>` cu `aria-expanded`, care închide același cartonaș și pe care Escape întoarce focusul. Dacă butonul ar fi fața din față, după rotire ar fi ascuns și inoperabil. De aceea **butonul nu se rotește**: e un strat transparent peste cartonaș. Fețele de sub el se rotesc.
- **Închis:** butonul acoperă tot cartonașul, deci ținta de atingere e cartonașul întreg.
- **Deschis:** butonul se restrânge la banda de sus a spatelui („02 · Dor de casă” + un × vizual, minimum 44px înălțime). Gândul și link-ul de dedesubt rămân libere pentru click.

Numele accesibil al butonului e textul `.sr-only` („02, Dor de casă”). Fața din față e `aria-hidden`, deci numele nu e citit de două ori. Titlurile rămân `h3`, iar butonul stă în `h3`, ca outline-ul secțiunii să nu se schimbe.

**Datele** se citesc din colecția `emotii`, ca acum; nimic nu se dublează în componentă. Marker-ele `<Provizoriu>` rămân pe fiecare cartonaș, iar link-urile `[[LINK …]]` rămân în `href`. Garda le prinde ca acum. În textul public nu apare „Cutia cu emoții” și nici numele vreunui produs.

---

## 2. Modelul ARIA și comportamentul la tastatură

Model: **disclosure** (WAI-ARIA APG). Fiecare buton are `aria-expanded` și `aria-controls` spre fața din spate. La un moment dat e deschis cel mult unul: comportament de acordeon cu un singur panou deschis.

| Acțiune | Rezultat |
| --- | --- |
| Tab | butoanele, în ordinea cartonașelor. **După butonul cartonașului deschis urmează link-ul de pe spatele lui**, în ordinea DOM. Spatele cartonașelor închise e `inert`, deci link-urile lor nu sunt în secvență. |
| Click / Enter / Space pe un cartonaș închis | îl deschide: `aria-expanded="true"`, spatele devine operabil, rotire. Cel deschis anterior se închide: `aria-expanded="false"`, spatele devine `inert`. **Focusul rămâne pe buton.** |
| Click / Enter / Space pe butonul cartonașului deschis | îl închide; niciun cartonaș nu rămâne deschis |
| Escape (focus oriunde în secțiune) | închide cartonașul deschis și mută focusul pe butonul lui |
| Screen reader | la deschidere, regiunea `aria-live="polite"` primește „Dor de casă: Dorul nu e o slăbiciune…”. La încărcare (primul deschis implicit) **nu se anunță nimic**. |

**Starea ascunsă** a feței din spate:
- `inert`, pus din JS;
- fallback: `visibility: hidden`, aplicat după rotire (`transition: visibility 0s linear <durată>`), ca la meniul mobil.

**Focus vizibil:**
- inelul global (`--text`, 2px, offset 3px) e pe buton, deci în jurul întregului cartonaș când e închis și în jurul benzii de sus când e deschis;
- inelul stă pe `--bg` (9.09:1) sau, pentru link, pe alb (9.72:1).

**Ținte de atingere** de minimum 44×44px:
- închis: cartonașul întreg (≥165×220 la 390px);
- deschis: banda butonului are ≥44px înălțime;
- link-ul primește `min-height: 44px` (`inline-flex`, cu padding).

---

## 3. Animația

- `.carton-rotire { transform-style: preserve-3d; transition: transform 500ms ease-out }`. Deschis: `rotateY(180deg)`. Ambele fețe au `backface-visibility: hidden`; spatele pornește de la `rotateY(180deg)`.
- Fețele stau în aceeași celulă de grid (`grid-area: 1/1`), deci înălțimea cartonașului = max(față, spate). Nu există poziționare absolută care să ascundă conținut.
- **`prefers-reduced-motion: reduce`:** nicio transformare 3D. Fețele se schimbă printr-un crossfade de opacitate de 150ms. Regula globală de reduced-motion rămâne valabilă, iar `transition-delay` pentru `visibility` se anulează (ca la meniu).
- Fără spring sau bounce, fără mișcare la hover. E o singură mișcare, la gestul utilizatorului (regula 4 din CLAUDE.md).

**CLS:** deschiderea trece cartonașul de la 1 la 2 coloane, deci celelalte se reașază. Plan:
- grila 2 coloane are `grid-auto-flow: dense`, ca rândurile să nu lase goluri;
- reașezarea are loc în același cadru cu click-ul, iar API-ul Layout Instability marchează schimbările din primele 500ms de după input cu `hadRecentInput` și nu le adună la CLS;
- **în raport dau ambele cifre:** CLS standard (care exclude input-ul) **și** suma brută a deplasărilor, inclusiv cele cu `hadRecentInput`, ca să se vadă cât se mișcă de fapt.

---

## 4. JS: unde stă și cât cântărește

- `<script>` în `CutiaEmotii.astro`. Astro îl emite ca `<script type="module">` inline, minificat, **fără cerere în plus**. E vanilla, fără framework și fără island.
- Ce face, în total:
  - cache-uiește butoanele;
  - `toggle(i, focus?)` sincronizează `aria-expanded`, `inert`, atributul de stare de pe `<li>` și textul regiunii live;
  - un singur listener `click` (delegat, pe `.deck`) și un `keydown` pentru Escape pe secțiune.
- **Estimare: ~0,9–1,2 KB minificat** (ținta e < 2 KB). Măsor exact în raport, pe HTML-ul generat.

**Progressive enhancement, fără CLS la încărcare (decizia D2):**
- **Fără JS:** toate cartonașele arată fața și gândul unul sub altul, în grila de 2 coloane, fără rotire. Butonul e ascuns (`display: none`).
- **Cu JS:** comportamentul de cartonaș.

**Problema:** dacă CSS-ul de cartonaș ar depinde de o clasă pusă de scriptul componentei, pagina s-ar randa întâi „fără JS” (toate gândurile vizibile), iar câteva sute de ms mai târziu cartonașele s-ar strânge. Asta e un salt de layout **fără input**, deci se adună la CLS-ul paginii.

**Recomandare:** CSS-ul de cartonaș se activează cu `html.js`, clasa existentă, pusă de scriptul inline din `<head>` înainte de prima randare (meniul mobil o folosește deja). Scriptul componentei pune în plus `data-gata` pe secțiune, iar **doar starea interactivă** (transition, cursor) depinde de el. Abaterea față de prompt („o clasă pusă de script pe secțiune activează comportamentul”) e intenționată: fără ea, cerința de CLS nu poate fi îndeplinită.

**Riscul:** dacă `html.js` e pus, dar scriptul cartonașelor nu rulează, cartonașele ar fi strânse și fără reacție. Ca să evit asta, CSS-ul ascunde fețele din spate doar când există `data-gata`. Până atunci, cartonașele (în afară de primul) apar închise, dar butonul nu face încă nimic. Fereastra e scurtă: scriptul e inline în același HTML.

---

## 5. Layout-ul cu poza

| | 390px | 1440px |
| --- | --- | --- |
| Ordinea | titlu + paragraf → poza (60% din lățime, aliniată la dreapta) → grila | 2 coloane, `0.6fr / 1.4fr`: stânga poza, dreapta titlul, paragraful și grila |
| Poza | 342 × 0,6 ≈ **205 × 308px** (2:3) | coloana de ~0,3 × (1010 − 48) ≈ **289 × 433px** (2:3) |
| Grila | 2 coloane (~165px), cel deschis pe 2 | 2 coloane (~330px), cel deschis pe 2 |

**Poza:**
- `<Picture>`, avif + webp, 480/768/1080/1440, `quality={70}`, `loading="lazy"`, `decoding="async"`, cadru `aspect-ratio: 2/3` = raportul fișierului, deci nimic decupat;
- `sizes="(min-width: 1100px) 290px, (min-width: 900px) 27vw, calc((100vw - 48px) * .6)"` (verificat în raport față de slotul real);
- `alt` provizoriu, de confirmat: „Roxana Elena Bădilă, pe un scăunel de lemn, cu un caiet roz în mâini”, fără numele produsului;
- fundalul secțiunii rămâne `--bg`.

**Problemă de proporții la 1440px (decizia D3):** la 2 coloane de ~330px, un cartonaș închis cu raport 3/4 are ~330×440px. Grila de 5 cartonașe ar avea ~1 150px înălțime (1 rând deschis + 2 rânduri de câte 440px), adică mult mai înaltă decât poza (433px) și decât machetă. **Recomandare:** raport 3/4 pe mobil (~165×220) și **4/3 pe desktop** (~330×248). Grila ar avea atunci ~780px.

---

## 6. Săgețile din link-uri

- Fiecare „→” din cele 6 link-uri devine `<Icon name="arrow" class="ic-sageata" />`: inline SVG, `aria-hidden="true"`, `currentColor`. CSS: `.ic-sageata { width: .9em; height: .9em; vertical-align: -.1em; margin-left: .3em }`, adică pe linia de bază, în culoarea link-ului.
- Numele accesibil al link-ului devine textul fără săgeată („Toate întrebările”, „Povestea mea” etc.).
- **`/dev/tokens` (decizia D4):** acolo „→” notează un interval („16 → 17px”), nu un link. Recomandare: aceeași iconiță, plus un `<span class="sr-only">până la</span>`, ca screen reader-ul să nu citească „16 17px”.
- După înlocuire, `check-font-coverage.mjs` nu mai trebuie să raporteze U+2192. Verificarea are nevoie de D1.

---

## 7. Decizii pentru tine

**D1 — Baza branch-ului.** `perf/hero-lcp` nu e în `develop`. **Recomandare:** faci întâi merge cu `perf/hero-lcp` în `develop` (review-ul e în `docs/perf-hero-lcp.md` §6), iar eu refac `feat/emotion-cards` din noul `develop`. Pe branch nu există încă niciun commit de cod. Astfel:
- verificarea de acoperire există și poate confirma că U+2192 a dispărut;
- pragul de LCP „+50 ms față de `develop`” se raportează la valoarea cu fonturile reduse (~2 703 ms), nu la cea veche (~3 532 ms).

Alternativa: rămân pe `develop` de acum și rulez verificarea de acoperire din `perf/hero-lcp` ad hoc, dar atunci raportul compară cu o bază care nu va mai exista după merge.

**D2 — `html.js` în loc de o clasă pusă de scriptul componentei** (§4), ca să nu existe CLS la încărcare. Recomandat.

**D3 — Raportul cartonașelor închise:** 3/4 pe mobil și 4/3 pe desktop (§5). Recomandat.

**D4 — `/dev/tokens`:** iconiță + „până la” pentru screen reader (§6). Recomandat.

**D5 — Textele provizorii vizibile:** cele 4 gânduri „Text provizoriu: gândul îl scrie Roxana.” vor apărea pe spatele cartonașelor (cu JS) și sub fiecare cartonaș (fără JS). Rămân marcate, iar garda le prinde. **Recomandare:** le las așa, până scrie Roxana textele.

---

## 8. Decizii aprobate și cum au fost aplicate

| Decizie | Aplicare |
| --- | --- |
| **D1** | merge cu `perf/hero-lcp` în `develop`: **`f8f5d87`**, cu push. Build-ul pe `develop`: exit 0 (acoperire: doar „→”, preexistent; 50 de avertismente de placeholder). `feat/emotion-cards` a primit rebase pe `f8f5d87`, cu push `--force-with-lease` (branch-ul conținea doar commitul cu planul). |
| **D2** | aspectul de cartonaș se activează cu `html.js`, pus înainte de randare. Scriptul pune `data-gata` pe secțiune. |
| **D3** | raport 3/4 pe mobil, 4/3 de la 900px; cartonașul deschis are înălțime `auto`, pe 2 coloane |
| **D4** | **`/dev/tokens` ajungea în build-ul de producție**, deci se aplică varianta „exclude” (§8.1), fără iconiță pe `/dev/` |
| **D5** | cele 4 gânduri provizorii rămân, marcate. Garda le prinde (5 marker-e de cartonaș + 5 `[[LINK …]]` în `href`). |
| **Numele butoanelor** | titlul cartonașului, fără text generic. Verificat prin CDP (§9.4). |
| **CSP** | **nu există `_headers`** în repo (`find` → 0) și nici `<meta http-equiv>`. Deploy-ul real e pe GitHub Pages, care nu citește `_headers`. Nu există, deci, nicio politică `script-src`, iar scriptul inline nu are nevoie de hash. Verificat pe build-ul de producție servit (§9.10). |

### 8.1 `/dev/` exclus din producție

- **Nou: `scripts/build-env.mjs`**, sursa unică pentru „build de producție”, cu aceleași condiții ca garda: `CF_PAGES_BRANCH=main`, workflow-ul de deploy din GitHub Actions sau `PRODUCTION_BUILD=1`. `check-placeholders.mjs` îl importă acum, în loc de copia proprie.
- `src/pages/dev/tokens.astro` → **`src/pages/dev/[pagina].astro`**, cu `getStaticPaths()`, care întoarce `[]` în producție și `tokens` în rest.
- **Rezultat:** local și pe preview se generează 14 pagini, inclusiv `/dev/tokens/`. În producție (`PRODUCTION_BUILD=1`) se generează **13 pagini**, iar `dist/dev` nu există.
- **Sitemap:** filtrul din `astro.config.mjs` excludea deja `/dev/` (0 intrări). Nicio pagină publică nu face link spre `/dev/`, iar `llms.txt` nu o conține.
- `check-font-coverage.mjs` **nu mai scanează `dist/dev/`**.

---

## 9. Verificări

Scripturile folosite:
- `docs/emotion-cards/cardsverify.cjs`: verificările 1–8, cu rezultatele în `cardsverify.json`;
- `homeverify.cjs` și `navverify-home.cjs` din `docs/homepage-editorial/`, pentru regresii.

### 9.1 Mouse (390px și 1440px)

| Pas | 390px | 1440px |
| --- | --- | --- |
| la încărcare | deschis: **[1]** | **[1]** |
| click pe cartonașul 3 | deschis: **[3]**; cartonașul 1 s-a închis | **[3]** |
| click din nou pe 3 | deschis: **[]**, niciunul | **[]** |
| erori în consolă | 0 | 0 |

Capturi: `docs/emotion-cards/mouse-{390,1440}-{0-initial,1-deschis-3,2-inchis-3}.webp`.

### 9.2 Tap (touch real, `hasTouch` + `isMobile`, 390px)

La încărcare **[1]** → tap pe 3: **[3]** → tap pe 3: **[]**. Capturi: `tap-390-1-deschis-3.webp`, `tap-390-2-inchis-3.webp`.

### 9.3 Tastatură: secvența de focus (identică la 390px și 1440px)

Pornind de la butonul copertei, ultimul element focusabil dinaintea secțiunii:

```
Dor de casă (buton) → Citește mai mult (link pe spatele cartonașului deschis) → Copleșire (buton) →
Nopți fără somn (buton) → Un gol pe care nu-l pot numi (buton) → Nu sunt destul (buton) → „Vezi tarife și programări” (secțiunea următoare)
```

| Pas | Rezultat |
| --- | --- |
| focus pe „Nopți fără somn” + **Enter** | deschis [3]; focusul rămâne pe buton |
| **Tab** | „Citește mai mult” de pe **spatele cartonașului 3** |
| **Escape** | deschis []; **focusul revine pe butonul „Nopți fără somn”** |
| **Space** / **Space** | [3] / [] |
| link-uri de pe fețele ascunse în secvență | **0** |

### 9.4 axe-core + arborele de accesibilitate (CDP)

- **axe pe `.cartonase`:** **0 încălcări**, atât la încărcare, cât și cu cartonașul 3 deschis.
- **Butoanele** (`Accessibility.getFullAXTree`):

| La încărcare | După deschiderea lui 3 |
| --- | --- |
| button „**Dor de casă**” expanded=**true** | „Dor de casă” expanded=false |
| button „**Copleșire**” expanded=false | „Copleșire” expanded=false |
| button „**Nopți fără somn**” expanded=false | „Nopți fără somn” expanded=**true** |
| button „**Un gol pe care nu-l pot numi**” expanded=false | expanded=false |
| button „**Nu sunt destul**” expanded=false | expanded=false |

  Numele e exact titlul, fără text generic, iar starea vine din `aria-expanded` ✔.
- **Fețele ascunse:** din conținutul tuturor fețelor din spate, în arbore apare **doar link-ul cartonașului deschis** (`link "Citește mai mult"`). Gândurile și link-urile celor 4 cartonașe închise nu apar ✔. Din fețele din față nu apare **nimic**, pentru că sunt `aria-hidden` și titlul e citit din buton ✔.
- **Regiunea live:** **1** în secțiune, `aria-live="polite"`. După deschiderea lui 3 conține „Nopți fără somn: Text provizoriu: gândul îl scrie Roxana.”; la încărcare e goală.
- **Outline:** un singur H3 pe cartonaș (`h3 > button`). Titlul de pe fața din față devine `<p>` când rulează scriptul.

### 9.5 `prefers-reduced-motion: reduce`

Am deschis cartonașul 3 și am eșantionat de 6 ori, la 80 ms: **nicio transformare** (`transform: none`) pe `.carton-rotire`, `.carton-fata` și `.carton-spate` ✔. Schimbarea se face prin opacitate (față 0, spate 1), pe care regula globală o face instantanee. Captură: `reduced-motion-1440-deschis-3.webp`.

### 9.6 JavaScript dezactivat

| | 390px | 1440px |
| --- | --- | --- |
| gânduri vizibile | **5/5** | **5/5** |
| butoane | 0 (le creează scriptul) | 0 |
| `scrollWidth` = viewport | 390 = 390 | 1440 = 1440 |
| elemente care depășesc viewport-ul | 0 | 0 |

Capturi: `fara-js-390.webp`, `fara-js-1440.webp`. Fiecare cartonaș arată fața (număr + titlu ca `h3`) și, dedesubt, spatele (gând + link).

### 9.7 CLS

API-ul Layout Instability, cu `buffered: true`:

| | 390px | 1440px |
| --- | --- | --- |
| CLS la încărcare | 0.0005 | 0 |
| **CLS la deschidere** (fără `hadRecentInput`, adică metrica standard) | **0** | **0** |
| suma brută la deschidere (inclusiv `hadRecentInput`) | **0.0754** | **0.0699** |

**Interpretare:** reașezarea are loc în același cadru cu click-ul, deci CLS-ul standard o exclude. Suma brută, 0.07, depășește 0.05. Vine din trecerea cartonașului deschis pe 2 coloane, care împinge cartonașul următor pe rândul de dedesubt. Atâta timp cât cartonașul deschis trebuie să ocupe 2 coloane, reașezarea nu poate fi evitată: o pot doar anima, dar nu elimina. Lighthouse raportează CLS 0.0001 pe pagină, la fel ca pe `develop`.

### 9.8 Poza secțiunii

| | Cadru | Raport cadru / fișier | Decupat | Descărcat |
| --- | --- | --- | --- | --- |
| 390px, dsf 3 | 205×308 | 0.6667 / 0.6667 | **nu** | avif 768w, **29 779 B** |
| 1440px, dsf 1 | 290×435 | 0.6667 / 0.6667 | **nu** | avif 480w, **17 357 B** |
| 1440px, dsf 2 | 290×435 | 0.6667 / 0.6667 | **nu** | avif 768w, 29 779 B |

- Atribute: `loading="lazy"`, `filter: none` (color), `sizes="(min-width: 1100px) 290px, (min-width: 900px) 27vw, calc((100vw - 48px) * 0.6)"`, iar slotul măsurat (205 / 290px) corespunde.
- `alt`: „Roxana Elena Bădilă, așezată pe un scăunel de lemn, cu un caiet roz în mâini”, fără produs. E marcat provizoriu (`home.cartonase.foto-alt`), pentru confirmare.
- Capturi: `poza-390.webp`, `poza-1440.webp`.

**Lazy-loading:** pe pagina reală, poza **se cere la încărcare**, deși are `loading="lazy"`. Motivul: e la 1 236px sub viewport la 390px și la 757px la 1440px, adică în pragul Chromium pentru „aproape de viewport”. Am verificat că atributul funcționează, cu HTML-ul modificat prin interceptare (un spațiu de 5 000px înaintea secțiunii):

| Poza sub viewport | Cereri `IMG_9825` |
| --- | --- |
| 5 654px (la încărcare) | **0** |
| 4 000px | 0 |
| 3 000px | 0 |
| **2 600px** | **1** |

Pragul Chromium observat aici e deci ~2 600px, iar pe această pagină poza e mereu sub el. În Lighthouse, poza se cere cu prioritate **`Low`** (17 552 B) și nu întârzie LCP-ul (§9.9).

### 9.9 LCP mobil (Lighthouse 12.8.2, simulat, 3 rulări, mediana), față de `develop` `f8f5d87`

| | LCP (3 rulări) | **LCP median** | FCP | CLS | TTFB | Întârzierea de încărcare | Durata încărcării | Întârzierea de randare |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `develop` | 2705 / 2782 / 2782 | **2782 ms** | 1807 | 0.0001 | 452 | 455 | 166 | 1676 |
| `feat/emotion-cards` | 2703 / 2626 / 2777 | **2703 ms** | 1802 | 0.0001 | 451 | 381 | 149 | 1781 |

Diferența e de **−79 ms**, în zgomotul dintre rulări (±80 ms). Pragul de +50 ms e respectat ✔. Rezultatele brute: `lighthouse.json`. Măsurătorile sunt locale și simulate. După măsurare, scriptul a crescut cu 83 B, prin transformarea titlului din H3 în `<p>`.

### 9.10 Acoperirea fonturilor, build și gardă

```
npm run build  → exit 0
check-font-coverage: 13 pagini HTML · Inter normal 235 · Fraunces normal 229 · Fraunces italic 229 codepoint-uri servite
check-font-coverage: toate caracterele au glifă în fonturile web.
check-placeholders: … build: neproducție — local / preview
⚠ check-placeholders: 55 placeholder(e) în dist/ — AVERTISMENT …
check-placeholders: fără erori blocante (doar avertismentele de mai sus).

PRODUCTION_BUILD=1 npm run build  → exit 1 (corect: placeholderele)
[build] 13 page(s) built     (fără /dev/)
check-font-coverage: toate caracterele au glifă în fonturile web.
check-placeholders: … build: PRODUCȚIE — PRODUCTION_BUILD=1 · 53 problem(e) · Build oprit.
```

**Build-ul de producție servit**, la 390px și 1440px: header `Content-Security-Policy` **(niciunul)**. Scriptul cartonașelor a rulat (`data-gata`, 5 butoane, deschiderea lui 3 merge), meniul la fel. **Consola e curată**: 0 erori, 0 avertismente.

**De ce acum 55 de placeholdere local (53 în producție), față de 50:**
- +4 `[[LINK cartonaș …]]`: toate spatele au acum link;
- +1 `home.cartonase.foto-alt`;
- −2 (producție): fără `/dev/tokens`.

### 9.11 Ținte de atingere și focus

| Element | 390px | 1440px |
| --- | --- | --- |
| buton, cartonaș închis | 165×220 | 329×247 |
| buton, cartonaș deschis (banda de sus) | 342×52 | 676×52 |
| link-ul de pe spate | 126×44 | 126×44 |

Toate au cel puțin 44×44 ✔. Focusul: `:focus-visible`, 2px solid `#2F4A3A`, pe `--bg` (butoane, 9.09:1) și pe alb (link, 9.72:1) ✔.

### 9.12 Regresii: homepage și meniul mobil

- **homepage:**
  - 1 H1; outline corect;
  - fucsia doar pe `em`, semnătură, link-uri și butoane;
  - 0 elemente `--sage` ca text, 0 secțiuni roz;
  - toate cele 3 poze 2:3, nedecupate;
  - fără derulare orizontală la 360px.
- **meniul mobil:**
  - 0 opriri în meniul închis; AX închis 0/9;
  - Escape → buton; fără JS 9/9;
  - axe 0/0/0;
  - secvența de Tab a header-ului la 1440px, identică;
  - toate tap-urile (a, link, b, c, d) trec.

---

## 10. Fișiere create și modificate

| Fișier | Schimbare |
| --- | --- |
| `src/components/home/CutiaEmotii.astro` | rescris: grila cu poza, cartonașele cu față și spate, regiunea live, scriptul inline (disclosure, `inert`, Escape) |
| `src/styles/home.css` | secțiunea 3 rescrisă (layout, fețe, rotire, reduced-motion, fallback fără JS); `.ic-sageata` |
| `src/components/home/CumLucram.astro`, `Interviu.astro`, `IntrebariFrecvente.astro`, `DinArticole.astro` | „→” → `<Icon name="arrow" class="ic-sageata" />` (`aria-hidden`, `currentColor`) |
| `scripts/build-env.mjs` | **nou**: `isProductionBuild()`, `buildReason()` |
| `scripts/check-placeholders.mjs` | folosește `build-env.mjs` (comportament identic) |
| `scripts/check-font-coverage.mjs` | sare peste `dist/dev/` |
| `src/pages/dev/tokens.astro` → `src/pages/dev/[pagina].astro` | nu se generează în producție |
| `docs/emotion-cards.md`, `docs/emotion-cards/*` | raport, capturi, scripturi, rezultate |

Date: **niciuna modificată.** `src/content/emotii.json` e citit ca înainte; nimic nu e dublat în componentă.

---

## 11. Abateri de la prompt, cu motivul

1. **`html.js` în loc de o clasă pusă de scriptul componentei** (D2, aprobat). Altfel ar fi existat CLS la încărcare. Scriptul pune totuși `data-gata` pe secțiune.
2. **Butonul e creat de script**, nu e randat pe server. Fără JS nu există niciun buton care să nu facă nimic, iar titlul rămâne un `h3` normal. Cu JS, `h3 > button` stă peste cartonaș, iar titlul de pe față devine `<p aria-hidden>`. Efectul pentru utilizator e cel cerut: un `<button>` cu `aria-expanded` și `aria-controls` spre spate.
3. **Butonul nu se rotește:** e un strat transparent, ca să rămână operabil și cu cartonașul deschis (§1 din plan). Pe spate, × e doar vizual (`aria-hidden`); numele și starea vin de la buton.
4. **Suma brută a deplasărilor la deschidere e 0.07** (§9.7). CLS-ul standard e 0, pentru că deplasările de după input sunt excluse prin definiție. Cauza e trecerea pe 2 coloane cerută de prompt.
5. **Poza se încarcă la încărcarea paginii** (§9.8): atributul `lazy` funcționează, dar poza e în pragul de distanță al browserului. Am demonstrat comportamentul cu un spațiu injectat.
6. **`alt`-ul pozei e marcat provizoriu**, pentru confirmarea Roxanei. Nu era cerut.
7. **Pe `/dev/tokens`, „→” a rămas** în notația de intervale: pagina nu mai ajunge în producție și nu mai e scanată (D4, varianta „da”).
8. **Durata animației: 500 ms `ease-out`**, în intervalul cerut (450–550 ms). Fallback-ul de `visibility` așteaptă tot 500 ms.

