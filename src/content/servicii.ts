/**
 * Serviciile: SURSA UNICĂ (închide datoria tehnică 7 din docs/patch-urgenta.md).
 * Din lista asta se generează rutele `/servicii/<slug>/`, cardurile de pe `/servicii/`, nav-ul, footer-ul,
 * `llms.txt` și JSON-LD-ul `Service`. `consts.ts` derivă din ea `SERVICES` (doar cele cu `list`).
 *
 * `list` = cum apare serviciul în liste (nav, footer, carduri, llms.txt). „Ședințe online” are `list: null`:
 * nu e un serviciu în listă (e felul în care se livrează toate); pagina rămâne la același URL,
 * legată din footer și din blocul verde de pe homepage (`ONLINE_PAGE` din consts.ts).
 *
 * Date pure, fără importuri. Ordinea contează: e ordinea din nav, footer și carduri.
 */
export interface ServiceListing {
  title: string;
  navLabel: string;
  /** Textul cardului de pe /servicii/. */
  short: string;
}

export interface Service {
  slug: string;
  list: ServiceListing | null;
  icon: string;
  /** H1: serviciul + localizare. */
  h1: string;
  metaTitle: string;
  metaDescription: string;
  lead: string;
  serviceType: string;
  intro: string[];
  forWho: string[];
  how: { t: string; d: string }[];
  onlineVsOffice: string;
  faq: { q: string; a: string }[];
}

export const SERVICII: readonly Service[] = [
  {
    slug: 'psihoterapie-individuala',
    list: {
      title: 'Psihoterapie individuală adulți',
      navLabel: 'Psihoterapie individuală adulți',
      short:
        'Ședințe individuale de psihoterapie cognitiv-comportamentală (CBT) pentru adulți, online.',
    },
    icon: 'user',
    h1: 'Psihoterapie individuală online pentru adulți',
    metaTitle: 'Psihoterapie individuală online adulți Brașov (CBT)',
    metaDescription:
      'Psihoterapie individuală online pentru adulți, de oriunde, în terapie cognitiv-comportamentală (CBT). Anxietate, depresie, stres. Față în față în Brașov, la cerere.',
    lead: 'Ședințe individuale de psihoterapie cognitiv-comportamentală pentru adulți — online, în ritmul tău.',
    serviceType: 'Psihoterapie individuală (CBT)',
    intro: [
      'Psihoterapia individuală este un spațiu confidențial, doar al tău, în care lucrăm împreună asupra dificultăților care îți afectează viața de zi cu zi. Folosesc terapia cognitiv-comportamentală (CBT), o abordare structurată și validată științific.',
      'Lucrăm la obiective clare, cu instrumente concrete pe care le poți folosi și în afara ședințelor. Nu există rețete rapide — există un demers personalizat, adaptat ție.',
    ],
    forWho: [
      'Te confrunți cu anxietate, griji excesive sau atacuri de panică.',
      'Treci printr-o perioadă de depresie, lipsă de energie sau de sens.',
      'Simți stres cronic, suprasolicitare sau te apropii de burnout.',
      'Vrei să-ți înțelegi mai bine emoțiile, tiparele și relațiile.',
    ],
    how: [
      { t: 'Evaluare inițială', d: 'În primele ședințe înțeleg ce te aduce în terapie și stabilim împreună obiectivele.' },
      { t: 'Plan personalizat', d: 'Construim un plan de lucru adaptat nevoilor tale, cu pași concreți.' },
      { t: 'Ședințe regulate', d: 'De regulă săptămânale, a câte 50 de minute, online.' },
      { t: 'Consolidare', d: 'Pe măsură ce apar schimbările, rărim întâlnirile și încheiem când te simți pregătit.' },
    ],
    onlineVsOffice:
      'Ședințele au loc online, video. Pentru psihoterapia adulților, lucrul online este o formă de sine stătătoare, cu eficacitate susținută de cercetare.',
    faq: [
      { q: 'Cât durează o ședință de psihoterapie?', a: 'O ședință durează în mod obișnuit 50 de minute.' },
      { q: 'Cât de des au loc ședințele?', a: 'La început sunt de regulă săptămânale, iar pe parcurs frecvența se adaptează în funcție de evoluția ta.' },
      { q: 'Pentru ce probleme este potrivită psihoterapia individuală?', a: 'Lucrez cu adulți pe teme precum anxietate, atacuri de panică, depresie, stres, burnout, stimă de sine și dificultăți în relații.' },
    ],
  },
  {
    slug: 'evaluare-psihologica',
    list: {
      title: 'Evaluare psihologică clinică',
      navLabel: 'Evaluare psihologică clinică',
      short:
        'Evaluare și psihodiagnostic clinic pentru adulți, în context terapeutic sau la solicitare.',
    },
    icon: 'clipboard',
    h1: 'Evaluare psihologică clinică online pentru adulți',
    metaTitle: 'Evaluare psihologică clinică online — Brașov',
    metaDescription:
      'Evaluare și psihodiagnostic clinic online pentru adulți, de oriunde, în context terapeutic sau la solicitare.',
    lead: 'Evaluare și psihodiagnostic clinic pentru adulți, în context terapeutic sau la solicitare.',
    serviceType: 'Evaluare psihologică clinică',
    intro: [
      'Evaluarea psihologică clinică ajută la înțelegerea clară a dificultăților cu care te confrunți și la stabilirea celui mai potrivit plan de intervenție.',
      'Poate fi parte din procesul terapeutic sau o solicitare punctuală, în funcție de nevoia ta.',
    ],
    forWho: [
      'Vrei o înțelegere clară a stării tale psihologice actuale.',
      'Ai nevoie de un psihodiagnostic înainte de a începe un demers terapeutic.',
      'Cauți o evaluare clinică structurată, realizată de un specialist.',
    ],
    how: [
      { t: 'Interviu clinic', d: 'Discutăm despre istoricul tău, dificultățile actuale și obiective.' },
      { t: 'Instrumente validate', d: 'Folosesc, după caz, instrumente psihologice standardizate.' },
      { t: 'Interpretare & feedback', d: 'Îți explic rezultatele într-un limbaj clar și accesibil.' },
      { t: 'Recomandări', d: 'Stabilim împreună pașii următori cei mai potriviți pentru tine.' },
    ],
    onlineVsOffice:
      'Evaluarea se realizează online. Dacă un instrument anume nu poate fi aplicat astfel, îți spun de la început.',
    faq: [
      { q: 'Cât durează o evaluare psihologică?', a: 'Depinde de tipul evaluării; de regulă presupune una sau mai multe întâlniri. Stabilim împreună la primul contact.' },
      { q: 'Primesc un raport scris?', a: 'În funcție de scopul evaluării, putem stabili dacă este necesar un raport scris. Discutăm acest aspect de la început.' },
    ],
  },
  {
    slug: 'consiliere-psihologica',
    list: {
      title: 'Consiliere psihologică',
      navLabel: 'Consiliere psihologică',
      short:
        'Sprijin punctual pentru perioade dificile, decizii importante sau momente de cumpănă.',
    },
    icon: 'message',
    h1: 'Consiliere psihologică online pentru adulți',
    metaTitle: 'Consiliere psihologică online — Brașov',
    metaDescription:
      'Consiliere psihologică online pentru adulți, de oriunde — sprijin punctual pentru perioade dificile, decizii importante sau momente de cumpănă.',
    lead: 'Sprijin punctual pentru perioade dificile, decizii importante sau momente de cumpănă.',
    serviceType: 'Consiliere psihologică',
    intro: [
      'Consilierea psihologică oferă sprijin pentru situații concrete de viață: o perioadă dificilă, o decizie importantă sau un moment în care simți că te-ai blocat.',
      'Spre deosebire de psihoterapia de durată, consilierea este de regulă mai scurtă și focalizată pe o temă anume.',
    ],
    forWho: [
      'Treci printr-o schimbare majoră sau o perioadă tensionată.',
      'Ai de luat o decizie importantă și vrei claritate.',
      'Simți nevoia de un sprijin punctual, nu neapărat un proces lung.',
    ],
    how: [
      { t: 'Clarificarea temei', d: 'Identificăm împreună situația concretă în care ai nevoie de sprijin.' },
      { t: 'Explorare', d: 'Înțelegem contextul, resursele tale și opțiunile disponibile.' },
      { t: 'Strategii practice', d: 'Lucrăm la pași concreți, adaptați situației tale.' },
    ],
    onlineVsOffice:
      'Consilierea se desfășoară online, video.',
    faq: [
      { q: 'Care e diferența dintre consiliere și psihoterapie?', a: 'Consilierea este de regulă mai scurtă și focalizată pe o situație concretă, iar psihoterapia abordează în profunzime tipare de durată. Putem clarifica împreună ce ți se potrivește.' },
    ],
  },
  {
    slug: 'sedinte-online',
    list: null,
    icon: 'monitor',
    h1: 'Ședințe de psihoterapie online pentru adulți',
    metaTitle: 'Psiholog online — ședințe psihoterapie online',
    metaDescription:
      'Ședințe de psihoterapie online pentru adulți, în terapie cognitiv-comportamentală (CBT), de oriunde te-ai afla.',
    lead: 'Ședințe online, de oriunde te-ai afla — comod și confidențial.',
    serviceType: 'Psihoterapie online',
    intro: [
      'Ședințele online îți oferă acces la psihoterapie indiferent de locul în care te afli — util dacă ai un program încărcat, locuiești în alt oraș sau în altă țară sau preferi pur și simplu confortul propriei case.',
      'Pentru psihoterapia adulților, lucrul online are eficacitate susținută de cercetare.',
    ],
    forWho: [
      'Locuiești în altă localitate sau călătorești des.',
      'Ai un program încărcat și ai nevoie de flexibilitate.',
      'Preferi confortul și intimitatea propriei case.',
    ],
    how: [
      { t: 'Programare', d: 'Stabilim împreună ziua și ora.' },
      { t: 'Conexiune', d: 'Primești un link de întâlnire; ai nevoie doar de un loc liniștit și internet stabil.' },
      { t: 'Ședința', d: 'Lucrăm 50 de minute, cu aceeași structură și confidențialitate.' },
    ],
    onlineVsOffice:
      'Lucrul se desfășoară online, indiferent de orașul sau țara în care te afli.',
    faq: [
      { q: 'Cât de eficiente sunt ședințele online?', a: 'Pentru psihoterapia adulților, lucrul online are eficacitate susținută de cercetare. Ai nevoie doar de un loc liniștit și o conexiune bună la internet.' },
      { q: 'De ce am nevoie pentru o ședință online?', a: 'Un dispozitiv cu cameră și microfon, o conexiune stabilă la internet și un spațiu privat, în care să nu fii întrerupt.' },
    ],
  },
];
