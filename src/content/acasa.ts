/**
 * Homepage-ul: textele din redesign v3 (content/home.ts, content/audience.ts), VERBATIM (D36), generate o dată din sursă
 * prin transformări de text. Numele, fotografiile și butonul principal vin din config și din pagină.
 * Fără fotografie lângă scrisoare (D6). Date pure, fără importuri.
 */
export type Inline = string | { strong: string } | { em: string } | { instagram: string } | { text: string; to: string };
export type Rich = Inline[];

export const hero = {
  // Draft (Roxana to review): the old kicker said "online" only; she now also works in Brașov.
  kicker: 'Psihoterapie CBT, în limba română',
  /** Roxana's own headline (from her Word document). "nevoii tale" is set in rose italic. */
  title: ['Terapia care se potrivește ', { em: 'nevoii tale' }, ', oriunde te-ai afla.'] as Rich,
  // Subtitle: variant A from docs/variante-texte-roxana.md (section 2).
  subtitle:
    'Psihoterapie cognitiv-comportamentală pentru adulți, copii și părinți — online, în limba română, de oriunde, și față în față în Brașov.',
  /** Facts strip right under the subtitle (Roxana's list). Never a fixed address: she has no fixed cabinet. */
  facts: ['Online', 'Fizic: Brașov', 'În română', 'În fusul tău orar', '50 de minute'],
  factsLabel: 'Pe scurt',
  /** The two professional titles from person.credentials, each set as a small card: role + status line. */
  credentials: [
    { title: 'Psiholog clinician', status: 'practicant în supervizare' },
    { title: 'Psihoterapeut cognitiv-comportamental', status: 'practicant în supervizare' },
  ],
  /**
   * The old headline, softened at Roxana's request ("Nu trebuie" → "Nu e nevoie"). It now sits on the
   * paper slip under the photo (it replaces "Aici poți veni așa cum ești.").
   */
  photoCaption: '„Nu e nevoie să știi exact ce simți ca să începi.”',
};

export const letter = {
  /** Visually hidden heading on the current site. */
  title: 'O scrisoare de la Roxana',
  greeting: 'Dragă tu, care citești asta poate târziu în noapte, poate departe de casă,',
  paragraphs: [
    'nu e nevoie să ai o problemă „destul de mare” ca să-ți fie greu. Uneori e doar o oboseală care nu trece, un dor fără nume sau senzația că vorbești cu toată lumea, dar nu cu tine.',
    'În ședințele noastre nu te grăbește nimeni. Căutăm împreună cuvintele, în ritmul tău.',
  ],
  // Fixed: the current site signs "Roxana Roxana".
  signature: 'Roxana',
};

export const howWeWork = {
  // Draft: the old title ("Terapie care se potrivește vieții tale, oriunde ai fi.") now echoed the hero headline.
  title: 'Online sau față în față, în ritmul tău.',
  facts: [
    {
      title: 'Online',
      text: 'Pe o platformă video securizată, de acasă.',
      link: { label: 'Cum funcționează terapia online', to: '/servicii/sedinte-online/' },
    },
    // Draft: Brașov in person, never a fixed address.
    { title: 'Fizic: Brașov', text: 'Față în față, în Brașov, la cerere.' },
    { title: 'În română', text: 'Pentru că emoțiile se spun mai ușor în limba maternă.' },
    {
      title: 'În fusul tău orar',
      text: 'Germania, Italia, UK sau România: programarea se ajustează singură.',
    },
    { title: '50 de minute', text: 'Prima discuție e una de cunoaștere, fără obligații.' },
  ],
  // v3 arată doar acțiunea secundară (butonul principal e deja în copertă).
  secondaryCta: { label: 'Vezi serviciile', to: '/servicii/' },
};

export const interview = {
  /** Visually hidden heading on the current site. */
  title: 'Despre Roxana',
  quote: '„Terapia nu înseamnă să fii reparat. Înseamnă să fii, în sfârșit, ascultat.”',
  // Fixed: the current site says "Roxana Bădilă" here.
  /** Se compune în pagină cu numele din config: `${identity.name}, despre de ce face meseria asta` (v3, corectat). */
  quoteCaptionSuffix: 'despre de ce face meseria asta',
  text: 'Lucrez online cu oameni din România și din diaspora. Practic psihoterapia în supervizare, adică munca mea e discutată periodic cu un psiholog cu experiență.',
  link: { label: 'Povestea mea', to: '/despre/' },
};

export const articlesTeaser = {
  title: 'Din articole',
  moreLink: { label: 'Toate articolele', to: '/blog/' },
};

// „Pentru cine lucrez” (audience.ts): titlurile și descrierile sunt ale Roxanei.
export interface AudienceRow {
  id: string;
  title: string;
  text: string;
  to: string;
}

export const audienceSection = {
  eyebrow: 'Servicii',
  title: 'Pentru cine lucrez',
  cbtLink: { label: 'Pentru ce este eficientă CBT', to: '/servicii/#eficienta-cbt' },
};

export const audienceRows: AudienceRow[] = [
  {
    id: 'copii',
    title: 'Copii și adolescenți',
    text: 'Emoții mari, frici, crize, schimbări greu de dus.',
    to: '/servicii/psihoterapie-copii-adolescenti/',
  },
  {
    id: 'parinti',
    title: 'Părinți',
    text: 'Când nu mai știi cum să reacționezi, inclusiv dacă ai un copil cu autism.',
    to: '/servicii/consiliere-parinti/',
  },
  {
    id: 'adulti',
    title: 'Adulți',
    text: 'Anxietate, stres, perioade în care simți că nu mai faci față.',
    to: '/servicii/psihoterapie-individuala/',
  },
  {
    id: 'dezvoltare',
    title: 'Dezvoltare personală',
    text: 'Descoperirea punctelor forte, gestionarea emoțiilor, încredere în sine.',
    to: '/servicii/dezvoltare-personala/',
  },
  {
    id: 'evaluare',
    title: 'Evaluare psihologică',
    text: 'Fișa psihologică pentru certificatul de handicap și orientarea școlară (CES), evaluarea dezvoltării și cognitivă.',
    to: '/servicii/evaluare-psihologica/',
  },
];
