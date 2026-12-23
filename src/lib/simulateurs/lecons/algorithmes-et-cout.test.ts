import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/algorithmes-et-cout.json';
import definitions, { croisement, paires, pente, tri } from './algorithmes-et-cout';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);
const simple = (t: string) => t.replace(/[\u202f\u00a0]/g, ' ');

describe('algorithmes et coût, comparé à Python', () => {
  it.each(python.couts)('n = $n, k = $k', ({ n, k, paires: p, tri: t }) => {
    expect(paires(n)).toBe(p);
    expect(tri(n, k) / t).toBeCloseTo(1, 8);
  });
  it.each(python.croisements)('croisement pour k = $k', ({ k, n }) => expect(croisement(k)).toBeCloseTo(n, 5));
  it.each(python.pentes)('pente de la loi $loi depuis 10^$e', ({ loi, e, pente: p }) => expect(pente(loi, e)).toBeCloseTo(p, 6));
});

describe('ce que disent les simulateurs', () => {
  it('le gagnant change entre 100 et 1 000 valeurs', () => {
    const d = definitions['moins-d-operations']!;
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toContain(': trier d’abord');
    const essai = calcul('moins-d-operations', { n: 100, k: 20 });
    expect(essai.bilan).toContain(': toutes les paires');
    expect(simple(essai.instant(0))).toContain('4 950');
    expect(simple(essai.instant(0))).toContain('13 288');
    expect(calcul('moins-d-operations', { n: 100, k: 20 }, 'en').instant(0)).toContain('13,288');
    expect(croisement(20)).toBeGreaterThan(100);
    expect(croisement(20)).toBeLessThan(1000);
    expect(calcul('moins-d-operations', { n: 10, k: 1 }).bilan).toContain(': trier d’abord');
  });
  it('la pente dépend de la plage', () => {
    expect(calcul('pente-mesuree', { loi: 2, e: 1 }).bilan).toBe('Pente mesurée : 1,04.');
    expect(calcul('pente-mesuree', { loi: 2, e: 5 }, 'en').bilan).toBe('Measured slope: 2.00.');
  });
  it('les courbes restent dans le cadre', () => {
    const cas = [
      ...[10, 100, 1000, 10_000].flatMap((n) => [1, 5, 20].map((k) => ['moins-d-operations', { n, k }] as const)),
      ...[1, 2, 3].flatMap((loi) => [1, 2, 3, 4, 5].map((e) => ['pente-mesuree', { loi, e }] as const)),
    ];
    for (const [id, v] of cas) {
      const vue = calcul(id, v).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const q of s.points) {
        expect(q.x).toBeGreaterThanOrEqual(vue.x.min * 0.999);
        expect(q.x).toBeLessThanOrEqual(vue.x.max * 1.001);
        expect(q.y).toBeGreaterThanOrEqual(vue.y.min * 0.999);
        expect(q.y).toBeLessThanOrEqual(vue.y.max * 1.001);
      }
    }
  });
});
