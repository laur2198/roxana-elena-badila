#!/usr/bin/env node
/**
 * Gardă de configurare. Rulează ÎNAINTEA lui `astro build` (vezi package.json) și oprește
 * build-ul, pe orice branch, dacă datele din src/site.config.ts sunt incoerente.
 * Spre deosebire de check-placeholders.mjs, nu scanează dist/: verifică sursa.
 *
 *  1. Telefon (decizia D14, docs/redesign-port-decizii.md): opțional; „șir gol = fără telefon”.
 *     - `[[…]]` nu e permis în `contact.phoneDisplay` / `contact.phoneE164`;
 *     - `phoneDisplay` completat ⇒ `phoneE164` respectă ^\+[1-9]\d{7,14}$ (E.164);
 *     - `phoneE164` completat fără `phoneDisplay` ⇒ eroare (ambele sau niciunul);
 *     - `whatsapp: true` fără număr ⇒ eroare (link-ul wa.me se generează doar din E.164).
 *  2. Mărturii (decizia D10): `REVIEWS` din src/content/reviews.ts are elemente
 *     ⇒ `reviewsApproved` trebuie să fie exact `true`.
 *
 * Fără escape hatch: o eroare aici înseamnă date greșite, nu un placeholder de lucru.
 */
import { siteConfig } from '../src/site.config.ts';
import { REVIEWS } from '../src/content/reviews.ts';

export const E164 = /^\+[1-9]\d{7,14}$/;

const problems = [];
const { phoneDisplay, phoneE164, whatsapp } = siteConfig.contact;

for (const [name, value] of [['phoneDisplay', phoneDisplay], ['phoneE164', phoneE164]]) {
  if (typeof value !== 'string') problems.push(`contact.${name} trebuie să fie șir (gol = fără telefon).`);
  else if (value.includes('[[')) problems.push(`contact.${name} = "${value}": placeholderele [[…]] nu sunt permise aici. Gol = fără telefon.`);
}
const display = (phoneDisplay ?? '').trim();
const e164 = (phoneE164 ?? '').trim();
if (display && !E164.test(e164)) {
  problems.push(
    `contact.phoneDisplay = "${phoneDisplay}", dar contact.phoneE164 = "${phoneE164}" nu e în format E.164 ` +
      '(^\\+[1-9]\\d{7,14}$, ex. +40722123456). Link-urile tel: și wa.me se generează din el.',
  );
}
if (!display && e164) problems.push(`contact.phoneE164 = "${phoneE164}" fără contact.phoneDisplay: completează ambele sau niciunul.`);
if (whatsapp !== true && whatsapp !== false) problems.push('contact.whatsapp trebuie să fie true sau false.');
if (whatsapp === true && !display) problems.push('contact.whatsapp = true, dar nu există număr de telefon.');

if (!Array.isArray(REVIEWS)) problems.push('REVIEWS (src/content/reviews.ts) trebuie să fie o listă.');
else if (REVIEWS.length > 0 && siteConfig.reviewsApproved !== true) {
  problems.push(
    `REVIEWS are ${REVIEWS.length} mărturi(i), dar reviewsApproved nu e true în src/site.config.ts. ` +
      'Publicarea cere consimțământ scris, anonimizare și verificarea Codului deontologic (decizia D10).',
  );
}

if (problems.length) {
  console.error(`\n✗ check-config: ${problems.length} problemă(e) în src/site.config.ts / src/content/reviews.ts:\n`);
  for (const p of problems) console.error(`  ${p}`);
  console.error('\nBuild oprit înainte de astro build.\n');
  process.exit(1);
}
console.log(
  `✓ check-config: telefon ${display ? `${display} (${e164})${whatsapp ? ' + WhatsApp' : ''}` : 'absent (opțional)'} · ` +
    `mărturii: ${REVIEWS.length}${REVIEWS.length ? ' (aprobate)' : ''}`,
);
