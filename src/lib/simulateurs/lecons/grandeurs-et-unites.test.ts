import { describe, expect, it } from 'vitest';
import python from '../references/grandeurs-et-unites.json';
import { valeursInitiales } from '../index';
import definitions, { chutes } from './grandeurs-et-unites';

const d = definitions['trois-formules']!;

describe('trois formules de chute', () => {
  it.each(python.chutes)('comparées à Python : $h m, unité de $unite s', ({ h, unite, bruts, secondes }) => {
    const calcul = chutes(h, unite);
    bruts.forEach((b, i) => expect(calcul.bruts[i]! / b).toBeCloseTo(1, 12));
    secondes.forEach((s, i) => expect(calcul.secondes[i]! / s).toBeCloseTo(1, 12));
  });

  it.each(['fr', 'en'] as const)('question et explication ne citent que des durées affichées (%s)', (langue) => {
    const depart = valeursInitiales(d);
    const avant = d.calculer(depart, langue).bilan;
    const essai = d.calculer({ ...depart, ...d.prediction.essai }, langue).bilan;
    const durees = (t: string) => t.match(/\d+[.,]\d+ s/g) ?? [];
    expect(durees(d.prediction.question[langue]).length).toBe(4);
    for (const t of durees(d.prediction.question[langue])) expect(avant).toContain(t);
    expect(durees(d.prediction.explication[langue]).length).toBe(2);
    for (const t of durees(d.prediction.explication[langue])) expect(essai).toContain(t);
  });

  it('seules B et C résistent au changement d’unité ; A vaut le double à 80 m', () => {
    const [s, min] = [chutes(20, 1).secondes, chutes(20, 60).secondes];
    expect([0, 1, 2].map((i) => Math.abs(s[i]! - min[i]!) < 1e-9)).toEqual([false, true, true]);
    const [a, , c] = chutes(80, 1).secondes;
    expect(a! / c!).toBeCloseTo(2, 1);
  });
});
