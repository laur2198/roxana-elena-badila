/**
 * Tailwind 3.4 — sistemul de design al redesign-ului (paleta „Roxana”), portat din
 * redesign-rox/tailwind.config.js (v2). Se aplică DOAR prin src/styles/site/site.css
 * (vezi postcss.config.cjs) și doar paginilor care folosesc src/layouts/Site.astro.
 *
 * Fonturile NU sunt aici: vin din variabilele din src/styles/site/tokens.css (decizia D12/D15),
 * singurul loc în care se schimbă la decizia de font.
 */
/** @type {import('tailwindcss').Config} */
module.exports = {
  // Doar fișierele sistemului nou: CSS-ul rămâne mic, iar clasele vechi nu generează utilitare.
  content: [
    './src/layouts/Site.astro',
    './src/components/site/**/*.{astro,tsx,ts}',
    './src/pages/**/*.astro',
  ],
  theme: {
    // Paleta înlocuiește paleta implicită Tailwind (theme.colors, nu extend): doar aceste culori există.
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      inherit: 'inherit',
      cream: { DEFAULT: '#FAF7F2', light: '#FFFDF9' },
      blush: { 50: '#FBEEF3', DEFAULT: '#F6DCE7' },
      // salvie DEFAULT: doar decor (linii, cercuri, arce), niciodată text; deep: borduri de formular.
      sage: { light: '#E3EAE1', DEFAULT: '#8FA58C', deep: '#7A9177' },
      forest: { DEFAULT: '#2F4A3A', soft: '#425B4C', muted: '#4F6858' },
      fuchsia: { DEFAULT: '#C81E78', hover: '#A3175F', deep: '#B51A6B' },
      // Accentul de text se rezolvă pe suprafață (src/styles/site/tokens.css).
      accent: { DEFAULT: 'rgb(var(--accent) / <alpha-value>)', hover: 'rgb(var(--accent-hover) / <alpha-value>)' },
      danger: { DEFAULT: '#9E3A2E', soft: '#F8EAE6' },
    },
    extend: {
      fontFamily: {
        display: ['var(--font-display)'],
        sans: ['var(--font-body)'],
        hand: ['var(--font-hand)'],
      },
      fontSize: {
        'display-xl': ['clamp(2.5rem, 1.45rem + 4.6vw, 5.75rem)', { lineHeight: '1.02', letterSpacing: '-0.025em' }],
        'display-lg': ['clamp(2.25rem, 1.5rem + 3.2vw, 4.25rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        'display-md': ['clamp(1.875rem, 1.4rem + 2vw, 3rem)', { lineHeight: '1.1', letterSpacing: '-0.015em' }],
        'display-sm': ['clamp(1.5rem, 1.25rem + 1vw, 2rem)', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        // H1-ul articolelor (D24): titluri de până la 78 de caractere; 32 → 44 px.
        'display-article': ['clamp(2rem, 1.6rem + 1.5vw, 2.75rem)', { lineHeight: '1.12', letterSpacing: '-0.015em' }],
        eyebrow: ['0.875rem', { lineHeight: '1.4', letterSpacing: '0.1em' }],
      },
      maxWidth: { measure: '68ch', shell: '1440px' },
      borderRadius: { arch: '999px 999px 1.5rem 1.5rem', card: '1.25rem' },
      boxShadow: {
        paper: '0 1px 2px rgba(47,74,58,0.06), 0 12px 32px -12px rgba(47,74,58,0.18)',
        lift: '0 2px 4px rgba(47,74,58,0.06), 0 24px 48px -20px rgba(47,74,58,0.28)',
      },
      transitionTimingFunction: { calm: 'cubic-bezier(0.22, 0.61, 0.36, 1)' },
    },
  },
  plugins: [],
};
