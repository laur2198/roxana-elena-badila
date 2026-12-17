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

/** Serviciile — sursă pentru nav dropdown, index servicii și internal linking. */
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
  {
    slug: 'sedinte-online',
    title: 'Ședințe online',
    navLabel: 'Ședințe online',
    short:
      'Ședințe online, de oriunde te-ai afla — comod și confidențial.',
    serviceType: 'Psihoterapie online',
  },
] as const;

export type ServiceMeta = (typeof SERVICES)[number];

/**
 * Mesajul de urgență: /contact (lângă datele de contact) și footer (toate paginile).
 * 112 funcționează în toate statele UE și în Marea Britanie (alături de 999).
 * Ton calm, fără alarmă (CLAUDE.md, regula 4).
 */
export const URGENTA =
  'În caz de urgență sau dacă te gândești să-ți faci rău, sună la 112 (funcționează în toată UE și în Marea Britanie).';
