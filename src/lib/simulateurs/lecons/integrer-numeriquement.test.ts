import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/integrer-numeriquement.json';
import definitions, { aire, COURBES, erreur, MORCEAUX } from './integrer-numeriquement';

const d = definitions['aire-et-nombre-d-intervalles']!;
const calcul = (n: number, methode: number, courbe = 1, langue: 'fr' | 'en' = 'fr') => d.calculer({ n, methode, courbe }, langue);

describe('intégrer numériquement, comparé à Python', () => {
  it.each(python.simulateur)('courbe $courbe, méthode $methode, n = $n', ({ courbe, methode, n, aire: a, erreur: e }) => {
    expect(aire(COURBES[courbe]!.f, 0, 10, n, methode)).toBeCloseTo(a, 5);
    expect(erreur(courbe, n, methode)).toBeCloseTo(e, 6);
  });
  it('Simpson est exact au degré 3, pas au degré 4 ; les trapèzes au degré 1', () => {
    expect(aire((t) => t ** 3, 0, 10, 2, 3)).toBeCloseTo(2500, 8);
    expect(aire((t) => t ** 4, 0, 10, 2, 3)).toBeCloseTo(20000 + 2500 / 3, 6);
    expect(aire((t) => 3 * t + 1, 0, 10, 2, 2)).toBeCloseTo(160, 8);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de l’explication sont affichés', () => {
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toContain('elle a été divisée par 4,0');
    const b = calcul(8, 3).bilan;
    for (const t of ['0,00513 Wh', '0,0817 Wh', 'divisée par 15,9']) expect(b).toContain(t);
    for (const t of ['0.00513 Wh', '0.0817 Wh', 'divided by 15.9']) expect(calcul(8, 3, 1, 'en').bilan).toContain(t);
    expect(calcul(2, 3).bilan).not.toContain('divisée');
  });
  it('puissance douce : ordres 2, 2 et 4 ; avec un saut : ordre 1 pour toutes', () => {
    for (const methode of [1, 2, 3]) for (const n of MORCEAUX.slice(1)) {
      const q = (c: number) => erreur(c, n / 2, methode) / erreur(c, n, methode);
      expect(Math.abs(Math.log2(q(1)) - (methode === 3 ? 4 : 2))).toBeLessThan(0.05);
      expect(q(2)).toBeCloseTo(2, 9);
    }
  });
  it('le tracé tient dans le cadre, loin des arrondis', () => {
    for (const methode of [1, 2, 3]) for (const courbe of [1, 2]) {
      const vue = calcul(32, methode, courbe).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const q of s.points) {
        expect(q.y).toBeGreaterThan(vue.y.min);
        expect(q.y).toBeLessThan(vue.y.max);
      }
    }
  });
});
