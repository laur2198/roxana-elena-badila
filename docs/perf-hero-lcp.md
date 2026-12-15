# Diagnostic LCP — coperta homepage-ului (mobil)

**Branch:** `perf/hero-lcp`, creat din `develop` (`9c635c4`, merge-ul homepage-ului editorial).
**Stare:** doar diagnostic. **Nu e aplicată nicio optimizare în repo.** Experimentele din §3 au rulat pe copii ale `dist/` din scratchpad. Aștept confirmarea pentru §4.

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
