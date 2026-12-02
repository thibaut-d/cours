// Validateur des descriptions : un `<sha256>.json` par image, contrôlé contre le contrat et le manifeste.
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { COURS_SPECIAUX, validerDescription } from './contrat.mjs';
import { segmentSur } from './segments.mjs';

/** Lit un lot : une empreinte par ligne ; lignes vides et commençant par `#` ignorées. */
export async function lireLot(fichier) {
  const texte = await fs.readFile(fichier, 'utf8');
  const lot = new Set();
  for (const ligne of texte.split(/\r?\n/)) {
    const v = ligne.trim();
    if (v && !v.startsWith('#')) lot.add(v);
  }
  return lot;
}

/** cours.json : un tableau de slugs utilisables comme noms de dossier ; sinon erreur claire. */
export function verifierListeCours(cours) {
  if (!Array.isArray(cours)) throw new Error('cours.json doit être un tableau de slugs (ex. ["comprendre-et-agir-college-a4"])');
  const mauvais = cours.filter((c) => !segmentSur(c));
  if (mauvais.length > 0) {
    throw new Error(`cours.json : slugs inutilisables comme noms de dossier : ${mauvais.map((c) => JSON.stringify(c)).join(', ')}`);
  }
  return cours;
}

const memes = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Champs recopiés du manifeste : toute différence est une faute de recopie. */
function comparerAuManifeste(objet, e) {
  const attendus = {
    fichier_origine: e.nom,
    format: e.format,
    date_generation: e.dateGeneration ?? null,
  };
  if ('chemin_origine' in objet || 'dimensions' in objet || 'source_date' in objet || 'contenu' in objet) {
    attendus.chemin_origine = e.chemin;
    attendus.dimensions = e.largeur && e.hauteur ? [e.largeur, e.hauteur] : null;
    attendus.source_date = e.sourceDate;
  }
  const problemes = [];
  for (const [champ, attendu] of Object.entries(attendus)) {
    if (!memes(objet[champ], attendu)) {
      problemes.push(`${champ} : ${JSON.stringify(objet[champ])} ne correspond pas au manifeste (${JSON.stringify(attendu)})`);
    }
  }
  return problemes;
}

/** Série d'une fiche : non nulle (sauf cours `a-classer`), sûre comme nom de dossier, égale à celle du routage. */
function controlerSerie(objet, empreinte, routage) {
  const r = Object.hasOwn(routage, empreinte) ? routage[empreinte] : null;
  if (!r) return ['aucune entrée de routage pour cette empreinte (routage.json)'];
  const { serie, cours } = objet.rangement;
  const problemes = [];
  if (cours !== 'a-classer') {
    if (serie === null || serie === '') problemes.push('rangement.serie : obligatoire pour une fiche (série décidée dans routage.json)');
    else if (!segmentSur(serie)) problemes.push(`rangement.serie : « ${serie} » inutilisable comme nom de dossier`);
  }
  if ((serie ?? null) !== (r.serie ?? null)) {
    problemes.push(`rangement.serie : ${JSON.stringify(serie)} différente de celle du routage (${JSON.stringify(r.serie ?? null)})`);
  }
  return problemes;
}

/**
 * `lot` (Set d'empreintes) limite le contrôle et la liste des manquantes.
 * `cours` (liste de slugs) : si fourni, `rangement.cours` doit en faire partie ou valoir `hors-classement` / `a-classer`.
 * `routage` (objet de routage.json) : si fourni, la série de chaque fiche doit être celle du routage.
 */
export async function validerDossier({ dossier, manifeste, lot = null, cours = null, routage = null }) {
  if (cours !== null) verifierListeCours(cours);
  const connues = new Set(manifeste.entrees.map((e) => e.sha256));
  // Une copie exacte partage l'empreinte de son original : seule l'entrée originale sert de référence.
  const parSha = new Map(manifeste.entrees.filter((e) => !e.doublonDe).map((e) => [e.sha256, e]));
  const erreurs = [];
  for (const s of lot ?? []) {
    if (!connues.has(s)) erreurs.push({ fichier: s, erreurs: ['empreinte du lot absente du manifeste'] });
  }
  const presentes = new Set();
  let valides = 0;

  const noms = (await fs.readdir(dossier)).sort();
  for (const nom of noms) {
    const empreinteNom = nom.toLowerCase().endsWith('.json') ? nom.slice(0, -5) : null;
    if (lot && !(empreinteNom && lot.has(empreinteNom))) continue;
    if (empreinteNom === null) {
      erreurs.push({ fichier: nom, erreurs: ['fichier qui n’est pas un .json'] });
      continue;
    }
    presentes.add(empreinteNom);
    let objet;
    try {
      objet = JSON.parse(await fs.readFile(path.join(dossier, nom), 'utf8'));
    } catch (e) {
      erreurs.push({ fichier: nom, erreurs: [`JSON illisible : ${e.message}`] });
      continue;
    }
    const { ok, erreurs: problemes } = validerDescription(objet);
    const liste = [...problemes];
    if (objet && typeof objet === 'object' && objet.sha256 !== empreinteNom) {
      liste.push(`sha256 (${objet.sha256}) différent du nom du fichier`);
    }
    if (!connues.has(empreinteNom)) liste.push('empreinte absente du manifeste');
    else if (!parSha.has(empreinteNom)) liste.push('empreinte d’un doublon exact sans original dans le manifeste');
    else if (objet && typeof objet === 'object' && !Array.isArray(objet)) liste.push(...comparerAuManifeste(objet, parSha.get(empreinteNom)));
    const c = objet?.rangement?.cours;
    if (cours && ok && !COURS_SPECIAUX.includes(c) && !cours.includes(c)) {
      liste.push(`rangement.cours : « ${c} » n'est pas un cours permis (cours.json) ni ${COURS_SPECIAUX.join(' ni ')}`);
    }
    if (routage && ok && objet.nature === 'fiche') liste.push(...controlerSerie(objet, empreinteNom, routage));
    if (ok && liste.length === 0) valides++;
    else erreurs.push({ fichier: nom, erreurs: liste });
  }

  const manquantes = manifeste.entrees
    .filter((e) => !e.doublonDe && e.lisible && e.origine !== 'reference')
    .map((e) => e.sha256)
    .filter((s) => !presentes.has(s) && (!lot || lot.has(s)));
  return { valides, erreurs, manquantes };
}

/**
 * Règles des versions (conception § 7), sur des descriptions déjà lues : chaque `fiche` a un `groupe_versions`
 * non vide et un `rang_version` ; dans un groupe : un seul cours, rangs uniques de 1 à n, exactement une
 * `retenue: true` avec sa raison. Renvoie `{ groupes, erreurs }`.
 */
export function validerGroupes(descriptions) {
  const erreurs = [];
  const groupes = new Map();
  for (const d of descriptions) {
    if (d?.nature !== 'fiche') continue;
    const r = d.rangement ?? {};
    const qui = `${d.sha256} (${d.fichier_origine})`;
    const groupe = typeof r.groupe_versions === 'string' ? r.groupe_versions.trim() : '';
    if (groupe === '') {
      erreurs.push(`${qui} : groupe_versions vide`);
      continue;
    }
    if (!Number.isInteger(r.rang_version)) erreurs.push(`${qui} : rang_version absent`);
    if (!groupes.has(groupe)) groupes.set(groupe, []);
    groupes.get(groupe).push(d);
  }
  for (const [groupe, membres] of [...groupes].sort(([a], [b]) => a.localeCompare(b))) {
    const cours = [...new Set(membres.map((d) => d.rangement.cours))];
    if (cours.length > 1) erreurs.push(`groupe « ${groupe} » : plusieurs cours (${cours.join(', ')})`);
    const rangs = membres.map((d) => d.rangement.rang_version).filter(Number.isInteger).sort((a, b) => a - b);
    const attendus = membres.map((_, i) => i + 1);
    if (!memes(rangs, attendus)) {
      erreurs.push(`groupe « ${groupe} » : rangs ${JSON.stringify(rangs)} au lieu de 1 à ${membres.length}, chacun une fois`);
    }
    const retenues = membres.filter((d) => d.rangement.retenue === true);
    if (retenues.length !== 1) erreurs.push(`groupe « ${groupe} » : ${retenues.length} retenue(s) au lieu d'exactement une`);
    for (const d of retenues) {
      if (typeof d.rangement.raison !== 'string' || d.rangement.raison.trim() === '') {
        erreurs.push(`groupe « ${groupe} » : raison vide pour la retenue ${d.sha256}`);
      }
    }
  }
  return { groupes: groupes.size, erreurs };
}

/** Lit toutes les descriptions JSON lisibles d'un dossier (les illisibles sont signalées par validerDossier). */
async function lireDescriptions(dossier) {
  const descriptions = [];
  for (const nom of (await fs.readdir(dossier)).sort()) {
    if (!nom.toLowerCase().endsWith('.json')) continue;
    try {
      descriptions.push(JSON.parse(await fs.readFile(path.join(dossier, nom), 'utf8')));
    } catch {
      // déjà signalé par validerDossier
    }
  }
  return descriptions;
}

async function principal(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      dossier: { type: 'string' },
      manifeste: { type: 'string' },
      lot: { type: 'string' },
      cours: { type: 'string' },
      routage: { type: 'string' },
      groupes: { type: 'boolean', default: false },
    },
  });
  for (const cle of ['dossier', 'manifeste', 'cours']) {
    if (!values[cle]) throw new Error(`Option manquante : --${cle}`);
  }
  const manifeste = JSON.parse(await fs.readFile(values.manifeste, 'utf8'));
  const lot = values.lot ? await lireLot(values.lot) : null;
  const cours = verifierListeCours(JSON.parse(await fs.readFile(values.cours, 'utf8')));
  const routage = values.routage ? JSON.parse(await fs.readFile(values.routage, 'utf8')) : null;
  const r = await validerDossier({ dossier: values.dossier, manifeste, lot, cours, routage });
  for (const e of r.erreurs) console.error(`ERREUR ${e.fichier}\n  - ${e.erreurs.join('\n  - ')}`);
  for (const s of r.manquantes) console.error(`MANQUANTE ${s}`);
  console.log(`${r.valides} valide(s), ${r.erreurs.length} en erreur, ${r.manquantes.length} manquante(s)`);
  let echec = r.erreurs.length > 0 || r.manquantes.length > 0;
  if (values.groupes) {
    const g = validerGroupes(await lireDescriptions(values.dossier));
    for (const e of g.erreurs) console.error(`GROUPE ${e}`);
    console.log(`${g.groupes} groupe(s) de versions, ${g.erreurs.length} erreur(s) de groupe`);
    if (g.erreurs.length > 0) echec = true;
  }
  if (echec) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  principal(process.argv.slice(2)).catch((erreur) => {
    console.error(erreur.message);
    process.exit(1);
  });
}
