/**
 * PostCSS: Tailwind 3.4 + autoprefixer pentru sistemul de stiluri (src/styles/site/).
 * Singura sursă CSS a site-ului: src/styles/site/site.css (importat de layouts/Site.astro).
 * Până la curățenia din etapa 2 (pasul 8), config-ul era limitat la src/styles/site/, ca să nu
 * atingă CSS-ul paginilor vechi; acela nu mai există.
 */
const path = require('node:path');

module.exports = {
  plugins: [require('tailwindcss')(path.join(__dirname, 'tailwind.config.cjs')), require('autoprefixer')()],
};
