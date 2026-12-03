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

// Le bloc `aGenerer` s'arrête à la première ligne moins indentée que son texte (par exemple `alt:`).
const MOTIF = /^([ \t]*)aGenerer: >-\r?\n(?:\1[ \t]{2,}\S.*\r?\n)+/m;

/** Remplace le premier bloc `aGenerer` du texte YAML par `fichier` et `credit: generee`. */
export function remplacerAGenerer(texte, fichier) {
  if (!MOTIF.test(texte)) throw new Error('aucun aGenerer à remplacer');
  return texte.replace(MOTIF, (_, retrait) => `${retrait}fichier: ${fichier}\n${retrait}credit: generee\n`);
}

/** Ajoute une image au manifeste ; une image régénérée remplace son entrée, à la même place. */
export function ajouterAuManifeste(manifeste, entree) {
  const i = manifeste.findIndex((e) => e.fichier === entree.fichier);
  if (i === -1) return [...manifeste, entree];
  return manifeste.map((e, j) => (j === i ? entree : e));
}

/** Nom du PNG attendu pour une carte : rang sur deux chiffres, puis le mot-clé en minuscules et tirets. */
function nomPng(rang, motCle) {
  const mot = (motCle ?? 'image').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24);
  return `${String(rang).padStart(2, '0')}-${mot}.png`;
}

/** Consigne pour Codex : chaque `aGenerer` de la leçon, avec son nom de fichier, son chemin et son prompt. */
export function consigneImages(lecon, slug) {
  let texte =
    `# Images to generate (lesson ${slug})\n\n` +
    'For EACH item below: generate exactly one image with your built-in image generation tool, using the ' +
    'prompt verbatim, in 4:3 landscape. Copy it to the given path (create folders if needed). Vary the people: ' +
    'never reuse the same face or outfit in two images. Do not modify any other file, do not commit. Answer ' +
    'with the list of files written.\n\n';
  let rang = 0;
  for (const chapitre of lecon.chapitres)
    for (const carte of chapitre.cartes) {
      rang++;
      if (!carte.image?.aGenerer) continue;
      const nom = nomPng(rang, carte.motCle);
      texte += `## ${nom}\n\nPath: sources/_travail/${slug}/${nom}\n\nPrompt: ${carte.image.aGenerer.trim()}\n\n`;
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

  let rang = 0;
  for (const chapitre of lecon.chapitres)
    for (const carte of chapitre.cartes) {
      rang++;
      if (!carte.image?.aGenerer) continue;
      const png = pngs.find((f) => f.startsWith(String(rang).padStart(2, '0') + '-'));
      if (!png) throw new Error(`image manquante pour la carte ${rang}`);
      const webp = png.replace(/\.png$/, '.webp');
      execFileSync('python', ['-I', '-c', CONVERSION, path.join(dossierPng, png), path.join(dossierLecon, webp)]);
      texte = remplacerAGenerer(texte, webp);
      manifeste = ajouterAuManifeste(manifeste, { fichier: webp, alt: carte.image.alt, prompt: carte.image.aGenerer.trim() });
      console.log(`livrée : ${webp}`);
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
