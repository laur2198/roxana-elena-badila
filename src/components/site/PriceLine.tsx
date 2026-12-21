/**
 * Un rând din lista de prețuri (/tarife/): numele serviciului (serif, link spre pagina lui), detaliul, nota și prețul
 * în dreapta. Portat din redesign v3 (pages/Pricing.tsx → PriceLine, Price).
 */
import { withBase } from '../../lib/url';
import type { PricedRow } from '../../lib/tarife';
import { PendingTag } from './PendingTag';

export function PriceLine({ row, pendingLabel }: { row: PricedRow; pendingLabel: string }) {
  return (
    <div data-testid="price-row" className="grid gap-4 py-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-8 md:py-7">
      <div>
        <h3 className="text-display-sm">
          {row.to ? (
            <a href={withBase(row.to)} className="underline decoration-transparent underline-offset-[0.2em] transition-colors hover:text-accent-hover hover:decoration-accent/30">
              {row.service}
            </a>
          ) : (
            row.service
          )}
        </h3>
        <p className="mt-1.5 text-lg leading-relaxed text-forest-soft">{row.detail}</p>
        {row.note && <p className="mt-2 text-lg italic leading-relaxed text-forest-muted">{row.note}</p>}
      </div>
      <div className="sm:text-right">
        {row.formatted ? (
          // Fiecare sumă rămâne pe un rând („60 EUR”); rândul se poate rupe între sume și înainte de unitate (320 px).
          <p className="font-display text-3xl text-forest tabular-nums">
            {row.formatted.split(' sau ').map((part, i) => (
              <>
                {i > 0 && ' sau '}
                <span className="whitespace-nowrap">{part}</span>
              </>
            ))}
            {' '}
            <span className="ml-1 whitespace-nowrap font-sans text-base text-forest-muted">/ {row.unit}</span>
          </p>
        ) : (
          <PendingTag label={pendingLabel} />
        )}
      </div>
    </div>
  );
}
