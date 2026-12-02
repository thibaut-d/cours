// Fichiers de suivi (routage…) : écriture sûre, après une copie datée de l'ancien contenu.
import { constants as fsConstants } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';

const deux = (n) => String(n).padStart(2, '0');

/** `AAAA-MM-JJTHHMMSS` (UTC), sans deux-points : utilisable dans un nom de fichier Windows. */
export function horodatage(date = new Date()) {
  return `${date.getUTCFullYear()}-${deux(date.getUTCMonth() + 1)}-${deux(date.getUTCDate())}T${deux(date.getUTCHours())}${deux(date.getUTCMinutes())}${deux(date.getUTCSeconds())}`;
}

/** Lit un JSON, ou renvoie null s'il n'existe pas. */
export async function lireJsonSiExiste(chemin) {
  try {
    return JSON.parse(await fs.readFile(chemin, 'utf8'));
  } catch (erreur) {
    if (erreur.code === 'ENOENT') return null;
    throw erreur;
  }
}

/**
 * Écrit `objet` en JSON dans `chemin` : copie datée `<nom>.AAAA-MM-JJTHHMMSS.bak.json` de l'ancien contenu
 * (jamais écrasée), puis écriture dans un temporaire voisin et renommage. Renvoie le chemin de la copie, ou null.
 */
export async function ecrireJsonSauvegarde(chemin, objet, { maintenant = new Date() } = {}) {
  const complet = path.resolve(chemin);
  const { dir, name, base } = path.parse(complet);
  await fs.mkdir(dir, { recursive: true });
  let copie = null;
  const existe = await fs.access(complet).then(() => true, () => false);
  if (existe) {
    const stamp = horodatage(maintenant);
    for (let n = 1; copie === null; n++) {
      const candidat = path.join(dir, n === 1 ? `${name}.${stamp}.bak.json` : `${name}.${stamp}-${n}.bak.json`);
      try {
        await fs.copyFile(complet, candidat, fsConstants.COPYFILE_EXCL);
        copie = candidat;
      } catch (erreur) {
        if (erreur.code !== 'EEXIST' || n >= 99) throw erreur;
      }
    }
  }
  const temporaire = path.join(dir, `.${base}.tmp-${process.pid}`);
  await fs.writeFile(temporaire, `${JSON.stringify(objet, null, 2)}\n`);
  try {
    await fs.rename(temporaire, complet);
  } catch (erreur) {
    await fs.rm(temporaire, { force: true });
    throw erreur;
  }
  return copie;
}
