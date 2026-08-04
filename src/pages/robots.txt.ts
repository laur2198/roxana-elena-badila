import type { APIRoute } from 'astro';
import { siteConfig, isLive } from '../site.config';
import { withBase } from '../lib/url';

/**
 * robots.txt generat, controlat de `isLive` din src/site.config.ts.
 *
 * DE CE `Allow: /` CÂT TIMP `isLive === false`:
 * Obiectivul actual este DEZINDEXAREA, nu blocarea crawling-ului. Cele două nu sunt
 * același lucru și se exclud reciproc: `Disallow: /` oprește crawlerul înainte să
 * descarce pagina, deci `<meta name="robots" content="noindex, nofollow">` nu mai
 * este citit niciodată, iar URL-urile deja indexate rămân în index (afișate fără
 * descriere). Permitem deci crawling-ul tocmai ca meta-ul noindex să fie procesat.
 * `Disallow: /` se adaugă abia DUPĂ ce Search Console confirmă dezindexarea.
 *
 * LIMITARE CUNOSCUTĂ (GitHub Pages project site):
 * Crawlerele citesc robots.txt exclusiv din rădăcina originului, adică
 * https://laur2198.github.io/robots.txt — care aparține repo-ului `laur2198.github.io`,
 * nu acestuia. Fișierul generat aici ajunge la /roxana-elena-badila/robots.txt și NU
 * este citit de nimeni. Ruta există pentru că devine funcțională automat la mutarea pe
 * domeniu propriu; până atunci, <meta name="robots"> face toată munca.
 */
export const GET: APIRoute = () => {
  const sitemapUrl = new URL(withBase('/sitemap-index.xml'), siteConfig.urls.origin).href;

  const body = isLive
    ? [
        'User-agent: *',
        'Allow: /',
        '',
        `Sitemap: ${sitemapUrl}`,
        '',
      ].join('\n')
    : [
        '# Site nepublicat (isLive === false în src/site.config.ts).',
        '# Crawling PERMIS intenționat: fiecare pagină emite',
        '# <meta name="robots" content="noindex, nofollow">, iar crawlerul trebuie',
        '# să poată descărca pagina ca să citească acel meta. Un `Disallow: /` aici',
        '# ar bloca recrawl-ul și ar îngheța în index paginile deja indexate.',
        '',
        'User-agent: *',
        'Allow: /',
        '',
        `Sitemap: ${sitemapUrl}`,
        '',
      ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
