# Prelansare: titulatură verificată, date legale, imagini sociale, outline

Branch `chore/prelansare`, din `develop` (`fffcf6c`). Data: 15.12.2026.
Fără merge. `main` neatins. `isLive` rămâne `false`.

Sursa titulaturii: **Registrul Unic COPSI, versiunea 09.12.2026**. Am primit datele în
conversație; nu le-am putut verifica direct, pentru că `copsi.ro` nu e accesibil din sesiune.
- atestat de liberă practică **34335**;
- Psihologie clinică: practicant, în supervizare;
- Psihoterapie cognitiv-comportamentală: practicant, în supervizare;
- formă de exercitare: cabinet individual, **1BV18269**.

---

## 1. README: checklist SEO pentru practica exclusiv online

- **Scoase:** Google Business Profile ca task, NAP („Nume-Adresă-Telefon”), „adresă/program/telefon”.
- **Rămân:**
  - Search Console și Bing;
  - profilul din Registrul Unic COPSI, ca sursă verificabilă;
  - directoare care listează explicit ședințele online, cu aceeași titulatură;
  - Brașovul ca loc **de unde** lucrează Roxana: „din Brașov, online”, niciodată „în Brașov”, „la cabinet”, adresă sau hartă.
- **Nota cerută:** „GBP doar dacă se primesc clienți fizic la sediul înregistrat; decizie a Roxanei.”
  Am adăugat motivul: regulile Google nu acceptă afaceri care funcționează exclusiv online.
- **„Realism”, rescris:** fără GBP, căutarea „psiholog Brașov” e dominată de local pack. Site-ul
  concurează pe „psihoterapie online”, pe întrebări și pe articole.
- **Prima frază din README** prezintă titulatura verificată și atestatul.

## 2. Titulatura

### Config (`src/site.config.ts`)

| Câmp | Valoare | Unde apare | Provizoriu |
| --- | --- | --- | --- |
| `identity.credentialLine` (lung) | „Psiholog clinician practicant în supervizare · Psihoterapeut cognitiv-comportamental practicant în supervizare” | coperta homepage-ului | da (`PROVISIONAL`) |
| `identity.credentialShort` (nou, scurt) | „Psiholog clinician și psihoterapeut CBT, în supervizare” | JSON-LD `Person.jobTitle` și `hasOccupation.name`, `llms.txt`, `/despre`, imaginea OG | da (`PROVISIONAL`) |
| `identity.jobTitle` | **șters** | înlocuit de `credentialShort`; altfel era a treia copie | — |
| `identity.subtitle` (D1) | „Psihoterapie CBT online” | header și footer, sub nume | nu |
| `identity.defaultTitle` (D1) | „Roxana Elena Bădilă · Psihoterapie CBT online” | `<title>` / `og:title` pe homepage | nu |
| `identity.cardName` (nou) | „Roxana Bădilă” | doar imaginea OG | nu |
| `professional.attestationNumber` (D2) | `34335` | `/despre`, `/confidentialitate` | nu (verificat) |
| `professional.registryUrl` (nou) | `https://www.copsi.ro/registre` | link-ul de verificare | — |

`PROVISIONAL` emite pe fiecare pagină HTML **și acum și în `llms.txt`** câte un
`<!-- [[PROVIZORIU: config …]] -->`. Build-ul de producție pică până alege Roxana formularea.

### `/despre` (D1)

- **Title:** „Despre mine — psiholog clinician și psihoterapeut CBT, în supervizare · Roxana Elena Bădilă”.
  Are 93 de caractere, iar Google taie de obicei în jur de 60. E lung, dar conținutul e cel decis.
- **Meta description:** „Roxana Elena Bădilă — psiholog clinician și psihoterapeut CBT, în supervizare, master la Universitatea Babeș-Bolyai. …”.
- **Paragraful 1:** „Sunt psiholog clinician și psihoterapeut CBT, în supervizare, cu master absolvit…”. Marcat `<Provizoriu>`.
- **Cardurile de formare.** Interpretare: „cardul” = cardurile de calificare. Cele două carduri de
  calificare preiau formularea registrului, „practicant, în supervizare”, cu titlurile „Psiholog
  clinician” și „Psihoterapeut CBT”. Varianta scurtă întreagă ar fi fost prea lungă pentru un card.
  Am păstrat trei carduri, ca să nu schimb layout-ul. Marcate `<Provizoriu>`.
- **Nou, sub „Membră a COPSI”:** „Atestat de liberă practică nr. 34335 · verificabil în
  [Registrul Unic COPSI](https://www.copsi.ro/registre)”, cu `rel="noopener"`, fără `nofollow`.

### `llms.txt`

- **Titlu:** „# Roxana Elena Bădilă — Psiholog clinician și psihoterapeut CBT, în supervizare” (fără „, Brașov”).
- **„Profesie:”** folosește `credentialShort`.
- **„Bază geografică”:** „din Brașov, online (România)”.
- **„Nu există cabinet fizic.” → „fără întâlniri fizice.”** Garda nouă (§4) interzice orice „cabinet”;
  am reformulat fraza în loc să adaug o a doua excepție.

### Documentația internă

- `docs/homepage-editorial.md`: notă datată la D2 și la §15. CBT e confirmat de registru, dar doar
  împreună cu „în supervizare”; „fără CBT până confirmă Roxana” nu mai e valabil.
- `docs/patch-urgenta.md` §7.1: apartenența COPSI și `Person.memberOf` au acum sursă.
- Comentariile din `site.config.ts` sunt actualizate.

## 3. Date de identificare (D3)

### Config, blocul `legal`

| Câmp | Valoare |
| --- | --- |
| `entityName` | „Cabinet individual de psihologie Bădilă Roxana-Elena”. **Provizoriu**: denumirea exactă o confirmă Roxana. |
| `rupNumber` | `1BV18269` |
| `fiscalCode` | `[[CIF]]` |
| `registeredAddress` | `[[sediu]]`. Nu l-am completat din registru: poate fi domiciliul, decide Roxana. |

### Pagina nouă `/confidentialitate`

Nu exista nicio pagină legală. Am creat-o minimal:
- H1 „Confidențialitate și date de identificare”;
- H2 „Date de identificare”:
  - denumire, număr RUP, CIF, sediu;
  - titular cu atestat;
  - organism profesional, cu link spre registru;
  - fraza „Ședințele au loc exclusiv online. Sediul înregistrat este o mențiune legală, nu un loc în care se primesc clienți.”;
- H2 „Politica de confidențialitate”, marcat `<Provizoriu>`, cu o singură frază: textul complet
  va fi publicat înainte de deschiderea programărilor. **N-am inventat textul politicii.**

Pagina e în sitemap. Footer-ul are pe toate paginile link-ul „Confidențialitate și date de
identificare”: Legea 365/2002 cere acces direct și permanent. Textul link-ului nu conține
„cabinet”. Pe pagină, JSON-LD conține doar `WebSite`, `Person` și breadcrumb: fără `Cabinet`,
fără `1BV…`, fără `address`.

### Garda (`scripts/check-placeholders.mjs`)

- Cele trei tipare vechi („la cabinet”, „în cabinet”, „cabinetul”) sunt înlocuite de un singur
  `/cabinet/gi`, blocant mereu.
- **O singură excepție:** șirul exact `legal.entityName`, citit din config, doar în
  `dist/confidentialitate/index.html`.
- `[[CIF]]` și `[[sediu]]` sunt placeholdere obișnuite, deci blochează build-ul de producție.

**Teste negative**, rulate pe `dist/` modificat temporar:

| Test | Rezultat |
| --- | --- |
| aceeași denumire pusă pe `/despre` | pică: `dist/despre/index.html … găsit: Cabinet` |
| alt „cabinet” pe pagina legală („al cabinetului”) | pică: `dist/confidentialitate/index.html … găsit: cabinet` |
| `PRODUCTION_BUILD=1` | pică, între altele, pe `[[CIF]]` și `[[sediu]]` |
| „Nu există cabinet fizic.” în `llms.txt` (prins la primul build) | pică; reformulat |

### De discutat cu Roxana sau cu un jurist

- **Legea 365/2002, art. 5, pentru profesii reglementate,** cere și titlul profesional, statul
  care l-a acordat și trimiterea la regulile profesionale (Codul deontologic al profesiei de
  psiholog). Pagina are acum titularul, atestatul și organismul profesional. Trimiterea la codul
  deontologic lipsește.
- **CLAUDE.md, regula 1** spune „Nu adăuga niciodată adresă”. Sediul înregistrat de pe pagina
  legală e o excepție decisă de tine (D3). Recomand să fie scrisă și în CLAUDE.md, la regula 1,
  ca să n-o „corecteze” cineva mai târziu. Nu am modificat CLAUDE.md fără aprobare.

## 4. Imagini sociale

### Imaginea OG: `public/images/og-default.png`

![Imaginea OG](../public/images/og-default.png)

- **Generare:** `npm run og` → `scripts/build-og.mjs`. Randează cu Playwright un HTML care
  folosește `@font-face`-urile site-ului (`src/styles/fonts.css`, fișierele self-hosted) și
  culorile citite din `src/styles/tokens.css`:
  - fundal `--bg`;
  - numele cu `--text`;
  - linie `--accent`;
  - titulatura cu `--ink-soft`;
  - forme decorative cu `--sage-light` / `--sage`.
- **Conținut:** fără fotografie.
  - „Roxana Bădilă”: Fraunces 500, 104 px;
  - „Psiholog clinician și psihoterapeut CBT, în supervizare”: Inter 500, 36 px, pe două rânduri echilibrate.
- **Măsurători:** **1200×630, 55,0 KB** (limita e 200 KB).
- **Diacritice:** ă, ș, î desenate cu fonturile web. Scriptul se oprește dacă un caracter nu are
  glifă în subseturile servite (`coverage.json`) sau dacă Fraunces / Inter nu s-au încărcat.
- **Nu poate rula în build:** imaginea de build Cloudflare n-are browser. PNG-ul e versionat,
  alături de `og-default.json` (text + sha256).
- **`scripts/check-og.mjs`, în build,** oprește build-ul dacă:
  - imaginea nu e PNG 1200×630;
  - are peste 200 KB;
  - PNG-ul nu corespunde cu `og-default.json` (hash);
  - **textul nu mai corespunde cu config-ul.**

  Test negativ: am schimbat `credentialShort` → „OG: textul imaginii e vechi… Rulează `npm run og`”.
- **De reținut:** când Roxana alege formularea, rulezi `npm run og` și versionezi PNG-ul. Altfel build-ul pică.

### `Person.image`: fotografia

- **Endpoint:** `src/pages/images/roxana-badila.jpg.ts` generează la build, din
  `src/assets/photos/IMG_9806.JPG`, fișierul `/images/roxana-badila.jpg` (URL stabil, în
  `urls.personImage`).
- **Rezultat:** **800×1200 (2:3, fără crop), 50,5 KB** (limita e 120 KB), JPEG progresiv,
  **fără EXIF/XMP/GPS**. Orientarea e aplicată înainte de eliminarea metadatelor.
- **Verificat de `check-og`:** format, lățime, raport, greutate, lipsa metadatelor.
- **JSON-LD:** `Person.image` = `https://roxanabadila.ro/images/roxana-badila.jpg` pe producția
  Cloudflare. `og:image` rămâne cardul tipografic.

## 5. Outline

| Unde | Înainte | După | Aspect |
| --- | --- | --- | --- |
| Footer, 3 coloane (toate paginile) | `h5` (salt h3 → h5, h2 → h5, h1 → h5 pe 404) | `h2.foot-title` | identic |
| `/blog/`: titlurile articolelor | `h3` direct sub `h1` | `h2.card-title` | identic |
| `/servicii/`: titlurile serviciilor | `h3` direct sub `h1` | `h2.card-title` | identic |
| Paginile de serviciu: „Pașii colaborării” | `h4` sub `h2` | `h3.step-h` (clasă existentă) | identic |

- **„Nivelul ca prop”:** nu a fost necesar. Cardurile nu sunt o componentă comună cu homepage-ul
  (unde h3 e corect), ci markup direct în cele două pagini.
- **„Aspect identic”, verificat:** stilurile calculate și cutiile (x, y, lățime, înălțime) ale
  celor 34 de titluri, la 1280 și la 390 px, înainte și după: **0 diferențe**. Am comparat
  font-family, size, weight, line-height, letter-spacing, transform, color, margini,
  `font-variation-settings`, `text-wrap`.
- **`scripts/check-outline.mjs`**, nou în build. Pe fiecare pagină cere:
  - exact un `h1`;
  - primul titlu să fie `h1`;
  - niciun salt în jos peste un nivel.

  Test negativ (h2 → h4 pe `/confidentialitate`): pică, cu mesaj.
- **După JavaScript:** homepage-ul are 22 de titluri, 1 `h1`, 0 salturi. Cartonașele mută h3-ul în buton.

Captură footer: `docs/prelansare/footer-1280.webp`.

Notă: la 1280 px, coloana „Contact” din footer trece pe al doilea rând. E așa și înainte:
pozițiile sunt identice cu referința. Nu am schimbat-o.

## 6. Verificări

### Build-uri

| Mod | Exit | `check-site-url` | `check-outline` | `check-og` |
| --- | --- | --- | --- | --- |
| GitHub Pages (implicit) | **0** | 229 URL-uri, toate sub `https://laur2198.github.io/roxana-elena-badila/` | 15 pagini, 163 titluri | OK |
| Preview Cloudflare (`develop`) | **0** | 229 URL-uri, toate sub `https://4f2a9c1e.roxana-elena-badila.pages.dev/` | 15 pagini, 163 titluri | OK |
| Producție Cloudflare (`main` + `SITE_URL`) | 1 (intenționat) | 219 URL-uri, toate sub `https://roxanabadila.ro/` | 14 pagini, 148 titluri | OK |

**Producția pică doar în garda de placeholdere.** Sunt 63 de probleme, față de 53 înainte:
- 55 de marcaje `PROVIZORIU`;
- 5 `[[LINK cartonaș]]`;
- `[[URL CALENDAR]]`;
- `[[CIF]]`;
- `[[sediu]]`.

Diferența de 10 vine din placeholderele legale și din marcajele provizorii noi:
`/despre`, `/confidentialitate`, `llms.txt` și pagina nouă, care primește și marcajele globale.

Fontul: toate caracterele au glifă.

### CSP

Am servit build-ul de producție cu `wrangler pages dev` și l-am verificat cu Playwright: 14
pagini + 404, desktop 1280 și mobil 390, adică 28 de combinații.
- **0 încălcări CSP**, 0 erori în consolă, 0 cereri eșuate.
- Toate imaginile și fonturile s-au încărcat.
- Cartonașele (click, Enter, Escape, `aria-live`), meniul mobil și reveal-ul funcționează.
- CSP-ul are tot 4 hash-uri, fiindcă niciun script inline nu s-a schimbat.
- `/images/roxana-badila.jpg` → 200 `image/jpeg`; `/images/og-default.png` → 200 `image/png`.

### Capturi

- `docs/prelansare/confidentialitate-1280.webp`, `confidentialitate-390.webp`: pagina legală;
  `[[CIF]]` și `[[sediu]]` sunt vizibile pe preview, intenționat.
- `docs/prelansare/despre-atestat-1280.webp`: nota cu atestatul și link-ul.
- `docs/prelansare/footer-1280.webp`: footer-ul cu link-ul spre pagina legală.
- Imaginea OG: `public/images/og-default.png` (mai sus).

## 7. Observații în afara task-ului (neschimbate)

- **`llms.txt`, „Note”:** „Nu se oferă diagnostice sau tratamente online.” contrazice serviciile
  (psihoterapia e tratament; există „Evaluare psihologică clinică”). Probabil voia să spună „nu
  se pun diagnostice prin site / pe baza articolelor”. De reformulat.
- **Titlul paginii `/despre`** are 93 de caractere (vezi §2). Dacă vrei să încapă în SERP, titlul
  poate fi „Despre mine”, iar titulatura rămâne în description.
- **Caseta „[ fotografie — de înlocuit ]” de pe `/despre`** rămâne, deși fotografia există acum
  în assets (regula 7 e respectată; garda o blochează la `isLive`).

## 8. Comenzi noi

| Comandă | Ce face |
| --- | --- |
| `npm run og` | regenerează `public/images/og-default.png` + `.json` (necesită Playwright + Chromium) |
| `npm run build` | … `build-headers` → `check-site-url` → **`check-outline`** → **`check-og`** → `check-font-coverage` → `check-placeholders` |
