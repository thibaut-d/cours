// Rangement : planifie (essai à blanc) puis applique le déplacement des images vers l'arborescence cible.
// Seul outil de la chaîne qui touche aux fichiers : refus par défaut, aucun écrasement, SHA-256 vérifié.
import { createHash } from 'node:crypto';
import { constants as fsConstants } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { validerDescription } from './contrat.mjs';
import { segmentSur } from './segments.mjs';

const versSlash = (chemin) => chemin.replaceAll('\\', '/');
/** Longueur maximale d'un chemin écrit (destination, JSON voisin, nom temporaire) : marge sous MAX_PATH (260). */
export const LONGUEUR_MAX = 240;

async function lireSiExiste(chemin) {
  try {
    return await fs.readFile(chemin);
  } catch (erreur) {
    if (erreur.code === 'ENOENT') return null;
    throw erreur;
  }
}

const empreinte = (contenu) => createHash('sha256').update(contenu).digest('hex');

/** Préfixe de date du nom rangé : `AAAA-MM-JJTHHMM` ou `sans-date`. */
export function prefixeDate(dateGeneration) {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/.exec(dateGeneration ?? '');
  return m ? `${m[1]}T${m[2]}${m[3]}` : 'sans-date';
}

/** Nettoie un nom : seul `.png.crdownload` perd son suffixe ` (n)` et son extension `.crdownload`. */
export function nomNettoye(nom) {
  const m = /^(.*?)(?: \(\d+\))?\.png\.crdownload$/i.exec(nom);
  return m ? `${m[1]}.png` : nom;
}

function avecSuffixe(nom, suffixe) {
  const { name, ext } = path.parse(nom);
  return `${name}_${suffixe}${ext}`;
}

const cheminTemporaire = (destination, sha) => {
  const p = path.parse(destination);
  return versSlash(path.join(p.dir, `.${p.base}.tmp-${sha.slice(0, 8)}`));
};
const cle = (chemin_) => versSlash(path.resolve(chemin_)).toLowerCase();

/** Motif de refus d'une opération dangereuse (source = destination, déplacement hors de a_trier), ou null. */
function motifDangereux({ source, destination, action }, cible) {
  if (cle(source) === cle(destination)) return 'source et destination identiques';
  if (action === 'deplacer') {
    const dansCible = cle(source).startsWith(`${cle(cible)}/`);
    if (dansCible && !cle(source).startsWith(`${cle(path.join(cible, 'a_trier'))}/`)) {
      return 'déplacement d’un fichier de la cible hors de a_trier';
    }
  }
  return null;
}

function cheminJson(destination) {
  const p = path.parse(destination);
  return versSlash(path.join(p.dir, `${p.name}.json`));
}

/** Destination (dossier relatif à la cible, nom préfixé ou non) d'une entrée, ou un refus. */
function router(entree, description) {
  if (!entree.lisible) return { genre: 'aClasser', dossier: '_a-classer', nu: true };
  if (entree.doublonDe) return { genre: 'doublons', dossier: '_doublons-exacts', nu: true };
  const { nature } = description;
  const cours = description.rangement.cours;
  // Cours vraiment incertain : à montrer à l'auteur, avec sa description (conception § 8).
  if (cours === 'a-classer') return { genre: 'aClasser', dossier: '_a-classer' };
  const horsClassement = cours === 'hors-classement';
  if (nature === 'hors-cours') return { genre: 'horsCours', dossier: '_hors-cours' };
  if (nature === 'apercu' || nature === 'graphique') {
    return horsClassement
      ? { genre: 'horsCours', dossier: '_hors-cours/apercus' }
      : { genre: 'cours', dossier: `cours/${cours}/apercus`, cle: `${cours}/apercus` };
  }
  if (horsClassement) return { refus: `${nature} avec cours « hors-classement » : à placer par l'auteur` };
  if (nature === 'illustration') return { genre: 'cours', dossier: `cours/${cours}/illustrations`, cle: `${cours}/illustrations` };
  if (nature === 'fiche') {
    const serie = description.rangement.serie;
    if (serie === null || serie === undefined || serie === '') return { refus: 'fiche sans série graphique (rangement.serie)' };
    if (!segmentSur(serie)) return { refus: `série graphique inutilisable comme nom de dossier : « ${serie} »` };
    return { genre: 'cours', dossier: `cours/${cours}/${serie}`, cle: `${cours}/${serie}` };
  }
  return { refus: `nature inconnue : ${nature}` };
}

/** Lit et contrôle la description d'une entrée à ranger ; renvoie { description, contenu } ou { refus }. */
async function lireDescription(entree, routage, dossierDescriptions) {
  const fichier = path.join(dossierDescriptions, `${entree.sha256}.json`);
  const contenu = await lireSiExiste(fichier);
  if (contenu === null) return { refus: 'aucune description JSON pour cette empreinte' };
  let description;
  try {
    description = JSON.parse(contenu.toString('utf8'));
  } catch (e) {
    return { refus: `description illisible : ${e.message}` };
  }
  const { ok, erreurs } = validerDescription(description);
  if (!ok) return { refus: `description invalide : ${erreurs.join(' ; ')}` };
  if (description.sha256 !== entree.sha256) return { refus: 'sha256 de la description différent de celui de l’image' };
  const cours = description.rangement.cours;
  if (!segmentSur(cours)) return { refus: `cours inutilisable comme nom de dossier : « ${cours} »` };
  const r = routage?.[entree.sha256];
  if (!r) return { refus: 'aucune entrée de routage pour cette empreinte' };
  if (r.valide !== true) return { refus: 'routage non validé (valide:false)' };
  if (r.cours !== cours) return { refus: `routage (${r.cours}) et description (${cours}) ne s'accordent pas sur le cours` };
  if (description.nature === 'fiche' && (description.rangement.serie ?? null) !== (r.serie ?? null)) {
    return { refus: `série de la description (${description.rangement.serie}) différente de celle du routage (${r.serie ?? null})` };
  }
  return { description, contenu, fichier };
}

/**
 * Plan de rangement, sans rien modifier. `refus` non vide : `appliquer` refusera de démarrer.
 */
export async function planifier({ manifeste, routage, descriptions, cible }) {
  const operations = [];
  const refus = [];
  const pris = new Set(); // destinations déjà prévues dans ce plan (insensible à la casse, comme Windows)
  const totaux = { cours: 0, aClasser: 0, horsCours: 0, doublons: 0, refus: 0, fait: 0 };
  const cible_ = versSlash(path.resolve(cible));

  for (const entree of manifeste.entrees) {
    if (entree.origine === 'reference') continue;
    const refuser = (raison) => refus.push({ sha256: entree.sha256, raison: `${entree.nom} : ${raison}` });

    let description = null;
    let jsonSource = null;
    let jsonContenu = null;
    if (entree.lisible && !entree.doublonDe) {
      const lu = await lireDescription(entree, routage, descriptions);
      if (lu.refus) {
        refuser(lu.refus);
        continue;
      }
      ({ description, fichier: jsonSource, contenu: jsonContenu } = lu);
    }
    const route = router(entree, description);
    if (route.refus) {
      refuser(route.refus);
      continue;
    }

    const contenuSource = await lireSiExiste(entree.chemin);
    if (contenuSource !== null && empreinte(contenuSource) !== entree.sha256) {
      refuser('le fichier source ne correspond plus à l’empreinte du manifeste');
      continue;
    }

    const base = nomNettoye(entree.nom);
    const nom = route.nu ? entree.nom : `${prefixeDate(entree.dateGeneration)}_${base}`;
    const dossier = versSlash(path.join(cible_, route.dossier));
    const candidats = [nom, avecSuffixe(nom, entree.sha256.slice(0, 8))];
    for (let n = 2; n < 100; n++) candidats.push(avecSuffixe(nom, `${entree.sha256.slice(0, 8)}_${n}`));

    let destination = null;
    let etat = 'a-faire';
    let tropLong = null;
    for (const candidat of candidats) {
      const chemin = `${dossier}/${candidat}`;
      // Chemins écrits par appliquer : destination, nom temporaire de la copie, JSON voisin.
      tropLong = [chemin, cheminTemporaire(chemin, entree.sha256), jsonSource ? cheminJson(chemin) : null]
        .find((c) => c !== null && c.length > LONGUEUR_MAX) ?? null;
      if (tropLong) break;
      if (pris.has(chemin.toLowerCase())) continue;
      if (jsonSource && pris.has(cheminJson(chemin).toLowerCase())) continue;
      const present = await lireSiExiste(chemin);
      if (present === null) {
        destination = chemin;
        break;
      }
      if (empreinte(present) === entree.sha256) {
        destination = chemin;
        etat = 'fait';
        break;
      }
    }
    if (tropLong) {
      refuser(`chemin de plus de ${LONGUEUR_MAX} caractères (${tropLong.length}) : ${tropLong}`);
      continue;
    }
    if (!destination) {
      refuser('aucun nom de destination libre');
      continue;
    }
    if (etat === 'a-faire' && contenuSource === null) {
      refuser('source absente et destination absente : rien à ranger');
      continue;
    }

    let json = null;
    if (jsonSource) {
      json = cheminJson(destination);
      const existant = await lireSiExiste(json);
      if (json.toLowerCase() === destination.toLowerCase()) {
        refuser('le nom de l’image est celui de son JSON voisin');
        continue;
      }
      if (existant !== null && !existant.equals(jsonContenu)) {
        refuser(`un JSON différent existe déjà : ${json}`);
        continue;
      }
    }

    const action = entree.origine === 'a_trier' ? 'deplacer' : 'copier';
    const danger = motifDangereux({ source: entree.chemin, destination, action }, cible_);
    if (danger) {
      refuser(danger);
      continue;
    }
    pris.add(destination.toLowerCase());
    if (json) pris.add(json.toLowerCase());
    operations.push({
      sha256: entree.sha256,
      source: entree.chemin,
      destination,
      json,
      jsonSource,
      action,
      etat,
    });
    totaux[route.genre]++;
    if (etat === 'fait') totaux.fait++;
    if (route.cle) totaux[route.cle] = (totaux[route.cle] ?? 0) + 1;
  }
  totaux.refus = refus.length;
  return { operations, refus, totaux, cible: cible_ };
}

/**
 * Applique un plan : tout est contrôlé avant le premier geste ; puis, par opération et dans l'ordre :
 * copie sans écrasement, vérification SHA-256, JSON voisin, retrait de la source (`deplacer` seulement,
 * jamais avec `copieSeule`).
 */
export async function appliquer(plan, { avantVerification = null, avantPlacement = null, copieSeule = false } = {}) {
  if (plan.refus.length > 0) {
    throw new Error(`Le plan contient ${plan.refus.length} refus : rien n'est appliqué.`);
  }
  if (!plan.cible) throw new Error('Plan sans cible : rien n’est appliqué.');
  const racineCible = `${versSlash(path.resolve(plan.cible)).toLowerCase()}/`;
  const vus = new Set();
  const etats = [];
  for (const op of plan.operations) {
    for (const chemin_ of [op.destination, op.json].filter(Boolean)) {
      const k = cle(chemin_);
      if (vus.has(k)) throw new Error(`Destination prévue deux fois : ${chemin_}`);
      vus.add(k);
      if (!k.startsWith(racineCible)) throw new Error(`Destination hors de la cible : ${chemin_}`);
    }
    const danger = motifDangereux(op, plan.cible);
    if (danger) throw new Error(`Opération refusée (${danger}) : ${op.source}`);
    const source = await lireSiExiste(op.source);
    if (source !== null && empreinte(source) !== op.sha256) {
      throw new Error(`Source modifiée depuis le manifeste : ${op.source}`);
    }
    const dest = await lireSiExiste(op.destination);
    if (dest !== null && empreinte(dest) !== op.sha256) {
      throw new Error(`Destination déjà occupée par un autre contenu, rien n'est écrasé : ${op.destination}`);
    }
    if (dest === null && source === null) throw new Error(`Source absente et destination absente : ${op.source}`);
    let jsonContenu = null;
    if (op.json) {
      jsonContenu = await lireSiExiste(op.jsonSource);
      if (jsonContenu === null) throw new Error(`Description introuvable : ${op.jsonSource}`);
      const existant = await lireSiExiste(op.json);
      if (existant !== null && !existant.equals(jsonContenu)) {
        throw new Error(`Un JSON différent existe déjà, rien n'est écrasé : ${op.json}`);
      }
    }
    etats.push({ copieFaite: dest !== null, jsonContenu });
  }

  let faites = 0;
  let deja = 0;
  for (const [i, op] of plan.operations.entries()) {
    const { copieFaite, jsonContenu } = etats[i];
    if (!copieFaite) {
      // Copie vers un nom temporaire (jamais le vrai nom), vérifiée, puis posée sans écraser : `link` échoue si le nom existe.
      const temporaire = cheminTemporaire(op.destination, op.sha256);
      await fs.mkdir(path.dirname(op.destination), { recursive: true });
      await fs.rm(temporaire, { force: true });
      await fs.copyFile(op.source, temporaire, fsConstants.COPYFILE_EXCL);
      try {
        if (avantVerification) await avantVerification(op, temporaire);
        if (empreinte(await fs.readFile(temporaire)) !== op.sha256) {
          throw new Error(`La copie ne correspond pas à l'empreinte, source conservée : ${op.destination}`);
        }
        if (avantPlacement) await avantPlacement(op);
        await fs.link(temporaire, op.destination);
      } finally {
        await fs.rm(temporaire, { force: true });
      }
    }
    if (empreinte(await fs.readFile(op.destination)) !== op.sha256) {
      throw new Error(`La destination ne correspond pas à l'empreinte, source conservée : ${op.destination}`);
    }
    if (op.json) {
      try {
        await fs.writeFile(op.json, jsonContenu, { flag: 'wx' });
      } catch (erreur) {
        if (erreur.code !== 'EEXIST') throw erreur;
        const existant = await fs.readFile(op.json);
        if (!existant.equals(jsonContenu)) throw new Error(`Un JSON différent existe déjà, rien n'est écrasé : ${op.json}`);
      }
    }
    let etat = 'fait';
    if (op.action === 'deplacer') {
      const source = await lireSiExiste(op.source);
      if (source !== null) {
        if (empreinte(source) !== op.sha256) throw new Error(`Source modifiée, conservée : ${op.source}`);
        // Copie seule : la source reste ; une relance sans l'option la retirera (destination vérifiée → « fait »).
        if (copieSeule) etat = 'copie';
        else await fs.rm(op.source);
      }
    }
    op.etat = etat;
    if (copieFaite) deja++;
    else faites++;
  }
  return { faites, deja };
}

/**
 * Applique le plan puis écrit le rapport (état final de chaque opération), même en cas d'échec.
 * Une erreur d'écriture du rapport ne masque jamais celle d'appliquer : les deux sont dites.
 */
export async function appliquerAvecRapport(plan, { ecrireRapport, ...options }) {
  let resultat = null;
  let erreurAppliquer = null;
  try {
    resultat = await appliquer(plan, options);
  } catch (erreur) {
    erreurAppliquer = erreur;
  }
  let erreurRapport = null;
  try {
    await ecrireRapport();
  } catch (erreur) {
    erreurRapport = erreur;
  }
  if (erreurAppliquer && erreurRapport) {
    throw new Error(`${erreurAppliquer.message}\nDe plus, le rapport n'a pas pu être écrit : ${erreurRapport.message}`, {
      cause: erreurAppliquer,
    });
  }
  if (erreurAppliquer) throw erreurAppliquer;
  if (erreurRapport) throw new Error(`Rangement fait, mais le rapport n'a pas pu être écrit : ${erreurRapport.message}`, { cause: erreurRapport });
  return resultat;
}

async function principal(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      manifeste: { type: 'string' },
      routage: { type: 'string' },
      descriptions: { type: 'string' },
      cible: { type: 'string' },
      rapport: { type: 'string' },
      appliquer: { type: 'boolean', default: false },
      'copie-seule': { type: 'boolean', default: false },
    },
  });
  const copieSeule = values['copie-seule'];
  for (const cle of ['manifeste', 'routage', 'descriptions', 'cible', 'rapport']) {
    if (!values[cle]) throw new Error(`Option manquante : --${cle}`);
  }
  const manifeste = JSON.parse(await fs.readFile(values.manifeste, 'utf8'));
  const routage = JSON.parse(await fs.readFile(values.routage, 'utf8'));
  const plan = await planifier({ manifeste, routage, descriptions: values.descriptions, cible: values.cible });
  await fs.mkdir(path.dirname(path.resolve(values.rapport)), { recursive: true });
  await fs.writeFile(values.rapport, `${JSON.stringify({ appliquer: values.appliquer, copieSeule, ...plan }, null, 2)}\n`);
  for (const r of plan.refus) console.error(`REFUS ${r.sha256} : ${r.raison}`);
  console.log(`${plan.operations.length} opération(s), ${plan.refus.length} refus ; rapport : ${values.rapport}`);
  console.log(JSON.stringify(plan.totaux));
  if (!values.appliquer) {
    console.log('Essai à blanc : rien n’a bougé (--appliquer pour ranger).');
    if (plan.refus.length > 0) process.exit(1);
    return;
  }
  const ecrireRapport = () => fs.writeFile(values.rapport, `${JSON.stringify({ appliquer: true, copieSeule, ...plan }, null, 2)}\n`);
  const r = await appliquerAvecRapport(plan, { ecrireRapport, copieSeule });
  console.log(`${r.faites} faite(s), ${r.deja} déjà en place.`);
  if (copieSeule) console.log('Copie seule : aucune source retirée (relancer sans --copie-seule pour retirer celles de a_trier).');
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  principal(process.argv.slice(2)).catch((erreur) => {
    console.error(erreur.message);
    process.exit(1);
  });
}
