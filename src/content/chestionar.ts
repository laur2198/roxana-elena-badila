/**
 * „Vezi dacă terapia CBT este potrivită pentru tine”: chestionarul de pe /chestionar/, teaserul de pe homepage și
 * link-urile de pe /servicii/ și din secțiunea CBT. Portat verbatim din redesign v3 (content/quiz.ts, D36).
 * DRAFT pentru Roxana: pagina /chestionar/ îl marchează cu <Provizoriu> (draft:chestionar:*).
 *
 * Abateri deliberate de la v3:
 * - D4/D40: lista pentru copii (sub 13 ani) primește opțiunea de criză „Are gânduri de a-și face rău sau vorbește
 *   despre asta”, cu panoul `child` (textul pentru adolescent, cu „copilul tău”); draft:chestionar:criza-copil.
 * - D3: panoul de criză nu afișează telefonul Roxanei (doar 112 și „Scrie-mi un mesaj”).
 *
 * Nimic nu se trimite și nu se salvează: răspunsurile trăiesc doar în starea insulei (components/site/quiz/QuizCard.tsx).
 * Ce are CBT dovezi NU se scrie aici: fiecare opțiune trimite la un nume din cbt.ts (`evidence`), iar rezultatul arată doar
 * numele pe care cbt.ts le mai listează. Date pure, fără importuri.
 */
export const QUIZ_PATH = '/chestionar/';
/** Number of questions (who, what, how long, how much, format). */
export const QUIZ_STEPS = 5;

export type Audience = 'adult' | 'copil' | 'adolescent' | 'parinte';
export type DurationId = 'saptamani' | 'luni' | 'an';
export type ImpactId = 'putin' | 'mult' | 'foarte';
export type FormatId = 'online' | 'fizic' | 'nu-stiu';

export interface QuizChoice<T extends string = string> {
  id: T;
  label: string;
}

/** A pointer into cbt.ts: a group title and one of its item names, or only the group (its `lead` sentence). */
export interface EvidenceRef {
  group: string;
  item?: string;
}

export interface ProblemOption extends QuizChoice {
  evidence?: EvidenceRef[];
  /** cards.ts id whose "Un prim pas" is shown on the result. */
  card?: string;
  /** Extra service slugs (services.ts) recommended for this answer. */
  services?: string[];
  /** Suggests the evaluation page, with this sentence. */
  evaluationNote?: string;
  /** "Altceva / nu știu exact": the welcoming path. */
  unknown?: boolean;
  /** Thoughts of self-harm: shows the crisis panel straight away. */
  crisis?: boolean;
}

export const quizMeta = {
  title: 'Vezi dacă terapia CBT este potrivită pentru tine — chestionar · Roxana Elena Bădilă',
  description:
    'Un chestionar scurt, în cinci pași, care te ajută să vezi dacă terapia cognitiv-comportamentală (CBT) ți se potrivește și de unde poți începe. Nu pune un diagnostic; răspunsurile nu sunt trimise și nu sunt salvate.',
};

export const quizIntro = {
  breadcrumb: 'Chestionar',
  eyebrow: 'Chestionar · 5 întrebări',
  title: 'Vezi dacă terapia CBT este potrivită pentru tine',
  lead: 'Cinci întrebări scurte, cam două minute. La final primești câteva gânduri despre ce ți s-ar putea potrivi și de unde poți începe.',
  privacy: 'Răspunsurile tale nu sunt trimise și nu sunt salvate.',
  privacyDetail: 'Rămân doar în pagina asta și dispar când o închizi.',
  notDiagnosis: 'Acest chestionar nu pune un diagnostic.',
  notDiagnosisDetail: 'Te ajută doar să vezi mai limpede de unde ai putea porni.',
};

export const quizUi = {
  /** "Întrebarea 2 din 5" */
  progress: (n: number, total: number) => `Întrebarea ${n} din ${total}`,
  back: 'Înapoi',
  next: 'Continuă',
  seeResult: 'Vezi rezultatul',
  multiHint: 'Poți alege mai multe.',
  requiredSingle: 'Alege un răspuns ca să mergi mai departe.',
  requiredMulti: 'Alege cel puțin un răspuns — sau „Nu știu exact”.',
};

export const audienceQuestion = {
  title: 'Pentru cine cauți sprijin?',
  options: [
    { id: 'adult', label: 'Pentru mine (adult)' },
    { id: 'copil', label: 'Pentru copilul meu' },
    { id: 'adolescent', label: 'Pentru adolescentul meu (13–18 ani)' },
    { id: 'parinte', label: 'Sunt părinte și vreau sprijin pentru mine, ca părinte' },
  ] satisfies QuizChoice<Audience>[],
};

export const problemsTitle: Record<Audience, string> = {
  adult: 'Cu ce te confrunți?',
  copil: 'Cu ce se confruntă copilul tău?',
  adolescent: 'Cu ce se confruntă adolescentul tău?',
  parinte: 'Cu ce te confrunți, ca părinte?',
};

const ADULTS = 'Adulți';
const CHILDREN = 'Copii și adolescenți';
const PARENTS = 'Lucrul cu părinții';

const schoolNote =
  'Dacă la școală e nevoie de orientare școlară (CES) sau vrei să înțelegi mai bine cum învață copilul, o evaluare psihologică poate ajuta.';

const childProblems: ProblemOption[] = [
  { id: 'frici', label: 'Frici și anxietate', evidence: [{ group: CHILDREN, item: 'Anxietate' }] },
  { id: 'crize', label: 'Crize, emoții mari', evidence: [{ group: CHILDREN, item: 'Crize de furie' }] },
  {
    id: 'comportament',
    label: 'Comportament dificil',
    evidence: [{ group: CHILDREN, item: 'Dificultăți de comportament' }, { group: PARENTS }],
    services: ['consiliere-parinti'],
  },
  {
    id: 'scoala',
    label: 'Dificultăți la școală',
    evidence: [{ group: CHILDREN, item: 'Dificultăți legate de școală' }],
    evaluationNote: schoolNote,
  },
  { id: 'schimbari', label: 'Schimbări greu de dus (o mutare, un divorț)' },
  { id: 'timiditate', label: 'Timiditate sau anxietate socială', evidence: [{ group: CHILDREN, item: 'Anxietate' }] },
];

const unknownChild: ProblemOption = { id: 'nu-stiu', label: 'Nu știu exact', unknown: true };

// D4/D40: opțiunea de criză și pentru copii sub 13 ani (în v3 exista doar la adolescenți). Draft.
const crisisChild: ProblemOption = { id: 'gand-rau', label: 'Are gânduri de a-și face rău sau vorbește despre asta', crisis: true };

/** Step 2: the list depends on step 1. Labels are plain words; the result names what the studies call them. */
export const problemOptions: Record<Audience, ProblemOption[]> = {
  adult: [
    { id: 'anxietate', label: 'Îngrijorare sau anxietate', evidence: [{ group: ADULTS, item: 'Anxietate' }] },
    { id: 'panica', label: 'Atacuri de panică', evidence: [{ group: ADULTS, item: 'Atacuri de panică' }] },
    { id: 'tristete', label: 'Tristețe sau lipsă de energie', evidence: [{ group: ADULTS, item: 'Depresie' }], card: 'un-gol' },
    { id: 'obsesii', label: 'Gânduri care nu-ți dau pace (obsesii)', evidence: [{ group: ADULTS, item: 'TOC' }] },
    { id: 'somn', label: 'Somn greu, nopți fără somn', evidence: [{ group: ADULTS, item: 'Insomnie' }], card: 'nopti-fara-somn' },
    { id: 'stres', label: 'Stres sau epuizare', card: 'coplesire' },
    { id: 'adaptare', label: 'Dor de casă, adaptare în altă țară', card: 'dor-de-casa', services: ['sedinte-online'] },
    { id: 'incredere', label: 'Încredere în sine', card: 'nu-sunt-destul', services: ['dezvoltare-personala'] },
    { id: 'gand-rau', label: 'Am gânduri de a-mi face rău', crisis: true },
    { id: 'nu-stiu', label: 'Altceva sau nu știu exact', unknown: true },
  ],
  copil: [...childProblems, crisisChild, unknownChild],
  adolescent: [...childProblems, { id: 'gand-rau', label: 'Are gânduri de a-și face rău', crisis: true }, unknownChild],
  parinte: [
    { id: 'reactie', label: 'Nu mai știu cum să reacționez', evidence: [{ group: PARENTS }] },
    {
      id: 'autism',
      label: 'Am un copil cu autism',
      evaluationNote:
        'Pentru dosarul copilului (certificatul de handicap, orientarea școlară) e nevoie de fișa de evaluare psihologică. Diagnosticul de autism îl pune medicul psihiatru.',
    },
    { id: 'conflicte', label: 'Conflicte sau crize acasă', evidence: [{ group: PARENTS }] },
    { id: 'epuizare', label: 'Propria mea epuizare ca părinte', card: 'coplesire' },
    { id: 'gand-rau', label: 'Am gânduri de a-mi face rău', crisis: true },
    { id: 'nu-stiu', label: 'Nu știu exact', unknown: true },
  ],
};

export const durationQuestion = {
  title: 'De cât timp durează?',
  options: [
    { id: 'saptamani', label: 'De câteva săptămâni' },
    { id: 'luni', label: 'De câteva luni' },
    { id: 'an', label: 'De mai mult de un an' },
  ] satisfies QuizChoice<DurationId>[],
};

export const impactQuestion = {
  title: {
    adult: 'Cât de mult îți afectează viața de zi cu zi?',
    copil: 'Cât de mult se simte asta în viața de zi cu zi a copilului?',
    adolescent: 'Cât de mult se simte asta în viața de zi cu zi a adolescentului?',
    parinte: 'Cât de mult îți afectează viața de zi cu zi?',
  } satisfies Record<Audience, string>,
  options: [
    { id: 'putin', label: 'Puțin' },
    { id: 'mult', label: 'Destul de mult' },
    { id: 'foarte', label: 'Foarte mult' },
  ] satisfies QuizChoice<ImpactId>[],
};

export const formatQuestion = {
  title: 'Ce format ți s-ar potrivi?',
  options: [
    { id: 'online', label: 'Online' },
    { id: 'fizic', label: 'Față în față, în Brașov' },
    { id: 'nu-stiu', label: 'Nu știu încă' },
  ] satisfies QuizChoice<FormatId>[],
};

/** The service pages recommended for each answer to step 1 (slugs in services.ts). */
export const servicesByAudience: Record<Audience, string[]> = {
  adult: ['psihoterapie-individuala', 'consiliere-psihologica'],
  copil: ['psihoterapie-copii-adolescenti'],
  adolescent: ['psihoterapie-copii-adolescenti'],
  parinte: ['consiliere-parinti'],
};

export const EVALUATION_SLUG = 'evaluare-psihologica';

export type CrisisVariant = 'self' | 'teen' | 'child';

/**
 * Shown right after the crisis option is chosen. `self` = adults and parents, `teen` = a parent about their teen,
 * `child` = a parent about their child (D4/D40: the teen text, „copilul tău” instead of „un adolescent”; draft).
 */
export const quizCrisis = {
  self: {
    title: 'Nu ești singur(ă) cu asta.',
    paragraphs: [
      'Mulțumesc că ai spus. Gândurile de a-ți face rău pot apărea atunci când durerea pare prea mare — și merită sprijin chiar acum, nu la capătul unui chestionar.',
      'Dacă ești în pericol acum sau simți că nu te poți ține în siguranță, sună la 112. Funcționează în toată UE și în Marea Britanie.',
      'Dacă poți, spune-i și cuiva apropiat cum te simți, chiar azi. Nu e nevoie să duci asta singur(ă).',
    ],
  },
  teen: {
    title: 'Nu sunteți singuri cu asta.',
    paragraphs: [
      'Mulțumesc că ai spus. Când un adolescent are gânduri de a-și face rău, merită sprijin chiar acum, nu la capătul unui chestionar.',
      'Dacă e în pericol acum, sună la 112 și rămâi alături de el sau de ea până vine ajutorul. Funcționează în toată UE și în Marea Britanie.',
      'Ascultă cu calm ce are de spus, fără reproșuri, și cere cât mai repede și părerea unui medic: medicul de familie sau un psihiatru pentru copii și adolescenți.',
    ],
  },
  child: {
    title: 'Nu sunteți singuri cu asta.',
    paragraphs: [
      'Mulțumesc că ai spus. Când copilul tău are gânduri de a-și face rău, merită sprijin chiar acum, nu la capătul unui chestionar.',
      'Dacă e în pericol acum, sună la 112 și rămâi alături de el sau de ea până vine ajutorul. Funcționează în toată UE și în Marea Britanie.',
      'Ascultă cu calm ce are de spus, fără reproșuri, și cere cât mai repede și părerea unui medic: medicul de familie sau un psihiatru pentru copii și adolescenți.',
    ],
  },
  // D3: doar 112; telefonul Roxanei nu apare în panou.
  call: { label: 'Sună la 112', href: 'tel:112' },
  contactText:
    'Când e momentul potrivit, poți să-mi scrii și mie. Nu pot răspunde la urgențe pe loc, dar putem căuta împreună sprijinul de care e nevoie.',
  contactLink: { label: 'Scrie-mi un mesaj', to: '/contact/' },
  back: 'Înapoi la întrebare',
};

export const quizResult = {
  eyebrow: 'Rezultatul tău',
  title: 'Iată ce reiese din răspunsurile tale',
  intro: {
    adult: 'Mulțumesc că ți-ai făcut timp pentru asta. Faptul că te întrebi ce te-ar putea ajuta e deja un pas.',
    copil: 'Mulțumesc că ți-ai făcut timp pentru asta. Faptul că te uiți atent la ce trăiește copilul tău e deja un pas.',
    adolescent: 'Mulțumesc că ți-ai făcut timp pentru asta. Faptul că te uiți atent la ce trăiește adolescentul tău e deja un pas.',
    parinte: 'Mulțumesc că ți-ai făcut timp pentru asta. Și părinții au nevoie de sprijin — să-l ceri pentru tine e tot un fel de grijă pentru familie.',
  } satisfies Record<Audience, string>,
  unknown: 'Nu e nevoie să știi exact ce simți ca să începi. Uneori tocmai asta lămurim împreună, în primele întâlniri.',
  duration: {
    saptamani: 'A început de curând.',
    luni: 'Durează de câteva luni.',
    an: 'Durează de mai mult de un an — e mult de dus.',
  } satisfies Record<DurationId, string>,
  impact: {
    putin: 'Se simte puțin în viața de zi cu zi, așa că e un moment bun pentru un prim pas, cât încă e ușor de dus.',
    mult: 'Se simte destul de mult în viața de zi cu zi. Merită să nu duci asta singur(ă).',
    foarte:
      'Se simte foarte mult în viața de zi cu zi. Merită să cauți sprijin cât mai curând; dacă simți că nu mai faci față, vorbește și cu un medic.',
  } satisfies Record<ImpactId, string>,
  notDiagnosis:
    'Acest chestionar nu pune un diagnostic. E doar un punct de plecare: o imagine clară apare abia după o evaluare inițială, făcută împreună.',
  chosenTitle: 'Ce ai ales',
  evidenceTitle: 'Ce spun studiile',
  evidenceLead: 'CBT are rezultate bune, în studii, pentru:',
  evidenceNamesNote: 'Numele din studii sunt mai tehnice decât cuvintele tale și nu înseamnă că ai un diagnostic.',
  noEvidence:
    'Pentru ce ai ales nu îți pot arăta aici o listă de studii, și e în regulă: terapia nu începe de la un nume pus pe o problemă, ci de la o discuție în care vedem împreună dacă și cum te pot sprijini.',
  evidenceLink: { label: 'Pentru ce este eficientă CBT', to: '/servicii/#eficienta-cbt' },
  servicesTitle: 'Unde poți începe',
  evaluationTitle: 'Poate fi util și',
  evaluationFormat: 'Evaluarea e recomandată față în față, în Brașov.',
  formatTitle: 'Format',
  formatLabel: 'Format',
  format: {
    adult: {
      online: 'Ne vedem pe video, de oriunde, inclusiv din afara țării. Pentru adulți, terapia online are eficacitate susținută de cercetare.',
      fizic: 'În Brașov ne putem vedea și față în față, la cerere.',
      'nu-stiu': 'Poți hotărî și mai târziu: online, de oriunde, sau față în față în Brașov, la cerere.',
    },
    parinte: {
      online: 'Ne vedem pe video, de oriunde, inclusiv din afara țării.',
      fizic: 'În Brașov ne putem vedea și față în față, la cerere.',
      'nu-stiu': 'Poți hotărî și mai târziu: online, de oriunde, sau față în față în Brașov, la cerere.',
    },
    copii: {
      online: 'Pentru copii, varianta online depinde de vârstă. Îți spun de la primul contact ce se potrivește.',
      fizic: 'Cu copiii lucrez în Brașov, față în față.',
      'nu-stiu': 'Cu copiii lucrez în Brașov, față în față; online, în funcție de vârstă. Îți spun de la primul contact ce se potrivește.',
    },
  } satisfies Record<'adult' | 'parinte' | 'copii', Record<FormatId, string>>,
  firstStepTitle: 'Un prim pas',
  /** "Din cartonașul „Copleșire”" */
  firstStepFrom: (title: string) => `Din cartonașul „${title}”`,
  ctaText: 'Dacă vrei să vorbim, scrie-mi. Pornim de unde ești acum.',
  restart: 'Refă chestionarul',
};

/**
 * Fără JavaScript (nu există în v3, care e o aplicație cu JS): nota din <noscript> de sub chestionar (D2). Text nou,
 * DRAFT: draft:chestionar:fara-js.
 */
export const quizNoScript = {
  text: 'Chestionarul are nevoie de JavaScript ca să treacă de la o întrebare la alta. Fără el nu se trimite și nu se salvează nimic. Dacă vrei, îmi poți scrie direct.',
  link: { label: 'Scrie-mi un mesaj', to: '/contact/' },
};

/** Home page block, right after "Pentru cine lucrez". */
export const quizTeaser = {
  eyebrow: 'Chestionar',
  title: 'Vezi dacă terapia CBT este potrivită pentru tine',
  text: 'Cinci întrebări scurte, cam două minute. La final vezi ce spun studiile despre ce trăiești și de unde poți începe.',
  privacy: quizIntro.privacy,
  cta: { label: 'Începe chestionarul', to: QUIZ_PATH },
  /** The decorative preview card: the first question and its answers. */
  previewNumber: '01',
};

/** Quiet links from Servicii (under the service cards) and from the CBT section. */
export const quizLinks = {
  services: { label: 'Nu știi ce ți se potrivește? Fă chestionarul', to: QUIZ_PATH },
  cbt: { label: 'Vezi dacă CBT este potrivită pentru tine', to: QUIZ_PATH },
};
