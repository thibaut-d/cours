// Manifeste figé : inventaire (SHA-256, dimensions, format, date, doublons) des images à ranger.
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { classerFormat } from './format.mjs';
import { lirePng } from './png.mjs';

const EXTENSIONS_IMAGE = /\.(png|jpe?g|svg|png\.crdownload)$/i;
const LISIBLE_PNG = /\.(png|png\.crdownload)$/i;

const versSlash = (chemin) => chemin.replaceAll('\\', '/');

async function listerImages(dossier) {
  const trouves = [];
  async function parcourir(courant) {
    for (const element of await fs.readdir(courant, { withFileTypes: true })) {
      const complet = path.join(courant, element.name);
      if (element.isDirectory()) await parcourir(complet);
      else if (element.isFile() && EXTENSIONS_IMAGE.test(element.name)) trouves.push(versSlash(path.resolve(complet)));
    }
  }
  await parcourir(dossier);
  return trouves.sort();
}

async function decrireFichier(chemin, origine) {
  const nom = path.basename(chemin);
  const contenu = await fs.readFile(chemin);
  const sha256 = createHash('sha256').update(contenu).digest('hex');
  let infos = { lisible: false, largeur: null, hauteur: null, dateGeneration: null, sourceDate: 'aucune', motifIllisible: 'vide' };
  if (contenu.length > 0) {
    if (LISIBLE_PNG.test(nom)) infos = lirePng(contenu);
    else infos = { ...infos, lisible: true, motifIllisible: null };
  }
  return {
    sha256,
    chemin,
    nom,
    origine,
    octets: contenu.length,
    largeur: infos.largeur,
    hauteur: infos.hauteur,
    format: classerFormat({ largeur: infos.largeur, hauteur: infos.hauteur, nom }),
    dateGeneration: infos.dateGeneration,
    sourceDate: infos.sourceDate,
    lisible: infos.lisible,
    motifIllisible: infos.motifIllisible,
    doublonDe: null,
  };
}

/** Parcourt les trois sources, calcule les empreintes et marque les doublons (premier vu = original). */
export async function construireManifeste({ aTrier, reference, candidats }) {
  const groupes = [
    ['reference', await listerImages(reference)],
    ['a_trier', await listerImages(aTrier)],
    ['telechargements', [...new Set(candidats.map((c) => versSlash(path.resolve(c))))].sort()],
  ];
  const entrees = [];
  const premiers = new Map();
  for (const [origine, chemins] of groupes) {
    for (const chemin of chemins) {
      const entree = await decrireFichier(chemin, origine);
      const premier = premiers.get(entree.sha256);
      if (premier === undefined) premiers.set(entree.sha256, chemin);
      else entree.doublonDe = premier;
      entrees.push(entree);
    }
  }
  return { date: new Date().toISOString().slice(0, 10), entrees };
}

async function lireCandidats(fichier) {
  const texte = await fs.readFile(fichier, 'utf8');
  return texte
    .split(/\r?\n/)
    .map((ligne) => ligne.trim())
    .filter((ligne) => ligne !== '' && !ligne.startsWith('#'));
}

async function existe(chemin) {
  try {
    await fs.access(chemin);
    return true;
  } catch {
    return false;
  }
}

async function principal(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      'a-trier': { type: 'string' },
      reference: { type: 'string' },
      candidats: { type: 'string' },
      sortie: { type: 'string' },
    },
  });
  for (const cle of ['a-trier', 'reference', 'candidats', 'sortie']) {
    if (!values[cle]) throw new Error(`Option manquante : --${cle}`);
  }
  if (await existe(values.sortie)) throw new Error(`La sortie existe déjà, elle n'est jamais écrasée : ${values.sortie}`);
  const candidats = await lireCandidats(values.candidats);
  const absents = [];
  for (const c of candidats) if (!(await existe(c))) absents.push(c);
  if (absents.length > 0) throw new Error(`Candidats introuvables :\n${absents.join('\n')}`);

  const manifeste = await construireManifeste({ aTrier: values['a-trier'], reference: values.reference, candidats });
  await fs.mkdir(path.dirname(path.resolve(values.sortie)), { recursive: true });
  await fs.writeFile(values.sortie, `${JSON.stringify(manifeste, null, 2)}\n`, { flag: 'wx' });
  const doublons = manifeste.entrees.filter((e) => e.doublonDe).length;
  console.log(`${manifeste.entrees.length} entrées (${doublons} doublons) écrites dans ${values.sortie}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  principal(process.argv.slice(2)).catch((erreur) => {
    console.error(erreur.message);
    process.exit(1);
  });
}
