import { describe, expect, it } from 'vitest';
import { valeursInitiales } from '../index';
import python from '../references/deriver-et-integrer.json';
import definitions, { position, sommeRectangles, vitesse } from './deriver-et-integrer';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);

describe('dériver et intégrer, comparé à Python', () => {
  it.each(python.tangentes)('position et pente à $t s', ({ t, p, v }) => {
    expect(position(t)).toBeCloseTo(p, 6);
    expect(vitesse(t)).toBeCloseTo(v, 6);
  });
  it.each(python.sommes)('rectangles de $dt s', ({ dt, bas, haut }) => {
    expect(sommeRectangles(dt, false)).toBeCloseTo(bas, 8);
    expect(sommeRectangles(dt, true)).toBeCloseTo(haut, 8);
    expect(bas).toBeLessThan(python.distance);
    expect(haut).toBeGreaterThan(python.distance);
  });
  it('la vraie distance est 100 m', () => expect(python.distance).toBeCloseTo(100, 9));
});

describe('ce que disent les simulateurs', () => {
  it('tangente : les nombres de la question et de l’explication sont affichés', () => {
    const d = definitions['tangente-voiture']!;
    const depart = d.calculer(valeursInitiales(d), 'fr');
    expect(depart.instant(0)).toContain('31,25 m');
    expect(depart.bilan).toContain('11,25 m/s');
    expect(calcul('tangente-voiture', { t: 15 }).instant(0)).toContain('168,75 m');
    expect(calcul('tangente-voiture', { t: 15 }).bilan).toContain('11,25 m/s');
    expect(calcul('tangente-voiture', { t: 15 }, 'en').bilan).toContain('11.25 m/s');
  });
  it('rectangles : 14 m de trop, puis 7,25 m', () => {
    const d = definitions['rectangles-distance']!;
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toContain('14,00 m de trop');
    expect(calcul('rectangles-distance', { dt: 1, fin: 1 }).bilan).toContain('7,25 m de trop');
    expect(calcul('rectangles-distance', { dt: 1, fin: 0 }).bilan).toContain('7,75 m en moins');
    expect(calcul('rectangles-distance', { dt: 1, fin: 1 }, 'en').bilan).toContain('7.25 m too large');
  });
});
