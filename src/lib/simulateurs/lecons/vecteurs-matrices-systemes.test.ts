import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/vecteurs-matrices-systemes.json';
import definitions, { COLONNES_1, COLONNES_2, determinant, deuxPieces } from './vecteurs-matrices-systemes';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);
const couple = (c: number[]) => [c[0]!, c[1]!] as const;

describe('vecteurs, matrices et systèmes, comparé à Python', () => {
  it('toutes les colonnes proposées sont comparées', () => {
    expect(python.aires.map(({ c1, c2 }) => [c1, c2])).toEqual(COLONNES_1.flatMap((c1) => COLONNES_2.map((c2) => [c1, c2])));
  });
  it.each(python.aires)('aire signée de $c1 et $c2', ({ c1, c2, aire }) => {
    expect(determinant(couple(c1), couple(c2))).toBeCloseTo(aire, 9);
  });
  it.each(python.systemes)('pertes $g W/K, $p2 W dans la pièce 2', ({ g, p2, cas, x }) => {
    const s = deuxPieces(g, p2);
    expect(s.cas).toBe(cas);
    expect(s.x).toHaveLength(x.length);
    s.x.forEach((v, i) => expect(v).toBeCloseTo(x[i]!, 8));
  });
  it('nombres des trois pièces dans la leçon', () => {
    expect(python.trois_pieces.ecarts).toEqual({ chauffage: [11, 3, 1], appareil: [1, 3, 1], soleil: [2, 2, 2], hier: [4, 8, 4] });
    expect(python.trois_pieces.inverse_fois_600).toEqual([[11, 3, 1], [3, 9, 3], [1, 3, 11]]);
  });
});

describe('ce que disent les simulateurs', () => {
  it('les nombres des explications sont affichés', () => {
    expect(calcul('image-du-carre', { c1: 0, c2: 2 }).bilan).toBe('Aire de l’image : 1.');
    expect(calcul('image-du-carre', { c1: 2, c2: 3 }).bilan).toContain('devient 0');
    expect(calcul('image-du-carre', { c1: 3, c2: 4 }).bilan).toBe('Aire de l’image : 1. Le carré est aussi retourné, comme dans un miroir.');
    expect(calcul('deux-pieces', { g: 0, p2: 0 }).bilan).toContain('Aucune solution');
    expect(calcul('deux-pieces', { g: 0, p2: 0 }).instant(0)).toContain('x₁ − x₂ = 30 °C, le second x₁ − x₂ = 0 °C');
    expect(calcul('deux-pieces', { g: 0, p2: -600 }).bilan).toContain('Une infinité');
    expect(calcul('deux-pieces', { g: 0, p2: 0 }, 'en').bilan).toContain('No solution');
    const d = definitions['deux-pieces']!;
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toBe('Une seule solution : x₁ = 11,25 °C et x₂ = 3,75 °C.');
  });
  it('chaque solution est sur les deux droites et dans le cadre', () => {
    for (const { g, p2, cas } of python.systemes) {
      const vue = calcul('deux-pieces', { g, p2 }).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      expect(vue.series).toHaveLength(cas === 'une' ? 3 : 2);
      if (cas !== 'une') continue;
      const s = vue.series[2]!.points[0]!;
      for (const { points: [p, q] } of vue.series.slice(0, 2)) expect(p!.y + ((q!.y - p!.y) * (s.x - p!.x)) / (q!.x - p!.x)).toBeCloseTo(s.y, 8);
      for (const v of [s.x, s.y]) { expect(v).toBeGreaterThan(-20); expect(v).toBeLessThan(80); }
    }
  });
});
