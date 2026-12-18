/**
 * Conținut general folosit pe mai multe pagini: pașii procesului și
 * întrebările frecvente generale. Textele sunt cele existente pe site,
 * mutate aici din pages/index.astro și din paginile de serviciu (azi src/content/servicii.ts).
 *
 *   STEPS        → /contact (secțiunea „Cum decurge”)
 *   FAQ_GENERAL  → /contact#intrebari (toate)
 *   FAQ_HOME     → homepage: primele 4, afișate ȘI emise ca FAQPage (aceeași sursă)
 */
import { siteConfig } from '../site.config';

export const STEPS = [
  { n: '01', t: 'Primul contact', d: 'Îmi scrii. Stabilim împreună o primă întâlnire online.' },
  { n: '02', t: 'Ședința de evaluare', d: 'Ne cunoaștem, înțeleg ce te aduce în terapie și clarificăm obiectivele.' },
  { n: '03', t: 'Lucrul propriu-zis', d: 'Ședințe regulate (de regulă săptămânale), în care construim instrumente concrete.' },
  { n: '04', t: 'Consolidare & final', d: 'Pe măsură ce apar schimbările, rărim întâlnirile și încheiem când te simți pregătit.' },
] as const;

export const FAQ_GENERAL = [
  // primele 3: de pe homepage-ul anterior
  { q: 'Cât durează o ședință și cât de des au loc?', a: 'O ședință durează în mod obișnuit 50 de minute. La început întâlnirile sunt de regulă săptămânale, iar pe parcurs frecvența se poate adapta în funcție de evoluția ta.' },
  { q: 'Ce se discută rămâne confidențial?', a: 'Da. Tot ce discutăm este confidențial, în limitele stabilite de codul deontologic al profesiei de psiholog. Confidențialitatea este o bază esențială a relației terapeutice.' },
  { q: 'Cât de eficiente sunt ședințele online?', a: 'Pentru psihoterapia adulților, lucrul online are eficacitate susținută de cercetare. Ai nevoie doar de un loc liniștit și o conexiune bună la internet.' },
  // din paginile de serviciu (src/content/servicii.ts: ședințe online, consiliere)
  { q: 'De ce am nevoie pentru o ședință online?', a: 'Un dispozitiv cu cameră și microfon, o conexiune stabilă la internet și un spațiu privat, în care să nu fii întrerupt.' },
  { q: 'Ne putem vedea și față în față?', a: `Dacă ești în ${siteConfig.identity.city} și preferi să ne vedem față în față, se poate, la cerere — scrie-mi și stabilim.` },
  { q: 'Care e diferența dintre consiliere și psihoterapie?', a: 'Consilierea este de regulă mai scurtă și focalizată pe o situație concretă, iar psihoterapia abordează în profunzime tipare de durată. Putem clarifica împreună ce ți se potrivește.' },
];

/** Întrebările de pe homepage: aceeași listă pentru afișare și pentru FAQPage (text identic). */
export const FAQ_HOME = FAQ_GENERAL.slice(0, 4);
