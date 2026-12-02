// Outil de routage : valider des entrées de routage.json, ou y reporter les corrections des descriptions.
// Toute écriture passe par une copie datée de l'ancien routage, puis un temporaire renommé.
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { ecrireJsonSauvegarde } from './suivi.mjs';
import { lireLot } from './valider-fiches.mjs';

const copier = (routage) => structuredClone(routage);
const vide = (v) => v === null || v === undefined || v === '';

/**
 * Passe `valide: true` les entrées visées (`cours` : celles de ce cours ; `lot` : Set d'empreintes).
 * Refus (et alors rien ne change) : empreinte absente, entrée sans cours, fiche sans série (sauf `a-classer`).
 * Renvoie `{ routage, changees, refus }` ; le routage reçu n'est pas modifié.
 */
export function validerEntrees(routage, { cours = null, lot = null }) {
  const visees = lot ? [...lot] : Object.keys(routage).filter((s) => routage[s]?.cours === cours);
  const refus = [];
  for (const s of visees) {
    const e = Object.hasOwn(routage, s) ? routage[s] : null;
    if (!e) refus.push({ sha256: s, raison: 'empreinte absente du routage' });
    else if (vide(e.cours)) refus.push({ sha256: s, raison: 'entrée sans cours' });
    else if (e.nature === 'fiche' && vide(e.serie) && e.cours !== 'a-classer') refus.push({ sha256: s, raison: 'fiche sans série' });
  }
  if (refus.length > 0) return { routage, changees: 0, refus };
  const nouveau = copier(routage);
  let changees = 0;
  for (const s of visees) {
    if (nouveau[s].valide !== true) changees++;
    nouveau[s].valide = true;
  }
  return { routage: nouveau, changees, refus };
}

/** Valeurs d'une description à comparer au routage ; la série n'existe que dans la forme complète. */
function valeursDescription(d) {
  const r = d.rangement ?? {};
  const valeurs = { cours: r.cours ?? null };
  if (Object.hasOwn(r, 'serie')) valeurs.serie = r.serie ?? null;
  valeurs.nature = d.nature ?? null;
  return valeurs;
}

/** Écarts `{ sha256, champ, routage, description }` entre descriptions et routage (cours, série, nature). */
export function ecartsDepuisDescriptions(routage, descriptions) {
  const ecarts = [];
  for (const d of descriptions) {
    const e = Object.hasOwn(routage, d.sha256) ? routage[d.sha256] : null;
    if (!e) {
      ecarts.push({ sha256: d.sha256, champ: 'entrée', routage: null, description: 'absente du routage' });
      continue;
    }
    for (const [champ, valeur] of Object.entries(valeursDescription(d))) {
      if ((e[champ] ?? null) !== valeur) ecarts.push({ sha256: d.sha256, champ, routage: e[champ] ?? null, description: valeur });
    }
  }
  return ecarts;
}

/** Reporte les écarts dans une copie du routage ; chaque entrée modifiée repasse `valide: false`. */
export function appliquerEcarts(routage, ecarts, descriptions) {
  const nouveau = copier(routage);
  const parSha = new Map(descriptions.map((d) => [d.sha256, d]));
  const modifiees = new Set();
  for (const ecart of ecarts) {
    if (ecart.champ === 'entrée') {
      const v = valeursDescription(parSha.get(ecart.sha256));
      nouveau[ecart.sha256] = {
        cours: v.cours, serie: v.serie ?? null, nature: v.nature, confiance: 'description', raison: 'ajoutée depuis la description', valide: false,
      };
    } else {
      nouveau[ecart.sha256][ecart.champ] = ecart.description;
      nouveau[ecart.sha256].valide = false;
    }
    modifiees.add(ecart.sha256);
  }
  return { routage: nouveau, modifiees: modifiees.size };
}

async function lireDescriptions(dossier) {
  const descriptions = [];
  const illisibles = [];
  for (const nom of (await fs.readdir(dossier)).sort()) {
    if (!nom.toLowerCase().endsWith('.json')) continue;
    try {
      const objet = JSON.parse(await fs.readFile(path.join(dossier, nom), 'utf8'));
      if (objet && typeof objet === 'object' && typeof objet.sha256 === 'string') descriptions.push(objet);
      else illisibles.push(nom);
    } catch {
      illisibles.push(nom);
    }
  }
  return { descriptions, illisibles };
}

async function principal(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      routage: { type: 'string' },
      valider: { type: 'boolean', default: false },
      cours: { type: 'string' },
      lot: { type: 'string' },
      'depuis-descriptions': { type: 'string' },
      confirmer: { type: 'boolean', default: false },
    },
  });
  if (!values.routage) throw new Error('Option manquante : --routage');
  const depuis = values['depuis-descriptions'];
  if (values.valider === Boolean(depuis)) throw new Error('Choisir exactement une action : --valider ou --depuis-descriptions <dossier>');
  const routage = JSON.parse(await fs.readFile(values.routage, 'utf8'));

  if (values.valider) {
    if (Boolean(values.cours) === Boolean(values.lot)) throw new Error('Avec --valider, choisir exactement une option : --cours <slug> ou --lot <fichier>');
    const lot = values.lot ? await lireLot(values.lot) : null;
    const r = validerEntrees(routage, { cours: values.cours ?? null, lot });
    if (r.refus.length > 0) {
      for (const x of r.refus) console.error(`REFUS ${x.sha256} : ${x.raison}`);
      throw new Error(`${r.refus.length} refus : routage inchangé.`);
    }
    const copie = r.changees > 0 ? await ecrireJsonSauvegarde(values.routage, r.routage) : null;
    console.log(`${r.changees} entrée(s) passée(s) valide:true.${copie ? ` Ancien routage copié dans ${copie}` : ''}`);
    return;
  }

  const { descriptions, illisibles } = await lireDescriptions(depuis);
  for (const nom of illisibles) console.error(`IGNORÉE ${nom} : JSON illisible ou sans sha256`);
  const ecarts = ecartsDepuisDescriptions(routage, descriptions);
  for (const e of ecarts) console.log(`ÉCART ${e.sha256} ${e.champ} : routage ${JSON.stringify(e.routage)} ; description ${JSON.stringify(e.description)}`);
  if (!values.confirmer) {
    console.log(`${ecarts.length} écart(s) ; routage inchangé (--confirmer pour les reporter).`);
    return;
  }
  const r = appliquerEcarts(routage, ecarts, descriptions);
  const copie = r.modifiees > 0 ? await ecrireJsonSauvegarde(values.routage, r.routage) : null;
  console.log(`${r.modifiees} entrée(s) modifiée(s), repassée(s) valide:false.${copie ? ` Ancien routage copié dans ${copie}` : ''}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  principal(process.argv.slice(2)).catch((erreur) => {
    console.error(erreur.message);
    process.exit(1);
  });
}
