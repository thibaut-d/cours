// Contrôle final de la base de sources : empreintes, doublons, JSON voisins, totaux (lecture seule).
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { validerDescription } from './contrat.mjs';

const EXTENSION_IMAGE = /\.(png|jpe?g|svg|crdownload)$/i;
const TEMPORAIRE = /^\..*\.tmp-[0-9a-f]+$/i;

const versSlash = (p) => p.replaceAll('\\', '/');

async function lister(cible) {
  const fichiers = [];
  async function parcourir(courant) {
    for (const element of await fs.readdir(courant, { withFileTypes: true })) {
      const complet = path.join(courant, element.name);
      const relatif = versSlash(path.relative(cible, complet));
      if (element.isDirectory()) {
        if (relatif === 'chatgpt-6e') continue;
        await parcourir(complet);
      } else if (element.isFile()) fichiers.push({ complet, relatif });
    }
  }
  try {
    await parcourir(cible);
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  return fichiers.sort((a, b) => a.relatif.localeCompare(b.relatif));
}

const sousDossier = (relatif, dossier) => relatif.startsWith(`${dossier}/`);

export async function controler({ manifeste, cible }) {
  const ecarts = [];
  const fichiers = await lister(cible);
  const images = [];
  const parSha = new Map(); // empreinte -> chemins relatifs des images
  for (const f of fichiers) {
    const nom = path.basename(f.relatif);
    if (TEMPORAIRE.test(nom)) {
      ecarts.push(`fichier temporaire resté en place : ${f.relatif}`);
      continue;
    }
    if (!EXTENSION_IMAGE.test(nom)) continue;
    if (sousDossier(f.relatif, 'a_trier')) {
      ecarts.push(`image restée dans a_trier : ${f.relatif}`);
    }
    const sha256 = createHash('sha256').update(await fs.readFile(f.complet)).digest('hex');
    const image = { ...f, sha256 };
    images.push(image);
    if (!parSha.has(sha256)) parSha.set(sha256, []);
    parSha.get(sha256).push(f.relatif);
  }

  // Chaque empreinte du manifeste (hors référence) a un emplacement rangé.
  const entrees = manifeste.entrees.filter((e) => e.origine !== 'reference');
  for (const e of entrees) {
    const rangee = (parSha.get(e.sha256) ?? []).some((p) => !sousDossier(p, 'a_trier'));
    if (!rangee) ecarts.push(`empreinte absente de la cible : ${e.sha256} (${e.nom})`);
  }

  // Sous cours/, aucune empreinte en double.
  const sousCours = images.filter((i) => sousDossier(i.relatif, 'cours'));
  const vues = new Map();
  for (const i of sousCours) {
    if (!vues.has(i.sha256)) vues.set(i.sha256, []);
    vues.get(i.sha256).push(i.relatif);
  }
  for (const [sha256, chemins] of vues) {
    if (chemins.length > 1) ecarts.push(`empreinte présente ${chemins.length} fois sous cours/ : ${sha256} (${chemins.join(', ')})`);
  }

  // Chaque image rangée (cours/, _hors-cours/) a un JSON voisin valide dont l'empreinte correspond.
  const rangees = images.filter((i) => sousDossier(i.relatif, 'cours') || sousDossier(i.relatif, '_hors-cours'));
  for (const i of rangees) {
    const json = `${i.complet.slice(0, i.complet.length - path.extname(i.complet).length)}.json`;
    let objet;
    try {
      objet = JSON.parse(await fs.readFile(json, 'utf8'));
    } catch {
      ecarts.push(`JSON voisin absent ou illisible : ${i.relatif}`);
      continue;
    }
    const v = validerDescription(objet);
    if (!v.ok) ecarts.push(`JSON voisin invalide : ${versSlash(path.relative(cible, json))} (${v.erreurs.join(' ; ')})`);
    else if (objet.sha256 !== i.sha256) ecarts.push(`JSON voisin d'une autre image (empreinte différente) : ${versSlash(path.relative(cible, json))}`);
  }

  const compter = (dossier) => images.filter((i) => sousDossier(i.relatif, dossier)).length;
  const totaux = {
    entree: entrees.length,
    ranges: compter('cours') + compter('_hors-cours'),
    aClasser: compter('_a-classer'),
    horsCours: compter('_hors-cours'),
    doublons: compter('_doublons-exacts'),
  };
  // Réconciliation : les entrées qui ne sont pas des doublons (doublonDe nul) sont rangées ou à classer ;
  // les entrées marquées doublon sont dans _doublons-exacts.
  const nbDoublons = entrees.filter((e) => e.doublonDe).length;
  const nbOriginaux = entrees.length - nbDoublons;
  if (totaux.ranges + totaux.aClasser !== nbOriginaux) {
    ecarts.push(`totaux non réconciliés : ${nbOriginaux} entrée(s) non doublon, mais ${totaux.ranges} rangée(s) + ${totaux.aClasser} à classer`);
  }
  if (totaux.doublons !== nbDoublons) {
    ecarts.push(`totaux non réconciliés : ${nbDoublons} entrée(s) doublon, mais ${totaux.doublons} image(s) dans _doublons-exacts`);
  }
  return { ok: ecarts.length === 0, ecarts, totaux, base: 'entrées sans doublonDe = rangées + à classer ; entrées avec doublonDe = _doublons-exacts' };
}

async function principal(argv) {
  const { values } = parseArgs({ args: argv, options: { manifeste: { type: 'string' }, cible: { type: 'string' }, rapport: { type: 'string' } } });
  for (const cle of ['manifeste', 'cible']) if (!values[cle]) throw new Error(`Option manquante : --${cle}`);
  const manifeste = JSON.parse(await fs.readFile(values.manifeste, 'utf8'));
  const resultat = await controler({ manifeste, cible: values.cible });
  if (values.rapport) {
    await fs.mkdir(path.dirname(values.rapport), { recursive: true });
    await fs.writeFile(values.rapport, `${JSON.stringify(resultat, null, 2)}\n`);
  }
  for (const e of resultat.ecarts) console.error(`ÉCART ${e}`);
  console.log(`Base de réconciliation : ${resultat.base}`);
  console.log(`${resultat.ok ? 'OK' : 'ÉCHEC'} : ${JSON.stringify(resultat.totaux)}`);
  if (!resultat.ok) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  principal(process.argv.slice(2)).catch((erreur) => {
    console.error(erreur.message);
    process.exit(1);
  });
}
