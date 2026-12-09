// Refuse un commit qui contient un terme listé dans prive/mots-interdits.txt (fichier non versionné).
// Usage : --index | --message <fichier> | --stdin | --commits <plage Git>
// La sortie donne `chemin:ligne`, jamais le mot trouvé.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { chargerMotifs, trouverMotsInterdits } from './mots-interdits.mjs';

const LISTE = 'prive/mots-interdits.txt';
const IGNORES = new Set(['pnpm-lock.yaml']);
const CHEMIN_BLOG = /^contenu\/blog\/[^/]+\.md$/u;

if (!existsSync(LISTE)) {
  console.warn(`Avertissement : ${LISTE} est absent, aucune vérification de vie privée.`);
  process.exit(0);
}
const liste = readFileSync(LISTE, 'utf8');
const motifs = chargerMotifs(liste);
const motifsBlog = chargerMotifs(liste, { blog: true });
const lireGit = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });

const sources = []; // { nom, texte }
const [mode, arg] = process.argv.slice(2);
if (mode === '--index') {
  const noms = lireGit('diff', '--cached', '--name-only', '--no-renames', '--diff-filter=ACM', '-z')
    .split('\0')
    .filter(Boolean);
  for (const nom of noms) {
    sources.push({ nom: 'chemins indexés', texte: nom });
    if (IGNORES.has(nom.split('/').pop())) continue;
    const contenu = execFileSync('git', ['show', `:${nom}`], { maxBuffer: 256 * 1024 * 1024 });
    if (contenu.includes(0)) continue; // binaire : polices, images
    sources.push({ nom, texte: contenu.toString('utf8'), blog: CHEMIN_BLOG.test(nom) });
  }
} else if (mode === '--message' && arg) {
  sources.push({ nom: arg, texte: readFileSync(arg, 'utf8') });
} else if (mode === '--stdin') {
  sources.push({ nom: 'stdin', texte: readFileSync(0, 'utf8') });
} else if (mode === '--commits' && arg && !arg.startsWith('-')) {
  const blog = ':(top,glob)contenu/blog/*.md';
  const reste = ':(top,glob,exclude)contenu/blog/*.md';
  // Les messages et les chemins restent soumis à tous les motifs, y compris pour un changement du blog.
  sources.push({ nom: 'messages des commits', texte: lireGit('log', '--format=%B', arg, '--') });
  sources.push({ nom: 'chemins des commits', texte: lireGit('log', '--format=', '--name-only', '--no-renames',
    '--diff-merges=separate', '-z', arg, '--').replaceAll('\0', '\n') });
  const diff = ['log', '--format=', '--full-history', '--no-color', '--no-ext-diff', '--no-textconv', '--no-renames',
    '--diff-merges=separate', '-p', arg, '--'];
  sources.push({ nom: 'diff hors blog', texte: lireGit(...diff, reste) });
  sources.push({ nom: 'diff du blog', texte: lireGit(...diff, blog), blog: true });
} else {
  console.error('Usage : verifier-prive.mjs --index | --message <fichier> | --stdin | --commits <plage Git>');
  process.exit(2);
}

let trouve = false;
for (const { nom, texte, blog } of sources) {
  for (const { ligne } of trouverMotsInterdits(texte, blog ? motifsBlog : motifs)) {
    console.error(`${nom}:${ligne}`);
    trouve = true;
  }
}
if (trouve) {
  console.error('Commit refusé : un terme de prive/mots-interdits.txt apparaît aux emplacements ci-dessus.');
  process.exit(1);
}
