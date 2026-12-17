/**
 * Serviciile și navigația.
 *
 * TOT restul (identitate, contact, credențiale, prețuri, URL-uri, isLive,
 * CTA_LABEL) s-a mutat în `src/site.config.ts`, sursa unică de adevăr.
 *
 * NOTĂ — datorie tehnică cunoscută: `SERVICES` de aici și `SERVICES_CONTENT`
 * din `lib/services-content.ts` dublează slug, titlu, descriere scurtă și
 * `serviceType`. Rutele se generează din al doilea, nav/footer/carduri din
 * primul. Unificarea e task separat; vezi docs/patch-urgenta.md, datorie
 * tehnică 7.
 */

/** Navigația principală. */
export const NAV_LINKS = [
  { href: '/despre', label: 'Despre mine' },
  { href: '/servicii', label: 'Servicii', hasDropdown: true },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact' },
] as const;

/** Serviciile — sursă pentru nav dropdown, /servicii, footer și llms.txt. */
export const SERVICES = [
  {
    slug: 'psihoterapie-individuala',
    title: 'Psihoterapie individuală adulți',
    navLabel: 'Psihoterapie individuală adulți',
    short:
      'Ședințe individuale de psihoterapie cognitiv-comportamentală (CBT) pentru adulți, online.',
    serviceType: 'Psihoterapie individuală (CBT)',
  },
  {
    slug: 'evaluare-psihologica',
    title: 'Evaluare psihologică clinică',
    navLabel: 'Evaluare psihologică clinică',
    short:
      'Evaluare și psihodiagnostic clinic pentru adulți, în context terapeutic sau la solicitare.',
    serviceType: 'Evaluare psihologică clinică',
  },
  {
    slug: 'consiliere-psihologica',
    title: 'Consiliere psihologică',
    navLabel: 'Consiliere psihologică',
    short:
      'Sprijin punctual pentru perioade dificile, decizii importante sau momente de cumpănă.',
    serviceType: 'Consiliere psihologică',
  },
] as const;

/**
 * „Ședințe online” NU e un serviciu în listă (e felul în care se livrează toate):
 * pagina rămâne la același URL, legată din footer și din blocul verde de pe homepage.
 */
export const ONLINE_PAGE = {
  path: '/servicii/sedinte-online',
  label: 'Cum funcționează terapia online',
} as const;

export type ServiceMeta = (typeof SERVICES)[number];

/**
 * Mesajul de urgență: /contact (lângă datele de contact) și footer (toate paginile).
 * 112 funcționează în toate statele UE și în Marea Britanie (alături de 999).
 * Ton calm, fără alarmă (CLAUDE.md, regula 4).
 */
export const URGENTA =
  'În caz de urgență sau dacă te gândești să-ți faci rău, sună la 112 (funcționează în toată UE și în Marea Britanie).';
