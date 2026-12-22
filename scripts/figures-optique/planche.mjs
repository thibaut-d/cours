// Planche de contrôle : réunit les images .webp d'une leçon, pour les regarder d'un coup avant de les accepter.
//   node scripts/figures-optique/planche.mjs <dossier de la leçon> <sortie.png> [premier] [dernier]
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const [dossier, sortie, de = 1, a = 99] = process.argv.slice(2);
const images = fs.readdirSync(dossier).filter((f) => /^\d\d.*\.webp$/.test(f)).sort().slice(de - 1, a);
const L = 480, H = 360, col = 3, m = 8;
await sharp({ create: { width: col * (L + m), height: Math.ceil(images.length / col) * (H + m), channels: 3, background: '#444' } })
  .composite(await Promise.all(images.map(async (f, i) => ({ input: await sharp(path.join(dossier, f)).resize(L, H).toBuffer(), left: (i % col) * (L + m), top: Math.floor(i / col) * (H + m) }))))
  .png().toFile(sortie);
console.log(images.join('\n'));
