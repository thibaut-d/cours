import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/electricite-et-circuits.json';
import definitions, { duree, tension } from './electricite-et-circuits';

const d = definitions['temps-de-charge']!;
const bilan = (R: number, C: number, vs: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ R, C, vs }, langue).bilan;

describe('charge d’un condensateur, comparée à Python', () => {
  it.each(python)('R = $R kΩ, C = $C µF, source $vs V', ({ R, C, vs, v, t90 }) => {
    [5, 20, 100].forEach((t, i) => expect(tension(R, C, vs, t)).toBeCloseTo(v[i]!, 5));
    expect(duree(R, C, 0.9)).toBeCloseTo(t90, 4);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toContain(': 23,0 s. Courant au départ : 1,00 mA');
    expect(bilan(20, 1000, 10)).toContain(': 46,1 s');
    expect(bilan(20, 2000, 10)).toContain(': 92,1 s. Courant au départ : 0,50 mA');
    expect(bilan(20, 2000, 20, 'en')).toContain('(90% of the source): 92.1 s');
  });
  it('une source plus forte ne change jamais le temps de charge', () => {
    for (const { valeur: R } of d.reglages['R']!.choix) for (const { valeur: C } of d.reglages['C']!.choix) {
      const temps = d.reglages['vs']!.choix.map((c) => bilan(R, C, c.valeur).match(/: ([\d,]+) s/)![1]);
      expect(new Set(temps).size).toBe(1);
    }
  });
  it('l’arrondi ne dit jamais que la source est atteinte ni que le courant est nul', () => {
    expect(d.calculer(valeursInitiales(d), 'fr').instant(100)).toBe('Après 100 s : presque 10,00 V. Le courant vaut moins de 0,001 mA.');
    expect(d.calculer(valeursInitiales(d), 'en').instant(100)).toBe('After 100 s: almost 10.00 V. The current is less than 0.001 mA.');
    for (const { R, C, vs } of python) for (const langue of ['fr', 'en'] as const) {
      const res = d.calculer({ R, C, vs }, langue);
      const plein = `${vs}${langue === 'fr' ? ',' : '.'}00 V`;
      for (let i = 0; i < res.images; i++) {
        const texte = res.instant(i);
        expect(texte).not.toMatch(/ 0[,.]000 mA/);
        if (texte.includes(` ${plein}`)) expect(texte).toMatch(/presque|almost/);
        else expect(texte).not.toMatch(/presque|almost/);
      }
    }
  });
  it('à tous les réglages, la charge atteint 90 % avant la fin et reste dans le cadre', () => {
    for (const { R, C, vs } of python) {
      const res = d.calculer({ R, C, vs }, 'fr');
      expect(duree(R, C, 0.9)).toBeLessThan(res.images - 1);
      const vue = res.dessin(res.images - 1);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const q of s.points) {
        expect(q.y).toBeGreaterThanOrEqual(vue.y.min);
        expect(q.y).toBeLessThanOrEqual(vue.y.max);
      }
    }
  });
});
