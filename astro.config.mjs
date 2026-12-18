// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import { siteConfig } from './src/site.config.ts';

import { resolveSiteUrl } from './scripts/site-url.mjs';

// ============================================================
//  Adresa site-ului NU se definește aici.
//  Implicit: `urls.origin` + `urls.basePath` din src/site.config.ts (GitHub Pages).
//  Suprascrisă doar de variabila de mediu SITE_URL, la build (Cloudflare Pages:
//  SITE_URL=https://psihologroxanabadila.ro). Regulile complete: scripts/site-url.mjs.
//  Producția Cloudflare fără SITE_URL oprește build-ul aici, cu mesaj explicit.
// ============================================================
const SITE = resolveSiteUrl(process.env, siteConfig.urls);

// https://astro.build/config
export default defineConfig({
  site: SITE.origin,
  // basePath gol (domeniu propriu) ⇒ '/', iar withBase() devine no-op automat.
  base: SITE.basePath || '/',
  output: 'static',
  // Cloudflare Pages servește /despre/ și face 308 de la /despre: toate URL-urile
  // interne și canonice au bară finală (withBase() o adaugă; check-site-url o verifică).
  trailingSlash: 'always',
  integrations: [
    // Componentele portate din redesign (.tsx) se randează cu Preact; `compat` mapează
    // importurile `react` (ex. lucide-react) pe preact/compat. Decizia D1, docs/redesign-port-decizii.md.
    preact({ compat: true }),
    mdx(),
    sitemap({
      // /dev/* sunt pagini de dezvoltare (ex. /dev/tokens) — au și noindex explicit.
      filter: (page) => !page.includes('/404') && !page.includes('/dev/'),
    }),
  ],
  build: {
    format: 'directory', // /despre/index.html → servit la /despre/
    inlineStylesheets: 'auto',
  },
  vite: {
    // lucide-react importă `react`; în SSR, pachetele din node_modules sunt externe și ocolesc
    // alias-ul spre preact/compat. Fără asta, randarea statică pică („[object Object] is not a valid
    // HTML tag name”). Verificat în spike, docs/redesign-port-decizii.md (D1).
    ssr: { noExternal: ['lucide-react'] },
    build: {
      // Sistemul nou: Caveat („Roxana”) și Fraunces italic latin-ext sunt rare, deci rămân fișiere separate,
      // descărcate doar unde apar. Inline (base64) ar umfla CSS-ul care blochează randarea pe fiecare pagină
      // (docs/redesign-port-etapa-2.md, pasul 5). `undefined` = regula implicită a Vite (sub 4 KB → inline),
      // deci CSS-ul paginilor vechi nu se schimbă.
      //
      // Scriptul cartonașelor (doar pe homepage) iese în fișier separat: inline, împingea HTML-ul homepage-ului
      // mai departe peste fereastra TCP inițială (~14 KB gz). Scripturile header-ului și ale reveal-ului rămân
      // inline: ca fișiere separate, întârziau prima randare pe toate celelalte pagini (Lighthouse mobil: FCP
      // +150–300 ms; docs/redesign-port-etapa-2.md, pasul 7).
      assetsInlineLimit: (file) => {
        if (/assets\/fonts\/site\/(caveat-|fraunces-[^/]*-italic-)/.test(file)) return false;
        if (/CardDeck\.astro.*\.js$/.test(file)) return false;
        return undefined;
      },
    },
  },
  image: {
    service: { entrypoint: 'astro/assets/services/sharp' },
  },
});
