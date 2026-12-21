/**
 * Prețurile din `siteConfig.commercial`, puse pe rândurile din src/content/tarife.ts.
 *
 * D16/Î6: /tarife/ (pagina, link-urile din nav și footer, rândul din llms.txt) există DOAR când toate prețurile de bază
 * sunt completate. Cât unul e `null`, ruta nu se generează. Pachetul de 4 ședințe și GBP sunt opționale: apar doar
 * dacă sunt completate.
 *
 * Textele v3 scriu durata și termenul de anulare în cuvinte („50 de minute”, „24 de ore”). Ca să nu existe două
 * surse (regula 2), build-ul se oprește dacă textele nu mai corespund cu `commercial`.
 */
import { siteConfig } from '../site.config';
import { packageRow, priceRows, pricingMeta, pricingPolicies, type PriceRow } from '../content/tarife';

const c = siteConfig.commercial;

export interface PricedRow extends PriceRow {
  /** „220 RON”, „de la 250 RON”, „60 EUR sau 50 GBP”; null cât prețul nu e decis. */
  formatted: string | null;
}

const fmt = (n: number) => new Intl.NumberFormat('ro-RO').format(n);

function format(row: PriceRow): string | null {
  const value = c[row.price];
  if (value === null) return null;
  const main = [row.prefix, fmt(value), row.currency].filter(Boolean).join(' ');
  // Rândul în euro (online din afara țării): GBP lângă el, doar dacă e completat (Î6).
  return row.price === 'sessionPriceEUR' && c.sessionPriceGBP !== null ? `${main} sau ${fmt(c.sessionPriceGBP)} GBP` : main;
}

export const PRICE_ROWS: PricedRow[] = priceRows.map((r) => ({ ...r, formatted: format(r) }));
const pkg: PricedRow = { ...packageRow, formatted: format(packageRow) };
/** Rândul opțional: doar cu preț. */
export const PACKAGE_ROW: PricedRow | null = pkg.formatted ? pkg : null;

/** true = /tarife/ se generează și e legată din nav, footer, /servicii/ și llms.txt. */
export const PRICING_READY = PRICE_ROWS.every((r) => r.formatted !== null);

// Regula 2: textele cu durata și termenul de anulare trebuie să spună ce spune config-ul.
const durationText = pricingPolicies.items.find((i) => i.term === 'Durata')?.text ?? '';
const cancelText = pricingPolicies.items.find((i) => i.term === 'Anulare')?.text ?? '';
for (const [text, needle] of [
  [durationText, `${c.sessionDurationMin} de minute`],
  [cancelText, `${c.cancellationNoticeHours} de ore`],
  [pricingMeta.description, `${c.cancellationNoticeHours} de ore`],
] as const) {
  if (!text.includes(needle)) throw new Error(`src/content/tarife.ts: textul „${text}” nu mai corespunde cu commercial (${needle}).`);
}
