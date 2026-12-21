/**
 * Serviciile: SURSA UNICĂ. Textele sunt cele din redesign v3 (content/services.ts, services-familie.ts,
 * services-evaluare.ts, service-shared.ts), VERBATIM (D36), în ordinea v3. Generat o dată din sursele v3 prin
 * transformări de text (nu prin rularea lor); câmpurile adăugate pentru Astro sunt:
 *   serviceType, schemaAudience  → JSON-LD `Service` (D42; fără adresă, `Place` sau coordonate);
 *   photo, arch                  → fotografia paginii (D20: 2:3, întreagă) și forma din spatele ei;
 *   drafts, stepDrafts           → ID-urile markerelor <Provizoriu> (docs/redesign-port-etapa-3-plan.md §2).
 * Din această listă se generează rutele /servicii/<slug>/, cardurile de pe /servicii/, nav-ul, footer-ul,
 * llms.txt și JSON-LD-ul. `onOverview: false` („Ședințe online”) = fără card și fără loc în nav (doar în footer).
 *
 * Date pure; singurul import e faq.ts (tot date pure).
 */
import { faqItems, type FaqItem } from './faq';

export type Inline = string | { strong: string } | { em: string } | { instagram: string } | { text: string; to: string };
export type Rich = Inline[];

/** How a service is offered: one line per format (online, in person in Brașov, groups). */
export interface ServiceFormat {
  kind: 'online' | 'fizic' | 'grup';
  label: string;
  value: string;
}
export interface Step {
  number: string;
  title: string;
  text: string;
}

export interface Service {
  slug: string;
  serviceType: string;
  schemaAudience: 'adulti' | 'copii' | 'parinti' | 'toti';
  photo: 'cuCaiet' | 'inPicioare' | 'peScaunel';
  arch: 'blush' | 'outline';
  /** ID-urile markerelor, pe blocuri. Un bloc fără ID = text existent sau al Roxanei. */
  drafts: Partial<Record<'card' | 'meta' | 'titlu' | 'format' | 'intro' | 'documente' | 'pentruCine' | 'pasi' | 'nota' | 'limite' | 'blocker', string>>;
  /** Marker pe un singur pas (index în steps.items). */
  stepDrafts?: Record<number, string>;
  meta: { title: string; description: string };
  /** Short name used in nav, cards and footer. */
  shortName: string;
  /** Text on the overview card. Not set for "Ședințe online" (it has no card on the overview). */
  cardText?: string;
  /** Shown on the /servicii/ overview grid. */
  onOverview: boolean;
  eyebrow: string;
  title: string;
  lead: string;
  format: ServiceFormat[];
  intro: string[];
  uses?: { eyebrow: string; title: string; items: { title: string; text: string }[] };
  audience: { eyebrow: string; title: string; items: string[] };
  steps: { eyebrow: string; title: string; items: Step[] };
  notes: Rich[];
  limits?: { title: string; intro: string; items: string[] };
  faq: { eyebrow: string; title: string; items: FaqItem[] };
}

// Never a fixed address in Brașov: Roxana has no fixed cabinet ("în Brașov, la cerere").
export const ONLINE_ANYWHERE: ServiceFormat = { kind: 'online', label: 'Online', value: 'de oriunde, inclusiv din afara țării' };
export const BRASOV_ON_REQUEST: ServiceFormat = { kind: 'fizic', label: 'Fizic', value: 'în Brașov, la cerere' };
export const ADULT_FORMAT: ServiceFormat[] = [ONLINE_ANYWHERE, BRASOV_ON_REQUEST];
export const AUDIENCE = { eyebrow: 'Pentru cine', title: 'Acest serviciu te poate ajuta dacă…' };
export const STEPS = { eyebrow: 'Cum decurge', title: 'Pașii colaborării' };
export const FAQ_EYEBROW = 'Întrebări frecvente';

export const psihoterapieIndividuala: Service = {
  slug: 'psihoterapie-individuala',
  serviceType: 'Psihoterapie individuală (CBT)',
  schemaAudience: 'adulti',
  photo: 'cuCaiet',
  arch: 'blush',
  drafts: { card: 'draft:servicii:card-psihoterapie-individuala', nota: 'draft:adulti:nota' },
  stepDrafts: { 2: 'draft:adulti:pas-03' },
  meta: {
    title: 'Psihoterapie pentru adulți (CBT) — online și Brașov · Roxana Elena Bădilă',
    description:
      'Psihoterapie individuală pentru adulți, în terapie cognitiv-comportamentală (CBT): anxietate, depresie, stres. Online, de oriunde, și față în față în Brașov, la cerere.',
  },
  shortName: 'Psihoterapie adulți',
  cardText: 'Anxietate, stres, perioade în care simți că nu mai faci față. Ședințe individuale CBT.',
  onOverview: true,
  eyebrow: 'Serviciu · adulți',
  title: 'Psihoterapie individuală pentru adulți',
  lead: 'Ședințe individuale de psihoterapie cognitiv-comportamentală pentru adulți — online, de oriunde, sau față în față în Brașov, în ritmul tău.',
  format: ADULT_FORMAT,
  intro: [
    'Psihoterapia individuală este un spațiu confidențial, doar al tău, în care lucrăm împreună asupra dificultăților care îți afectează viața de zi cu zi. Folosesc terapia cognitiv-comportamentală (CBT), o abordare structurată și validată științific.',
    'Lucrăm la obiective clare, cu instrumente concrete pe care le poți folosi și în afara ședințelor. Nu există rețete rapide — există un demers personalizat, adaptat ție.',
  ],
  audience: {
    ...AUDIENCE,
    items: [
      'Te confrunți cu anxietate, griji excesive sau atacuri de panică.',
      'Treci printr-o perioadă de depresie, lipsă de energie sau de sens.',
      'Simți stres cronic, suprasolicitare sau te apropii de burnout.',
      'Vrei să-ți înțelegi mai bine emoțiile, tiparele și relațiile.',
    ],
  },
  steps: {
    ...STEPS,
    items: [
      { number: '01', title: 'Evaluare inițială', text: 'În primele ședințe înțeleg ce te aduce în terapie și stabilim împreună obiectivele.' },
      { number: '02', title: 'Plan personalizat', text: 'Construim un plan de lucru adaptat nevoilor tale, cu pași concreți.' },
      // Draft: "online" → "online sau în Brașov".
      { number: '03', title: 'Ședințe regulate', text: 'De regulă săptămânale, a câte 50 de minute, online sau în Brașov.' },
      { number: '04', title: 'Consolidare', text: 'Pe măsură ce apar schimbările, rărim întâlnirile și încheiem când te simți pregătit.' },
    ],
  },
  notes: [
    // Draft: adds the in-person option.
    ['Ședințele au loc online, video, sau față în față în Brașov, la cerere. Pentru psihoterapia adulților, lucrul online este o formă de sine stătătoare, cu eficacitate susținută de cercetare.'],
  ],
  faq: {
    eyebrow: FAQ_EYEBROW,
    // The current site shows "(cbt)" in lowercase; restored to "(CBT)".
    title: 'Despre psihoterapie individuală (CBT)',
    items: [
      { id: 'pi-durata', q: 'Cât durează o ședință de psihoterapie?', a: 'O ședință durează în mod obișnuit 50 de minute.' },
      {
        draft: 'draft:faq:frecventa',
        id: 'pi-frecventa',
        q: 'Cât de des au loc ședințele?',
        a: 'La început sunt de regulă săptămânale, iar pe parcurs frecvența se poate adapta în funcție de evoluția și nevoia ta.',
      },
      { id: 'pi-probleme', q: 'Pentru ce probleme este potrivită psihoterapia individuală?', a: 'Lucrez cu adulți pe teme precum anxietate, atacuri de panică, depresie, stres, burnout, stimă de sine și dificultăți în relații.' },
      faqItems.pauza,
    ],
  },
};

export const copiiAdolescenti: Service = {
  // Draft page (new service).
  slug: 'psihoterapie-copii-adolescenti',
  serviceType: 'Psihoterapie pentru copii și adolescenți (CBT)',
  schemaAudience: 'copii',
  photo: 'peScaunel',
  arch: 'blush',
  drafts: { card: 'draft:servicii:card-psihoterapie-copii-adolescenti', meta: 'draft:copii:meta', titlu: 'draft:copii:titlu', format: 'draft:copii:format', intro: 'draft:copii:intro', pentruCine: 'draft:copii:pentru-cine', pasi: 'draft:copii:pasi', nota: 'draft:copii:note', blocker: 'blocker:credentiala-consilier-scolar' },
  meta: {
    title: 'Psihoterapie pentru copii și adolescenți (CBT) — Brașov · Roxana Elena Bădilă',
    description:
      'Psihoterapie cognitiv-comportamentală pentru copii și adolescenți: emoții mari, frici, crize, schimbări greu de dus. Cu părinții alături. În Brașov, față în față.',
  },
  shortName: 'Psihoterapie copii și adolescenți',
  cardText: 'Emoții mari, frici, crize, schimbări greu de dus — cu părinții alături.',
  onOverview: true,
  eyebrow: 'Serviciu · copii și adolescenți',
  title: 'Psihoterapie pentru copii și adolescenți',
  lead: 'Un loc sigur în care copilul tău poate învăța, prin joc și conversație, să-și înțeleagă și să-și gestioneze emoțiile.',
  // Online vs in person for children is still to be confirmed by Roxana (CONTENT_NOTES.md).
  format: [
    { kind: 'fizic', label: 'Fizic', value: 'în Brașov, față în față' },
    { kind: 'online', label: 'Online', value: 'în funcție de vârstă' },
  ],
  intro: [
    'De doi ani lucrez cu copii și adolescenți, ca Profesor Consilier Școlar. Îi ajut să facă față emoțiilor mari, fricilor, crizelor și schimbărilor greu de dus, cu terapia cognitiv-comportamentală adaptată vârstei lor.',
    'Părinții fac parte din proces. Prima întâlnire este de obicei cu voi, iar pe parcurs ne vedem periodic, ca să vă spun cum merge și să vă dau strategii pe care le puteți folosi acasă.',
  ],
  audience: {
    ...AUDIENCE,
    items: [
      'Copilul are emoții mari, crize de furie sau frici greu de liniștit.',
      'Simte multă anxietate: griji, teama de separare, teama legată de școală.',
      'Trece printr-o schimbare greu de dus: o mutare, o școală nouă, o schimbare în familie.',
      'Are dificultăți de comportament sau la școală și nu mai știți cum să-l ajutați.',
    ],
  },
  steps: {
    ...STEPS,
    items: [
      { number: '01', title: 'Întâlnirea cu părinții', text: 'Vorbim despre ce vă îngrijorează, despre dezvoltarea și rutina copilului și despre ce v-ați dori să se schimbe.' },
      { number: '02', title: 'Cunoașterea copilului', text: 'Îl cunosc pe copil într-un cadru prietenos, adesea prin joc.' },
      { number: '03', title: 'Ședințe regulate', text: 'De regulă săptămânale, într-un ritm potrivit vârstei copilului.' },
      { number: '04', title: 'Întâlniri cu părinții', text: 'Periodic, ca să vedem împreună cum merge și ce puteți face acasă.' },
    ],
  },
  notes: [
    ['Cu copiii lucrez în Brașov, față în față; online, în funcție de vârstă. Îți spun de la primul contact ce variantă se potrivește copilului tău.'],
    [
      'Pentru copii organizez și grupuri de dezvoltare și terapie — ',
      { text: 'vezi dezvoltarea personală și grupurile', to: '/servicii/dezvoltare-personala/' },
      '.',
    ],
  ],
  faq: {
    eyebrow: FAQ_EYEBROW,
    title: 'Despre lucrul cu copiii',
    items: [faqItems.copiiParinti, faqItems.copiiPrimaIntalnire, faqItems.grupuri],
  },
};

export const consiliereParinti: Service = {
  // Draft page (new service).
  slug: 'consiliere-parinti',
  serviceType: 'Consiliere pentru părinți',
  schemaAudience: 'parinti',
  photo: 'inPicioare',
  arch: 'blush',
  drafts: { meta: 'draft:parinti:meta', titlu: 'draft:parinti:titlu', intro: 'draft:parinti:intro', pentruCine: 'draft:parinti:pentru-cine', pasi: 'draft:parinti:pasi', nota: 'draft:parinti:note' },
  meta: {
    title: 'Consiliere pentru părinți — online și Brașov · Roxana Elena Bădilă',
    description:
      'Consiliere pentru părinți care nu mai știu cum să reacționeze, inclusiv părinți ai copiilor cu autism. Strategii concrete pentru acasă. Online sau în Brașov.',
  },
  shortName: 'Consiliere pentru părinți',
  cardText: 'Când nu mai știi cum să reacționezi, inclusiv dacă ai un copil cu autism.',
  onOverview: true,
  eyebrow: 'Serviciu · părinți',
  title: 'Consiliere pentru părinți',
  lead: 'Pentru momentele în care nu mai știi cum să reacționezi — inclusiv dacă ai un copil cu autism.',
  format: ADULT_FORMAT,
  intro: [
    'Un spațiu pentru tine, ca părinte: întrebări, oboseală, nesiguranțe și strategii concrete pentru viața de zi cu zi în familie.',
    'Lucrez cu principii din terapia cognitiv-comportamentală: înțelegem împreună ce se întâmplă în momentele grele și exersăm pași concreți — atenție pozitivă, limite clare, rutine — care sprijină schimbarea și acasă.',
  ],
  audience: {
    ...AUDIENCE,
    items: [
      'Nu mai știi cum să reacționezi la crizele sau la emoțiile mari ale copilului.',
      'Ai un copil cu autism și vrei sprijin pentru tine și pentru viața de familie.',
      'Te simți obosit, vinovat sau nesigur în rolul de părinte.',
      'Vrei strategii concrete pentru rutine, limite și comunicare acasă.',
    ],
  },
  steps: {
    ...STEPS,
    items: [
      { number: '01', title: 'Prima discuție', text: 'Îmi spui ce vă aduce și ce te îngrijorează cel mai mult acum.' },
      { number: '02', title: 'Momentele grele', text: 'Ne uităm împreună la situațiile dificile: ce se întâmplă înainte, în timpul și după ele.' },
      { number: '03', title: 'Strategii pentru acasă', text: 'Alegem pași mici și concreți, pe care îi încerci între întâlniri.' },
      { number: '04', title: 'Ajustăm pe parcurs', text: 'Vedem ce funcționează și adaptăm planul la familia voastră.' },
    ],
  },
  notes: [
    ['Lucrez cu tine, ca părinte. Consilierea nu înlocuiește intervenția de specialitate pentru copil, iar diagnosticul (de exemplu TSA) este stabilit de medicul psihiatru.'],
    ['Ne putem vedea online, de oriunde, sau față în față în Brașov, la cerere.'],
  ],
  faq: {
    eyebrow: FAQ_EYEBROW,
    title: 'Despre consilierea pentru părinți',
    items: [faqItems.copiiParinti, faqItems.durata, faqItems.consiliereVsTerapie],
  },
};

export const dezvoltarePersonala: Service = {
  // Draft page (new service).
  slug: 'dezvoltare-personala',
  serviceType: 'Dezvoltare personală',
  schemaAudience: 'toti',
  photo: 'cuCaiet',
  arch: 'outline',
  drafts: { card: 'draft:servicii:card-dezvoltare-personala', meta: 'draft:dezvoltare:meta', titlu: 'draft:dezvoltare:titlu', format: 'draft:dezvoltare:format', intro: 'draft:dezvoltare:intro', pentruCine: 'draft:dezvoltare:pentru-cine', pasi: 'draft:dezvoltare:pasi', nota: 'draft:dezvoltare:note' },
  meta: {
    title: 'Dezvoltare personală și grupuri pentru copii · Roxana Elena Bădilă',
    description:
      'Dezvoltare personală: punctele tale forte, gestionarea emoțiilor, încredere în sine. Grupuri de dezvoltare și terapie pentru copii, anunțate pe Instagram.',
  },
  shortName: 'Dezvoltare personală și grupuri',
  cardText: 'Descoperirea punctelor forte, gestionarea emoțiilor, încredere în sine. Și grupuri pentru copii.',
  onOverview: true,
  eyebrow: 'Serviciu · dezvoltare personală',
  title: 'Dezvoltare personală și grupuri',
  lead: 'Pentru cei care nu trec printr-o criză, dar vor să se cunoască mai bine și să crească în ritmul lor.',
  format: [
    ONLINE_ANYWHERE,
    BRASOV_ON_REQUEST,
    { kind: 'grup', label: 'Grupuri pentru copii', value: 'anunțate pe Instagram' },
  ],
  intro: [
    'Lucrăm pe descoperirea punctelor tale forte, pe gestionarea emoțiilor și pe încrederea în sine — fără să fie nevoie de un „motiv mare”.',
    'Pentru copii organizez periodic grupuri de dezvoltare și terapie: câțiva copii, o temă, exerciții și joc, într-un cadru sigur.',
  ],
  audience: {
    ...AUDIENCE,
    items: [
      'Vrei să-ți descoperi punctele forte și să le folosești mai des.',
      'Vrei să-ți înțelegi și să-ți gestionezi mai bine emoțiile.',
      'Lucrezi la încrederea în tine și la limite sănătoase.',
      'Copilul tău ar avea de câștigat dintr-un grup, alături de alți copii.',
    ],
  },
  steps: {
    ...STEPS,
    items: [
      { number: '01', title: 'Ce vrei să crești', text: 'Stabilim împreună ce vrei să descoperi sau să schimbi.' },
      { number: '02', title: 'Exercițiu și reflecție', text: 'Lucrăm cu instrumente concrete, pe care le poți folosi și între ședințe.' },
      { number: '03', title: 'În ritmul tău', text: 'Urmărim ce se schimbă și ajustăm pe parcurs.' },
    ],
  },
  notes: [
    [
      'Grupurile pentru copii le anunț ',
      { instagram: 'pe Instagram' },
      ', cu datele, tematica și modul de înscriere. Dacă vrei să afli direct, ',
      { text: 'scrie-mi', to: '/contact/' },
      ' și te anunț la următorul grup.',
    ],
  ],
  faq: {
    eyebrow: FAQ_EYEBROW,
    title: 'Despre dezvoltare personală și grupuri',
    items: [faqItems.grupuri, faqItems.durata, faqItems.pauza],
  },
};

export const evaluarePsihologica: Service = {
  // Rewritten after Roxana's clarifications, on the basis of the evaluation research note ("For the builder").
  // No test brand names, no delivery times.
  slug: 'evaluare-psihologica',
  serviceType: 'Evaluare psihologică',
  schemaAudience: 'toti',
  photo: 'inPicioare',
  arch: 'outline',
  drafts: { meta: 'draft:evaluare:meta', titlu: 'draft:evaluare:titlu', format: 'draft:evaluare:format', intro: 'draft:evaluare:intro', documente: 'draft:evaluare:documente', pentruCine: 'draft:evaluare:pentru-cine', pasi: 'draft:evaluare:pasi', nota: 'draft:evaluare:note', limite: 'draft:evaluare:limite', blocker: 'blocker:evaluare-contrasemnatura' },
  meta: {
    title: 'Evaluare psihologică copii și adulți — Brașov · Roxana Elena Bădilă',
    description:
      'Evaluare psihologică pentru copii și adulți: fișa de evaluare psihologică pentru certificatul de handicap și orientarea școlară (CES), evaluarea dezvoltării și evaluare cognitivă.',
  },
  shortName: 'Evaluare psihologică',
  cardText: 'Fișa psihologică pentru certificatul de handicap și orientarea școlară (CES), evaluarea dezvoltării și cognitivă.',
  onOverview: true,
  eyebrow: 'Serviciu · copii și adulți',
  title: 'Evaluare psihologică\u00a0— copii și adulți',
  lead: 'Evaluări clare și explicate pe înțelesul tău — pentru certificatul de handicap, orientarea școlară (CES), dezvoltarea copilului sau funcționarea cognitivă.',
  format: [
    { kind: 'fizic', label: 'Fizic', value: 'în Brașov (recomandat)' },
    { kind: 'online', label: 'Online', value: 'interviul și discuția despre rezultate' },
  ],
  intro: [
    'O evaluare psihologică răspunde unei întrebări concrete: ce cere dosarul pentru comisie sau pentru școală, cum se dezvoltă copilul tău, cum funcționează atenția, memoria sau gândirea.',
    'Folosesc metode și instrumente psihologice standardizate, iar la final îți explic rezultatele într-un limbaj clar, împreună cu recomandări pentru pașii următori.',
  ],
  uses: {
    eyebrow: 'La ce folosește',
    title: 'Două documente, două scopuri',
    items: [
      {
        title: 'Fișa de evaluare psihologică',
        text: 'Pentru dosarul copilului la comisia pentru certificatul de handicap și pentru orientarea școlară (CES). Este un formular standard, pe care îl primesc părinții, valabil cel mult 3 luni.',
      },
      {
        title: 'Raportul de evaluare psihologică',
        text: 'Pentru evaluarea dezvoltării și evaluarea cognitivă, la copii și la adulți: concluziile explicate pe înțeles și recomandări pentru școală, terapie sau medic.',
      },
    ],
  },
  audience: {
    ...AUDIENCE,
    items: [
      'Ai nevoie de fișa de evaluare psihologică pentru certificatul de handicap al copilului.',
      'Pregătești dosarul pentru orientarea școlară (CES).',
      'Vrei să înțelegi cum se dezvoltă copilul tău sau ai observat ceva care te îngrijorează.',
      'Vrei o evaluare cognitivă (atenție, memorie, gândire), pentru tine sau pentru copilul tău.',
    ],
  },
  steps: {
    ...STEPS,
    items: [
      { number: '01', title: 'Ședința de admitere', text: 'Clarificăm scopul evaluării și îți spun ce documente să aduci.' },
      { number: '02', title: 'Evaluarea', text: 'De obicei 2–4 întâlniri pentru adulți și până la 6 pentru copii.' },
      { number: '03', title: 'Discuția despre rezultate', text: 'Îți explic concluziile pe înțelesul tău și vorbim despre recomandări.' },
      { number: '04', title: 'Documentul', text: 'Primești fișa sau raportul de evaluare psihologică, în funcție de scop.' },
    ],
  },
  notes: [
    ['Recomandat față în față, în Brașov. Interviul și discuția despre rezultate pot fi online; testele standardizate se fac față în față.'],
    ['Diagnosticul medical (de exemplu TSA sau ADHD) este stabilit de medicul psihiatru; evaluarea psihologică oferă tabloul cognitiv, emoțional și comportamental și recomandări.'],
    [
      { strong: 'Nu e nevoie de raport pentru terapie sau consiliere.' },
      ' Începem cu o ședință de cunoaștere; un raport scris se face doar atunci când o persoană sau o instituție are nevoie de el.',
    ],
  ],
  limits: {
    title: 'Ce nu realizez',
    intro: 'Unele evaluări cer altă specializare sau altă treaptă profesională. Pentru acestea, caută un psiholog atestat în domeniul respectiv:',
    items: [
      'expertiză psihologică judiciară sau pentru custodie',
      'aviz psihologic pentru permisul auto',
      'evaluare pentru port-armă',
      'evaluarea aptitudinilor la angajare',
      'testare cu poligraful',
    ],
  },
  faq: {
    eyebrow: FAQ_EYEBROW,
    title: 'Despre evaluarea psihologică',
    items: [
      faqItems.evaluareTipuri,
      faqItems.evaluareDocumente,
      faqItems.evaluareOnline,
      faqItems.evaluareDurata,
      faqItems.evaluareDiagnostic,
      faqItems.raportTerapie,
    ],
  },
};

export const consilierePsihologica: Service = {
  slug: 'consiliere-psihologica',
  serviceType: 'Consiliere psihologică',
  schemaAudience: 'adulti',
  photo: 'peScaunel',
  arch: 'outline',
  drafts: { card: 'draft:servicii:card-consiliere-psihologica', nota: 'draft:consiliere:note' },
  meta: {
    title: 'Consiliere psihologică pentru adulți — online și Brașov · Roxana Elena Bădilă',
    description:
      'Consiliere psihologică pentru adulți, online, de oriunde, sau în Brașov — sprijin punctual pentru perioade dificile, decizii importante sau momente de cumpănă.',
  },
  shortName: 'Consiliere psihologică adulți',
  cardText: 'Sprijin punctual pentru adulți, în perioade dificile, decizii importante sau momente de cumpănă.',
  onOverview: true,
  eyebrow: 'Serviciu · adulți',
  title: 'Consiliere psihologică pentru adulți',
  lead: 'Sprijin punctual pentru perioade dificile, decizii importante sau momente de cumpănă. Un serviciu pentru adulți.',
  format: ADULT_FORMAT,
  intro: [
    'Consilierea psihologică oferă sprijin pentru situații concrete de viață: o perioadă dificilă, o decizie importantă sau un moment în care simți că te-ai blocat.',
    'Spre deosebire de psihoterapia de durată, consilierea este de regulă mai scurtă și focalizată pe o temă anume.',
  ],
  audience: {
    ...AUDIENCE,
    items: [
      'Treci printr-o schimbare majoră sau o perioadă tensionată.',
      'Ai de luat o decizie importantă și vrei claritate.',
      'Simți nevoia de un sprijin punctual, nu neapărat un proces lung.',
    ],
  },
  steps: {
    ...STEPS,
    items: [
      { number: '01', title: 'Clarificarea temei', text: 'Identificăm împreună situația concretă în care ai nevoie de sprijin.' },
      { number: '02', title: 'Explorare', text: 'Înțelegem contextul, resursele tale și opțiunile disponibile.' },
      { number: '03', title: 'Strategii practice', text: 'Lucrăm la pași concreți, adaptați situației tale.' },
    ],
  },
  notes: [
    // Draft: adds the in-person option and says the service is for adults.
    ['Consilierea se desfășoară online, video, sau față în față în Brașov, la cerere.'],
    [
      'Consilierea psihologică este pentru adulți. Pentru copii și adolescenți, vezi ',
      { text: 'psihoterapia pentru copii și adolescenți', to: '/servicii/psihoterapie-copii-adolescenti/' },
      '; pentru părinți, ',
      { text: 'consilierea pentru părinți', to: '/servicii/consiliere-parinti/' },
      '.',
    ],
  ],
  faq: {
    eyebrow: FAQ_EYEBROW,
    title: 'Despre consiliere psihologică',
    items: [faqItems.consiliereVsTerapie],
  },
};

export const sedinteOnline: Service = {
  slug: 'sedinte-online',
  serviceType: 'Psihoterapie online',
  schemaAudience: 'adulti',
  photo: 'cuCaiet',
  arch: 'blush',
  drafts: {},
  meta: {
    title: 'Psiholog online — ședințe psihoterapie online · Roxana Elena Bădilă',
    description: 'Ședințe de psihoterapie online pentru adulți, în terapie cognitiv-comportamentală (CBT), de oriunde te-ai afla.',
  },
  shortName: 'Ședințe online',
  onOverview: false,
  eyebrow: 'Serviciu',
  title: 'Ședințe de psihoterapie online pentru adulți',
  lead: 'Ședințe online, de oriunde te-ai afla — comod și confidențial.',
  format: ADULT_FORMAT,
  intro: [
    'Ședințele online îți oferă acces la psihoterapie indiferent de locul în care te afli — util dacă ai un program încărcat, locuiești în alt oraș sau în altă țară sau preferi pur și simplu confortul propriei case.',
    'Pentru psihoterapia adulților, lucrul online are eficacitate susținută de cercetare.',
  ],
  audience: {
    ...AUDIENCE,
    items: [
      'Locuiești în altă localitate sau călătorești des.',
      'Ai un program încărcat și ai nevoie de flexibilitate.',
      'Preferi confortul și intimitatea propriei case.',
    ],
  },
  steps: {
    ...STEPS,
    items: [
      { number: '01', title: 'Programare', text: 'Stabilim împreună ziua și ora.' },
      { number: '02', title: 'Conexiune', text: 'Primești un link de întâlnire; ai nevoie doar de un loc liniștit și internet stabil.' },
      { number: '03', title: 'Ședința', text: 'Lucrăm 50 de minute, cu aceeași structură și confidențialitate.' },
    ],
  },
  notes: [
    ['Lucrul se desfășoară online, indiferent de orașul sau țara în care te afli.'],
    [
      'Dacă ești în Brașov și preferi să ne vedem față în față, se poate, la cerere — ',
      { text: 'scrie-mi', to: '/contact/' },
      ' și stabilim.',
    ],
  ],
  faq: {
    eyebrow: FAQ_EYEBROW,
    title: 'Despre psihoterapie online',
    items: [faqItems.eficienta, faqItems.echipament],
  },
};

export const SERVICII: readonly Service[] = [
  psihoterapieIndividuala,
  copiiAdolescenti,
  consiliereParinti,
  dezvoltarePersonala,
  evaluarePsihologica,
  consilierePsihologica,
  sedinteOnline,
];

/** /servicii/ (servicesIndex din v3). */
export const servicesMeta = {
  title: 'Servicii de psihologie și psihoterapie — online și Brașov · Roxana Elena Bădilă',
  description:
    'Psihoterapie CBT pentru adulți, copii și adolescenți, consiliere pentru părinți, dezvoltare personală și grupuri, evaluare psihologică și consiliere psihologică. Online, de oriunde, și față în față în Brașov.',
};

export const servicesIndex = {
  breadcrumb: 'Servicii',
  eyebrow: 'Servicii',
  title: 'Cum te pot ajuta',
  // Draft: the old lead said "pentru adulți" only.
  lead: 'Psihoterapie, consiliere și evaluare psihologică pentru adulți, copii și părinți — online, de oriunde ai fi, inclusiv din afara țării, și față în față în Brașov. Alege serviciul potrivit pentru tine — sau scrie-mi și clarificăm împreună.',
  detailsLabel: 'Detalii',
  formatLabel: 'Format',
};

