import { describe, expect, it } from 'vitest';
import python from '../references/nombres-complexes.json';
import { valeursInitiales } from '../index';
import type { Valeurs } from '../types';
import definitions, { argument, ecrire, exponentielle, module, oscillation, produit, racine } from './nombres-complexes';

const bilan = (id: string, v: Valeurs = {}, langue: 'fr' | 'en' = 'fr') => {
  const d = definitions[id]!;
  const res = d.calculer({ ...valeursInitiales(d), ...d.prediction.essai, ...v }, langue);
  return `${res.instant(res.images - 1)} ${res.bilan}`;
};

describe('calculs comparés à Python', () => {
  it.each(python.produits)('(2 + i) × ($u + i·$v)', ({ u, v, re, im, longueur, angle }) => {
    const p = produit({ re: 2, im: 1 }, { re: u, im: v });
    expect(p.re).toBeCloseTo(re, 10);
    expect(p.im).toBeCloseTo(im, 10);
    expect(module(p)).toBeCloseTo(longueur, 8);
    if (longueur) expect(argument(p)).toBeCloseTo(angle, 8);
  });
  it.each(python.spirales)('spirale intégrée pas à pas, a = $a, b = $b, t = $t', ({ a, b, t, re, im }) => {
    expect(exponentielle(a, b, t).re).toBeCloseTo(re, 7);
    expect(exponentielle(a, b, t).im).toBeCloseTo(im, 7);
  });
  it('racine de l’oscillateur', () => {
    const s = racine(1, 2, 100);
    expect(s.re).toBeCloseTo(python.racine.re, 9);
    expect(s.im).toBeCloseTo(python.racine.im, 9);
    expect(module(s)).toBeCloseTo(10, 9);
  });
  it.each(python.oscillateur)('masse lâchée, t = $t', ({ t, x }) => {
    expect(oscillation(5, racine(1, 2, 100), t)).toBeCloseTo(x, 7);
  });
});

it('écrit les nombres complexes entiers', () => {
  expect([[2, 1], [-1, -1], [0, 1], [0, -2], [3, 0], [0, 0]].map(([re, im]) => ecrire({ re: re!, im: im! }))).toEqual(['2 + i', '−1 − i', 'i', '−2i', '3', '0']);
});

describe('les explications ne citent que des nombres affichés', () => {
  it('multiplier', () => {
    const t = bilan('multiplier-tourner');
    for (const n of ['z · w = 1 + 3i', '26,6°', '71,6°', '2,24', '3,16', '45,0°', '1,41']) expect(t).toContain(n);
    expect(bilan('multiplier-tourner', {}, 'en')).toContain('w has length 1.41, angle 45.0°');
    expect(bilan('multiplier-tourner', { u: 0, v: 0 })).toContain('pas d’angle');
  });
  it('spirale', () => {
    expect(bilan('spirale-exposant')).toContain('se ferme. À 1,5 s, la distance au centre vaut 0,223 et le point a fait 4,77 tours.');
    expect(bilan('spirale-exposant', { b: 10 })).toContain('0,223 et le point a fait 2,39 tours');
    expect(bilan('spirale-exposant', { a: 0 })).toContain('reste sur le cercle');
    expect(bilan('spirale-exposant', { a: 0.4 })).toContain('s’ouvre. À 1,5 s, la distance au centre vaut 1,822');
    expect(bilan('spirale-exposant', { b: 0 })).toContain('0,00 tour.');
    expect(bilan('spirale-exposant', { b: -10 }, 'en')).toContain('2.39 turns, clockwise');
  });
});
