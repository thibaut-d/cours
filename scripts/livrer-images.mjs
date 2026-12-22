// Commande et livre les images générées d'une leçon.
//   node scripts/livrer-images.mjs --consigne <dossier-de-la-leçon>
//     écrit sources/_travail/<slug>/consigne.md, la consigne à donner à Codex (une entrée par `aGenerer`) ;
//   node scripts/livrer-images.mjs <dossier-de-la-leçon> <dossier-des-png>
//     livre les images produites :
// Pour chaque carte qui a un `aGenerer`, dans l'ordre de la leçon : <dossier-des-png>/<NN>-*.png (NN = rang de
// la carte dans la leçon, sur deux chiffres) devient <leçon>/<NN>-*.webp, 1600 × 1200, recadré au centre en 4:3,
// qualité 85 (Pillow, `python -I`). Dans lecon.yaml, `aGenerer` devient `fichier` + `credit: generee` (édition du
// texte : commentaires et mise en forme gardés). Le manifeste images.json reçoit fichier, alt et prompt.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import YAML from 'yaml';

// Un bloc `aGenerer: >-` s'arrête à la première ligne moins indentée que son texte (par exemple `alt:`).
const MOTIF = /^([ \t]*)aGenerer: >-\r?\n((?:\1[ \t]{2,}\S.*\r?\n)+)/gm;

const normaliser = (t) => t.replace(/\s+/g, ' ').trim();

/**
 * Remplace par `fichier` et `credit: generee` le bloc `aGenerer` dont le texte est `prompt` (une carte et une
 * question peuvent toutes deux avoir un `aGenerer` : on vise le bon). Erreur si aucun bloc ne correspond.
 */
export function remplacerAGenerer(texte, fichier, prompt) {
  for (const m of texte.matchAll(MOTIF)) {
    if (normaliser(m[2]) !== normaliser(prompt)) continue;
    const retrait = m[1];
    return texte.slice(0, m.index) + `${retrait}fichier: ${fichier}\n${retrait}credit: generee\n` + texte.slice(m.index + m[0].length);
  }
  throw new Error(`aucun bloc « aGenerer: >- » ne contient ce prompt : ${prompt.slice(0, 60)}…`);
}

/**
 * PNG d'une image : le nom attendu (celui de la consigne) ; sinon le seul PNG de ce rang (de la carte, ou du
 * « en savoir plus » si `detail`).
 */
export function choisirPng(pngs, rang, motCle, detail = false) {
  const attendu = nomPng(rang, motCle, detail);
  if (pngs.includes(attendu)) return attendu;
  const memeRang = pngs.filter((f) => f.startsWith(attendu.slice(0, 3)) && f.endsWith('-detail.png') === detail);
  if (memeRang.length === 1) return memeRang[0];
  if (memeRang.length === 0) throw new Error(`image manquante pour la carte ${rang} (attendue : ${attendu})`);
  throw new Error(`plusieurs images pour la carte ${rang}, aucune nommée ${attendu} : ${memeRang.join(', ')}`);
}

/** Recopie dans le manifeste les `alt` de la leçon (un `alt` corrigé dans lecon.yaml). */
export function synchroniserAlts(manifeste, lecon) {
  const alts = new Map();
  if (lecon.illustration) alts.set(lecon.illustration.fichier, lecon.illustration.alt);
  for (const chapitre of lecon.chapitres)
    for (const carte of chapitre.cartes)
      for (const image of [carte.image, carte.enSavoirPlusImage, ...(carte.enSavoirPlusImages ?? [])]) if (image?.fichier) alts.set(image.fichier, image.alt);
  return manifeste.map((e) => (alts.has(e.fichier) ? { ...e, alt: alts.get(e.fichier) } : e));
}

/** Images utilisées par la leçon (cartes et « en savoir plus »). */
function imagesUtilisees(lecon) {
  const fichiers = new Set();
  if (lecon.illustration) fichiers.add(lecon.illustration.fichier);
  for (const chapitre of lecon.chapitres)
    for (const carte of chapitre.cartes)
      for (const image of [carte.image, carte.enSavoirPlusImage, ...(carte.enSavoirPlusImages ?? [])]) if (image?.fichier) fichiers.add(image.fichier);
  return fichiers;
}

/** Retire du manifeste les images qu'aucune carte n'utilise plus (une image renommée en régénérant). */
export function elaguerManifeste(manifeste, lecon) {
  const utilisees = imagesUtilisees(lecon);
  return manifeste.filter((e) => utilisees.has(e.fichier));
}

/** Ajoute une image au manifeste ; une image régénérée remplace son entrée, à la même place. */
export function ajouterAuManifeste(manifeste, entree) {
  const i = manifeste.findIndex((e) => e.fichier === entree.fichier);
  if (i === -1) return [...manifeste, entree];
  return manifeste.map((e, j) => (j === i ? entree : e));
}

/**
 * Nom du PNG attendu : rang de la carte sur deux chiffres, puis le mot-clé en minuscules et tirets ; `-detail`
 * pour l'image du « en savoir plus ».
 */
function nomPng(rang, motCle, detail = false) {
  const mot = (motCle ?? 'image')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // sans accents : « Paléolithique » → paleolithique
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24);
  return `${String(rang).padStart(2, '0')}-${mot}${detail ? '-detail' : ''}.png`;
}

/** Images à commander d'une leçon, dans l'ordre : celle de la carte, puis celle de son « en savoir plus ». */
function aCommander(lecon) {
  const liste = [];
  let rang = 0;
  for (const chapitre of lecon.chapitres)
    for (const carte of chapitre.cartes) {
      rang++;
      if (carte.image?.aGenerer) liste.push({ rang, motCle: carte.motCle, image: carte.image, detail: false });
      if (carte.enSavoirPlusImage?.aGenerer)
        liste.push({ rang, motCle: carte.motCle, image: carte.enSavoirPlusImage, detail: true });
    }
  return liste;
}

/** Consigne pour Codex : chaque `aGenerer` de la leçon, avec son nom de fichier, son chemin et son prompt. */
export function consigneImages(lecon, slug) {
  let texte =
    `# Images to generate (lesson ${slug})\n\n` +
    'For EACH item below: generate exactly one image with your built-in image generation tool, using the ' +
    'prompt verbatim, in 4:3 landscape. Copy it to the given path (create folders if needed). Vary the people: ' +
    'never reuse the same face or outfit in two images. Do not modify any other file, do not commit. Answer ' +
    'with the list of files written.\n\n';
  for (const { rang, motCle, image, detail } of aCommander(lecon)) {
    const nom = nomPng(rang, motCle, detail);
    texte += `## ${nom}\n\nPath: sources/_travail/${slug}/${nom}\n\nPrompt: ${image.aGenerer.trim()}\n\n`;
  }
  return texte;
}

const CONVERSION = `
import sys
from PIL import Image
i = Image.open(sys.argv[1]).convert('RGB')
w, h = i.size
if w / h > 4 / 3:
    nw = round(h * 4 / 3); i = i.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
else:
    nh = round(w * 3 / 4); i = i.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
i.resize((1600, 1200), Image.LANCZOS).save(sys.argv[2], 'WEBP', quality=85)
`;

function livrer(dossierLecon, dossierPng) {
  const cheminYaml = path.join(dossierLecon, 'lecon.yaml');
  const cheminManifeste = path.join(dossierLecon, 'images.json');
  let texte = fs.readFileSync(cheminYaml, 'utf8');
  const lecon = YAML.parse(texte);
  const pngs = fs.readdirSync(dossierPng).filter((f) => /^\d\d-.*\.png$/.test(f));
  let manifeste = fs.existsSync(cheminManifeste) ? JSON.parse(fs.readFileSync(cheminManifeste, 'utf8')) : [];

  // Tout vérifier avant de convertir quoi que ce soit : une erreur ne laisse aucun WebP à moitié livré.
  const livraisons = [];
  for (const { rang, motCle, image, detail } of aCommander(lecon)) {
    const png = choisirPng(pngs, rang, motCle, detail);
    const webp = png.replace(/\.png$/, '.webp');
    texte = remplacerAGenerer(texte, webp, image.aGenerer);
    livraisons.push({ png, webp, alt: image.alt, prompt: image.aGenerer.trim() });
  }
  for (const l of livraisons) {
    execFileSync('python', ['-I', '-c', CONVERSION, path.join(dossierPng, l.png), path.join(dossierLecon, l.webp)]);
    manifeste = ajouterAuManifeste(manifeste, { fichier: l.webp, alt: l.alt, prompt: l.prompt });
    console.log(`livrée : ${l.webp}`);
  }
  const leconLivree = YAML.parse(texte);
  manifeste = elaguerManifeste(synchroniserAlts(manifeste, leconLivree), leconLivree);
  // Une image remplacée sous un autre nom laisse son ancien WebP : on le retire (il reste dans l'historique Git).
  const utilisees = imagesUtilisees(leconLivree);
  for (const f of fs.readdirSync(dossierLecon))
    if (/\.webp$/i.test(f) && !utilisees.has(f)) {
      fs.unlinkSync(path.join(dossierLecon, f));
      console.log(`retirée (plus utilisée) : ${f}`);
    }
  fs.writeFileSync(cheminYaml, texte);
  fs.writeFileSync(cheminManifeste, JSON.stringify(manifeste, null, 2) + '\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (args[0] === '--consigne' && args[1]) {
    const slug = path.basename(path.resolve(args[1]));
    const lecon = YAML.parse(fs.readFileSync(path.join(args[1], 'lecon.yaml'), 'utf8'));
    const sortie = path.join('sources', '_travail', slug, 'consigne.md');
    fs.mkdirSync(path.dirname(sortie), { recursive: true });
    fs.writeFileSync(sortie, consigneImages(lecon, slug));
    console.log(`consigne écrite : ${sortie}`);
  } else if (args.length === 2) {
    livrer(args[0], args[1]);
  } else {
    console.error('Usage : node scripts/livrer-images.mjs --consigne <dossier-de-la-leçon>');
    console.error('        node scripts/livrer-images.mjs <dossier-de-la-leçon> <dossier-des-png>');
    process.exit(1);
  }
}
