/**
 * Generatoare JSON-LD (schema.org) — implementare pe tip de pagină (brief sec. 8).
 * Validează cu Rich Results Test / Schema Markup Validator după deploy.
 *
 * ONLINE PE PRIMUL LOC, față în față în Brașov ocazional (spațiu închiriat, fără
 * adresă publică) — fără nod de business.
 * Nu există `LocalBusiness` / `Psychologist` în acest graf, și asta e intenționat:
 * `Psychologist` este subtip de `MedicalBusiness` → `LocalBusiness`, care implică
 * prin definiție un sediu fizic. Fără `address` real, nodul ar fi o declarație
 * incoerentă, nu una incompletă. Entitatea principală este deci `Person`, iar
 * serviciile sunt `Service` livrate printr-un `ServiceChannel` online.
 *
 * Nu se emit: address, geo, openingHoursSpecification, hasMap, alternateName,
 * telephone, email — cât timp nu există valori reale.
 */
import { siteConfig, SAME_AS } from '../site.config';
import { absoluteUrl } from './url';

/** URL absolut, ținând cont de `base` (ex. https://laur2198.github.io/roxana-elena-badila/despre). */
const abs = (path: string) => absoluteUrl(path);

/** Rădăcina site-ului cu base (ex. https://laur2198.github.io/roxana-elena-badila/). */
const SITE_ROOT = abs('/');

const WEBSITE_ID = `${SITE_ROOT}#website`;
const PERSON_ID = `${SITE_ROOT}#roxana`;

/**
 * Zona deservită, pe `Service` (proprietate valabilă fără `address`): online, de
 * oriunde (text „Worldwide”), plus Brașov pentru ședințele față în față la cerere.
 * Brașov e un `City`, nu un `Place` cu adresă: nu indică un sediu.
 */
// D42: fără `Place` (și deci fără `City`, care e subtip de `Place`), fără adresă, fără coordonate: text simplu.
const AREA_SERVED = [`${siteConfig.identity.city}, ${siteConfig.identity.country}`, 'Worldwide'];

/** WebSite — global, toate paginile. */
export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: SITE_ROOT,
    name: siteConfig.identity.name,
    inLanguage: 'ro-RO',
    publisher: { '@id': PERSON_ID },
  };
}

/** Person (Roxana) — entitatea principală, prezentă în graful global al fiecărei pagini. */
export function personSchema() {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: siteConfig.identity.name,
    jobTitle: siteConfig.identity.credentialShort,
    url: abs('/despre'),
    // Fotografia reală (generată la build din src/assets/photos/IMG_9806.jpg), nu cardul OG.
    image: abs(siteConfig.urls.personImage),
    alumniOf: { '@type': 'CollegeOrUniversity', name: siteConfig.professional.university },
    knowsAbout: ['Terapie cognitiv-comportamentală (CBT)', 'Psihologie clinică', 'Anxietate', 'Depresie'],
    memberOf: { '@type': 'Organization', name: siteConfig.professional.copsiMembership },
    hasOccupation: {
      '@type': 'Occupation',
      name: siteConfig.identity.credentialShort,
      occupationalCategory: 'Psiholog / Psihoterapeut',
    },
    sameAs: SAME_AS,
  };
}

/** Service — pagini de serviciu. */
/** Publicul unui serviciu (D42). */
export type ServiceAudience = 'adulti' | 'copii' | 'parinti' | 'toti';
/** Canalele unui serviciu: online (cu URL) sau față în față în Brașov (DOAR nume: fără adresă, `Place`, coordonate). */
export type ServiceChannelKind = 'online' | 'fizic' | 'grup';

const AUDIENCE: Record<ServiceAudience, Record<string, unknown> | null> = {
  adulti: { '@type': 'PeopleAudience', suggestedMinAge: 18 },
  copii: { '@type': 'PeopleAudience', audienceType: 'Copii și adolescenți', suggestedMaxAge: 18 },
  parinti: { '@type': 'PeopleAudience', audienceType: 'Părinți' },
  toti: null,
};
const CHANNEL_NAME: Record<ServiceChannelKind, string> = {
  online: 'Ședințe online',
  fizic: 'Față în față, în Brașov, la cerere',
  grup: 'Grupuri pentru copii',
};

/**
 * Service — o pagină de serviciu. Fără `address`, `areaServed` cu coordonate, `Place` sau `LocalBusiness` (regula 1, D42):
 * canalul față în față e un `ServiceChannel` doar cu `name`. Implicit (fără `audience`/`channels`): adulți, doar online.
 */
export function serviceSchema(opts: {
  name: string;
  description: string;
  serviceType: string;
  url: string;
  audience?: ServiceAudience;
  /** Rândurile de format ale paginii (ServiceFormat): numele canalului = exact rândul afișat. */
  channels?: readonly (ServiceChannelKind | { kind: ServiceChannelKind; label: string; value: string })[];
}) {
  const channels = opts.channels ?? ['online'];
  const available = channels.map((c) => {
    const kind = typeof c === 'string' ? c : c.kind;
    const name = typeof c === 'string' || kind === 'online' ? CHANNEL_NAME[kind] : `${c.label} — ${c.value}`;
    return kind === 'online'
      ? { '@type': 'ServiceChannel', name, serviceUrl: abs(opts.url) }
      : { '@type': 'ServiceChannel', name };
  });
  const audience = AUDIENCE[opts.audience ?? 'adulti'];
  return {
    '@type': 'Service',
    name: opts.name,
    description: opts.description,
    serviceType: opts.serviceType,
    url: abs(opts.url),
    provider: { '@id': PERSON_ID },
    areaServed: AREA_SERVED,
    availableChannel: available.length === 1 ? available[0] : available,
    ...(audience ? { audience } : {}),
  };
}

/** BreadcrumbList — pagini interne. */
export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

/** FAQPage — servicii + articole cu faq[]. */
export function faqSchema(faq: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

/** Article — articole blog. */
export function articleSchema(opts: {
  title: string;
  description: string;
  url: string;
  image?: string;
  datePublished: string;
  dateModified: string;
}) {
  return {
    '@type': 'Article',
    headline: opts.title,
    description: opts.description,
    image: opts.image ? abs(opts.image) : abs(siteConfig.urls.ogImage),
    datePublished: opts.datePublished,
    dateModified: opts.dateModified,
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
    mainEntityOfPage: { '@type': 'WebPage', '@id': abs(opts.url) },
    inLanguage: 'ro-RO',
  };
}

/** Împachetează într-un @graph cu @context unic. */
export function graph(...nodes: Record<string, any>[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes,
  };
}
