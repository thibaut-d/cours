// Produit un programme Python à relire puis à exécuter localement, hors site et hors CI.
import { readFileSync } from 'node:fs';
import { reglages, valeur } from '../src/atlas/direct/calculs.ts';
import { parse } from 'yaml';

const lecon = parse(
  readFileSync('contenu/superieur/data-sciences/atlas-reseaux-neurones/lecon.yaml', 'utf8'),
);
console.log('import torch, math\nimport torch.nn.functional as F\ntorch.set_num_threads(1)');
let total = 0;
for (const chapitre of lecon.chapitres) {
  for (const carte of chapitre.cartes) {
    const p = carte.profil;
    if (!p) continue;
    console.log('\ndef calcul(x, param):');
    for (const ligne of p.code.split('\n')) console.log('    ' + ligne);
    console.log('    return float(y)');
    const d = reglages[carte.identifiant];
    const essais = p.impression.map((x) => [x, d.k.depart]);
    const positions = (a) =>
      Array.from({ length: Math.round((a.max - a.min) / a.pas) + 1 }, (_, i) =>
        valeur(a, +(a.min + i * a.pas).toFixed(8)),
      );
    const xs = positions(d.x),
      ks = positions(d.k);
    for (let i = 0; i < 15; i++) {
      const x = xs[Math.floor((i * (xs.length - 1)) / 14)];
      const k = ks[Math.round((((i * 5) % 13) * (ks.length - 1)) / 12)];
      essais.push([x, k]);
    }
    const controles = essais.map(([x, k]) => [x, k, d.calcul(x, k)]);
    console.log('for valeur, param, attendu in ' + JSON.stringify(controles) + ':');
    console.log('    obtenu = calcul(torch.tensor(valeur, dtype=torch.float64), param)');
    console.log('    if not math.isclose(obtenu, attendu, rel_tol=1e-6, abs_tol=1e-7):');
    console.log('        raise ValueError("' + carte.identifiant + '", valeur, param, attendu, obtenu)');
    total += essais.length;
  }
}
console.log('print("' + total + ' / ' + total + '")');
