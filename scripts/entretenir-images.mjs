// Entretien ponctuel. Le petit build local ne suffit pas pour déterminer
// les fichiers encore utilisés par les brouillons et leurs traductions.
import {
  existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync,
  realpathSync, rmdirSync, rmSync, unlinkSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { estVariante } from './restaurer-images.mjs';

function dossierLocal(chemin) {
  if (!lstatSync(chemin).isDirectory() || realpathSync.native(chemin) !== resolve(chemin)) {
    throw new Error('Dossier partagé ou lié, entretien annulé.');
  }
}

function verifierServeur() {
  const etat = '.astro/dev.json';
  if (!existsSync(etat)) return;
  const { pid } = JSON.parse(readFileSync(etat, 'utf8'));
  if (!Number.isSafeInteger(pid) || pid <= 0) throw new Error('État du serveur inconnu.');
  try {
    process.kill(pid, 0);
  } catch (erreur) {
    if (erreur.code === 'ESRCH') return;
    throw erreur;
  }
  throw new Error('Serveur Astro actif, entretien annulé.');
}

function identite(fichier) {
  const s = lstatSync(fichier, { bigint: true, throwIfNoEntry: false });
  if (!s?.isFile() || s.nlink !== 1n || existsSync(fichier + '.json')) return;
  return { cle: [s.dev, s.ino, s.ctimeNs, s.mtimeNs, s.size].join('/'), octets: Number(s.size), date: Number(s.mtimeMs) };
}

// Conserver aussi les variantes récentes, par exemple celles d’une autre branche.
export function inventorier(cache) {
  const limite = Date.now() - 24 * 60 * 60 * 1000;
  dossierLocal(cache);
  const fichiers = new Map();
  for (const nom of readdirSync(cache)) {
    if (!estVariante(nom)) continue;
    const fiche = identite(join(cache, nom));
    if (fiche && fiche.date < limite) fichiers.set(nom, fiche);
  }
  return fichiers;
}

function ressources(sortie) {
  dossierLocal(sortie);
  const dossier = join(sortie, '_astro');
  dossierLocal(dossier);
  return readdirSync(dossier);
}

export function comparer(cache, avant, complet, local, nettoyer) {
  dossierLocal(cache);
  const index = join(complet, 'cours', 'index.html');
  const etat = lstatSync(index);
  if (!etat.isFile() || !etat.size) throw new Error('Sortie de cours incomplète.');
  const utilises = new Set(ressources(complet));
  if (![...utilises].some(estVariante)) throw new Error('Aucune variante construite.');
  if (existsSync(join(local, '_astro'))) {
    for (const nom of ressources(local)) utilises.add(nom);
  }
  let nombre = 0;
  let octets = 0;
  for (const [nom, fiche] of avant) {
    if (!estVariante(nom) || utilises.has(nom)) continue;
    const fichier = join(cache, nom);
    if (identite(fichier)?.cle !== fiche.cle) continue;
    if (nettoyer) unlinkSync(fichier);
    nombre++;
    octets += fiche.octets;
  }
  return { nombre, octets };
}

async function entretenir() {
  const options = process.argv.slice(2);
  if (options.length && (options.length !== 1 || options[0] !== '--nettoyer')) {
    throw new Error('Usage : pnpm cache:images [--nettoyer]');
  }
  const nettoyer = options.length === 1;
  if (fileURLToPath(new URL('../package.json', import.meta.url)) !== resolve('package.json') ||
      process.env.CONTENU_DIR) throw new Error('Lancer depuis le projet avec son contenu habituel.');
  verifierServeur();
  const cache = 'node_modules/.astro/assets';
  if (!existsSync(cache)) return console.log('Cache d’images vide.');
  for (const dossier of ['contenu', 'node_modules', 'node_modules/.astro']) dossierLocal(dossier);
  const verrou = 'node_modules/.astro/entretien-images';
  mkdirSync(verrou);
  try {
    const avant = inventorier(cache);
    if (!avant.size) return console.log('Aucune variante ancienne à vérifier.');
    const sortie = mkdtempSync(resolve('.essai-images-'));
    try {
      process.env.APERCU = '1';
      console.log('Vérification sur le site complet, brouillons inclus…');
      const { build } = await import('astro');
      await build({ outDir: sortie, logLevel: 'warn' });
      verifierServeur();
      const { nombre, octets } = comparer(cache, avant, sortie, 'dist', nettoyer);
      console.log(nombre, nettoyer ? 'variantes retirées,' : 'variantes récupérables,', octets, 'octets.');
      if (!nettoyer) console.log('Simulation. Pour retirer ces variantes, lancer pnpm cache:images --nettoyer.');
    } finally {
      if (existsSync(sortie)) {
        dossierLocal(sortie);
        rmSync(sortie, { recursive: true, force: true });
      }
    }
  } finally {
    rmdirSync(verrou);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await entretenir();
}
