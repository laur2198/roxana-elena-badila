/**
 * Întrebările frecvente: SURSA UNICĂ (redesign v3, content/faq.ts, verbatim). Paginile de serviciu, /contact/ și
 * homepage-ul le folosesc prin cheie, deci fiecare răspuns are o singură sursă; FAQPage din JSON-LD folosește
 * exact același text.
 *
 * `draft`: ID-ul markerului <Provizoriu> pentru întrebările noi (marcate „Draft” în v3; `durata` are linia de
 * frecvență nouă, „…în funcție de evoluția și nevoia ta.”). Același ID pe toate paginile: Roxana îl aprobă o dată.
 * Lăsate afară intenționat (CONTENT_NOTES → „Left out on purpose”): vârsta minimă a copiilor, confidențialitatea la minori.
 *
 * Date pure, fără importuri.
 */
export interface FaqItem {
  id: string;
  q: string;
  a: string;
  /** ID-ul markerului de aprobare, pentru textele noi. */
  draft?: string;
}

export const faqItems = {
  durata: {
    draft: 'draft:faq:durata',
    id: 'durata',
    q: 'Cât durează o ședință și cât de des au loc?',
    a:
      'O ședință durează în mod obișnuit 50 de minute. La început întâlnirile sunt de regulă săptămânale, iar pe parcurs frecvența se poate adapta în funcție de evoluția și nevoia ta.',
  },
  confidential: {
    id: 'confidential',
    q: 'Ce se discută rămâne confidențial?',
    a:
      'Da. Tot ce discutăm este confidențial, în limitele stabilite de codul deontologic al profesiei de psiholog. Confidențialitatea este o bază esențială a relației terapeutice.',
  },
  eficienta: {
    id: 'eficienta',
    q: 'Cât de eficiente sunt ședințele online?',
    a:
      'Pentru psihoterapia adulților, lucrul online are eficacitate susținută de cercetare. Ai nevoie doar de un loc liniștit și o conexiune bună la internet.',
  },
  echipament: {
    id: 'echipament',
    q: 'De ce am nevoie pentru o ședință online?',
    a:
      'Un dispozitiv cu cameră și microfon, o conexiune stabilă la internet și un spațiu privat, în care să nu fii întrerupt.',
  },
  fataInFata: {
    id: 'fata-in-fata',
    q: 'Ne putem vedea și față în față?',
    a:
      'Dacă ești în Brașov și preferi să ne vedem față în față, se poate, la cerere — scrie-mi și stabilim.',
  },
  consiliereVsTerapie: {
    id: 'consiliere-vs-terapie',
    q: 'Care e diferența dintre consiliere și psihoterapie?',
    a:
      'Consilierea este de regulă mai scurtă și focalizată pe o situație concretă, iar psihoterapia abordează în profunzime tipare de durată. Putem clarifica împreună ce ți se potrivește.',
  },
  // Draft — frequency section.
  pauza: {
    draft: 'draft:faq:pauza',
    id: 'pauza',
    q: 'Pot face o pauză sau pot opri terapia oricând?',
    a:
      'Da. Terapia e un proces voluntar. Dacă simți nevoia de o pauză sau de încheiere, vorbim despre asta deschis, ca să închidem lucrurile frumos și să știi că poți reveni oricând.',
  },
  // Draft — working with children.
  copiiParinti: {
    draft: 'draft:faq:copii-parinti',
    id: 'copii-parinti',
    q: 'Cât de implicați sunt părinții?',
    a:
      'Destul de mult, mai ales la început. Prima întâlnire este de obicei cu părinții, ca să înțeleg ce vă îngrijorează și istoricul copilului. Pe parcurs ne vedem periodic, ca să vă spun cum merge și să vă dau strategii pe care le puteți folosi acasă. Cu cât copilul e mai mic, cu atât rolul părinților e mai mare.',
  },
  copiiPrimaIntalnire: {
    draft: 'draft:faq:copii-prima-intalnire',
    id: 'copii-prima-intalnire',
    q: 'Cum arată prima întâlnire, când e vorba de un copil?',
    a:
      'De regulă, prima întâlnire este cu părintele sau părinții, fără copil — vorbim despre ce vă aduce, despre dezvoltarea și rutina copilului și despre ce v-ați dori să se schimbe. Apoi îl cunosc pe copil, într-un cadru prietenos, adesea prin joc. Nu e nevoie să-l „pregătiți” în mod special; îi puteți spune simplu că va cunoaște pe cineva care ajută copiii cu emoțiile.',
  },
  // Draft — groups. The Instagram handle is not known yet, so the answer names Instagram without an address.
  grupuri: {
    draft: 'draft:faq:grupuri',
    id: 'grupuri',
    q: 'Organizezi ateliere sau grupuri?',
    a:
      'Da, organizez periodic grupuri pentru copii. Le anunț pe Instagram, unde găsești datele, tematica și cum te poți înscrie. Dacă vrei să afli direct, îmi poți scrie și te anunț la următorul grup.',
  },
  // Draft — psychological evaluation (facts from the research note, no "[de verificat]" text).
  evaluareTipuri: {
    draft: 'draft:faq:evaluare-tipuri',
    id: 'evaluare-tipuri',
    q: 'Ce tipuri de evaluare psihologică faci?',
    a:
      'Completez fișa de evaluare psihologică pentru dosarul copilului la comisia pentru certificatul de handicap și pentru orientarea școlară (CES), și fac evaluarea dezvoltării și evaluarea cognitivă, la copii și la adulți, cu un raport de evaluare psihologică.',
  },
  evaluareDocumente: {
    draft: 'draft:faq:evaluare-documente',
    id: 'evaluare-documente',
    q: 'Ce documente sunt necesare și ce primesc la final?',
    a:
      'La ședința de admitere îți spun ce documente să aduci (de exemplu, acte medicale sau documente de la școală). La final primești fișa de evaluare psihologică sau raportul de evaluare psihologică, în funcție de scop, cu concluziile explicate pe înțelesul tău. Fișa pentru comisie este valabilă cel mult 3 luni.',
  },
  evaluareOnline: {
    draft: 'draft:faq:evaluare-online',
    id: 'evaluare-online',
    q: 'Evaluarea se poate face online?',
    a:
      'În parte. Interviul și discuția despre rezultate pot avea loc online, dar testele standardizate se fac față în față, în Brașov, pentru că așa au fost gândite și etalonate. De aceea recomand evaluarea față în față.',
  },
  evaluareDurata: {
    draft: 'draft:faq:evaluare-durata',
    id: 'evaluare-durata',
    q: 'Cât durează o evaluare?',
    a:
      'Începem cu o ședință de admitere. Evaluarea propriu-zisă are de obicei 2–4 întâlniri pentru adulți și până la 6 pentru copii, apoi urmează o discuție despre rezultate. Numărul exact depinde de scopul evaluării.',
  },
  evaluareDiagnostic: {
    draft: 'draft:faq:evaluare-diagnostic',
    id: 'evaluare-diagnostic',
    q: 'Pune evaluarea psihologică un diagnostic de autism sau ADHD?',
    a:
      'Nu. Diagnosticul medical (de exemplu TSA sau ADHD) este stabilit de medicul psihiatru; evaluarea psihologică oferă tabloul cognitiv, emoțional și comportamental și recomandări, pe care le poți duce și medicului.',
  },
  raportTerapie: {
    draft: 'draft:faq:raport-terapie',
    id: 'raport-terapie',
    q: 'Am nevoie de un raport ca să încep terapia?',
    a:
      'Nu e nevoie de raport pentru terapie sau consiliere. Începem cu o ședință de cunoaștere, iar un raport scris se face doar atunci când o persoană sau o instituție are nevoie de el.',
  },
} satisfies Record<string, FaqItem>;

/** Full list on the contact page, in three groups (the first group is the original list, in its order). */
export const contactFaqGroups: { id: string; title: string; items: FaqItem[] }[] = [
  {
    id: 'despre-sedinte',
    title: 'Despre ședințe',
    items: [
      faqItems.durata,
      faqItems.pauza,
      faqItems.confidential,
      faqItems.eficienta,
      faqItems.echipament,
      faqItems.fataInFata,
      faqItems.consiliereVsTerapie,
    ],
  },
  {
    id: 'copii-si-parinti',
    title: 'Copii, părinți și grupuri',
    items: [faqItems.copiiParinti, faqItems.copiiPrimaIntalnire, faqItems.grupuri],
  },
  {
    id: 'evaluare',
    title: 'Evaluare psihologică',
    items: [faqItems.evaluareTipuri, faqItems.evaluareOnline, faqItems.evaluareDurata, faqItems.raportTerapie],
  },
];

/** Home page excerpt (first four), with a link to the full list. */
export const homeFaq = {
  title: 'Întrebări frecvente',
  items: [faqItems.durata, faqItems.confidential, faqItems.eficienta, faqItems.echipament],
  moreLink: { label: 'Toate întrebările', to: '/contact/#intrebari' },
};
