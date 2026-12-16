/**
 * Adresa publică a site-ului pentru build-ul curent: origin + basePath.
 *
 * Implicit vine din `src/site.config.ts` (`urls.origin` + `urls.basePath`, adică
 * GitHub Pages). O suprascrie doar variabila de mediu `SITE_URL`, la build.
 *
 *   SITE_URL setat                         → SITE_URL (URL complet, cu cale dacă e cazul)
 *   Cloudflare Pages, CF_PAGES_BRANCH=main → SITE_URL e OBLIGATORIU; fără el build-ul pică
 *   Cloudflare Pages, alt branch (preview) → CF_PAGES_URL (URL-ul deployment-ului)
 *   altfel (local, GitHub Actions)         → valoarea implicită din site.config.ts
 *
 * De ce pică producția Cloudflare fără SITE_URL: altfel ar folosi tăcut adresa
 * GitHub Pages, deci canonical, og:url, sitemap și JSON-LD de pe domeniul propriu
 * ar trimite toate către github.io.
 *
 * Folosit de astro.config.mjs (→ `site` și `base`), scripts/build-headers.mjs și
 * scripts/check-site-url.mjs. Fișier .mjs fără dependențe.
 */

/**
 * @param {string} raw
 * @param {string} label  numele variabilei, pentru mesajul de eroare
 */
function parse(raw, label) {
  let u;
  try {
    u = new URL(raw);
  } catch {
    throw new Error(`${label}="${raw}" nu e un URL valid. Exemplu: https://psihologroxanabadila.ro`);
  }
  if (u.protocol !== 'https:') {
    throw new Error(`${label}="${raw}" trebuie să înceapă cu https://`);
  }
  if (u.search || u.hash || u.username || u.password) {
    throw new Error(`${label}="${raw}" nu poate conține query, fragment sau credențiale.`);
  }
  const basePath = u.pathname.replace(/\/+$/, ''); // '' pentru domeniu propriu
  return { origin: u.origin, basePath };
}

/**
 * @param {Record<string, string | undefined>} env
 * @param {{ origin: string, basePath: string }} fallback  `siteConfig.urls`
 * @returns {{ origin: string, basePath: string, root: string, source: string }}
 */
export function resolveSiteUrl(env, fallback) {
  const siteUrl = (env.SITE_URL || '').trim();
  const cfBranch = env.CF_PAGES_BRANCH;

  let r;
  let source;
  if (siteUrl) {
    r = parse(siteUrl, 'SITE_URL');
    source = 'SITE_URL';
  } else if (cfBranch === 'main') {
    throw new Error(
      [
        '',
        'SITE_URL lipsește în build-ul de PRODUCȚIE Cloudflare Pages (CF_PAGES_BRANCH=main).',
        'Fără el, canonical, og:url, sitemap și JSON-LD ar indica adresa GitHub Pages.',
        'Setează în Cloudflare → proiectul Pages → Settings → Variables and secrets → Production:',
        '  SITE_URL = https://psihologroxanabadila.ro',
        'Vezi docs/cloudflare-pages.md.',
        '',
      ].join('\n'),
    );
  } else if (cfBranch) {
    if (!env.CF_PAGES_URL) {
      throw new Error(`Preview Cloudflare (CF_PAGES_BRANCH=${cfBranch}) fără SITE_URL și fără CF_PAGES_URL.`);
    }
    r = parse(env.CF_PAGES_URL, 'CF_PAGES_URL');
    source = `CF_PAGES_URL (preview ${cfBranch})`;
  } else {
    r = { origin: fallback.origin.replace(/\/+$/, ''), basePath: fallback.basePath.replace(/\/+$/, '') };
    source = 'src/site.config.ts (implicit)';
  }

  return { ...r, root: `${r.origin}${r.basePath}/`, source };
}
