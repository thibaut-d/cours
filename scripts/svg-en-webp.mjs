// Contrôle et convertit en WebP les schémas SVG dessinés à la main pour une leçon.
//   node scripts/svg-en-webp.mjs <dossier-de-la-leçon>
//     pour chaque <leçon>/schemas/NN-mot.svg, vérifie les règles des schémas puis écrit <leçon>/NN-mot.webp
//     (1600 × 1200, qualité 90). Les défauts sont affichés ; s'il y en a un, aucun fichier n'est écrit pour le
//     SVG fautif et la commande sort en code 1.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const TAILLE_MIN_POLICE = 28;
const TEXTES_MAX = 10;

/** Éléments `<rect>` ou autre balise ouvrante : premier élément enfant de <svg> (hors commentaires, <defs> compris). */
function premierElement(svg) {
  const sansCommentaires = svg.replace(/<!--[\s\S]*?-->/g, '');
  const ouvertureSvg = sansCommentaires.match(/<svg\b[^>]*>/i);
  if (!ouvertureSvg) return null;
  const reste = sansCommentaires.slice(ouvertureSvg.index + ouvertureSvg[0].length);
  return reste.match(/<([a-zA-Z][\w:-]*)\b[^>]*>/);
}

const attribut = (balise, nom) => balise.match(new RegExp(`\\s${nom}\\s*=\\s*["']([^"']*)["']`, 'i'))?.[1];

/** Vrai si la valeur désigne zéro (absente, « 0 », « 0px »). */
const estZero = (v) => v === undefined || /^0+(\.0+)?(px)?$/.test(v.trim());

/** Vrai si la valeur vaut `n` (« 800 » ou « 800px »). */
const vaut = (v, n) => v !== undefined && Number.parseFloat(v) === n && /^[\d.]+(px)?$/.test(v.trim());

/** Défauts d'un SVG selon « Règles des schémas SVG » ; tableau vide si conforme. */
export function controlerSvg(svg) {
  const defauts = [];

  const ouvertureSvg = svg.match(/<svg\b[^>]*>/i);
  const viewBox = ouvertureSvg ? attribut(ouvertureSvg[0], 'viewBox') : undefined;
  if (!viewBox || viewBox.trim().split(/[\s,]+/).join(' ') !== '0 0 800 600')
    defauts.push(`viewBox attendu « 0 0 800 600 », trouvé « ${viewBox ?? 'aucun'} »`);

  const premier = premierElement(svg);
  const balise = premier?.[0] ?? '';
  const fond = attribut(balise, 'fill')?.trim().toLowerCase();
  const rectBlancPleinCadre =
    premier?.[1].toLowerCase() === 'rect' &&
    estZero(attribut(balise, 'x')) &&
    estZero(attribut(balise, 'y')) &&
    vaut(attribut(balise, 'width'), 800) &&
    vaut(attribut(balise, 'height'), 600) &&
    ['#fff', '#ffffff', 'white'].includes(fond);
  if (!rectBlancPleinCadre) defauts.push('le premier élément doit être un <rect> blanc plein cadre (800 × 600)');

  const petites = new Set();
  for (const m of svg.matchAll(/font-size\s*[=:]\s*["']?\s*([\d.]+)/gi))
    if (Number.parseFloat(m[1]) < TAILLE_MIN_POLICE) petites.add(m[1]);
  for (const taille of petites) defauts.push(`font-size ${taille} inférieur à ${TAILLE_MIN_POLICE}`);

  const nbTextes = (svg.match(/<text\b/gi) ?? []).length;
  if (nbTextes > TEXTES_MAX) defauts.push(`${nbTextes} éléments <text> (au plus ${TEXTES_MAX})`);

  if (/<image\b/i.test(svg)) defauts.push('élément <image> interdit');
  if (/<foreignObject\b/i.test(svg)) defauts.push('élément <foreignObject> interdit');

  return defauts;
}

/**
 * `…/L/schemas/03-runtime.svg` → `…/L/03-runtime.webp` (séparateurs POSIX ou Windows conservés ; `schemas/x.svg`
 * relatif donne `x.webp`). Erreur si le chemin n'a pas la forme attendue : on n'écrit jamais sur le SVG.
 */
export function nomWebp(cheminSvg) {
  const webp = cheminSvg.replace(/(^|[\\/])schemas[\\/]([^\\/]+)\.svg$/i, '$1$2.webp');
  if (webp === cheminSvg) throw new Error(`chemin inattendu (attendu : …/schemas/NN-mot.svg) : ${cheminSvg}`);
  return webp;
}

/** WebP 1600 × 1200 du SVG (rastérisé à 2 × la taille du viewBox), qualité 90. */
export async function convertirSvg(svg) {
  return sharp(Buffer.from(svg), { density: 144 }).resize(1600, 1200).webp({ quality: 90 }).toBuffer();
}

async function convertirDossier(dossierLecon) {
  dossierLecon = path.resolve(dossierLecon);
  const dossierSchemas = path.join(dossierLecon, 'schemas');
  const fichiers = fs.existsSync(dossierSchemas) ? fs.readdirSync(dossierSchemas).filter((f) => /\.svg$/i.test(f)).sort() : [];
  if (fichiers.length === 0) {
    console.error(`aucun schéma dans ${dossierSchemas}`);
    return 1;
  }
  // Refuser avant d'écrire quoi que ce soit : une sortie égale à une entrée écraserait un SVG source.
  const entrees = fichiers.map((f) => path.join(dossierSchemas, f));
  for (const chemin of entrees) {
    const sortie = nomWebp(chemin);
    if (entrees.some((e) => path.resolve(e) === path.resolve(sortie))) {
      console.error(`refusé : la sortie ${sortie} est un fichier d'entrée`);
      return 1;
    }
  }
  let fautifs = 0;
  for (const f of fichiers) {
    const chemin = path.join(dossierSchemas, f);
    const svg = fs.readFileSync(chemin, 'utf8');
    const defauts = controlerSvg(svg);
    if (defauts.length > 0) {
      fautifs++;
      for (const d of defauts) console.error(`${f} : ${d}`);
      continue;
    }
    const sortie = nomWebp(chemin);
    fs.writeFileSync(sortie, await convertirSvg(svg));
    console.log(`converti : ${path.basename(sortie)}`);
  }
  return fautifs > 0 ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  if (process.argv.length !== 3) {
    console.error('Usage : node scripts/svg-en-webp.mjs <dossier-de-la-leçon>');
    process.exit(1);
  }
  process.exit(await convertirDossier(process.argv[2]));
}
