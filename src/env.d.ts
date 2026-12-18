/// <reference path="../.astro/types.d.ts" />

/**
 * Fotografiile din src/assets/photos/ au extensia `.JPG` (majuscule). Tipurile Astro declară doar
 * extensiile cu litere mici (`*.jpg`), deci `astro check` raporta „Cannot find module …JPG”, deși
 * build-ul (Vite) le importă corect. Aceeași formă ca declarațiile din `astro/client`.
 * (Decizia D29: erorile `astro check` din codul vechi.)
 */
declare module '*.JPG' {
  const metadata: import('astro').ImageMetadata;
  export default metadata;
}
