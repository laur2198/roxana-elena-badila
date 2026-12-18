/**
 * Clase pentru apariția la scroll (scriptul comun din layouts/Site.astro): atributul `data-reveal`
 * + întârzierea în cascadă. Clasele sunt literale, ca Tailwind să le găsească în sursă.
 */
export const REVEAL_DELAYS = ['', '[--reveal-delay:90ms]', '[--reveal-delay:180ms]', '[--reveal-delay:270ms]'] as const;
export const revealDelay = (i: number) => REVEAL_DELAYS[Math.min(i, REVEAL_DELAYS.length - 1)];
