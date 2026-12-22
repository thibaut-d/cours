import { describe, expect, it } from 'vitest';
import python from '../references/cercle-et-sinusoides.json';
import { valeursInitiales } from '../index';
import type { Valeurs } from '../types';
import definitions, { angles, position, sommet } from './cercle-et-sinusoides';

const bilan = (id: string, v: Valeurs = {}, langue: 'fr' | 'en' = 'fr') => {
  const d = definitions[id]!;
  const res = d.calculer({ ...valeursInitiales(d), ...d.prediction.essai, ...v }, langue);
  return `${res.instant(res.images - 1)} ${res.bilan}`;
};

describe('calculs comparés à Python', () => {
  it.each(python.positions)('x(t), ω = $omega, φ = $phi, t = $t', ({ omega, phi, t, x }) => {
    expect(position(5, omega, phi, t)).toBeCloseTo(x, 8);
  });
  it.each(python.sommets)('sommet trouvé par balayage, ω = $omega, φ = $phi', ({ omega, phi, t }) => {
    expect(Math.abs(sommet(omega, phi) - t)).toBeLessThan(2e-5);
  });
  it.each(python.angles)('angles du point ($x ; $y)', ({ x, y, arctangente, vrai }) => {
    expect(angles(x, y).arctangente).toBeCloseTo(arctangente, 8);
    expect(angles(x, y).vrai).toBeCloseTo(vrai, 8);
  });
});

describe('les explications ne citent que des nombres affichés', () => {
  it('phase', () => {
    expect(bilan('phase-au-depart')).toContain('À t = 0 : x = 2,5 cm, et x diminue. Maximum à t = −0,105 s, soit 0,105 s plus tôt');
    expect(bilan('phase-au-depart', { phi: -Math.PI / 3 })).toContain('x = 2,5 cm, et x augmente. Maximum à t = 0,105 s, soit 0,105 s plus tard');
    expect(bilan('phase-au-depart', {}, 'en')).toContain('Peak at t = −0.105 s, or 0.105 s earlier');
    expect(bilan('phase-au-depart', { phi: 0 })).toContain('x = 5,0 cm, au bord. Maximum à t = 0,000 s. Période : 0,628 s');
  });
  it('quadrant', () => {
    const t = bilan('quadrant-arctangente');
    for (const n of ['(−3 ; 4)', '−1,33', '−53,1°', '126,9°', '180°']) expect(t).toContain(n);
    expect(bilan('quadrant-arctangente', { x: 3, y: -4 })).toContain('−1,33');
    expect(bilan('quadrant-arctangente', { x: 3 })).toContain('d’accord');
  });
});
