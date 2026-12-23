import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/verifier-et-valider.json';
import definitions, { bilan, exacte, grilles, piece } from './verifier-et-valider';

const calcul = (dt: number, u: number, langue: 'fr' | 'en' = 'fr') => definitions['ecart-explique']!.calculer({ dt, u }, langue);

describe('vérification et validation, comparées à Python', () => {
  it('solution exacte et chauffage coupé entre deux instants', () => {
    expect(exacte()).toBeCloseTo(python.exact, 4);
    for (const [minutes, c] of Object.entries(python.coupures)) {
      const f = [2, 1, 0.5, 0.25].map((dt) => piece(dt, { coupure: Number(minutes) / 60 }));
      f.forEach((v, i) => expect(v).toBeCloseTo(c.T[i]!, 4));
      const { p, gci } = grilles(f[0]!, f[1]!, f[2]!);
      if (c.grilles[0] === null) expect(p).toBeNull();
      else {
        expect(p).toBeCloseTo(c.grilles[0]!, 4);
        expect(gci).toBeCloseTo(c.grilles[1]!, 4);
      }
    }
  });
  it.each(python.bilans)('pas $dt h, thermomètre à $u_mesure °C', (r) => {
    const b = bilan(r.dt, r.u_mesure);
    [b.S, b.E, b.p, b.gci, b.calcul, b.donnees, b.u, b.marge].forEach((v, i) => expect(v).toBeCloseTo([r.S, r.E, r.p, r.gci, r.calcul, r.donnees, r.u, r.marge][i]!, 4));
    expect(b.explique).toBe(r.explique);
  });
});

describe('conclusions des cartes', () => {
  it('Euler donne toujours trop froid : son erreur cache une partie de l’écart', () => {
    for (const [dt, e] of Object.entries(python.erreurs_euler)) {
      expect(piece(Number(dt)) - exacte()).toBeCloseTo(e, 4);
      expect(e).toBeLessThan(0);
      expect(piece(Number(dt)) - 9.7).toBeLessThan(python.ecart_exact);
    }
    expect(exacte() - 9.7).toBeCloseTo(0.82, 2);
  });
  it('trois réglages donnent 9,7 °C, et le vent 9,75', () => {
    const { tau, dehors, vent } = python.reglages_qui_rattrapent;
    expect(piece(0.5, { tau })).toBeCloseTo(9.7, 3);
    expect(piece(0.5, { dehors })).toBeCloseTo(9.7, 3);
    expect([tau, dehors, vent].map((v) => v.toFixed(2))).toEqual(['8.87', '3.94', '9.75']);
    expect(vent).toBeCloseTo(5 + 15 * Math.exp((-10 * 46) / 400), 4);
  });
  it.each([[0.7, python.mal_connues, 0.9, true], [0.5, python.doutes_etalonner, 0.74, false]] as const)('nuit de vent, constante de temps à %s h près', (tau, p, marge, explique) => {
    const b = bilan(0.125, 0.15, { tau, dehors: 0.3, depart: 0.15 });
    expect(b.marge).toBeCloseTo(p.marge, 4);
    expect(b.marge).toBeCloseTo(marge, 2);
    expect([b.explique, p.explique]).toEqual([explique, explique]);
  });
  it('un instant à la coupure de 22 h 40 rend l’ordre et la marge', () => {
    const f = [5, 10, 20].map((n) => piece(28 / 3 / n, { duree: 28 / 3 }));
    const { p, gci } = grilles(f[0]!, f[1]!, f[2]!);
    f.forEach((v, i) => expect(v).toBeCloseTo(python.reparation.T[i]!, 4));
    expect(p).toBeCloseTo(1.1, 2);
    expect(Math.abs(python.reparation.exact - f[2]!)).toBeLessThan(gci!);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    expect(calcul(0.5, 0.15).bilan).toBe('Écart : +0,68 °C. Marge : ± 0,52 °C. L’écart n’est pas expliqué : il ne tient pas dans la marge. La plus grosse part de la marge vient du calcul.');
    expect(calcul(1.25, 0.15).bilan).toContain('Écart : +0,45 °C. Marge : ± 0,98 °C. L’écart est expliqué');
    expect(calcul(0.125, 0.15).bilan).toContain('+0,78 °C');
    expect(calcul(1.25, 0.15, 'en').bilan).toBe('Gap: +0.45 °C. Margin: ± 0.98 °C. The gap is explained: it fits within the margin. The largest part of the margin comes from the calculation.');
  });
  it('parmi les trois changements proposés, un seul rend l’écart expliqué', () => {
    expect([bilan(0.125, 0.15), bilan(0.5, 0.05), bilan(1.25, 0.15)].map((b) => b.explique)).toEqual([false, false, true]);
  });
  it('tout tient dans le cadre', () => {
    for (const dt of [1.25, 0.5, 0.125]) for (const u of [0.05, 0.15, 0.5]) {
      const vue = calcul(dt, u).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const p of vue.series.flatMap((s) => s.points)) {
        expect(p.x).toBeGreaterThanOrEqual(vue.x.min);
        expect(p.x).toBeLessThanOrEqual(vue.x.max);
        expect(p.y).toBeGreaterThanOrEqual(vue.y.min);
        expect(p.y).toBeLessThanOrEqual(vue.y.max);
      }
    }
  });
});
