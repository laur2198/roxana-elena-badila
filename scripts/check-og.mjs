/**
 * Verifică după build imaginile sociale (oprește build-ul la orice abatere):
 *
 * Imaginea OG (`siteConfig.urls.ogImage`, generată de `npm run og`):
 *   - există în dist/, PNG 1200×630, ≤ 200 KB;
 *   - e exact fișierul descris de og-default.json (hash sha256);
 *   - textul din og-default.json = `identity.cardName` + `identity.credentialShort`
 *     din config. Altfel: titulatura s-a schimbat, imaginea nu → `npm run og`.
 *
 * Fotografia pentru `Person.image` (`siteConfig.urls.personImage`, generată la build):
 *   - există în dist/, JPEG, lățime 800 px, raport 2:3 (fără crop), ≤ 120 KB;
 *   - fără metadate EXIF (GPS, aparat) și fără XMP.
 */
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { siteConfig } from '../src/site.config.ts';

const DIST = 'dist';
const OG_MAX = 200 * 1024;
const PHOTO_MAX = 120 * 1024;
const PHOTO_W = 800;
const META = 'public/images/og-default.json';

const problems = [];
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;

// ── OG ──────────────────────────────────────────────────────────────────────
const ogPath = join(DIST, siteConfig.urls.ogImage);
let ogInfo = '';
if (!existsSync(ogPath)) {
  problems.push(`${ogPath} lipsește (urls.ogImage = ${siteConfig.urls.ogImage}).`);
} else {
  const png = readFileSync(ogPath);
  const m = await sharp(png).metadata();
  if (m.format !== 'png') problems.push(`OG: format ${m.format}, nu png.`);
  if (m.width !== 1200 || m.height !== 630) problems.push(`OG: ${m.width}×${m.height}, nu 1200×630.`);
  if (png.length > OG_MAX) problems.push(`OG: ${kb(png.length)} > ${kb(OG_MAX)}.`);
  if (!existsSync(META)) {
    problems.push(`${META} lipsește: rulează \`npm run og\`.`);
  } else {
    const meta = JSON.parse(readFileSync(META, 'utf8'));
    const sha = createHash('sha256').update(png).digest('hex');
    if (meta.sha256 !== sha) problems.push('OG: PNG-ul nu corespunde cu og-default.json (editat manual?): rulează `npm run og`.');
    const { cardName, credentialShort } = siteConfig.identity;
    if (meta.cardName !== cardName || meta.credentialShort !== credentialShort) {
      problems.push(
        `OG: textul imaginii e vechi.\n    imagine: „${meta.cardName}” / „${meta.credentialShort}”\n    config : „${cardName}” / „${credentialShort}”\n    Rulează \`npm run og\` și versionează PNG-ul.`,
      );
    }
  }
  ogInfo = `OG ${m.width}×${m.height} ${kb(png.length)}`;
}

// ── Person.image ────────────────────────────────────────────────────────────
const photoPath = join(DIST, siteConfig.urls.personImage);
let photoInfo = '';
if (!existsSync(photoPath)) {
  problems.push(`${photoPath} lipsește (urls.personImage = ${siteConfig.urls.personImage}; endpoint src/pages/images/).`);
} else {
  const jpg = readFileSync(photoPath);
  const m = await sharp(jpg).metadata();
  if (m.format !== 'jpeg') problems.push(`Foto: format ${m.format}, nu jpeg.`);
  if (m.width !== PHOTO_W) problems.push(`Foto: lățime ${m.width}, nu ${PHOTO_W}.`);
  if (Math.abs(m.height - (m.width * 3) / 2) > 1) problems.push(`Foto: ${m.width}×${m.height}, nu 2:3 (crop?).`);
  if (jpg.length > PHOTO_MAX) problems.push(`Foto: ${kb(jpg.length)} > ${kb(PHOTO_MAX)}.`);
  if (m.exif || m.xmp) problems.push('Foto: conține metadate EXIF/XMP (pot include GPS): trebuie eliminate.');
  photoInfo = `foto ${m.width}×${m.height} ${kb(jpg.length)}, fără EXIF`;
}

if (problems.length) {
  console.error(`\n✗ check-og: ${problems.length} problemă(e):\n`);
  for (const p of problems) console.error(`  ${p}`);
  console.error('');
  process.exit(1);
}
console.log(`✓ check-og: ${ogInfo} (text = config) · ${photoInfo}`);
