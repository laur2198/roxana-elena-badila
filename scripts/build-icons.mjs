/**
 * Generează din public/favicon.svg (același design, aceleași contururi):
 *   public/apple-touch-icon.png  180×180  (iOS; fără colțuri rotunjite: iOS le aplică singur)
 *   public/favicon.ico            32×32   (browsere vechi, /favicon.ico cerut implicit)
 *
 *   npm run icons
 *
 * SVG-ul (monograma din redesign v2, decizia D8) are litera ca path, deci randarea nu depinde
 * de fonturile instalate. Rezultatele se versionează.
 *
 * ICO: container cu o singură imagine PNG 32×32 (format valid din Windows Vista; toate
 * browserele actuale îl citesc). Fără dependențe noi: sharp e deja în proiect.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const SVG = 'public/favicon.svg';
const svg = readFileSync(SVG, 'utf8');

// apple-touch-icon: fundal plin până la margine (iOS rotunjește singur colțurile).
const fullBleed = svg.replace(/<rect([^>]*?) rx="[^"]*"/, '<rect$1');
const apple = await sharp(Buffer.from(fullBleed), { density: 72 * (180 / 64) })
  .resize(180, 180)
  .png({ compressionLevel: 9 })
  .toBuffer();
writeFileSync('public/apple-touch-icon.png', apple);

const png32 = await sharp(Buffer.from(svg), { density: 72 * (32 / 64) * 4 })
  .resize(32, 32)
  .png({ compressionLevel: 9 })
  .toBuffer();

// ICONDIR (6 B) + ICONDIRENTRY (16 B) + PNG
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // rezervat
header.writeUInt16LE(1, 2); // tip: icon
header.writeUInt16LE(1, 4); // o imagine
const entry = Buffer.alloc(16);
entry.writeUInt8(32, 0); // lățime
entry.writeUInt8(32, 1); // înălțime
entry.writeUInt8(0, 2); // fără paletă
entry.writeUInt8(0, 3); // rezervat
entry.writeUInt16LE(1, 4); // planuri de culoare
entry.writeUInt16LE(32, 6); // biți/pixel
entry.writeUInt32LE(png32.length, 8);
entry.writeUInt32LE(6 + 16, 12); // offset
writeFileSync('public/favicon.ico', Buffer.concat([header, entry, png32]));

const a = await sharp('public/apple-touch-icon.png').metadata();
console.log(`✓ build-icons: apple-touch-icon.png ${a.width}×${a.height} (${apple.length} B) · favicon.ico 32×32 (${22 + png32.length} B)`);
