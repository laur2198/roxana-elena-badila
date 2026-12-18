import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

/**
 * Fotografia pentru `Person.image` (JSON-LD), la un URL absolut stabil:
 * `siteConfig.urls.personImage` = /images/roxana-badila.jpg.
 *
 * Generată la build din asset, fără crop: 2:3 păstrat, lățime 800 px, JPEG
 * progresiv, metadatele (EXIF, GPS, ICC) eliminate. Ținta: ≤ 120 KB, verificată de
 * scripts/check-og.mjs. Imaginile din pagini (astro:assets) au URL-uri cu hash, care
 * se schimbă la fiecare modificare: de aceea un endpoint separat.
 *
 * Calea e relativă la rădăcina proiectului: build-ul rulează din ea.
 */
const SOURCE = join(process.cwd(), 'src/assets/photos/IMG_9806.jpg');
export const WIDTH = 800;
const QUALITY = 78;

export const GET: APIRoute = async () => {
  const jpg = await sharp(await readFile(SOURCE))
    .rotate() // aplică orientarea EXIF, dacă există, înainte de eliminarea metadatelor
    .resize({ width: WIDTH, withoutEnlargement: true })
    .jpeg({ quality: QUALITY, progressive: true, mozjpeg: true })
    .toBuffer();
  // Response cere BodyInit; Buffer-ul din sharp nu se potrivește tipului (Uint8Array<ArrayBufferLike>).
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
};
