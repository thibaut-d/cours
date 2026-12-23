import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/resoudre-un-systeme.json';
import definitions, { conditionnement, croisement } from './resoudre-un-systeme';

const d = definitions['visees-presque-paralleles']!;

describe('résoudre un système linéaire, comparé à Python', () => {
  it.each(python.visees)('visées à $angle°, décalages $d1 et $d2', ({ angle, d1, d2, x, cond }) => {
    const c = croisement(angle, d1, d2);
    expect(c.x).toBeCloseTo(x[0]!, 8);
    expect(c.y).toBeCloseTo(x[1]!, 8);
    expect(conditionnement(angle)).toBeCloseTo(cond, 8);
  });
  it('nombres de la leçon', () => {
    expect(conditionnement(1)).toBeCloseTo(python.cond_1_degre, 4);
    expect(python.commandes.x).toEqual([[1, 2, 3], [2, 2, 4]]);
    expect(python.couts['3']).toEqual({ lu: [3, 5, 5], triangles: 15, cholesky: 14, inverse: 42 });
    expect(python.couts['1000'].lu).toEqual([499500, 332833500, 332833500]);
    expect(python.couts['1000'].triangles).toBe(1999000);
    expect(python.couts['1000'].cholesky).toBe(333833500);
    expect(python.pieces).toEqual({ valeurs_propres: [40, 60, 100], cond: 2.5, x: [11, 3, 1] });
    expect(python.presque_paralleles.cond).toBeCloseTo(402.0075, 3);
    expect(python.presque_paralleles.cond_x10).toBeCloseTo(python.presque_paralleles.cond, 3);
    expect(python.presque_paralleles.x_bouge).toEqual([0, 2]);
    expect([python.echelle_fausse, python.croissance]).toEqual([true, true]);
    expect(python.hilbert.map((h) => h.avertit)).toEqual([false, false, false, true]);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toBe('Le bateau calculé est à 1,4 m du vrai.');
    expect(d.calculer(d.prediction.essai, 'fr').bilan).toBe('Le bateau calculé est à 11,5 m du vrai.');
    expect(d.calculer({ ...d.prediction.essai, sens: 0 }, 'en').bilan).toBe('The calculated boat is 1.0 m from the true one.');
    expect(d.calculer({ angle: 10, erreur: 0, sens: 1 }, 'fr').bilan).toContain('à la bonne place');
  });
  it('le bateau calculé est sur les deux visées, dans le cadre et au bord du losange', () => {
    for (const { angle, d1, d2 } of python.visees) {
      if (!d1) continue;
      const vue = d.calculer({ angle, erreur: d1, sens: d1 === d2 ? 0 : 1 }, 'fr').dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      const c = vue.series.at(-1)!.points[0]!;
      for (const { points: [p, q] } of vue.series.slice(2, 4)) expect(p!.y + ((q!.y - p!.y) * (c.x - p!.x)) / (q!.x - p!.x)).toBeCloseTo(c.y, 8);
      expect(Math.abs(c.x)).toBeLessThan(12);
      expect(Math.min(...vue.series[0]!.points.map((s) => Math.hypot(s.x - c.x, s.y - c.y)))).toBeCloseTo(0, 8);
    }
  });
});
