import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/moindres-carres-et-qr.json';
import definitions, { ajuster, mesurer } from './moindres-carres-et-qr';

const d = definitions['releve-faux']!;
const calcul = (nombre: number, place: number, ecart: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ nombre, place, ecart }, langue);

describe('moindres carrés, comparés à Python', () => {
  it.each(python)('$n relevés, faute de $ecart °C à $place h', ({ n, place, ecart, a, b, faux, bons }) => {
    const m = mesurer(n, place, ecart);
    expect(m.a).toBeCloseTo(a, 6);
    expect(m.b).toBeCloseTo(b, 6);
    expect(m.faux).toBeCloseTo(faux, 6);
    expect(m.bons).toBeCloseTo(bons, 6);
  });
  it('la droite annoncée par « Interpoler et approcher » : 19,5 − 1,5 t', () => {
    const { a, b, r } = ajuster([0, 1, 2], [20, 17, 17]);
    expect([a, b]).toEqual([19.5, -1.5]);
    expect(r).toEqual([0.5, -1, 0.5]);
  });
  it('celle de « Construire un modèle » : 19,86 − 1,18 t', () => {
    const { a, b } = ajuster([0, 1, 2, 3, 4, 5], [20.1, 18.7, 17.3, 15.9, 15.2, 14.2]);
    expect(a).toBeCloseTo(19.857, 3);
    expect(b).toBeCloseTo(-1.183, 3);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toBe('La droite perd toujours 1,00 °C par heure, mais elle est descendue de 0,55 °C. Résidu du relevé faux : −5,5 °C. Plus grand résidu, en taille, parmi les bons relevés : 0,55 °C.');
    expect(calcul(11, 10, -6).bilan).toContain('perd 1,27 °C par heure, au lieu de 1,00. Résidu du relevé faux : −4,1 °C');
    expect(calcul(101, 5, -3, 'en').bilan).toBe('The line still loses 1.00 °C per hour, but it has moved down by 0.03 °C. Residual of the wrong reading: −3.0 °C. Largest residual, in size, among the correct readings: 0.03 °C.');
    expect(calcul(11, 10, -6, 'en').bilan).toContain('loses 1.27 °C per hour, instead of 1.00. Residual of the wrong reading: −4.1 °C');
  });
  it('à faute égale, plus le relevé est loin du milieu, plus la pente change et plus son résidu est petit', () => {
    for (const n of [11, 101]) for (const e of [-3, -6]) {
      const [m, h, f] = [5, 8, 10].map((p) => mesurer(n, p, e));
      expect(Math.abs(f!.b + 1)).toBeGreaterThan(Math.abs(h!.b + 1));
      expect(Math.abs(h!.b + 1)).toBeGreaterThan(Math.abs(m!.b + 1));
      expect(Math.abs(f!.faux)).toBeLessThan(Math.abs(h!.faux));
      expect(Math.abs(h!.faux)).toBeLessThan(Math.abs(m!.faux));
    }
  });
  it('le tracé tient dans le cadre', () => {
    for (const n of [11, 101]) for (const p of [0, 5, 8, 10]) for (const e of [0, -3, -6]) {
      const vue = calcul(n, p, e).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const q of s.points) {
        expect(q.y).toBeGreaterThanOrEqual(vue.y.min);
        expect(q.y).toBeLessThanOrEqual(vue.y.max);
      }
    }
  });
});
