# Homepage nou — direcția „revistă + scrisoare + cutia cu emoții”

**Branch:** `design/homepage-editorial`, creat din `develop` (`dc73013`).
**Stare:** implementat cu deciziile tale din §8. Raportul final e în §9–§18. **Nu e făcut merge în `develop`**: aștept decizia ta.

**Pe scurt:**
- homepage-ul nou e construit pe componentele și token-urile proiectului;
- sunt 22 de texte provizorii, marcate invizibil;
- build-ul de **producție pică**, cum ai cerut, iar cel local doar avertizează;
- contrast: zero eșecuri AA reale;
- focus vizibil la 419 opriri; meniul mobil trece toate verificările;
- coperta are **56,6 KB** pe mobil, la dsf 3;
- LCP median pe mobil: **3530 ms**, față de 3303 ms pe `develop` (§14).

Curățenia de pe `main` e în PR-ul [laur2198/roxana-elena-badila#1](https://github.com/laur2198/roxana-elena-badila/pull/1), care așteaptă aprobarea ta.

---

## 0. Fișierele de referință

**Unde erau:** în commitul `da8a16b` („Add files via upload”, 15 dec. 2026, 12:47) de pe **`main`**, la **rădăcina** repo-ului, nu la căile din prompt. `main` nu l-am atins. Am copiat fișierele din `origin/main` pe acest branch, la căile cerute:

| Fișier | Cale pe branch | Măsurat |
| --- | --- | --- |
| `IMG_9806.JPG` | `src/assets/photos/` | 1600×2400, **2:3 exact** (0.6667), sRGB, fără EXIF/GPS, 405 612 B |
| `IMG_9807.JPG` | `src/assets/photos/` | 1600×2400, 2:3 exact, sRGB, fără EXIF/GPS, 332 571 B |
| `IMG_9825.JPG` | `src/assets/photos/` | 1600×2400, 2:3 exact, sRGB, fără EXIF/GPS, 339 496 B. E pentru promptul 3; aici nu se folosește. |
| `homepage-preview.html` | `docs/design/` | 144 de rânduri |
| `Preview-homepage-desktop-mai-putin-roz.png` | `docs/design/` | 1440×3303 |
| `Preview-homepage-mobil-mai-putin-roz.png` | `docs/design/` | 624×7454 |
| `IMG_0064.JPG` | — | **nu există** în niciun branch și nici în istoric ✔ |

**De rezolvat pe `main`, dar nu de mine:** cele 6 fișiere au rămas la rădăcina lui `main`. Push-ul pe `main` a declanșat deploy-ul. Site-ul servit nu s-a schimbat, pentru că fișierele nu sunt în `public/`, dar `main` are acum 3,4 MB de fișiere în afara structurii proiectului. Recomand să le scoți de pe `main` cu un commit separat, ori la următorul merge `develop → main`.

---

## 1. Homepage-ul actual (`src/pages/index.astro`), în ordine

Header-ul (`components/Header.astro`) și footer-ul (`components/Footer.astro`) vin din `layouts/Base.astro` și rămân neschimbate.

| # | Secțiune | Markup | Conținut |
| --- | --- | --- | --- |
| 1 | Hero | `header.hero#top` | eyebrow „Brașov · Ședințe online”; **H1** „Un spațiu sigur, în care *nespusul* își găsește numele.”; lead (psihoterapie individuală CBT, în ritmul tău); 2 butoane: `CTA_LABEL` → /contact, „Vezi serviciile” → /servicii; 3 etichete (Anxietate & stres · Depresie · Ședințe online); casetă-placeholder de portret „[ fotografie portret — de înlocuit ]”; badge „Formare CBT · Master, Univ. Babeș-Bolyai · psiholog clinician sub supervizare” |
| 2 | Despre (rezumat) | `section.sec#despre` | placeholder foto; H2 „Bună, sunt Roxana.”; bio (psiholog clinician sub supervizare, CBT, master UBB, online, Brașov și toată țara); citat „Nu ofer rețete rapide…”; paragraf „Cred că schimbarea…”; buton → /despre |
| 3 | Servicii | `section.sec.sec-alt#servicii` | H2 „Cum te pot ajuta” + intro; 4 carduri → `/servicii/<slug>` (din `SERVICES`, `consts.ts`); buton „Toate serviciile” |
| 4 | Cum lucrez | `section.sec#cum-lucrez` | H2 „Cum decurge un proces de terapie” + intro; 4 pași: Primul contact · Ședința de evaluare · Lucrul propriu-zis · Consolidare & final (array `steps` în `index.astro`) |
| 5 | Blog | `section.sec.sec-alt` | H2 „Articole recente” + intro; ultimele 3 articole din colecția `blog`; buton „Toate articolele” |
| 6 | FAQ | `section.sec#intrebari` + `components/Faq.astro` | H2 „Bine de știut înainte de prima ședință”; 3 întrebări (durată 50 min și frecvență · confidențialitate · eficiența online, din array-ul `faqItems`); buton `CTA_LABEL` |

---

## 2. Maparea pe structura nouă

**Nu șterg nimic fără confirmarea ta.** „Nu mai are loc” înseamnă că propun o mutare.

| Secțiune existentă | Decizie propusă | Detalii |
| --- | --- | --- |
| 1. Hero | **se transformă** în **Copertă** (nou §1) | H1, subtitlul, butonul și eticheta foto sunt noi și provizorii. Caseta-placeholder e înlocuită de `IMG_9806`. Eyebrow-ul „Brașov · Ședințe online” devine linia „Psihoterapie online, în limba română”. **Nu mai au loc:** al doilea buton („Vezi serviciile”), cele 3 etichete și badge-ul „Formare CBT…”. Informația din badge există deja pe /despre (cardul de formare); serviciile rămân în meniu. |
| 2. Despre (rezumat) | **se transformă** în **Despre, ca într-un interviu** (nou §5) | Bio-ul, citatul „Nu ofer rețete rapide…” și paragraful „Cred că schimbarea…” există **identic, cuvânt cu cuvânt,** pe `/despre` (`despre.astro:39-42`), deci nu se pierde nimic. Butonul spre /despre devine link-ul „Povestea mea →”. |
| 3. Servicii | **nu mai are loc pe homepage** | Toate cele 4 pagini de serviciu rămân accesibile din meniu (dropdown-ul „Servicii”), din footer și din `/servicii`. Nicio pagină nu rămâne fără link-uri interne. Pierderea reală: link-urile contextuale din corpul homepage-ului. |
| 4. Cum lucrez (4 pași) | **se mută** pe `/servicii` (index), sub carduri | Blocul nou „Cum lucrăm” are alt conținut (online, limbă, fus orar, durată), nu pașii procesului. Paginile de serviciu au deja pașii lor proprii (`service.how`). |
| 5. Blog (3 articole) | **nu mai are loc pe homepage** | `/blog` rămâne în meniu și în footer. Propun ca, la promptul cu interacțiunea, link-urile de pe cartonașe să ducă spre articole, în locul acestei liste. |
| 6. FAQ (3 întrebări) | **se mută** pe `/contact` | Pagina e acum doar un bloc provizoriu de 3 rânduri, iar întrebările sunt exact cele pe care și le pune cineva înainte să scrie. Nu există `FAQPage` în JSON-LD-ul homepage-ului (§5), deci mutarea nu atinge datele structurate. |
| — | **nou:** Scrisoarea (§2), Cutia cu emoții (§3), Cum lucrăm (§4) | — |
| Footer | **se păstrează** | neschimbat |

---

## 3. `src/site.config.ts`: ce există și ce folosesc

| Câmp | Valoare | Folosit pentru |
| --- | --- | --- |
| `identity.name` | „Roxana Elena Bădilă” | — |
| `identity.jobTitle` | „Psiholog clinician (sub supervizare) & Psihoterapeut CBT” | **vezi decizia D2**: nu conține textul cerut |
| `identity.subtitle` | „Psiholog · Psihoterapeut CBT” | (header, neschimbat) |
| `booking.calendarUrl` | **`'[[URL CALENDAR]]'`**, placeholder | butonul principal (decizia D3) |
| `commercial.sessionDurationMin` | **50** | „50 de minute”, din config ✔ |
| `commercial.sessionPrice*` | `null` | — (nu există pagină de tarife, decizia D4) |
| `professional.copsiCode`, `attestationNumber`, `supervisor` | `[[…]]` | **nu le folosesc** (regula 8 din CLAUDE.md) |
| `professional.copsiMembership` | „Colegiul Psihologilor din România (COPSI)” | — |
| date legale (formă juridică, CIF etc.) | **nu există în config** | — |
| `CTA_LABEL` | `isLive ? 'Programează o ședință' : 'Cum luăm legătura'` | decizia D3 |

---

## 4. Garda de build și marker-ul de placeholder

`scripts/check-placeholders.mjs` rulează după `astro build` și scanează `dist/` (`.html`, `.txt`, `.xml`, `.json`, `.md`), rând cu rând:

- **Tipare blocante MEREU:** `/\[\[[^\]\n]*\]\]/g`, adică orice `[[…]]` pe un singur rând, fără `]` în interior („placeholder necompletat”). Plus tiparele „cabinet”, GEO, sedilă etc.
- **Tipare blocante doar cu `isLive === true`:** „[ fotografie”, „de înlocuit”, „de completat”, „Programările se deschid în curând”.
- Build-ul se poate ocoli intenționat cu `ALLOW_PLACEHOLDERS=1`.

**Marker-ul care face build-ul să pice acum, cu `isLive = false`, este `[[…]]`.** Pe el îl folosesc pentru toate textele provizorii (decizia D1). Garda listează fiecare apariție cu `fișier:linie`, potrivirea și contextul.

---

## 5. Datele structurate și meta pe homepage (raportez, nu modific)

**Meta:**
- `<title>`: „Roxana Elena Bădilă · Psiholog & Psihoterapeut CBT online”;
- `description`: `identity.defaultDescription`;
- `canonical`: `https://laur2198.github.io/roxana-elena-badila/`;
- `robots`: `noindex, nofollow` (`isLive = false`);
- OG/Twitter: titlu, descriere, `og-default.png`, `og:locale ro_RO`;
- `theme-color #FAF7F2`.

**JSON-LD:** un singur `@graph`, emis global de `Base.astro`. `index.astro` nu adaugă `extraSchema`.
- `WebSite`: `@id #website`, `inLanguage ro-RO`, `publisher → #roxana`;
- `Person`: `@id #roxana`;
  - `jobTitle` = `identity.jobTitle`;
  - `image` = **`og-default.png`**;
  - `alumniOf` UBB;
  - `knowsAbout` [CBT, Psihologie clinică, Anxietate, Depresie];
  - `memberOf` COPSI;
  - `hasOccupation`.

Când portretul real va fi publicat, `Person.image` ar trebui să indice spre el. Asta e pentru un task separat, pentru că aici datele structurate nu se schimbă.

**Titluri azi:** 1 × H1 · 5 × H2.

---

## 6. Diferențe între machetă și regulile proiectului (nu le preiau)

| În machetă | De ce nu |
| --- | --- |
| „· **atestat COPSI**” în titulatura de copertă | CLAUDE.md regula 8: credențialele nu se afirmă până nu sunt verificate. `copsiCode` și `attestationNumber` sunt încă `[[…]]`. |
| footer: „Bădilă Roxana-Elena · **Cabinet** Individual de Psihologie · Politica de confidențialitate” | Footer-ul rămâne cel existent, cum cere promptul. „Cabinet” intră și sub regula 1 din CLAUDE.md. Forma juridică „CIP” e altceva decât un sediu, dar textul ar trebui formulat cu grijă, și **nu e în config**. |
| nav: „Despre · Cum lucrăm · Articole · Programează” | Header-ul rămâne neschimbat. |
| `IMG_0064` / `bw.jpg` alb-negru, decupaj 4/5 pe mobil | Înlocuit de modificările tale: doar poze color, întregi, 2:3. |
| `em` pe „cartonaș” în H2 | Promptul spune: un singur accent pe pagină. |
| notițe vizibile „Text provizoriu: …” | Decizia D1. |

---

## 7. Decizii propuse la inventar (pentru istoric; varianta aplicată e în §8)

**D1 — Cum marchez textele provizorii.** `[[…]]` e blocant **mereu**. Asta înseamnă:
- `npm run build` pică pe acest branch **și pe `develop` după merge**, până când Roxana înlocuiește textele;
- orice lucru între timp se face cu `ALLOW_PLACEHOLDERS=1`.

E exact comportamentul cerut, dar are consecința de mai sus.

**Recomandare:** marker invizibil, într-un comentariu HTML lângă fiecare text: `<!-- [[PROVIZORIU: hero.h1]] -->`, generat de o componentă mică `<Provizoriu id="…">`. Garda îl prinde, iar vizitatorul nu vede paranteze. Varianta vizibilă, `[[Nu trebuie…]]` direct în text, ar strica și capturile, și comparația cu macheta.

> **Actualizare 15.12.2026 — titulatura e verificată.** Registrul Unic COPSI (versiunea
> 09.12.2026): atestat 34335; Psihologie clinică — practicant, în supervizare; Psihoterapie
> cognitiv-comportamentală — practicant, în supervizare. **„CBT” e confirmat, dar doar împreună
> cu „în supervizare”.** Formularea „fără CBT până confirmă Roxana” de mai jos nu mai e valabilă.
> `jobTitle` a fost înlocuit de `identity.credentialShort`; textele din tabel au fost aliniate.
> Starea curentă: [docs/prelansare.md](prelansare.md).

**D2 — Titulatura.** Promptul cere ca titulatura din config să conțină **„psiholog clinician și psihoterapeut în supervizare”**. Config-ul are **„Psiholog clinician (sub supervizare) & Psihoterapeut CBT”**. **Nu sunt aceeași afirmație:**
- config-ul spune că **psihologul clinician** e sub supervizare, iar formarea de psihoterapeut CBT e încheiată;
- promptul spune că **psihoterapeutul** e în supervizare.

E o afirmație profesională (regula 8), deci n-o aleg eu. În plus, `jobTitle` alimentează `Person.jobTitle` din JSON-LD, care în acest task nu se schimbă.

**Recomandare:** adaug un câmp nou, `identity.credentialLine`, folosit doar pe copertă și marcat `[[…]]` până confirmă Roxana formularea exactă. `jobTitle` rămâne neatins. Spune-mi formularea, dacă o ai confirmată.

**D3 — Butonul principal.** Link-ul din config e `[[URL CALENDAR]]`, deci butonul ar avea `href="[[URL CALENDAR]]"`, garda l-ar prinde (corect), iar până atunci link-ul ar fi nefuncțional. În plus, proiectul are o regulă explicită (`CTA_LABEL`): cât timp `isLive = false`, butoanele **nu promit o programare**, pentru că încă nu există canal de contact. „Programează o primă discuție” încalcă regula asta.

**Recomandare:** `href = booking.calendarUrl` și eticheta din prompt, **ambele marcate provizoriu**. Garda blochează lansarea până când există calendarul real, deci promisiunea nu poate ajunge în producție neacoperită. Alternativa: `CTA_LABEL` → /contact până la lansare.

**D4 — „Vezi tarife și programări”.** Nu există pagină de tarife (`/preturi` e doar menționat într-un comentariu din config), iar prețurile sunt `null`. **Recomandare:** link spre `/contact`, cu eticheta marcată provizoriu, până apare pagina de tarife.

**D5 — Afirmații din blocul „Cum lucrăm”.** Textele din machetă conțin afirmații de fapt, nu doar de ton:
- „pe o **platformă video securizată**”;
- „programarea **se ajustează singură**” la fusul orar: presupune un sistem de programare care face conversia;
- „Prima discuție e una de cunoaștere, **fără obligații**”: condiție comercială.

Le preiau ca provizorii și le pun în lista pentru Roxana cu nota „de verificat ca fapt”. „50 de minute” vine din config, deci nu e provizoriu.

**D6 — Conținutul care pleacă de pe homepage** (§2): pașii „Cum decurge” se mută pe `/servicii`, FAQ-ul pe `/contact`, iar Servicii și Blog rămân doar în meniu și footer. **Confirmi mutările, sau vrei altă destinație?** Mutarea pe alte pagini o fac în acest task numai dacă o confirmi; altfel deschid un task separat.

**D7 — Ierarhia titlurilor.** Scrisoarea și secțiunea „Despre” nu au titlu în machetă. Fără titlu, outline-ul ar fi H1 → H2 (cartonașe) → H2 (Cum lucrăm), iar cele două secțiuni ar rămâne fără nume pentru cititoarele de ecran. **Recomandare:** câte un H2 vizibil doar pentru screen reader:
- „O scrisoare de la Roxana”;
- „Despre Roxana”.

Cartonașele și cele 4 coloane din „Cum lucrăm” primesc H3.

**D8 — Consecințele raportului 2:3** (doar ca să le știi; nu cer altă decizie):
- la 390px, coperta are 342×513px, deci H1-ul începe la ~600px, sub pliu pe majoritatea telefoanelor;
- `IMG_9807` e o poză în picioare, întreagă: la 390px, fața ocupă puțin din cadru;
- eticheta „Aici poți veni așa cum ești.” **acoperă** colțul dreapta-jos al copertei; nu o decupează.

**D9 — Mrs Saint Delafield:** `@fontsource/mrs-saint-delafield@5.3.1`, subset latin, self-hosted, încărcat doar pe homepage. Verific că are glifele pentru „Roxana” și raportez greutatea. Componenta `<Semnatura>` primește un `svg` (prop) sau un slot care înlocuiește textul. Semnătura are `aria-hidden`, iar „Roxana” e text pentru screen reader.

**D10 — Datele cartonașelor:** o colecție Astro `emotii` cu `file('src/content/emotii.json')` și schemă zod în `content.config.ts`: `id`, `ordine`, `numar`, `titlu`, `gand`, `link`, `placeholder: true`. E tiparul proiectului, adică același ca la colecția `blog`. Link-urile provizorii primesc marker `[[…]]`.

**D11 — Observație, fără acțiune:** în `IMG_9806` (copertă) și `IMG_9825` se vede ambalajul unui produs comercial, cu textul **„The Box of Emotions”**. Secțiunea „Cutia cu emoții” îl reflectă direct. Dacă nu e un parteneriat asumat, merită o verificare înainte de lansare: pare o asociere de marcă.

---

## 8. Deciziile tale (aplicate)

| # | Decizie | Cum am aplicat-o |
| --- | --- | --- |
| D1 | marker invizibil | componenta `<Provizoriu id="…" />` emite `<!-- [[PROVIZORIU: id]] -->` imediat înaintea textului |
| D2 | titulatura | `identity.credentialLine` (nou) și `identity.jobTitle` = **„Psiholog clinician în supervizare și psihoterapeut în supervizare”**, ambele în lista `PROVISIONAL` din config. Fără „CBT” și fără „atestat COPSI”. Locurile unde mai apare titulatura sunt în §15. |
| D3 | butonul principal | „Programează o primă discuție”, `href = booking.calendarUrl` (`[[URL CALENDAR]]`), marcat provizoriu |
| Gardă | pică doar în producție | §12 |
| D4 | „Vezi tarife și programări” | → `/contact`, marcat provizoriu |
| D5 | cele 3 afirmații din „Cum lucrăm” | toate marcate „DE VERIFICAT CA FAPT” |
| D6 | FAQ, articole, servicii, pași | FAQ: primele 4 întrebări + „Toate întrebările →” (`/contact#intrebari`). „Din articole”: 3 carduri text + „Toate articolele →”. „Vezi serviciile →” în „Cum lucrăm”. **Pașii „Cum decurge” → `/contact`**, deasupra locului pentru formular. |
| D7 | H2 doar pentru screen reader | „O scrisoare de la Roxana”, „Despre Roxana” |
| D11 | fără „Cutia cu emoții” în textul public | titlul e „Trage un cartonaș.”; „cutia cu emoții” apare doar în nume interne (`CutiaEmotii.astro`, `emotii.json`, comentarii) |
| Curățenie `main` | branch `chore/cleanup-main-root` din `main`, un singur commit (`f4aced3`, 6 ștergeri), PR | [laur2198/roxana-elena-badila#1](https://github.com/laur2198/roxana-elena-badila/pull/1), nu e făcut merge |

---

## 9. Fișiere create și modificate

**Create:**

| Fișier | Rol |
| --- | --- |
| `src/components/home/Coperta.astro` | coperta: H1, subtitlu, buton, titulatură, portret `<Picture>` |
| `src/components/home/Scrisoare.astro` | scrisoarea |
| `src/components/home/Semnatura.astro` | semnătura: prop `svg` sau slot pentru SVG-ul real; `aria-hidden` + `.sr-only` „Roxana” |
| `src/components/home/CutiaEmotii.astro` | „Trage un cartonaș.”: grid static din colecția `emotii` |
| `src/components/home/CumLucram.astro` | blocul închis la culoare |
| `src/components/home/Interviu.astro` | „Despre”: citat + poza color `IMG_9807` |
| `src/components/home/IntrebariFrecvente.astro` | primele 4 întrebări generale |
| `src/components/home/DinArticole.astro` | ultimele 3 articole, doar text |
| `src/components/Provizoriu.astro` | marker-ul de text provizoriu |
| `src/content/emotii.json` | cele 5 cartonașe (`id`, `ordine`, `numar`, `titlu`, `gand`, `link`, `placeholder: true`) |
| `src/lib/proces.ts` | `STEPS` (pașii, mutați de pe homepage) și `FAQ_GENERAL` (5 întrebări existente) |
| `src/styles/home.css` | stilurile homepage-ului, importate doar de `index.astro` |
| `src/styles/signature.css` | `@font-face` pentru semnătură, importat doar de `Semnatura.astro` |
| `src/assets/fonts/signature-latin.woff2` | Mrs Saint Delafield, subset latin, 18 812 B (OFL-1.1) |
| `src/assets/photos/IMG_9806.JPG`, `IMG_9807.JPG`, `IMG_9825.JPG`, `docs/design/*` | copiate din `main` (§0). `IMG_9825` nu e folosită încă. |
| `docs/homepage-editorial/*` | capturi, comparații, scripturile de verificare și output-urile lor |

**Modificate:**

| Fișier | Schimbare |
| --- | --- |
| `src/pages/index.astro` | rescris: 7 componente, în ordinea din prompt, plus FAQ și articole |
| `src/pages/contact.astro` | + „Cum decurge” (4 pași) + „Întrebări frecvente” (`#intrebari`, 5 întrebări) |
| `src/site.config.ts` | `credentialLine` (nou), `jobTitle` (nou, provizoriu), lista `PROVISIONAL` |
| `src/layouts/Base.astro` | emite câte un marker pentru fiecare câmp din `PROVISIONAL`, pe toate paginile (alimentează JSON-LD-ul global) |
| `src/content.config.ts` | colecția `emotii` (`file()` + schemă zod) |
| `src/styles/tokens.css` | `--fs-display` (46 → 104px) + `--lh-display .98` + `--ls-display -.02em`; `--fs-letter`, `--fs-band-h2`, `--fs-quote`, `--fs-signature`; `--sand #EFEBE3`; `--c-card-border #E4E0D8`; `--c-band-line`; `--radius-photo 4px` |
| `src/styles/global.css` | `.sr-only`; `.step-h` (h3 în pașii de pe `/contact`) |
| `scripts/check-placeholders.mjs` | `[[…]]` blochează doar în producție (§12) |
| `scripts/build-fonts.py` | + semnătura (cu verificarea glifelor din „Roxana”); instanța italică devine **deterministă**: `head.modified` fixat, `recalcTimestamp=False`. Fișierele italice commitate rămân neschimbate. |
| `CLAUDE.md` | descrierea gărzii și a marker-ului `<Provizoriu>` |
| `package.json` | devDependency `@fontsource/mrs-saint-delafield@5.3.1` |

---

## 10. Texte provizorii, pentru Roxana

Fiecare text are marker în `dist/`. Build-ul de producție pică până când toate sunt înlocuite și marker-ele scoase.

| # | Fișier | Marker | Text |
| --- | --- | --- | --- |
| 1 | `src/site.config.ts` → `identity.jobTitle` | `config identity.jobTitle` | „Psiholog clinician în supervizare și psihoterapeut în supervizare” (JSON-LD `Person.jobTitle`, `hasOccupation`, `llms.txt`) |
| 2 | `src/site.config.ts` → `identity.credentialLine` | `config identity.credentialLine` | aceeași formulare, pe copertă |
| 3 | `Coperta.astro` | `home.coperta.h1` | „Nu trebuie să știi exact *ce simți* ca să începi.” |
| 4 | `Coperta.astro` | `home.coperta.subtitlu` | „Pentru românii din țară și din diaspora care simt că ceva nu mai e în echilibru și vor să vorbească despre asta în limba lor.” |
| 5 | `Coperta.astro` | `home.coperta.buton` + `[[URL CALENDAR]]` | „Programează o primă discuție” → `booking.calendarUrl` |
| 6 | `Coperta.astro` | `home.coperta.eticheta-foto` | „„Aici poți veni așa cum ești.”” |
| 7 | `Scrisoare.astro` | `home.scrisoare.paragraf-1` | „nu e nevoie să ai o problemă „destul de mare” ca să-ți fie greu. Uneori e doar o oboseală care nu trece, un dor fără nume sau senzația că vorbești cu toată lumea, dar nu cu tine.” |
| 8 | `Scrisoare.astro` | `home.scrisoare.paragraf-2` | „În ședințele noastre nu te grăbește nimeni. Căutăm împreună cuvintele, în ritmul tău.” |
| 9 | `Scrisoare.astro` | `home.scrisoare.semnatura` | semnătura în fontul provizoriu, de înlocuit cu SVG-ul real |
| 10 | `CutiaEmotii.astro` | `home.cartonase.intro` | „Alege ce seamănă cel mai mult cu ce trăiești acum. Pe spate găsești un gând de la mine și un prim pas.” |
| 11–15 | `src/content/emotii.json` | `emotii.json <id>` + `[[LINK cartonaș: …]]` | 5 cartonașe: titluri (Dor de casă, Copleșire, Nopți fără somn, Un gol pe care nu-l pot numi, Nu sunt destul), gânduri (unul complet, 4 „Text provizoriu: gândul îl scrie Roxana.”), 5 link-uri |
| 16 | `CumLucram.astro` | `home.cum-lucram.online` **DE VERIFICAT CA FAPT** | „Pe o platformă video securizată, de acasă.” |
| 17 | `CumLucram.astro` | `home.cum-lucram.in-romana` | „Pentru că emoțiile se spun mai ușor în limba maternă.” |
| 18 | `CumLucram.astro` | `home.cum-lucram.fus-orar` **DE VERIFICAT CA FAPT** | „Germania, Italia, UK sau România: programarea se ajustează singură.” |
| 19 | `CumLucram.astro` | `home.cum-lucram.durata` **DE VERIFICAT CA FAPT** | „Prima discuție e una de cunoaștere, fără obligații.” (titlul „50 de minute” vine din config, nu e provizoriu) |
| 20 | `CumLucram.astro` | `home.cum-lucram.buton` | „Vezi tarife și programări” → `/contact`, provizoriu până există pagina de tarife |
| 21 | `Interviu.astro` | `home.interviu.citat` | „„Terapia nu înseamnă să fii reparat. Înseamnă să fii, în sfârșit, ascultat.”” |
| 22 | `Interviu.astro` | `home.interviu.paragraf` | „Lucrez online cu oameni din România și din diaspora. Practic psihoterapia în supervizare, adică munca mea e discutată periodic cu un psiholog cu experiență.” |

**Nu sunt marcate ca provizorii** (le-am scris eu; Roxana poate să le verifice):
- textele alternative ale pozelor: „Roxana Elena Bădilă, zâmbind, cu un caiet roz în mâini” și „…, în picioare, zâmbind”;
- titlurile pentru screen reader: „O scrisoare de la Roxana”, „Despre Roxana”;
- „Roxana Bădilă, despre de ce face meseria asta” și „Psihoterapie online, în limba română”, ambele din prompt.

---

## 11. Măsurători

### 11.1 Outline (identic la 390px și 1440px): **un singur H1** ✔

```
H1 Nu trebuie să știi exact ce simți ca să începi.
  H2 O scrisoare de la Roxana            [sr-only]
  H2 Trage un cartonaș.
    H3 Dor de casă · Copleșire · Nopți fără somn · Un gol pe care nu-l pot numi · Nu sunt destul
  H2 Terapie care se potrivește vieții tale, oriunde ai fi.
    H3 Online · În română · În fusul tău orar · 50 de minute
  H2 Despre Roxana                       [sr-only]
  H2 Întrebări frecvente
  H2 Din articole
    H3 (cele 3 articole)
        H5 Navigare · Servicii · Contact  [footer]
```

Saltul H3 → H5 e în **footer-ul existent**, neschimbat, cum cere promptul. E o problemă veche; o notez pentru un task separat.

### 11.2 Valori calculate (`getComputedStyle`)

| | 390px | 1440px |
| --- | --- | --- |
| H1 (`--fs-display`) | **52.28px** / 51.23px | **104px** / 101.92px |
| body | 18px / 29.7px | 19px / 31.35px |
| scrisoarea, car./rând (34em) | 41.8 | 74.9 |

Coloana scrisorii are `34em`, cum cere promptul, deci la 1440px are ~75 de caractere pe rând, peste ținta `--measure` de 70. Am păstrat valoarea din prompt.

### 11.3 Regulile de culoare (verificate pe DOM, la ambele lățimi)

| Regulă | Rezultat |
| --- | --- |
| Fucsia ca text doar pe `em`-ul din H1, semnătură și link-uri | `em` ×1 · `span.semnatura-vizual` ×1 · `a.carton-link` ×1 · „Povestea mea →” ×1 · `a.link-sageata` ×2 ✔ |
| Fucsia ca fundal doar pe butoane | `a.btn` (copertă, „Cum lucrăm”, header) ✔ |
| Fără secțiuni roz pal sau fucsia | **0** ✔. Fundalurile: copertă `--bg` · scrisoare alb · cartonașe `--bg` · „Cum lucrăm” `--text` · interviu `--bg` · FAQ alb · articole `--bg` · footer `--text` |
| `--sage` niciodată ca text | **0** elemente ✔ (`--sage` apare doar în linia de pe copertă și în cercurile de pe cartonașe) |
| Link-uri pe `--sage-light` / `--sand` → `--accent-hover` | `--link: var(--accent-hover)` pe cartonașele sage și sand, plus pe cartonașul deschis, cum cere promptul. Acum singurul link de pe cartonașe e pe cel deschis (alb): `#A3175F` pe alb, 7.38 ✔ |

### 11.4 Poze: întregi, raport 2:3

| Poză | 390px | 1440px | Raport cadru / fișier | Decupat |
| --- | --- | --- | --- | --- |
| Coperta `IMG_9806` | 342×513 | 459×688 | 0.6667 / 0.6667 | **nu** |
| Interviu `IMG_9807` | 342×513 | 379×568 | 0.6667 / 0.6667 | **nu** |

`object-fit: cover` pe un cadru cu același raport ca fișierul nu taie nimic. Capturile de la §16 confirmă. Pe niciuna nu e aplicat `filter` (`filter: none`), deci ambele sunt color.

### 11.5 Derulare orizontală la 360px

`innerWidth = 360`, `documentElement.scrollWidth = 360`, `body.scrollWidth = 360`, iar niciun element nu depășește marginea dreaptă ✔. Eticheta de pe copertă iese cu 8px peste poză, dar rămâne în gutieră (24px).

---

## 12. Garda de build: producție vs. rest

**Regula:** `[[…]]` blochează **doar în producție**. Producție înseamnă `CF_PAGES_BRANCH=main`, sau workflow-ul de deploy din GitHub Actions (`GITHUB_WORKFLOW` conține „deploy”), sau `PRODUCTION_BUILD=1`. Am inclus și GitHub Actions pentru că **deploy-ul real al proiectului e acolo**, nu pe Cloudflare (§0 din raportul de tipografie). Workflow-ul permite și rulare manuală de pe orice branch, deci orice rulare a lui e tratată ca producție. **Toate celelalte reguli** (cabinet, GEO, sedile, contacte false) blochează în continuare **peste tot**.

| Caz | Comandă | Exit | Rezultat |
| --- | --- | --- | --- |
| local | `npm run build` | **0** | `build: neproducție — local / preview` · `⚠ 50 placeholder(e) … AVERTISMENT` · `fără erori blocante` |
| producție CF | `CF_PAGES_BRANCH=main npm run build` | **1** | `build: PRODUCȚIE — CF_PAGES_BRANCH=main` · `50 problem(e) găsite` · `Build oprit.` |
| producție GitHub | `GITHUB_ACTIONS=true GITHUB_WORKFLOW="Deploy to GitHub Pages" GITHUB_REF_NAME=main npm run check` | **1** | `build: PRODUCȚIE — GitHub Actions: Deploy to GitHub Pages (main)` · `Build oprit.` |
| preview CF | `CF_PAGES_BRANCH=design/homepage-editorial npm run check` | **0** | `neproducție … (CF_PAGES_BRANCH=design/homepage-editorial)` · avertisment |
| regulă dură în neproducție | `dist/` copiat + „la cabinet” injectat | **1** | `1 problem(e)` · `afirmă un cabinet fizic (nu există)`, iar cele 50 de placeholdere apar doar ca avertisment |

Output-ul complet al build-ului de producție, cu fiecare placeholder (fișier:linie, potrivire, context), e în `docs/homepage-editorial/build-productie.txt`. Cel local e în `build-local.txt`.

**De ce 50 de potriviri pentru 22 de texte:** cele 2 marker-e de config apar pe fiecare dintre cele 14 pagini (28), iar homepage-ul are 22 de marker-e proprii.

---

## 13. Contrast WCAG (toate cele 14 pagini, la 390px și 1440px)

Perechile noi sau relevante pentru homepage:

| Text | Fundal | Raport | AA |
| --- | --- | --- | --- |
| alb (`#FFFFFF`) | `#2F4A3A` (Cum lucrăm, titluri) | **9.72** | ✔ |
| `#E9EFE9` (textul coloanelor) | `#2F4A3A` | 8.32 | ✔ |
| `--text` | `--sand #EFEBE3` (titlu de cartonaș) | **8.17** | ✔ |
| `--ink-soft` | `--sand` (numărul cartonașului) | 5.83 | ✔ |
| `--ink-soft` | `--sage-light` (numărul cartonașului) | 5.65 | ✔ |
| `--accent-hover` | alb (link pe cartonașul deschis) | 7.38 | ✔ |
| `--accent` | `--bg` (Povestea mea, Toate articolele) | 5.02 | ✔ |
| `--accent` | alb (Toate întrebările, semnătura) | 5.37 | ✔ |
| alb | `--accent` (butoane) | 5.37 | ✔ |
| alb (link „Vezi serviciile →”) | `#2F4A3A` | 9.72 | ✔ |
| `--text` | `--bg` (eticheta de pe poză) | 9.09 | ✔ |

Hover, calculat separat: `.link-alb:hover` `#E9EFE9` pe `#2F4A3A` 8.32 · `.articol-card:hover h3` `--accent` pe `--bg` 5.02 ✔.

**Un singur ✘ în tot site-ul:** `#2F4A3A` pe `#9FB3A4` (`span.av`, inițialele autorului din articole). E falsul pozitiv documentat în raportul de tipografie, §13: metoda testează capetele gradientului, iar măsurat exact sub text dă 4.91 ✔. Pe homepage nu mai există.

---

## 14. Imagini, greutate și LCP

**Servit efectiv** (Chromium, din rețea, AVIF ales din `<picture>`):

| Viewport | Coperta `IMG_9806` | Interviu `IMG_9807` |
| --- | --- | --- |
| 390px, dsf 3 | avif 1080w · **56 600 B** ✔ (≤ 250 KB) | avif 1080w · 41 494 B |
| 390px, dsf 2 | avif 768w · 35 487 B | avif 768w · 25 929 B |
| 1440px, dsf 1 | avif 480w · 19 401 B | avif 480w · 14 492 B |
| 1440px, dsf 2 | avif 1080w · 56 600 B | avif 1080w · 41 494 B |

**Fișiere generate** (`astro:assets`, `quality={70}`), pentru coperta. Interviul are proporții similare.

| Lățime | avif | webp | jpg (fallback `<img>`) |
| --- | --- | --- | --- |
| 480 | 19 401 | 14 052 | 24 911 |
| 768 | 35 487 | 26 312 | 50 382 |
| 1080 | 56 600 | 42 558 | 86 698 |
| 1440 | 86 105 | 64 042 | 140 024 |
| 1600 | 115 800 | 78 052 | 168 128 |

- **Calitatea 70 e o abatere.** La calitatea implicită (avif ~50), avif-ul de 1080w avea 25 744 B, dar fața era vizibil netezită (pielea uniformizată, detaliul părului pierdut). Am comparat cu zoom pe crop, față de original. Am ridicat calitatea la 70 și coperta are tot 56,6 KB, mult sub ținta de 250 KB.
- **La aceeași valoare de `quality`, webp iese mai mic decât avif.** Scalele de calitate nu sunt echivalente între formate. Browserul alege avif, pentru că e primul `<source>`.
- **1600w apare în plus față de cele 4 lățimi cerute.** Astro adaugă lățimea originală pentru `src`-ul de fallback. Tot Astro copiază și originalul `.JPG` în `dist/_astro/`, dar niciun element HTML nu îl referă.
- Coperta are `loading="eager"` și `fetchpriority="high"`; interviul are `loading="lazy"`.

**LCP pe mobil**: Lighthouse 12.8.2, preset mobil implicit (simulat), 3 rulări, mediana, același server local fără compresie:

| | LCP (3 rulări) | **Median LCP** | FCP median | CLS | Element LCP | Total transferat |
| --- | --- | --- | --- | --- | --- | --- |
| `develop` | 3305 / 3303 / 3303 | **3303 ms** | 2553 ms | 0 | `p.lead` (hero vechi) | 390 663 B |
| homepage nou | 3604 / 3530 / 3529 | **3530 ms** | 2703 ms | 0 | `img.foto-2x3` (portretul) | 479 182 B |

Fonturile pe homepage-ul nou: 7 fișiere, 360 462 B. Pe `develop` erau 341 455 B. Diferența, +19 007 B, e semnătura. Italicul latin-ext se încarcă pentru că „ce sim**ț**i” conține ț. Lighthouse a descărcat și poza din interviu, deși are `loading="lazy"`: pragul de distanță al Chrome pentru imaginile lazy e mare pe conexiunile lente. Valorile sunt locale și simulate; referința reală vine din datele de teren, după lansare.

---

## 15. Unde apare titulatura în site (pentru confirmarea Roxanei)

> **Actualizare 15.12.2026 — titulatura e verificată.** Registrul Unic COPSI (versiunea
> 09.12.2026): atestat 34335; Psihologie clinică — practicant, în supervizare; Psihoterapie
> cognitiv-comportamentală — practicant, în supervizare. **„CBT” e confirmat, dar doar împreună
> cu „în supervizare”.** Formularea „fără CBT până confirmă Roxana” de mai jos nu mai e valabilă.
> `jobTitle` a fost înlocuit de `identity.credentialShort`; textele din tabel au fost aliniate.
> Starea curentă: [docs/prelansare.md](prelansare.md).

| Loc | Text actual | Schimbat aici? |
| --- | --- | --- |
| `site.config.ts` `identity.jobTitle` → JSON-LD `Person.jobTitle` și `hasOccupation.name` (toate paginile), `llms.txt` („Profesie:”) | „Psiholog clinician în supervizare și psihoterapeut în supervizare” | **da, provizoriu** |
| `site.config.ts` `identity.credentialLine` → coperta homepage-ului | idem | **da, nou, provizoriu** |
| `site.config.ts` `identity.subtitle` → **header** (sub nume, pe toate paginile) și **footer** | „Psiholog · Psihoterapeut CBT” | nu: conține „CBT” și nu spune „în supervizare” |
| `site.config.ts` `identity.defaultTitle` → `<title>` / `og:title` / `twitter:title` pe homepage | „Roxana Elena Bădilă · Psiholog & Psihoterapeut CBT online” | nu (meta) |
| `site.config.ts` `identity.defaultDescription` → meta description | „…în terapie cognitiv-comportamentală (CBT).” (metoda, nu titulatura) | nu (meta) |
| `public/images/og-default.png` (imaginea OG a tuturor paginilor) | text în imagine: „PSIHOLOG · PSIHOTERAPEUT CBT” | nu |
| `src/lib/schema.ts` `occupationalCategory` | „Psiholog / Psihoterapeut” | nu (JSON-LD) |
| `src/pages/llms.txt.ts:31` (titlul fișierului) | „Psiholog & Psihoterapeut CBT, Brașov” | nu |
| `src/pages/despre.astro:26` (`<title>`) | „Despre mine — psiholog & psihoterapeut CBT” | nu |
| `src/pages/despre.astro:27` (meta description) | „psiholog clinician (sub supervizare) și psihoterapeut CBT” | nu |
| `src/pages/despre.astro:39` (text) | „Sunt psiholog clinician (sub supervizare) și psihoterapeut format în terapie cognitiv-comportamentală (CBT)” | nu |
| `src/pages/despre.astro:16-17` (cardurile de formare) | „Psiholog clinician · sub supervizare”, „Psihoterapeut CBT · formare în terapie cognitiv-comportamentală” | nu |
| `src/pages/blog/index.astro:20` (meta description) | „…scrise de psihoterapeut.” | nu |
| `Interviu.astro` (homepage) | „Practic psihoterapia în supervizare…” | provizoriu (#22) |
| **Apartenența profesională** (regula 8): `Footer.astro:33` și `despre.astro:87`, plus JSON-LD `Person.memberOf` | „Membră Colegiul Psihologilor din România (COPSI)” | nu. Câmpul `copsiMembership` **nu e placeholder**, deși `copsiCode` este. |

Restul aparițiilor lui „CBT” (`services-content.ts` ×9, `consts.ts` ×3, `despre.astro`, articolul „Ce este terapia CBT”) descriu **metoda**, nu titulatura. Le-am lăsat neschimbate.

---

## 16. Capturi și comparația cu referința

| | Fișier |
| --- | --- |
| Homepage, pagină întreagă, 390px / 1440px (dsf 2) | `docs/homepage-editorial/dupa-home-390.webp` · `dupa-home-1440.webp` |
| Referința (stânga) și implementarea (dreapta), alăturate | `docs/homepage-editorial/comparatie-390.webp` · `comparatie-1440.webp` |
| `/contact` cu pașii și întrebările | `docs/homepage-editorial/dupa-contact-390.webp` · `dupa-contact-1440.webp` |

**Diferențe intenționate față de referință:**
1. **Header-ul și footer-ul** sunt cele existente (nume complet, „Despre mine / Servicii / Blog / Cum luăm legătura”), nu nav-ul și footer-ul din machetă. Footer-ul din machetă conținea „Cabinet Individual de Psihologie”.
2. **Titulatura** e „Psiholog clinician în supervizare și psihoterapeut în supervizare” (D2), fără „Bădilă Roxana-Elena ·” și fără „atestat COPSI”.
3. **H2-ul cartonașelor** nu are `em` pe „cartonaș”: un singur accent pe pagină.
4. **Coperta pe mobil e 2:3**, nu 4/5, iar **poza din interviu e `IMG_9807`, color, întreagă**, nu alb-negru (modificările tale). Pe mobil, coperta 2:3 are 513px, deci H1-ul începe sub pliu.
5. **Notițele vizibile „Text provizoriu: …”** din machetă nu apar: marker-ele sunt invizibile (D1).
6. **Două secțiuni noi** după „Despre”: „Întrebări frecvente” și „Din articole” (D6), plus link-ul „Vezi serviciile →” în „Cum lucrăm”.
7. **Raza fotografiilor e 4px**, ca în referință (`--radius-photo`), iar raza cartonașelor e 12px (`--radius` din proiect), față de 14px în referință.
8. **H2-ul „Trage un cartonaș.”** folosește `--fs-h2` (28 → 40px), nu valoarea din machetă (30 → 44px), pentru că promptul nu dă una nouă.
9. **Pe cartonașul deschis**, titlul („Dor de casă”) e un H3 vizual mic, lângă număr, ca în machetă, ca outline-ul să aibă câte un H3 pe fiecare cartonaș.
10. **Butonul de pe copertă** folosește `.btn` din proiect (padding 16/24, `--fs-small`), puțin mai mic decât în machetă (16/28, 17px).

---

## 17. Focus, reduced-motion și meniul mobil (verificate din nou)

**Focus** (`verify-home.cjs`: Tab pe toate cele 14 pagini la 1440px, plus homepage și articol la 390px):
- **419 opriri**, toate cu `:focus-visible` și `outline` 2px solid, **0 probleme**, raport minim 7.92;
- pe blocul „Cum lucrăm” (fundal `--text`), inelul e crem: `--bg` pe `#2F4A3A`, 9.09. Fără regula nouă ar fi fost `--text` pe `--text`, adică invizibil.

**`prefers-reduced-motion: reduce`:**
- 4/4 elemente `.reveal` au `opacity: 1` și `transform: none`;
- `.btn` are `transition-duration: 1e-05s`;
- hover pe butonul copertei: `transform: none`;
- `scroll-behavior: auto`.

**Meniul mobil** (`navverify-home.cjs`, scriptul din `docs/mobile-nav-focus/`, adaptat la homepage-ul nou):

| Verificare | Rezultat |
| --- | --- |
| Tab la 390px, meniul închis | 26 de opriri, **0 în meniu** ✔ |
| Arborele AX închis / deschis | **0/9** · 9/9 ✔ |
| deschidere → focus / Escape → focus | „Despre mine” / `button#menuBtn` ✔ |
| focusout după ultimul link | se închide ✔ |
| click pe buton (real / Safari) | rămâne închis / rămâne închis ✔ |
| `visibility: hidden` la închidere | 205 ms normal · 5 ms cu reduced-motion ✔ |
| fără JS | 9/9 link-uri ✔ |
| axe (închis, deschis, 1440) | 0 / 0 / 0 ✔ |
| redimensionare | ✔ |
| tap (a) pe conținut, sub panou, pe ecran (y = 967 > 647) | închis, focusul nu e pe buton ✔ |
| tap (2) pe un link de sub panou (butonul copertei, y = 1090) | închis, **nu navighează**; al doilea tap navighează ✔ |
| tap (b) buton / (c) link din meniu / (d) Safari / gest anulat | ✔ / `/blog` ✔ / închis, focus pe buton ✔ / următorul tap navighează ✔ |
| **1440px: secvența de Tab a header-ului** (primele 11 opriri: skip-link, brand, 9 link-uri din meniu) | **identică** cu referința ✔. Total: 36 → 34, pentru că restul paginii s-a schimbat. |

Adaptările scriptului, tot în `navverify-home.cjs`:
- țintele de tap sunt elementele copertei noi (`.coperta-sub`, `.coperta-btn`), pentru că `.hero-meta` și „Vezi serviciile” nu mai există;
- viewport-ul pentru testele de tap e 390×1200.

**Prima rulare a testelor de tap a fost invalidă.** Țintele ajunseseră în afara viewport-ului de 844px, la y = 967 și 1090, deci tap-urile nu atingeau nimic. Am refăcut-o cu viewport-ul înalt și cu verificarea `pe_ecran: true`.

---

## 18. Abateri de la prompt, cu motivul

1. **Calitatea imaginilor e 70, nu implicită (§14):** la calitatea implicită, portretul ieșea vizibil netezit.
2. **Garda tratează ca producție și deploy-ul din GitHub Actions (§12):** acolo e deploy-ul real; CF Pages nu e configurat.
3. **„Toate întrebările →” duce la `/contact#intrebari`**, unde am pus cele 5 întrebări generale. Nu exista nicio pagină cu toate întrebările. A patra întrebare de pe homepage („De ce am nevoie pentru o ședință online?”) și a cincea de pe `/contact` („Care e diferența dintre consiliere și psihoterapie?”) sunt texte existente, din `services-content.ts`.
4. **Marker-ele de config apar pe toate paginile**, pentru că `jobTitle` alimentează JSON-LD-ul global. Asta înseamnă 50 de potriviri pentru 22 de texte.
5. **Coloana scrisorii (34em) are ~75 de caractere pe rând la 1440px**, peste ținta `--measure`. Am păstrat valoarea din prompt.
6. **Pașii de pe `/contact` folosesc `h3.step-h`** (sub H2-ul „Cum decurge”), nu `h4` ca pe homepage-ul vechi, ca outline-ul să fie corect.
7. **Cuvintele cu cratimă din titlurile cartonașelor** („nu-l”) stau într-un `span` cu `white-space: nowrap`. Altfel titlul se rupea la cratimă („nu-” / „l”).
8. **Eticheta de pe copertă** iese 8px peste marginea pozei, cum era în machetă (14px acolo). **Acoperă colțul dreapta-jos al pozei**, dar nu îl decupează.
9. **`IMG_9825` e în repo, dar nu e folosită**: e pentru promptul 3. Astro o emite în `dist/` doar când e importată, deci acum nu apare.
10. **`scripts/build-fonts.py` a devenit determinist** (§9). Am descoperit problema când am adăugat semnătura: instanța italică ieșea diferită la fiecare rulare.

