import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/fonctions-et-echelles.json';
import definitions, { ecartDroite, erreur, LOIS } from './fonctions-et-echelles';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);

describe('fonctions et échelles, comparé à Python', () => {
  it.each(python.ecarts)('loi $loi, échelle $echelle', ({ loi, echelle, ecart }) => {
    expect(ecartDroite(loi, echelle)).toBeCloseTo(ecart, 5);
  });
  it.each(python.valeurs)('loi $loi en x = $x', ({ loi, x, y }) => {
    expect(LOIS[loi]!.f(x) / y).toBeCloseTo(1, 9);
  });
  it.each(python.pentes)('erreur d’ordre $p, k = $k', ({ p, k, pente, milieu }) => {
    expect(Math.log10(erreur(k, p, 1) / erreur(k, p, 0.01)) / 2).toBeCloseTo(pente, 9);
    expect(erreur(k, p, 0.1) / milieu).toBeCloseTo(1, 9);
  });
});

describe('ce que disent les simulateurs', () => {
  it('chaque loi a sa droite, et une seule', () => {
    const droites = Object.keys(LOIS).map((loi) => [0, 1, 2].filter((echelle) => calcul('courbe-ou-droite', { loi: Number(loi), echelle }).bilan.startsWith('C’est une droite')));
    expect(droites).toEqual([[0], [2], [2], [1], [1]]);
  });
  it('les nombres de l’explication sont affichés', () => {
    expect(calcul('courbe-ou-droite', { loi: 3, echelle: 2 }).bilan).toContain('0 %');
    expect(calcul('courbe-ou-droite', { loi: 3, echelle: 1 }).bilan).toContain('27 %');
    expect(calcul('courbe-ou-droite', { loi: 3, echelle: 1 }, 'en').bilan).toContain('27%');
    const d = definitions['pente-et-constante']!;
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toContain('la pente vaut 2');
    expect(calcul('pente-et-constante', { p: 2, k: 10 }).bilan).toContain('par 100 : la pente vaut 2');
    expect(calcul('pente-et-constante', { p: 3, k: 10 }).bilan).toContain('la pente vaut 3');
    expect(calcul('pente-et-constante', { p: 2, k: 10 }).instant(0)).toBe('À Δt = 0,1 s, E = 0,1 m. À Δt = 1 s, E = 10 m.');
  });
  it('les axes en puissances de dix contiennent les courbes', () => {
    for (const p of [1, 2, 3]) for (const k of [1, 10, 100]) {
      const vue = calcul('pente-et-constante', { p, k }).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const q of s.points) {
        expect(q.y).toBeGreaterThanOrEqual(vue.y.min * 0.999);
        expect(q.y).toBeLessThanOrEqual(vue.y.max * 1.001);
      }
    }
  });
});
