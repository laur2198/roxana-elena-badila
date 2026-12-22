/**
 * SURSA UNICĂ DE ADEVĂR a site-ului.
 *
 * Tot ce e variabil — identitate, contact, credențiale, prețuri, programare,
 * URL-uri — se editează AICI și nicăieri altundeva. Nimic hardcodat în pagini.
 *
 * ─── REGULI DE INTEGRITATE ────────────────────────────────────────────────
 *
 * 1. DATE PURE. Acest fișier este importat și de `astro.config.mjs`, care e
 *    încărcat ÎNAINTE de runtime-ul Astro. Nu importa nimic din `astro:*`, nu
 *    folosi `import.meta.env` și nu importa `lib/url.ts` — configul ar crăpa
 *    sau ar primi valori nedefinite. Doar literale și constante derivate.
 *
 * 2. REPO PUBLIC. Orice valoare pusă aici devine publică pe GitHub la push,
 *    INDIFERENT dacă e randată vreodată pe site. Garda din
 *    `scripts/check-placeholders.mjs` scanează `dist/`, deci NU prinde o
 *    scurgere din acest fișier.
 *
 * 3. FĂRĂ COORDONATE DE PLATĂ. Nu adăuga IBAN, sort code, număr de cont sau
 *    orice altă coordonată bancară — nici măcar ca placeholder. Structura
 *    goală invită completarea, iar git păstrează istoricul chiar și după
 *    ștergere. Coordonatele de plată se transmit privat, în e-mailul de
 *    confirmare a programării, dintr-un worker cu variabile de mediu.
 *    Vezi CLAUDE.md și secțiunea 10 din docs/patch-urgenta.md.
 *
 * 4. PLACEHOLDERELE SUNT PERMISE AICI, dar nu în `dist/`. Un `[[...]]` în acest
 *    fișier e în regulă cât timp nimic nu îl randează. Dacă ajunge în build,
 *    garda oprește build-ul.
 */

export interface SiteConfig {
  /** Cine e persoana și cum se prezintă. */
  readonly identity: {
    readonly name: string;
    readonly shortName: string;
    /** Sub nume, în header și footer. Descrie serviciul, nu titulatura. */
    readonly subtitle: string;
    /**
     * Poziționarea, o frază: footer și intro-ul paginilor de serviciu. Publicul principal
     * e diaspora; Brașov apare doar pentru ședințele față în față, la cerere.
     */
    readonly reach: string;
    /**
     * Titulatura, varianta scurtă: JSON-LD (`Person.jobTitle`, `hasOccupation.name`),
     * llms.txt, /despre (title, description, primul paragraf) și imaginea OG.
     */
    readonly credentialShort: string;
    /** Titulatura completă afișată pe coperta homepage-ului, sub buton. */
    readonly credentialLine: string;
    /** Numele scurt: imaginea OG (scripts/build-og.mjs) și <title>-ul de pe /despre. */
    readonly cardName: string;
    readonly defaultTitle: string;
    readonly defaultDescription: string;
    readonly lang: string;
    readonly locale: string;
    /**
     * NU adresă. Practica e online pe primul loc; orașul e locul ședințelor față în
     * față ocazionale, la cerere, într-un spațiu închiriat. Nu adăuga stradă,
     * cod poștal sau coordonate — vezi CLAUDE.md.
     */
    readonly city: string;
    readonly country: string;
    /**
     * `<meta name="theme-color">` — bara browserului pe mobil. Un atribut HTML
     * nu poate citi o proprietate CSS, deci valoarea e duplicată manual din
     * `cream.DEFAULT` (tailwind.config.cjs), fundalul paginilor. Se schimbă împreună.
     */
    readonly themeColor: string;
  };
  /** Canale de contact. Placeholdere cât timp nu sunt reale și testate. */
  readonly contact: {
    /**
     * Telefonul, așa cum se afișează (ex. '0722 123 456'). OPȚIONAL la lansare (decizia D14):
     * șir gol = fără telefon, nimic nu se randează. `[[…]]` nu e permis aici.
     */
    readonly phoneDisplay: string;
    /**
     * Același număr în format E.164 (ex. '+40722123456'): sursa link-urilor `tel:` și `wa.me`.
     * Obligatoriu dacă `phoneDisplay` e completat; verificat de scripts/check-config.mjs
     * (`^\+[1-9]\d{7,14}$`), înainte de build.
     */
    readonly phoneE164: string;
    /** Obligatoriu la lansare (CLAUDE.md, „Ce se schimbă la lansare”). */
    readonly email: string;
    /** Link WhatsApp pe același număr, generat DOAR din `phoneE164`. Fără număr, nu apare. */
    readonly whatsapp: boolean;
    /**
     * Profilul de Instagram, unde Roxana anunță grupurile pentru copii. OPȚIONAL (D38): gol = „pe Instagram”
     * rămâne text simplu, fără link și fără blocaj.
     */
    readonly instagramUrl: string;
  };
  /** Credențiale profesionale. NU se afirmă public până nu sunt verificate. */
  readonly professional: {
    readonly copsiCode: string;
    readonly attestationNumber: string;
    readonly copsiMembership: string;
    /** Aceeași denumire la genitiv, pentru „Membră a …” (corectura D18). */
    readonly copsiMembershipGenitive: string;
    readonly copsiUrl: string;
    /** Registrul Unic COPSI, public: de aici se verifică atestatul. */
    readonly registryUrl: string;
    /** Legea nr. 213/2004, pe Portalul Legislativ (legislatie.just.ro), forma consolidată. */
    readonly lawUrl: string;
    /**
     * Codul deontologic al profesiei de psiholog cu drept de liberă practică, pe Portalul
     * Legislativ (forma consolidată). NU PDF-ul de pe copsi.ro: e o formă consolidată
     * „valabilă până la 31-08-2022”, depășită.
     */
    readonly deontologyCodeUrl: string;
    readonly university: string;
    readonly supervisor: string;
  };
  /**
   * Date de identificare a furnizorului (Legea 365/2002, art. 5) și a operatorului
   * de date (GDPR). Se afișează DOAR pe /confidentialitate, în „Date de identificare”.
   * Interzis în header, footer, copertă, texte de marketing și JSON-LD (fără
   * `LocalBusiness`, fără `address`): denumirea conține „Cabinet”, formă juridică
   * de exercitare, nu un spațiu fizic. Garda permite „cabinet” doar ca `entityName`
   * exact, doar pe acea pagină.
   */
  readonly legal: {
    readonly entityName: string;
    readonly rupNumber: string;
    readonly fiscalCode: string;
    /** Sediul înregistrat. Poate fi domiciliul: îl decide Roxana, nu se preia din registru. */
    readonly registeredAddress: string;
  };
  /** Condiții comerciale. Informație publică — se afișează pe /preturi. */
  readonly commercial: {
    /** Ședință individuală, adulți (psihoterapie sau consiliere). */
    readonly sessionPriceRON: number | null;
    /** Online, din afara țării (rândul în euro). */
    readonly sessionPriceEUR: number | null;
    /** Același rând, pentru Marea Britanie: afișat lângă euro doar dacă e completat (Î6). */
    readonly sessionPriceGBP: number | null;
    /** Ședință pentru copii și adolescenți. */
    readonly childSessionPriceRON: number | null;
    /** Ședință de consiliere pentru părinți. */
    readonly parentSessionPriceRON: number | null;
    /** Evaluare psihologică: prețul de pornire („de la”). */
    readonly evaluationFromRON: number | null;
    /** O întâlnire de grup pentru copii. */
    readonly groupMeetingPriceRON: number | null;
    /** Pachetul opțional de 4 ședințe: rândul apare doar dacă e completat. */
    readonly packageOf4PriceRON: number | null;
    readonly sessionDurationMin: number;
    readonly cancellationNoticeHours: number;
  };
  /** Programare. */
  readonly booking: {
    readonly calendarUrl: string;
    readonly baseTimezone: string;
  };
  /**
   * Mărturiile din src/content/reviews.ts se pot publica DOAR cu acest flag pus explicit pe `true`
   * (decizia D10): consimțământ scris al fiecărui client, anonimizare și regula din Codul deontologic
   * COPSI verificate. Garda: scripts/check-config.mjs pică dacă lista are elemente și flag-ul e `false`.
   */
  readonly reviewsApproved: boolean;
  /** URL-uri. `origin` + `basePath` = adresa implicită; o suprascrie doar SITE_URL la build. */
  readonly urls: {
    readonly origin: string;
    readonly basePath: string;
    readonly ogImage: string;
    /** Fotografia pentru `Person.image`, generată la build (src/pages/images/roxana-badila.jpg.ts). */
    readonly personImage: string;
    readonly social: Readonly<Record<string, string>>;
  };
}

export const siteConfig = {
  identity: {
    name: 'Roxana Elena Bădilă',
    shortName: 'Roxana Elena Bădilă',
    subtitle: 'Psihoterapie CBT online',
    reach: 'Online, de oriunde ai fi — inclusiv din afara țării. Față în față în Brașov, la cerere.',
    // Titulatura verificată în Registrul Unic COPSI (versiunea 09.12.2026): atestat
    // 34335; Psihologie clinică — practicant, în supervizare; Psihoterapie
    // cognitiv-comportamentală — practicant, în supervizare. „CBT” e confirmat, dar
    // DOAR împreună cu „în supervizare”. Formularea exactă o alege Roxana: ambele
    // câmpuri sunt PROVIZORII (vezi PROVISIONAL mai jos).
    credentialShort: 'Psiholog clinician și psihoterapeut CBT, în supervizare',
    credentialLine:
      'Psiholog clinician practicant în supervizare · Psihoterapeut cognitiv-comportamental practicant în supervizare',
    cardName: 'Roxana Bădilă',
    defaultTitle: 'Roxana Elena Bădilă · Psihoterapie CBT online',
    // = homeMeta.description din redesign v3 (draft: `draft:acasa:meta` pe homepage). Folosit și de llms.txt.
    defaultDescription:
      'Psihoterapie cognitiv-comportamentală (CBT) pentru adulți, copii și părinți, și evaluare psihologică — online, în limba română, de oriunde, și față în față în Brașov.',
    lang: 'ro',
    locale: 'ro_RO',
    city: 'Brașov',
    country: 'România',
    themeColor: '#FAF7F2', // = cream.DEFAULT (tailwind.config.cjs)
  },

  contact: {
    // Telefonul e opțional (D14): gol = fără telefon. Dacă se completează, ambele câmpuri.
    phoneDisplay: '',
    phoneE164: '',
    // OBLIGATORIU la lansare (D38): gol = lipsește; /contact/ ascunde rândul și emite `blocker:contact-email`.
    email: '',
    whatsapp: false,
    instagramUrl: '',
  },

  professional: {
    copsiCode: '[[COD COPSI]]',
    // Verificat în Registrul Unic COPSI, versiunea 09.12.2026.
    attestationNumber: '34335',
    copsiMembership: 'Colegiul Psihologilor din România (COPSI)',
    copsiMembershipGenitive: 'Colegiului Psihologilor din România (COPSI)',
    copsiUrl: 'https://www.copsi.ro/',
    registryUrl: 'https://www.copsi.ro/registre',
    // (A) = formă consolidată pe portal; verificat manual 16.12.2026 (D51 o confirmă).
    // „LEGE (A) 213 27/05/2004”. Sursa unică: /confidentialitate/ și sursele articolelor (`urlFrom: lawUrl`).
    // Forma de bază nu se folosește nicăieri.
    lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/155198',
    // (A) = formă consolidată pe portal; verificat manual 16.12.2026.
    // „COD DEONT (A) 24/11/2018”, cu modificările din Hotărârea CN nr. 4/2023 (MO nr. 405/11.05.2023).
    // Nu 211126 (forma de bază din 2018) și nu PDF-ul de pe copsi.ro (valabil până la 31-08-2022).
    deontologyCodeUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/267043',
    university: 'Universitatea Babeș-Bolyai, Cluj-Napoca',
    supervisor: '[[SUPERVIZOR]]',
  },

  legal: {
    // PROVIZORIU: denumirea exactă o confirmă Roxana (<Provizoriu> pe /confidentialitate).
    entityName: 'Cabinet individual de psihologie Bădilă Roxana-Elena',
    rupNumber: '1BV18269',
    fiscalCode: '54705159',
    // OBLIGATORIU la lansare (D38). Gol = „De completat” pe /confidentialitate/ + blocker:confidentialitate-sediu
    // (producția rămâne oprită). Apare doar acolo (regula 1; garda din check-placeholders).
    registeredAddress: '',
  },

  // Prețurile sunt informație publică (regula 3): rămân aici. Coordonatele de plată NU (niciodată în repo).
  // /tarife/ se generează abia când toate prețurile de bază sunt completate (D16/Î6); GBP și pachetul sunt opționale.
  commercial: {
    sessionPriceRON: null,
    sessionPriceEUR: null,
    sessionPriceGBP: null,
    childSessionPriceRON: null,
    parentSessionPriceRON: null,
    evaluationFromRON: null,
    groupMeetingPriceRON: null,
    packageOf4PriceRON: null,
    sessionDurationMin: 50,
    cancellationNoticeHours: 24,
  },

  booking: {
    // Doar pentru ședințele ONLINE. Ședințele față în față se stabilesc prin e-mail (/contact).
    // OPȚIONAL (D38): gol = link-ul spre calendar nu apare, fără blocaj.
    calendarUrl: '',
    baseTimezone: 'Europe/Bucharest',
  },

  // Mărturii: vezi interfața. Rămâne `false` până la verificarea completă (D10).
  reviewsApproved: false,

  urls: {
    /**
     * ─── ADRESA SITE-ULUI — VALOAREA IMPLICITĂ ─────────────────────────────
     * Implicit aici, suprascrisă doar de variabila de mediu SITE_URL la build
     * (scripts/site-url.mjs). Nu le duplica nicăieri; în cod folosește
     * `absoluteUrl()` din lib/url.ts, nu aceste câmpuri direct.
     *
     * IMPLICIT — GitHub Pages project site (build-ul din GitHub Actions):
     *   origin: 'https://laur2198.github.io'   basePath: '/roxana-elena-badila'
     *
     * CLOUDFLARE PAGES — nu se schimbă nimic aici: proiectul Pages setează
     *   SITE_URL=https://psihologroxanabadila.ro (producție). Vezi docs/cloudflare-pages.md.
     * `withBase()` devine no-op automat când basePath e gol.
     */
    origin: 'https://laur2198.github.io',
    basePath: '/roxana-elena-badila',
    /** PNG 1200×630 generat de scripts/build-og.mjs (`npm run og`); verificat de scripts/check-og.mjs. */
    ogImage: '/images/og-default.png',
    personImage: '/images/roxana-badila.jpg',
    /** Profiluri reale și verificabile. Alimentează `sameAs` din JSON-LD. */
    social: {
      linkedin: 'https://www.linkedin.com/in/roxana-elena-badila-542b5632b/',
    },
  },
} as const satisfies SiteConfig;

/**
 * Comutator de lansare. Cât timp este `false`, site-ul e tratat ca NEPUBLICAT:
 *   1. `SEO.astro` emite `<meta name="robots" content="noindex, nofollow">` pe toate paginile;
 *   2. `src/pages/robots.txt.ts` permite explicit crawling-ul, ca meta-ul să fie citit;
 *   3. `/contact` afișează textele „Programările se deschid în curând” (H1, paragraf, description);
 *   4. `scripts/check-placeholders.mjs` relaxează verificările de lansare.
 *
 * NU trece pe `true` înainte ca:
 *   - toate placeholderele `[[...]]` să fie completate;
 *   - datele de contact să fie reale și testate;
 *   - credențialele afirmate (COPSI) să fie verificate — inclusiv `Person.memberOf` din JSON-LD;
 *   - fotografiile reale să înlocuiască casetele placeholder.
 *
 * NOTĂ: `scripts/check-placeholders.mjs` citește această linie ca TEXT, prin regex.
 * Păstreaz-o ca literal boolean pe un singur rând.
 */
export const isLive = false;

/**
 * Eticheta UNICĂ a tuturor butoanelor de acțiune (header, copertă, blocul verde,
 * finalul paginilor, articole). Toate duc la /contact/; singurul link direct spre
 * calendar e butonul „Alege o oră în calendar” de pe /contact.
 */
export const CTA_LABEL = 'Programează o primă discuție';

/**
 * Câmpuri din config cu valoare PROVIZORIE: faptul e verificat (ex. titulatura, în
 * Registrul Unic COPSI), dar formularea exactă n-a ales-o încă Roxana.
 * `layouts/Site.astro` emite pentru fiecare un comentariu `<!-- [[PROVIZORIU: …]] -->`
 * pe toate paginile, deci build-ul de PRODUCȚIE pică până când lista e goală
 * (garda: scripts/check-placeholders.mjs). Valorile rămân lizibile, fără paranteze,
 * pentru că alimentează JSON-LD.
 *
 * Scoate un câmp din listă doar după confirmarea formulării exacte.
 */
export const PROVISIONAL: readonly string[] = [
  'identity.credentialShort — titulatura scurtă: JSON-LD, llms.txt, /despre, imaginea OG',
  'identity.credentialLine — titulatura de pe copertă',
];

/** `sameAs` pentru JSON-LD — toate profilurile reale din `urls.social`. */
export const SAME_AS: string[] = Object.values(siteConfig.urls.social).filter(Boolean);
