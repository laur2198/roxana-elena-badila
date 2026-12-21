/**
 * Întrebări și răspunsuri ca `<details>` nativ (tastatură, fără JS). Portat din redesign v2 (Faq.tsx).
 * Textele vin din content/faq.ts, content/servicii.ts sau frontmatter-ul articolelor.
 */
import { Plus } from 'lucide-react';
import { Draft } from './Draft';
import { Words } from './Words';

export interface FaqItem {
  q: string;
  a: string;
  /** ID-ul markerului de aprobare (src/content/faq.ts); încadrează întrebarea și răspunsul. */
  draft?: string;
}

export function Faq({ items, className = '', openFirst = false }: { items: readonly FaqItem[]; className?: string; openFirst?: boolean }) {
  return (
    <div className={`border-t border-sage/40 ${className}`}>
      {items.map((item, i) => (
        <Draft key={item.q} id={item.draft}>
        <details className="faq-item" open={openFirst && i === 0}>
          <summary>
            <span><Words text={item.q} /></span>
            <span className="faq-icon" aria-hidden="true">
              <Plus className="h-4 w-4" strokeWidth={1.75} />
            </span>
          </summary>
          <p className="body-copy pb-7 pr-12">{item.a}</p>
        </details>
        </Draft>
      ))}
    </div>
  );
}
