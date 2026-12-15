# Homepage nou — direcția „revistă + scrisoare + cutia cu emoții”

**Branch:** `design/homepage-editorial`, creat din `develop` (`dc73013`).
**Stare:** PAS 1 (inventar). **Nu am scris cod.** Aștept deciziile din §7.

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

## 7. Decizii necesare (fiecare cu o recomandare)

**D1 — Cum marchez textele provizorii.** `[[…]]` e blocant **mereu**. Asta înseamnă:
- `npm run build` pică pe acest branch **și pe `develop` după merge**, până când Roxana înlocuiește textele;
- orice lucru între timp se face cu `ALLOW_PLACEHOLDERS=1`.

E exact comportamentul cerut, dar are consecința de mai sus.

**Recomandare:** marker invizibil, într-un comentariu HTML lângă fiecare text: `<!-- [[PROVIZORIU: hero.h1]] -->`, generat de o componentă mică `<Provizoriu id="…">`. Garda îl prinde, iar vizitatorul nu vede paranteze. Varianta vizibilă, `[[Nu trebuie…]]` direct în text, ar strica și capturile, și comparația cu macheta.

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
