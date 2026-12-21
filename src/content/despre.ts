/**
 * /despre/: textele din redesign v3 (content/about.ts), VERBATIM (D36), generate o dată din sursă prin transformări
 * de text. „Verbatim” = textul Roxanei (CONTENT_NOTES → „What is hers, word for word”); „Draft” = de aprobat (markerele
 * sunt în pagină). Date pure, fără importuri.
 */
export type Inline = string | { strong: string } | { em: string } | { instagram: string } | { text: string; to: string };
export type Rich = Inline[];

export const aboutMeta = {
  // Titlul se compune în pagină, cu numele din src/site.config.ts: `Despre ${identity.name} · Psihoterapie CBT online`.
  titleSuffix: 'Psihoterapie CBT online',
  description:
    'Roxana Elena Bădilă — psiholog clinician și psihoterapeut CBT, în supervizare, master la Universitatea Babeș-Bolyai. Lucrează cu adulți, copii și părinți, online și în Brașov.',
};

export const aboutIntro = {
  breadcrumb: 'Despre mine',
  eyebrow: 'Despre mine',
  // Roxana's own section title (she writes "Roxana Bădilă" here; kept as she wrote it).
  title: 'Roxana Bădilă\u00a0— de ce am ales meseria de psiholog',
  // Verbatim.
  greeting: 'Bună, sunt Roxana.',
  // Slotul pentru fotografia „cu cărțile în brațe” (CONTENT_NOTES, punctul deschis 2): până atunci, portretul în picioare
  // (IMG_9807), în pagină.
  paragraphs: [
    // Verbatim.
    [
      'Sunt psiholog clinician și psihoterapeut CBT, în supervizare, cu master absolvit la Universitatea Babeș-Bolyai din Cluj-Napoca. Lucrez online cu adulți de oriunde, inclusiv din afara țării. În Brașov, lucrez și față în față, la cerere.',
    ],
    // Draft: children (2 years), Profesor Consilier Școlar, parents.
    [
      'Sunt și Profesor Consilier Școlar: de doi ani lucrez cu copii și, alături de ei, cu părinții lor — inclusiv cu părinți ai copiilor cu autism.',
    ],
    // Draft: personal development and the groups for children (Instagram link appears once INSTAGRAM_URL is set).
    [
      'Lucrez și pe dezvoltare personală, iar pentru copii organizez grupuri de dezvoltare și terapie, pe care le anunț ',
      { instagram: 'pe Instagram' },
      '.',
    ],
    // From the current site.
    [
      'CBT este o abordare riguroasă și validată științific: împreună înțelegem legătura dintre gânduri, emoții și comportamente și construim, pas cu pas, instrumente concrete pe care le poți folosi și în afara ședințelor.',
    ],
  ] as Rich[],
  quote:
    'Nu ofer rețete rapide. Îți ofer un spațiu în care să fii ascultat și ajutat să mergi acolo unde e nevoie — în ritmul tău.',
  // Verbatim (Roxana's new wording).
  closing:
    'Cred că schimbarea apare dintr-o relație de încredere și susținere și dintr-un traseu personalizat, în care fiecare pas contează.',
};

export const aboutApproach = {
  eyebrow: 'Abordarea mea',
  title: 'Ce este terapia cognitiv-comportamentală',
  paragraphs: [
    'Terapia cognitiv-comportamentală (CBT) este una dintre cele mai studiate forme de psihoterapie, cu eficacitate demonstrată pentru anxietate, depresie, atacuri de panică, stres și multe alte dificultăți.',
    'Pornim de la o idee simplă: modul în care interpretăm situațiile ne influențează emoțiile și comportamentele. Lucrând împreună cu aceste tipare, putem schimba felul în care ne simțim și reacționăm. Practic, în ședințe:',
  ],
  list: [
    'înțelegem ce te aduce în terapie și ce ți-ai dori să fie diferit;',
    'identificăm gândurile, emoțiile și comportamentele care întrețin dificultatea;',
    'exersăm instrumente concrete, adaptate ție, pe care le poți folosi și între ședințe;',
    'urmărim progresul și ajustăm planul pe parcurs.',
  ],
  // Draft: the old line said "Lucrez doar cu adulți", which is no longer true.
  closing: 'Lucrez individual cu adulți, cu copii și adolescenți și cu părinți: online sau, în Brașov, față în față.',
  cbtLink: { label: 'Pentru ce este eficientă CBT', to: '/servicii/#eficienta-cbt' },
};

export const aboutCredentials = {
  eyebrow: 'Formare & acreditări',
  title: 'Pregătire profesională',
  intro: 'Practica mea este construită pe formare riguroasă și pe respectarea standardelor profesiei.',
  items: [
    { title: 'Master în psihologie', detail: 'Universitatea Babeș-Bolyai, Cluj-Napoca' },
    { title: 'Psiholog clinician', detail: 'practicant, în supervizare' },
    { title: 'Psihoterapeut CBT', detail: 'practicant, în supervizare' },
    // Draft.
    { title: 'Profesor Consilier Școlar', detail: 'de doi ani, cu copii și părinți' },
  ],
  // Apartenența și atestatul: din src/site.config.ts (regula 2); „Membră a Colegiului…” cu corectura D18/D37.
};

export const aboutCta = {
  eyebrow: 'Contact',
  title: 'Crezi că aș putea fi psihologul potrivit pentru tine?',
  text: 'Cel mai bun mod de a afla este o primă întâlnire. Putem clarifica împreună dacă pot fi de ajutor.',
};
