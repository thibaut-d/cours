// pnpm exec tsx scripts/figures-atlas.ts
import sharp from 'sharp';
import { figures } from '../src/atlas/figures';
for (const [id, dessin] of Object.entries(figures)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="1600" height="1200"><rect width="800" height="600" fill="white"/>${dessin}</svg>`;
  await sharp(Buffer.from(svg))
    .webp({ quality: 92 })
    .toFile(`contenu/superieur/data-sciences/atlas-reseaux-neurones/${id}.webp`);
}
