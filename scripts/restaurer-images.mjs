// Une variante locale d’Astro porte deux empreintes, celle de la source
// puis celle des options de transformation. Les originaux restent exclus.
import { constants, copyFileSync, linkSync, lstatSync, mkdirSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function estVariante(nom) {
  return /^[^/\\]+\.[\w-]{8}_[\w-]+\.(webp|png|jpe?g|svg|avif|gif)$/i.test(nom);
}

export function restaurerImages(source, cache) {
  if (!lstatSync(source, { throwIfNoEntry: false })?.isDirectory()) return 0;
  mkdirSync(cache, { recursive: true });
  let nombre = 0;
  for (const entree of readdirSync(source, { withFileTypes: true })) {
    if (!entree.isFile() || !estVariante(entree.name)) continue;
    const origine = join(source, entree.name);
    const cible = join(cache, entree.name);
    if (!lstatSync(origine).size) continue;
    try {
      linkSync(origine, cible);
    } catch (erreur) {
      if (erreur.code === 'EEXIST') continue;
      if (erreur.code !== 'EXDEV') throw erreur;
      copyFileSync(origine, cible, constants.COPYFILE_EXCL);
    }
    nombre++;
  }
  return nombre;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  console.log(restaurerImages(process.argv[2], 'node_modules/.astro/assets'), 'variantes disponibles pour Astro.');
}
