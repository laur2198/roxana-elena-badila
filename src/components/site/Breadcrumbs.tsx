/**
 * Acasă / [părinți…] / pagina curentă. Aceleași `items` ca components/Breadcrumbs.astro (și ca
 * breadcrumbSchema din lib/schema.ts). Portat din redesign v2 (Breadcrumbs.tsx).
 */
import { withBase } from '../../lib/url';

// Ținte de 44 px pe telefon; înălțime obișnuită de la md.
const crumbLink =
  'inline-flex min-h-11 items-center underline decoration-transparent underline-offset-[0.25em] transition-colors hover:text-accent hover:decoration-accent/30 md:min-h-0';

export function Breadcrumbs({ items }: { items: readonly { name: string; path: string }[] }) {
  const last = items.length - 1;
  return (
    <nav aria-label="Breadcrumb" className="shell pt-6 md:pt-10">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-forest-muted">
        {items.map((it, i) => (
          <li key={it.path} className="flex min-w-0 items-center gap-2" aria-current={i === last ? 'page' : undefined}>
            {i > 0 && <span aria-hidden="true" className="text-sage">/</span>}
            {i === last ? (
              <span className="line-clamp-1 text-forest-soft">{it.name}</span>
            ) : (
              <a href={withBase(it.path)} className={crumbLink}>
                {it.name}
              </a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
