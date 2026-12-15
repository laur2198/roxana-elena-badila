# „Trage un cartonaș.” — interacțiune, poza secțiunii, săgețile din link-uri

**Branch:** `feat/emotion-cards`, creat din `develop` (`9c635c4`).
**Stare:** PAS 1 (plan). **Nu am scris cod.** Aștept confirmarea planului și a deciziilor din §7.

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
