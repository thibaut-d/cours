// pnpm exec tsx scripts/figures-atlas.ts
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { identifier, reglages } from '../src/atlas/direct/calculs';
import { profil } from '../src/atlas/profil';
import { leconSchema } from '../src/lecon/schema';
import sharp from 'sharp';
import { figures } from '../src/atlas/figures';
const dossier = 'contenu/superieur/data-sciences/atlas-reseaux-neurones';
const lecon = leconSchema.parse(parse(readFileSync(dossier + '/lecon.yaml', 'utf8')));
const dessins: Record<string, string> = process.argv.includes('--profils') ? {} : { ...figures };
for (const c of lecon.chapitres.flatMap((ch) => ch.cartes)) {
  if (c.profil) {
    const d = reglages[identifier(c.identifiant!)];
    const valeurs = c.profil.impression;
    dessins[c.identifiant!] = profil(
      valeurs,
      valeurs.map((x) => d.calcul(x, d.k.depart)),
    );
  }
}
const selection = process.argv.find((arg) => arg.startsWith('--ids='))?.slice(6).split(',');
for (const [id, dessin] of Object.entries(dessins)) {
  if (selection && !selection.includes(id)) continue;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="1600" height="1200"><rect width="800" height="600" fill="white"/>${dessin}</svg>`;
  await sharp(Buffer.from(svg))
    .webp({ quality: 92 })
    .toFile(`contenu/superieur/data-sciences/atlas-reseaux-neurones/${id}.webp`);
}
