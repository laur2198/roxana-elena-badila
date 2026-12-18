/**
 * Articolele ca listă: `cards` (pagina /blog/) sau `rows` (articole similare, homepage).
 * Portat din redesign v2 (ArticleList.tsx). Datele vin din colecția `blog` (Markdown); data și
 * timpul de citire sunt formatate ca înainte (lib/reading-time.ts).
 */
import { ArrowUpRight } from 'lucide-react';
import { withBase } from '../../lib/url';
import { formatDate } from '../../lib/reading-time';
import { revealDelay } from './reveal';
import { Words } from './Words';

export interface ArticleItem {
  slug: string;
  title: string;
  description: string;
  category: string;
  date: Date;
  /** Minute de citire; fără el, nu se afișează. */
  minutes?: number;
}

const TABS = ['bg-blush', 'bg-sage-light', 'bg-sage'];

function Meta({ a }: { a: ArticleItem }) {
  return (
    <p className="text-base text-forest-muted tabular-nums">
      <time dateTime={a.date.toISOString()}>{formatDate(a.date)}</time>
      {a.minutes !== undefined && ` · ${a.minutes} min citire`}
    </p>
  );
}

export function ArticleList({ articles, heading = 'h2', layout = 'cards', showCategory = true }: { articles: readonly ArticleItem[]; heading?: 'h2' | 'h3'; layout?: 'cards' | 'rows'; showCategory?: boolean }) {
  const H = heading;
  if (layout === 'rows') {
    return (
      <ul className="border-t border-sage/40">
        {articles.map((a, i) => (
          <li key={a.slug} data-reveal className={`border-b border-sage/40 ${revealDelay(i)}`}>
            <a href={withBase(`/blog/${a.slug}`)} className="group grid gap-x-8 gap-y-3 py-8 md:grid-cols-12 md:items-baseline">
              <span aria-hidden="true" className="font-display text-2xl italic text-accent tabular-nums md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
              <div className="md:col-span-7">
                {showCategory && <span className="eyebrow mb-3 flex">{a.category}</span>}
                <H className="text-display-sm transition-colors group-hover:text-accent-hover"><Words text={a.title} /></H>
                <p className="mt-3 max-w-measure text-lg leading-relaxed text-forest-soft">{a.description}</p>
              </div>
              <div className="flex items-center justify-between gap-4 md:col-span-4 md:justify-end">
                <Meta a={a} />
                <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-sage/50 text-accent transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-accent group-hover:bg-fuchsia group-hover:text-cream">
                  <ArrowUpRight className="h-5 w-5" strokeWidth={1.75} />
                </span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
      {articles.map((a, i) => (
        <li key={a.slug} data-reveal className={`h-full ${revealDelay(i)}`}>
          <a
            href={withBase(`/blog/${a.slug}`)}
            className="group relative flex h-full flex-col overflow-hidden rounded-card rounded-tr-[3.5rem] border border-sage/30 bg-cream-light p-8 shadow-paper transition-all duration-300 ease-calm hover:-translate-y-1 hover:shadow-lift"
          >
            <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-2 ${TABS[i % TABS.length]}`} />
            {showCategory && <span className="eyebrow flex">{a.category}</span>}
            <H className="mt-5 text-display-sm transition-colors group-hover:text-accent-hover"><Words text={a.title} /></H>
            <p className="mt-4 flex-1 text-lg leading-relaxed text-forest-soft">{a.description}</p>
            <div className="mt-8 flex items-center justify-between gap-4 border-t border-sage/30 pt-5">
              <Meta a={a} />
              <ArrowUpRight aria-hidden="true" className="h-5 w-5 text-accent transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.75} />
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
