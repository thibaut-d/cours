// Le cache ne contient que les cours et leurs ressources. Les anciennes pages du blog
// et leurs illustrations ne doivent pas réapparaître après suppression ou renommage.
import { join } from 'node:path';
import { cpSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';

const cours = 'dist/cours';
const medias = new Set();
for (const fichier of readdirSync(cours, { recursive: true })) {
  if (!/\.(html|json)$/.test(fichier)) continue;
  const texte = readFileSync(join(cours, fichier), 'utf8');
  for (const [, nom] of texte.matchAll(/\/_astro\/([^\s"',<>?\\)]+)/g)) medias.add(decodeURIComponent(nom));
}
if (!medias.size) throw new Error('Aucune ressource de cours à sauvegarder');
mkdirSync('cache-cours/_astro', { recursive: true });
cpSync(cours, 'cache-cours/cours', { recursive: true });
for (const nom of readdirSync('dist/_astro')) {
  // Les scripts chargent aussi des modules à la demande et les styles référencent les polices.
  if (/\.(webp|png|jpe?g|svg|avif|gif)$/i.test(nom) && !medias.has(nom)) continue;
  cpSync(join('dist/_astro', nom), join('cache-cours/_astro', nom), { recursive: true });
}
