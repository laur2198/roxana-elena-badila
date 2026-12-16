/**
 * Helper pentru linkuri/assets compatibile cu `base` (GitHub Pages project site).
 *
 * Astro NU rescrie automat căile absolute scrise manual în markup (`/despre`,
 * `/favicon.svg` etc.). Le prefixăm cu `import.meta.env.BASE_URL` prin `withBase()`.
 *
 * Exemple (base = '/roxana-elena-badila'):
 *   withBase('/despre')        -> '/roxana-elena-badila/despre/'
 *   withBase('/favicon.svg')   -> '/roxana-elena-badila/favicon.svg'
 *   withBase('/')              -> '/roxana-elena-badila/'
 *
 * IMPORTANT — trecerea la domeniu propriu este AUTOMATĂ:
 * `BASE` citește `import.meta.env.BASE_URL`, care devine '/' când ștergi `base`
 * din astro.config.mjs. Atunci withBase() devine de la sine un no-op:
 *   withBase('/despre')        -> '/despre/'
 *   withBase('/')              -> '/'
 * Nu e nevoie de nicio modificare manuală în acest fișier la comutare.
 */
const BASE = import.meta.env.BASE_URL; // ex. '/roxana-elena-badila/' sau '/'

/**
 * Bară finală pe paginile HTML (`trailingSlash: 'always'` în astro.config.mjs):
 * Cloudflare Pages servește /despre/ și răspunde 308 la /despre. Fișierele (ultimul
 * segment cu extensie, ex. /favicon.svg, /sitemap-index.xml) rămân neschimbate.
 * Query-ul și fragmentul se păstrează după bară: /contact#intrebari → /contact/#intrebari.
 */
function withTrailingSlash(path: string): string {
  const m = path.match(/^([^?#]*)([?#].*)?$/);
  const pathname = m?.[1] ?? path;
  const rest = m?.[2] ?? '';
  const last = pathname.split('/').pop() ?? '';
  if (pathname.endsWith('/') || last.includes('.')) return pathname + rest;
  return `${pathname}/${rest}`;
}

export function withBase(path = '/'): string {
  const root = BASE.endsWith('/') ? BASE.slice(0, -1) : BASE; // '/roxana-elena-badila' sau ''
  const clean = path.startsWith('/') ? path : `/${path}`;
  const joined = clean === '/' ? `${root}/` : `${root}${clean}`;
  // Plasă de siguranță: când base e gol (domeniu propriu), nu produce niciodată '//'.
  return withTrailingSlash(joined.replace(/\/{2,}/g, '/') || '/');
}

/** Calea de bază brută (cu slash final), utilă pentru construirea URL-urilor absolute. */
export const BASE_URL = BASE;


/**
 * URL absolut pe adresa build-ului curent (canonical, og:*, JSON-LD, robots, llms).
 * `import.meta.env.SITE` = `site` din astro.config.mjs, deci respectă SITE_URL
 * (scripts/site-url.mjs). Nu folosi `siteConfig.urls.origin` direct: aceea e doar
 * valoarea implicită și ar rămâne pe GitHub Pages într-un build pentru alt domeniu.
 *   absoluteUrl('/despre') -> 'https://psihologroxanabadila.ro/despre'
 */
export function absoluteUrl(path = '/'): string {
  return new URL(withBase(path), import.meta.env.SITE).href;
}
