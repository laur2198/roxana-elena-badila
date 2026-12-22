# Etapa 3 a portului: conținutul v3 (raport)

Planul aprobat: `docs/redesign-port-etapa-3-plan.md` (commit `a3ca41e`). Deciziile: D36–D42 în
`docs/redesign-port-decizii.md`. După fiecare pas: commit + push pe `design/redesign-port`, verificarea preview-ului
live (`docs/redesign-etapa-3/live-check.sh`: deploy Cloudflare reușit, status, `X-Robots-Tag: noindex`, meta noindex,
canonical pe `*.pages.dev`, o pagină inexistentă cu 404 + noindex). Nimic pe `develop` sau `main`.

Documentul de aprobare pentru Roxana: **https://design-redesign-port.roxana-elena-badila.pages.dev/dev/aprobari/**
(pe preview, actualizat la fiecare deploy).

## Instrumentele etapei

| Instrument | Ce face |
| --- | --- |
| `src/components/Provizoriu.astro` | marker cu început și sfârșit (`<Provizoriu id="…">…</Provizoriu>`), sau cu `text="…"` pentru ce nu se vede în pagină (description-uri, blocaje); fără ID randează doar conținutul |
| `src/components/site/Draft.tsx` | aceeași pereche din Preact, prin `<template>` inerte |
| `scripts/build-aprobari.mjs` | după `astro build`: verifică markerele (oprește build-ul dacă un `draft:`/`blocker:` nu are sfârșit sau dacă același ID încadrează texte diferite) și scrie `/dev/aprobari/` (doar în afara producției); `npm run aprobari` scrie și `docs/aprobari-roxana.md` |
| `src/content/aprobari.ts` | textele blocajelor (`blocker:…`), unul pe ID |
| `docs/redesign-etapa-3/v3-text-check.py` | D36: fiecare șir de text din sursele v3 ale unei pagini apare verbatim în pagina generată (sursele v3 se citesc ca text, nu se execută) |
| `docs/redesign-etapa-3/baza-facts.json`, `permise.json` | baza de comparație (finalul etapei 2) și diferențele permise; paginile înlocuite integral de v3 sunt marcate `replaced` și se verifică cu `v3-text-check` |
| `docs/redesign-etapa-3/live-check.sh` | verificarea preview-ului live după push |

## Pasul 0: infrastructura

Markerele noi, documentul de aprobare, `serviceSchema()` cu public și canale (D42; ieșirea pentru paginile de atunci
a rămas identică), `RichText`, `ServiceFormat`. Demonstrat pe o copie în `/tmp`: un `draft:` fără sfârșit → exit 1;
același ID cu texte diferite pe două pagini → exit 1; același text → trece, cu „Apare și pe: /despre/”.
Live: noindex pe `/`, `/despre/`, `/servicii/`, `/contact/`, `/dev/aprobari/`, 404. Observație: imediat după deploy,
alias-ul de branch servește câteva zeci de secunde deployment-ul anterior; scriptul așteaptă acum 75 s.

## Pasul 1: datele comune

- `identity.defaultDescription` = `homeMeta.description` din v3, marcat `draft:acasa:meta` pe homepage.
- **D38:** `contact.email` gol = lipsește → rândul nu apare pe `/contact/` (ca în v3), cu `blocker:contact-email`;
  `booking.calendarUrl` gol = opțional, link-ul nu apare, fără blocaj; `contact.instagramUrl` (nou, opțional).
  `llms.txt` arată e-mailul și calendarul doar dacă există.
- **D34 rescris:** în producție, `llms.txt` pică dacă linia „Public:” nu numește un public pentru care există o pagină
  de serviciu (copii și adolescenți, părinți) sau dacă spune „doar/numai/exclusiv (cu/pentru) adulți”. Demonstrat pe
  `/tmp`: fără publicuri → 2 erori D34; cu „adulți, copii și adolescenți, părinți” → 0; cu „doar cu adulți” → 1.

## Pasul 2: paginile de serviciu

- **`src/content/servicii.ts`** e generat din sursele v3 (`services.ts`, `services-familie.ts`, `services-evaluare.ts`,
  `service-shared.ts`) prin transformări de text, în ordinea v3; **`src/content/faq.ts`**, din `faq.ts` v3. Câmpuri
  adăugate: `serviceType`, publicul JSON-LD, fotografia, ID-urile de draft.
- **Paginile:** cele 7 pagini de serviciu (3 noi: copii și adolescenți, părinți, dezvoltare personală) după
  `ServiceDetail.tsx`, cu `ServiceFormat`, „La ce folosește” și „Ce nu realizez” pe evaluare, notele cu link-uri,
  invitația „Scrie-mi un mesaj”. `/servicii/` cu cele 6 carduri și formatul fiecăruia; secțiunea CBT (D9) devine
  `draft:cbt:sectiune`. Nav-ul și footer-ul: cele 6 servicii, cu numele din v3. Fotografii: una pe pagină (D6), 2:3 întregi.
- **JSON-LD (D42):** `Service` cu publicul paginii (adulți `suggestedMinAge 18`; copii și adolescenți
  `audienceType` + `suggestedMaxAge 18`; părinți `audienceType`; evaluare și dezvoltare fără limită) și un
  `ServiceChannel` pentru fiecare rând de format, cu numele exact afișat („Fizic — în Brașov, față în față”). Canalul
  față în față are doar `name`. `areaServed` devine text („Brașov, România”, „Worldwide”): `City` e subtip de `Place`.
  Verificat: 0 `Place`/`City`/`address`/`geo` pe cele 7 pagini.
- **Markerele D32** de pe `/servicii/` și evaluare au dispărut (textele v3 le înlocuiesc). `blocker:evaluare-contrasemnatura`
  pe evaluare; `blocker:credentiala-consilier-scolar` pe pagina pentru copii (intro-ul afirmă credențiala).
- **Link-urile spre chestionar** (sub carduri și în secțiunea CBT) intră la pasul 6, odată cu pagina; până atunci
  ar duce la 404.
- `llms.txt`: „Public: adulți, copii și adolescenți, părinți”, cele 6 servicii, ariile de lucru pentru copii, părinți și evaluare.

```
v3-text-check: /servicii/ 36/36 (CBT) + carduri 12/12 · individuală 31/31 · copii 35/35 · părinți 30/30 ·
               dezvoltare 31/31 · evaluare 55/55 · consiliere 25/25 · ședințe online 25/25   (toate verbatim)
✓ page-check: 8 pagini, 320/375/1440 px, cu și fără JS: fără conținut ascuns, fără overflow, fără cuvinte rupte, axe 0
✓ page-compare: 17 pagini (3 noi permise; restul: doar nav și footer), JSON-LD și meta neschimbate pe paginile neportate
astro check: 0 erori · build-aprobari: 82 texte (52 drafturi, 3 de confirmat, 27 mai vechi)
```

Lighthouse mobil (`docs/redesign-etapa-3/lighthouse-pasul-2.json`), față de finalul etapei 2: `/servicii/` FCP 906 / LCP 1803
(egal); paginile de serviciu FCP 904–909, LCP 1952–1956 (egal; D31); cele 3 pagini noi la același nivel. HTML-ul cel mai
mare: evaluarea, 13,0 KB gz, sub fereastra TCP.

## Pasul 3: `/despre/`

Structura și textele din `About.tsx` / `about.ts` (v3), în `src/content/despre.ts`. H1-ul Roxanei („Roxana Bădilă — de ce am
ales meseria de psiholog”), salutul, paragraful 1 și încheierea „…de încredere și susținere…”: fără marker (textele ei).
Drafturi: `draft:despre:meta`, `:copii-parinti`, `:dezvoltare-grupuri`, `:abordare-incheiere`, `:card-profesor-consilier`;
`blocker:credentiala-consilier-scolar` (același text ca pe pagina pentru copii). Markerul vechi `despre.carduri-formare`
rămâne pe cele 3 carduri existente (D39); `despre.paragraf-1` și D32 au dispărut. Al 4-lea card și link-ul „Pentru ce este
eficientă CBT” → `/servicii/#eficienta-cbt` sunt noi. Excepții deliberate: „Membră a Colegiului…” (D37); atestatul și
registrul vin din config (regula 2; aceleași valori). Credențiala nu apare în JSON-LD (grep: 0).

`RichText` folosește acum `Words`: „Cluj-Napoca” nu se mai rupe la 320 px (page-check îl prinsese).

```
v3-text-check: /despre/ 39/39 verbatim (excepții: D37, atestatul din config, description-ul verificat separat în <meta>)
✓ page-check: /despre/ + 4 pagini de serviciu, după schimbarea din RichText · ✓ page-compare
Lighthouse /despre/: FCP 1359, LCP 2106 (etapa 2: 1355 / 2103), HTML 10,5 KB gz
```

## Pasul 4: `/contact/`

Structura și textele din `Contact.tsx` / `contact.ts` (v3), în `src/content/contact.ts`; FAQ-ul pe cele 3 grupuri din
`contactFaqGroups` (14 întrebări, drafturile cu ID-urile din `faq.ts`, aceleași ca pe paginile de serviciu). Formularul
nu se portează (D7): coloana lui arată nota de stare, ca în v3 cu formularul oprit. Pasul 01: „…o primă întâlnire, online
sau în Brașov.” (text v3). Calendarul și telefonul: ascunse cât sunt goale (D38); e-mailul: ascuns, cu
`blocker:contact-email`. Variantele `isLive` și markerul `contact.texte-lansare` rămân.

```
v3-text-check: /contact/ contactIntro 9/9 (fără calendar/e-mail/telefon, goale), contactProcess 15/15, secțiunea FAQ 2/2,
               FAQ pe grupuri 14/14 întrebări + 3 titluri de grup, verbatim
✓ page-check: /contact/ · ✓ page-compare (pagina marcată „înlocuită”)
isLive=true, simulat pe un worktree în /tmp: build exit 0, mod LANSAT; H1 „Programează o primă discuție”, markerul
  contact.texte-lansare, textul de programare; test negativ: „Programările se deschid în curând” injectat → exit 1
  („blocul de contact provizoriu”)
Lighthouse /contact/: FCP 909, LCP 1806 (etapa 2: 905 / 1803), HTML 10,1 KB gz
```

## Pasul 5: homepage-ul

Structura și textele din `Home.tsx` / `home.ts`, `audience.ts`, `cards.ts` (v3), în `src/content/acasa.ts` și
`src/content/cartonase.ts`. Ordinea secțiunilor: hero, scrisoarea, „Pentru cine lucrez” (nouă, `Audience.astro`),
cartonașele, banda „Online sau față în față”, interviul, FAQ, CTA, articolele.

- Textele Roxanei, fără marker: H1-ul („…nevoii tale, oriunde te-ai afla.”), banda de fapte de sub el, cele cinci rânduri
  din „Pentru cine lucrez”.
- Drafturi (lista din CONTENT_NOTES): `draft:acasa:kicker`, `:subtitlu`, `:eticheta-foto`, `:banda-titlu`, `:fapt-fizic`,
  `:meta`.
  - Pentru fiecare cartonaș: `draft:cartonase:<id>:gand` și `:pas` (primul pas, cu nota de siguranță).
  - Plus `draft:cartonase:disclaimer` și `draft:cartonase:nu-sunt-destul:link` (destinația nouă, Dezvoltare personală).
- Citatele de pe cartonașe: autorul și sursa exact ca în v3, fiecare cu `blocker:citat-verificat:<id>` (regula G).
- D39: markerele vechi (scrisoarea, interviul, faptele „de verificat” din bandă) rămân și acum încadrează textul.
- D6: fotografia de lângă scrisoare nu se portează.
  - Cele trei fotografii ale paginii sunt diferite: caietul în hero, scăunelul la cartonașe, în picioare la interviu.
- CTA-ul final e „Scrie-mi un mesaj”, ca în v3.
- Eliminate: `src/lib/proces.ts` și colecția `emotii` (cartonașele vechi), înlocuite de `cartonase.ts`.

`Provizoriu` cu `text` și conținut emite acum ambele, iar documentul de aprobare le arată împreună („Citește mai mult ·
destinația link-ului: …”).

Instrumentele:

- `v3-text-check` citește și `alt`, `aria-label` și `title`: „Pe scurt” și alt-ul fotografiei de la interviu erau
  raportate lipsă, deși erau în pagină, ca atribute.
- `page-check` salvează captura fără JS ca JPEG când depășește limita WebP (16 383 px).

```
v3-text-check: / hero 15/15 · scrisoarea 4/4 · banda 13/13 · interviul 5/5 · articole 2/2 · „Pentru cine lucrez” 13/13 ·
               cartonașe 47/47 · FAQ 10/10   (toate verbatim; meta title și description verificate în <head>)
✓ page-check: / (320/375/1440, cu și fără JS, axe 0)
✓ deck-check: tastatură, mouse, Escape, aria-live, inert, reduced motion, fără JS (5 gânduri vizibile)
✓ page-compare: 17 pagini (/ marcată „înlocuită”) · JSON-LD pe /: 0 Place/City/address/geo/LocalBusiness
astro check: 0 erori · build-aprobari: 99 texte (74 drafturi, 8 fapte de confirmat, 17 mai vechi) pe 14 pagini
Lighthouse /: FCP 1655, LCP 2404, CLS 0,002, TBT 0 (etapa 2: 1656 / 2404, D33)
```

HTML-ul homepage-ului a crescut de la 15,6 la 19,7 KB gz:

- din conținutul v3: secțiunea nouă, citatele, primii pași, a cincea bandă de fapte;
- aproximativ 1,1 KB din markere, care dispar după aprobare.

Metricile nu s-au mișcat, pentru că LCP-ul e dat de fonturi și de fotografie. Depășirea ferestrei TCP era deja acceptată
(D33). Fără schimbare de decizie.

## Pasul 6: `/chestionar/`

Structura și textele: `Quiz.tsx`, `sections/quiz/*`, `quiz.ts` (v3), în `src/content/chestionar.ts`.

- Fișierul e generat din `quiz.ts` prin transformare de text; `diff`-ul față de v3 are doar abaterile de mai jos.
- Insula Preact (`QuizCard`, `client:load`) e în `src/components/site/quiz/`, doar pe `/chestionar/`.
- Teaserul de pe homepage (după „Pentru cine lucrez”) și link-urile de pe `/servicii/` și din secțiunea CBT sunt statice
  (0 JS).

Abaterile de la v3, toate decise:

- **D2.** Formularul nu are `action`. Până la hidratare, fieldset-ul și butonul sunt `disabled`, deci nici Enter nu poate
  trimite nimic nativ. Cu JS dezactivat apare `<noscript>`, cu link spre `/contact/`; textul e nou: `draft:chestionar:fara-js`.
  - Insula primește proiecții minime, construite în pagină: serviciile (`slug`, titlul scurt, textul cardului, formatul),
    cartonașele (titlul și primul pas) și denumirile din `cbt.ts`.
  - **De confirmat:** D2 spune „doar `{ slug, title }`”, dar rezultatul din v3 arată textul cardului și formatul primului
    serviciu. Le-am adăugat pe acestea două, nimic altceva (aproximativ 0,5 KB gz în props). Dacă ții la litera D2,
    rândurile de serviciu pierd textul și blocul „Format” pierde lista, adică se abate de la v3.
- **D3.** Panoul de criză are doar „Sună la 112” și „Scrie-mi un mesaj”. Telefonul Roxanei nu apare nicăieri pe pagină
  (testat: singurul `tel:` e 112).
- **D4/D40.** Lista pentru copii primește „Are gânduri de a-și face rău sau vorbește despre asta”. Panoul `child` are
  textul pentru adolescent, cu „Când copilul tău are gânduri…”.
- Animația dintre pași (`quiz-step`) pornește doar după o alegere a vizitatorului, nu la încărcare și nu la hidratare.
  Cu reduced motion e oprită.
- D6: o singură fotografie, întreagă (2:3); v3 o decupa 3:4 cu `object-cover`.

Markerele stau în pagină, în jurul insulei. Textele pașilor următori nu sunt în HTML-ul static, așa că fiecare marker le
poartă ca notă invizibilă, din `chestionar.ts`:

- `draft:chestionar:intro`, `:intrebari`, `:criza-adult`, `:criza-adolescent`, `:criza-copil`, `:rezultat`,
  `:format-rezultat`, `:fara-js`;
- `:teaser` (homepage), `:link-servicii`, `:link-cbt`.

JSON-LD pe `/chestionar/`: doar `BreadcrumbList`, plus `WebSite` și `Person` globale (D17). Pagina e în sitemap și în
`llms.txt` („nu pune un diagnostic; răspunsurile nu sunt trimise și nu sunt salvate”).

`build-aprobari`: markerele emise din componentele Preact (forma `<template>`) lăsau `[[PROVIZORIU: …]]` în textul
afișat. Erau 19 texte, unele din pașii 2–5; acum sunt 0.

```
✓ quiz-check (docs/redesign-etapa-3/quiz-check.cjs, 69 verificări, sub CSP-ul din dist/_headers, de 3 ori la rând):
  HTML static cu fieldset și buton disabled, fără action/method; fără JS niciun control activ; noscript spre /contact/
  după hidratare: 0 încălcări CSP, butonul activ; validare role=alert; săgeți, Space, Enter; focus pe titlul nou, aria-live
  drumul complet (adult, 375 și 1440): URL, localStorage, sessionStorage și cookie-uri goale după fiecare pas
  rezultatul: dovezile (Anxietate, Insomnie), serviciile, primul pas din „Nopți fără somn”, „nu pune un diagnostic”
  după încărcare: nicio cerere care poate purta date (doar 2 fonturi Fraunces italic, statice, din /_astro/, fără query)
  criza, pe toate cele 4 publicuri: panoul potrivit imediat, doar tel:112, „Înapoi”, iar „Continuă” cu opțiunea bifată
    readuce panoul
  copil + școală: dovada, nota de evaluare (CES) și formatul pentru copii · reduced motion: 0 s · axe 0 pe fiecare pas
v3-text-check: /chestionar/ intro 7/7, prima întrebare 5/5 (meta description verificat în <head>) · teaser 4/4 ·
               link-urile /servicii/ 2/2
✓ page-check: /chestionar/, /, /servicii/ · ✓ deck-check · ✓ page-compare (18 pagini, /chestionar/ nouă)
astro check: 0 erori · build-aprobari: 110 texte (85 drafturi, 8 fapte de confirmat, 17 mai vechi) pe 15 pagini
Lighthouse /chestionar/: FCP 1278, LCP 2252, CLS 0, TBT 0 · /: 1654 / 2402 (neschimbat) · /servicii/: 905 / 1802 (neschimbat)
```

Mărimea insulei: **20,1 KB gz**, față de ținta de ~11 KB din D2.

| Fișier | KB gz |
| --- | --- |
| Preact (`preact.module`) | 4,7 |
| hooks | 1,2 |
| renderer | 1,3 |
| `QuizCard` (componentele, textele chestionarului, `preact/compat` pentru iconițele lucide-react) | 12,8 |

TBT e 0. Ce ar câștiga cel mai mult: iconițele ca SVG locale, fără `preact/compat`, adică aproximativ 3–4 KB.

Pe preview-ul live (sub CSP-ul real Cloudflare):

- CSP prezent, 0 încălcări;
- insula se hidratează;
- drumul de criză pentru copil afișează panoul `child`;
- URL-ul, storage-ul și cookie-urile rămân goale;
- nicio cerere după încărcare; toate cererile merg spre același host.

HTML-ul `/chestionar/` are 15,5 KB gz, dintre care 2,6 KB sunt markerele cu textele chestionarului. Fără markere: 12,9 KB,
sub fereastra TCP.

## Pasul 7: `/tarife/` (ascunsă)

Textele: `pricing.ts` (v3), în `src/content/tarife.ts`, generat prin transformare de text.

- Fiecare rând numește un câmp din `siteConfig.commercial`, sursa unică a prețurilor (regula 2).
  - La cele trei câmpuri existente (`sessionPriceRON`, `sessionPriceEUR`, `sessionPriceGBP`) s-au adăugat
    `childSessionPriceRON`, `parentSessionPriceRON`, `evaluationFromRON`, `groupMeetingPriceRON` și
    `packageOf4PriceRON`. Toate sunt `null`.
- `src/lib/tarife.ts` pune prețurile pe rânduri. `PRICING_READY` e `true` doar când cele 6 prețuri de bază sunt completate.
  - Pachetul de 4 ședințe apare doar cu preț.
  - GBP apare lângă euro doar dacă e completat (Î6): „60 EUR sau 50 GBP”.
  - Durata și termenul de anulare din textele v3 („50 de minute”, „24 de ore”) se verifică la build față de `commercial`:
    dacă nu mai corespund, build-ul se oprește.
- Ruta e `src/pages/[slug].astro`, cu `getStaticPaths` gol cât `PRICING_READY` e `false` (D16). Fără prețuri nu există
  pagina, link-ul „Tarife” din nav (după „Servicii”, ca în v3), link-ul din footer, „Vezi tarifele” de pe `/servicii/`,
  rândul din `llms.txt` sau rândul din sitemap.
  - Numele `[slug]` e intenționat neutru: cu `[tarife]`, Vite numea CSS-ul comun `_tarife_.css`, pe toate paginile.
- Regula 3: rândul „Plată” e „De completat”, cu `blocker:tarife:plata`. Acolo intră doar numele metodei. Nicio coordonată.
- Markere: `draft:tarife:meta`, `:intro`, `:randuri`, `:pachet`, `:politici`, `:cta`, `blocker:tarife:plata`.
  - Textele apar în documentul de aprobare odată cu pagina, adică după ce sunt completate prețurile (plan, §2.7).
- JSON-LD: doar `BreadcrumbList`, fără `Offer`.
- `PriceLine`: fiecare sumă rămâne pe un rând, dar rândul se poate rupe între sume și înainte de unitate.
  - Cu GBP, v3 (`whitespace-nowrap` pe tot prețul) ieșea din ecran cu 97 px la 320 px.

```
Build normal: dist/tarife/ lipsește; „tarife” apare în 0 fișiere din dist/ (HTML, XML, TXT, CSS, _headers);
              page-compare față de pasul 6: identic (18 pagini)
Build de test (copie în /tmp, cu 7 prețuri completate, plus pachetul):
  /tarife/ generată; link-ul în nav și footer (3 link-uri pe homepage); în sitemap; în llms.txt; „Vezi tarifele” pe /servicii/
  textele v3 verbatim: pricingPage 5/5, rândurile și pachetul 24/24, politicile 8/8, CTA 3/3, meta în <head>
  ✓ page-check: /tarife/, /, /servicii/ (320/375/1440, cu și fără JS, axe 0, overflow 0)
  PRODUCTION_BUILD=1 → exit 1: cele 7 markere /tarife/ și „De completat” (rândul Plată) prinse de gardă
  JSON-LD /tarife/: BreadcrumbList + WebSite/Person globale; fără IBAN sau alt cont
astro check: 0 erori
```

## Pasul 8: documentul de aprobare și verificările finale

**D38 pe paginile rămase.** Planul (§2.9) le lăsa neschimbate; D38, decis după plan, le cuprinde.

- **Articolele:** secțiunea „Surse” apare doar cu surse reale (`sources` în frontmatter, gol implicit), ca în v3. Până
  atunci fiecare articol emite `blocker:articol-surse:<slug>`; înlocuiește `[[SURSE: …]]`.
- **`/confidentialitate/`:** sediul (config: `registeredAddress: ''`) și politica apar „De completat”, ca în v3, cu
  `blocker:confidentialitate-sediu` și `blocker:confidentialitate-politica`. Înlocuiesc `[[sediu]]`,
  `[[politica-confidentialitate]]` și markerul vechi `confidentialitate.politica`.
  - `docs/prelansare.md` e actualizat.
- **404:** titlul ca în v3, „Pagina nu a fost găsită · Roxana Elena Bădilă”, fără „(404)”.
- Textele articolelor, ale paginii `/blog/` și ale `/confidentialitate/` sunt identice cu v3 (34/34, 30/30, 30/30, 3/3,
  25/25).

**D39, markerele vechi.** Cele trei secțiuni de urgență din articole și `legal.entityName` încadrează acum textul.

- Înainte, documentul de aprobare arăta pentru ele textul greșit (blocul următor): „1BV18269” la denumirea juridică,
  „Surse” la urgența din articolul despre psiholog/psihiatru, `[[politica-confidentialitate]]` la politică.
- În articolul „Diferența dintre psiholog…” markerul stătea la finalul fișierului, fără text după el. Acum e pe
  rândul de urgență din listă („Într-o situație de urgență…”, același text ca în v3). Rândul e scris în HTML (`<strong>`),
  pentru că un comentariu la începutul rândului îl transformă, în Markdown, în bloc HTML.
- `home.cartonase.foto-alt` poartă textul alternativ, ca notă.

**Garda „cabinet”** (`check-placeholders.mjs`) permite denumirea juridică exactă și în `dist/dev/aprobari/index.html`.
Pagina aceea există doar în afara producției, are noindex și nu e în sitemap; acolo Roxana trebuie să vadă denumirea ca
s-o confirme. Orice alt „cabinet” pică în continuare, inclusiv acolo.

**`build-aprobari`:** elementele decorative (`aria-hidden`) nu mai intră în textul de aprobat (ex. cartonașul desenat din
teaser).

### Verificările finale (toate paginile)

```
build normal: exit 0 · PRODUCTION_BUILD=1: exit 1 (171 găsiri, 118 distincte: markerele, „De completat” ×2 pe
              /confidentialitate/, „de înlocuit” ×2 din ID-ul markerului semnăturii)
✓ page-check: 18 pagini (17 + 404), 320/375/1440 px, cu și fără JS: fără conținut ascuns, fără overflow,
  fără cuvinte rupte, axe 0
✓ page-compare față de finalul etapei 2: 18 pagini; diferențele = exact cele din permise.json
✓ quiz-check (69) · ✓ deck-check · astro check: 0 erori, 0 avertismente
JSON-LD pe toate paginile: 0 address/geo/PostalAddress/GeoCoordinates/openingHours/hasMap/LocalBusiness/Psychologist/
  Place/City/Offer; „Profesor Consilier” în 0; Service pe toate cele 7 pagini de serviciu.
  `Person.memberOf` (COPSI) e cel dinainte, neschimbat față de etapa 2 (sursa: docs/prelansare.md).
v3-text-check: toate paginile portate verbatim (pașii 2–6; articolele, /blog/, /confidentialitate/, 404 la pasul 8)
```

Lighthouse mobil, mediana din 3, toate paginile (`docs/redesign-etapa-3/lighthouse-final.json`):

| Pagina | FCP | LCP | HTML gz | JS gz | Etapa 2 (FCP / LCP) |
| --- | --- | --- | --- | --- | --- |
| `/` | 1654 | 2402 | 20,5 KB | 0,9 KB | 1656 / 2404 |
| `/despre/` | 1354 | 2103 | 10,5 KB | — | 1355 / 2103 |
| `/chestionar/` (nouă) | 1279 | 2252 | 15,9 KB | 20,9 KB | — |
| `/servicii/` | 908 | 1805 | 12,6 KB | — | 905 / 1803 |
| paginile de serviciu (7) | 904–907 | 1803–1955 | 9,7–13,0 KB | — | 906–908 / 1954–1955 |
| `/contact/`, `/blog/`, articolele, 404 | 903–904 | 1801–1803 | 7,1–10,6 KB | — | 904–905 / 1803–1804 |
| `/confidentialitate/` | 903 | 1802 | 8,5 KB | — | 906 / 1654 |

CLS ≤ 0,002 și TBT 0 peste tot. LCP-ul `/confidentialitate/` (1802) e la nivelul celorlalte pagini de text; cifra de
1654 din etapa 2 era sub ele.

### Documentul de aprobare

**https://design-redesign-port.roxana-elena-badila.pages.dev/dev/aprobari/** (și versionat: `docs/aprobari-roxana.md`,
`npm run aprobari`): **114 texte pe 15 pagini**.

- **85 drafturi.**
- **13 fapte de confirmat (blocaje):**
  - `blocker:contact-email`;
  - `blocker:confidentialitate-sediu`, `-politica`;
  - `blocker:articol-surse:` ×3;
  - `blocker:citat-verificat:` ×5;
  - `blocker:evaluare-contrasemnatura`;
  - `blocker:credentiala-consilier-scolar`.
- **16 texte mai vechi, încă neconfirmate (D39).**
- Câmpurile provizorii din config (`PROVISIONAL`), separat.
- Textele de pe `/tarife/` intră în document odată cu pagina, adică după completarea prețurilor:
  `draft:tarife:*` ×6 și `blocker:tarife:plata`, testate în pasul 7.

### De confirmat de tine (nu le-am decis eu)

1. **D2, proiecțiile din chestionar** (pasul 6): insula primește, pe lângă `{ slug, title }`, textul cardului și
   formatul fiecărui serviciu, pentru că rezultatul din v3 le arată.
2. **Garda „cabinet”** permite denumirea juridică exactă în documentul de aprobare de pe preview (mai sus).
3. **Mărimea insulei** chestionarului: 20,1 KB gz, față de ținta de ~11 KB din D2. TBT e 0. Iconițele SVG locale, fără
   `preact/compat`, ar câștiga ~3–4 KB.
4. **Textul nou** `draft:chestionar:fara-js` (nota fără JavaScript; nu există în v3) și formatul „60 EUR sau 50 GBP” de pe
   `/tarife/` (Î6: GBP apare doar dacă e completat; v3 nu are GBP).

## După raport: D43–D47

- **D43** (props-urile chestionarului) și **D46** (textele noi rămân draft) sunt înregistrate, fără schimbare de cod.
- **D44:** `scripts/check-dev-absent.mjs` rulează în `npm run build` și `npm run check`. În producție pică dacă
  `dist/dev/` există, dacă sitemap-ul are un URL `/dev/` sau dacă vreo pagină trimite spre `/dev/`.
  - Testat: `PRODUCTION_BUILD=1` → „✓ fără /dev/” (build-ul pică apoi, cum trebuie, la markere: 166 găsiri).
  - Demo negativ: `dist/dev/` creat de mână → exit 1; un URL `/dev/` în sitemap → exit 1.
- **D45:** `src/components/site/icons.tsx` (SVG-uri locale, aceleași atribute, clase și aliasuri ca lucide-react) în
  componentele insulei, `ButtonLink` și `ServiceFormat`. `preact/compat` nu mai intră în insulă.
  - HTML-ul static e identic, byte cu byte (după hash-uri), pe toate paginile.
  - JS încărcat pe `/chestionar/`: **20,1 → 16,0 KB gz**: QuizCard 9,1 + Preact 4,5 + renderer 1,3 + hooks 1,2.
  - Bucata `signals` (3,1 KB) se încarcă doar pentru insulele cu signals; aici nu se încarcă (verificat în browser).
  - Lighthouse `/chestionar/`: FCP 1204 (înainte 1279), LCP 2252, TBT 0. quiz-check (69) trece.
- **D47:** cele 5 `blocker:citat-verificat` au ieșit. Citatul stă acum în `draft:cartonase:<id>:gand`, cu gândul.
  - Sursa se termină la toate cinci cu „(traducere liberă)”.
  - deck-check și page-check trec; față de pasul 8 diferă doar cele 4 sufixe noi.

**Blocajele rămase (8):**

- `blocker:contact-email`;
- `blocker:confidentialitate-sediu`, `blocker:confidentialitate-politica`;
- `blocker:articol-surse:` ×3;
- `blocker:evaluare-contrasemnatura`;
- `blocker:credentiala-consilier-scolar`.

Plus `blocker:tarife:plata` când apare `/tarife/`. Documentul de aprobare: 109 texte (85 drafturi, 8 fapte de confirmat,
16 mai vechi).

## D48–D49: sursele articolelor și corectura de durată

**Sursele.** În frontmatter-ul fiecărui articol (`sources`), cu titlul ca link, editorul sau autorii, anul și detaliile.
Lista e încadrată de `draft:articol-surse:<slug>`; nota invizibilă poartă link-urile, ca Roxana să le vadă în documentul de
aprobare. Cele 3 `blocker:articol-surse:*` au ieșit. Dacă un articol rămâne fără surse, blocajul revine automat.

Verificarea link-urilor pe live (rețeaua mediului a primit site-urile surselor, cu aprobarea ta):

| Link | Rezultat |
| --- | --- |
| NHS — Panic disorder | 200; „Page last reviewed: 22 August 2023” → anul 2023 |
| Mental Health Foundation — Panic attacks | 301 → `…/explore-mental-health/a-z-topics/panic-attacks` (200): am pus URL-ul final; fără dată proprie pe pagină, deci fără an |
| Mind — Panic attacks | **neverificat**: Cloudflare cere o verificare anti-bot (403 pentru roboți, și în browser headless) |
| NICE CG113 | 200; publicat 26 ianuarie 2011, actualizat 15 iunie 2020 → 2011, „actualizat în 2020” |
| NICE NG222 | 200; publicat 29 iunie 2022 → 2022 |
| PMC3584580 (Hofmann et al. 2012) | pagina servește reCAPTCHA roboților; înregistrarea confirmată prin NCBI E-utilities (titlu, autori, revistă, 36(5), 427–440, 2012) |
| PubMed 16199119 (Butler et al. 2006) | 203 + reCAPTCHA pentru roboți; înregistrarea confirmată prin E-utilities (titlu, autori, 26(1), 17–31, 2006) |
| Qaseem et al. 2016 | DOI `10.7326/M15-2175`: înregistrat la doi.org (302 spre acpjournals.org); titlu, autori, Annals 165(2), 125–133, 2016 confirmate de Crossref și de PubMed (PMID 27136449) → link `https://doi.org/10.7326/M15-2175` |
| Legea nr. 213/2004 (legislatie.just.ro) | **neverificat**: Cloudflare, ca la Mind. „M. Of. nr. 492 din 1 iunie 2004” confirmat din comunicatul COPSI (nota 5) |
| COPSI — comunicatul (PDF) | 200, `application/pdf`; ședința Consiliului din 3 iunie 2026 → anul 2026 |
| COPSI — Registrul Unic | 200 |

**Corectura D49.** „…se sting de la sine în 5–20 de minute.” (restul identic), în FAQ și în JSON-LD `FAQPage`. E marcată
`draft:articol-atac-panica:durata`. NHS („Most panic attacks last between 5 and 20 minutes”) și Mental Health Foundation
(„usually last between 5 and 20 minutes”) confirmă pe pagină; Mind nu s-a putut deschide.

```
✓ page-check: cele 3 articole (320/375/1440, cu și fără JS, axe 0, overflow 0)
✓ page-compare: 18 pagini (articolele marcate D48/D49) · v3: singurul text diferit e fraza D49
astro check: 0 erori · build-aprobari: 110 texte (89 drafturi, 5 fapte de confirmat, 16 mai vechi)
```

Blocaje rămase (5): `blocker:contact-email`, `blocker:confidentialitate-sediu`, `blocker:confidentialitate-politica`,
`blocker:evaluare-contrasemnatura`, `blocker:credentiala-consilier-scolar`.

## D50: sursele, finalizare

- Nota „Neverificat automat” e scoasă din cele două articole; link-urile Mind și legislatie.just.ro rămân.
- Comunicatul COPSI are acum titlul oficial complet din PDF, cu anul 2026.
- Anii și emitentul „Parlamentul României” au rămas cum erau.
- **Adresa unică a Legii nr. 213/2004: nefăcută, în așteptarea confirmării.** D50 cere `DetaliiDocumentAfis/52375` peste
  tot, dar decizia din 16.12.2026 (`docs/prelansare.md`, tabelul link-urilor legale, și comentariul din `site.config.ts`)
  a ales forma consolidată `DetaliiDocument/155198` și a exclus explicit 52375, ca formă de bază. Pe `/confidentialitate/`
  textul spune „cu modificările și completările ulterioare”, ceea ce se potrivește cu forma consolidată. Până la răspuns:
  config-ul și `/confidentialitate/` rămân pe 155198, iar articolul pe 52375.

```
✓ build · ✓ page-check pe cele 2 articole modificate · build-aprobari: 110 texte (89 drafturi, 5 blocaje, 16 mai vechi)
```

## D51: Legea 213/2004, o singură adresă

- Forma consolidată, `DetaliiDocument/155198`, vine din `professional.lawUrl` și e folosită de `/confidentialitate/` și
  de sursa articolului. Sursele pot lua link-ul din config cu `urlFrom: lawUrl`, deci adresa e într-un singur loc.
- Sursa articolului: „Legea nr. 213/2004 privind exercitarea profesiei de psiholog cu drept de liberă practică (M. Of.
  nr. 492/1.06.2004), cu modificările și completările ulterioare. Parlamentul României, 2004.”
- Forma de bază: 0 apariții în `dist/` și în `src/`. Mai e pomenită doar în istoricul deciziilor (`docs/prelansare.md`,
  16.12, unde e exclusă; rândul D50; secțiunile D48 și D50 de mai sus).

```
✓ build · ✓ page-check: articolul și /confidentialitate/ · astro check: 0 erori · link-uri spre legislatie.just.ro în
  dist/: doar 155198 (Legea 213/2004) și 267043 (Codul deontologic)
```
