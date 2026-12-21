# Etapa 3 a portului: conținutul v3 (D36). Plan, înainte de cod

> Stare: **propus, neaprobat.** Nu se scrie cod și nu se face push până la confirmare.
> Sursa textelor: `../redesign-rox-v3/src/content/*` + `../redesign-rox-v3/CONTENT_NOTES.md`, verbatim, cu diacritice.
> Arhiva `redisign_rox_2.zip` e dezarhivată în `../redesign-rox-v3/` (251 de fișiere, fără căi care ies din director).
> Nu s-a rulat nimic din ea. `site infomatii si clarificari.docx` din arhivă rămâne în afara repo-ului (D11).

## 0. Ce s-a schimbat de la v2 la v3 (verificat cu `diff -r`)

| Fișier | Schimbarea | Intră în port? |
| --- | --- | --- |
| `content/contact.ts` | `statusNote` se afișează în locul formularului; mesajul de eroare al formularului: „…Te rog încearcă din nou puțin mai târziu.” (în v2: „…scrie-mi direct pe e-mail sau WhatsApp.”) | `statusNote`: da (Astro îl are deja). Formularul: nu (D7). |
| `lib/sendContactMessage.ts` | `CONTACT_FORM_ENABLED = false` | Echivalent: formularul nu se randează (D7). |
| `content/pageError.ts`, `components/PageErrorBoundary.tsx`, `main.tsx`, `Layout.tsx` | ecran de eroare pentru SPA | Nu (specific SPA). |
| `components/Header.tsx` | meniul mobil se închide la trecerea pe desktop | Meniul Astro e alt model (disclosure, fără blocarea scroll-ului); de verificat același caz în test. |
| `sections/home/CardDeck.tsx` | evantaiul nu mai crapă peste 5 cartonașe | Portul vanilla nu are problema; de testat cu 6 cartonașe. |
| `CONTENT_NOTES.md` | paragraful despre formular | — |
| `Dockerfile` | — | Nu (D11). |

**Textele sunt identice între v2 și v3**, cu o singură excepție: mesajul de eroare al formularului, care nu se portează.

## 1. Regulile aplicate (din D36) și cum le traduc în cod

| Regula | Implementare |
| --- | --- |
| **A.** Textele Roxanei, cuvânt cu cuvânt | Fără marker. Lista exactă: §2. Dacă un text A înlocuiește un text marcat azi, markerul vechi dispare. |
| **B.** Drafturile | Verbatim, marcate. Fiecare marker are un ID stabil, `draft:<pagină>:<bloc>`. Markerul **încadrează** textul (început + sfârșit), ca documentul de aprobare să-l poată extrage automat (§6). |
| **C.** D22, D35 retrase | „Fizic: Brașov”, `ServiceFormat` și formulările despre față în față intră ca în v3. Markerele D32 (6) dispar: textele v3 le înlocuiesc. D34 se actualizează (§8). |
| **D.** Rămân neschimbate | D6 (nicio fotografie decupată sau repetată pe aceeași pagină; fără fotografie lângă scrisoare); chestionarul: D2, D3, D4; `/tarife/` ascunsă cât `value: null` (Î6); `reviewsApproved: false` (D10); formularul ascuns (D7); toate gărzile, JSON-LD, canonical, noindex în afara producției. |
| **E.** Ce v3 lasă afară intenționat | Rămâne afară: FAQ „De la ce vârstă lucrezi cu copiii?”, FAQ „Ce rămâne confidențial când copilul e minor?”, numărul liniei de sprijin de pe cartonașul 04, „[de verificat]”-urile. |
| **F.** Evaluarea | Marker suplimentar `blocker:evaluare-contrasemnatura` (blochează producția până se confirmă cu supervizorul dacă fișa sau raportul au nevoie de contrasemnătură). |
| **G.** Citatele | Autorul și sursa exacte din v3, nemodificate. Fiecare citat are marker `blocker:citat-verificat:<id-cartonaș>` (5). Nu caut și nu modific citate. |

**Tipurile de marker** (toate blochează doar build-ul de producție, prin `check-placeholders`):

- `draft:<pagină>:<bloc>`: text nou, de aprobat de Roxana. Apare în documentul de aprobare.
- `blocker:<subiect>`: un fapt de confirmat, nu o formulare (contrasemnătura, citatele, o credențială). Apare tot în document, separat.
- Markerele existente (`home.scrisoare.paragraf-1` etc.) pe texte pe care v3 le păstrează neschimbate rămân, cu ID-ul lor (vezi întrebarea Q3).

## 2. Inventarul complet: fișierele v3 → Astro, A / B / markere

Legendă: **A** = al Roxanei, fără marker · **B** = draft, cu marker · **S** = text existent pe site, păstrat · **U** = etichetă de
interfață nouă, nemarcată în v3 (intră fără marker, cum o lasă v3; ex. „Detalii”, „Format”, titlurile grupurilor de FAQ).

### 2.1 `home.ts`, `audience.ts`, `cards.ts`, `quiz.ts` (`quizTeaser`), `faq.ts` (`homeFaq`) → `/`

| Bloc | Sursa v3 | Tip | Marker |
| --- | --- | --- | --- |
| meta description | `homeMeta.description` | B (repetă subtitlul draft) | `draft:acasa:meta` |
| kicker „Psihoterapie CBT, în limba română” | `hero.kicker` | B | `draft:acasa:kicker` |
| H1 „Terapia care se potrivește *nevoii tale*, oriunde te-ai afla.” | `hero.title` | A | — (dispare `home.coperta.h1`) |
| subtitlul | `hero.subtitle` | B | `draft:acasa:subtitlu` |
| banda de fapte „Online · Fizic: Brașov · În română · În fusul tău orar · 50 de minute” | `hero.facts` | A | — |
| cartonașele titulaturii (2) | `hero.credentials` = `credentialLine` | S | markerul global `config identity.credentialLine` |
| eticheta de sub fotografie „„Nu e nevoie să știi exact ce simți ca să începi.”” | `hero.photoCaption` | B | `draft:acasa:eticheta-foto` |
| scrisoarea (salut, 2 paragrafe, semnătura) | `letter` | S | `home.scrisoare.paragraf-1`, `-2`, `semnatura` (rămân) |
| „Pentru cine lucrez” (5 rânduri) + link CBT | `audience.ts` | A (titluri + descrieri) · U (link) | — |
| teaserul chestionarului | `quizTeaser` | B | `draft:chestionar:teaser` |
| titlul + intro cartonașe | `cardsSection` | S | `home.cartonase.intro` (rămâne) |
| fotografia cartonașelor (`IMG_9825`) | — | S | `home.cartonase.foto-alt` (rămâne) |
| fiecare cartonaș (5): gândul, „Un prim pas” (tehnica + textul), nota de siguranță (03, 04) | `cards[]` | B | `draft:cartonase:<id>` ×5 |
| citatul fiecărui cartonaș: text, autor, sursă | `cards[].quote` | B + verificare | `blocker:citat-verificat:<id>` ×5 |
| link-ul cartonașului 05 → Dezvoltare personală | `cards[4].link` | B | `draft:cartonase:link-nu-sunt-destul` |
| disclaimerul de sub pachet | `cardsSection.disclaimer` | B | `draft:cartonase:disclaimer` |
| banda închisă: titlul „Online sau față în față, în ritmul tău.” | `howWeWork.title` | B | `draft:acasa:banda-titlu` |
| banda închisă: faptul „Fizic: Brașov — Față în față, în Brașov, la cerere.” | `howWeWork.facts[1]` | B | `draft:acasa:fapt-fizic` |
| banda închisă: celelalte 4 fapte | `howWeWork.facts` | S | `home.cum-lucram.*` ×4 („DE VERIFICAT CA FAPT”, rămân) |
| interviul: citat, legenda „Roxana Elena Bădilă, despre…”, paragraful | `interview` | S (legenda corectată în v3) | `home.interviu.citat`, `home.interviu.paragraf` (rămân) |
| FAQ (4) | `homeFaq` | S, cu `durata` modificat („…evoluția și nevoia ta.”) | `draft:faq:durata` |
| invitația de final: „Scrie-mi un mesaj” în loc de buton | `CtaBlock action="message"` | U | — |
| articole | `blog.ts` | S | — |

**Total pe `/`:** 11 markere păstrate + 15 `draft:` + 5 `blocker:` = **31** (azi: 20). Dispar `home.coperta.h1`, `home.coperta.subtitlu`,
`home.coperta.eticheta-foto`, cele 5 markere `emotii.json …` (înlocuite de `draft:cartonase:<id>`) și markerul D32.

### 2.2 `about.ts` → `/despre/`

| Bloc | Tip | Marker |
| --- | --- | --- |
| meta title „Despre Roxana Elena Bădilă · Psihoterapie CBT online”, description (adulți, copii, părinți) | B (descrierea) | `draft:despre:meta` |
| H1 „Roxana Bădilă — de ce am ales meseria de psiholog” | A | — |
| „Bună, sunt Roxana.” | A | — |
| paragraful 1 („…Lucrez online cu adulți de oriunde, inclusiv din afara țării. În Brașov, lucrez și față în față, la cerere.”) | A | — (dispare `despre.paragraf-1`) |
| paragraful 2 (Profesor Consilier Școlar, copii, părinți, autism) | B | `draft:despre:copii-parinti` + `blocker:credential-profesor-consilier-scolar` |
| paragraful 3 (dezvoltare personală, grupuri „pe Instagram”) | B | `draft:despre:dezvoltare-grupuri` |
| paragraful 4 (CBT) | S | — |
| citatul | S | — |
| „Cred că schimbarea apare dintr-o relație de încredere și susținere…” | A | — |
| abordarea: 2 paragrafe + 4 puncte | S | — |
| „Lucrez individual cu adulți, cu copii și adolescenți și cu părinți: online sau, în Brașov, față în față.” | B (fără „la cerere”, D35 retras) | `draft:despre:abordare-incheiere` (înlocuiește D32) |
| link „Pentru ce este eficientă CBT” → `/servicii/#eficienta-cbt` | U | — |
| cardurile de formare (3 existente) | S | `despre.carduri-formare` (rămâne) |
| al 4-lea card „Profesor Consilier Școlar — de doi ani, cu copii și părinți” | B + regula 8 | `draft:despre:card-profesor-consilier` + `blocker:credential-profesor-consilier-scolar` (același ID ca mai sus) |
| membra COPSI, atestatul | S | — (vezi Q1 pentru „a Colegiului”) |
| invitația | S | — |

**Total:** 1 păstrat + 5 `draft:` + 1 `blocker:` = **7** (azi: 3). Fotografia: `IMG_9807`, ca acum (slotul „cu cărțile în brațe” rămâne gol, documentat).

### 2.3 `services.ts` (`servicesIndex`, cardurile), `cbt.ts`, `quiz.ts` (`quizLinks`), `reviews.ts` → `/servicii/`

| Bloc | Tip | Marker |
| --- | --- | --- |
| meta description | B | `draft:servicii:meta` |
| lead | B | `draft:servicii:lead` (înlocuiește 2 markere D32) |
| 6 carduri: titlu (`shortName`), text, `ServiceFormat` compact | A: textul cardurilor Părinți și Evaluare (= rândurile ei din `audience.ts`) · B: Adulți, Copii, Dezvoltare, Consiliere adulți | `draft:servicii:card-<slug>` ×4 |
| link „Nu știi ce ți se potrivește? Fă chestionarul” | B | `draft:chestionar:link-servicii` |
| „Pentru ce este eficientă CBT” (D9) | B | `draft:cbt:sectiune` (înlocuiește markerul D9, același text) |
| link „Vezi dacă CBT este potrivită pentru tine” | B | `draft:chestionar:link-cbt` |
| mărturiile | ascunse (`REVIEWS` gol) | — |

**Total: 9** (azi: 3).

### 2.4 Paginile de serviciu existente (`services.ts`, `services-evaluare.ts`)

| Pagina | Ce se schimbă (texte v3) | Markere |
| --- | --- | --- |
| `/servicii/psihoterapie-individuala/` | meta, eyebrow „Serviciu · adulți”, H1 „Psihoterapie individuală pentru adulți”, lead nou, `ServiceFormat`, pasul 03 („…online sau în Brașov.”), nota, titlul FAQ „Despre psihoterapie individuală (CBT)”, răspunsul despre frecvență, FAQ nou „Pot face o pauză…” | `draft:adulti:pas-03`, `draft:adulti:nota`, `draft:faq:frecventa`, `draft:faq:pauza` = **4** |
| `/servicii/consiliere-psihologica/` | meta, H1 „Consiliere psihologică pentru adulți”, lead, `ServiceFormat`, cele 2 note (față în față; „…este pentru adulți. Pentru copii…, vezi …”) | `draft:consiliere:note` = **1** |
| `/servicii/sedinte-online/` | eyebrow, `ServiceFormat`; restul identic | **0** |
| `/servicii/evaluare-psihologica/` | **pagina rescrisă integral** (copii și adulți, cele două documente, „Ce nu realizez”, 6 FAQ) | `draft:evaluare:intro` (meta, H1, lead, intro), `:format`, `:documente`, `:pentru-cine`, `:pasi`, `:note`, `:limite`, `draft:faq:evaluare-tipuri`, `-documente`, `-online`, `-durata`, `-diagnostic`, `draft:faq:raport-terapie`, plus `blocker:evaluare-contrasemnatura` = **14** (înlocuiește markerul D32) |

### 2.5 Paginile noi (`services-familie.ts`) — toate draft

| Pagina | Markere |
| --- | --- |
| `/servicii/psihoterapie-copii-adolescenti/` | `draft:copii:intro` (meta, H1, lead, intro), `:format` (punctul deschis 3, „online, în funcție de vârstă”), `:pentru-cine`, `:pasi`, `:note`, `draft:faq:copii-parinti`, `draft:faq:copii-prima-intalnire`, `draft:faq:grupuri`, `blocker:credential-profesor-consilier-scolar` (intro: „…ca Profesor Consilier Școlar”) = **9** |
| `/servicii/consiliere-parinti/` | `draft:parinti:intro`, `:pentru-cine`, `:pasi`, `:note`, `draft:faq:copii-parinti`, `draft:faq:durata` (+ `consiliere-vs-terapie`, S) = **6** |
| `/servicii/dezvoltare-personala/` | `draft:dezvoltare:intro`, `:format` (grupurile), `:pentru-cine`, `:pasi`, `:note`, `draft:faq:grupuri`, `draft:faq:durata`, `draft:faq:pauza` = **8** |

Un text folosit pe mai multe pagini (ex. `draft:faq:durata`) are **același ID** peste tot: Roxana îl aprobă o dată.

### 2.6 `contact.ts`, `faq.ts` (`contactFaqGroups`) → `/contact/`

| Bloc | Tip | Marker |
| --- | --- | --- |
| H1, paragraf, description (ambele variante `isLive`) | S | `contact.texte-lansare` (doar la `isLive`, ca acum) |
| calendarul și e-mailul: v3 le **ascunde** cât sunt `null` (azi se văd `[[URL CALENDAR]]`, `[[EMAIL]]`) | S | `blocker:contact:calendar`, `blocker:contact:email` (vezi Q2) |
| pașii: pasul 01 „…o primă întâlnire, online sau în Brașov.” | U (schimbare nemarcată în v3) | — |
| FAQ în 3 grupuri (13 întrebări; titlurile grupurilor U) | S + B | `draft:faq:durata`, `:pauza`, `:copii-parinti`, `:copii-prima-intalnire`, `:grupuri`, `:evaluare-tipuri`, `:evaluare-online`, `:evaluare-durata`, `:raport-terapie` |

**Total: 11.**

### 2.7 `pricing.ts` → `/tarife/` (ascunsă)

Ruta **nu se generează** cât un `value` e `null` (Î6). Prețurile stau în `commercial` din `site.config.ts` (regula 3: prețurile
sunt publice și rămân în config); textele, în `src/content/tarife.ts`. Fără IBAN, cont sau orice coordonată de plată: rândul
„Plată” rămâne „De completat” până se decide metoda (ex. „transfer bancar”, doar numele metodei).

Markere (pentru când pagina apare): `draft:tarife:intro` (titlu, lead), `:randuri`, `:pachet`, `:politici`, `:cta`,
`blocker:tarife:plata` = **6**. Link-urile din nav și footer apar doar odată cu pagina.

### 2.8 `quiz.ts` → `/chestionar/` (nou)

Insulă Preact, vezi §5. Markerele stau în pagina `.astro`, în jurul insulei (textele din insulă nu sunt în HTML-ul static):
`draft:chestionar:intro` (meta, H1, lead, notele de confidențialitate), `:intrebari` (cele 5, cu răspunsurile),
`:criza-adult`, `:criza-adolescent`, `:criza-copil` (D4, vezi Q4), `:rezultat`, `:format-rezultat` = **7**.
Pentru documentul de aprobare, textele insulei se citesc direct din `src/content/chestionar.ts` (§6).

### 2.9 Ce nu se schimbă

`/blog/` și cele 3 articole (textul v3 e același cu cel din Astro; diferența de structură se verifică la implementare
cu page-compare), `/confidentialitate/` (v3 afișează „De completat” în loc de `[[sediu]]`/`[[politica-confidentialitate]]`;
vezi Q2), `/404`. Markerele lor rămân: 3 secțiuni de urgență din articole, `[[SURSE]]` ×3, `legal.entityName` și politica.

### 2.10 Comune tuturor paginilor (`site.ts`)

- Nav-ul și footer-ul: 6 servicii, cu etichetele din `serviceLinks` („Psihoterapie adulți”, „Psihoterapie copii și adolescenți”,
  „Consiliere pentru părinți”, „Dezvoltare personală și grupuri”, „Evaluare psihologică”, „Consiliere psihologică adulți”), în ordinea
  din „Pentru cine lucrez”. „Tarife” doar când pagina există.
- Footer: aceleași texte; membra COPSI cu corectura D18 (Q1).
- `INSTAGRAM_URL` gol: „pe Instagram” rămâne text simplu (punctul deschis 1).

### 2.11 Totalul

| Pagina | Markere azi | Markere după |
| --- | --- | --- |
| `/` | 20 | 31 |
| `/despre/` | 3 | 7 |
| `/servicii/` | 3 | 9 |
| 4 pagini de serviciu existente | 1 | 19 |
| 3 pagini de serviciu noi | — | 23 |
| `/contact/` | 0 (+2 placeholdere) | 11 |
| `/chestionar/` | — | 7 |
| `/tarife/` | — | 6 (pagina nu se generează) |
| restul | 6 (+5 placeholdere) | 6 (+5) |

ID-uri distincte: ~75 (unele se repetă pe mai multe pagini). Producția rămâne blocată cât există oricare.

## 3. Paginile noi

| Ruta | Sursa | JSON-LD | meta / OG | Sitemap |
| --- | --- | --- | --- | --- |
| `/servicii/psihoterapie-copii-adolescenti/` | `copiiAdolescenti` | `Service` + `FAQPage` + `BreadcrumbList` | title/description din `meta` (unice); OG implicit | da |
| `/servicii/consiliere-parinti/` | `consiliereParinti` | idem | idem | da |
| `/servicii/dezvoltare-personala/` | `dezvoltarePersonala` | idem | idem | da |
| `/chestionar/` | `quiz.ts` | doar `BreadcrumbList` (D17) | `quizMeta` | da (D17), și în `llms.txt`, cu „nu pune un diagnostic” |
| `/tarife/` | `pricing.ts` | `BreadcrumbList` (fără `Offer`: prețurile nu sunt decise) | `pricingMeta` | **nu**, cât e ascunsă (ruta nu există) |

**`Service` în JSON-LD.** Azi `serviceSchema()` pune pe toate serviciile `audience: { suggestedMinAge: 18 }` și un singur canal,
„Ședințe online”. Pentru paginile noi asta ar fi fals. Propun parametri:

- `audience`: adulți → `PeopleAudience` cu `suggestedMinAge: 18` (ca acum); copii și adolescenți → `PeopleAudience` cu
  `suggestedMaxAge: 18` și `audienceType: 'Copii și adolescenți'`; părinți → `audienceType: 'Părinți'`; evaluare → fără limită de vârstă;
  dezvoltare → fără limită de vârstă.
- `availableChannel`: unul pentru fiecare format din `ServiceFormat`. „Online” → `ServiceChannel` cu `serviceUrl`; „Față în față,
  în Brașov, la cerere” → `ServiceChannel` doar cu `name`, **fără** `serviceLocation`, `address` sau `geo` (regula 1).
- `serviceType`: câmp nou în datele serviciului (ex. „Psihoterapie pentru copii și adolescenți (CBT)”), ca `name`/`description`
  să rămână cele din `meta`.
- **Fără** „Profesor Consilier Școlar” în `Person` (nici `hasOccupation`, nici `jobTitle`): regula 8.

## 4. Textele din Astro care DISPAR

| Pagina | Text de azi | Înlocuit de |
| --- | --- | --- |
| `/` | H1 „Nu trebuie să știi exact *ce simți* ca să începi.” | H1-ul Roxanei; o variantă îndulcită („Nu e nevoie să…”) trece pe eticheta fotografiei |
| `/` | kicker „Psihoterapie online, în limba română” | „Psihoterapie CBT, în limba română” |
| `/` | subtitlul „Pentru românii din țară și din diaspora care simt că ceva nu mai e în echilibru și vor să vorbească despre asta în limba lor.” | subtitlul draft (adulți, copii și părinți) |
| `/` | eticheta „„Aici poți veni așa cum ești.”” | „„Nu e nevoie să știi exact ce simți ca să începi.”” |
| `/` | titlul benzii „Terapie care se potrivește vieții tale, oriunde ai fi.” | „Online sau față în față, în ritmul tău.” |
| `/` | butonul „Programează o primă discuție” din banda închisă | doar „Vezi serviciile” (v3 îl scoate: butonul principal e deja în copertă) |
| `/` | butonul principal din invitația de final | link-ul „Scrie-mi un mesaj” |
| `/` | „Text provizoriu: gândul îl scrie Roxana.” ×4 | gândurile draft |
| `/` | gândul „Dor de casă”: „Dorul nu e o slăbiciune. E felul în care inima ține legătura cu ce a lăsat în urmă, și se poate duce mai ușor.” | „…ce a lăsat în urmă. Nu e nevoie să alegi între viața de acolo și cea de aici — poți face loc amândurora.” (draft) |
| `/` | legenda „Roxana Bădilă, despre de ce face meseria asta” | „Roxana Elena Bădilă, despre…” |
| `/`, FAQ | „…în funcție de evoluția ta.” | „…în funcție de evoluția și nevoia ta.” |
| `/despre/` | H1 „Bună, sunt Roxana.” | H1 „Roxana Bădilă — de ce am ales meseria de psiholog”; salutul devine rând separat |
| `/despre/` | „…inclusiv din afara țării; în Brașov, și față în față, la cerere.” | „…inclusiv din afara țării. În Brașov, lucrez și față în față, la cerere.” |
| `/despre/` | „Cred că schimbarea apare dintr-o relație de încredere și dintr-un demers personalizat, în care fiecare pas contează.” | „…de încredere și susținere și dintr-un traseu personalizat…” |
| `/despre/` | „Lucrez doar cu adulți, individual: online sau, în Brașov, față în față, la cerere.” | varianta draft (fără „la cerere”) |
| `/despre/` | title „Despre Roxana Bădilă · …” | „Despre Roxana Elena Bădilă · Psihoterapie CBT online” |
| `/servicii/` | lead-ul „…pentru adulți, de oriunde ai fi — inclusiv din afara țării; față în față în Brașov, la cerere…” | lead-ul draft |
| `/servicii/` | cele 3 carduri (titluri „Psihoterapie individuală adulți” etc. și textele lor) | 6 carduri |
| `/servicii/psihoterapie-individuala/` | H1 „Psihoterapie individuală online pentru adulți”, lead „…— online, în ritmul tău.”, pasul 03 „…online.”, nota „Ședințele au loc online, video.…”, titlul FAQ „Despre psihoterapie individuală (cbt)” | textele v3 |
| `/servicii/evaluare-psihologica/` | **toată pagina** (H1 „Evaluare psihologică clinică online pentru adulți”, „Interviu clinic / Instrumente validate / Interpretare & feedback / Recomandări”, „Evaluarea se realizează online…”, FAQ „Primesc un raport scris?” etc.) | pagina rescrisă |
| `/servicii/consiliere-psihologica/` | H1 „Consiliere psihologică online pentru adulți”, nota „Consilierea se desfășoară online, video.” | textele v3 |
| `/contact/` | „Stabilim împreună o primă întâlnire online.”; textele vizibile `[[URL CALENDAR]]`, `[[EMAIL]] — …` | „…online sau în Brașov.”; rânduri ascunse până la completare |
| nav, footer | „Psihoterapie individuală adulți” | „Psihoterapie adulți” (+ 3 servicii noi) |
| `llms.txt` | „Public: adulți”, lista cu 3 servicii | adulți, copii și adolescenți, părinți; 6 servicii + chestionarul |
| `identity.defaultDescription` | „Psihoterapie individuală online pentru adulți, de oriunde…” | `homeMeta.description` |

## 5. Chestionarul: insulă Preact, `client:load`, doar pe `/chestionar/`

- Componentele `QuizCard`, `QuizQuestion`, `QuizResult`, `QuizCrisis`, `buildResult` portate în `src/components/site/quiz/`;
  textele în `src/content/chestionar.ts` (date pure, din `quiz.ts`).
- **D2:** insula primește pentru servicii doar `{ slug, title }` (nu tot obiectul serviciului). Butoanele sunt `disabled` până la
  hidratare; `<noscript>` cu link spre `/contact/`. Niciun răspuns în URL, `localStorage`, `sessionStorage`, cookie sau rețea.
  Test automat: după parcurgerea chestionarului, storage-ul e gol, URL-ul neschimbat și nicio cerere de rețea nu pleacă.
- **D3:** `QuizCrisis` fără `PhoneLink`: doar „Sună la 112” (`tel:112`) și „Scrie-mi un mesaj”. Mesajul 112 din footer rămâne vizibil sub chestionar.
- **D4:** lista pentru copii primește „Are gânduri de a-și face rău sau vorbește despre asta” (`crisis: true`), cu panoul
  pentru părinte. Textul panoului vorbește despre „un adolescent”: vezi Q4.
- Dovezile din rezultat vin din `cbt.ts` (aceeași sursă ca secțiunea D9), sugestiile de servicii din colecția de servicii, „Un prim pas” din cartonașe.
- Cu JS dezactivat: pagina arată intro-ul, notele și `<noscript>`; nimic nu se trimite.
- Mărime: ținta e insula de ~11 KB gz din D2 (Preact + componentele). Se măsoară.
- Teaserul de pe homepage și link-urile de pe `/servicii/` sunt statice (0 JS).

## 6. Documentul de aprobare pentru Roxana

**Ce e:** o pagină mobil-first, `/dev/aprobari/`, generată la fiecare build din markere. Se generează **doar în afara producției**
(ca `/dev/site/`), deci apare pe preview, cu `noindex`, exclusă din sitemap. Roxana o deschide pe telefon, de pe URL-ul de preview.

**Cum se generează:**

1. `<Provizoriu id="draft:…">…</Provizoriu>` încadrează textul: emite `<!-- [[PROVIZORIU: id]] -->` la început și
   `<!-- [[/PROVIZORIU: id]] -->` la sfârșit. Garda rămâne neschimbată (prinde `[[PROVIZORIU: …]]`). Din componentele Preact,
   aceeași pereche se emite printr-un element `<template>` inert (Preact nu poate scrie comentarii HTML).
2. `scripts/build-aprobari.mjs` rulează după `astro build`: citește `dist/**/*.html`, extrage pentru fiecare marker pagina,
   textul vizibil dintre început și sfârșit și ID-ul; pentru chestionar (insulă) citește textele din `src/content/chestionar.ts`.
   Scrie `dist/dev/aprobari/index.html` și `docs/aprobari-roxana.md` (aceeași listă, versionată, ca să se vadă ce s-a schimbat).
3. Structura: pagina → blocurile ei (ID, textul exact, pe ce alte pagini mai apare) → căsuța „aprob” și un câmp „observații”.
   `blocker:`-ele au o secțiune separată („de confirmat, nu de formulat”): contrasemnătura, citatele, credențiala.
4. Fără server și fără stocare (regula 6 nu e în joc, dar nu are rost să existe una): bifele rămân doar în pagina deschisă.
   Butonul „Copiază răspunsurile” pune în clipboard lista ID → aprobat / observație, pe care Roxana o trimite pe e-mail sau WhatsApp.
5. După aprobare: textul aprobat rămâne, se scoate doar markerul (o modificare pe ID, căutabilă cu grep).

## 7. Ordinea pașilor

| # | Pas | Ce include | Verificări în plus | Efort |
| --- | --- | --- | --- | --- |
| 0 | Infrastructura | `Provizoriu` cu început/sfârșit + varianta `<template>`; `build-aprobari.mjs` + `/dev/aprobari/`; colecția de servicii extinsă (`serviceType`, `format`, `audience`, `uses`, `limits`, `notes` cu link-uri); `serviceSchema` cu parametri; componenta `ServiceFormat`; garda: testul că un marker fără pereche pică | demonstrația pe `/tmp` că garda pică la un `draft:` | 1 zi |
| 1 | Datele comune | `site.config.ts` (`defaultDescription`), nav/footer cu 6 servicii, `llms.txt` (D34 actualizat), D32 scos | page-compare pe toate paginile (diferențele doar nav/footer) | 0,5 zi |
| 2 | Paginile de serviciu | 4 existente + 3 noi, `/servicii/` cu 6 carduri, D9 → `draft:cbt:sectiune` | V6 (JSON-LD `Service`), page-check, Lighthouse | 1,5 zile |
| 3 | `/despre/` | textele A și B, al 4-lea card | regula 8: grep că „Profesor Consilier” nu apare în JSON-LD | 0,5 zi |
| 4 | `/contact/` | FAQ pe grupuri, rândurile ascunse + blockere | `isLive=true` simulat, ca în etapa 2 | 0,5 zi |
| 5 | `/` | coperta (H1 A, fapte, eticheta), „Pentru cine lucrez”, teaserul chestionarului, cartonașele complete (citat, „Un prim pas” ca disclosure în cartonaș, nota de siguranță, disclaimer), banda închisă cu 5 fapte, invitația „Scrie-mi un mesaj” | deck-check extins (6 cartonașe, „Un prim pas” cu tastatura), Lighthouse | 1,5 zile |
| 6 | `/chestionar/` | insula, D2–D4, rezultatul | test de confidențialitate (storage, URL, rețea), tastatură, fără JS, axe pe fiecare pas, Lighthouse | 2 zile |
| 7 | `/tarife/` | pagina și rutele condiționate; prețurile în `commercial` | build cu un preț completat pe `/tmp`: pagina apare, nav/footer o leagă, sitemap-ul o conține; build-ul normal: lipsește | 0,5 zi |
| 8 | Documentul de aprobare, final | generarea pe toate paginile; `docs/aprobari-roxana.md`; raportul etapei | verificările complete; preview | 0,5 zi |

**Total: ~8,5 zile-om.** Commit-uri mici, un paragraf de raport după fiecare pas (`docs/redesign-port-etapa-3.md`). Push pe
`design/redesign-port` (preview-ul se actualizează) doar după ce confirmi planul.

**Verificări la fiecare pas** (aceleași ca în etapa 2): build + toate gărzile; `page-compare` față de etapa 2 (diferențele
permise = exact textele din §2/§4, listate în `permise.json`); `page-check` (320/375/1440, cu și fără JS, cuvinte rupte, axe);
`check-outline`, `check-site-url`, `check-og`, `check-font-coverage`; `astro check` 0 erori; JSON-LD validat (Service per pagină,
fără `address`/`geo`/`LocalBusiness`); producția: numărul de markere = cel din §2.11; **Lighthouse mobil pe paginile noi** și
pe cele schimbate, față de etapa 2 (`lighthouse-final.json`). Homepage-ul crește (Pentru cine lucrez, teaserul, cartonașele
complete): FCP-ul lui e deja peste fereastra TCP (D33); raportez cifra, fără tăieri.

## 8. D34 actualizat

`llms.txt` primește publicul „adulți, copii și adolescenți, părinți” și cele 6 servicii + `/chestionar/` („nu pune un diagnostic”).
Regula D34 se rescrie: în loc de „cât există markere D32”, garda de producție pică dacă `llms.txt` **nu** menționează un public
pentru care există o pagină de serviciu (copii și adolescenți, părinți) sau dacă afirmă „doar”/„exclusiv” pentru adulți.

## 9. Întrebări (doar unde regulile D36 nu spun deja)

| # | Întrebarea | Recomandarea mea |
| --- | --- | --- |
| Q1 | v3 scrie „Membră a Colegiul Psihologilor…” (`/despre/`) și „Membră Colegiul Psihologilor…” (footer). D18 a corectat la „Membră a Colegiului…”. | **Păstrez D18.** E o corectură gramaticală, nu un text; „verbatim” cu greșeala ar fi un pas înapoi pe o pagină de încredere. |
| Q2 | v3 **ascunde** rândurile cu date lipsă (e-mail, calendar, surse, sediu, politica) sau le arată ca „De completat”. Astro le arată ca `[[…]]`, ceea ce blochează producția. | Afișez ca în v3, dar fiecare loc ascuns emite un `blocker:` (ex. `blocker:contact:email`, `blocker:articol-surse:<slug>`). Producția rămâne blocată exact ca acum. |
| Q3 | Markerele existente pe texte pe care v3 le păstrează neschimbate (scrisoarea, interviul, cele 4 fapte „DE VERIFICAT CA FAPT”, secțiunile de urgență din articole). | **Le păstrez.** v3 le-a copiat de pe develop, nu le-a confirmat Roxana. Intră în documentul de aprobare. |
| Q4 | Panoul de criză pentru copil (D4) refolosește textul pentru adolescent, care spune „Când un adolescent are gânduri de a-și face rău…” și „psihiatru pentru copii și adolescenți”. | O variantă `criza-copil`, cu un singur cuvânt schimbat: „Când **copilul tău** are gânduri de a-și face rău…”; restul identic. Draft, marcat `draft:chestionar:criza-copil`. |
| Q5 | Rândurile de format din v3 pentru copii: „Fizic: în Brașov, față în față · Online: în funcție de vârstă”, adică față în față ca regulă. E punctul deschis 3 din CONTENT_NOTES. | Intră ca în v3 (regula C), marcat `draft:copii:format`. Notez în raport că `CLAUDE.md` (regula 1, „online pe primul loc”) va trebui ajustată dacă Roxana confirmă. |

## 10. Ce rămâne neschimbat (de verificat la final)

`isLive = false`; `reviewsApproved: false`; telefonul gol; formularul ascuns; nicio coordonată de plată; nicio adresă, nici
`LocalBusiness` în JSON-LD; „cabinet” doar pe `/confidentialitate/`; fotografiile 2:3 întregi, fiecare o singură dată pe pagină;
noindex pe tot ce nu e producție; CSP fără `style=`.
