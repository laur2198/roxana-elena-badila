// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import { siteConfig } from './src/site.config.ts';

// ============================================================
//  Adresa site-ului NU se definește aici.
//  Singura sursă: `urls.origin` + `urls.basePath` din src/site.config.ts.
//
//  Trecerea la domeniu propriu = două linii schimbate în acel fișier
//  (`origin: 'https://domeniu.ro'`, `basePath: ''`) + public/CNAME.
//  Nimic de modificat în acest fișier. Vezi README → „Trecere la domeniu propriu".
// ============================================================

// https://astro.build/config
export default defineConfig({
  site: siteConfig.urls.origin,
  // basePath gol (domeniu propriu) ⇒ '/', iar withBase() devine no-op automat.
  base: siteConfig.urls.basePath || '/',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/404'),
    }),
  ],
  build: {
    inlineStylesheets: 'auto',
  },
  image: {
    service: { entrypoint: 'astro/assets/services/sharp' },
  },
});
