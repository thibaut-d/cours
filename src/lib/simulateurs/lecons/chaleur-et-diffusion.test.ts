import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/chaleur-et-diffusion.json';
import definitions, { constanteDeTemps, heuresPour, partPerdue, temperature } from './chaleur-et-diffusion';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);

describe('chaleur et diffusion, comparé à Python', () => {
  it.each(python.piece)('pièce G = $G, C = $C, P = $P', ({ G, C, P, T }) => {
    expect(temperature(G, C, P, 5)).toBeCloseTo(T[0]!, 5);
    expect(temperature(G, C, P, 10)).toBeCloseTo(T[1]!, 5);
  });
  it.each(python.mur)('mur α = $alpha, L = $L, $heures h', ({ alpha, L, heures, part }) => {
    expect(Math.abs(partPerdue(alpha, L, heures * 3600) - part)).toBeLessThan(3e-4);
  });
});

describe('ce que disent les simulateurs', () => {
  it('les nombres de l’explication sont affichés', () => {
    const d = definitions['nuit-sans-chauffage']!;
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toContain('14,10 °C');
    expect(calcul('nuit-sans-chauffage', { G: 40, C: 2.88, P: 0 }).bilan).toContain('14,10 °C');
    expect(calcul('nuit-sans-chauffage', { G: 40, C: 2.88, P: 600 }, 'en').bilan).toContain('20.00 °C');
    expect(calcul('nuit-sans-chauffage', { G: 20, C: 1.44, P: 600 }).bilan).toContain('25,90 °C');
    const m = definitions['mur-plus-epais']!;
    expect(m.calculer(valeursInitiales(m), 'fr').bilan).toContain('après 1,9 h');
    expect(calcul('mur-plus-epais', { L: 40, m: 1 }, 'en').bilan).toContain('after 7.7 h');
    expect(calcul('mur-plus-epais', { L: 10, m: 1 }).bilan).toContain('après 0,5 h');
  });
  it('le cas suivi : 10 h et 10,52 °C', () => {
    expect(constanteDeTemps(40, 1.44)).toBeCloseTo(10, 9);
    expect(calcul('nuit-sans-chauffage', { G: 40, C: 1.44, P: 0 }).bilan).toContain('10,52 °C');
    expect(heuresPour(0.1, 8e-7, 0.2)).toBeCloseTo(0.918, 3);
    expect(heuresPour(0.9, 8e-7, 0.2)).toBeCloseTo(4.216, 3);
  });
  it('les courbes restent dans le cadre', () => {
    for (const [id, d] of Object.entries(definitions)) {
      const noms = Object.keys(d.reglages);
      const cas = noms.reduce<Record<string, number>[]>((l, n) => l.flatMap((v) => d.reglages[n]!.choix.map((c) => ({ ...v, [n]: c.valeur }))), [{}]);
      for (const v of cas) {
        const res = calcul(id, v);
        const vue = res.dessin(res.images - 1);
        if (estTableau(vue)) throw new Error('graphique attendu');
        for (const s of vue.series) for (const q of s.points) {
          expect(q.y).toBeGreaterThanOrEqual(vue.y.min);
          expect(q.y).toBeLessThanOrEqual(vue.y.max);
        }
      }
    }
  });
});
