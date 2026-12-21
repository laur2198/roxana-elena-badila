/**
 * Iconițele folosite de insula chestionarului (și de ButtonLink / ServiceFormat, care intră în ea), ca SVG-uri locale.
 * D45: fără lucide-react în insulă, deci fără `preact/compat` (forwardRef) în bundle-ul ei. Datele (path-urile) sunt
 * copiate din lucide-react 1.94.0 (dist/esm/icons/*.mjs, licență ISC); markup-ul e același ca al lucide-react:
 * aceleași atribute, în aceeași ordine, clasa `lucide lucide-<nume> [lucide-<alias>] …` (clasele unite ca în lucide).
 * Restul site-ului (componente statice, 0 JS) folosește în continuare lucide-react.
 */
import { h } from 'preact';

type IconNode = [string, Record<string, string>][];

export interface IconProps {
  className?: string;
  strokeWidth?: number | string;
  /** Iconițele sunt mereu decorative: `aria-hidden="true"` e pus oricum (ca la lucide-react fără etichetă). */
  'aria-hidden'?: boolean | 'true' | 'false';
}

/** Ca `mergeClasses` din lucide-react: fără goluri, fără repetări, separate de un spațiu. */
const merge = (...classes: string[]) => [...new Set(classes.join(' ').split(/\s+/).filter(Boolean))].join(' ');

function icon(name: string, node: IconNode, aliases: string[] = []) {
  const base = ['lucide', `lucide-${name}`, ...aliases.map((a) => `lucide-${a}`)].join(' ');
  return function Icon({ className = '', strokeWidth = 2 }: IconProps) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width={strokeWidth}
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        class={merge(base, className)}
      >
        {node.map(([tag, attrs]) => h(tag, attrs))}
      </svg>
    );
  };
}

export const ArrowLeft = icon('arrow-left', [["path", {"d": "m12 19-7-7 7-7"}], ["path", {"d": "M19 12H5"}]]);
export const ArrowRight = icon('arrow-right', [["path", {"d": "M5 12h14"}], ["path", {"d": "m12 5 7 7-7 7"}]]);
export const Check = icon('check', [["path", {"d": "M20 6 9 17l-5-5"}]]);
export const Plus = icon('plus', [["path", {"d": "M5 12h14"}], ["path", {"d": "M12 5v14"}]]);
export const HeartHandshake = icon('heart-handshake', [["path", {"d": "M19.414 14.414C21 12.828 22 11.5 22 9.5a5.5 5.5 0 0 0-9.591-3.676.6.6 0 0 1-.818.001A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.535 5.362a2 2 0 0 0 2.879.052 2.12 2.12 0 0 0-.004-3 2.124 2.124 0 1 0 3-3 2.124 2.124 0 0 0 3.004 0 2 2 0 0 0 0-2.828l-1.881-1.882a2.41 2.41 0 0 0-3.409 0l-1.71 1.71a2 2 0 0 1-2.828 0 2 2 0 0 1 0-2.828l2.823-2.762"}]]);
export const Phone = icon('phone', [["path", {"d": "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"}]]);
export const Info = icon('info', [["circle", {"cx": "12", "cy": "12", "r": "10"}], ["path", {"d": "M12 16v-4"}], ["path", {"d": "M12 8h.01"}]]);
export const RotateCcw = icon('rotate-ccw', [["path", {"d": "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}], ["path", {"d": "M3 3v5h5"}]]);
export const MapPin = icon('map-pin', [["path", {"d": "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}], ["circle", {"cx": "12", "cy": "10", "r": "3"}]]);
export const MonitorSmartphone = icon('monitor-smartphone', [["path", {"d": "M10 14v4"}], ["path", {"d": "M18 5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h7"}], ["path", {"d": "M7 18h4"}], ["rect", {"x": "15", "y": "9", "width": "7", "height": "12", "rx": "2"}]]);
export const UsersRound = icon('users-round', [["path", {"d": "M18 21a8 8 0 0 0-16 0"}], ["circle", {"cx": "10", "cy": "8", "r": "5"}], ["path", {"d": "M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"}]], ['users-2']);
