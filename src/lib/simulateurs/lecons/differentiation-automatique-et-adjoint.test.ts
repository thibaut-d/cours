import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/differentiation-automatique-et-adjoint.json';
import definitions, { adjoints, gradient, HEURES, score, temperatures } from './differentiation-automatique-et-adjoint';

const d = definitions['passages-et-jacobienne']!;
const P: number[] = Array(HEURES).fill(0.4);
const c = python.cartes;

describe('adjoint de la pièce, comparé à Python', () => {
  it('températures, score, adjoints et gradient', () => {
    const { mu, g } = gradient(P);
    temperatures(P).forEach((t, k) => expect(t).toBeCloseTo(c.T[k]!, 1));
    expect(score(P)).toBeCloseTo(c.f, 0);
    g.forEach((x, k) => expect(Math.abs(x - c.gradient[k]!)).toBeLessThan(0.06));
    c.adjoints.forEach((x, k) => expect(Math.abs(x - mu[k + 1]!)).toBeLessThan(0.06));
    expect(score(P.map((p, k) => p - 5e-4 * g[k]!))).toBeCloseTo(c.descente, 0);
  });
  it('dérivée de la température finale', () => {
    const fin = adjoints(temperatures(P), [...Array(HEURES).fill(0), 1]);
    c.fin.forEach((x, k) => expect(2.5 * fin[k + 1]!).toBeCloseTo(x, 2));
  });
  it('avec une fenêtre : le retour juste suit la pente, le retour qui l’oublie non', () => {
    const dir = P.map((_, k) => Math.sin(3 * k + 1));
    const pente = (g: number[]) => g.reduce((s, x, k) => s + x * dir[k]!, 0);
    const f = (h: number) => score(P.map((p, k) => p + h * dir[k]!), 0.01);
    const D = (f(1e-4) - f(-1e-4)) / 2e-4;
    expect(Math.abs(D - pente(gradient(P, 0.01).g))).toBeLessThan(1e-4);
    expect(Math.abs(D - pente(gradient(P, 0.01, 0).g))).toBeGreaterThan(1);
  });
});

it('boucle de Newton arrêtée après un tour : valeur juste, dérivée en retard', () => {
  let [x, dx, tours] = [2.001, 0, 0];
  while (Math.abs(x * x - 4) > 1e-6) {
    [x, dx] = [(x + 4 / x) / 2, (dx + 1 / x - (4 / x ** 2) * dx) / 2];
    tours++;
  }
  const r = c.pieges.racine_depart_2001;
  expect(tours).toBe(r.tours);
  expect(tours).toBe(1);
  expect(Math.abs(x - 2)).toBeLessThan(1e-6);
  expect(x - 2).toBeCloseTo(r.erreur, 8);
  expect(dx).toBeCloseTo(r.derivee, 5);
  expect(dx.toFixed(4)).toBe('0.2499');
});

describe('ce que montre le simulateur', () => {
  it('le bilan est vrai à tous les réglages, dans les deux langues', () => {
    for (const { n, m, direct, inverse } of python.simulateur) {
      const [fr, en] = [d.calculer({ n, m }, 'fr'), d.calculer({ n, m }, 'en')];
      const s = (v: number) => (v === 1 ? '' : 's');
      expect(fr.images).toBe(Math.max(direct, inverse) + 1);
      expect(fr.bilan).toContain(`${direct} passage${s(direct)} en mode direct, ${inverse} passage${s(inverse)} en mode inverse`);
      expect(en.bilan).toContain(`${direct} pass${direct === 1 ? '' : 'es'} in forward mode, ${inverse} pass${inverse === 1 ? '' : 'es'} in reverse mode`);
      expect(fr.bilan).toContain(direct === inverse ? 'à égalité' : direct < inverse ? 'Le mode direct est' : 'Le mode inverse est');
      expect(en.bilan).toContain(direct === inverse ? 'tied' : direct < inverse ? 'Forward mode is' : 'Reverse mode is');
      for (let i = 0; i < fr.images; i++) {
        const v = fr.dessin(i);
        if (estTableau(v)) throw new Error('graphique attendu');
        expect(v.series[2]!.points).toHaveLength(Math.min(i, m) * n);
        // « fini » apparaît au tour où le mode a rempli toute la grille, et pas avant.
        expect(fr.instant(i).match(/fini/g)?.length ?? 0).toBe(Number(i >= n) + Number(i >= m));
        expect(en.instant(i).match(/done/g)?.length ?? 0).toBe(Number(i >= n) + Number(i >= m));
      }
    }
  });
  it('la question, l’essai et l’explication', () => {
    const r = d.calculer(d.prediction.essai, 'fr');
    expect(r.bilan).toContain('3 passages en mode direct, 24 passages en mode inverse');
    expect(r.instant(3)).toContain('3 colonnes sur 3, fini');
    expect(valeursInitiales(d)).not.toEqual(d.prediction.essai);
  });
});
