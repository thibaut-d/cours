// Exécute les programmes Python et C++ montrés dans les leçons et compare leur sortie à celle affichée.
//   node scripts/verifier-code.mjs            contrôle (échoue au premier écart)
//   node scripts/verifier-code.mjs --ecrire   écrit les sorties
// Un mot de plus limite aux programmes dont le chemin le contient : node scripts/verifier-code.mjs --ecrire taylor-et-series
// Un programme `contenu/<…>/code/NN-mot.py` ou `.cpp` a sa sortie dans `NN-mot.txt`. Les valeurs de référence des
// simulateurs du site suivent le même contrôle. Python : variable PYTHON (avec NumPy, SciPy et Numba), sinon `uv`.
// C++ : variable CXX (g++ sur le serveur), sinon le paquet `ziglang` par `uv`, pour un processeur courant et non celui du poste. Avertissements traités comme des erreurs.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const VERSIONS = ['numpy==2.3.5', 'scipy==1.16.3', 'numba==0.68.1'];
const ecrire = process.argv.includes('--ecrire');
const python = process.env.PYTHON;
const cxx = process.env.CXX;
const OPTIONS_CPP = ['-std=c++20', '-O2', '-Wall', '-Wextra', '-Werror', '-ffp-contract=off'];

/** Compile un programme C++ dans un dossier temporaire, l’exécute et rend sa sortie. */
function executerCpp(programme) {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'cpp-')), binaire = path.join(dossier, 'programme.exe');
  const [commande, args] = cxx ? [cxx, []] : ['uv', ['run', '-q', '--no-project', '--python', '3.13', '--with', 'ziglang==0.17.1', 'python', '-m', 'ziglang', 'c++', '-mcpu=baseline']];
  try {
    execFileSync(commande, [...args, ...OPTIONS_CPP, programme, '-o', binaire], { stdio: 'inherit' });
    return execFileSync(binaire, { encoding: 'utf8' }).replaceAll('\r\n', '\n');
  } finally {
    fs.rmSync(dossier, { recursive: true, force: true });
  }
}

/** Sortie standard du programme, fins de ligne normalisées. */
function executer(programme) {
  if (programme.endsWith('.cpp')) return executerCpp(programme);
  const [commande, args] = python
    ? [python, [programme]]
    : ['uv', ['run', '-q', '--no-project', '--python', '3.13', ...VERSIONS.flatMap((v) => ['--with', v]), 'python', programme]];
  const env = { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONDONTWRITEBYTECODE: '1' };
  return execFileSync(commande, args, { encoding: 'utf8', env }).replaceAll('\r\n', '\n');
}

const couples = fs
  .globSync('contenu/**/code/*.{py,cpp}')
  .sort()
  .map((p) => [p, p.replace(/\.(py|cpp)$/, '.txt')]);
for (const p of fs.globSync('scripts/simulation/*.py').sort()) couples.push([p, `src/lib/simulateurs/references/${path.basename(p, '.py')}.json`]);

const filtre = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? '';
const choisis = couples.filter(([p]) => p.includes(filtre));
let ecarts = 0;
for (const [programme, attendu] of choisis) {
  const sortie = executer(programme);
  if (ecrire) {
    fs.writeFileSync(attendu, sortie);
    console.log(`écrit : ${attendu}`);
    continue;
  }
  const ancien = fs.existsSync(attendu) ? fs.readFileSync(attendu, 'utf8').replaceAll('\r\n', '\n') : '';
  if (ancien === sortie) continue;
  ecarts++;
  console.error(`ÉCART : ${programme.split(path.sep).join('/')}\n--- affiché\n${ancien}\n--- obtenu\n${sortie}`);
}
console.log(`${choisis.length} programme(s), ${ecarts} écart(s).`);
process.exit(ecarts > 0 ? 1 : 0);
