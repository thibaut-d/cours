import { describe, it, expect } from 'vitest';
import { attention, convolution, mlp } from './calculs';
import { liens, reperes } from './reperes';

describe('Exemples de l’atlas', () => {
  it('retrouve le critère d’inspection et sa frontière', () => {
    for (let i = 0; i <= 20; i++)
      for (let j = 0; j <= 20; j++) expect(mlp(i / 20, j / 20, 1).score > 0).toBe(Math.abs(i - j) > 10);
    expect(mlp(0.55, 0.3, 2).score).toBe(0);
    expect(mlp(1, 0.25, 0).score).toBe(-0.5);
    expect(mlp(0.25, 1, 0).score).toBe(0.25);
  });
  it('vérifie la dérivée de la perte par différence centrée', () => {
    const perte = (w: number) => mlp(1, 0.25, w).score ** 2 / 2;
    expect(mlp(1, 0.25, 1).gradient).toBeCloseTo((perte(1.001) - perte(0.999)) / 0.002, 9);
    expect(mlp(1, 0.25, 0.98125).score).toBeCloseTo(0.2359375, 9);
  });
  it('retrouve les douze sorties de Conv2d sans retourner le filtre', () => {
    const carte = [0, 2, 0, 0, 0, 1, 1, 0, 0, 0, 2, 0];
    for (const gain of [-2, -1, 0, 1, 2])
      carte.forEach((v, i) => expect(convolution(i, gain).valeur).toBeCloseTo(gain * v));
  });
  it('retrouve les sorties de SDPA et bloque le futur', () => {
    [2.99302031, 4.52442891, 10 / 3].forEach((z, i) => {
      const a = attention(i, 1, 1, 0, false);
      expect(a.sortie).toBeCloseTo(z, 4);
      expect(a.poids.reduce((s, p) => s + p)).toBeCloseTo(1, 12);
    });
    for (const v of [0, 5, 9]) {
      expect(attention(0, 1, 1, v, true).sortie).toBe(2);
      expect(attention(1, 1, 1, v, true).poids[2]).toBe(0);
    }
    expect(attention(0, -3, 3, 9, false).poids[0]).toBeLessThan(0.001);
  });
  it('relie tous les repères sans référence orpheline', () => {
    const noms = reperes.map((r) => r.nom);
    expect(new Set(noms).size).toBe(noms.length);
    expect(new Set(liens.flatMap(([a, b]) => [a, b]))).toEqual(new Set(noms));
    expect(reperes.every((r) => new URL(r.url).protocol === 'https:')).toBe(true);
  });
});
