import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/propager-des-incertitudes.json';
import definitions, { coefficients, duree, facture, MOIS, propager, TIRAGES } from './propager-des-incertitudes';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);
const A = 'dix-pour-cent', B = 'avril-doux';

describe('propagation, comparée à Python', () => {
  it.each(python.table)('isolation à $e %, $Q W gratuits', ({ e, Q, factures, relatif }) => {
    [-1, 0, 1].forEach((s, i) => expect(facture(40 * (1 + (s * e) / 100), 5, Q)).toBeCloseTo(factures[i]!, 2));
    expect(100 * (facture(40 * (1 + e / 100), 5, Q) / facture(40, 5, Q) - 1)).toBeCloseTo(relatif, 1);
  });
  it.each(python.methodes)('mois $mois, $e %', ({ mois, e, q, part, moyenne, coefficients: c }) => {
    const { Td, Q } = MOIS[mois]!, u = 0.4 * e, t = propager(mois, e, 2);
    coefficients((z) => facture(40 + u * z, Td, Q)).forEach((v, k) => expect(v).toBeCloseTo(c[k]!, 4));
    // Mille tirages : écarts permis d’environ trois erreurs types.
    expect(Math.abs((t.payants + t.negatifs) / TIRAGES - part)).toBeLessThan(0.047);
    expect(Math.abs(t.moyenne - moyenne)).toBeLessThan(0.16 * u);
    expect(Math.abs(t.haut - q[1]!)).toBeLessThan(0.6 * u);
    expect(Math.abs(t.bas - q[0]!)).toBeLessThan(0.6 * u);
  });
  it.each(python.cartes.duree)('durée du réchauffage, G = %s W/K', (G, h) => (h === null ? expect(duree(G!)).toBe(Infinity) : expect(duree(G!)).toBeCloseTo(h!, 1)));
});

describe('nombres des cartes', () => {
  const { cartes, tirages } = python;
  it('l’essai et le grand calcul, graines différentes', () => {
    expect(tirages.grand).toEqual({ rangs: [9719, 9750, 9781], euros: [86, 86.8, 87.7] });
    expect(tirages.essai.euros).toEqual([85.2, 87.9, 89.6]);
    expect(tirages.histogramme.reduce((a, b) => a + b)).toBe(10000);
    expect(tirages.traits[9750 - tirages.rang]).toBeCloseTo(86.8, 1);
  });
  it('risque de dépasser 80 € : selon G, puis si la chaleur gratuite est fixe elle aussi', () => {
    expect(cartes.plus80).toEqual([0.068, 0.002, 0.029, 0.143]);
    expect(cartes.risque_Q.map(([, p]) => Math.round(p!))).toEqual([53, 7, 0]);
  });
  it('avril : 4 et 5 simulations d’accord et fausses de 5 %, erreur de 2 à 9 % jusqu’à 20', () => {
    const [quatre, cinq] = cartes.avril;
    expect(Math.abs(quatre![1]! - cinq![1]!)).toBeLessThan(0.002);
    expect([quatre![2], cinq![2]].map((v) => Math.round(v!))).toEqual([5, 5]);
    const e = cartes.avril.map(([, , v]) => Math.round(v!));
    expect([Math.min(...e), Math.max(...e)]).toEqual([2, 9]);
  });
  it('pièce à 8 h, avec et sans corrélation', () => {
    expect(cartes.plante_q).toEqual([[0, 8.99, 12.05], [0.9, 10.03, 11.01]]);
  });
});

describe('ce que disent les simulateurs', () => {
  it('la bande contient au moins 95 % des 1 000 factures, à tous les réglages', () => {
    for (const mois of [1, 4]) for (const e of [5, 10, 20]) for (const methode of [2, 3]) {
      const p = propager(mois, e, methode);
      expect(p.z.map(p.g).filter((y) => y >= p.bas && y <= p.haut).length).toBeGreaterThanOrEqual(950);
      expect(calcul(B, { mois, e, methode }).bilan).toContain('au moins 95 % des 1 000 factures entre');
      expect(calcul(B, { mois, e, methode }, 'en').bilan).toContain('at least 95% of the 1,000 bills between');
    }
  });
  it('les nombres des questions et des explications sont affichés', () => {
    expect(calcul(A, { e: 10, Q: 0 }).bilan).toContain('soit 10,0 %');
    expect(calcul(A, { e: 10, Q: 200 }).bilan).toBe('Chaleur gratuite : 200 W. Facture prévue : 57,60 €. Avec 10 % d’écart sur l’isolation, elle bouge de 8,64 €, soit 15,0 %.');
    expect(calcul(A, { e: 10, Q: 200 }, 'en').bilan).toContain('€8.64, or 15.0%');
    expect(calcul(B, { mois: 4, e: 10, methode: 1 }).bilan).toContain('entre 0,00 € et 0,00 €, largeur 0,00 €. Factures non nulles, sur 1 000 : 0.');
    expect(calcul(B, { mois: 4, e: 10, methode: 2 }).bilan).toContain('entre 0,00 € et 5,41 €, largeur 5,41 €. Factures non nulles, sur 1 000 : 358.');
    expect(calcul(B, { mois: 4, e: 10, methode: 2 }, 'en').bilan).toContain('between €0.00 and €5.41, width €5.41. Bills that are not zero, out of 1,000: 358.');
  });
  it('graphique et tableau tiennent dans le cadre, à tous les réglages', () => {
    for (const [id, d] of Object.entries(definitions)) {
      const tous = Object.entries(d.reglages).reduce<Record<string, number>[]>((l, [cle, r]) => l.flatMap((v) => r.choix.map((c) => ({ ...v, [cle]: c.valeur }))), [{}]);
      for (const v of tous) {
        const vue = calcul(id, v).dessin(0);
        if (estTableau(vue)) {
          expect(vue.lignes).toHaveLength(3);
          continue;
        }
        for (const p of vue.series.flatMap((s) => s.points)) {
          expect(p.x).toBeGreaterThanOrEqual(vue.x.min); expect(p.x).toBeLessThanOrEqual(vue.x.max);
          expect(p.y).toBeGreaterThanOrEqual(vue.y.min); expect(p.y).toBeLessThanOrEqual(vue.y.max);
        }
      }
    }
  });
});
