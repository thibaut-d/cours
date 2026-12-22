import { describe, expect, it } from 'vitest';
import { valeursInitiales } from '../index';
import python from '../references/taylor-et-series.json';
import definitions, { court, polyLog, polySinus } from './taylor-et-series';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);

describe('Taylor et séries, comparé à Python (calcul exact en fractions)', () => {
  it.each(python.sinus)('sin, degré $n, x = $x', ({ n, x, p, erreur }) => {
    expect(polySinus(n, x)).toBeCloseTo(p, 10);
    expect(Math.abs(polySinus(n, x) - Math.sin(x)) / erreur).toBeCloseTo(1, 6);
  });
  it.each(python.logarithme)('ln(1 + x), degré $n, x = $x', ({ n, x, p, erreur }) => {
    expect(polyLog(n, x) / p).toBeCloseTo(1, 10);
    // Très petite, l’erreur est touchée par les arrondis de la machine : une part en mille près.
    if (erreur > 1e-12) expect(Math.abs(polyLog(n, x) - Math.log(1 + x)) / erreur).toBeCloseTo(1, 5);
  });
});

describe('ce que disent les simulateurs', () => {
  it('les nombres de la question et de l’explication sont affichés, sin', () => {
    const d = definitions['taylor-sinus']!;
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toBe('Erreur : 0,0081.');
    const b = d.calculer(d.prediction.essai, 'fr').bilan;
    expect(b).toBe('Erreur : 0,24. En x = 1 rad, avec le même degré, elle vaut 0,0081 : environ 30 fois moins.');
    expect(d.calculer(d.prediction.essai, 'en').bilan).toContain('about 30 times smaller');
  });
  it('monter le degré recule le décrochage et le rend plus brusque', () => {
    const e = (n: number, x: number) => Math.abs(polySinus(n, x) - Math.sin(x));
    for (const x of [1, 2, 3, 4]) for (const n of [1, 3, 5, 7]) {
      expect(e(n + 2, 2)).toBeLessThan(e(n, 2));
      expect(e(n + 2, x) / e(n + 2, x / 2)).toBeGreaterThan(e(n, x) / e(n, x / 2));
    }
  });
  it('les nombres de la question et de l’explication sont affichés, ln', () => {
    const d = definitions['taylor-logarithme']!;
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toContain('Erreur : 0,84.');
    expect(d.calculer(d.prediction.essai, 'fr').bilan).toBe('Erreur : 98. Taille du dernier terme ajouté : 170.');
    expect(calcul('taylor-logarithme', { n: 20, x: 0.5 }).bilan).toContain('Erreur : 1,5 × 10⁻⁸.');
    expect(calcul('taylor-logarithme', { n: 20, x: 0.5 }, 'en').bilan).toContain('Error: 1.5 × 10⁻⁸.');
  });
  it('écrit les petits nombres', () => {
    expect(court(0.0081, 'fr')).toBe('0,0081');
    expect(court(2.5e-8, 'en')).toBe('2.5 × 10⁻⁸');
    expect(court(1.2e-11, 'fr')).toBe('1,2 × 10⁻¹¹');
  });
});
