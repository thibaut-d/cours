// Index par cours : INDEX.md généré à partir des JSON rangés (conception § 5 et § 7).
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const cellule = (texte) => String(texte ?? '').replaceAll('|', '\\|').replace(/\s*\n\s*/g, ' ');

async function listerJson(dossier) {
  const trouves = [];
  async function parcourir(courant, relatif) {
    for (const element of await fs.readdir(courant, { withFileTypes: true })) {
      const complet = path.join(courant, element.name);
      if (element.isDirectory()) {
        if (element.name !== 'notes') await parcourir(complet, [...relatif, element.name]);
      } else if (element.isFile() && element.name.endsWith('.json') && !element.name.startsWith('.')) {
        trouves.push({ complet, dossierParent: relatif[0] ?? '' });
      }
    }
  }
  await parcourir(dossier, []);
  return trouves.sort((a, b) => a.complet.localeCompare(b.complet));
}

async function listerFichiers(dossierCours, sousDossier) {
  try {
    const elements = await fs.readdir(path.join(dossierCours, sousDossier), { withFileTypes: true });
    return elements.filter((e) => e.isFile()).map((e) => e.name).sort();
  } catch {
    return [];
  }
}

function ligneFiche({ objet, dossierParent, nom }) {
  const r = objet.rangement ?? {};
  const retenue = r.retenue === true;
  return {
    rang: r.rang_version ?? null,
    nom,
    cellules: [
      r.rang_version ?? '—',
      objet.date_generation ?? 'sans date',
      r.serie ?? dossierParent ?? '',
      objet.contenu?.titre || objet.description || objet.fichier_origine || '',
      objet.qualite?.lisibilite ?? '',
      retenue ? '**oui**' : 'non',
      r.raison ?? '',
    ].map((c, i) => (i === 5 ? c : cellule(c))),
  };
}

function tableau(lignes) {
  const tri = [...lignes].sort((a, b) => (a.rang ?? Infinity) - (b.rang ?? Infinity) || a.nom.localeCompare(b.nom));
  return [
    '| Rang | Date | Série | Titre | Lisibilité | Retenue | Raison |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...tri.map((l) => `| ${l.cellules.join(' | ')} |`),
  ];
}

function totaux(titre, compteur) {
  const entrees = [...compteur.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  return [`### ${titre}`, '', ...entrees.map(([cle, n]) => `- ${cle} : ${n}`), ''];
}

/** Construit le Markdown de l'index d'un dossier de cours. */
export async function ecrireIndex(dossierCours) {
  const titreCours = path.basename(path.resolve(dossierCours));
  const fiches = [];
  for (const { complet, dossierParent } of await listerJson(dossierCours)) {
    let objet;
    try {
      objet = JSON.parse(await fs.readFile(complet, 'utf8'));
    } catch (e) {
      throw new Error(`JSON illisible : ${complet} (${e.message})`);
    }
    if (!objet || typeof objet.sha256 !== 'string' || typeof objet.nature !== 'string') continue;
    fiches.push({ objet, dossierParent, nom: path.basename(complet) });
  }
  const parSerie = new Map();
  const parNature = new Map();
  const groupes = new Map();
  for (const f of fiches) {
    const serie = f.objet.rangement?.serie ?? f.dossierParent ?? '(sans série)';
    parSerie.set(serie || '(sans série)', (parSerie.get(serie || '(sans série)') ?? 0) + 1);
    const nature = f.objet.nature ?? '(inconnue)';
    parNature.set(nature, (parNature.get(nature) ?? 0) + 1);
    const groupe = f.objet.rangement?.groupe_versions ?? '';
    if (!groupes.has(groupe)) groupes.set(groupe, []);
    groupes.get(groupe).push(ligneFiche(f));
  }

  const sortie = [
    '<!-- Fichier généré : ne pas modifier à la main (réécrit par scripts/sources/index-cours.mjs). -->',
    '',
    `# Cours : ${titreCours}`,
    '',
    `${fiches.length} fiche(s) décrite(s).`,
    '',
    ...totaux('Par série', parSerie),
    ...totaux('Par nature', parNature),
  ];
  const nomsGroupes = [...groupes.keys()].filter((g) => g !== '').sort((a, b) => a.localeCompare(b));
  for (const groupe of nomsGroupes) sortie.push(`## Groupe : ${cellule(groupe)}`, '', ...tableau(groupes.get(groupe)), '');
  if (groupes.has('')) sortie.push('## Fiches sans groupe', '', ...tableau(groupes.get('')), '');
  const complets = await listerFichiers(dossierCours, 'complet');
  if (complets.length > 0) sortie.push('## Cours complets', '', ...complets.map((n) => `- ${n}`), '');
  const notes = await listerFichiers(dossierCours, 'notes');
  if (notes.length > 0) sortie.push('## Notes', '', ...notes.map((n) => `- ${n}`), '');
  return sortie.join('\n');
}

async function principal(argv) {
  const { values } = parseArgs({ args: argv, options: { cible: { type: 'string' } } });
  if (!values.cible) throw new Error('Option manquante : --cible');
  const dossierCours = path.join(values.cible, 'cours');
  const cours = (await fs.readdir(dossierCours, { withFileTypes: true })).filter((e) => e.isDirectory());
  for (const c of cours) {
    const dossier = path.join(dossierCours, c.name);
    await fs.writeFile(path.join(dossier, 'INDEX.md'), await ecrireIndex(dossier));
    console.log(`INDEX.md écrit : ${c.name}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  principal(process.argv.slice(2)).catch((erreur) => {
    console.error(erreur.message);
    process.exit(1);
  });
}
