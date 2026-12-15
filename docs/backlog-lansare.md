# Backlog — de făcut înainte de lansare (`isLive = true`)

Lista punctelor care trebuie rezolvate înainte de comutarea la `isLive = true`. Bifează-le pe rând, iar detaliile sunt în raportul indicat.

## Deschise

- [ ] **Imaginea OG și `Person.image` se refac după confirmarea titulaturii.**
  - `public/images/og-default.png` conține acum textul „PSIHOLOG · PSIHOTERAPEUT CBT”;
  - `Person.image` din JSON-LD indică spre aceeași imagine.

  După ce Roxana confirmă titulatura (`identity.jobTitle` / `credentialLine`, acum provizorii), se refac:
  - imaginea OG, cu titulatura confirmată și cu fonturile self-hosted;
  - `Person.image`, care ar trebui să indice spre portretul real (`IMG_9806`), nu spre cardul OG.

  Sursa: `docs/homepage-editorial.md` §5 și §15.

- [ ] **Saltul H3 → H5 din footer**, la verificarea finală de accesibilitate. Footer-ul folosește `<h5>` pentru „Navigare / Servicii / Contact”. Pe homepage, de exemplu, ultimul titlu dinaintea footer-ului e un H3 (cardurile de articole), deci ierarhia sare un nivel. Problema exista dinainte; footer-ul n-a fost atins în taskurile de până acum. Sursa: `docs/homepage-editorial.md` §11.1.

- [ ] **Semnătura ca SVG** (corecția 2 din `docs/perf-hero-lcp.md` §4): când avem semnătura reală, `<Semnatura svg={…} />` și scoatem fontul Mrs Saint Delafield (`signature.css`, `signature-latin.woff2`). Câștig estimat: −78 ms LCP, −19 KB.
- [ ] **Săgeata „→” (U+2192) nu e în niciun font web.** Pe homepage, 6 link-uri o desenează cu fontul de sistem. Remediere: `<Icon name="arrow" />` cu `aria-hidden`, în locul caracterului. Detectată de `scripts/check-font-coverage.mjs`; sursa: `docs/perf-hero-lcp.md` §6.4.

## Notate deja în alte rapoarte (pentru o singură listă)

- [ ] Textele provizorii (22) și cele 2 câmpuri de config din `PROVISIONAL`. Build-ul de producție pică până sunt înlocuite. Sursa: `docs/homepage-editorial.md` §10.
- [ ] Titulatura în toate locurile din tabelul `docs/homepage-editorial.md` §15: header/footer (`identity.subtitle`), `<title>`, `/despre`, `llms.txt`.
- [ ] Cele 3 afirmații de verificat ca fapt din „Cum lucrăm”: platforma video securizată, programarea care se ajustează la fusul orar, prima discuție fără obligații.
- [ ] Apartenența la COPSI (footer, `/despre`, `Person.memberOf`): `copsiMembership` nu e placeholder, deși `copsiCode` este. Regula 8 din CLAUDE.md.
- [ ] Ambalajul „The Box of Emotions” vizibil în `IMG_9806` / `IMG_9825`: de clarificat dacă asocierea de marcă e asumată. Sursa: `docs/homepage-editorial.md` §7 D11.
- [ ] `pages-build-deployment` (builderul legacy Jekyll) eșuează la fiecare push. Sursa: `docs/patch-urgenta.md`, punctul 1.
