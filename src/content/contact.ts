/**
 * /contact/: textele din redesign v3 (content/contact.ts), VERBATIM (D36), fără formular (D7: ascuns până la Pages
 * Function + Turnstile; nici câmpurile, nici mesajele lui nu se portează). E-mailul, calendarul și telefonul vin din
 * src/site.config.ts. Date pure, fără importuri.
 */
export const contactIntro = {
  breadcrumb: 'Contact',
  eyebrow: 'Contact',
  title: 'Programările se deschid în curând',
  /** Shown in place of the form while CONTACT_FORM_ENABLED is off (src/lib/sendContactMessage.ts). */
  statusNote:
    'Formularul de contact și datele de contact vor fi publicate pe această pagină în momentul în care programările devin disponibile.',
  calendar: {
    label: 'Alege o oră în calendar',
    /** Placeholder "[[URL CALENDAR]]" on the current site — no real link yet. */
    url: null as string | null, // în Astro: siteConfig.booking.calendarUrl (OPȚIONAL, D38)
  },
  details: [
    {
      term: 'E-mail',
      /** Placeholder "[[EMAIL]]" on the current site — no real address yet. */
      email: null as string | null, // în Astro: siteConfig.contact.email (OBLIGATORIU, D38)
      note: 'pentru întrebări înainte de programare',
    },
  ],
  /** Shown only once PHONE is filled in (src/content/site.ts). */
  phone: { term: 'Telefon' },
  inPerson: { term: 'Față în față, în Brașov', text: 'La cerere: scrie-mi pe e-mail și stabilim.' },
};

export const contactProcess = {
  id: 'cum-decurge',
  eyebrow: 'Cum decurge',
  title: 'Cum decurge un proces de terapie',
  intro: 'Fără mister și fără presiune. Iată la ce să te aștepți, de la primul contact până la finalul colaborării.',
  steps: [
    { number: '01', title: 'Primul contact', text: 'Îmi scrii. Stabilim împreună o primă întâlnire, online sau în Brașov.' },
    { number: '02', title: 'Ședința de evaluare', text: 'Ne cunoaștem, înțeleg ce te aduce în terapie și clarificăm obiectivele.' },
    { number: '03', title: 'Lucrul propriu-zis', text: 'Ședințe regulate (de regulă săptămânale), în care construim instrumente concrete.' },
    { number: '04', title: 'Consolidare & final', text: 'Pe măsură ce apar schimbările, rărim întâlnirile și încheiem când te simți pregătit.' },
  ] as { number: string; title: string; text: string }[],
};

export const contactFaqSection = {
  id: 'intrebari',
  eyebrow: 'Întrebări frecvente',
  title: 'Bine de știut înainte de prima ședință',
};
