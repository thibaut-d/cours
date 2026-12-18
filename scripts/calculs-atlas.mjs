// Produit un programme Python à relire puis à exécuter localement, hors site et hors CI.
import { readFileSync } from 'node:fs';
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
    console.log('\ndef calcul(x):');
    for (const ligne of p.code.split('\n')) console.log('    ' + ligne);
    console.log('    return float(y)');
    console.log(
      'for valeur, attendu in zip(' +
        JSON.stringify(p.valeurs) +
        ', ' +
        JSON.stringify(p.resultats) +
        ', strict=True):',
    );
    console.log('    obtenu = calcul(torch.tensor(valeur, dtype=torch.float64))');
    console.log('    if not math.isclose(obtenu, attendu, rel_tol=1e-6, abs_tol=1e-7):');
    console.log('        raise ValueError("' + carte.identifiant + '", valeur, attendu, obtenu)');
    total += p.valeurs.length;
  }
}
console.log('print("' + total + ' / ' + total + '")');
