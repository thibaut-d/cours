import { describe, expect, it } from 'vitest';
import { reglages as R, identifier, valeur, type Domaine } from './calculs';
import { vues } from './vues';
import { comparerEtats } from '../selectivite';

function echantillons(d: Domaine) {
  return [d.min, d.depart, d.max].map((n) => valeur(d, n));
}
describe('Expériences locales de l’atlas', () => {
  it('retrouve les décisions et les frontières des neuf compléments', () => {
    expect(R.risque.calcul(16, 4)).toBe(12);
    expect(R.calibration.calcul(90, 95)).toBe(-5);
    expect(R.chaine.calcul(10, 0.8)).toBeCloseTo(0.10737418);
    expect(R.decodeur.calcul(5, 8) - R.decodeur.calcul(4, 8)).toBe(13);
    expect(R.cachekv.calcul(8, 2)).toBe(8);
    expect(R.budget.calcul(25, 35)).toBe(0);
    expect(R.sonde.calcul(0.7, 0.4)).toBe(0);
    expect(R.tabpfn.calcul(0, 1)).toBeCloseTo(1 / 12);
    expect(R.chronosdeux.calcul(0.75, 4)).toBe(3.5);
    expect(R.llava.calcul(16, 32)).toBe(9 * R.llava.calcul(8, 32));
    expect(R.pizero.calcul(4, 2)).toBe(0);
    expect(R.wam.calcul(16, 14)).toBe(10);
  });
  it('distingue la mémoire fixe du pas sélectif et respecte la causalité', () => {
    const a = comparerEtats(4, 0),
      b = comparerEtats(6, 0);
    expect(a.slice(0, 3)).toEqual(b.slice(0, 3));
    expect(a[0]!.selectif).toBe(a[0]!.fixe);
    expect(a[2]!.selectif).toBeGreaterThan(a[2]!.fixe);
    expect(a[3]!.selectif).toBeLessThan(0);
    expect(b[3]!.selectif).toBeGreaterThan(0);
  });
  it('dessine chaque expérience aux limites des deux paramètres', () => {
    const dessins = new Set<string>();
    expect(Object.keys(R)).toHaveLength(144);
    expect(Object.keys(vues).sort()).toEqual(Object.keys(R).sort());
    for (const cle of Object.keys(R)) {
      const id = identifier(cle),
        d = R[id],
        variantes = new Set<string>();
      for (const x of echantillons(d.x))
        for (const k of echantillons(d.k)) {
          const y = d.calcul(x, k);
          expect(Number.isFinite(y), id).toBe(true);
          const svg = vues[id](x, k, y, (fr) => fr);
          expect(svg, id).not.toMatch(/NaN|Infinity|undefined|(?:width|height|r)="-/);
          expect(svg, id).toContain('<');
          variantes.add(svg);
        }
      expect(variantes.size, id).toBeGreaterThan(1);
      dessins.add(
        vues[id](
          valeur(d.x, d.x.depart),
          d.k.depart,
          d.calcul(valeur(d.x, d.x.depart), d.k.depart),
          (fr) => fr,
        ),
      );
    }
    expect(dessins.size).toBe(Object.keys(R).length);
  });
  it('respecte les conventions de seuil et d’arrondi', () => {
    for (let i = -40; i <= 40; i++)
      for (let j = -2; j <= 2; j++) {
        expect(R.sam.calcul((i + 20 * j) / 20, i / 20)).toBe(2 - j);
      }
    expect(R.quant.calcul(-0.75, 0.5)).toBe(-1);
    expect(R.quant.calcul(0.25, 0.5)).toBe(0);
    expect(R.vq.calcul(-1, 2)).toBe(-2);
    expect(R.prune.calcul(0.3, 1)).toBe(4);
  });
  it('traite les cas limites de géométrie, de mémoire et de fréquence', () => {
    expect(R.yolo.calcul(0, 0)).toBe(1);
    expect(R.yolo.calcul(2, 2)).toBeCloseTo(1 / 7);
    expect(R.maskrcnn.calcul(0.25, 0.75)).toBe(2.5);
    expect(R.sage.calcul(2, 2)).toBeCloseTo(3 / 10);
    expect(R.rnn.calcul(2, 0)).toBe(0);
    expect(R.pinn.calcul(1, 0.7)).toBe(0);
    expect(R.fno.calcul(2, 1.5)).toBeCloseTo(1.125);
    expect(R.fno.calcul(3, 1.5)).toBe(0);
    expect(R.memory.calcul(32, 64)).toBe(4096);
  });
});
