/**
 * Eticheta punctată „De completat”: o valoare pe care Roxana încă trebuie s-o dea (prețuri, date de identificare).
 * Portat din redesign v3 (components/ui/PendingTag.tsx). Textul „De completat” oprește build-ul de producție
 * (scripts/check-placeholders.mjs), deci eticheta nu poate ajunge pe site-ul live.
 */
import { PenLine } from 'lucide-react';

export function PendingTag({ label, size = 'md', className = '' }: { label: string; size?: 'md' | 'lg'; className?: string }) {
  return (
    <span
      data-pending="true"
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-dashed border-sage-deep italic text-forest-muted ${
        size === 'lg' ? 'px-4 py-2 text-lg' : 'px-3 py-1 text-base'
      } ${className}`}
    >
      <PenLine aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
      {label}
    </span>
  );
}
