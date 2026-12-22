// Contrôle le programme du parcours de simulation et régénère ses documents.
//   node scripts/parcours-simulation.mjs              contrôle puis écrit syllabus.md, graphe.md, competences.md, simulations.md
//   node scripts/parcours-simulation.mjs --verifier   contrôle seulement, échoue si un document est périmé
// Une leçon déclare ce qu'elle enseigne et ce qu'elle utilise : ses prérequis en sont déduits, jamais saisis.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'yaml';

const racine = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const dossier = join(racine, 'docs/superpowers/specs/2026-12-22-simulation');

export const NIVEAUX = { appui: 'mise à niveau', tronc: 'tronc commun', specialisation: 'spécialisation', avance: 'avancé' };
const RANGS = Object.keys(NIVEAUX);
export const GABARITS = {
  courbes: 'Une ou plusieurs courbes, avec axes, unités et légende ; modèle exact et calcul superposés.',
  'champ-1d': 'Un profil le long d’une ligne qui évolue dans le temps, avec lecture, pause et pas à pas.',
  'champ-2d': 'Une carte de couleurs, des lignes de niveau ou des flèches, avec un point à déplacer.',
  'plan-de-phase': 'Des trajectoires dans l’espace des états, avec un point de départ à placer.',
  convergence: 'L’erreur contre le pas, le coût ou l’itération, en échelles logarithmiques, avec la pente lue.',
  tirages: 'Un histogramme ou un nuage qui se remplit, à graine fixée et relançable.',
  matrice: 'Une grille de nombres ou l’image d’un carré, avec coefficients à changer.',
  comparateur: 'Deux ou trois résultats côte à côte, pour un choix parmi quelques options.',
  evenements: 'Une frise d’événements, une file ou une route, avancée événement par événement.',
  image: 'Une petite image synthétique avant, après, et la différence.',
  particules: 'Quelques centaines de points en interaction, avec leurs grandeurs moyennes.',
};
export const FILS = {
  piece: 'La pièce chauffée et son mur', oscillateur: 'L’oscillateur', ballon: 'Le ballon', guichet: 'Le guichet',
};

const liste = (texte, separateur = ',') => (texte ?? '').split(separateur).map((s) => s.trim()).filter(Boolean);

export function lire(
  texte = readFileSync(join(dossier, 'programme.yaml'), 'utf8'),
  objectifs = parse(readFileSync(join(dossier, 'objectifs.yaml'), 'utf8')),
) {
  const brut = parse(texte);
  return {
    ...brut,
    entree: liste(brut.entree),
    lecons: brut.lecons.map((l) => ({
      ...l,
      partie: l.id.replace(/\d+$/, ''),
      chapitres: liste(l.chapitres, '|'),
      objectifs: liste(objectifs[l.id], '|'),
      enseigne: liste(l.enseigne),
      utilise: liste(l.utilise),
      appuis: liste(l.appuis),
      simulation: liste(l.simulation, '|'),
    })),
  };
}

/** Rang de chaque leçon et leçon qui enseigne chaque notion. */
function reperer(programme) {
  const rang = new Map(programme.lecons.map((l, i) => [l.id, i]));
  const source = new Map();
  for (const l of programme.lecons) for (const n of l.enseigne) if (!source.has(n)) source.set(n, l);
  return { rang, source };
}

/** Prérequis de chaque leçon : directs, complets (récursifs), et directs sans ceux qu'un autre entraîne déjà. */
export function prerequis(programme) {
  const { source } = reperer(programme);
  const directs = new Map(programme.lecons.map((l) => [
    l.id, new Set(l.utilise.map((n) => source.get(n)?.id).filter((id) => id && id !== l.id)),
  ]));
  const complets = new Map();
  const parcourir = (id, chemin) => {
    if (chemin.includes(id)) throw new Error(`cycle : ${[...chemin, id].join(' → ')}`);
    if (complets.has(id)) return complets.get(id);
    const tous = new Set();
    for (const p of directs.get(id)) {
      tous.add(p);
      for (const q of parcourir(p, [...chemin, id])) tous.add(q);
    }
    complets.set(id, tous);
    return tous;
  };
  for (const l of programme.lecons) parcourir(l.id, []);
  const reduits = new Map([...directs].map(([id, ps]) => [
    id, [...ps].filter((p) => ![...ps].some((q) => q !== p && complets.get(q).has(p))),
  ]));
  return { directs, complets, reduits };
}

export function controler(programme) {
  const erreurs = [];
  const { rang, source } = reperer(programme);
  const vus = { id: new Set(), slug: new Set() };
  for (const l of programme.lecons) {
    for (const champ of ['id', 'slug']) {
      if (vus[champ].has(l[champ])) erreurs.push(`${l.id} : ${champ} « ${l[champ]} » en double`);
      vus[champ].add(l[champ]);
    }
    for (const champ of ['titre', 'question', 'objectif', 'heures']) if (!l[champ]) erreurs.push(`${l.id} : ${champ} manquant`);
    if (!programme.parties[l.partie]) erreurs.push(`${l.id} : partie inconnue`);
    if (!RANGS.includes(l.niveau)) erreurs.push(`${l.id} : niveau inconnu « ${l.niveau} »`);
    if (l.chapitres.length < 3) erreurs.push(`${l.id} : moins de trois chapitres`);
    if (l.objectifs.length !== l.chapitres.length) erreurs.push(`${l.id} : ${l.objectifs.length} objectifs pour ${l.chapitres.length} chapitres`);
    if (l.simulation.length !== 3 || !GABARITS[l.simulation[0]]) erreurs.push(`${l.id} : simulation mal décrite`);
    if (l.fil && !FILS[l.fil]) erreurs.push(`${l.id} : fil inconnu « ${l.fil} »`);
    if (l.enseigne.length === 0 && l.partie !== 'J') erreurs.push(`${l.id} : n’enseigne aucune notion`);
    for (const a of l.appuis) if (!existsSync(join(racine, 'contenu', a, 'lecon.yaml'))) erreurs.push(`${l.id} : appui introuvable « ${a} »`);
    for (const n of l.enseigne) {
      if (source.get(n) !== l) erreurs.push(`${l.id} : « ${n} » déjà enseigné en ${source.get(n).id}`);
      if (programme.entree.includes(n)) erreurs.push(`${l.id} : « ${n} » est déjà supposé à l’entrée`);
    }
    for (const n of l.utilise) {
      if (programme.entree.includes(n)) continue;
      const s = source.get(n);
      if (!s) erreurs.push(`${l.id} : utilise « ${n} », jamais enseigné`);
      else if (rang.get(s.id) >= rang.get(l.id)) erreurs.push(`${l.id} : utilise « ${n} », enseigné seulement en ${s.id}`);
      else if (RANGS.indexOf(s.niveau) > RANGS.indexOf(l.niveau)) erreurs.push(`${l.id} (${l.niveau}) dépend de ${s.id} (${s.niveau}) par « ${n} »`);
    }
  }
  for (const [partie, items] of Object.entries(programme.mission))
    for (const [intitule, notions] of Object.entries(items))
      for (const n of liste(notions)) if (!source.has(n)) erreurs.push(`mission ${partie}, ${intitule} : « ${n} » jamais enseigné`);
  for (const i of programme.itineraires)
    if (i.vise !== 'tronc') for (const id of liste(i.vise)) if (!rang.has(id)) erreurs.push(`itinéraire ${i.nom} : leçon inconnue ${id}`);
  const vague = new Map();
  programme.vagues.forEach((v, i) => {
    for (const id of liste(v.lecons)) {
      if (!rang.has(id)) erreurs.push(`vague ${v.nom} : leçon inconnue ${id}`);
      if (vague.has(id)) erreurs.push(`vague ${v.nom} : ${id} déjà placée`);
      vague.set(id, i);
    }
  });
  for (const l of programme.lecons) {
    if (!vague.has(l.id)) erreurs.push(`${l.id} : dans aucune vague de production`);
    // La première vague est le pilote : elle essaie une leçon difficile avant ses prérequis.
    else if (vague.get(l.id) > 0) for (const n of l.utilise) {
      const s = source.get(n);
      if (s && vague.get(s.id) > vague.get(l.id)) erreurs.push(`${l.id} : produite avant son prérequis ${s.id}`);
    }
  }
  if (erreurs.length === 0) try { prerequis(programme); } catch (e) { erreurs.push(e.message); }
  return erreurs;
}

/** Leçons d'un itinéraire, prérequis compris, dans l'ordre du programme. */
export function etapes(programme, itineraire) {
  const { complets } = prerequis(programme);
  const vises = itineraire.vise === 'tronc'
    ? programme.lecons.filter((l) => l.niveau === 'tronc').map((l) => l.id)
    : liste(itineraire.vise);
  const ids = new Set(vises.flatMap((id) => [id, ...complets.get(id)]));
  return programme.lecons.filter((l) => ids.has(l.id));
}

const heures = (lecons) => lecons.reduce((s, l) => s + l.heures, 0);
const AVIS = '<!-- Produit par scripts/parcours-simulation.mjs depuis programme.yaml : ne pas modifier à la main. -->\n\n';

// Les notions s'écrivent sans accent dans programme.yaml ; cette liste leur rend leur orthographe à l'affichage.
const ORTHOGRAPHE = new Map(`
aléatoire aléatoires arrêt étrange évolutionnaire événement bibliothèque capabilité capacité
caractéristique carrés célérité chaîne cinématique cinétique codée compensée complexité composée comprimée contrôle
convexité corrélation autocorrélation coût crédibilité critère critères décentré décision décomposition déconvolution
définie déformation dégénérescence densité dépassement dérivation dérive dérivée désaliasage détection déterminant
déterministe développement différence différentiable différentiation différentielle discrète discrets données dualité
écart échange échantillon échantillonnage échéancier échelle égalité élargie élasticité électrique électromagnétique
éléments élimination énergie entière épistémique équation équations équilibrage équilibre espérance étalement étalonnage
état étendue évaluation exécution expérience expériences expérimental fenêtrage fidélité filtrée fréquence
générateur généralisation géométrique hiérarchie hiérarchisation homogénéisation homogénéité hypothèse identifiabilité
identité incompressibilité indépendance indépendant inférence intérieur intégrale intégrateur interférence itératif
itérative itérée linéaire linéarisation linéarité localité malédiction manufacturée mécanique mécaniste mémoire
méthode modèle modèles moléculaire multirésolution multivariée numérique numériques observabilité opérateur opérateurs
optimalité orthogonalité parallèle paramètre paramètres partielle pénalité période phénomène polynôme portabilité
préconditionneur prédiction prédictive préférentiel précision prévision priorité probabilité problème quantité
récursivité récursifs réduction réduit réduite rééchantillonnage référence région règle régression régularisation
rentabilité répartition répétabilité réplications réponse représentation reproductibilité réseau résidu résistance
résolution résonance rétroaction rétroprojection rétropropagation schéma sécante sensibilité séparation série stabilité
sténopé symétrique système température théorème tolérance traçabilité traînée transformée transposée trigonométrique
antithétiques bayésienne commandabilité conjugué continuité émergence intégration magnétique pôle posé réciproque
simulé singulière supervisé trapèzes zéro tronquée unicité unité validité vérification viscosité
Amdahl Arnoldi Barnes Bayes Biot Bode Carlo Cauchy Cholesky Crank Dirac Euler Fisher Fokker Fourier Galerkin
Gauss Gibbs Godunov Gustafson Hastings Hooke Hut Itô Jacobi Kalman Kirchhoff Krylov Kutta Lagrange Lanczos Langevin
Laplace Lax Levenberg Little Lucy Lyapunov Markov Marquardt Maruyama Maxwell Metropolis Milstein Mises Monte Morris Navier
Neumann Newton Nicolson Ohm Pareto Parseval Planck Poisson Radon Rayleigh Reynolds Richardson Riemann Runge Seidel
Shannon Simpson Sobol Stokes Student Taylor Tchebychev Tikhonov Verlet Wiener Python NumPy SciPy Numba OpenMP DeepONet
ACP ADMM AIC ARX BDF BIC CFL CUDA DMD EDP EKF FFT FIR GMRES GPU IEEE IIR ISTA KKT LQR LU MAP MPI PID PINN POD QR RC RLC SI
SIMD SINDy SVD UKF L1 3D 4D Var
`.trim().split(/\s+/).map((mot) => [mot.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(), mot]));

const PAIRES = new RegExp([
  'Barnes Hut', 'Crank Nicolson', 'Euler Maruyama', 'Fokker Planck', 'Gauss Newton', 'Gauss Seidel', 'Levenberg Marquardt',
  'Metropolis Hastings', 'Navier Stokes', 'Richardson Lucy', 'Runge Kutta', 'hyper réduction', 'pseudo inverse',
  'pseudo aléatoire', 'quasi Newton', 'saute mouton', 'signal bruit',
].join('|'), 'g');

export function notion(n) {
  return n.split('-').map((mot) => ORTHOGRAPHE.get(mot) ?? mot).join(' ')
    .replace(/\b([dl]) (?=[\p{L}])/gu, '$1’')
    .replace(/\ba (?!priori|posteriori)/g, 'à ')
    .replace('Monte Carlo', 'Monte-Carlo').replace('khi deux', 'khi-deux').replace(PAIRES, (paire) => paire.replace(' ', '-')).replace(/([34]D) Var/i, '$1-Var')
    .replace('gage rr', 'Gage R&R').replace('non structure', 'non structuré').replace('file mm1', 'file M/M/1').replace('file mmc', 'file M/M/c')
    .replace('langage c cpp', 'langage C++').replace('Python cpp', 'Python et C++').replace('notation grand o', 'notation O')
    .replace('théorème pi', 'théorème Pi').replace('à stabilité', 'A-stabilité').replace('en z', 'en Z');
}

function syllabus(p) {
  const { reduits } = prerequis(p);
  const parNiveau = RANGS.map((n) => p.lecons.filter((l) => l.niveau === n));
  let s = `${AVIS}# Syllabus du parcours de simulation\n\n[Conception](README.md). Durées estimées : lecture, manipulations et exercices.\n\n## Volume\n\n| Niveau | Leçons | Heures |\n| --- | ---: | ---: |\n`;
  RANGS.forEach((n, i) => { s += `| ${NIVEAUX[n]} | ${parNiveau[i].length} | ${heures(parNiveau[i])} |\n`; });
  s += `| **total** | **${p.lecons.length}** | **${heures(p.lecons)}** |\n\n## Itinéraires\n\nChaque itinéraire contient déjà tous ses prérequis. « En plus du tronc » compte les leçons hors tronc commun et mise à niveau.\n\n| Itinéraire | Pour | Leçons | Heures | En plus du tronc |\n| --- | --- | ---: | ---: | ---: |\n`;
  const detail = p.itineraires.map((i) => ({ ...i, lecons: etapes(p, i) }));
  for (const i of detail) {
    const plus = i.lecons.filter((l) => RANGS.indexOf(l.niveau) > 1);
    s += `| ${i.nom} | ${i.pour} | ${i.lecons.length} | ${heures(i.lecons)} | ${heures(plus)} h |\n`;
  }
  s += '\nLeçons de chaque itinéraire, dans l’ordre :\n\n';
  for (const i of detail) s += `- **${i.nom}** : ${i.lecons.map((l) => l.id).join(', ')}\n`;
  s += '\n## Vagues de production\n\nHors pilote, aucune leçon n’est produite avant ses prérequis.\n\n| Vague | Leçons | Nombre | Heures d’étude |\n| --- | --- | ---: | ---: |\n';
  for (const v of p.vagues) {
    const ls = p.lecons.filter((l) => liste(v.lecons).includes(l.id));
    s += `| ${v.nom} | ${ls.map((l) => l.id).join(', ')} | ${ls.length} | ${heures(ls)} |\n`;
  }
  for (const [code, nom] of Object.entries(p.parties)) {
    s += `\n## ${code} · ${nom}\n`;
    for (const l of p.lecons.filter((x) => x.partie === code)) {
      const [gabarit, regle, predit] = l.simulation;
      let chapitres = '';
      s += `\n### ${l.id} · ${l.titre}\n\n`;
      s += `**${NIVEAUX[l.niveau]}, ${l.heures} h**, \`${l.slug}\`. ${l.question}\n\n`;
      s += `- **Objectif** : ${l.objectif}\n`;
      l.chapitres.forEach((c, n) => { chapitres += `${n + 1}. **${c}** : ${l.objectifs[n]}\n`; });
      s += `- **Prérequis** : ${reduits.get(l.id).join(', ') || 'aucun'}\n`;
      if (l.enseigne.length) s += `- **Notions enseignées** : ${l.enseigne.map(notion).join(', ')}\n`;
      s += `- **À manipuler** (${gabarit}) : régler ${regle} ; prédire ${predit}\n`;
      if (l.appuis.length) s += `- **Leçons du site à relier** : ${l.appuis.map((a) => `[${a.split('/').pop()}](../../../../contenu/${a}/lecon.yaml)`).join(', ')}\n`;
      s += `\nChapitres et objectifs :\n\n${chapitres}`;
    }
  }
  return s;
}

function graphe(p) {
  const { complets, reduits } = prerequis(p);
  const parId = new Map(p.lecons.map((l) => [l.id, l]));
  const liens = new Map();
  for (const l of p.lecons) for (const q of reduits.get(l.id)) {
    const a = parId.get(q).partie;
    if (a !== l.partie) liens.set(`${a}>${l.partie}`, (liens.get(`${a}>${l.partie}`) ?? 0) + 1);
  }
  let s = `${AVIS}# Graphe des prérequis\n\n[Conception](README.md). Une flèche va du prérequis vers la leçon. Un prérequis déjà entraîné par un autre n’est pas redessiné.\n\n## Entre les parties\n\nLe nombre compte les liens entre leçons. Les liens isolés sont omis ici et figurent dans le tableau.\n\n\`\`\`mermaid\nflowchart TD\n`;
  for (const [code, nom] of Object.entries(p.parties)) s += `  ${code}["${nom}"]\n`;
  for (const [cle, n] of liens) if (n > 1) s += `  ${cle.replace('>', ` -->|${n}| `)}\n`;
  s += '```\n\n## Dans le tronc commun\n\n```mermaid\nflowchart LR\n';
  const tronc = p.lecons.filter((l) => RANGS.indexOf(l.niveau) < 2 && l.partie !== 'J');
  for (const l of tronc) s += `  ${l.id}["${l.id} ${l.titre}"]\n`;
  for (const l of tronc) for (const q of reduits.get(l.id)) s += `  ${q} --> ${l.id}\n`;
  s += '```\n\n## Toutes les leçons\n\n« Au total » compte tous les prérequis, récursivement.\n\n| Leçon | Prérequis directs | Au total | Ouvre vers |\n| --- | --- | ---: | --- |\n';
  for (const l of p.lecons) {
    const suites = p.lecons.filter((x) => reduits.get(x.id).includes(l.id)).map((x) => x.id);
    s += `| ${l.id} ${l.titre} | ${reduits.get(l.id).join(', ') || '—'} | ${complets.get(l.id).size} | ${suites.join(', ') || '—'} |\n`;
  }
  return s;
}

function competences(p) {
  const { source } = reperer(p);
  const usages = new Map();
  for (const l of p.lecons) for (const n of l.utilise) usages.set(n, [...(usages.get(n) ?? []), l.id]);
  const total = p.lecons.reduce((s, l) => s + l.enseigne.length, 0);
  let s = `${AVIS}# Référentiel de compétences\n\n[Conception](README.md). ${total} notions, chacune enseignée dans une seule leçon et réutilisée ailleurs.\n\n## Couverture du programme demandé\n`;
  for (const [partie, items] of Object.entries(p.mission)) {
    s += `\n### ${partie}\n\n| Demandé | Où |\n| --- | --- |\n`;
    for (const [intitule, notions] of Object.entries(items)) s += `| ${intitule} | ${[...new Set(liste(notions).map((n) => source.get(n).id))].join(', ')} |\n`;
  }
  s += '\n## Savoir-faire par leçon\n\n| Leçon | À la fin, l’apprenant sait |\n| --- | --- |\n';
  for (const l of p.lecons) s += `| ${l.id} ${l.titre} | ${l.objectif} |\n`;
  s += '\n## Index des notions\n\n| Notion | Enseignée en | Réutilisée en |\n| --- | --- | --- |\n';
  const toutes = [...source.keys()].sort((a, b) => a.localeCompare(b, 'fr'));
  for (const n of toutes) s += `| ${notion(n)} | ${source.get(n).id} | ${(usages.get(n) ?? []).join(', ') || '—'} |\n`;
  return s;
}

function simulations(p) {
  let s = `${AVIS}# Inventaire des simulations\n\n[Conception](README.md). ${p.lecons.length} simulations, une par leçon au moins, servies par ${Object.keys(GABARITS).length} gabarits réutilisables. Le lecteur prédit toujours avant de lancer.\n\n## Gabarits\n\n| Gabarit | Ce qu’il dessine | Simulations | Dont tronc et mise à niveau |\n| --- | --- | ---: | ---: |\n`;
  const de = (g) => p.lecons.filter((l) => l.simulation[0] === g);
  const ordre = Object.keys(GABARITS).sort((a, b) => de(b).length - de(a).length);
  for (const g of ordre) s += `| ${g} | ${GABARITS[g]} | ${de(g).length} | ${de(g).filter((l) => RANGS.indexOf(l.niveau) < 2).length} |\n`;
  s += '\n## Cas suivis d’une leçon à l’autre\n\n| Cas | Leçons |\n| --- | --- |\n';
  for (const [fil, nom] of Object.entries(FILS)) s += `| ${nom} | ${p.lecons.filter((l) => l.fil === fil).map((l) => l.id).join(', ')} |\n`;
  for (const g of ordre) {
    s += `\n## ${g}\n\n| Leçon | On règle | On prédit |\n| --- | --- | --- |\n`;
    for (const l of de(g)) s += `| ${l.id} ${l.titre} | ${l.simulation[1]} | ${l.simulation[2]} |\n`;
  }
  return s;
}

export function documents(programme) {
  return { 'syllabus.md': syllabus(programme), 'graphe.md': graphe(programme), 'competences.md': competences(programme), 'simulations.md': simulations(programme) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const programme = lire();
  const erreurs = controler(programme);
  if (erreurs.length === 0) {
    for (const [nom, contenu] of Object.entries(documents(programme))) {
      const chemin = join(dossier, nom);
      const ancien = existsSync(chemin) ? readFileSync(chemin, 'utf8').replaceAll('\r\n', '\n') : '';
      if (ancien === contenu) continue;
      if (process.argv.includes('--verifier')) erreurs.push(`${nom} est périmé : relancer le script sans --verifier`);
      else writeFileSync(chemin, contenu);
    }
  }
  if (erreurs.length) {
    console.error(erreurs.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`${programme.lecons.length} leçons, ${heures(programme.lecons)} h, prérequis complets et sans cycle.`);
  }
}
