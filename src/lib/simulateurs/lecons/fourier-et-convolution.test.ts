import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/fourier-et-convolution.json';
import definitions, { gain, instantSommet, moyenne, somme } from './fourier-et-convolution';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);

describe('Fourier et convolution, comparé à Python', () => {
  it.each(python.sommes)('$forme, $N sinusoïdes', ({ forme, N, sommet, instant, autres }) => {
    const f = forme as 'creneau' | 'triangle';
    expect(somme(f, N, instantSommet(f, N))).toBeCloseTo(sommet, 6);
    expect(instantSommet(f, N)).toBeCloseTo(instant, 4);
    autres.forEach((y, i) => expect(somme(f, N, 0.03 + 0.09 * i)).toBeCloseTo(y, 6));
  });
  it.each(python.moyennes)('moyenne, ω = $w, D = $D', ({ w, D, amplitude, valeurs }) => {
    expect(5 * gain(w, D)).toBeCloseTo(amplitude, 5);
    valeurs.forEach((y, i) => expect(moyenne(5, w, D, 0.3 * i)).toBeCloseTo(y, 5));
  });
});

describe('ce que disent les simulateurs', () => {
  const S = 'somme-de-sinusoides-et-saut', M = 'moyenne-sur-une-duree';
  it('les nombres des questions et des explications sont affichés', () => {
    expect(calcul(S, { N: 5, forme: 1, vue: 1 }).bilan).toMatch(/0,45 ms.*9,1 % du saut/);
    expect(calcul(S, { N: 50, forme: 1, vue: 1 }).bilan).toMatch(/0,05 ms.*9,0 % du saut/);
    expect(calcul(S, { N: 50, forme: 1, vue: 2 }, 'en').bilan).toContain('9.0% of the jump');
    expect(calcul(S, { N: 5, forme: 2, vue: 1 }).bilan).toContain('ne le dépasse pas');
    expect(calcul(M, { D: 2, w: 10 }).bilan).toContain('0,314 s, affiche une amplitude de 3,18 cm');
    expect(calcul(M, { D: 4, w: 10 }).bilan).toContain('0,628 s, affiche une amplitude de 0,00 cm');
    expect(calcul(M, { D: 6, w: 10 }, 'en').bilan).toContain('0.942 s, shows an amplitude of 1.06 cm');
  });
  it('un sommet hors de la vue rapprochée est annoncé, et seulement lui', () => {
    for (const forme of [1, 2]) for (const N of [1, 2, 5, 10, 50]) for (const langue of ['fr', 'en'] as const) {
      const hors = /hors de cette vue|outside this view/;
      const cache = forme === 2 || N < 5;
      expect(hors.test(calcul(S, { N, forme, vue: 2 }, langue).bilan)).toBe(cache);
      expect(hors.test(calcul(S, { N, forme, vue: 1 }, langue).bilan)).toBe(false);
    }
    expect(calcul(S, { N: 50, forme: 2, vue: 1 }).bilan).toContain('jusqu’à 0,996');
  });
  it('la zone moyennée couvre toujours toute la durée D, dans le cadre', () => {
    for (const w of [5, 10]) for (const D of [1, 2, 4, 6, 8]) for (const i of [0, 30, 75]) {
      const vue = calcul(M, { D, w }).dessin(i);
      if (estTableau(vue)) throw new Error('graphique attendu');
      const xs = vue.series[0]!.points.map((p) => p.x);
      expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo((D * Math.PI) / 20, 9);
      expect(Math.min(...xs)).toBeGreaterThanOrEqual(vue.x.min);
    }
  });
  it('les courbes restent dans le cadre, à tous les réglages', () => {
    for (const [id, d] of Object.entries(definitions)) {
      const combinaisons = Object.entries(d.reglages).reduce<Record<string, number>[]>((l, [cle, r]) => l.flatMap((v) => r.choix.map((c) => ({ ...v, [cle]: c.valeur }))), [{}]);
      for (const v of combinaisons) {
        const res = calcul(id, v);
        for (const i of [0, Math.floor(res.images / 2), res.images - 1]) {
          const vue = res.dessin(i);
          if (estTableau(vue)) throw new Error('graphique attendu');
          for (const s of vue.series) for (const q of s.points) expect(Math.abs(q.y)).toBeLessThanOrEqual(vue.y.max);
        }
      }
    }
  });
});
