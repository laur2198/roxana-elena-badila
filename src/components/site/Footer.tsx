/**
 * Footer-ul sistemului nou: mesajul 112, logo, poziționarea, trei coloane de link-uri,
 * copyright (anul curent), apartenența COPSI și link-ul de confidențialitate.
 * Portat din redesign v2 (components/Footer.tsx). Textele vin din config/consts, nu din redesign:
 * „Membră a Colegiului …” (corectura D18, aplicată odată cu footer-ul public).
 */
import { ONLINE_PAGE, PRICING_LINK, SERVICES } from '../../consts';
import { siteConfig } from '../../site.config';
import { phone } from '../../lib/phone';
import { withBase } from '../../lib/url';
import { CrisisNotice } from './CrisisNotice';
import { Logo } from './Logo';
import { PhoneLink, WhatsAppLink } from './PhoneLink';

const footerLink =
  'text-base text-sage-light underline decoration-transparent underline-offset-[0.3em] transition-colors hover:text-cream hover:decoration-blush';

const COLUMNS: { title: string; links: { href: string; label: string }[]; note?: string; phone?: boolean }[] = [
  {
    title: 'Navigare',
    links: [
      { href: '/despre', label: 'Despre mine' },
      { href: '/servicii', label: 'Servicii' },
      ...(PRICING_LINK ? [PRICING_LINK] : []),
      { href: '/blog', label: 'Blog' },
      { href: ONLINE_PAGE.path, label: ONLINE_PAGE.label },
      { href: '/contact', label: 'Contact' },
    ],
  },
  { title: 'Servicii', links: SERVICES.map((s) => ({ href: `/servicii/${s.slug}`, label: s.navLabel })) },
  {
    title: 'Contact',
    links: [{ href: '/contact', label: 'Contact' }],
    note: `${siteConfig.identity.city}, ${siteConfig.identity.country}`,
    phone: true,
  },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-24 overflow-hidden bg-forest text-sage-light md:mt-32">
      <div className="shell relative pt-16 md:pt-20">
        <CrisisNotice className="!border-blush/40" />

        <div className="mt-14 grid gap-12 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <Logo tone="dark" size="lg" />
            <p className="mt-6 max-w-[38ch] text-lg leading-relaxed text-sage-light">{siteConfig.identity.reach}</p>
          </div>
          {COLUMNS.map((col, i) => (
            <div key={col.title} className={i === 0 ? 'md:col-span-3' : 'md:col-span-2'}>
              <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.1em] text-sage-light">{col.title}</h2>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <a href={withBase(l.href)} className={footerLink}>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
              {col.phone && phone && (
                <div className="mt-2 flex flex-col items-start">
                  <PhoneLink className="text-base text-sage-light hover:text-cream" />
                  <WhatsAppLink className="text-base text-sage-light hover:text-cream" />
                </div>
              )}
              {col.note && <p className="mt-3 text-base text-sage-light">{col.note}</p>}
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-cream/15 py-8 text-base text-sage-light md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {siteConfig.identity.name}. Toate drepturile rezervate. Membră a {siteConfig.professional.copsiMembershipGenitive}
          </p>
          <a
            href={withBase('/confidentialitate')}
            className={`${footerLink} inline-flex min-h-11 items-center self-start md:min-h-0 md:self-auto`}
          >
            Confidențialitate și date de identificare
          </a>
        </div>
      </div>
      {/* Semnătura discretă de la bază: numele, mare, tăiat de marginea paginii. Pseudo-element:
          pur decorativ, deci nu e citit și nu intră în textul paginii. */}
      <div
        aria-hidden="true"
        data-signature={siteConfig.identity.name.split(' ')[0]}
        className="pointer-events-none -mb-[0.32em] select-none whitespace-nowrap text-center font-display text-[15vw] italic leading-none text-cream/[0.05] before:content-[attr(data-signature)]"
      />
    </footer>
  );
}
