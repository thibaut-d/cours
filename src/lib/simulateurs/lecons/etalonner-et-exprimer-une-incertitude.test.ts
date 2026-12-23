import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/etalonner-et-exprimer-une-incertitude.json';
import definitions, { budget, droite, ecartType, erreurDroite, DOMAINES, LECTURES, REFERENCES, REPETEES, U_AUTRES, U_BRUIT, U_DROITE, uArrondi } from './etalonner-et-exprimer-une-incertitude';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);
const H = 'hors-du-domaine', S = 'source-a-ameliorer';

describe('étalonnage et incertitude, comparés à Python', () => {
  it('les données sont celles de Python', () => {
    expect(LECTURES).toEqual(python.cartes.lectures);
    expect(REPETEES).toEqual(python.cartes.repetees);
  });
  it('droite et écart type', () => {
    const d = droite(REFERENCES, LECTURES);
    [d.a, d.b, d.s].forEach((v, i) => expect(v).toBeCloseTo(python.cartes.droite[i]!, 4));
    expect(U_DROITE).toBeCloseTo(python.cartes.ab[4]!, 4);
    expect(ecartType(REPETEES)).toBeCloseTo(python.cartes.bruit[0]!, 4);
  });
  it.each(python.budget)('capteur $capteur, $n lectures, $bits bits', ({ capteur, n, bits, u, total }) => {
    const b = budget(capteur, n, bits);
    b.u.forEach((v, i) => expect(v).toBeCloseTo(u[i]!, 4));
    expect(b.total).toBeCloseTo(total, 4);
    expect(b.parts.reduce((x, y) => x + y, 0)).toBeCloseTo(1, 10);
  });
  it.each(python.domaine)('droite $domaine, eau à $T °C', ({ domaine, T, erreur }) => expect(erreurDroite(...DOMAINES[domaine]!)(T)).toBeCloseTo(erreur, 3));
});

describe('nombres du texte, hors simulateurs', () => {
  const marge = (...capteur: number[]) => 2 * Math.hypot(...capteur, U_BRUIT, uArrondi(10), U_AUTRES);
  it('les dix lectures ne reprennent pas le bruit de l’étalonnage', () => {
    const r = droite(REFERENCES, LECTURES).residus, y = REPETEES.slice(0, 9), m = y.reduce((u, v) => u + v, 0) / 9;
    const lien = r.reduce((u, v, i) => u + v * (y[i]! - m), 0) / Math.hypot(...r) / Math.hypot(...y.map((v) => v - m));
    expect(lien).toBeCloseTo(python.cartes.lien[0]!, 3);
    expect(Math.abs(lien)).toBeLessThan(0.3);
  });
  it('capteur courant : ± 0,37 °C, et le capteur reste la plus grosse source', () => {
    const U = marge(0.4 / 3), part = (0.8 / 3 / U) ** 2;
    expect(U).toBeCloseTo(python.cartes.courant[0]!, 3); expect(U.toFixed(2)).toBe('0.37');
    expect(part).toBeCloseTo(python.cartes.courant[1]!, 3); expect((100 * part).toFixed(0)).toBe('51');
    [uArrondi(10), U_BRUIT].forEach((u, i) => expect((2 * u / U) ** 2).toBeCloseTo(python.cartes.courant[2 + i]!, 3));
    expect(python.cartes.courant.slice(1).map((v) => (100 * v).toFixed(0))).toEqual(['51', '25', '22']);
  });
  it('la dérive supposée change la marge : 0,28, 0,31 et 0,45 °C', () => {
    [0, 0.1, 0.3].forEach((h, i) => expect(marge(0.05, U_DROITE, h / Math.sqrt(3))).toBeCloseTo(python.cartes.derive[i]!, 3));
    expect(python.cartes.derive.map((v) => v.toFixed(2))).toEqual(['0.28', '0.31', '0.45']);
  });
  it('le premier tirage aurait donné 0,26 °C', () => expect(python.cartes.premier[1]!.toFixed(2)).toBe('0.26'));
  it('une droite de 0 à 100 °C se trompe encore de 2,91 °C dans son domaine', () => {
    expect(python.cartes.pire[2]!.toFixed(2)).toBe('2.91');
    expect(calcul(H, { domaine: 3, T: 20 }).bilan).toContain('ne dépasse pas 2,91 °C');
    expect(definitions[H]!.prediction!.explication.fr).toContain('2,91 °C');
  });
});

describe('ce que disent les simulateurs', () => {
  it('les nombres des questions et des explications sont affichés', () => {
    expect(calcul(H, { domaine: 1, T: 60 }).bilan).toBe('Droite étalonnée de 10 à 30 °C. Eau à 60 °C, hors de ce domaine : la droite donne 57,08 °C. Erreur : −2,92 °C. Dans le domaine, l’erreur ne dépasse pas 0,12 °C, dans un sens ou dans l’autre.');
    expect(calcul(H, { domaine: 1, T: 60 }, 'en').bilan).toContain('Error: −2.92 °C');
    expect(calcul(H, { domaine: 1, T: 20 }).bilan).toContain('dans ce domaine');
    expect(calcul(S, { capteur: 1, n: 1, bits: 10 }).bilan).toBe('Incertitude composée : 0,592 °C. La plus grosse source est « capteur » : 95,0 % du total des carrés.');
    expect(calcul(S, { capteur: 1, n: 100, bits: 16 }).bilan).toContain('0,578 °C');
    expect(calcul(S, { capteur: 1, n: 100, bits: 16 }, 'en').bilan).toContain('0.578 °C');
    expect(calcul(S, { capteur: 3, n: 1, bits: 10 }).bilan).toContain('« arrondi »');
  });
  it('graphique et tableau tiennent dans le cadre, à tous les réglages', () => {
    for (const [id, d] of Object.entries(definitions)) {
      const tous = Object.entries(d.reglages).reduce<Record<string, number>[]>((l, [cle, r]) => l.flatMap((v) => r.choix.map((c) => ({ ...v, [cle]: c.valeur }))), [{}]);
      for (const v of tous) {
        const vue = calcul(id, v).dessin(0);
        if (estTableau(vue)) {
          expect(vue.lignes).toHaveLength(5);
          expect(vue.fort).toBeLessThan(4);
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
