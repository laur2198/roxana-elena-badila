/**
 * Constante globale ale site-ului.
 *
 * Toate valorile marcate cu `[[DE COMPLETAT]]` trebuie înlocuite cu date reale
 * de către proprietară/dev înainte de lansare. Vezi secțiunea 14 din brief.
 */

/**
 * Comutator de lansare. Cât timp este `false`, site-ul este tratat ca NEPUBLICAT:
 *   1. `SEO.astro` emite `<meta name="robots" content="noindex, nofollow">` pe TOATE paginile;
 *   2. `src/pages/robots.txt.ts` permite explicit crawling-ul, ca meta-ul de mai sus
 *      să poată fi citit și procesat (vezi comentariul din acel fișier).
 *
 * Trecerea pe `true` elimină automat ambele. NU o face înainte ca:
 *   - toate placeholderele `[[...]]` să fie completate;
 *   - datele de contact să fie reale și funcționale;
 *   - credențialele afirmate (COPSI) să fie verificate.
 */
export const isLive = false;

/**
 * Eticheta butoanelor care duc spre /contact — sursă unică pentru toate cele 6 CTA-uri
 * (Header, ContactCta, Acasă ×2, pagină de serviciu, articol de blog).
 *
 * Cât timp `isLive` este `false`, programările nu sunt deschise și nu există niciun
 * canal de contact, deci butonul nu poate promite o programare. Textul e neutru și
 * descrie destinația, nu o acțiune imposibilă.
 *
 * Când `isLive` devine `true`, eticheta revine singură la textul de lansare —
 * fără să mai caute nimeni prin fișiere. Structura CTA-urilor rămâne intactă.
 */
export const CTA_LABEL = isLive ? 'Programează o ședință' : 'Cum luăm legătura';

export const SITE = {
  /** Originul site-ului (fără cale). Pentru project site = https://USER.github.io.
   *  Calea de bază (/roxana-elena-badila) se adaugă prin withBase()/BASE_URL. */
  url: 'https://laur2198.github.io',
  name: 'Roxana Elena Bădilă',
  shortName: 'Roxana Elena Bădilă',
  subtitle: 'Psiholog · Psihoterapeut CBT',
  defaultTitle: 'Roxana Elena Bădilă · Psiholog & Psihoterapeut CBT online',
  defaultDescription:
    'Psihoterapie individuală online pentru adulți din Brașov și din toată țara, în terapie cognitiv-comportamentală (CBT).',
  locale: 'ro_RO',
  lang: 'ro',
  /**
   * Imagine OG implicită (în /public), PNG 1200×630.
   * Card temporar, doar nume + titlu profesional, pe culorile din global.css.
   * Fonturile sunt fallback de sistem (Fraunces/Inter nu sunt self-hosted încă).
   */
  defaultOgImage: '/images/og-default.png',
} as const;

/**
 * Date de contact.
 *
 * NU există cabinet fizic. Câmpurile de adresă (stradă, cod poștal, județ),
 * coordonatele GEO, programul și URL-urile de hartă au fost ELIMINATE, nu golite:
 * erau placeholdere sau valori demonstrative publicate ca fapte, inclusiv în JSON-LD.
 * Nu se readaugă decât dacă apare o locație reală.
 *
 * Telefonul, WhatsApp-ul și e-mailul au fost de asemenea ELIMINATE: erau
 * placeholdere randate ca date reale (`[[TELEFON]]`, `tel:+407XXXXXXXX`,
 * `mailto:[[EMAIL]]`, `wa.me/407XXXXXXXX`). Un canal de contact fals e mai
 * dăunător decât absența lui. Se readaugă doar cu valori verificate.
 *
 * NOTĂ: după eliminarea nodului de adresă din JSON-LD, cele două câmpuri rămase
 * nu mai alimentează schema, ci doar afișarea din footer — numele `CONTACT`
 * devine astfel înșelător. Datorie tehnică asumată; nu se redenumește acum.
 */
export const CONTACT = {
  addressLocality: 'Brașov',
  addressCountry: 'RO',
} as const;

/**
 * Credențiale profesionale — afișate pentru E-E-A-T / YMYL.
 *
 * `copsiCode` (placeholder `[[COD COPSI]]`) și `copsiProfileUrl` (gol) au fost
 * eliminate: se randau ca un chip „de completat" vizibil publicului.
 *
 * ATENȚIE: `copsiMembership` este afișată în footer ca afirmație („Membră ...").
 * Este NEVERIFICATĂ și blochează trecerea `isLive` pe `true`.
 */
export const CREDENTIALS = {
  jobTitle: 'Psiholog clinician (sub supervizare) & Psihoterapeut CBT',
  alumniOf: 'Universitatea Babeș-Bolyai, Cluj-Napoca',
  copsiMembership: 'Colegiul Psihologilor din România (COPSI)',
} as const;

/** Profiluri sociale / externe (folosite în schema `sameAs`). */
export const SOCIAL = {
  linkedin: 'https://www.linkedin.com/in/roxana-elena-badila-542b5632b/',
} as const;

/** sameAs pentru JSON-LD — toate profilurile reale din SOCIAL. */
export const SAME_AS: string[] = Object.values(SOCIAL).filter(Boolean);

/** Navigația principală. */
export const NAV_LINKS = [
  { href: '/despre', label: 'Despre mine' },
  { href: '/servicii', label: 'Servicii', hasDropdown: true },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact' },
] as const;

/** Serviciile — sursă unică pentru nav dropdown, index servicii și internal linking. */
export const SERVICES = [
  {
    slug: 'psihoterapie-individuala',
    title: 'Psihoterapie individuală adulți',
    navLabel: 'Psihoterapie individuală adulți',
    short:
      'Ședințe individuale de psihoterapie cognitiv-comportamentală (CBT) pentru adulți, online.',
    serviceType: 'Psihoterapie individuală (CBT)',
  },
  {
    slug: 'evaluare-psihologica',
    title: 'Evaluare psihologică clinică',
    navLabel: 'Evaluare psihologică clinică',
    short:
      'Evaluare și psihodiagnostic clinic pentru adulți, în context terapeutic sau la solicitare.',
    serviceType: 'Evaluare psihologică clinică',
  },
  {
    slug: 'consiliere-psihologica',
    title: 'Consiliere psihologică',
    navLabel: 'Consiliere psihologică',
    short:
      'Sprijin punctual pentru perioade dificile, decizii importante sau momente de cumpănă.',
    serviceType: 'Consiliere psihologică',
  },
  {
    slug: 'sedinte-online',
    title: 'Ședințe online',
    navLabel: 'Ședințe online',
    short:
      'Ședințe online, de oriunde te-ai afla — comod și confidențial.',
    serviceType: 'Psihoterapie online',
  },
] as const;

export type ServiceMeta = (typeof SERVICES)[number];
