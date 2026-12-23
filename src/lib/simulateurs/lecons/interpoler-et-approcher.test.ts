import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/interpoler-et-approcher.json';
import definitions, { COURBES, ecarts, heures, interpoler } from './interpoler-et-approcher';

const d = definitions['nombre-et-place-des-points']!;
const calcul = (nombre: number, place: number, courbe = 2, langue: 'fr' | 'en' = 'fr') => d.calculer({ nombre, place, courbe }, langue);

describe('interpoler et approcher, comparé à Python', () => {
  it.each(python)('courbe $courbe, place $place, $n relevés', ({ courbe, place, n, max, milieu, ou, p03 }) => {
    const e = ecarts(courbe, n, place);
    expect(e.max).toBeCloseTo(max, 4);
    expect(e.milieu).toBeCloseTo(milieu, 4);
    if (ou !== null) expect(e.ou).toBeCloseTo(ou, 6);
    const t = heures(n, place);
    expect(interpoler(t, t.map(COURBES[courbe]!.f))(0.3)).toBeCloseTo(p03, 4);
  });
  it('un polynôme de degré 4 est retrouvé exactement avec 5 points', () => {
    const f = (x: number) => 3 - x + 0.2 * x ** 2 - 0.01 * x ** 4;
    const t = heures(5, 1);
    for (const x of [0, 0.7, 5, 9.9]) expect(interpoler(t, t.map(f))(x)).toBeCloseTo(f(x), 9);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de l’explication sont affichés', () => {
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toBe('Plus grand écart avec la vraie courbe : 2,2 °C, à 1,0 h du bout le plus proche. Entre 3 h et 7 h, le plus grand écart est de 1,8 °C.');
    expect(calcul(11, 0).bilan).toContain('9,6 °C, à 0,3 h du bout');
    expect(calcul(11, 0).bilan).toContain('est de 0,4 °C');
    expect(calcul(11, 0, 2, 'en').bilan).toContain('9.6 °C, 0.3 h from');
  });
  it.each(python.filter((p) => p.courbe === 2))('bilan de la cuisson, place $place, $n relevés, dans les deux langues', ({ place, n, max, milieu, ou }) => {
    const un = (v: number) => v.toFixed(1);
    const en = `Largest gap with the true curve: ${un(max)} °C, ${un(ou!)} h from the nearer end. Between 3 h and 7 h, the largest gap is ${un(milieu)} °C.`;
    const fr = `Plus grand écart avec la vraie courbe : ${un(max)} °C, à ${un(ou!)} h du bout le plus proche. Entre 3 h et 7 h, le plus grand écart est de ${un(milieu)} °C.`;
    expect(calcul(n, place, 2, 'en').bilan).toBe(en);
    expect(calcul(n, place, 2, 'fr').bilan).toBe(fr.replace(/(\d)\.(\d)/g, '$1,$2'));
  });
  it('réguliers : le pire écart grandit et le milieu s’améliore ; serrés aux bords : le pire écart diminue', () => {
    const n = [5, 7, 9, 11, 13];
    for (let i = 1; i < n.length; i++) {
      expect(ecarts(2, n[i]!, 0).max).toBeGreaterThan(ecarts(2, n[i - 1]!, 0).max);
      expect(ecarts(2, n[i]!, 0).milieu).toBeLessThan(ecarts(2, n[i - 1]!, 0).milieu);
      expect(ecarts(2, n[i]!, 1).max).toBeLessThan(ecarts(2, n[i - 1]!, 1).max);
    }
    for (const k of n) for (const place of [0, 1]) expect(calcul(k, place, 1).bilan).toContain('sous 0,001 °C');
  });
  it('le tracé tient dans le cadre', () => {
    for (const n of [5, 7, 9, 11, 13]) for (const place of [0, 1]) for (const courbe of [1, 2]) {
      const vue = calcul(n, place, courbe).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const q of s.points) {
        expect(q.y).toBeGreaterThanOrEqual(vue.y.min);
        expect(q.y).toBeLessThanOrEqual(vue.y.max);
      }
    }
  });
});
