# Reguli permanente — site Roxana Elena Bădilă

Site Astro static, în română, pentru o practică de psihoterapie **online pe primul loc**
(față în față în Brașov doar ocazional, la cerere).
Datele variabile stau în `src/site.config.ts`. `scripts/check-placeholders.mjs` rulează
după fiecare build și oprește build-ul (și deploy-ul) dacă regulile de mai jos sunt încălcate.
Excepție: placeholderele `[[…]]` (texte provizorii, date necompletate) opresc doar build-ul
de **producție**. Pe celelalte branch-uri și local apar ca avertisment, iar build-ul trece.

Regulile astea nu sunt preferințe de stil. Fiecare există pentru că problema pe care o
previne s-a întâmplat deja o dată, în producție.

---

## 1. Online pe primul loc; fără cabinet propriu public

Practica e online pe primul loc. Ședințe față în față în Brașov sunt disponibile ocazional, la
cerere, într-un spațiu închiriat. INTERZIS: adresă fizică publică, «cabinet» în textele de
marketing, Google Business Profile, `address` sau `LocalBusiness` în JSON-LD, afirmații de tip
program fix la cabinet. PERMIS: «online sau față în față, în Brașov, la cerere». Excepția legală
(denumirea cabinetului și sediul pe `/confidentialitate`) rămâne.

În JSON-LD: **fără** `address`, `geo`, `PostalAddress`, `GeoCoordinates`,
`openingHoursSpecification`, `hasMap`, `LocalBusiness`, `Psychologist`. `Psychologist` e
subtip de `MedicalBusiness` → `LocalBusiness` și implică prin definiție un sediu. Entitatea
principală e `Person`; serviciile sunt `Service` cu `availableChannel` de tip `ServiceChannel`.

Excepția legală, în detaliu: denumirea legală a cabinetului și sediul înregistrat apar DOAR în
secțiunea «Date de identificare» din `/confidentialitate`, din obligație legală. Nicăieri
altundeva, nici în JSON-LD.

Garda respinge și afirmațiile de exclusivitate care ar contrazice realitatea: «doar online»,
«exclusiv online», «fără întâlniri fizice» și variantele lor.

## 2. Toate datele variabile vin din `src/site.config.ts`

Nimic hardcodat în pagini, componente sau config. Adresa site-ului e definită implicit în
`site.config.ts` (`urls.origin` + `urls.basePath`), suprascrisă doar de `SITE_URL` la build.
`astro.config.mjs` importă de acolo, nu invers.
`robots.txt` și `llms.txt` sunt rute generate, nu fișiere statice.

Fișierul trebuie să rămână **date pure**: fără `astro:*`, fără `import.meta.env`, fără import
din `lib/url.ts`. Altfel încărcarea configului Astro crapă.

## 3. Coordonatele de plată nu intră niciodată în repo

**Fără IBAN, sort code, număr de cont — nici măcar ca placeholder sau câmp gol.**

Repo-ul e public: orice valoare pusă în cod devine publică la push, indiferent dacă e randată.
Garda de build scanează doar `dist/`, deci nu prinde o scurgere din surse. Un câmp gol cu nume
clar invită completarea peste șase luni, de către cineva care nu va reciti avertismentul. Sort
code plus număr de cont sunt împreună suficiente pentru debite directe frauduloase. Git
păstrează istoricul chiar și după ștergere — singura remediere reală ar fi schimbarea
coordonatelor bancare.

Coordonatele de plată se transmit **privat, în e-mailul de confirmare a programării**, generat
de un worker care le citește din **variabile de mediu**.

Prețurile sunt informație publică și rămân în `commercial` din `site.config.ts`.

## 4. Publicul e format din persoane anxioase

Fără animații bruște. Fără scroll-jacking. Fără popup-uri, interstițiale sau exit-intent.
Fără numărătoare inversă, fără „mai sunt 2 locuri". Mișcarea respectă
`prefers-reduced-motion`. Tonul e calm și fără presiune.

## 5. Română cu diacritice corecte

Virgulă dedesubt: **ș ț Ș Ț** (U+0219, U+021B, U+0218, U+021A).
Niciodată sedilă: ş ţ Ş Ţ. Garda de build respinge sedilele.

Ghilimele românești: **„…"**, nu `"…"`. Asta **nu** e verificată automat — ghilimelele drepte
nu se pot distinge fiabil de cele din HTML, JSON-LD și atribute. Rămâne în sarcina omului.

## 6. Formularele pot colecta date de sănătate (GDPR art. 9)

Orice mesaj către un psihoterapeut poate conține date despre sănătate mintală — categorie
specială, cu protecție sporită. **Nimic nu se stochează.** Fără bază de date, fără log-uri
cu conținutul mesajelor, fără analytics pe câmpurile formularului, fără servicii terțe care
rețin submisiile. Transport direct spre căsuța de e-mail, atât.

## 7. Fără imagini de stock. Niciodată.

Nici fotografii de stock, nici ilustrații generice de terapie, nici portrete generate. Pe
conținut YMYL, o fotografie falsă distruge exact încrederea pe care site-ul o construiește.
Până există fotografii reale, rămân casetele placeholder.

## 8. Credențialele profesionale nu se afirmă până nu sunt verificate

Cod COPSI, număr de atestat, apartenență profesională, supervizor — niciuna nu se publică
fără confirmare. Regula se aplică **și** datelor structurate: `Person.memberOf` din JSON-LD
e o declarație formală despre entitate, nu o frază de marketing, și e mai gravă decât același
text în footer.

`isLive` rămâne `false` cât timp există credențiale afirmate și neverificate.

---

## Comenzi

| Comandă | Ce face |
| --- | --- |
| `npm run dev` | server de dezvoltare |
| `npm run build` | `check-config` → build → gărzi pe `dist/` (eșuează la regresii; `[[…]]` = avertisment în afara producției) |
| `PRODUCTION_BUILD=1 npm run build` | build cu garda de producție: eșuează și la orice `[[…]]` |
| `npm run check` | doar gărzile (`check-config` + gărzile pe `dist/` existent) |
| `npx astro check` | verificarea tipurilor (`.astro`, `.ts`, `.tsx`); nu face parte din build |
| `ALLOW_PLACEHOLDERS=1 npm run build` | build fără gardă (escape hatch) |

Producție, pentru gardă: `CF_PAGES_BRANCH=main`, workflow-ul de deploy din GitHub Actions
(`.github/workflows/deploy.yml`) sau `PRODUCTION_BUILD=1`.

### Garda de configurare (`scripts/check-config.mjs`)

Rulează **înainte** de `astro build`, pe orice branch, fără escape hatch: verifică sursa
(`src/site.config.ts`, `src/content/reviews.ts`), nu `dist/`. Pică (exit 1, „Build oprit
înainte de astro build”) dacă:

- **Telefon:** e opțional la lansare; **șir gol = fără telefon**, nimic nu se randează
  (`contact.phoneDisplay: ''`, `contact.phoneE164: ''`). Pică dacă `phoneDisplay` e completat
  și `phoneE164` nu respectă `^\+[1-9]\d{7,14}$` (E.164, ex. `+40722123456`), dacă `phoneE164`
  e completat fără `phoneDisplay`, dacă oricare conține `[[…]]` sau dacă `contact.whatsapp: true`
  fără număr. Link-urile `tel:` și `wa.me` se generează DOAR din `phoneE164` (`src/lib/phone.ts`).
  E-mailul rămâne obligatoriu la lansare.
- **Mărturii:** `REVIEWS` din `src/content/reviews.ts` are elemente, dar `reviewsApproved` din
  `src/site.config.ts` nu e `true`. Flag-ul se pune doar după consimțământul scris al fiecărui
  client, anonimizare și verificarea Codului deontologic COPSI.

Garda D34 din `check-placeholders.mjs` (doar în producție): cât timp site-ul are markere `[[PROVIZORIU: D32 …]]`
(fraze „pentru adulți” care exclud copiii), `llms.txt` nu are voie să conțină „Public: adulți” sau „doar cu adulți”.

Garda „link WhatsApp fictiv” din `check-placeholders.mjs` prinde doar forma placeholderului
(`wa.me/` + cifre + cel puțin patru `X`/`x`, ex. `wa.me/407XXXXXXXX`). Un mobil românesc real
(`wa.me/407…`) trece; formatul lui îl validează `check-config`.

### Sistemul de stiluri

Toate paginile folosesc `layouts/Site.astro` (Tailwind 3.4 + `src/styles/site/`, singurul CSS al site-ului).
Componentele stau în `src/components/site/` (Preact, randate static: 0 JS trimis; comportamentul e în scripturi
vanilla, hash-uite automat în CSP). Fără `style=` în HTML: CSP-ul nu permite stiluri inline.

- Fonturile (Instrument Sans, Fraunces SOFT 60, Caveat doar pentru „Roxana”) se generează DOAR cu
  `scripts/build-fonts-site.py` și se schimbă DOAR în `src/styles/site/tokens.css` / `fonts.css`.
  `check-font-coverage` oprește build-ul dacă un caracter nu are glifă.
- Fotografiile: 2:3, întregi, colțuri de 12 px, fără `object-cover` (`components/site/Photo.astro`, D6/D20).
- Performanță (docs/redesign-port-etapa-2.md, pașii 5 și 7): HTML-ul unei pagini trebuie să rămână sub
  fereastra TCP inițială (~14 KB gz); homepage-ul o depășește deja (D33). Fonturile rare și scriptul cartonașelor
  rămân fișiere separate (`assetsInlineLimit` din `astro.config.mjs`).
- Deciziile portului: `docs/redesign-port-decizii.md`.

Textele provizorii din pagini se marchează cu `<Provizoriu id="…" />` (comentariu invizibil
`<!-- [[PROVIZORIU: …]] -->`). Câmpurile de config provizorii stau în `PROVISIONAL`
(`src/site.config.ts`).

## Ce se schimbă la lansare

`isLive = true` în `src/site.config.ts`. Elimină automat `noindex`, comută textele de pe
`/contact` (H1, paragraf, description) pe varianta de programare și activează verificările
stricte din gardă. Nu-l comuta înainte ca
placeholderele să fie completate, contactul să fie real și testat, credențialele verificate
și fotografiile reale la locul lor.
