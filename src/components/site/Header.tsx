/**
 * Header-ul sistemului nou: logo, navigația principală (Servicii cu submeniu), un singur CTA,
 * telefonul (doar dacă există) și meniul mobil. Portat din redesign v2 (components/Header.tsx).
 *
 * Markup STATIC: comportamentul (meniul mobil, submeniul, starea „derulat”) e în scriptul vanilla
 * din SiteHeader.astro, după modelul disclosure deja testat (docs/mobile-nav-focus.md), nu în
 * stare Preact (decizia din docs/redesign-port-decizii.md, „Aplicate după recomandare”).
 * Fără JS: header-ul nu e sticky, iar pe mobil meniul e o listă simplă (src/styles/site/site.css).
 */
import { ChevronDown, Menu, X } from 'lucide-react';
import { NAV_LINKS, SERVICES } from '../../consts';
import { CTA_LABEL } from '../../site.config';
import { phone } from '../../lib/phone';
import { withBase } from '../../lib/url';
import { ButtonLink } from './ButtonLink';
import { Logo } from './Logo';
import { PhoneLink, WhatsAppLink } from './PhoneLink';

/** Contact nu e în listă: CTA-ul („Programează o primă discuție”) duce acolo. */
const NAV = NAV_LINKS.filter((l) => l.href !== '/contact');
const CHILDREN = SERVICES.map((s) => ({ href: `/servicii/${s.slug}`, label: s.navLabel }));

const desktopLink = (active: boolean) =>
  `relative whitespace-nowrap py-2 text-base font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-fuchsia after:transition-transform after:duration-300 ${
    active ? 'text-accent-hover after:scale-x-100' : 'text-forest-soft hover:text-forest after:scale-x-0 hover:after:scale-x-100'
  }`;

interface HeaderProps {
  /** `Astro.url.pathname` al paginii (include `base`). */
  pathname: string;
}

export function Header({ pathname }: HeaderProps) {
  const path = pathname.replace(/\/$/, '') || '/';
  const isActive = (href: string) => {
    const target = withBase(href).replace(/\/$/, '') || '/';
    return path === target || (href !== '/' && path.startsWith(`${target}/`));
  };
  const current = (href: string) => (isActive(href) && withBase(href).replace(/\/$/, '') === path ? 'page' : undefined);

  return (
    <header className="site-header" data-site-header>
      <nav aria-label="Principal" className="shell flex h-[4.75rem] items-center justify-between gap-3 sm:gap-6">
        <a href={withBase('/')} className="flex min-h-11 items-center gap-3 rounded-md">
          <Logo compactRole />
        </a>

        <ul className="hidden items-center gap-6 lg:flex xl:gap-8">
          {NAV.map((item) =>
            'hasDropdown' in item && item.hasDropdown ? (
              <li key={item.href} className="site-drop group relative flex items-center gap-1.5" data-site-drop>
                <a href={withBase(item.href)} className={desktopLink(isActive(item.href))} aria-current={current(item.href)}>
                  {item.label}
                </a>
                <button
                  type="button"
                  aria-expanded="false"
                  aria-controls="site-services-menu"
                  aria-label={`${item.label}: deschide lista`}
                  className="site-drop-btn h-8 w-8 place-items-center rounded-full text-forest-soft transition-colors hover:bg-sage-light hover:text-forest"
                  data-site-drop-btn
                >
                  <ChevronDown aria-hidden="true" className="site-drop-chevron h-4 w-4 transition-transform duration-300" />
                </button>
                <div id="site-services-menu" className="site-submenu absolute left-1/2 top-full z-10 w-80 -translate-x-1/2 pt-4">
                  <ul className="rounded-card border border-sage/30 bg-cream-light p-2 shadow-lift">
                    {CHILDREN.map((child) => (
                      <li key={child.href}>
                        <a
                          href={withBase(child.href)}
                          aria-current={current(child.href)}
                          className={`block rounded-xl px-4 py-3 font-display text-lg transition-colors ${
                            isActive(child.href) ? 'bg-blush-50 text-accent-hover' : 'text-forest hover:bg-sage-light'
                          }`}
                        >
                          {child.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ) : (
              <li key={item.href}>
                <a href={withBase(item.href)} className={desktopLink(isActive(item.href))} aria-current={current(item.href)}>
                  {item.label}
                </a>
              </li>
            ),
          )}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          <PhoneLink className="mr-2 hidden text-forest hover:text-accent-hover xl:inline-flex" />
          <PhoneLink variant="icon" className="xl:hidden" />
          <ButtonLink href="/contact" className="hidden !px-5 !py-3 md:inline-flex">
            {CTA_LABEL}
          </ButtonLink>
          <button
            type="button"
            className="site-menu-btn group h-11 w-11 place-items-center rounded-full border border-sage/50 text-forest transition-colors hover:bg-sage-light"
            aria-expanded="false"
            aria-controls="site-menu"
            aria-label="Deschide meniul"
            data-site-menu-btn
          >
            <Menu aria-hidden="true" className="h-5 w-5 group-aria-expanded:hidden" />
            <X aria-hidden="true" className="hidden h-5 w-5 group-aria-expanded:block" />
          </button>
        </div>
      </nav>

      {/* Meniul mobil: listă simplă fără JS; foaie fixă, închisă, cu JS (site.css). */}
      <div id="site-menu" className="site-sheet" data-site-menu>
        <div className="shell flex min-h-full flex-col py-8">
          <ul className="flex flex-col">
            {NAV.map((item) => (
              <li key={item.href} className="border-b border-sage/35 py-4">
                <a
                  href={withBase(item.href)}
                  aria-current={current(item.href)}
                  className={`font-display text-3xl ${isActive(item.href) ? 'text-accent-hover' : 'text-forest'}`}
                >
                  {item.label}
                </a>
                {'hasDropdown' in item && item.hasDropdown && (
                  <ul className="mt-3 flex flex-col gap-1 border-l border-sage pl-4">
                    {CHILDREN.map((child) => (
                      <li key={child.href}>
                        <a
                          href={withBase(child.href)}
                          aria-current={current(child.href)}
                          className={`block py-1.5 text-lg ${isActive(child.href) ? 'text-accent-hover' : 'text-forest-soft'}`}
                        >
                          {child.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-4 pt-10">
            {phone && (
              <div className="flex flex-wrap gap-x-8 gap-y-1 text-lg">
                <PhoneLink className="text-forest hover:text-accent-hover" />
                <WhatsAppLink className="text-forest hover:text-accent-hover" />
              </div>
            )}
            <ButtonLink href="/contact" className="w-full">
              {CTA_LABEL}
            </ButtonLink>
          </div>
        </div>
      </div>
    </header>
  );
}
