// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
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
  image: {
    service: { entrypoint: 'astro/assets/services/sharp' },
  },
});
