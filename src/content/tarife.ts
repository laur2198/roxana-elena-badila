/**
 * /tarife/: textele (redesign v3, content/pricing.ts, verbatim, D36). Toate sunt DRAFTURI (draft:tarife:*).
 * Prețurile NU stau aici: fiecare rând numește un câmp din `commercial` (src/site.config.ts), sursa unică.
 * Pagina, link-urile din nav și footer și rândul din sitemap apar doar când prețurile de bază sunt completate
 * (D16/Î6; src/lib/tarife.ts). Date pure, fără importuri.
 */
export type Currency = 'RON' | 'EUR';

/** Câmpurile de preț din `siteConfig.commercial`. */
export type PriceKey =
  | 'sessionPriceRON'
  | 'sessionPriceEUR'
  | 'childSessionPriceRON'
  | 'parentSessionPriceRON'
  | 'evaluationFromRON'
  | 'groupMeetingPriceRON'
  | 'packageOf4PriceRON';

export interface PriceRow {
  id: string;
  service: string;
  detail: string;
  /** Câmpul din `commercial` cu prețul rândului. */
  price: PriceKey;
  currency: Currency;
  /** ex. „de la” la evaluări, al căror preț depinde de scop. */
  prefix?: string;
  unit: string;
  /** Un rând scurt sub rând (condiții, cum se stabilește prețul). */
  note?: string;
  /** Pagina serviciului. */
  to?: string;
}

export const pricingLink = { label: 'Tarife', to: '/tarife/' };
/** Link-ul de pe /servicii/ (v3, pages/Services.tsx). */
export const pricingServicesLabel = 'Vezi tarifele';

export const pricingMeta = {
  title: 'Tarife · Roxana Elena Bădilă',
  description:
    'Tarifele pentru psihoterapie, consiliere, consiliere pentru părinți, evaluare psihologică și grupuri. Online la același preț; anulare cu 24 de ore înainte.',
};

export const pricingPage = {
  breadcrumb: 'Tarife',
  eyebrow: 'Tarife',
  title: 'Tarife, spuse de la început',
  lead: 'Prețul îl știi înainte de prima ședință. Online și față în față costă la fel; pentru evaluări, prețul îl confirmăm după o scurtă discuție, în funcție de scop.',
  listTitle: 'Lista de prețuri',
  pendingLabel: 'De completat',
  packageLabel: 'Opțional',
};

export const priceRows: PriceRow[] = [
  {
    id: 'adulti',
    service: 'Ședință individuală\u00a0— adulți',
    detail: 'Psihoterapie sau consiliere, 50 de minute',
    price: 'sessionPriceRON',
    currency: 'RON',
    unit: 'ședința',
    to: '/servicii/psihoterapie-individuala/',
  },
  {
    id: 'copii',
    service: 'Copii și adolescenți',
    detail: 'Ședință individuală, adaptată vârstei',
    price: 'childSessionPriceRON',
    currency: 'RON',
    unit: 'ședința',
    to: '/servicii/psihoterapie-copii-adolescenti/',
  },
  {
    id: 'parinti',
    service: 'Consiliere pentru părinți',
    detail: 'Ședință de 50 de minute',
    price: 'parentSessionPriceRON',
    currency: 'RON',
    unit: 'ședința',
    to: '/servicii/consiliere-parinti/',
  },
  {
    id: 'diaspora',
    service: 'Online, din afara țării',
    detail: 'Ședință de 50 de minute, cu tariful în euro',
    price: 'sessionPriceEUR',
    currency: 'EUR',
    unit: 'ședința',
    to: '/servicii/sedinte-online/',
  },
  {
    id: 'evaluare',
    service: 'Evaluare psihologică',
    detail: 'Fișă sau raport de evaluare, pentru copii și adulți',
    price: 'evaluationFromRON',
    currency: 'RON',
    prefix: 'de la',
    unit: 'evaluarea',
    note: 'Preț confirmat după o scurtă discuție, în funcție de scop.',
    to: '/servicii/evaluare-psihologica/',
  },
  {
    id: 'grupuri',
    service: 'Grupuri pentru copii',
    detail: 'Preț pe întâlnire, anunțat la fiecare grup',
    price: 'groupMeetingPriceRON',
    currency: 'RON',
    unit: 'întâlnirea',
    to: '/servicii/dezvoltare-personala/',
  },
];

export const packageRow: PriceRow = {
  id: 'pachet-4',
  service: 'Pachet de 4 ședințe',
  detail: 'Pentru cine știe deja că vrea să înceapă. Este doar o variantă, nu o obligație.',
  price: 'packageOf4PriceRON',
  currency: 'RON',
  unit: 'pachetul',
  note: 'Ședințele neutilizate se pot rambursa proporțional dacă renunți.',
};

export interface PricingPolicy {
  term: string;
  /** null = not decided yet; shown as "De completat". */
  text: string | null;
}

export const pricingPolicies = {
  title: 'Bine de știut',
  items: [
    { term: 'Durata', text: 'O ședință durează 50 de minute.' },
    { term: 'Online', text: 'Ședințele online au același preț ca cele față în față.' },
    { term: 'Anulare', text: 'Poți anula sau muta o ședință cu cel puțin 24 de ore înainte.' },
    // Metoda de plată nu e decisă (ex. „transfer bancar”): doar NUMELE metodei, niciodată coordonate (regula 3).
    // null = „De completat” + blocker:tarife:plata.
    { term: 'Plată', text: null },
  ] satisfies PricingPolicy[],
};

export const pricingCta = {
  eyebrow: 'Contact',
  title: 'Ai o întrebare despre tarife?',
  text: 'Scrie-mi și îți răspund cât pot de repede. Prima discuție e una de cunoaștere, fără obligații.',
};
