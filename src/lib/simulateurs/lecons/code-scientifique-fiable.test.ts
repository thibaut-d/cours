import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/code-scientifique-fiable.json';
import definitions, { EXACT, FAUTIVE, JUSTE, piece } from './code-scientifique-fiable';

const d = definitions['deux-programmes']!;
const cases = (v: Record<string, number>) => {
  const vue = d.calculer(v, 'fr').dessin(0);
  if (!estTableau(vue)) throw new Error('tableau attendu');
  return vue.lignes;
};

describe('code scientifique fiable, comparé à Python', () => {
  it('réponse exacte', () => expect(EXACT).toBeCloseTo(python.exact, 8));
  it.each(python.ecarts)('écarts au pas de $dt h', ({ dt, juste, fautif }) => {
    expect(piece(dt, JUSTE) - EXACT).toBeCloseTo(juste, 8);
    expect(piece(dt, FAUTIVE) - EXACT).toBeCloseTo(fautif, 8);
  });
});

describe('ce que dit le simulateur', () => {
  it('au départ, les deux passent et aucun écart ne dévoile la réponse', () => {
    expect(cases(valeursInitiales(d)).map((l) => l.slice(2))).toEqual([['passe', '—'], ['passe', '—']]);
    expect(d.calculer(valeursInitiales(d), 'fr').instant(0)).toBe('Tolérance de 0,5 °C, pas de 1 h. Programme juste : passe. Programme fautif : passe.');
  });
  it('l’essai donne la réponse et les nombres de l’explication', () => {
    expect(cases(d.prediction.essai).map((l) => l.slice(2))).toEqual([['échoue', '0,29 °C'], ['passe', '—']]);
    expect(d.calculer(d.prediction.essai, 'en').instant(0)).toBe('Tolerance of 0.1 °C, step of 1 h. The correct program fails, with a gap of 0.29 °C. The faulty program passes.');
    expect(d.prediction.explication.fr).toContain('0,29 °C');
    expect(cases({ tolerance: 0.1, dt: 0.1 }).map((l) => l[2])).toEqual(['passe', 'échoue']);
  });
  it('verdicts des neuf réglages', () => {
    const verdicts = [0.5, 0.1, 0.02].map((tolerance) => [1, 0.1, 0.01].map((dt) => cases({ tolerance, dt }).map((l) => (l[2] === 'passe' ? 'o' : 'n')).join('')));
    expect(verdicts).toEqual([['oo', 'oo', 'oo'], ['no', 'on', 'on'], ['nn', 'nn', 'on']]);
  });
});
