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
| `registeredAddress` | `[[sediu]]`. Nu l-am completat din registru: poate fi domiciliul, decide Roxana. |

### Pagina nouă `/confidentialitate`

Nu exista nicio pagină legală. Secțiunea **„Date de identificare”**, după runda 2:

| Rând | Valoare | Sursă |
| --- | --- | --- |
| Denumire | „Cabinet individual de psihologie Bădilă Roxana-Elena” (provizoriu) | `legal.entityName` |
| Număr în Registrul Unic al Psihologilor cu Drept de Liberă Practică | 1BV18269 | `legal.rupNumber` |
| Cod de identificare fiscală | `[[CIF]]` | `legal.fiscalCode` |
| Sediu înregistrat | `[[sediu]]` | `legal.registeredAddress` |
| Titular | Roxana Elena Bădilă | `identity.name` |
| Titlu profesional | „Psiholog clinician practicant în supervizare · Psihoterapeut cognitiv-comportamental practicant în supervizare” | `identity.credentialLine` (provizoriu) |
| Statul în care a fost acordat | România | — |
| Atestat de liberă practică | nr. 34335 · link [Registrul Unic COPSI](https://www.copsi.ro/registre) | `professional` |
| Organism profesional | Colegiul Psihologilor din România (COPSI), link spre `https://www.copsi.ro/` | `professional.copsiUrl` |
| Reguli profesionale aplicabile | Legea nr. 213/2004 și Codul deontologic, ambele cu link spre forma consolidată de pe Portalul Legislativ (vezi „Link-urile legale”) | `professional.lawUrl`, `professional.deontologyCodeUrl` |

Sub tabel: „Ședințele au loc exclusiv online. Sediul înregistrat este o mențiune legală, nu un loc
în care se primesc clienți.”

**Secțiunea „Politica de confidențialitate” (runda 2):** am scos fraza mea. Secțiunea conține acum
doar placeholder-ul **`[[politica-confidentialitate]]`**, vizibil pe preview, care oprește build-ul
de producție, plus un `<Provizoriu>`. Nu am redactat nimic din politică. Inventarul de la care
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
- `[[CIF]]` și `[[sediu]]` sunt placeholdere obișnuite, deci blochează build-ul de producție.
- **Runda 2, sediul:** când `legal.registeredAddress` nu mai e placeholder, garda adaugă singură o
  regulă pentru șirul exact al adresei, permisă doar pe `/confidentialitate/`. Așa aplică excepția
  din CLAUDE.md și pentru adresă, nu doar pentru denumire.

**Teste negative**, rulate pe `dist/` modificat temporar:

| Test | Rezultat |
| --- | --- |
| aceeași denumire pusă pe `/despre` | pică: `dist/despre/index.html … găsit: Cabinet` |
| alt „cabinet” pe pagina legală („al cabinetului”) | pică: `dist/confidentialitate/index.html … găsit: cabinet` |
| `PRODUCTION_BUILD=1` | pică, între altele, pe `[[CIF]]` și `[[sediu]]` |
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
- **JSON-LD:** `Person.image` = `https://roxanabadila.ro/images/roxana-badila.jpg` pe producția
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

   După primul deploy pe `roxanabadila.ro`, de verificat cu `curl -sI https://roxanabadila.ro/ | grep -i set-cookie`.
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
| Producție Cloudflare (`main` + `SITE_URL`) | 1 (intenționat) | 219 URL-uri, toate sub `https://roxanabadila.ro/` | 14 pagini, 148 titluri | OK |

**Producția pică doar în garda de placeholdere.** După runda 3 sunt **64** de probleme
(runda 2: 65; prima rundă: 63; înainte de prelansare: 53):
- 55 de marcaje `PROVIZORIU`;
- 5 `[[LINK cartonaș]]`;
- `[[URL CALENDAR]]`;
- `[[CIF]]`;
- `[[sediu]]`;
- `[[politica-confidentialitate]]`.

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
- [ ] **După primul deploy pe `roxanabadila.ro`:** `curl -sI https://roxanabadila.ro/ | grep -i set-cookie`
      nu întoarce nimic, dacă inventarul din §5 rămâne valabil.

