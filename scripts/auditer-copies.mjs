// État Git en lecture seule. Vérifier séparément les sessions en cours
// et la présence éventuelle de fichiers à conserver dans les ignorés.
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const git = (...args) => execFileSync('git', ['--no-optional-locks', ...args], {
  encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
});

export function classerCopie({ integree, etat, index, liens }) {
  const motifs = [];
  if (!integree) motifs.push('révision non intégrée');
  if (etat.some(l => !l.startsWith('!! '))) motifs.push('travail local');
  if (index.some(l => !l.startsWith('H '))) motifs.push('index partiel ou masqué');
  if (liens.length) motifs.push('liens vers d’autres dossiers à vérifier');
  const ignores = etat.filter(l => l.startsWith('!! ')).length;
  if (ignores) motifs.push(ignores === 1 ? '1 entrée ignorée à examiner' : ignores + ' entrées ignorées à examiner');
  return motifs.length ? motifs.join(', ') : 'session à vérifier';
}

// Une jonction vers le dépôt principal et les liens physiques du magasin pnpm
// gonfleraient la somme sans donner autant de place lors du retrait de la copie.
export function octetsPropres(dossier) {
  const etat = lstatSync(dossier);
  if (etat.isFile()) return etat.nlink === 1 ? etat.size : 0;
  if (!etat.isDirectory()) return 0;
  let total = 0;
  for (const nom of readdirSync(dossier)) total += octetsPropres(join(dossier, nom));
  return total;
}

function examiner(champs, tailles) {
  const dossier = champs[0].slice('worktree '.length);
  if (champs.some(c => /^(locked|prunable|bare)( |$)/.test(c))) return 'copie verrouillée ou indisponible';
  if (!existsSync(join(dossier, '.git')) || lstatSync(dossier).isSymbolicLink()) return 'chemin à vérifier';
  const lire = (...args) => git('-C', dossier, ...args).split('\0').filter(Boolean);
  const liens = ['node_modules', 'prive', 'sources'].filter(nom =>
    lstatSync(join(dossier, nom), { throwIfNoEntry: false })?.isSymbolicLink());
  const avis = classerCopie({
    integree: git('-C', dossier, 'rev-list', '--count', 'origin/main..HEAD').trim() === '0',
    etat: lire('status', '--porcelain', '--ignored=matching', '--untracked-files=normal', '-z'),
    index: lire('ls-files', '-v', '-z'),
    liens,
  });
  return tailles ? avis + ' — ' + (octetsPropres(dossier) / 1e6).toFixed(2) + ' Mo' : avis;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const copies = git('worktree', 'list', '--porcelain', '-z').split('\0\0').filter(Boolean).slice(1);
  const tailles = process.argv.includes('--tailles');
  console.log(copies.length + ' copies en plus du dépôt principal. Aucun retrait automatique.');
  if (tailles) console.log('Tailles indicatives, hors liens symboliques, jonctions et fichiers à plusieurs liens physiques.');
  for (const copie of copies) {
    const champs = copie.split('\0');
    let resultat;
    try {
      resultat = examiner(champs, tailles);
    } catch {
      resultat = 'vérification incomplète, conserver';
    }
    console.log(champs[0].slice('worktree '.length), '—', resultat);
  }
  console.log('Vérifier aussi les sessions, les processus, les fichiers ignorés et les historiques locaux.');
}
