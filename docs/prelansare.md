# Prelansare: titulatură verificată, date legale, imagini sociale, outline

Branch `chore/prelansare`, din `develop` (`fffcf6c`). Data: 15.12.2026. Două runde: prima
(`5284c2d`, `db6dc22`) și a doua, după feedback (§2 și §3 completate, §5 nou). Merge no-ff în
`develop`, aprobat (`0a6c108`). Runda 3, 16.12.2026, pe `docs/link-uri-legale`: link-urile
legale (§3). `main` neatins. `isLive` rămâne `false`.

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

- **Title (runda 2):** „Despre Roxana Bădilă · Psihoterapie CBT online”, 46 de caractere. E compus
  din `cardName` + `subtitle`, prin prop-ul nou `fullTitle` (Base/SEO), care nu mai adaugă sufixul
  „· Roxana Elena Bădilă”. Același text e în `og:title` și `twitter:title`. Varianta din prima rundă
  avea 93 de caractere.
- **Meta description:** „Roxana Elena Bădilă — psiholog clinician și psihoterapeut CBT, în supervizare,
  master la Universitatea Babeș-Bolyai. Despre formare, abordare și valori.”, **152 de caractere**
  (limita cerută e 155).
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
- **„Nu există cabinet fizic.” → „fără întâlniri fizice.”** Garda nouă (§3) interzice orice „cabinet”;
  am reformulat fraza în loc să adaug o a doua excepție.
- **Runda 2, „Note”:** „Nu se oferă diagnostice sau tratamente online.” → „Nu se oferă intervenție în
  situații de criză. În caz de urgență: 112.”
- **Runda 2, „Arii de lucru”:** aveau „momente dificile de viață” și „reglare emoțională”, care nu
  apar nicăieri în pagini. Acum sunt exact lista din pagina „Psihoterapie individuală adulți”:
  anxietate, atacuri de panică, depresie, stres, burnout, stimă de sine, dificultăți în relații.
- **Restul afirmațiilor, verificate față de pagini, sunt consecvente:**
  - „Public: adulți”;
  - ședințe exclusiv online, video (toate cele 4 pagini de serviciu spun „online”, iar evaluarea
    „online”, cu rezerva instrumentelor);
  - durata de 50 de minute (FAQ);
  - lista de servicii (din `SERVICES`);
  - contactul: „Programările nu sunt încă deschise”, ca pe `/contact`.

  Singura omisiune, care nu e o contradicție: paginile menționează și **diaspora** (coperta,
  interviul), iar `llms.txt` nu.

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
| `registeredAddress` | gol (etapa 3, D38): pe pagină apare „De completat”, cu `blocker:confidentialitate-sediu`. Nu l-am completat din registru: poate fi domiciliul, decide Roxana. |

### Pagina nouă `/confidentialitate`

Nu exista nicio pagină legală. Secțiunea **„Date de identificare”**, după runda 2:

| Rând | Valoare | Sursă |
| --- | --- | --- |
| Denumire | „Cabinet individual de psihologie Bădilă Roxana-Elena” (provizoriu) | `legal.entityName` |
| Număr în Registrul Unic al Psihologilor cu Drept de Liberă Practică | 1BV18269 | `legal.rupNumber` |
| Cod de identificare fiscală | `[[CIF]]` | `legal.fiscalCode` |
| Sediu înregistrat | gol → „De completat” + `blocker:confidentialitate-sediu` | `legal.registeredAddress` |
| Titular | Roxana Elena Bădilă | `identity.name` |
| Titlu profesional | „Psiholog clinician practicant în supervizare · Psihoterapeut cognitiv-comportamental practicant în supervizare” | `identity.credentialLine` (provizoriu) |
| Statul în care a fost acordat | România | — |
| Atestat de liberă practică | nr. 34335 · link [Registrul Unic COPSI](https://www.copsi.ro/registre) | `professional` |
| Organism profesional | Colegiul Psihologilor din România (COPSI), link spre `https://www.copsi.ro/` | `professional.copsiUrl` |
| Reguli profesionale aplicabile | Legea nr. 213/2004 și Codul deontologic, ambele cu link spre forma consolidată de pe Portalul Legislativ (vezi „Link-urile legale”) | `professional.lawUrl`, `professional.deontologyCodeUrl` |

Sub tabel: „Ședințele au loc exclusiv online. Sediul înregistrat este o mențiune legală, nu un loc
în care se primesc clienți.”

**Secțiunea „Politica de confidențialitate” (runda 2):** am scos fraza mea. Secțiunea conține acum
doar eticheta **„De completat”** (etapa 3, D38, ca în v3), cu `blocker:confidentialitate-politica`, care oprește build-ul
de producție. Nu am redactat nimic din politică. Inventarul de la care
pornește politica: §5.

**Acces:** pagina e în sitemap. Footer-ul are pe toate paginile link-ul „Confidențialitate și date
de identificare”, pentru că Legea 365/2002 cere acces direct și permanent. Textul link-ului nu
conține „cabinet”. Pe pagină, JSON-LD conține doar `WebSite`, `Person` și breadcrumb: fără
`Cabinet`, fără `1BV…`, fără `address`.

### Link-urile legale (runda 3, branch `docs/link-uri-legale`)

**Textul de pe `/confidentialitate`, rândul „Reguli profesionale aplicabile”:**

> [Legea nr. 213/2004](https://legislatie.just.ro/Public/DetaliiDocument/155198) privind exercitarea
> profesiei de psiholog cu drept de liberă practică, înființarea, organizarea și funcționarea
> Colegiului Psihologilor din România, cu modificările și completările ulterioare
>
> [Codul deontologic al profesiei de psiholog cu drept de liberă practică](https://legislatie.just.ro/Public/DetaliiDocument/267043),
> aprobat prin Hotărârea CN nr. 1/2018 (MO nr. 143 din 22 februarie 2019), modificat prin
> Hotărârea CN nr. 4/2023 (MO nr. 405 din 11 mai 2023).

**Link-urile, verificate manual de tine în browser, pe 16.12.2026.** „(A)” = formă consolidată pe portal.

| Act | URL folosit | Titlul pe portal | Nu se folosește |
| --- | --- | --- | --- |
| Legea nr. 213/2004 | [`DetaliiDocument/155198`](https://legislatie.just.ro/Public/DetaliiDocument/155198) | „LEGE (A) 213 27/05/2004”, forma consolidată | `52375`: forma de bază |
| Codul deontologic | [`DetaliiDocument/267043`](https://legislatie.just.ro/Public/DetaliiDocument/267043) | „COD DEONT (A) 24/11/2018”, forma consolidată, cu modificările din Hotărârea CN nr. 4 din 8 aprilie 2023 (MO nr. 405 din 11 mai 2023) | `211126`: forma de bază din 2018; PDF-ul de pe copsi.ro, „valabil până la 31-08-2022” |

**Cum am verificat eu, înainte de confirmarea ta.** Portalul nu e accesibil din sesiune, așa că
m-am uitat doar la titlurile indexate. Pentru Legea 213/2004 am ales inițial `52375`, care e
forma de bază. Pentru cod am recomandat `211126`, tot forma de bază. Ambele erau greșite pentru
ce ai cerut, adică pagina care arată forma în vigoare. Corecția ta le înlocuiește.

**În config:** `professional.lawUrl` și `professional.deontologyCodeUrl`, cu comentariul
„(A) = formă consolidată pe portal; verificat manual 16.12.2026” și cu ID-urile excluse notate
alături, ca să nu fie readuse. `[[link-cod-deontologic]]` a fost scos.

**De reținut:** o formă consolidată primește un ID nou la următoarea modificare a actului. După
orice modificare a Legii 213/2004 sau a codului, ID-urile trebuie verificate din nou.

### CLAUDE.md, regula 1 (runda 2)

Am adăugat, verbatim: „Singura excepție: denumirea legală a cabinetului și sediul înregistrat apar
DOAR în secțiunea «Date de identificare» din `/confidentialitate`, din obligație legală. Nicăieri
altundeva, nici în JSON-LD.”

### Garda (`scripts/check-placeholders.mjs`)

- Cele trei tipare vechi („la cabinet”, „în cabinet”, „cabinetul”) sunt înlocuite de un singur
  `/cabinet/gi`, blocant mereu.
- **O singură excepție:** șirul exact `legal.entityName`, citit din config, doar în
  `dist/confidentialitate/index.html`.
- `[[CIF]]` e un placeholder obișnuit; sediul gol apare ca „De completat” cu `blocker:confidentialitate-sediu` (D38). Ambele blochează build-ul de producție.
- **Runda 2, sediul:** când `legal.registeredAddress` e completat, garda adaugă singură o
  regulă pentru șirul exact al adresei, permisă doar pe `/confidentialitate/`. Așa aplică excepția
  din CLAUDE.md și pentru adresă, nu doar pentru denumire.

**Teste negative**, rulate pe `dist/` modificat temporar:

| Test | Rezultat |
| --- | --- |
| aceeași denumire pusă pe `/despre` | pică: `dist/despre/index.html … găsit: Cabinet` |
| alt „cabinet” pe pagina legală („al cabinetului”) | pică: `dist/confidentialitate/index.html … găsit: cabinet` |
| `PRODUCTION_BUILD=1` | pică, între altele, pe `[[CIF]]`, pe „De completat” și pe `blocker:confidentialitate-sediu` / `-politica` |
| „Nu există cabinet fizic.” în `llms.txt` (prins la primul build) | pică; reformulat |
| (runda 2) sediu completat temporar cu „Str. Exemplu nr. 1, Brașov”, pus și pe `/despre` | pică doar pe `/despre` (motiv: „sediul înregistrat apare doar în «Date de identificare»”); pe `/confidentialitate` trece |

### Rezolvat în runda 2

- **Legea 365/2002, art. 5, pentru profesii reglementate:** titlul profesional, statul, organismul
  profesional și regulile aplicabile sunt pe pagină. Link-urile spre lege și spre codul
  deontologic duc la formele consolidate (runda 3, mai sus).
- **CLAUDE.md, regula 1:** excepția e scrisă explicit.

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
- **JSON-LD:** `Person.image` = `https://psihologroxanabadila.ro/images/roxana-badila.jpg` pe producția
  Cloudflare. `og:image` rămâne cardul tipografic.

## 5. Inventarul datelor colectate

Starea de pe `develop`, adică ce se va lansa. Am măsurat-o, nu am dedus-o din cod: build-ul de
producție, servit cu `wrangler pages dev`, Playwright pe toate cele 13 pagini. Am derulat fiecare
pagină până jos și am deschis toate cartonașele. Rezultatele se potrivesc cu CSP-ul
(`default-src 'none'`, totul din `'self'`).

| Categorie | Azi | Detalii |
| --- | --- | --- |
| **Formulare** | **niciunul** | 0 `<form>`, 0 `input`/`textarea`/`select` pe toate paginile. Formularul Web3Forms a fost scos (README); `/contact` spune că programările se deschid în curând. |
| **Analytics / măsurare** | **nimic** | Fără Google Analytics, Tag Manager, Plausible, Clarity, Meta Pixel; fără `sendBeacon` sau `fetch`. CSP: `connect-src 'none'`. |
| **Cookies** | **niciunul** | 0 cookie-uri în browser, niciun `Set-Cookie` în răspunsuri, `document.cookie` gol. |
| **localStorage / sessionStorage** | **nimic** | Scripturile site-ului (clasa `js`, meniul, reveal-ul, cartonașele) nu salvează stare. |
| **Servicii terțe încărcate** | **niciunul** | Toate cele 155 de cereri merg la propriul domeniu: 26 documente, 28 foi de stil, 95 de fonturi, 6 imagini. Fonturile sunt self-hosted (fără Google Fonts), fără iframe, fără video, fără hărți. |
| **Linkuri externe (nu se încarcă, doar se pot deschide)** | `www.copsi.ro` | Registrul Unic, organismul profesional și, după confirmare, codul deontologic. LinkedIn apare doar ca `sameAs` în JSON-LD, nu ca link vizibil. |
| **Date structurate despre persoană** | publicate | `Person`: nume, titulatură, fotografie, universitate, apartenență COPSI, profil LinkedIn. |

**Prelucrări care nu țin de codul site-ului, dar intră în politică:**

1. **Găzduirea.** Furnizorul procesează adresa IP, user-agent-ul și URL-ul cerut în jurnalele
   serverului, ca orice server web:
   - azi **GitHub Pages** (GitHub, Inc., Microsoft);
   - după mutare **Cloudflare Pages** (Cloudflare, Inc.).

   Durata și scopul sunt cele din termenii fiecăruia.
2. **Cloudflare, pe domeniul propriu.** Opțiuni ale zonei care pot seta cookie-uri sau colecta date
   chiar dacă site-ul nu o face:
   - **Web Analytics** (dezactivat, cât timp nu e pornit în dashboard);
   - **Bot Fight Mode / Bot Management** (cookie `__cf_bm`);
   - **Challenge / Turnstile** (`cf_clearance`).

   După primul deploy pe `psihologroxanabadila.ro`, de verificat cu `curl -sI https://psihologroxanabadila.ro/ | grep -i set-cookie`.
3. **Viitor, încă inexistent:**
   - e-mailul de contact;
   - e-mailul de confirmare a programării, trimis de worker, cu coordonatele de plată din
     variabile de mediu (CLAUDE.md, regula 3);
   - pagina de programare Google (link extern; Google procesează datele celui care rezervă);
   - eventual un formular de contact.

   Fiecare va avea nevoie de o secțiune în politică. Mesajele pot conține date de sănătate
   (GDPR art. 9, CLAUDE.md regula 6).

**Atenție: site-ul live de azi (`main`, GitHub Pages) e diferit.** Încarcă încă **Google Fonts**
(auditul de deploy: o referință în HTML-ul servit), deci transmite adresa IP a vizitatorului către
Google. Până la lansarea `develop`, o politică scrisă pentru `develop` nu descrie corect `main`.

## 6. Outline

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

## 7. Verificări

### Build-uri

| Mod | Exit | `check-site-url` | `check-outline` | `check-og` |
| --- | --- | --- | --- | --- |
| GitHub Pages (implicit) | **0** | 229 URL-uri, toate sub `https://laur2198.github.io/roxana-elena-badila/` | 15 pagini, 163 titluri | OK |
| Preview Cloudflare (`develop`) | **0** | 229 URL-uri, toate sub `https://4f2a9c1e.roxana-elena-badila.pages.dev/` | 15 pagini, 163 titluri | OK |
| Producție Cloudflare (`main` + `SITE_URL`) | 1 (intenționat) | 219 URL-uri, toate sub `https://psihologroxanabadila.ro/` | 14 pagini, 148 titluri | OK |

**Producția pică doar în garda de placeholdere.** După runda 3 sunt **64** de probleme
(runda 2: 65; prima rundă: 63; înainte de prelansare: 53):
- 55 de marcaje `PROVIZORIU`;
- 5 `[[LINK cartonaș]]`;
- `[[URL CALENDAR]]`;
- `[[CIF]]`;
- sediul (`blocker:confidentialitate-sediu`, „De completat”);
- politica de confidențialitate (`blocker:confidentialitate-politica`, „De completat”).

`[[link-cod-deontologic]]` a dispărut în runda 3. Față de 53, diferența vine din placeholderele
legale și din marcajele provizorii noi: `/despre`, `/confidentialitate`, `llms.txt` și pagina
nouă, care primește și marcajele globale.

Rezultatele din tabel sunt aceleași în runda 3 (build-uri refăcute pe `docs/link-uri-legale`).

Fontul: toate caracterele au glifă.

### CSP

Am servit build-ul de producție cu `wrangler pages dev` și l-am verificat cu Playwright: 14
pagini + 404, desktop 1280 și mobil 390, adică 28 de combinații. Verificarea a rulat în ambele runde,
cu același rezultat.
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

## 8. Observații în afara task-ului

- ~~`llms.txt`, „Note”~~ și ~~titlul `/despre`~~: rezolvate în runda 2 (§2).
- **Caseta „[ fotografie — de înlocuit ]” de pe `/despre`** rămâne, deși fotografia există acum
  în assets (regula 7 e respectată; garda o blochează la `isLive`).

## 9. Comenzi noi

| Comandă | Ce face |
| --- | --- |
| `npm run og` | regenerează `public/images/og-default.png` + `.json` (necesită Playwright + Chromium) |
| `npm run build` | … `build-headers` → `check-site-url` → **`check-outline`** → **`check-og`** → `check-font-coverage` → `check-placeholders` |

## 10. Checklist de lansare

Pașii care nu se rezolvă din cod sau care trebuie refăcuți înainte de `isLive = true`. Detaliile
sunt în secțiunile indicate.

- [ ] **Link-urile legale:** reverifică pe legislatie.just.ro că 155198 și 267043 sunt încă
      formele consolidate curente (titlul conține „(A)” și nu există o formă mai nouă în „istoric
      consolidări”). Repetă anual. (§3, „Link-urile legale”)
- [ ] **Placeholderele:** 64 la ultimul build de producție. Build-ul de producție pică până la
      zero. (§7)
- [ ] **Titulatura:** după ce Roxana alege formularea, scoate câmpurile din `PROVISIONAL`, rulează
      `npm run og` și versionează PNG-ul. (§2, §4)
- [ ] **Politica de confidențialitate:** textul înlocuiește `[[politica-confidentialitate]]`.
      Pornește de la inventar. (§5)
- [ ] **După primul deploy pe `psihologroxanabadila.ro`:** `curl -sI https://psihologroxanabadila.ro/ | grep -i set-cookie`
      nu întoarce nimic, dacă inventarul din §5 rămâne valabil.


## 11. Ședințe față în față și poziționarea pentru diaspora (16.12.2026)

Branch `chore/sedinte-fata-in-fata`, din `develop` (`6ee51ea`).

**Context nou:** Roxana face și ședințe față în față în Brașov, ocazional, într-un spațiu închiriat
(nu cabinet propriu, adresă variabilă). Online rămâne serviciul principal, iar publicul principal
e diaspora.

**`main` → `develop`: nu a fost necesar.** `main` e la `f18ce1b` (merge-ul PR #1). Față de punctul
de divergență `162e42c`, diferența netă e zero: `da8a16b` adaugă fișierele, `f4aced3` le scoate.
Merge-ul de probă `develop` + `main` nu are conflicte. Ruleset-ul `protectie-main` cere PR,
interzice ștergerea și force-push-ul, dar nu cere istoric liniar sau branch la zi.

### CLAUDE.md, regula 1

- **Regula e rescrisă cu textul tău, verbatim**, sub titlul „Online pe primul loc; fără cabinet
  propriu public”.
- **Păstrate:** paragraful tehnic despre JSON-LD (fără `address`, `geo`, `LocalBusiness`,
  `Psychologist`…) și excepția legală, în detaliu.
- **Scos:** vechiul paragraf despre Brașov („niciodată «psihoterapie în Brașov»”), înlocuit de
  „PERMIS: «online sau față în față, în Brașov, la cerere»”.
- **Adăugat:** o frază despre regulile noi ale gărzii.
- **Actualizat și primul rând din CLAUDE.md** („practică exclusiv online” → „online pe primul
  loc”), care contrazicea regula nouă.

### Garda

**Scoasă:** regula care bloca „față în față”, pentru că acum e adevărat.

**Păstrate:**
- „cabinet” (cu excepția exactă `legal.entityName` pe `/confidentialitate`);
- sediul înregistrat (doar pe `/confidentialitate`, odată completat);
- regulile JSON-LD.

**Noi**, blocante mereu:

| Tipar | Prinde |
| --- | --- |
| `(doar\|numai\|exclusiv\|integral\|strict) (prin )?online` | „exclusiv online”, „doar online”, „integral online” |
| `exclusiv … online` (până la 40 de caractere, în aceeași frază) | „exclusiv ședințe online” |
| `100% online` | |
| `fără (întâlniri\|ședințe) (fizice\|față în față)` | „fără întâlniri fizice” |
| `nu (există\|ofer\|am\|se fac\|au loc…) (ședințe\|întâlniri) (fizice\|față în față)` | „Nu ofer ședințe față în față” |

**Teste negative** (frază pusă temporar pe `/despre` în `dist/`): toate cele 7 pică (exit 1), cu
motivul afișat.
- „Ședințele au loc exclusiv online.”
- „Lucrez doar online.”
- „Lucrul se desfășoară integral online.”
- „Terapie 100% online.”
- „Exclusiv ședințe online, prin video.”
- „Lucrez fără întâlniri fizice.”
- „Nu ofer ședințe față în față.”

**Test pozitiv:** „online sau față în față, în Brașov, la cerere” trece.

Nu sunt prinse, corect: „Lucrez online cu oameni din România” și „robots.txt exclusiv din rădăcina
originului” (comentariu de cod).

### Texte: inventarul și modificările

**Afirmații de exclusivitate** (grep: `online`, `exclusiv`, `doar online`, `fizic`, `întâlniri`):

| Unde | Înainte | După |
| --- | --- | --- |
| `llms.txt`, „Modalități” | „exclusiv ședințe online (video), fără întâlniri fizice.” | „ședințe online; față în față în Brașov, ocazional, la cerere.” |
| `/confidentialitate` | „Ședințele au loc exclusiv online.” | „Ședințele au loc online; față în față în Brașov, ocazional, la cerere, într-un spațiu închiriat.” |
| pagina „Ședințe online”, notă | „Lucrul se desfășoară integral online, indiferent de orașul în care te afli.” | „…online, indiferent de orașul sau țara în care te afli.” + fraza nouă (mai jos) |
| `/despre`, abordarea | „Lucrez doar cu adulți, individual, în ședințe online.” | „Lucrez doar cu adulți, individual: online sau, în Brașov, față în față, la cerere.” |
| `schema.ts`, `site.config.ts` (comentarii) | „PRACTICĂ EXCLUSIV ONLINE”, „Practica e exclusiv online” | online pe primul loc, față în față ocazional |
| README | „ședințe exclusiv online, din Brașov”; „Practica e **exclusiv online**” | online pe primul loc; diaspora; față în față la cerere |

**Fraza pentru ședințele față în față**, fără secțiune nouă: „Dacă ești în Brașov și preferi să ne
vedem față în față, se poate, la cerere — scrie-mi și stabilim.”
- pe pagina „Ședințe online”, sub nota despre online; „scrie-mi” e link spre `/contact`;
- în FAQ-ul general, ca întrebare nouă, „Ne putem vedea și față în față?”: apare pe `/contact`.
  Am pus-o la final, ca primele 4 întrebări de pe homepage să rămână neschimbate.

**Programarea:**
- calendarul (`booking.calendarUrl`) e doar pentru ședințele online;
- pentru față în față, ținta e e-mailul / `/contact`, niciodată calendarul;
- comentariul din config spune asta explicit.

**Coperta și header-ul:** neschimbate (online, diaspora). Fără „Brașov” în niciun H1.

**JSON-LD:** `Service.areaServed` = `City` Brașov (`containedInPlace` România) + text
`"Worldwide"`. Proprietatea e valabilă pe `Service` fără `address`; un `City` nu indică un sediu.
- Înainte era doar `Country` România, ceea ce contrazicea și publicul din diaspora.
- Pe `Person` nu am adăugat nimic: `areaServed` nu e proprietate a lui `Person`.
- Nu am adăugat un al doilea `ServiceChannel` pentru față în față: ar cere `serviceLocation` cu adresă.
- Orașul și țara vin din config (`identity.city`, `identity.country`).

### Poziționarea: inventarul „din Brașov” (înainte → după)

`identity.reach` e un câmp nou în config: „Online, de oriunde ai fi — inclusiv din afara țării.
Față în față în Brașov, la cerere.” Îl folosesc footer-ul și intro-ul fiecărei pagini de serviciu
(`p.page-head-reach`, sub lead).

| # | Unde | Înainte | După |
| --- | --- | --- | --- |
| 1 | footer (toate paginile) | „Psihoterapie online pentru adulți din Brașov și din toată țara.” | `identity.reach` |
| 2 | `identity.defaultDescription` (meta homepage, `llms.txt`) | „…pentru adulți din Brașov și din toată țara, în terapie cognitiv-comportamentală (CBT).” | „…pentru adulți, de oriunde, în terapie cognitiv-comportamentală (CBT). Față în față în Brașov, la cerere.” |
| 3 | H1 Psihoterapie individuală | „…online pentru adulți din Brașov” | „Psihoterapie individuală online pentru adulți” |
| 4 | meta, Psihoterapie individuală | „…pentru adulți din Brașov, în terapie…” | „…pentru adulți, de oriunde, în terapie… Față în față în Brașov, la cerere.” |
| 5 | lead, Psihoterapie individuală | „…pentru adulți din Brașov — online, în ritmul tău.” | „…pentru adulți — online, în ritmul tău.” |
| 6 | H1 Evaluare | „…online pentru adulți din Brașov” | „Evaluare psihologică clinică online pentru adulți” |
| 7 | meta, Evaluare | „…pentru adulți din Brașov, în context terapeutic…” | „…pentru adulți, de oriunde, în context terapeutic…” |
| 8 | H1 Consiliere | „…online pentru adulți din Brașov” | „Consiliere psihologică online pentru adulți” |
| 9 | meta, Consiliere | „…pentru adulți din Brașov — sprijin punctual…” | „…pentru adulți, de oriunde — sprijin punctual…” |
| 10 | Ședințe online, intro | „…locuiești departe de Brașov…” | „…locuiești în alt oraș sau în altă țară…” |
| 11 | `/servicii`, meta | „…pentru adulți din Brașov: psihoterapie…” | „…pentru adulți, de oriunde: psihoterapie… Față în față în Brașov, la cerere.” |
| 12 | `/servicii`, lead | „…pentru adulți din Brașov și din toată țara.” | „…pentru adulți, de oriunde ai fi — inclusiv din afara țării; față în față în Brașov, la cerere.” |
| 13 | `/despre`, paragraful 1 | „Lucrez online cu adulți din Brașov și din toată țara.” | „Lucrez online cu adulți de oriunde, inclusiv din afara țării; în Brașov, și față în față, la cerere.” |
| 14 | `llms.txt`, „Bază geografică” | „din Brașov, online (România)” | „Public geografic: online, de oriunde (inclusiv diaspora); față în față în Brașov, ocazional, la cerere” |
| 15 | README, checklist SEO | „formulări de tipul «din Brașov, online»…” | „Brașovul doar pentru ședințele față în față…; «Brașov» poate rămâne în `<title>`” |

**Rămase, intenționat:**
- `<title>`-urile serviciilor („…online adulți Brașov (CBT)”, „…online — Brașov”) și al paginii
  `/servicii` („…online — Brașov”), pentru SEO;
- footer-ul, coloana Contact: „Brașov, România” (orașul, nu o adresă).

**Verificat în `dist/`:** 0 apariții ale lui „din Brașov” în HTML și în `llms.txt`.

### `/contact`

Am adăugat un bloc „date de contact”, cu placeholdere vizibile intenționat:
- **E-mail:** `[[EMAIL]]`;
- **Programare online:** link `[[URL CALENDAR]]`, „Alege o oră pentru o ședință online”. E un link
  extern obișnuit (`rel="noopener"`, fără `target`, fără iframe), deci CSP-ul rămâne neschimbat;
- **Față în față, în Brașov:** „La cerere: scrie-mi pe e-mail și stabilim.”

Ambele placeholdere blochează build-ul de producție.

### Articolele: urgență și 112 (texte noi, marcate `PROVIZORIU` pentru validarea Roxanei)

- **„Atac de panică”:** secțiune nouă, „Când e urgență”, la finalul articolului, după „Când să ceri
  ajutor de specialitate”:
  - cele mai multe atacuri trec singure;
  - 112 pentru: simptome noi sau diferite de cele obișnuite, durere în piept, dificultăți de
    respirație care nu cedează, gânduri de a-ți face rău;
  - „Prima dată când apar simptome fizice intense, ele se verifică medical. Nu presupune că e un
    atac de panică până când un medic nu a exclus alte cauze.”

  Paragraful vechi despre consultul medical a fost absorbit în secțiune, ca să nu se repete.
- **„Diferența dintre psiholog, psihoterapeut și psihiatru”:** în „La cine apelez?”, un punct nou:
  „Într-o situație de urgență (gânduri de a-ți face rău, un pericol imediat pentru tine sau pentru
  altcineva): sună la 112, fără să aștepți o programare.”
- **„Ce este terapia CBT”:** articolul vorbește despre depresie, deci e relevant. Frază la final:
  „Psihoterapia nu e un serviciu de urgență. Dacă ai gânduri de a-ți face rău, nu aștepta o
  programare: sună la 112.”

Fiecare articol are acum un singur 112. Marcajul e un comentariu HTML în Markdown; Astro îl păstrează.

### Verificări

| Mod | Exit | `check-site-url` | `check-outline` | `check-og` |
| --- | --- | --- | --- | --- |
| GitHub Pages | **0** | 229 URL-uri OK | 15 pagini, 164 titluri | OK |
| Preview Cloudflare | **0** | 229 URL-uri OK | 15 pagini, 164 titluri | OK |
| Producție Cloudflare | 1 (intenționat) | 219 URL-uri OK | 14 pagini, 149 titluri | OK |

**Producția pică doar pe placeholdere: 69** (înainte 64):
- 58 de marcaje `PROVIZORIU` (+3 în articole);
- 5 `[[LINK cartonaș]]`;
- 2 `[[URL CALENDAR]]` (+1 pe `/contact`);
- `[[EMAIL]]` (nou, pe `/contact`);
- `[[CIF]]`;
- `[[sediu]]`;
- `[[politica-confidentialitate]]`.

Nicio altă regulă nu e încălcată.

**CSP:** `wrangler pages dev` + Playwright, 28 de combinații pagină × viewport: **0 încălcări,
0 probleme**. Outline-ul după JavaScript, pe homepage: 22 de titluri, 1 `h1`, 0 salturi.

### Header-ele preview-ului `develop.roxana-elena-badila.pages.dev` (`curl -sI`, înainte de acest merge)

| Resursă | Header | Valoare |
| --- | --- | --- |
| `/` | `content-security-policy` | `default-src 'none'; script-src 'self'` + 4 hash-uri `sha256`; `style-src 'self'; img-src 'self'; font-src 'self' data:; connect-src 'none'; form-action 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; upgrade-insecure-requests` |
| `/` | `strict-transport-security` | `max-age=31536000` |
| `/` | `x-robots-tag` | `noindex` (de două ori: regula globală + regula pentru `*.pages.dev`) |
| `/` | `x-frame-options` | `DENY` |
| `/` | `referrer-policy` | `strict-origin-when-cross-origin` |
| `/` | `permissions-policy` | `camera=(), microphone=(), geolocation=()` |
| `/` | `x-content-type-options` | `nosniff` |
| `/` | `set-cookie` | **absent** (pe `/`, `/despre/`, CSS, woff2, AVIF, imagini) |
| `/` | `cache-control` | `public, max-age=0, must-revalidate` |
| `/_astro/*.css`, `.woff2`, `.avif` | `cache-control` | `public, max-age=31536000, immutable` |
| `/images/*.png`, `.jpg` | `cache-control` | `public, max-age=0, must-revalidate` (nu sunt sub `/_astro/`, n-au hash în nume) |
| `/despre` | status | **308** → `location: /despre/` (vezi `fix/trailing-slash`) |

Pe preview, canonical-ul de pe `/despre/` era `https://c94f55ae.roxana-elena-badila.pages.dev/despre`:
fără bară și pe URL-ul de deployment, nu pe alias.

## 12. Bara finală (`fix/trailing-slash`, 16.12.2026)

**Problema:** Cloudflare Pages servește `/despre/` și răspunde **308** la `/despre` (am verificat pe
preview: `location: /despre/`). Site-ul genera link-uri interne și canonical fără bară, deci
fiecare click era un redirect, iar canonical-ul indica o adresă care redirecționează.

**Corecția:**
- **`astro.config.mjs`:** `trailingSlash: 'always'` și `build.format: 'directory'`, acum explicit
  (era deja implicit).
- **`withBase()`** (`src/lib/url.ts`) adaugă bara pe orice cale de pagină. Fișierele (ultimul
  segment cu extensie: `.svg`, `.xml`, `.png`…) rămân neschimbate. Query-ul și fragmentul se
  păstrează după bară: `/contact#intrebari` → `/contact/#intrebari`.
- **Toate link-urile interne trec prin `withBase()`**, inclusiv cele construite din config și din
  colecții (servicii, articole, breadcrumbs, footer, header). Grep-ul nu găsește niciun `href="/…"`
  hardcodat și niciun link intern în Markdown. `absoluteUrl()` se bazează pe `withBase()`, deci
  canonical, `og:url`, JSON-LD (`url`, `@id`, `item`), `llms.txt` și `robots.txt` urmează automat.
  Sitemap-ul (`@astrojs/sitemap`) respectă `trailingSlash`.
- **Pagina 404:** nu mai are canonical și `og:url` (prop nou `noCanonical`). Avea canonical spre
  `/404/`, o adresă care nu există; pagina rămâne `noindex`.
- **Header-ul:** logica de link activ compară căile fără bară în ambele părți, deci rămâne corectă.

**Verificare nouă în `check-site-url`:** oprește build-ul pentru orice URL fără bară finală:
- href intern relativ (`/…`);
- URL absolut al site-ului (canonical, `og:url`, JSON-LD, sitemap, `llms.txt`).

Excepții: fișierele cu extensie, `#…`, `mailto:`, `tel:`. Query-ul și fragmentul nu contează.

| Test | Rezultat |
| --- | --- |
| dist-ul vechi (`develop` înainte de fix) | **pică**: 186 de URL-uri fără bară |
| `<a href="/despre">` pe `/despre/` | **pică**: `href="/despre"` |
| canonical `…/despre` (fără bară) | **pică** |
| URL absolut al site-ului `…/servicii` într-un meta | **pică** |
| `#sus`, `mailto:`, `tel:`, `/favicon.svg`, `/sitemap-index.xml`, `/contact/#intrebari` | trece |

**Rezultat:**
- **Canonical:** `https://psihologroxanabadila.ro/despre/` (producție).
- **Sitemap:** toate cele 13 `<loc>` au bară.
- **Link-urile de pe homepage:** urmate în browser pe build-ul servit cu `wrangler pages dev`,
  toate cele 14: **0 redirect-uri**.
- **Build-uri:** GitHub Pages și preview ies cu 0; producția pică doar pe cele 69 de placeholdere.
  CSP: 0 încălcări pe 28 de combinații pagină × viewport.

## 13. Domeniul corect: `psihologroxanabadila.ro` (16.12.2026)

Domeniul de producție e **`psihologroxanabadila.ro`**. Celălalt domeniu, folosit greșit până acum
(fără „psiholog”), nu e al nostru. `SITE_URL` de producție în Cloudflare Pages era deja schimbat.

**Înlocuiri:** 29 de apariții, în 10 fișiere: README, `astro.config.mjs` (comentariu),
`docs/cloudflare-pages.md`, `docs/deploy-audit.md`, `docs/prelansare.md`, `public/_headers`
(comentariu), `scripts/check-site-url.mjs` (comentariu), `scripts/site-url.mjs` (exemplul din
mesajele de eroare), `src/lib/url.ts` (comentariu), `src/site.config.ts` (comentariu).
- CLAUDE.md, `llms.txt`, `robots.txt` și `build-headers.mjs` nu conțineau domeniul: adresa lor vine
  din `SITE_URL`.
- Imaginea OG nu conține domeniul, deci n-am regenerat-o (hash neschimbat, `check-og` OK).

**Grep final:** 0 apariții ale domeniului vechi care nu sunt precedate de „psiholog”.

**Afirmații corectate, nu doar înlocuite:**
- `docs/cloudflare-pages.md` spunea „Zona a fost adăugată în contul Cloudflare pe 15.12.2026”. Data
  era a domeniului greșit. Acum spune doar că zona trebuie să fie în cont, cu serverele de nume mutate.
- README „(zona există în cont)” → condiție, nu constatare.
- `docs/deploy-audit.md`: testul de atunci a fost pe domeniul greșit. Textul păstrează faptul, fără
  să repete domeniul, cu o notă de corecție.

**`check-site-url`, întărit:**
- **Lipsa:** testul negativ arăta că un canonical rămas pe domeniul greșit **nu** era prins (host-ul
  nu era considerat „al site-ului”).
- **Acum:** orice host care conține „roxana…badila” e verificat. Același test pică: „1 URL absolut în
  afara `https://psihologroxanabadila.ro/`”.

**Build-uri:**

| Mod | Exit | `check-site-url` |
| --- | --- | --- |
| GitHub Pages | 0 | 227 URL-uri, toate sub `https://laur2198.github.io/roxana-elena-badila/` |
| Preview Cloudflare | 0 | 227 URL-uri, toate sub URL-ul de preview |
| Producție Cloudflare | 1, doar pe cele 69 de placeholdere | 217 URL-uri, toate sub **`https://psihologroxanabadila.ro/`** |

Pe producție:
- canonical `/despre/` = `https://psihologroxanabadila.ro/despre/`;
- `robots.txt` `Sitemap:` = `https://psihologroxanabadila.ro/sitemap-index.xml`;
- `Person.image` = `https://psihologroxanabadila.ro/images/roxana-badila.jpg`;
- domeniul vechi apare în 0 fișiere din `dist/`.

## 14. Audit vizual + SEO (`fix/audit-vizual-seo`, 16.12.2026)

Branch din `develop` (`3c5005a`). Am măsurat pe build-ul de preview, servit local cu
`wrangler pages dev`, la desktop 1440 și mobil 375.

### Blocant: placeholderele vizuale

- **`/despre`:** caseta „[ fotografie — de înlocuit ]” e înlocuită de `IMG_9807.JPG`:
  - `<Picture>` avif/webp, 2:3, **întreagă** (fără `object-fit: cover`), cu `width`/`height`, deci fără CLS;
  - alt: „Roxana Elena Bădilă, în picioare, zâmbind, într-o bluză roz și o fustă neagră”;
  - `loading="eager"`, fiind în primul ecran pe desktop.

  CSS-ul vechi al casetei (`.about-photo`, cu `cover` și 5/4 pe mobil) e șters.
- **Inventarul din `src/`** (grep: „de înlocuit”, „de completat”, TODO, FIXME, lorem, ipsum,
  „text provizoriu”, „[ ”, inclusiv JSON):
  - caseta de pe `/despre`, rezolvată;
  - **„Text provizoriu: gândul îl scrie Roxana.”, vizibil pe 4 cartonașe** (din `emotii.json`);
  - un marcaj PROVIZORIU (semnătura), deja blocant.
- **Găsit de gardă la build:** `public/images/README.md`, o notă internă depășită, **servită
  public** la `/images/README.md`. Am șters-o.
- **Garda: tipare noi, blocante în producție**, ca `[[…]]`; în rest apar ca avertisment:

  | Tipar | Motiv |
  | --- | --- |
  | `>[ … ]` (text vizibil între „[ ” și „ ]”) | casetă-placeholder vizibilă |
  | `[ fotografie` / `[fotografie` | casetă în locul unei fotografii |
  | `de înlocuit`, `de completat` | marcaje (blocau doar la `isLive`; acum blochează producția) |
  | `TODO`, `FIXME`, `XXX` | marcaje de lucru |
  | `lorem`, `ipsum` | text de umplutură |
  | `text provizoriu` | marcaj vizibil publicului |

  **Teste negative**, cu fraza pusă temporar pe `/despre`, `PRODUCTION_BUILD=1`: toate pică, cu
  regula așteptată:
  - „[ fotografie — de înlocuit ]” (3 reguli);
  - „[ poză aici ]”;
  - „Text de completat.”;
  - „TODO: scrie paragraful”;
  - „Lorem ipsum dolor sit amet.” (2 reguli);
  - „Text provizoriu: de scris.”.

  Fără producție, aceleași fraze dau doar avertisment.

### Vizual

- **Coperta pe mobil:** pe o singură coloană (sub 900px, unde se schimbă layout-ul), ordinea e
  eyebrow → H1 → subtitlu → CTA → titulatura → poza (2:3, întreagă). Desktopul e neschimbat.
  Pragul e 900px, nu 768px, pentru că între 768 și 899 layout-ul e tot pe o coloană. Altfel ar
  fi existat o bandă cu poza tot deasupra.
- **Cartonașele:**
  - **ordinea:** `emotii.json` are `ordine` = numerotarea (01–05), iar „Dor de casă” are
    `deschis: true`, câmp nou în schema colecției. Deschiderea lui 02 la încărcare era
    intenționată, din designul de referință (`docs/emotion-cards.md`).
  - **grila:** cu `grid-auto-flow: dense` și cartonașul deschis pe toată lățimea, grila s-ar fi
    citit 01, 03 / 02 / 04, 05. Cartonașul deschis ocupă acum **o coloană pe două rânduri**:
    01 | 02 / 03 | 02 / 04 | 05.
  - **înălțimea:** cele închise nu mai au `aspect-ratio` fix (3/4 pe mobil, 4/3 pe desktop, cu
    ~150–200px goi). Au doar înălțimea conținutului, cu minim 8,5rem / 9,5rem: **~150px**. Spatele
    unui cartonaș închis e scos din flux, ca să nu-i dicteze înălțimea.
  - **poza din stânga:** `object-fit: contain`, **niciodată `cover`** (și pe coperta și interviul
    care folosesc `.foto-2x3`). Coloana e mai lată (`.8fr 1fr` în loc de `.6fr 1.4fr`), deci poza
    întreagă are **429×644**, iar textul + grila **646px**. Coloanele sunt echilibrate fără
    decupare.
- **Footer:** pe desktop (≥900px), grilă cu 4 coloane. Brand, Navigare, Servicii și Contact sunt
  pe același rând (aceeași poziție `top`, măsurată). Pe mobil a rămas ca înainte.

### SEO tehnic

- **Favicon:** `public/favicon.svg` e refăcut de `scripts/build-favicon-svg.py`:
  - „R” din **Fraunces italic 500** (fontul site-ului, opsz 72) **ca path**, nu text;
  - fundal `--text #2F4A3A`, litera `--bg #FAF7F2`, culori citite din `tokens.css`.

  Varianta veche avea `#5B7468` și Georgia din sistem.

  Din același SVG, `npm run icons` (`scripts/build-icons.mjs`, cu sharp) generează:
  - `public/apple-touch-icon.png`, **180×180** (fundal până la margine, iOS rotunjește singur);
  - `public/favicon.ico`, **32×32** (container ICO cu PNG).

  În `<head>`: `icon` .ico 32×32, `icon` .svg și `apple-touch-icon`. Pentru regenerare:
  `pip install fonttools brotli`, apoi `python3 scripts/build-favicon-svg.py && npm run icons`.
- **`FAQPage` pe homepage:** construit din `FAQ_HOME`, aceeași listă pe care o randează
  componenta. Verificat pe HTML-ul generat: 4/4 întrebări și 4/4 răspunsuri **identice** cu cele
  vizibile.

### E-E-A-T pe articole

- **Blocul de autor**, la finalul fiecărui articol, după „Surse”:
  - miniatură **56×84, 2:3, nedecupată**, din `IMG_9806` (avif/webp, 56/112/168w);
  - nume cu link spre `/despre/`;
  - `credentialShort`: „Psiholog clinician și psihoterapeut CBT, în supervizare”;
  - „Ultima actualizare: <`updatedDate` ?? `publishDate`>”.
- **`Article` JSON-LD:** `author` → `@id` Person (`…/#roxana`) și `dateModified` existau deja,
  verificate. **`reviewedBy` nu e adăugat:** nu există un recenzent real.
- **„Surse”:** o secțiune la finalul fiecărui articol, cu `[[SURSE: articol <slug>]]`, vizibil pe
  preview și blocant în producție. N-am completat nimic.

### Măsurători (Lighthouse 12.8, 3 rulări, mediana; preview local)

| Pagină | Format | LCP înainte | Element LCP înainte | LCP după | Element LCP după | CLS după |
| --- | --- | --- | --- | --- | --- | --- |
| homepage | mobil | 2492 ms | poza copertei | **2148 ms** | H1-ul copertei | 0,002 |
| homepage | desktop | 543 ms | poza copertei | 545 ms | poza copertei | 0,004 |
| `/despre` | mobil | 2115 ms | primul paragraf | 2123 ms | primul paragraf | 0,000 |
| `/despre` | desktop | 465 ms | primul paragraf | 463 ms | **fotografia** (`img.about-foto`) | 0,000 |

- **Pe mobil, LCP-ul homepage-ului a scăzut cu ~340ms**, fiindcă H1-ul e acum primul.
- **Poza copertei are încă `fetchpriority="high"`:** pe desktop e LCP-ul, iar atributul nu poate
  depinde de lățime. Pe mobil, unde e sub text, ar putea concura inutil cu restul paginii, dar
  măsurătoarea nu arată un cost.
- **Pe `/despre`,** fotografia devine LCP pe desktop fără să întârzie pagina.

### Verificări

| Ce | Rezultat |
| --- | --- |
| GitHub Pages / preview | exit 0, `check-site-url` 227 URL-uri OK, outline 15 pagini / 167 titluri |
| Producție (`SITE_URL=https://psihologroxanabadila.ro`) | pică doar pe placeholdere: **77** (72 `[[…]]`, cu +3 `[[SURSE]]`; 4 „Text provizoriu” de pe cartonașe; 1 „de înlocuit” în marcajul semnăturii) |
| CSP (28 de combinații pagină × viewport) | 0 încălcări, 0 erori, 0 cereri eșuate |
| Cartonașe | 02 deschis la încărcare; click, Enter, Escape funcționează |
| Outline după JS | 13 pagini, 0 salturi, câte un `h1` |
| Link-uri interne de pe homepage | 14 urmate, 0 redirect-uri |

### Capturi (`docs/prelansare/audit/`)

`inainte-…` / `dupa-…`, pentru `home` și `despre`, la `1440` (redus la 960px lățime) și `375`,
pe pagină întreagă.

## 15. Claritate și CTA (`fix/claritate-cta`, 17.12.2026)

Branch din `develop` (`8f5854c`), câte un commit pe punct:

| Commit | Punct |
| --- | --- |
| `e8d6784` | 1. CTA unic |
| `86d9893` | 2. Urgență (112) |
| `3fb31ca` | 3. Cartonașe |
| `e7d3620` | 5. „Ședințe online” |

Punctul 4 (genul) e doar în acest raport.

### 1. Un singur CTA

- **`CTA_LABEL`** e acum constanta „Programează o primă discuție” (nu mai depinde de `isLive`).
- **Ținta e `/contact/` peste tot:** header, copertă (nu mai duce direct în calendar), blocul
  verde, `ContactCta` (finalul paginilor), paginile de serviciu, articolele, 404. Verificat pe
  HTML: **31 de butoane, toate „Programează o primă discuție” → `/contact/`**. Etichetele vechi
  apar pe 0 pagini.
- **Scoase:** „Vezi tarife și programări” (blocul verde) și „Cum luăm legătura”. Am scos și
  marcajele PROVIZORIU ale butoanelor din copertă și din blocul verde: eticheta și ținta sunt
  acum decise.
- **Homepage:** `ContactCta` nou, între „Întrebări frecvente” (alb) și „Din articole” (`--bg`), pe
  `--sage-light`, **fără eyebrow** (prop nou, `eyebrow={false}`).
- **`/contact`:**
  - „Alege o oră în calendar” e butonul principal (`.btn`) și **singurul link direct spre
    calendar** din site;
  - e-mailul rămâne alternativa („pentru întrebări înainte de programare”), inclusiv pentru față
    în față.
- **H1, paragraful și description de pe `/contact` depind de `isLive`:**
  - `false`: textele de acum („Programările se deschid în curând”…);
  - `true`: „Programează o primă discuție” / „Alege o oră pentru o discuție online sau scrie-mi pe
    e-mail, dacă ai întâi o întrebare.” / „Programează o primă discuție online cu Roxana Elena
    Bădilă sau scrie-i pe e-mail. Față în față în Brașov, la cerere.”, marcate `<Provizoriu>`.

  **Test:** build local cu `isLive = true`. Garda e în modul LANSAT, iar regulile WHEN_LIVE au
  găsit **0** potriviri. `/contact` și `llms.txt` n-au conținut nicio frază „Programările se
  deschid / nu sunt încă deschise”. Am revenit la `false` înainte de commit.
- **CLAUDE.md, „Ce se schimbă la lansare”:** „comută `CTA_LABEL`” → „comută textele de pe
  `/contact` (H1, paragraf, description)”.

### 2. Mesajul de urgență

„În caz de urgență sau dacă te gândești să-ți faci rău, sună la 112 (funcționează în toată UE și
în Marea Britanie).”
- O singură sursă: `URGENTA`, în `src/consts.ts`.
- Pe `/contact`, sub datele de contact, cu chenar `--sage` (fără roșu, fără icon de alarmă).
- În footer, pe toate cele 15 pagini.
- Faptul e verificat: 112 funcționează în toate statele UE și în Marea Britanie (alături de 999).

### 3. Cartonașele: eticheta și o coloană sub 600px

**Cauza:** eticheta („02 · Dor de casă”) era poziționată absolut (`top`, `right: 56px`) peste
spate, iar gândul începea fix la 52px. Când eticheta se rupea pe 2–5 rânduri, acoperea gândul.

**Corecția:**
- **Eticheta e în flux.** Are `min-height` = banda de închidere (52px) minus padding și
  `margin-right: 40px` pentru ×. Gândul începe mereu sub ea și sub bandă.
- **Sub 600px:**
  - **o singură coloană**;
  - cele închise sunt rânduri compacte (număr + titlu pe un rând, minimum 56px);
  - cel deschis crește cât textul, fără `grid-row: span 2`.
- **De la 600px:** două coloane, cu cel deschis pe două rânduri, ca înainte.
- Ordinea 01–05 rămâne ordinea DOM. **Fără JS:** toate cele 5 gânduri sunt vizibile, în ordinea
  01–05 (verificat la 375px, cu JavaScript dezactivat).

**Măsurat:** fiecare cartonaș deschis pe rând, la 320, 375, 390, 430, 599, 600, 768, 1100 și 1440,
adică 45 de combinații.

| | Suprapuneri etichetă ∩ gând | etichetă ∩ × | Banda de închidere | Gând sub bandă |
| --- | --- | --- | --- | --- |
| Înainte (`8f5854c`) | **21 / 45** (toate 5 la 320 și 375; #4 la 430–1440, inclusiv 1100 și 1440) | 0 | 52px | 0 |
| După | **0 / 45** | **0 / 45** | **52px** minimum (≥ 44px) | 0 |

Lățimea cartonașului deschis, după: 272px la 320, 327px la 375, 342px la 390, 381px la 430,
543px la 599, 266px la 600 (două coloane).

Capturi în `docs/prelansare/cta/`:
- `cartonase-inainte-…` / `cartonase-dupa-…`, la 320/375/390 (#2 deschis) și la 1440 (#4 deschis).

### 4. Genul: forme la masculin adresate cititorului (doar listă, nimic modificat)

| # | Unde | Text acum | Propunere fără acord de gen |
| --- | --- | --- | --- |
| 1 | `Interviu.astro` (homepage, citatul), marcat provizoriu | „Terapia nu înseamnă să fii **reparat**. Înseamnă să fii, în sfârșit, **ascultat**.” | „Terapia nu înseamnă să te repare cineva. Înseamnă ca, în sfârșit, cineva să te asculte.” |
| 2 | `despre.astro` (citatul din primul ecran) | „Îți ofer un spațiu în care să fii **ascultat** și **ajutat** să mergi acolo unde e nevoie — în ritmul tău.” | „Îți ofer un spațiu în care te ascult și te ajut să mergi acolo unde e nevoie — în ritmul tău.” |
| 3 | `lib/proces.ts`, pasul 04 (`/contact`, „Cum decurge”) | „…rărim întâlnirile și încheiem când te simți **pregătit**.” | „…rărim întâlnirile și încheiem când simți că a venit momentul.” |
| 4 | `services-content.ts`, Psihoterapie individuală, pasul „Consolidare” | idem | idem |
| 5 | `lib/proces.ts`, FAQ „De ce am nevoie pentru o ședință online?” (homepage, `/contact`, **FAQPage** pe homepage) | „…un spațiu privat, în care să nu fii **întrerupt**.” | „…un spațiu privat, în care nu te întrerupe nimeni.” |
| 6 | `services-content.ts`, Ședințe online, același FAQ | idem | idem |
| 7 | articolul „Diferența dintre psiholog, psihoterapeut și psihiatru”, finalul | „Dacă nu ești **sigur** ce ți se potrivește…” | „Dacă nu știi încă ce ți se potrivește…” |

**Neutre deja**, verificate și lăsate:
- „simți că te-ai blocat” (verb reflexiv, fără acord);
- „Nu sunt destul” (adverb);
- „„sigur am greșit cu ceva”” (adverb);
- „Un singur atac de panică” (despre atac, nu despre cititor);
- „programarea se ajustează singură”.

**Despre Roxana, nu despre cititor** (de decis separat):
- `/despre`, finalul: „Crezi că aș putea fi **psihologul** potrivit pentru tine?” (masculin
  generic, despre ea). Variantă: „Crezi că te-aș putea ajuta?”;
- `/blog`, meta description: „…scrise de **psihoterapeut**.” Variantă: „…scrise de o
  psihoterapeută” sau „…scrise de Roxana Elena Bădilă”.

Dacă se schimbă FAQ-ul de la punctul 5, `FAQPage` de pe homepage urmează automat (aceeași sursă,
`FAQ_HOME`).

### 5. „Ședințe online”: pagină separată, nu serviciu

- **`SERVICES`** are 3 servicii, deci meniul, `/servicii`, coloana Servicii din footer și lista de
  servicii din `llms.txt` au 3 intrări.
- **Pagina `/servicii/sedinte-online/`** rămâne la același URL, **fără redirect**.
  - Constanta nouă `ONLINE_PAGE` dă calea și eticheta „Cum funcționează terapia online”.
  - **Footer:** e în coloana Navigare.
  - **Blocul verde:** link **sub faptul „Online”**. Lângă buton rămâne doar „Vezi serviciile”.
  - **`llms.txt`:** e la „Pagini cheie”.
- **`/servicii`:**
  - grila are 3 coloane de la 821px (`.cards-servicii`), un card pe rând sub 821px;
  - niciun card nu rămâne singur pe rând la nicio lățime. Măsurat la 375, 600, 768, 820 (1+1+1)
    și la 821, 900, 1024, 1280, 1440 (3 pe rând);
  - la 821–900px cardurile sunt înguste (236–261px), dar lizibile.
- **Scoasă:** intrarea `sedinte-online` din `serviceIcons`.

### Verificări

| Ce | Rezultat |
| --- | --- |
| GitHub Pages / preview | exit 0 · `check-site-url` 227 URL-uri OK · outline 15 pagini, 167 titluri |
| Producție (`SITE_URL=https://psihologroxanabadila.ro`) | pică doar pe placeholdere: **74** (înainte 77: −2 marcaje PROVIZORIU ale butoanelor, −1 `[[URL CALENDAR]]` de pe copertă) |
| CSP (28 de combinații pagină × viewport) | 0 încălcări, 0 erori, 0 cereri eșuate |
| Outline după JS | 13 pagini, 0 salturi |
| Link-uri interne de pe homepage | 14 urmate, 0 redirect-uri |

**Capturi** (`docs/prelansare/cta/`):
- `home-375`, `home-1440`;
- `contact-375`, `contact-1440`;
- `servicii-375`, `servicii-768`, `servicii-1440`;
- cartonașele, înainte și după.
