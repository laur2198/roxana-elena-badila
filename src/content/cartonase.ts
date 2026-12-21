/**
 * „Trage un cartonaș.”: cele cinci cartonașe din redesign v3 (content/cards.ts), VERBATIM (D36), generate o dată din sursă.
 * Gândurile, „Un prim pas”, notele de siguranță și disclaimerul sunt DRAFTURI (draft:cartonase:<id>:gand / :pas,
 * draft:cartonase:disclaimer). Citatele: textul și autorul din v3; autorul, opera și anul verificate (D47). Sursa se
 * termină la toate cinci cu „(traducere liberă)” (D47; în v3 doar la Shakespeare). Stau sub draftul gândului
 * (draft:cartonase:<id>:gand): Roxana aprobă textul.
 * Link-urile: rutele din v3 (05 → Dezvoltare personală). Date pure, fără importuri.
 */
export interface CardQuote {
  text: string;
  author: string;
  /** Work and year, as noted in the variants document. */
  source: string;
}

export interface Card {
  id: string;
  number: string;
  title: string;
  thought: string;
  /** true while the card's thought has not been written by Roxana yet. */
  pending: boolean;
  quote: CardQuote;
  firstStep: {
    /** The technique, shown as a small label ("CBT · …"). */
    approach: string;
    text: string;
  };
  /** A gentle safety note shown with the first step (sleep → doctor; 112). */
  safetyNote?: string;
  link: { label: string; to: string };
  /** Destinația link-ului e un draft v3 (CONTENT_NOTES: „Card 05 link”): se marchează separat. */
  linkDraft?: boolean;
}

const READ_MORE = 'Citește mai mult';

export const cardsSection = {
  title: 'Trage un cartonaș.',
  intro:
    'Alege ce seamănă cel mai mult cu ce trăiești acum. Pe spate găsești un gând de la mine și un prim pas.',
  /** Cartonașul întors la încărcare (ca pe site-ul de acum). */
  initiallyOpenId: 'dor-de-casa',
  firstStepLabel: 'Un prim pas',
  /** Shown once, under the deck (the variants document asks for it once per page). */
  disclaimer:
    'Exercițiile de pe cartonașe sunt gânduri și pași mici de autoajutor, nu înlocuiesc terapia. Dacă simți că te ajută să vorbești cu cineva, sunt aici.',
};

export const cards: Card[] = [
  {
    id: 'coplesire',
    number: '01',
    title: 'Copleșire',
    thought:
      'Când totul pare prea mult deodată, nu înseamnă că tu ești prea puțin. Înseamnă doar că duci mult de prea multă vreme. Nu e nevoie să rezolvi tot azi — e destul să găsești următorul lucru mic.',
    pending: false,
    quote: {
      text: '„Nu poți opri valurile, dar poți învăța să faci surf.”',
      author: 'Jon Kabat-Zinn',
      source: 'Wherever You Go, There You Are (1994) (traducere liberă)',
    },
    firstStep: {
      approach: 'CBT · descărcare și prioritizare',
      text: 'Ia o foaie și scrie tot ce ai în minte acum, fără ordine. Apoi încercuiește un singur lucru care durează sub 10 minute și fă-l. Restul listei rămâne pe hârtie — nu mai e nevoie să-l ții minte.',
    },
    // Consiliere: "o perioadă dificilă … un moment în care simți că te-ai blocat".
    link: { label: READ_MORE, to: '/servicii/consiliere-psihologica/' },
  },
  {
    id: 'dor-de-casa',
    number: '02',
    title: 'Dor de casă',
    thought:
      'Dorul nu e o slăbiciune. E felul în care inima ține legătura cu ce a lăsat în urmă. Nu e nevoie să alegi între viața de acolo și cea de aici — poți face loc amândurora.',
    pending: false,
    quote: {
      text: '„Dorul de casă trăiește în fiecare dintre noi: locul sigur în care putem merge așa cum suntem, fără să fim întrebați.”',
      author: 'Maya Angelou',
      source: 'All God’s Children Need Traveling Shoes (1986) (traducere liberă)',
    },
    firstStep: {
      approach: 'CBT · plăcere și conexiune',
      text: 'Alege săptămâna asta un mic ritual care îți aduce acasă aproape: o rețetă de-a ta, o melodie, un apel cu cineva drag, la oră fixă. Notează-ți înainte și după cum te simți (de la 0 la 10). Te poate ajuta să vezi ce te hrănește cu adevărat.',
    },
    // Online sessions: for Romanians abroad, in their own language and time zone.
    link: { label: READ_MORE, to: '/servicii/sedinte-online/' },
  },
  {
    id: 'nopti-fara-somn',
    number: '03',
    title: 'Nopți fără somn',
    thought:
      'Noaptea, grijile par mai mari decât sunt. Nu e nevoie să le rezolvi la 3 dimineața — ele vor fi tot acolo și mâine, iar tu le vei vedea mai limpede.',
    pending: false,
    quote: {
      text: '„…somnul ce deșiră ghemul încâlcit al grijii.”',
      author: 'William Shakespeare',
      source: 'Macbeth, actul II, scena 2 (traducere liberă)',
    },
    firstStep: {
      approach: 'CBT pentru insomnie (CBT-I)',
      text: 'Dacă stai treaz în pat mai mult de aproximativ 20 de minute, ridică-te și mergi în altă cameră, cu lumină slabă, la ceva liniștit (fără ecran). Revino în pat doar când simți somnul. Încearcă să te trezești la aceeași oră în fiecare zi, chiar și după o noapte proastă — te poate ajuta să-ți reglezi ritmul în timp.',
    },
    safetyNote:
      'Dacă nopțile fără somn durează de câteva săptămâni, îți afectează ziua sau vin împreună cu alte schimbări (sforăit puternic, dureri, stări de tristețe intensă), e o idee bună să vorbești și cu un medic. Insomnia are adesea mai multe cauze, iar unele merită verificate medical.',
    // The CBT article lists "dificultăți de somn" among what CBT helps with.
    link: { label: READ_MORE, to: '/blog/ce-este-terapia-cognitiv-comportamentala/' },
  },
  {
    id: 'un-gol',
    number: '04',
    title: 'Un gol pe care nu-l pot numi',
    thought:
      'Nu e nevoie să știi exact ce simți ca să începi. Uneori golul e doar locul în care încă nu au ajuns cuvintele — și le putem căuta împreună.',
    pending: false,
    quote: {
      text: '„Fii răbdător cu tot ce e nerezolvat în inima ta și încearcă să iubești întrebările însele.”',
      author: 'Rainer Maria Rilke',
      source: 'Scrisori către un tânăr poet (scrisoarea a IV-a, 1903) (traducere liberă)',
    },
    firstStep: {
      approach: 'CBT · activare comportamentală',
      text: 'Când golul vine cu lipsă de energie, motivația apare adesea după acțiune, nu înainte. Alege azi o activitate foarte mică, care odinioară îți plăcea sau îți dădea un sens (10 minute de mers afară, o melodie, un mesaj către cineva). Notează după aceea cum te-ai simțit, chiar dacă diferența e mică.',
    },
    // The optional support-line number from the variants document is not used: it was marked "de verificat".
    safetyNote:
      'Dacă golul durează de mai multe săptămâni, vine cu tristețe constantă, lipsă de speranță sau gânduri că nu mai are rost să trăiești, te rog să ceri ajutor acum — de la un specialist, de la un medic sau, în urgență, la 112. Nu e nevoie să duci asta singur(ă).',
    // Individual therapy: "o perioadă de depresie, lipsă de energie sau de sens".
    link: { label: READ_MORE, to: '/servicii/psihoterapie-individuala/' },
  },
  {
    id: 'nu-sunt-destul',
    number: '05',
    title: 'Nu sunt destul',
    thought:
      'Vocea care îți spune că nu ești destul a învățat să vorbească de mult, dar asta nu o face adevărată. Valoarea ta nu se câștigă prin cât reușești azi.',
    pending: false,
    quote: {
      text: '„Paradoxul curios este că atunci când mă accept exact așa cum sunt, abia atunci pot să mă schimb.”',
      author: 'Carl Rogers',
      source: 'A deveni o persoană (On Becoming a Person, 1961) (traducere liberă)',
    },
    firstStep: {
      approach: 'CBT · verificarea gândului',
      text: 'Scrie gândul „Nu sunt destul de ___” exact cum apare. Apoi notează două coloane: ce dovezi îl susțin și ce dovezi nu-l susțin (lucruri concrete, oricât de mici). La final, încearcă o formulare mai echilibrată, de exemplu: „Am momente în care mă descurc greu, și am și lucruri pe care le fac bine.”',
    },
    // Dezvoltare personală: "încredere în sine". Draft v3 (destinația).
    link: { label: READ_MORE, to: '/servicii/dezvoltare-personala/' },
    linkDraft: true,
  },
];
