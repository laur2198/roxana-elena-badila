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
    readonly subtitle: string;
    /** Titulatura din JSON-LD (`Person.jobTitle`, `hasOccupation`) și din llms.txt. */
    readonly jobTitle: string;
    /**
     * Titulatura completă afișată pe coperta homepage-ului, sub buton.
     * Separată de `jobTitle` ca să poată fi formulată pentru cititor.
     */
    readonly credentialLine: string;
    readonly defaultTitle: string;
    readonly defaultDescription: string;
    readonly lang: string;
    readonly locale: string;
    /**
     * Marcaj geografic, NU adresă. Practica e exclusiv online; orașul apare
     * doar ca reper („pentru adulți din Brașov — online"). Nu adăuga stradă,
     * cod poștal sau coordonate — vezi CLAUDE.md.
     */
    readonly city: string;
    readonly country: string;
    /**
     * `<meta name="theme-color">` — bara browserului pe mobil. Un atribut HTML
     * nu poate citi o proprietate CSS, deci valoarea e duplicată manual din
     * `--bg` (src/styles/tokens.css). Se schimbă împreună.
     */
    readonly themeColor: string;
  };
  /** Canale de contact. Placeholdere cât timp nu sunt reale și testate. */
  readonly contact: {
    readonly phone: string;
    readonly phoneE164: string;
    readonly email: string;
    readonly whatsapp: string;
  };
  /** Credențiale profesionale. NU se afirmă public până nu sunt verificate. */
  readonly professional: {
    readonly copsiCode: string;
    readonly attestationNumber: string;
    readonly copsiMembership: string;
    readonly copsiUrl: string;
    readonly university: string;
    readonly supervisor: string;
  };
  /** Condiții comerciale. Informație publică — se afișează pe /preturi. */
  readonly commercial: {
    readonly sessionPriceRON: number | null;
    readonly sessionPriceEUR: number | null;
    readonly sessionPriceGBP: number | null;
    readonly sessionDurationMin: number;
    readonly cancellationNoticeHours: number;
  };
  /** Programare. */
  readonly booking: {
    readonly calendarUrl: string;
    readonly baseTimezone: string;
  };
  /** URL-uri. `origin` + `basePath` sunt SINGURA definiție a adresei site-ului. */
  readonly urls: {
    readonly origin: string;
    readonly basePath: string;
    readonly ogImage: string;
    readonly social: Readonly<Record<string, string>>;
  };
}

export const siteConfig = {
  identity: {
    name: 'Roxana Elena Bădilă',
    shortName: 'Roxana Elena Bădilă',
    subtitle: 'Psiholog · Psihoterapeut CBT',
    // PROVIZORIU (vezi PROVISIONAL mai jos). Formulare prudentă până confirmă
    // Roxana: ambele calități „în supervizare”, fără „CBT”. Varianta veche,
    // „Psiholog clinician (sub supervizare) & Psihoterapeut CBT”, prezenta
    // psihoterapia ca fiind fără supervizare — neconfirmat.
    jobTitle: 'Psiholog clinician în supervizare și psihoterapeut în supervizare',
    credentialLine: 'Psiholog clinician în supervizare și psihoterapeut în supervizare',
    defaultTitle: 'Roxana Elena Bădilă · Psiholog & Psihoterapeut CBT online',
    defaultDescription:
      'Psihoterapie individuală online pentru adulți din Brașov și din toată țara, în terapie cognitiv-comportamentală (CBT).',
    lang: 'ro',
    locale: 'ro_RO',
    city: 'Brașov',
    country: 'România',
    themeColor: '#FAF7F2', // = --bg
  },

  contact: {
    phone: '[[TELEFON]]',
    phoneE164: '[[TELEFON_E164]]',
    email: '[[EMAIL]]',
    whatsapp: '[[WHATSAPP]]',
  },

  professional: {
    copsiCode: '[[COD COPSI]]',
    attestationNumber: '[[NUMĂR ATESTAT]]',
    copsiMembership: 'Colegiul Psihologilor din România (COPSI)',
    copsiUrl: 'https://www.copsi.ro/',
    university: 'Universitatea Babeș-Bolyai, Cluj-Napoca',
    supervisor: '[[SUPERVIZOR]]',
  },

  commercial: {
    sessionPriceRON: null,
    sessionPriceEUR: null,
    sessionPriceGBP: null,
    sessionDurationMin: 50,
    cancellationNoticeHours: 24,
  },

  booking: {
    calendarUrl: '[[URL CALENDAR]]',
    baseTimezone: 'Europe/Bucharest',
  },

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
     *   SITE_URL=https://roxanabadila.ro (producție). Vezi docs/cloudflare-pages.md.
     * `withBase()` devine no-op automat când basePath e gol.
     */
    origin: 'https://laur2198.github.io',
    basePath: '/roxana-elena-badila',
    /** PNG 1200×630. Card temporar: nume + titlu, fonturi fallback de sistem. */
    ogImage: '/images/og-default.png',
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
 *   3. `CTA_LABEL` folosește textul neutru;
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
 * Eticheta butoanelor care duc spre /contact — sursă unică pentru cele 6 CTA-uri.
 * Cât timp `isLive` e `false`, nu există canal de contact, deci butonul nu poate
 * promite o programare: textul descrie destinația. La `true` revine singur.
 */
export const CTA_LABEL = isLive ? 'Programează o ședință' : 'Cum luăm legătura';

/**
 * Câmpuri din config cu valoare PROVIZORIE, neconfirmată de Roxana.
 * `layouts/Base.astro` emite pentru fiecare un comentariu `<!-- [[PROVIZORIU: …]] -->`
 * pe toate paginile, deci build-ul de PRODUCȚIE pică până când lista e goală
 * (garda: scripts/check-placeholders.mjs). Valorile rămân lizibile, fără paranteze,
 * pentru că alimentează JSON-LD.
 *
 * Scoate un câmp din listă doar după confirmarea formulării exacte.
 */
export const PROVISIONAL: readonly string[] = [
  'identity.jobTitle — titulatura din JSON-LD',
  'identity.credentialLine — titulatura de pe copertă',
];

/** `sameAs` pentru JSON-LD — toate profilurile reale din `urls.social`. */
export const SAME_AS: string[] = Object.values(siteConfig.urls.social).filter(Boolean);
