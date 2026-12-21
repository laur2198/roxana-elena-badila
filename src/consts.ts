/**
 * Serviciile și navigația.
 *
 * TOT restul (identitate, contact, credențiale, prețuri, URL-uri, isLive,
 * CTA_LABEL) s-a mutat în `src/site.config.ts`, sursa unică de adevăr.
 *
 * Serviciile vin din `src/content/servicii.ts` (sursa unică); aici rămân doar
 * derivatele folosite de nav, footer, carduri și llms.txt.
 */

import { SERVICII } from './content/servicii';
import { pricingLink } from './content/tarife';
import { PRICING_READY } from './lib/tarife';

/** „Tarife” (după „Servicii”, ca în v3): doar cât există pagina (D16/Î6). */
const PRICING_NAV = PRICING_READY ? [{ href: pricingLink.to.replace(/\/$/, ''), label: pricingLink.label }] : [];

/** Navigația principală. */
export const NAV_LINKS: readonly { href: string; label: string; hasDropdown?: boolean }[] = [
  { href: '/despre', label: 'Despre mine' },
  { href: '/servicii', label: 'Servicii', hasDropdown: true },
  ...PRICING_NAV,
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact' },
];

/** Același link, pentru footer și /servicii/. */
export const PRICING_LINK = PRICING_NAV[0] ?? null;

/** Serviciile din liste (nav dropdown, /servicii, footer, llms.txt), în ordinea din `SERVICII`. */
export const SERVICES = SERVICII.filter((s) => s.onOverview).map((s) => ({
  slug: s.slug,
  title: s.shortName,
  navLabel: s.shortName,
  short: s.cardText ?? '',
  serviceType: s.serviceType,
}));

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
