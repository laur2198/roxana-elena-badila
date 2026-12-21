# Decizii: portul redesign-ului

Pornește de la inventarul `docs/redesign-port-inventar.md` (revizia v2, commit `fcce5c5`). Fiecare decizie are data,
ce s-a decis și motivul. Planul etapei 1 e la final și **nu e aprobat încă**.

## Deciziile din 18.12.2026

| # | Decizia | Motivul | Consecințe pentru implementare |
| --- | --- | --- | --- |
| D1 | **Framework de componente: `@astrojs/preact` cu `compat: true`**, pentru toate componentele portate, statice și insule. `@astrojs/react` nu se instalează. | Componentele TSX din redesign se păstrează aproape neschimbate, iar runtime-ul e ~10 KB în loc de ~67 KB. Componentele statice trimit 0 JS. | Verificat pe 18.12 într-un proiect separat (Astro 5.18.2, `@astrojs/preact` 4.1.3, preact 10.29.8, lucide-react 1.94.0): lucide-react **merge prin compat doar cu `vite.ssr.noExternal: ['lucide-react']`**. Fără setare, randarea statică pică cu „`[object Object]` is not a valid HTML tag name”, pentru că în SSR pachetele din `node_modules` nu trec prin alias-ul `react → preact/compat`. Cu setarea, iconițele ies ca `<svg>` static, fără `style=`. Nu e nevoie de `lucide-preact`. Componentele `.tsx` nu pot folosi `<Picture>` din `astro:assets`: imaginile se pregătesc în `.astro` și ajung la componente ca props (sau ca slot). |
| D2 | **Chestionarul: insulă `client:load` doar pe `/chestionar/`.** Insula primește pentru servicii doar `{ slug, title }`. Butoanele sunt `disabled` până la hidratare, plus un `<noscript>` cu link spre /contact/. Niciun răspuns în URL, storage sau rețea; un test automat confirmă asta. | Elimină singura scăpare găsită (trimiterea nativă înainte de hidratare) și reduce insula de la ~20 KB la ~11 KB gzip. | Verificat în același proiect: HTML-ul SSR are `<button … disabled>`; după hidratare butonul se activează, iar trimiterea rămâne în insulă. URL-ul nu se schimbă, `localStorage`/`sessionStorage`/cookie-urile rămân goale, iar singurele cereri sunt fișierele statice (`_astro/*`). Testul definitiv se scrie în etapa chestionarului, după același model (Playwright: interceptarea tuturor cererilor, verificarea URL-ului și a storage-ului după fiecare pas, inclusiv pe drumul de criză). |
| D3 | **Panoul de criză nu afișează telefonul Roxanei.** Doar „Sună la 112” și link-ul „Scrie-mi un mesaj”. | Textul panoului spune „Nu pot răspunde la urgențe pe loc”. Un număr personal lângă 112 ar contrazice mesajul și ar putea întârzia apelul de urgență. | `PhoneLink` dispare din `QuizCrisis`. |
| D4 | **Lista pentru copii (sub 13 ani) primește opțiunea de criză** „Are gânduri de a-și face rău sau vorbește despre asta”, cu același comportament ca la adolescenți (panoul de criză, varianta pentru părinte). Text **DRAFT** pentru Roxana. | Un părinte poate fi îngrijorat de asta și la un copil mic. Lipsa opțiunii lăsa chestionarul să ajungă la rezultat fără niciun semnal de siguranță. | Se adaugă în `quiz` la etapa chestionarului și se trece în documentul de confirmări pentru Roxana (`docs/confirmari-roxana.md`, creat atunci; repo-ul nu are `CONTENT_NOTES`). Panoul folosește varianta pentru adolescent (adresată părintelui); dacă textul ei trebuie adaptat pentru un copil mic, decide Roxana. |
| D5 | **Telefonul are o singură sursă: `src/site.config.ts`.** Câmpurile `contact.phoneDisplay` și `contact.phoneE164`. Constantele `PHONE`/`PHONE_E164`/`WHATSAPP` din `site.ts` nu se portează. Garda de build pică dacă `phoneDisplay` e completat și `phoneE164` nu respectă `^\+[1-9]\d{7,14}$`. Link-ul de WhatsApp se generează doar din E.164. Demonstrația că garda pică se face pe o copie în `/tmp`. | Regula 2 (o singură sursă). Varianta din v2 producea un link `wa.me` invalid din numărul în format național. | `contact.phone` se redenumește `phoneDisplay`. `contact.whatsapp` devine boolean (`false`), pentru că link-ul se calculează din E.164. Singurul consumator actual e `src/pages/llms.txt.ts` (doar la `isLive`), care se adaptează. Garda: un script nou, `scripts/check-config.mjs`, rulat **înaintea** lui `astro build` (validează config-ul, nu `dist/`). „Necompletat” e definit în planul etapei 1 (punctul 3). |
| D6 | **Poza de lângă scrisoare nu se portează.** Nicio fotografie nu se decupează și nicio fotografie nu apare de două ori pe aceeași pagină. Slotul `letter.photo` rămâne gol și documentat pentru poza „cu cărțile”. | Fotografiile sunt integrale și color. Repetarea aceleiași fotografii pe homepage slăbește încrederea, pe un conținut YMYL. | Toate cadrele foto: `aspect-[2/3]`, fără `object-cover`/`object-position`/`scale`. Scrisoarea are layout fără fotografie până există poza „cu cărțile”. Masca de arc rămâne o întrebare deschisă (Î4, mai jos). |
| D7 | **Formularul de contact: validare HTML nativă + un script mic.** Fără react-hook-form, fără zod. Formularul rămâne **ascuns** până la etapa cu Pages Function + Turnstile. Nu apare niciodată o confirmare fără trimitere reală. | Regula 6 (GDPR art. 9) și siguranța unui public anxios: succesul fals din redesign e exclus. Diferența de ~37 KB gzip nu se justifică pentru 4 câmpuri. | Componenta se portează doar în etapa formularului. De reținut atunci: Turnstile cere extinderea CSP-ului (`script-src` și `frame-src` pentru `challenges.cloudflare.com`, `connect-src` sau `form-action` pentru endpoint) și o mențiune în politica de confidențialitate. Cloudflare nu primește conținutul mesajului prin Turnstile, dar e un serviciu terț în pagină. |
| D8 | **Logo: se adoptă SVG-ul din v2.** ICO și PNG se generează din el, prin pipeline-ul existent (`npm run icons`). | Monograma (R italic ca path, în arc) nu depinde de font și e deja contur. | `public/favicon.svg` ← SVG-ul v2 (doar path-uri, fără scripturi; verificat la etapa 1). `scripts/build-favicon-svg.py` generează vechiul SVG din font și, dacă cineva îl rulează, ar suprascrie logo-ul nou: se scoate din pipeline (planul etapei 1, punctul 9). |
| D9 | **Textul CBT din v2 e sursa.** | E mai nou decât v1 și decât Astro: scurtat la cererea Roxanei („text prea aglomerat”). | Secțiunea „Pentru ce este eficientă CBT” se portează din `cbt.ts` v2. Rămâne draft (✎) până o confirmă Roxana. |
| D10 | **Mărturiile: componenta se portează, ascunsă cât lista e goală.** Garda pică dacă `REVIEWS` are elemente fără flag-ul explicit `reviewsApproved: true` în `site.config.ts`. | YMYL și Codul deontologic: o mărturie publicată din greșeală e greu de retras. Flag-ul obligă la o decizie conștientă (consimțământ scris, verificarea regulii COPSI). | Datele: `src/content/reviews.ts` (date pure, `REVIEWS = []`). Flag-ul: `siteConfig.reviewsApproved = false`. Garda stă în același `scripts/check-config.mjs`. Componenta (homepage, /servicii/) vine în etapele paginilor; garda vine din etapa 1. |
| D11 | **Reziduurile Biela nu intră în repo:** `Dockerfile`, `data/`, regulile Biela din `.gitignore`, scriptul Pexels, plugin-ul Vite, `tests/ui`, README-ul de template, `.docx`. | Regula 7 (Pexels), CSP, repo public (`.docx` cu notele Roxanei), zgomot. | Nimic din aceste fișiere nu se copiază. Atributele `data-testid`/`data-ai-id`/`data-ui` se scot la port. |
| D12 | **Fontul: nedecis.** În etapa 1, tokenurile de font stau într-un singur loc, ușor de schimbat. Nu se descarcă și nu se face self-host la fonturi noi până la confirmare. | Decizie de identitate vizuală, încă deschisă (Inter vs Instrument Sans; axa SOFT la Fraunces). | Etapa 1 folosește fonturile **deja** self-hosted în repo (Fraunces opsz+wght, Inter, semnătura provizorie), prin trei variabile: `--font-display`, `--font-body`, `--font-hand`. Tailwind le citește din variabile. `font-variation-settings: 'SOFT' 60` din redesign rămâne în CSS, dar nu are efect cu fișierul actual (fără axa SOFT). Diferența vizuală față de capturile v2 e deci așteptată la text. |

## Întrebările 1–16 din inventar

### Aplicate după recomandare (pur tehnice și reversibile)

| Î | Decizia aplicată | De ce e tehnică și reversibilă |
| --- | --- | --- |
| Î2 | **Tailwind 3.4.19 prin PostCSS** (`postcss.config.cjs`), fără `@astrojs/tailwind`; **layout nou paralel** (`Site.astro`); CSS-ul vechi se șterge la final. Verificat în același proiect: CSS-ul Tailwind ajunge doar în paginile care folosesc layout-ul nou (pagina „veche” din test nu are niciun `<link>` spre el). | Nu atinge conținutul; fiecare pagină trece pe noul layout separat, iar întoarcerea înseamnă schimbarea layout-ului paginii. |
| Î11 | Branch-ul rămâne local `redesign/port`. **La primul push (doar când îl ceri)** se publică drept `design/redesign-port`, prefix inclus deja în preview-urile Cloudflare. Alternativa: adaugi `redesign/*` în Branch control. | Doar numele branch-ului remote. |
| (F.4) | **Un singur script de reveal**, fără conținut ascuns fără JS (`html.js [data-reveal="pending"]`). Plus o corecție de un rând pentru paginile vechi: `.reveal` se ascunde doar sub `html.js`, deci fără JS conținutul de pe paginile existente (inclusiv H1-ul de pe /despre/ și /servicii/) devine vizibil. | Bug existent, corecție CSS de un rând; nu schimbă nimic cu JS activ. |
| (B.2) | **Meniul mobil păstrează modelul disclosure existent** (Escape, focusout, tap în afară, `inert` doar pe panou), cu aspectul de foaie full-screen din redesign. Fără blocarea scroll-ului și fără `inert` pe restul paginii. | Comportament deja testat (`docs/mobile-nav-focus.md`); doar aspectul se schimbă. |
| (F.1) | **Astro rămâne pe 5.18.2.** `@astrojs/preact` pe linia 4.x (4.1.3: Vite 6, peer preact ^10). | Upgrade-ul de versiune majoră e un task separat. |

### Nu le aplic: ating conținut, juridic, fotografii, fonturi, SEO sau gărzile existente

| Î | Ce rămâne de decis | Categorie | Recomandarea mea |
| --- | --- | --- | --- |
| Î4 | Masca de arc pe fotografii (rotunjește colțurile de sus ale cadrului 2:3). Cu D6 („nicio fotografie nu se decupează”), arcul poate fi citit ca decupaj. | fotografii | Arc **doar pe un fundal în spatele fotografiei** (forma decorativă), iar fotografia rămâne dreptunghi 2:3 cu colțuri de 12 px. Păstrează metafora fără să taie nimic din imagine. |
| Î6 | `/tarife/` vs `/preturi/`; pagina vizibilă pe develop cu „de completat” sau ascunsă; GBP în config. | conținut, SEO | `/tarife/`; ruta **nu se generează** până există prețuri (flag în `site.config.ts`); GBP rămâne în config (diaspora UK), afișat doar dacă e completat. |
| Î7 | Drafturile Biela (✎) se portează marcate `<Provizoriu>` sau așteaptă confirmarea Roxanei. | conținut | Port cu `<Provizoriu>` (develop le arată, producția e blocată de gardă până la confirmare) + `docs/confirmari-roxana.md` cu lista completă. |
| Î8 | Regula 1 din `CLAUDE.md` vs „copii: în Brașov, față în față” și „Fizic: Brașov” fără „la cerere”. | conținut, juridic, gărzi | Păstrăm „la cerere” peste tot până confirmă Roxana cum lucrează cu copiii; abia apoi actualizăm regula 1 și `identity.reach`. |
| Î9 | „Profesor Consilier Școlar”; fișa pentru comisia de handicap și CES (supervizare). | juridic (regula 8) | Nu apar public până la confirmare scrisă (dovada calității; răspunsul supervizorului sau al COPSI). În cod: `<Provizoriu>` + conținut condiționat. |
| Î10 | Rutele propuse pentru link-urile cartonașelor. | conținut, SEO | Le accept ca propunere, marcate `<Provizoriu>`. |
| Î12 (parțial) | Scara și lățimea din redesign (1 440 px, H1 până la 92 px) se adoptă odată cu portul. Rămâne deschisă excepția: **o treaptă separată pentru H1-ul articolelor**. | tipografie, SEO | Treaptă separată (`--fs-h1-article`, 32 → 44 px): titlurile de articol au până la 78 de caractere. |
| Î14 (parțial) | `/chestionar/` în sitemap și în `llms.txt`, sau `noindex`. | SEO | În sitemap și în `llms.txt`, cu mențiunea „nu pune un diagnostic”; doar `BreadcrumbList` în JSON-LD. |
| Î16 (parțial) | Imaginea OG regenerată cu monograma nouă. | SEO, vizual | Da, la finalul portului (`npm run og`), o singură dată, după ce se decide fontul. |
| (F.7.10) | „Membră a Colegiul…” → „Membră a Colegiului…” (în ambele surse). | conținut | Corectură gramaticală; o aplic doar cu acordul tău. |
| (D5) | Ce înseamnă „completat” pentru `phoneDisplay` (vezi planul, punctul 3). | gărzi | Șir gol = fără telefon (nimic randat); `[[…]]` nu mai e permis în aceste două câmpuri. |

## Deciziile din 18.12.2026 (a doua tranșă)

| # | Decizia | Motivul | Consecințe pentru implementare |
| --- | --- | --- | --- |
| D13 | **Planul etapei 1 e aprobat** așa cum e scris mai jos (commit `38fa651`). | — | Commit-uri mici, câte unul pe pas logic. Fără push. |
| D14 | **Telefon: „șir gol = fără telefon”.** Telefonul e opțional la lansare; e-mailul rămâne obligatoriu. | Nu toți terapeuții oferă telefon; un câmp gol nu trebuie să blocheze lansarea. | `contact.phoneDisplay: ''` și `contact.phoneE164: ''` = nimic randat. `[[…]]` nu mai e permis în aceste câmpuri (garda `check-config`). |
| D15 | **Fonturile rămân cele actuale din repo** (Fraunces opsz+wght, Inter, semnătura provizorie). Nu se face self-host la nimic nou. | Decizia de font vine separat (D12). | Tokenurile de font stau doar în `src/styles/site/tokens.css`. |
| D16 (Î6) | **`/tarife/` rămâne ascuns până există prețuri.** | Pagina cu „de completat” nu ajută vizitatorul și pică în producție oricum. | Ruta nu se generează până nu există prețuri în `commercial` (flag în `site.config.ts`, în etapa paginii). |
| D17 (Î14) | **`/chestionar/` intră în sitemap** (și în `llms.txt`). | E o pagină utilă, fără date colectate. | Doar `BreadcrumbList` în JSON-LD. |
| D18 | **Corectura „Membră a Colegiului Psihologilor din România”** se aplică în etapa în care se mută footer-ul public (și pe /despre/, când se mută pagina). | Greșeală gramaticală existentă („a Colegiul”). | Nu se atinge în etapa 1: footer-ul nou apare doar pe `/dev/site/`. Footer-ul nou citește formularea din config; corectura intră odată cu pagina publică. |
| D19 | **Garda „link WhatsApp fictiv” prinde doar forma placeholderului:** `/wa\.me\/\d*[Xx]{4,}/` în loc de `/wa\.me\/407/` (`scripts/check-placeholders.mjs`). | Regula veche bloca orice mobil românesc real (toate încep cu +407): cu numărul Roxanei și WhatsApp activ, build-ul ar fi picat. | Numărul real e validat de `check-config.mjs` (E.164). Verificat pe o copie în `/tmp`: `+40722123456` cu WhatsApp trece; `wa.me/407XXXXXXXX` și `wa.me/407xxxxxxxx` pică. Commit `d9c7082`. |

Rămân deschise și **nu se ating în etapa 1**: Î4 (masca de arc), Î7 (drafturi cu `<Provizoriu>`), Î8 (regula 1),
Î9 (credențiale), Î10 (link-urile cartonașelor), Î12 (treapta H1 a articolelor), Î16 (imaginea OG).

## Deciziile din 18.12.2026 (a treia tranșă: etapa 2)

| # | Decizia | Motivul | Consecințe pentru implementare |
| --- | --- | --- | --- |
| D20 (Î4) | **Fotografiile: dreptunghi 2:3, colțuri de 12 px, arcul ca formă decorativă ÎN SPATELE fotografiei.** Fără mască de arc, fără `object-cover`. D6 rămâne. | Nicio fotografie nu se decupează (D6); metafora „ușii” se păstrează fără să taie imaginea. | O componentă `Photo.astro` (`<Picture>`, `aspect-[2/3]`, `rounded-[12px]`), cu arcul ca element separat, `aria-hidden`. |
| D21 (Î7) | **Niciun draft Biela în etapa 2.** Drafturile merg în etapa 3, într-un singur document pentru Roxana (draftul lângă textul actual). Excepția: D9. | Fiecare diff din etapa 2 rămâne „doar design” și se poate verifica separat. | Textele paginilor din etapa 2 = textele actuale din Astro (+ D9, D18). Orice text care nu e în Astro, în D9 sau în D18 oprește lucrul. |
| D22 (Î8) | **„La cerere” peste tot, inclusiv la copii.** Regula 1 din `CLAUDE.md` nu se schimbă. | Regula 1 descrie realitatea confirmată; schimbarea ei cere confirmarea scrisă a Roxanei. | Fără „Fizic: Brașov” fără „la cerere”; `ServiceFormat` nu se folosește în etapa 2. |
| D23 (Î10) | **Link-urile cartonașelor: da, pentru cele 4 spre pagini existente, marcate `<Provizoriu>`.** „Nu sunt destul” → articolul CBT, până în etapa 3. | Paginile de destinație există; „Dezvoltare personală” vine abia în etapa 3. | `emotii.json`: link-urile reale, cu `<Provizoriu>` pe fiecare. |
| D24 (Î12) | **1440 px și scara mare din redesign; H1-ul articolelor la 32–44 px.** Toate titlurile mari folosesc `clamp()`. Verificare obligatorie la 320 și 375 px: niciun overflow orizontal, niciun cuvânt rupt urât, pe cele mai lungi titluri reale din site. | Titlurile de articol (până la 78 de caractere) ar avea 5–6 rânduri la 92 px. | Treaptă `display-article` (`clamp(2rem, 1.6rem + 1.5vw, 2.75rem)`); test automat la 320/375 px pe toate paginile mutate (overflow + cuvinte rupte). |
| D25 (Î16) | **Imaginea OG se regenerează o singură dată, la pasul 8.** | Fonturile și monograma sunt acum decise. | `npm run og` în curățenie. |
| D26 | **`check-font-coverage` per layout: aprobat.** Fiecare layout e verificat pe fonturile lui. Garda PICĂ la un glif lipsă (demonstrat pe o copie în `/tmp`, în layout-ul nou și în cel vechi). | Paginile noi folosesc Instrument Sans, nu Inter. | `<html data-layout="site">` pe `Site.astro`; coverage din `src/assets/fonts/site/coverage.json` pentru acestea. Garda trece din avertisment în eroare (exit 1). |
| D27 | **O singură îmbinare a portului în `develop`, la final.** EXCEPȚIE: corecția `.reveal` (`da67de9`) și garda D19 (`d9c7082`) merg ACUM pe `develop`, printr-un branch mic din `develop`, cu cherry-pick doar pe aceste commit-uri, îmbinat după ce build-ul și gărzile trec. Fără push pe `main`. `check-config` rămâne în port. | Cele două sunt corecții independente de stil, utile imediat. | Branch-ul `fix/reveal-fara-js-garda-whatsapp`. |
| D28 | **Fraunces SOFT 60:** se măsoară cât adaugă fișierul cu axa SOFT. Sub 30 KB în total → se adoptă; peste → rămâne fără SOFT și se notează cifra. | Aspectul titlurilor din redesign. | Rezultatul: în `docs/redesign-port-etapa-2.md`. |
| D29 | **Pasul 8 (curățenia) include repararea celor 6 erori `astro check`** din codul vechi (tipurile pentru `.JPG`, Buffer/Response). | `astro check` curat la final. | — |
| D30 (Î9) | **Î9 rămâne deschisă** (așteaptă confirmarea Roxanei); etapa 2 nu atinge credențialele. | Regula 8. | Cardurile de credențiale rămân cele 3 actuale. |
| D31 | **Accept +150 ms la LCP-ul mobil pe cele 4 pagini de serviciu** (1,95 s față de 1,80 s). Fotografia rămâne vizibilă pe mobil. | Fotografia reală (D20) contează mai mult decât 150 ms simulați; valoarea rămâne sub pragul „bun” de 2,5 s. | Excepție de la criteriul V11 „≤ baseline”, notată cu măsurătorile în `docs/redesign-port-etapa-2.md` (pasul 5) și în `docs/redesign-etapa-2/lighthouse-pasii-5-6.json`. |
| D32 | **Contradicția despre copii: D9 rămâne neschimbat (toate cele 3 coloane).** Învechite sunt „Lucrez doar cu adulți” (`/despre/`) și formulele „pentru adulți” care exclud copiii din paginile mutate. Clarificările Roxanei (v2, `CONTENT_NOTES.md` → „December 2026 update”) adaugă psihoterapie pentru copii și adolescenți și consiliere pentru părinți. | Textul D9 descrie realitatea confirmată; frazele vechi o contrazic. | În etapa 2 nu se rescrie nimic: fiecare frază e marcată `<Provizoriu>` (blochează producția) și listată în `docs/redesign-port-etapa-2.md` (pagină, frază, înlocuitorul din v2). Se înlocuiesc în etapa 3, odată cu paginile pentru copii, părinți și dezvoltare personală, după confirmarea Roxanei. |
| D33 | **Accept FCP +150 ms pe homepage** (1656 față de 1505 ms; LCP 2404 față de 2479 ms). La pasul 8: reducerea invizibilă (un singur set de iconițe refolosit, clasele repetate ale cartonașelor mutate în CSS) și remăsurare. Fără tăieri de conținut vizibil. | HTML-ul homepage-ului trece de fereastra TCP inițială; tăierile vizibile nu merită 150 ms simulați. | Pe lista de lansare: markerele provizorii dispar la lansare, iar atunci FCP-ul homepage-ului se remăsoară. |
| D34 | **`llms.txt` intră în gardă:** build-ul de producție pică dacă `llms.txt` conține „Public: adulți” (sau o formulare care exclude copiii) cât timp există markere D32 în site. | `llms.txt` nu poate purta un marker `<Provizoriu>`; fără regulă, fraza învechită ar ieși în producție. | Regula în `scripts/check-placeholders.mjs`, demonstrată pe o copie în `/tmp` (pică, apoi trece după înlocuire). |
| D35 | **Etapa 3: „la cerere” rămâne** când textul de pe `/despre/` se ia din v2 (D22), chiar dacă v2 îl scoate. | Regula 1 din `CLAUDE.md`. | De aplicat la înlocuirea frazei D32 de pe `/despre/`. |
| D36 | **Schimbare de direcție: conținutul site-ului devine exact conținutul redesign-ului v3** (`../redesign-rox-v3/src/content/*` + `CONTENT_NOTES.md`, verbatim). Înlocuiește principiul din etapa 2 („se mută designul, nu textul”, D21). Textele Roxanei intră fără marker; drafturile, verbatim, cu `<Provizoriu>` cu ID stabil; D22 și D35 se retrag; D6, D2–D4, D7, D10, Î6 și toate gărzile rămân; `blocker:evaluare-contrasemnatura`, `blocker:citat-verificat:<id>`. | Clarificările Roxanei din decembrie 2026 (copii, părinți, dezvoltare personală, evaluare). | Planul: `docs/redesign-port-etapa-3-plan.md` (neaprobat). |

---

## Planul etapei 1: fundația (propus, neaprobat)

**Scop:** sistemul nou de stiluri și componente funcționează în paralel cu cel vechi, cu layout-ul nou, header,
footer, logo, favicon, sursa unică pentru telefon și cele două gărzi noi. **Nicio pagină publică nu trece încă pe
layout-ul nou.** Verificarea se face pe o pagină de dezvoltare (`/dev/site/`, care nu se generează în producție) și
pe paginile existente, ca test de regresie.

### Fișiere, în ordinea în care le ating

| # | Fișiere | Ce se face |
| --- | --- | --- |
| 1 | `package.json`, `package-lock.json` | Dependențe: `@astrojs/preact@4.1.3`, `preact@10.29.8`, `lucide-react@1.94.0`; dev: `tailwindcss@3.4.19`, `postcss`, `autoprefixer`. Scriptul `build`: `node scripts/check-config.mjs && astro build && …` (restul lanțului neschimbat); `check` primește și el `check-config`. Versiuni fixate exact. |
| 2 | `astro.config.mjs`, `tsconfig.json` | `integrations: [preact({ compat: true }), mdx(), sitemap(…)]`; `vite.ssr.noExternal: ['lucide-react']` (D1). `tsconfig`: `jsx: "react-jsx"`, `jsxImportSource: "preact"`, `paths` `react` / `react-dom` → `preact/compat` (tipuri). |
| 3 | `src/site.config.ts` | `contact.phone` → `contact.phoneDisplay: ''`, `contact.phoneE164: ''`, `contact.whatsapp: false` (boolean); `reviewsApproved: false`; interfața `SiteConfig` actualizată. Convenția propusă (de confirmat, vezi tabelul de mai sus): **șir gol = absent**, nimic randat; `[[…]]` nu mai e permis în aceste două câmpuri. Rămâne date pure (regula 2). |
| 4 | `src/content/reviews.ts` (nou) | `export const REVIEWS: Review[] = []`: doar date, fără importuri, ca Node să-l poată citi direct. |
| 5 | `scripts/check-config.mjs` (nou) | Validează config-ul **înainte** de build. (a) `phoneDisplay` completat ⇒ `phoneE164` trebuie să respecte `^\+[1-9]\d{7,14}$`; `[[` în câmpurile de telefon ⇒ eroare. (b) `REVIEWS.length > 0` și `reviewsApproved !== true` ⇒ eroare. Mesaje în română, în stilul gărzilor existente. |
| 6 | `src/lib/phone.ts` (nou) | Funcție pură: din config → `{ display, telHref, whatsappHref | null, label }` sau `null`. `wa.me/<cifrele din E.164>` doar dacă `whatsapp === true`. |
| 7 | `src/pages/llms.txt.ts` | `contact.phone` → `phone.ts` (rândul „Telefon” doar dacă există număr). |
| 8 | `postcss.config.cjs`, `tailwind.config.cjs` (noi) | Tailwind 3.4: paleta și scara din `tailwind.config.js` v2, copiate; `fontFamily` din variabilele CSS (D12); `content` limitat la fișierele noi (`src/layouts/Site.astro`, `src/components/site/**`, `src/pages/dev/**`), ca CSS-ul să rămână mic. |
| 9 | `src/styles/site/tokens.css`, `src/styles/site/site.css` (noi) | `tokens.css`: **singurul loc pentru fonturi** (`--font-display: 'Fraunces'…`, `--font-body: 'Inter'…`, `--font-hand: 'Semnatura'…`) și accentul pe suprafață (`--accent` RGB, ca în `index.css` v2). `site.css`: `@tailwind base/components/utilities` + straturile `base` și `components` din `index.css` v2 (shell, eyebrow, butoane, link-quiet, lead, rule, paper-ruled, faq, reveal), **fără** importuri externe și fără părțile de cartonașe și chestionar (vin în etapele lor). Fonturile: `src/styles/fonts.css`, cel existent. |
| 10 | `public/favicon.svg` ← SVG-ul v2; `public/favicon.ico`, `public/apple-touch-icon.png` regenerate cu `npm run icons`; `scripts/build-favicon-svg.py` șters (D8) | SVG-ul se verifică întâi (doar `<rect>`/`<path>`, fără `<script>`, fără referințe externe). Notă: favicon-ul se schimbă pe tot site-ul, inclusiv pe paginile vechi. |
| 11 | `src/components/site/Logo.tsx`, `PhoneLink.tsx`, `CrisisNotice.tsx`, `Header.tsx`, `Footer.tsx` (noi, Preact, statice) | Portate din v2: `Link` → `<a href={withBase()}>`; nume, rol, copyright (anul calculat), COPSI, mesajul 112 din `siteConfig`/`consts`; telefonul din `phone.ts`; nav-ul din `SERVICES` (cele 3 servicii existente; cele noi apar în etapele lor); starea activă primită ca prop `pathname` din `.astro`. Fără `data-testid`/`data-ai-id`/`data-ui`. Niciun `style=`. |
| 12 | `src/components/site/SiteHeader.astro` (nou) | Înveliș `.astro` peste `Header.tsx` + scriptul meniului, adaptat din `Header.astro` (disclosure: Escape, focusout, tap în afară, `inert` pe panou pe mobil), plus clasa „derulat” pusă de un IntersectionObserver pe o santinelă (fără listener de scroll). |
| 13 | `src/layouts/Site.astro` (nou) | Același `<head>` ca `Base.astro` (fonturi + preload, `SEO.astro`, `JsonLd.astro`, markerii `PROVISIONAL`), `html.js`, skip link, `SiteHeader`, `<main>`, `Footer`, **scriptul comun de reveal** (F.4). Importă doar `fonts.css` + `site/tokens.css` + `site/site.css`. |
| 14 | `src/styles/global.css` | O singură linie: `.reveal` → `html.js .reveal` (corecția fără JS pentru paginile vechi). |
| 15 | `src/pages/dev/[pagina].astro` (+ componenta paginii `site`) | Pagina nouă `/dev/site/` (doar în afara producției, `noindex`, exclusă din sitemap): layout-ul nou cu header și footer, mostre de tokenuri (culori pe suprafețe, scară, butoane, eyebrow, link-quiet, paper-ruled), logo în variantele light/dark/mark, `CrisisNotice`, câteva blocuri `data-reveal` sub pliu. |
| 16 | `docs/redesign-etapa-1.md` + `docs/redesign-etapa-1/` (scripturi de verificare `.cjs`, rezultate `.json`, capturi `.webp`) | Raportul etapei, în formatul celor existente (`docs/mobile-nav-focus/`, `docs/perf-hero-lcp/`). |

### Ce verific la final

1. **Build și gărzi:** `npm run build` verde; `build-headers` fără niciun `style=`/`on…=` (inclusiv pe `/dev/site/`, deși CSP-ul e detașat acolo; țintă: zero); `check-site-url`, `check-outline` (inclusiv `/dev/site/`), `check-og`, `check-font-coverage`, `check-placeholders` neschimbate față de baseline. `PRODUCTION_BUILD=1 npm run build`: `/dev/site/` nu se generează, iar lista de avertismente rămâne aceeași ca înainte (76).
2. **Gărzile noi, pe o copie în `/tmp`** (comenzi și output verbatim în raport):
   - `phoneDisplay: '0722 123 456'`, `phoneE164: ''` → pică;
   - `phoneE164: '0722123456'` → pică;
   - `phoneE164: '+40722123456'` → trece;
   - `phoneDisplay: '[[TELEFON]]'` → pică;
   - `REVIEWS` cu un element, `reviewsApproved: false` → pică; cu `true` → trece.
   Repo-ul rămâne cu câmpurile goale și lista goală.
3. **Izolarea CSS:** paginile vechi nu referă CSS-ul Tailwind (verificare în HTML), iar CSS-ul lor are aceeași mărime ca la baseline; mărimea CSS-ului nou (brut și gzip).
4. **JS:** paginile vechi: JS inline identic cu baseline-ul (hash-uri CSP); `/dev/site/`: doar scripturi inline (meniu + reveal), **niciun bundle `_astro/*.js`** (nu există insule în etapa 1). Raportez gzip-ul.
5. **Randare fără JS a 3 pagini** (Playwright, `javaScriptEnabled: false`, 375 și 1440 px, capturi): `/dev/site/` (layout nou), `/` și `/despre/` (layout vechi, regresie). Aserțiuni: H1 vizibil (`opacity` calculată 1), niciun element `[data-reveal]` sau `.reveal` cu `opacity: 0`, link-urile din nav accesibile ca listă, footer-ul și mesajul 112 vizibile.
6. **Meniul cu JS pe `/dev/site/`:** testele din `docs/mobile-nav-focus/navverify.cjs`, refolosite: Escape întoarce focusul, focusout închide, tap în afară închide fără să activeze dedesubtul, `inert` doar pe mobil, schimbarea mobil ↔ desktop.
7. **`prefers-reduced-motion`:** niciun element ascuns, nicio tranziție la reveal.
8. **Diff vizual față de capturile v2:** capturile din `tests/ui/__screenshots__` (citite ca imagini de referință, nu rulate) acoperă **doar primul ecran** (375×900, 1440×900, 1920×900) pentru 15 pagini; nu există capturi pentru articole și 404. În etapa 1 se compară doar ce există pe `/dev/site/`: **banda de header** (primii 76 px) la 375, 1440 și 1920 px. Rezultat: compoziții alăturate + procentul de pixeli diferiți + pozițiile măsurate (înălțimea header-ului, poziția logo-ului, a nav-ului și a CTA-ului). **Fără prag de trecere pe pixeli**: fontul (D12) și lipsa telefonului (gol în ambele) fac identitatea pixel cu pixel imposibilă; verdictul se dă pe geometrie (±2 px).
9. **Favicon:** ICO 32×32, apple-touch 180×180, SVG validat; afișare în tab pe o pagină veche și pe `/dev/site/`.

### Efort estimat

**~2 zile-om:**

| Lucru | Efort |
| --- | --- |
| Dependențe, configurare, Tailwind, tokenuri, CSS de bază | 0,5 zi |
| Componentele (Logo, Header cu meniu, Footer, CrisisNotice, PhoneLink) și layout-ul | 0,5–0,75 zi |
| Gărzile noi (config, telefon, mărturii), cu demonstrațiile | 0,25 zi |
| Favicon, `/dev/site/` | 0,25 zi |
| Verificare (fără JS, meniu, reduced motion, diff vizual) și raport | 0,5 zi |

### Ce nu intră în etapa 1

Paginile reale (rămân pe `Base.astro`), componentele de conținut (etapa 2), fotografiile, chestionarul, cartonașele,
formularul, fonturile noi, upgrade-ul de Astro și orice text nou.
