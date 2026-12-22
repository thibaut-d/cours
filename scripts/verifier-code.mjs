// Exécute les programmes Python montrés dans les leçons et compare leur sortie à celle affichée.
//   node scripts/verifier-code.mjs            contrôle (échoue au premier écart)
//   node scripts/verifier-code.mjs --ecrire   écrit les sorties
// Un mot de plus limite aux programmes dont le chemin le contient : node scripts/verifier-code.mjs --ecrire taylor-et-series
// Un programme `contenu/<…>/code/NN-mot.py` a sa sortie dans `NN-mot.txt`. Les valeurs de référence des
// simulateurs du site suivent le même contrôle. Python : variable PYTHON (avec NumPy et SciPy), sinon `uv`.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const VERSIONS = ['numpy==2.3.5', 'scipy==1.16.3'];
const ecrire = process.argv.includes('--ecrire');
const python = process.env.PYTHON;

/** Sortie standard du programme, fins de ligne normalisées. */
function executer(programme) {
  const [commande, args] = python
    ? [python, [programme]]
    : ['uv', ['run', '-q', '--no-project', '--python', '3.13', ...VERSIONS.flatMap((v) => ['--with', v]), 'python', programme]];
  const env = { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONDONTWRITEBYTECODE: '1' };
  return execFileSync(commande, args, { encoding: 'utf8', env }).replaceAll('\r\n', '\n');
}

const couples = fs
  .globSync('contenu/**/code/*.py')
  .sort()
  .map((p) => [p, p.replace(/\.py$/, '.txt')]);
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
