import { expect, it } from 'vitest';
import { adversaires, bruite, decoder, memoire, messages, residus } from './dynamiques';

it('distingue mémoire, porte de sortie et état caché', () => {
  expect(memoire(1, 1, 1, 1, false)[1]![0]).toBeCloseTo(Math.tanh(1));
  const [c, h] = memoire(3, 0.5, 1, 0, true)[3]!;
  expect(c).toBeCloseTo(Math.tanh(1) / 4);
  expect(h).toBe(0);
});
it('compare les chemins du gradient', () => {
  expect(residus(3, -0.5)[3]).toEqual([-0.125, 0.125]);
  expect(residus(4, 0)[4]).toEqual([0, 1]);
});
it('propage les messages de proche en proche', () => {
  expect(messages(2, 0.5)[3]).toBe(0);
  expect(messages(3, 0.5)[3]).toBeCloseTo(1 / 32);
});
it('reconstruit une grille à partir de deux coordonnées', () => {
  expect(decoder(1, 1)[0]).toBe(0);
  expect(decoder(1, 1)[24]).toBe(1);
  expect(decoder(0, 0)).toEqual(Array(25).fill(0.5));
});
it('met à jour les deux adversaires dans le bon ordre', () => {
  const [g, d] = adversaires(1, 0.4)[1]!;
  expect(g).toBeCloseTo(-1 + 0.16 / (1 + Math.exp(-0.4)));
  expect(d).toBeCloseTo(1 / (1 + Math.exp(-0.4 * g!)));
});
it('inverse le bruit connu exactement quand l’erreur est nulle', () => {
  for (let t = 11; t <= 20; t++) bruite(t, 0).forEach((v, i) => expect(v).toBeCloseTo(bruite(20 - t, 0)[i]!, 10));
  expect(bruite(20, 0.5)[1]).not.toBeCloseTo(-1);
});
