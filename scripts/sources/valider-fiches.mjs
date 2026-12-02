// Validateur des descriptions : un `<sha256>.json` par image, contrôlé contre le contrat et le manifeste.
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { validerDescription } from './contrat.mjs';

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

/** `lot` (Set d'empreintes) limite le contrôle et la liste des manquantes. */
export async function validerDossier({ dossier, manifeste, lot = null }) {
  const connues = new Set(manifeste.entrees.map((e) => e.sha256));
  const presentes = new Set();
  const erreurs = [];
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
    if (ok && liste.length === 0) valides++;
    else erreurs.push({ fichier: nom, erreurs: liste });
  }

  const manquantes = manifeste.entrees
    .filter((e) => !e.doublonDe && e.lisible && e.origine !== 'reference')
    .map((e) => e.sha256)
    .filter((s) => !presentes.has(s) && (!lot || lot.has(s)));
  return { valides, erreurs, manquantes };
}

async function principal(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      dossier: { type: 'string' },
      manifeste: { type: 'string' },
      lot: { type: 'string' },
    },
  });
  for (const cle of ['dossier', 'manifeste']) {
    if (!values[cle]) throw new Error(`Option manquante : --${cle}`);
  }
  const manifeste = JSON.parse(await fs.readFile(values.manifeste, 'utf8'));
  const lot = values.lot ? await lireLot(values.lot) : null;
  const r = await validerDossier({ dossier: values.dossier, manifeste, lot });
  for (const e of r.erreurs) console.error(`ERREUR ${e.fichier}\n  - ${e.erreurs.join('\n  - ')}`);
  for (const s of r.manquantes) console.error(`MANQUANTE ${s}`);
  console.log(`${r.valides} valide(s), ${r.erreurs.length} en erreur, ${r.manquantes.length} manquante(s)`);
  if (r.erreurs.length > 0 || r.manquantes.length > 0) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  principal(process.argv.slice(2)).catch((erreur) => {
    console.error(erreur.message);
    process.exit(1);
  });
}
