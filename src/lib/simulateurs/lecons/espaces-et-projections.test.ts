import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/espaces-et-projections.json';
import definitions, { B, lectures, projection } from './espaces-et-projections';

const pesees = (x1: number, x2: number, x3: number, langue: 'fr' | 'en' = 'fr') => definitions['trois-pesees']!.calculer({ x1, x2, x3 }, langue);
const droite = (angle: number, decalage: number, langue: 'fr' | 'en' = 'fr') => definitions['droite-de-projection']!.calculer({ angle, decalage }, langue);

describe('espaces et projections, comparé à Python', () => {
  it.each(python.pesees)('lectures de $x', ({ x, b }) => expect(lectures(x)).toEqual(b));
  it.each(python.projections)('droite à $angle°, décalage $decalage', ({ angle, decalage, p, erreur }) => {
    const s = projection(angle, decalage);
    expect(s.p.x).toBeCloseTo(p[0]!, 6);
    expect(s.p.y).toBeCloseTo(p[1]!, 6);
    expect(s.erreur).toBeCloseTo(erreur, 6);
  });
});

describe('ce que disent les simulateurs', () => {
  it('les nombres de l’explication des pesées sont affichés', () => {
    expect(pesees(5, 8, 7).bilan).toBe('Colis modifiés : 0. Lectures changées : 0.');
    expect(pesees(6, 7, 8).bilan).toBe('Colis modifiés : 3. Lectures changées : 0.');
    expect(pesees(4, 9, 6).bilan).toBe('Colis modifiés : 3. Lectures changées : 0.');
    expect(pesees(6, 8, 7, 'en').bilan).toBe('Parcels changed: 1. Readings changed: 2.');
  });
  it('les nombres de l’explication de la projection sont affichés', () => {
    expect(droite(30, 0).instant(0)).toContain('longueur de 10,0. Droite à 30° de b. De 0 au point p : 8,7');
    expect(droite(30, 0).bilan).toBe('Longueur de l’erreur : 5,0. Angle entre l’erreur et la droite : 90°.');
    for (const d of [-2, 2]) {
      expect(droite(30, d).bilan).toContain('5,4');
      expect(droite(30, d).bilan).not.toContain('90°');
    }
    expect(droite(30, 0, 'en').bilan).toContain('5.0');
  });
  it('l’état de départ ne montre pas la réponse', () => {
    const d = definitions['droite-de-projection']!;
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toBe('Longueur de l’erreur : 0,0. b est sur la droite.');
  });
  it('b et le point p restent dans le cadre', () => {
    for (const angle of [0, 30, 45, 60, 90]) for (const decalage of [-2, 0, 2]) {
      const vue = droite(angle, decalage).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const q of [B, projection(angle, decalage).p]) {
        expect(q.y).toBeGreaterThan(vue.y.min);
        expect(q.y).toBeLessThan(vue.y.max + 1);
        expect(q.x).toBeGreaterThan(vue.x.min);
        expect(q.x).toBeLessThan(vue.x.max);
      }
    }
  });
});
