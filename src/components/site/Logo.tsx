/**
 * Logo-ul: monograma (R italic Fraunces ca path, în arc roz pal, contur salvie, punct fucsia)
 * + nume + rol. Portat din redesign v2 (src/components/Logo.tsx), decizia D8.
 * Același contur ca public/favicon.svg. Decorativ: numele de lângă (sau eticheta link-ului)
 * poartă sensul; SVG-ul are aria-hidden.
 */
import { siteConfig } from '../../site.config';

const R_GLYPH =
  'M25.67 34.21 26.76 33.05Q28.04 33.77 29.52 34.16Q31 34.54 32.69 34.54Q35.83 34.54 38.17 33.26Q40.5 31.98 42.01 29.57Q43.52 27.16 44.13 23.83Q44.8 20.3 44.07 17.99Q43.34 15.68 41.55 14.55Q39.77 13.41 37.19 13.41Q35.35 13.41 34.46 14.01Q33.57 14.62 33.16 15.89Q32.85 17.03 32.32 19.02Q31.78 21.01 31.08 23.57Q30.38 26.14 29.61 28.99Q28.83 31.84 28.07 34.68Q27.31 37.52 26.64 40.09Q25.97 42.65 25.46 44.66Q24.95 46.66 24.7 47.78Q24.54 48.51 24.76 48.91Q24.97 49.31 25.49 49.43L27.66 49.77Q28.02 49.87 28.22 50.06Q28.42 50.25 28.42 50.53Q28.42 50.9 28.15 51.11Q27.87 51.33 27.35 51.33H14.01Q13.51 51.33 13.3 51.13Q13.1 50.94 13.1 50.62Q13.1 50.28 13.35 50.06Q13.59 49.84 13.99 49.77L16.04 49.47Q16.71 49.36 17.11 48.95Q17.52 48.54 17.77 47.77Q18.08 46.71 18.63 44.71Q19.19 42.71 19.9 40.11Q20.61 37.51 21.4 34.61Q22.19 31.7 22.97 28.8Q23.75 25.9 24.43 23.3Q25.12 20.69 25.63 18.68Q26.15 16.67 26.38 15.57Q26.55 14.78 26.39 14.4Q26.22 14.01 25.56 13.88L23.44 13.5Q23.04 13.4 22.87 13.22Q22.7 13.04 22.7 12.77Q22.7 12.41 22.99 12.21Q23.28 12 23.78 12H38.19Q42.56 12 45.6 13.52Q48.64 15.03 50.01 17.84Q51.39 20.64 50.64 24.49Q50.04 27.87 47.76 30.45Q45.48 33.03 41.81 34.51Q38.13 35.99 33.38 36.01Q30.75 36.05 28.9 35.51Q27.05 34.98 25.67 34.21ZM33.2 35.67 39.47 34.67 42.59 44.44Q43.05 45.9 43.47 46.69Q43.89 47.48 44.36 47.8Q44.83 48.11 45.36 48.11Q45.95 48.11 46.44 47.8Q46.94 47.48 47.39 46.82Q47.56 46.63 47.78 46.55Q48 46.47 48.17 46.55Q48.44 46.65 48.49 46.92Q48.55 47.18 48.38 47.54Q47.52 49.54 45.6 50.77Q43.68 52 41.31 52Q40.08 52 39.12 51.5Q38.16 50.99 37.46 49.82Q36.75 48.64 36.16 46.62Z';

type Tone = 'light' | 'dark';

const tones = {
  light: { outline: 'text-sage', door: 'text-blush', letter: 'text-forest', dot: 'text-fuchsia', name: 'text-forest', role: 'text-forest-muted' },
  dark: { outline: 'text-sage', door: 'text-cream/10', letter: 'text-cream', dot: 'text-blush', name: 'text-cream', role: 'text-blush' },
} as const;

export function LogoMark({ tone = 'light', className = '' }: { tone?: Tone; className?: string }) {
  const t = tones[tone];
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 48 60" className={`shrink-0 ${className}`}>
      <path className={t.outline} d="M3 59V26a21 21 0 0 1 42 0v33M0.75 59.25h46.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path className={t.door} d="M7 59V27a17 17 0 0 1 34 0v32Z" fill="currentColor" />
      <path className={t.letter} d={R_GLYPH} transform="translate(3.9 22.6) scale(0.63)" fill="currentColor" />
      <circle className={t.dot} cx="24" cy="5" r="2.1" fill="currentColor" />
    </svg>
  );
}

interface LogoProps {
  /** full = monogramă + nume + rol; mark = doar monograma. */
  variant?: 'full' | 'mark';
  /** light = pe crem (header); dark = varianta crem, pe verde pădure (footer). */
  tone?: Tone;
  /** md = header; lg = footer. */
  size?: 'md' | 'lg';
  /** Ascunde rolul sub 420px (header-ul pe telefoane mici). */
  compactRole?: boolean;
  className?: string;
}

export function Logo({ variant = 'full', tone = 'light', size = 'md', compactRole = false, className = '' }: LogoProps) {
  const t = tones[tone];
  const lg = size === 'lg';
  if (variant === 'mark') return <LogoMark tone={tone} className={`${lg ? 'h-16 w-auto' : 'h-11 w-auto'} ${className}`} />;
  return (
    <span className={`flex items-center ${lg ? 'gap-4' : 'gap-2.5 sm:gap-3'} ${className}`}>
      <LogoMark tone={tone} className={lg ? 'h-16 w-auto md:h-[4.5rem]' : 'h-10 w-auto sm:h-11 xl:h-12'} />
      <span className="flex flex-col">
        <span className={`font-display leading-tight ${t.name} ${lg ? 'text-3xl md:text-4xl' : 'text-lg sm:text-xl xl:text-[1.375rem]'}`}>
          {siteConfig.identity.name}
        </span>
        <span
          className={`whitespace-nowrap text-sm font-medium uppercase leading-tight tracking-[0.1em] ${t.role} ${lg ? 'mt-2' : 'mt-1'} ${
            compactRole ? 'hidden min-[420px]:block' : 'block'
          }`}
        >
          {siteConfig.identity.subtitle}
        </span>
      </span>
    </span>
  );
}
