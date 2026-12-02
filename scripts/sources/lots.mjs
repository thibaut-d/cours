// Lots de description (tâche 9) : `lot-NNN.txt`, une empreinte par ligne, pour les images d'un même cours.
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { lireLot } from './valider-fiches.mjs';

const MOTIF_LOT = /^lot-(\d{3,})\.txt$/;

/**
 * Empreintes à décrire pour `cours`, dans l'ordre du manifeste : ni référence, ni illisible, ni doublon exact,
 * ni déjà décrite (`decrites`), ni déjà confiée à un lot existant (`dejaEnLot`).
 */
export function choisirEmpreintes({ manifeste, routage, cours, decrites = new Set(), dejaEnLot = new Set() }) {
  const vues = new Set();
  const choisies = [];
  for (const e of manifeste.entrees) {
    if (e.origine === 'reference' || e.lisible === false || e.doublonDe) continue;
    if (vues.has(e.sha256)) continue;
    vues.add(e.sha256);
    const r = Object.hasOwn(routage, e.sha256) ? routage[e.sha256] : null;
    if (r?.cours !== cours) continue;
    if (decrites.has(e.sha256) || dejaEnLot.has(e.sha256)) continue;
    choisies.push(e.sha256);
  }
  return choisies;
}

async function lotsExistants(dossier) {
  try {
    return (await fs.readdir(dossier)).filter((n) => MOTIF_LOT.test(n)).sort();
  } catch (erreur) {
    if (erreur.code === 'ENOENT') return [];
    throw erreur;
  }
}

/** Écrit les lots à la suite des existants (jamais réécrits : création exclusive). Renvoie les chemins écrits. */
export async function ecrireLots({ empreintes, taille, dossier }) {
  if (!Number.isInteger(taille) || taille < 1) throw new Error(`Taille de lot invalide : ${taille}`);
  await fs.mkdir(dossier, { recursive: true });
  const existants = await lotsExistants(dossier);
  let numero = existants.reduce((max, n) => Math.max(max, Number(MOTIF_LOT.exec(n)[1])), 0);
  const ecrits = [];
  for (let debut = 0; debut < empreintes.length; debut += taille) {
    numero++;
    const fichier = path.join(dossier, `lot-${String(numero).padStart(3, '0')}.txt`);
    const contenu = empreintes.slice(debut, debut + taille).map((s) => `${s}\n`).join('');
    await fs.writeFile(fichier, contenu, { flag: 'wx' });
    ecrits.push(fichier);
  }
  return ecrits;
}

async function empreintesDecrites(dossier) {
  if (!dossier) return new Set();
  const noms = await fs.readdir(dossier);
  return new Set(noms.filter((n) => /^[0-9a-f]{64}\.json$/.test(n)).map((n) => n.slice(0, 64)));
}

async function principal(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      manifeste: { type: 'string' },
      routage: { type: 'string' },
      cours: { type: 'string' },
      taille: { type: 'string', default: '120' },
      dossier: { type: 'string' },
      descriptions: { type: 'string' },
    },
  });
  for (const cle of ['manifeste', 'routage', 'cours', 'dossier']) {
    if (!values[cle]) throw new Error(`Option manquante : --${cle}`);
  }
  const taille = Number(values.taille);
  const manifeste = JSON.parse(await fs.readFile(values.manifeste, 'utf8'));
  const routage = JSON.parse(await fs.readFile(values.routage, 'utf8'));
  const decrites = await empreintesDecrites(values.descriptions);
  const dejaEnLot = new Set();
  for (const nom of await lotsExistants(values.dossier)) {
    for (const s of await lireLot(path.join(values.dossier, nom))) dejaEnLot.add(s);
  }
  const empreintes = choisirEmpreintes({ manifeste, routage, cours: values.cours, decrites, dejaEnLot });
  const ecrits = await ecrireLots({ empreintes, taille, dossier: values.dossier });
  for (const f of ecrits) console.log(`écrit ${f}`);
  console.log(`${ecrits.length} lot(s), ${empreintes.length} empreinte(s) du cours ${values.cours} (déjà décrites ou déjà en lot : exclues).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  principal(process.argv.slice(2)).catch((erreur) => {
    console.error(erreur.message);
    process.exit(1);
  });
}
