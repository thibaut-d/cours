// Préclassement : propose un cours et une nature pour chaque entrée du manifeste (hypothèse à corriger à l'œil).
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { INDICES_DOSSIERS, MOTIFS_NATURE, NATURES_DOSSIERS, REGLES } from './regles-cours.mjs';

const normaliser = (texte) =>
  texte
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const versSlash = (chemin) => chemin.replaceAll('\\', '/');

/** Sous-dossier relatif de l'entrée dans `a_trier`, ou null si elle n'y est pas. */
function dossierRelatif(chemin, aTrier) {
  const racine = `${versSlash(aTrier).replace(/\/+$/, '')}/`;
  const complet = versSlash(chemin);
  if (!complet.toLowerCase().startsWith(racine.toLowerCase())) return null;
  const reste = complet.slice(racine.length);
  const i = reste.lastIndexOf('/');
  return i === -1 ? '' : reste.slice(0, i);
}

/** Propose `{ cours, nature, confiance, raison }` ; en cas de doute, `cours: null`. */
export function prerouter(entree, { aTrier }) {
  if (entree.doublonDe) return { cours: null, nature: null, confiance: 'aucune', raison: 'doublon exact' };

  const nom = normaliser(entree.nom);
  const dossier = dossierRelatif(entree.chemin, aTrier);

  let nature = null;
  let cours = null;
  let confiance = 'aucune';
  const raisons = [];

  if (dossier !== null) {
    const premier = dossier.split('/')[0];
    nature = (Object.hasOwn(NATURES_DOSSIERS, premier) ? NATURES_DOSSIERS[premier] : null);
    const prefixe = Object.keys(INDICES_DOSSIERS)
      .filter((p) => dossier === p || dossier.startsWith(`${p}/`))
      .sort((a, b) => b.length - a.length)[0];
    if (prefixe !== undefined) {
      cours = INDICES_DOSSIERS[prefixe]; // prefixe vient de Object.keys : accès sûr
      if (cours) {
        confiance = 'dossier';
        raisons.push(`dossier ${prefixe}`);
      } else raisons.push(`dossier ${prefixe} : cours mêlés ou inconnu`);
    }
  }

  if (nature === null) {
    const regle = MOTIFS_NATURE.find((r) => r.motifs.some((m) => m.test(nom)));
    if (regle) {
      nature = regle.nature;
      raisons.push(`nom de type ${regle.nature}`);
    }
  }

  if (cours === null) {
    const regle = REGLES.find((r) => r.motifs.some((m) => m.test(nom)));
    if (regle) {
      cours = regle.cours;
      confiance = 'nom';
      raisons.push('mot du nom');
    }
  }

  return { cours, nature, confiance, raison: raisons.length > 0 ? raisons.join(' ; ') : 'aucune règle' };
}

/** Construit le routage (`valide: false` partout : la validation se fait à la main plus tard). */
export function construireRoutage(manifeste, { aTrier, existant = {} }) {
  const routage = { ...existant };
  for (const entree of manifeste.entrees) {
    // Un doublon partage l'empreinte de son original : seul l'original reçoit un routage.
    if (entree.doublonDe || Object.hasOwn(routage, entree.sha256)) continue;
    const { cours, nature, confiance, raison } = prerouter(entree, { aTrier });
    routage[entree.sha256] = { cours, serie: null, nature, confiance, raison, valide: false };
  }
  return routage;
}

async function lireJsonSiExiste(chemin) {
  try {
    return JSON.parse(await fs.readFile(chemin, 'utf8'));
  } catch (erreur) {
    if (erreur.code === 'ENOENT') return null;
    throw erreur;
  }
}

async function principal(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      manifeste: { type: 'string' },
      'a-trier': { type: 'string' },
      sortie: { type: 'string' },
      completer: { type: 'boolean', default: false },
    },
  });
  for (const cle of ['manifeste', 'a-trier', 'sortie']) {
    if (!values[cle]) throw new Error(`Option manquante : --${cle}`);
  }
  const manifeste = JSON.parse(await fs.readFile(values.manifeste, 'utf8'));
  const existant = await lireJsonSiExiste(values.sortie);
  if (existant && !values.completer) {
    throw new Error(`Le routage existe déjà, il n'est jamais écrasé (--completer pour ajouter les empreintes absentes) : ${values.sortie}`);
  }
  const routage = construireRoutage(manifeste, { aTrier: values['a-trier'], existant: existant ?? {} });
  const ajoutes = Object.keys(routage).length - Object.keys(existant ?? {}).length;
  await fs.mkdir(path.dirname(path.resolve(values.sortie)), { recursive: true });
  await fs.writeFile(values.sortie, `${JSON.stringify(routage, null, 2)}\n`);
  console.log(`${ajoutes} routages ajoutés (${Object.keys(routage).length} au total) dans ${values.sortie}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  principal(process.argv.slice(2)).catch((erreur) => {
    console.error(erreur.message);
    process.exit(1);
  });
}
