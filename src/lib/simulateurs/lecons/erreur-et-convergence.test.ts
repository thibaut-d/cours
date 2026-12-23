import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/erreur-et-convergence.json';
import definitions, { arrondi, court, erreurCalculee, modele, pasEfface, pasOptimal, troncature } from './erreur-et-convergence';

const d = definitions['pas-optimal']!;
const calcul = (methode: number, precision: number, exposant: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ methode, precision, exposant }, langue);

describe('erreur et convergence, comparé à Python', () => {
  it.each(python.creux)('creux, méthode $methode, précision $precision', ({ methode, precision, h, erreur }) => {
    expect(pasOptimal(methode, precision) / h).toBeCloseTo(1, 4);
    expect(modele(methode, precision, pasOptimal(methode, precision)) / erreur).toBeCloseTo(1, 4);
  });
  it.each(python.troncature)('troncature à h = 2^-$k', ({ k, avant, centree }) => {
    expect(erreurCalculee(1, 2, 2 ** -k)).toBeCloseTo(avant, 8);
    expect(erreurCalculee(2, 2, 2 ** -k)).toBeCloseTo(centree, 8);
  });
});

describe('ce que montre le simulateur', () => {
  it('le modèle suit la troncature calculée, et plafonne l’arrondi', () => {
    for (const m of [1, 2]) for (const p of [1, 2]) {
      for (let k = 5; k <= 53; k++) {
        const h = 2 ** -k;
        // Math.sin peut se tromper un peu plus que l’arrondi idéal : on laisse un facteur 3.
        expect(erreurCalculee(m, p, h)).toBeLessThan(1.05 * troncature(m, h) + 3 * arrondi(m, p, h));
      }
    }
    expect(erreurCalculee(2, 2, 2 ** -6) / troncature(2, 2 ** -6)).toBeCloseTo(1, 3);
  });
  it('la courbe calculée remonte vraiment', () => {
    for (const m of [1, 2]) {
      const plusFausse = (de: number, a: number) => Math.max(...Array.from({ length: a - de + 1 }, (_, i) => erreurCalculee(m, 2, 2 ** -(de + i))));
      expect(plusFausse(45, 51)).toBeGreaterThan(1000 * plusFausse(17, 26));
    }
  });
  it('les nombres de la question et de l’explication sont affichés', () => {
    expect(calcul(1, 2, -8).bilan).toBe('Creux du modèle : h ≈ 2 × 10⁻⁸, avec une erreur d’environ 2 × 10⁻⁸.');
    expect(calcul(2, 2, -5).bilan).toBe('Creux du modèle : h ≈ 8 × 10⁻⁶, avec une erreur d’environ 2 × 10⁻¹¹.');
    expect(calcul(2, 2, -5, 'en').bilan).toContain('h ≈ 8 × 10⁻⁶');
    expect(calcul(2, 2, -5).instant(0)).toBe('À h = 10⁻⁵ : troncature 9 × 10⁻¹², arrondi au plus 9 × 10⁻¹². Dans le modèle, les deux comptent.');
    expect(calcul(2, 2, -3).instant(0)).toContain('Dans le modèle, la troncature domine.');
    expect(calcul(1, 2, -11).instant(0)).toContain('Dans le modèle, l’arrondi domine.');
    // En float32, le creux va vers la droite et remonte, pour les deux méthodes.
    for (const m of [1, 2]) {
      expect(pasOptimal(m, 1)).toBeGreaterThan(100 * pasOptimal(m, 2));
      expect(modele(m, 1, pasOptimal(m, 1))).toBeGreaterThan(1000 * modele(m, 2, pasOptimal(m, 2)));
    }
    expect(d.reglages['exposant']!.choix.some((c) => c.valeur === d.prediction.essai['exposant'])).toBe(true);
    expect(valeursInitiales(d)).not.toEqual(d.prediction.essai);
  });
  it('le texte s’accorde aux points, à tous les réglages', () => {
    for (const m of [1, 2]) for (const p of [1, 2]) for (const { valeur: e } of d.reglages['exposant']!.choix) {
      const h = 10 ** e;
      const [t, r, vraie] = [troncature(m, h), arrondi(m, p, h), erreurCalculee(m, p, h)];
      const [fr, en] = [calcul(m, p, e).instant(0), calcul(m, p, e, 'en').instant(0)];
      const efface = p === 1 && e <= -8;
      expect(pasEfface(m, p, h)).toBe(efface);
      if (efface) {
        // Pente calculée 0 : l’erreur est la vraie pente entière, cos 1.
        expect(vraie).toBe(Math.cos(1));
        expect(fr).toContain('La pente calculée est 0, l’erreur 0,54');
        expect(en).toContain('The calculated slope is 0, the error 0.54');
        continue;
      }
      expect(vraie).toBeLessThan(1.05 * t + 3 * r);
      expect(fr).toContain(`troncature ${court(t)}, arrondi au plus ${court(r)}. Dans le modèle, `);
      expect(en).toContain(`truncation ${court(t)}, rounding at most ${court(r)}. In the model, `);
      // Quand la troncature domine nettement, le point calculé est tout près d’elle.
      if (t > 100 * r) expect(vraie / t).toBeCloseTo(1, 1);
    }
    expect(calcul(1, 1, -8).instant(0)).toBe('À h = 10⁻⁸ : en float32, 1 + h est arrondi à 1. La pente calculée est 0, l’erreur 0,54 : tous les chiffres sont perdus.');
    expect(calcul(2, 1, -11, 'en').instant(0)).toBe('At h = 10⁻¹¹: in float32, 1 + h and 1 − h are rounded to 1. The calculated slope is 0, the error 0.54: every digit is lost.');
  });
  it('le seuil où 1 + h, puis 1 − h, valent exactement 1', () => {
    for (const [p, k] of [[1, 24], [2, 53]] as const) {
      expect(pasEfface(1, p, 2 ** -(k - 1))).toBe(false);
      expect(pasEfface(1, p, 2 ** -k)).toBe(true);
      expect(pasEfface(2, p, 2 ** -k)).toBe(false);
      expect(pasEfface(2, p, 2 ** -(k + 1))).toBe(true);
    }
  });
  it('écrit les puissances de dix', () => {
    expect([court(1e-5), court(0.00048828), court(9.6e-4)]).toEqual(['10⁻⁵', '5 × 10⁻⁴', '10⁻³']);
  });
  it('le modèle reste dans le cadre', () => {
    for (const m of [1, 2]) for (const p of [1, 2]) {
      const vue = calcul(m, p, -5).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      const model = vue.series.find((s) => s.genre === 'second')!;
      for (const q of model.points) expect(q.y).toBeGreaterThan(vue.y.min);
      if (p === 2) for (const q of model.points) expect(q.y).toBeLessThan(vue.y.max);
    }
  });
});
