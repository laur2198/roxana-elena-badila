/**
 * „Pentru ce este eficientă CBT”, pe /servicii/ (#eficienta-cbt). Decizia D9: textul din redesign-ul v2
 * (content/cbt.ts) e sursa, scurtat la cererea Roxanei („text prea aglomerat”): în coloane doar denumirile,
 * explicațiile după „Vezi detalii”. Formulat fără promisiuni: dovezi la nivel de grup, rezultatele variază,
 * planul urmează unei evaluări inițiale.
 *
 * DRAFT până îl confirmă Roxana: pagina îl marchează cu <Provizoriu>, deci producția e blocată până atunci.
 * Date pure, fără importuri.
 */
export interface CbtGroup {
  title: string;
  lead: string | null;
  itemsLabel: string | null;
  items: string[];
  details: { term: string; text: string }[];
}

export const CBT_EVIDENCE = {
  id: 'eficienta-cbt',
  eyebrow: 'Abordarea',
  title: 'Pentru ce este eficientă CBT',
  intro:
    'Terapia cognitiv-comportamentală este una dintre cele mai studiate forme de psihoterapie. Are o bază solidă de dovezi pentru dificultățile de mai jos.',
  detailsLabel: 'Vezi detalii',
  groups: [
    {
      title: 'Adulți',
      lead: null,
      itemsLabel: null,
      items: ['Anxietate', 'Atacuri de panică', 'Depresie', 'TOC', 'Insomnie', 'Stres posttraumatic'],
      details: [
        {
          term: 'Anxietate',
          text: 'inclusiv anxietatea generalizată (griji greu de oprit), anxietatea socială și fobiile specifice (zbor, ace, înălțimi, animale).',
        },
        { term: 'Atacuri de panică', text: 'și tulburarea de panică.' },
        { term: 'TOC', text: 'tulburarea obsesiv-compulsivă.' },
        { term: 'Insomnie', text: 'printr-o formă specifică, CBT-I (CBT pentru insomnie).' },
        { term: 'Stres posttraumatic', text: 'PTSD.' },
      ],
    },
    {
      title: 'Copii și adolescenți',
      lead: null,
      itemsLabel: null,
      items: ['Anxietate', 'Dificultăți de comportament', 'Crize de furie', 'Dificultăți legate de școală'],
      details: [
        { term: 'Anxietate', text: 'inclusiv anxietate de separare, griji, frici.' },
        { term: 'Dificultăți de comportament', text: 'opoziție, conflicte frecvente.' },
        { term: 'Crize de furie', text: 'și reglare emoțională.' },
        { term: 'Dificultăți legate de școală', text: 'anxietate de performanță, refuz școlar, adaptare.' },
      ],
    },
    {
      title: 'Lucrul cu părinții',
      lead: 'Programele de training pentru părinți au dovezi bune mai ales pentru dificultățile de comportament ale copiilor.',
      itemsLabel: 'Ce învață părinții',
      items: ['Atenție pozitivă', 'Limite clare', 'Rutine'],
      details: [
        {
          term: 'Cum funcționează',
          text: 'programele sunt bazate pe principii comportamentale. Părinții învață strategii concrete, care sprijină schimbarea și acasă.',
        },
      ],
    },
  ] as CbtGroup[],
  footnote: 'Dovezile vin din studii, la nivel de grup: rezultatele variază, iar planul se stabilește după o evaluare inițială.',
};
