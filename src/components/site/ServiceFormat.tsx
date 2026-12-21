/**
 * Cum se oferă un serviciu: „Online — de oriunde…”, „Fizic — în Brașov, la cerere”. Portat din redesign v3
 * (ServiceFormat.tsx). Niciodată o adresă: în Brașov, „la cerere”, într-un spațiu închiriat (regula 1).
 */
import { MapPin, MonitorSmartphone, UsersRound } from 'lucide-react';

export interface Format {
  kind: 'online' | 'fizic' | 'grup';
  label: string;
  value: string;
}

const ICONS = { online: MonitorSmartphone, fizic: MapPin, grup: UsersRound };

export function ServiceFormat({ format, label = 'Format', compact = false, className = '' }: { format: readonly Format[]; label?: string; compact?: boolean; className?: string }) {
  return (
    <ul aria-label={label} className={`flex flex-col ${compact ? 'gap-1.5' : 'gap-3'} ${className}`}>
      {format.map((f) => {
        const Icon = ICONS[f.kind];
        return (
          <li key={f.label} className={`flex items-start gap-3 leading-snug text-forest-soft ${compact ? 'text-base' : 'text-lg'}`}>
            <Icon aria-hidden="true" className={`shrink-0 text-accent ${compact ? 'mt-0.5 h-4 w-4' : 'mt-1 h-5 w-5'}`} strokeWidth={1.75} />
            <span>
              <span className="font-semibold text-forest">{f.label}</span> — {f.value}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
