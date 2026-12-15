# Diagnostic LCP — coperta homepage-ului (mobil)

**Branch:** `perf/hero-lcp`, creat din `develop` (`9c635c4`, merge-ul homepage-ului editorial).
**Stare:** **corecția 1 e aplicată** (§6), cu sedilele incluse și cu verificarea nouă de acoperire în build. Corecția 2 (semnătura SVG) rămâne în backlog până primim semnătura reală. **Nu e făcut merge**: aștept review-ul.

**Rezultat (Lighthouse mobil, mediana din 3 rulări, față de `develop`):**

| Pagină | LCP | FCP | Fonturi |
| --- | --- | --- | --- |
| homepage | **3532 → 2703 ms (−829)** | 2706 → 1803 ms (−903) | 360 462 → 191 951 B |
| articol | **2703 → 2102 ms (−601)** | 1953 → 1203 ms (−750) | 261 181 → 126 745 B |

Starea inițială a acestui raport (diagnosticul): §1–§5.

**Condiții de măsurare:**
- Lighthouse 12.8.2, presetul mobil implicit (`formFactor: mobile`, `throttlingMethod: simulate`, adică Lantern: Moto G Power, slow 4G, CPU 4×), doar categoria performance;
- 3 rulări pe variantă, raportez mediana;
- `dist/` servit pe `localhost` de același server static (`docs/typography-tokens/scripts/serve.cjs`, fără compresie);
- valorile sunt locale și simulate; referința reală vine din datele de teren (Search Console) după lansare.

Rezultatele brute: `docs/perf-hero-lcp/lighthouse-rezumat.json`.

---

## 1. Defalcarea LCP: `develop` înainte și după merge

| Fază (mediană) | `develop` înainte (`dc73013`) | `develop` după (`9c635c4`) |
| --- | --- | --- |
| **LCP** | **3304 ms** (3306 / 3304 / 3303) | **3531 ms** (3531 / 3606 / 3530) |
| Element LCP | `p.lead` (text, hero vechi) | `img.foto-2x3` (portretul) |
| TTFB | 451 ms | 452 ms |
| Întârzierea de încărcare a resursei | 0 ms (text, fără resursă) | 467 ms (467 / 859 / 458) |
| Durata încărcării | 0 ms | 140 ms (178 / 140 / 124) |
| **Întârzierea de randare** | **2853 ms** | **2434 ms** (2434 / 2156 / 2496) |
| FCP | 2554 ms | 2705 ms |
| Fonturi transferate | 6 fișiere / 341 455 B | 7 fișiere / 360 462 B |

**Ce arată datele:** în ambele versiuni, cea mai mare parte din LCP (69% după merge) e **întârzierea de randare**, nu încărcarea imaginii. Portretul e cerut devreme și se descarcă în ~140 ms, dar nu poate fi pictat înainte de FCP. FCP-ul ajunge la 2,7 s.

În modelul Lantern, fonturile cu prioritate mare stau pe drumul critic al FCP:
- 2 preload-uri, `High`;
- 5 fișiere descoperite din CSS, `VeryHigh`.

Experimentul B din §3 confirmă: scos din preload, fontul e descoperit mai târziu, iar FCP-ul crește, în loc să scadă. În Chrome real, `font-display: swap` pictează textul cu fontul de rezervă fără să aștepte; Lantern nu modelează asta. Cifrele de mai sus sunt deci o limită superioară pentru telefoane reale, nu o predicție.

---

## 2. Portretul de copertă: ce descarcă browserul

Chromium real, fără throttling, cererea citită prin CDP (`Network.requestWillBeSent`). Script: `docs/perf-hero-lcp/lcpimg.cjs`.

| Viewport | Slot | Varianta descărcată | Format | Mărime |
| --- | --- | --- | --- | --- |
| 390px, dsf 3 (iPhone) | 342px | **1080w** | avif | **56 795 B** (55,5 KiB) |
| 390px, dsf 2 | 342px | 768w | avif | 35 682 B |
| 1440px, dsf 1 | 459px | 480w | avif | 19 596 B |
| 1440px, dsf 2 | 459px | 1080w | avif | 56 795 B |
| Lighthouse mobil (412px, dsf 1,75) | 364px | 768w | avif | 35 682 B |

- **`sizes`:** `(min-width: 1100px) 480px, (min-width: 900px) 45vw, calc(100vw - 48px)`. Pe mobil, `calc(100vw - 48px)` = 342px, exact slotul. Pe desktop, 480px față de un slot de 459px, adică 4,6% în plus. Alegerea din srcset e deci corectă la toate densitățile.
- **`fetchpriority="high"` e în HTML-ul final** (`dist/index.html`), plus `loading="eager"` și `decoding="async"`.
- **Descoperirea:** **direct din HTML.** CDP raportează `initiator: parser`, cu prioritatea `High`, iar cererea pornește **în aceeași milisecundă** cu cele două fișiere CSS (19 ms de la documentul HTML la 390px, 7 ms la 1440px), deci nu după CSS sau JS. Auditul Lighthouse `lcp-discovery-insight` dă scorul 1: `fetchpriority=high applied` ✔, `Request is discoverable in initial document` ✔, `lazy load not applied` ✔.
- În HTML, `<picture>` stă la byte-ul 8 517 din 21 028. Înaintea lui sunt 2 `<link rel="stylesheet">` și 2 preload-uri de font. Nu există preload pentru imagine, dar nici nu e nevoie: descoperirea e deja la parsare.

**Concluzie pentru imagine:** varianta, formatul, prioritatea și descoperirea sunt corecte. Pe imagine nu e nimic de câștigat.

---

## 3. Experimente pe copii din scratchpad (nu în repo)

| Variantă | Ce s-a schimbat în copia `dist/` | LCP median | FCP | Render delay | Fonturi |
| --- | --- | --- | --- | --- | --- |
| după merge | — | 3531 ms | 2705 | 2434 | 7 / 360 462 B |
| A | CSS inline în `<head>` (0 stylesheet-uri externe, HTML 55 KB) | 3609 ms ✘ | 2706 | 2247 | 7 / 360 462 B |
| B | fără cele 2 preload-uri de font | 3683 ms ✘ | 3608 | 2433 | 7 / 360 462 B |
| **C** | **cele 3 fișiere latin-ext reduse la Ă ă Ș ș Ț ț** (`pyftsubset --unicodes=U+0102-0103,U+0218-021B`) | **2704 ms** | **1955** | 1609 | 7 / **190 595 B** |
| D | C + fără fontul de semnătură | 2626 ms | 1656 | 1656 | 6 / 171 588 B |

**Fișierele latin-ext după reducere:**

| Fișier | Înainte | După | Glife |
| --- | --- | --- | --- |
| Inter | 85 164 B | 3 024 B | 879 → 15 |
| Fraunces drept | 59 472 B | 6 088 B | — |
| Fraunces italic | 37 624 B | 3 352 B | 390 → 16 |

Am verificat cu fonttools că toate cele 6 diacritice sunt prezente.

**Risc verificat pentru C:** am scanat textul tuturor paginilor din `dist/` (fără `<script>` și `<style>`). **Nu există niciun caracter latin-ext în afară de Ă ă Ș ș Ț ț.** Ghilimelele „ ” și linia de dialog — sunt în subsetul `latin` (U+2000–206F), care rămâne întreg.

---

## 4. Corecții propuse (maximum 2), cu efectul estimat

### Corecția 1, principală: subseturile latin-ext reduse la diacriticele românești

**Ce se schimbă:**
- `scripts/build-fonts.py` aplică `subset` pe cele 3 fișiere latin-ext, cu codepoint-urile U+0102–0103 și U+0218–021B, și păstrează layout features și axele. Rămân deterministe și verificate de același script;
- `src/styles/fonts.css`: `unicode-range` al celor 3 fețe latin-ext devine `U+0102-0103, U+0218-021B`. Orice alt caracter latin-ext, care azi nu există pe site, ar cădea pe fontul următor din stivă (Georgia sau `system-ui`), nu pe o glifă lipsă.

**Efect estimat** (măsurat pe experimentul C):

| | Înainte | După | Diferență |
| --- | --- | --- | --- |
| LCP mobil | 3531 ms | 2704 ms | **−827 ms** (−23%) |
| FCP | 2705 ms | 1955 ms | −750 ms |
| Fonturi pe homepage | 360 KB | 191 KB | −170 KB |
| Fonturi pe restul paginilor | 341 KB | — | ~−165 KB (aceleași 3 fișiere) |

Corecția se aplică pe tot site-ul.

**Cost:** dacă un articol viitor folosește un nume cu ł, ő, č etc., acel caracter apare în fontul de rezervă. Pentru un site în română, riscul e mic. Garda de build ar putea semnala astfel de caractere, ca extindere opțională.

### Corecția 2, secundară: semnătura ca SVG, fără fontul Mrs Saint Delafield

**Ce se schimbă:** `<Semnatura svg={…} />` cu SVG-ul semnăturii reale. E deja în plan: componenta primește SVG prin prop sau slot. `signature.css` și `signature-latin.woff2` se scot.

**Efect estimat** (experimentul D față de C): **−78 ms LCP** și −300 ms FCP în simulare, plus o cerere și 19 KB mai puțin. Efectul e mic; are sens împreună cu primirea semnăturii reale, nu ca optimizare de sine stătătoare.

### Ce NU propun, pentru că am măsurat și nu ajută

- **CSS inline (A)** strică rezultatul: +78 ms LCP. HTML-ul crește la 55 KB, iar CSS-ul nu mai poate fi pus în cache între pagini.
- **Scoaterea preload-urilor de font (B)** strică rezultatul: +152 ms LCP, +903 ms FCP.
- **Preload pentru imagine / `sizes` diferit:** imaginea e deja descoperită la parsare, are prioritate `High` și varianta e corectă (§2).

---

## 5. Comenzi

```bash
git checkout -b perf/hero-lcp develop
node docs/typography-tokens/scripts/serve.cjs <dist> <port>          # câte un server pentru fiecare variantă
CHROME_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
  lighthouse http://localhost:<port>/roxana-elena-badila/ --only-categories=performance \
  --output=json --output-path=<fișier>.json --chrome-flags="--headless=new --no-sandbox" --quiet   # ×3 pe variantă
node docs/perf-hero-lcp/lcpimg.cjs <port>                            # srcset, sizes, fetchpriority, initiator (CDP)
pyftsubset <latin-ext>.woff2 --unicodes="U+0102-0103,U+0218-021B" --flavor=woff2 --layout-features='*' --output-file=<…>   # experimentul C, doar în scratchpad
```

---

## 6. Corecția 1, aplicată

### 6.1 Ce s-a schimbat

| Fișier | Schimbare |
| --- | --- |
| `scripts/build-fonts.py` | După copiere și instanțiere, cele 3 fișiere latin-ext se reduc (`fontTools.subset`) la **exact 10 codepoint-uri**: Ă ă Ș ș Ț ț **+ Ş ş Ţ ţ** (U+015E, U+015F, U+0162, U+0163). Axele, layout-ul și hinting-ul rămân; rezultatul e determinist. Scriptul verifică: (1) cmap-ul fiecărui fișier redus are exact cele 10 codepoint-uri; (2) `fonts.css` conține de 3 ori `unicode-range: U+0102-0103, U+015E-015F, U+0162-0163, U+0218-021B`; (3) scrie `src/assets/fonts/coverage.json`, cu codepoint-urile servite efectiv de fiecare familie (cmap ∩ unicode-range). |
| `src/styles/fonts.css` | `unicode-range` la cele 3 fețe latin-ext = `U+0102-0103, U+015E-015F, U+0162-0163, U+0218-021B`, adică exact glifele din fișier |
| `src/assets/fonts/*latin-ext*.woff2` | Fraunces drept 59 472 → **6 972 B** · Fraunces italic 37 624 → **3 740 B** · Inter 85 164 → **3 432 B** |
| `src/assets/fonts/fraunces-latin-italic-500.woff2` | regenerat (42 200 → 42 264 B, glife identice). Instanța e acum deterministă, deci fișierul din repo e exact ce produce scriptul. Hash-ul URL-ului se schimbă o dată. |
| `src/assets/fonts/coverage.json` | nou, generat |
| `scripts/check-font-coverage.mjs` | nou: verificarea de acoperire (§6.3) |
| `package.json` | `build` = `astro build && check-font-coverage && check-placeholders`; `check` la fel. Acoperirea rulează **înaintea** gărzii, ca lista să apară și când garda pică. Iese mereu cu 0, deci exit code-ul îl dă tot garda. |

### 6.2 fonttools: fișierele latin-ext reduse

```
.venv-fonts/bin/python scripts/build-fonts.py
  fraunces-latin-ext-normal.woff2      cmap = exact cele 10 codepoint-uri: Ă ă Ş ş Ţ ţ Ș ș Ț ț
  inter-latin-ext-normal.woff2         cmap = exact cele 10 codepoint-uri: Ă ă Ş ş Ţ ţ Ș ș Ț ț
  fraunces-latin-ext-italic-500.woff2  cmap = exact cele 10 codepoint-uri: Ă ă Ş ş Ţ ţ Ș ș Ț ț
  coverage.json: Inter normal 235 · Fraunces normal 229 · Fraunces italic 229 codepoint-uri
Total: 172156 B · italic 500: 46004 B
Diacritice românești: toate prezente.
```

Verificare independentă (cmap citit direct): fiecare dintre cele 3 fișiere are `cmap: 10`, cu Ă ă Ş ş Ţ ţ Ș ș Ț ț toate ✔.

### 6.3 Verificarea nouă de acoperire (`scripts/check-font-coverage.mjs`)

**Ce face:**
- scanează textul vizibil din `dist/**/*.html`: fără `<script>`, `<style>`, comentarii și atribute, cu entitățile decodate;
- listează fiecare caracter fără glifă în fonturile servite, conform `coverage.json`, cu familia care îl lipsește, pagina, fișierul, numărul de apariții și contextul;
- **nu pică niciodată build-ul**, nici în producție, nici pe preview, nici local: doar avertizează.

**Test cu o pagină temporară** `src/pages/test-acoperire.astro`, care conține „Ştefan îşi ţese ţesătura … Ştefan, ţară, Şcoala. Un nume polonez: Łukasz Wałęsa, łódź.” Output-ul complet e în `docs/perf-hero-lcp/test-acoperire-build.txt`.

```
check-font-coverage: 15 pagini HTML · Inter normal 235 · Fraunces normal 229 · Fraunces italic 229 codepoint-uri servite
⚠ check-font-coverage: 5 caracter(e) fără glifă în fonturile web — se desenează cu fontul de rezervă (AVERTISMENT, build-ul nu pică)
  „ę” U+0119 — lipsește din: Inter normal, Fraunces normal, Fraunces italic · 1 pagină
      /test-acoperire/  (dist/test-acoperire/index.html, ×1)  …ră, Şcoala. Un nume polonez: Łukasz Wałęsa, łódź. Roxa…
  „Ł” U+0141 — lipsește din: … · 1 pagină
  „ł” U+0142 — lipsește din: … · 1 pagină   (×2)
  „ź” U+017A — lipsește din: … · 1 pagină
  „→” U+2192 — lipsește din: Inter normal, Fraunces normal, Fraunces italic · 2 pagini
      /dev/tokens/ (×9) · / (×5)
```

- **„Ş”, „ş” și „ţ” nu apar în listă**, pentru că acum sunt acoperite ✔.
- **„ł”, „Ł”, „ę” și „ź” sunt prinse**, cu pagina și contextul ✔.
- **Build-ul de test a ieșit cu exit 1, dar nu din cauza verificării noi.** L-a oprit **regula existentă din gardă care respinge sedilele** (CLAUDE.md, regula 5): `7 problem(e) … diacritic cu sedilă (ş/ţ) în loc de virgulă dedesubt (ș/ț)`. Glifele cu sedilă din font sunt deci o plasă de siguranță pentru dezvoltare și preview. **Un text cu sedilă nu poate ajunge în producție, pentru că garda îl oprește înainte.**
- **Pagina a fost ștearsă**, iar build-ul a fost refăcut: exit 0, `dist/test-acoperire` nu mai există, iar lista de acoperire a revenit la un singur caracter („→”).

### 6.4 „→” (U+2192) nu e în niciun font, și nu era nici înainte

Verificarea a găsit o problemă care exista dinainte: săgeata din „Citește mai mult →”, „Vezi serviciile →”, „Povestea mea →”, „Toate întrebările →”, „Toate articolele →” și „Lucrez online … →”. Subsetul fontsource `latin` acoperă U+2191 și U+2193, dar **nu U+2192**. Pe homepage, cele 6 săgeți se desenează cu un font de sistem. Pe `develop` erau tot 6, deci nu e o regresie (§6.6).

Remedierea: săgețile devin componenta `<Icon name="arrow" />`, care există deja, cu `aria-hidden`. Am adăugat-o în backlog. **Nu am aplicat-o aici**, pentru că nu face parte din corecția 1.

### 6.5 Greutatea fonturilor (CDP, încărcare la rece, 390px, cu toate `<details>` deschise)

| Pagină | `develop` | Corecția 1 | Diferență |
| --- | --- | --- | --- |
| homepage | 7 fișiere / **360 462 B** | 7 / **191 951 B** | −168 511 B (−47%) |
| `/blog/ce-este-terapia-cognitiv-comportamentala/` (cel mai lung) | 4 / **261 181 B** | 4 / **126 745 B** | −134 436 B (−51%) |
| `/blog/atac-de-panica-ce-sa-faci/` | 4 / 261 181 B | 4 / 126 745 B | idem |
| `/blog/diferenta-psiholog-psihoterapeut-psihiatru/` | 4 / 261 181 B | 4 / 126 745 B | idem |

Toate articolele cer aceleași 4 fișiere, deci „cel mai greu articol” e la egalitate cu celelalte.

**Efect secundar:** Inter latin-ext (3 432 B) și Fraunces italic latin-ext (3 740 B) au scăzut sub pragul de 4 KB al Vite (`assetsInlineLimit`). Vite le include acum direct în CSS, ca `data:font/woff2;base64`, nu ca fișiere separate. CSS-ul global crește de la 28 276 la **37 356 B** (+9 080 B) pe fiecare pagină. Măsurătorile de mai sus includ acest efect. Dacă vrei fișiere separate (cache independent), se poate exclude `.woff2` de la inline; nu am făcut asta fără decizia ta.

### 6.6 CDP: fontul real al fiecărei glife

Am folosit `CSS.getPlatformFontsForNode` pe **fiecare** element vizibil cu text, la 390px, cu `<details>` deschise:

| Pagină | Elemente | Glife din fonturile web | Glife din fontul de sistem |
| --- | --- | --- | --- |
| homepage | 86 | Inter 2 927 · Fraunces 790 (inclusiv italicul din H1) · **Mrs Saint Delafield 6** (semnătura) | **6**: câte un „→” în 6 link-uri (raportat ca „Inter SemiBold” instalat local în container) |
| `/blog/ce-este-terapia-cognitiv-comportamentala/` | 80 | Inter 3 800 · Fraunces 406 | **0** ✔ |
| `/blog/atac-de-panica-ce-sa-faci/` | 74 | Inter 4 026 · Fraunces 322 | **0** ✔ |
| `/blog/diferenta-psiholog-psihoterapeut-psihiatru/` | 80 | Inter 4 034 · Fraunces 385 | **0** ✔ |

Pe `develop`, în aceeași măsurătoare, erau tot 6 glife de sistem pe homepage și 0 pe articole.

**Concluzie:** reducerea latin-ext **nu a trimis niciun caracter** pe fontul de sistem. Singura excepție e „→”, care exista dinainte (§6.4). Cerința „nicio glifă din fontul de sistem” e deci îndeplinită pe articole, dar **nu și pe homepage**, din cauza celor 6 săgeți.

### 6.7 Zoom: „Ștefan își țese țesătura · Ştefan”

`docs/perf-hero-lcp/diacritice-sedila-zoom.webp` (dsf 2, 46px). CDP pe fiecare rând:

| Rând | Fonturi |
| --- | --- |
| Fraunces 500 | `Fraunces (web): 33` |
| Fraunces italic 500 | `Fraunces (web): 33` |
| Inter 400 | `Inter (web): 33` |

Zero glife de sistem, inclusiv pentru „Ş” cu sedilă. **Observație vizuală:** în Inter, „Ş” (U+015E) arată ca „Ș” cu virgulă. Cauza probabilă e substituția tipografică pentru română din Inter, aplicată pentru că pagina are `lang="ro"`. Fraunces păstrează sedila vizibilă. Glifa vine oricum din fontul web.

### 6.8 Lighthouse mobil (12.8.2, simulat, 3 rulări, mediana)

| Pagină | Versiune | LCP (3 rulări) | **LCP** | FCP | TTFB | Întârzierea de încărcare | Durata încărcării | Întârzierea de randare |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| homepage | `develop` | 3532 / 3607 / 3532 | **3532** | 2706 | 452 | 762 | 197 | 2178 |
| homepage | corecția 1 | 2703 / 2778 / 2702 | **2703** | 1803 | 451 | 373 | 113 | 1784 |
| articol CBT | `develop` | 2703 / 2703 / 2703 | **2703** | 1953 | 451 | 0 | 0 | 2252 |
| articol CBT | corecția 1 | 2105 / 2102 / 2102 | **2102** | 1203 | 451 | 0 | 0 | 1651 |

Rezultatele brute: `docs/perf-hero-lcp/lighthouse-corectie1.json`. Pe homepage, elementul LCP rămâne portretul; pe articol, rămâne H1-ul. Valorile sunt locale și simulate; referința reală vine din datele de teren (Search Console), după lansare.

### 6.9 Build și gardă

```
npm run build   → exit 0
check-font-coverage: 14 pagini HTML · Inter normal 235 · Fraunces normal 229 · Fraunces italic 229 codepoint-uri servite
⚠ check-font-coverage: 1 caracter(e) fără glifă …  „→” U+2192 · 2 pagini
check-placeholders: … build: neproducție — local / preview
⚠ check-placeholders: 50 placeholder(e) … AVERTISMENT
check-placeholders: fără erori blocante (doar avertismentele de mai sus).
```

Scripturile folosite: `docs/perf-hero-lcp/perfverify.cjs` (greutate, CDP pe fiecare glifă, zoom) și `lcpimg.cjs`.

