import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/descendre-une-pente.json';
import definitions, { armijo, BORD, cout, DEPARTS, descendre, glisser, gradient, hessienne, propres, type Point } from './descendre-une-pente';

const d = definitions['pas-et-vallee']!;
const calcul = (a: number, k: number, depart: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ a, k, d: depart }, langue);
const taille = ([x, y]: Point) => Math.hypot(x, y);

describe('descente, comparée à Python', () => {
  it.each(python.simulateur)('vallée κ = $k, pas $a, départ $depart', ({ a, k, depart, tour2, distance }) => {
    const p = glisser(a, k, depart as Point);
    tour2.forEach((v, i) => expect(p[2]![i]).toBeCloseTo(v, 5));
    if (distance === null) expect(Math.abs(p[40]![1])).toBeGreaterThan(1000);
    else expect(taille(p[40]!)).toBeCloseTo(distance, 3);
  });
  it('coût, gradient et valeurs propres du bac', () => {
    for (const [x, y, f, gx, gy, l1, l2] of python.cartes.points as number[][]) {
      expect(cout([x!, y!])).toBeCloseTo(f!, 2);
      const [a, b] = gradient([x!, y!]);
      expect([a, b].map((v) => Math.round(v * 100) / 100 + 0)).toEqual([gx, gy]);
      const l = propres(hessienne([x!, y!]));
      expect(l[0]).toBeCloseTo(l1!, 1);
      expect(l[1]).toBeCloseTo(l2!, 1);
    }
    expect(python.cartes.minimum).toEqual([1, 2]);
    expect(python.cartes.grille_au_dessus).toBe(true);
  });
  it('pas fixe de 0,001, tour après tour', () => {
    const p = descendre([2, 2], 0.001, 100);
    for (const [n, x, y, f] of python.cartes.descente as number[][]) {
      expect(p[n!]![0]).toBeCloseTo(x!, 3);
      expect(p[n!]![1]).toBeCloseTo(y!, 3);
      expect(cout(p[n!]!)).toBeCloseTo(f!, 2);
    }
  });
});

describe('nombres des cartes', () => {
  it('Armijo : trois essais au premier tour, puis 10 tours et 30 essais', () => {
    expect(cout([2 - 0.02 * 150, 0])).toBe(Infinity);
    expect(cout([0.5, 1])).toBe(850);
    const r = armijo([2, 2]);
    expect([r.pas[0], r.pas.length, r.essais]).toEqual([0.005, 10, 30]);
    expect(armijo([3, 3]).pas.length).toBe(8);
    expect(armijo([0.5, 3]).pas.length).toBe(16);
  });
  it('0,004 arrive à 1 mm en 20 tours, 0,005 jamais', () => {
    expect(python.cartes.tours_fixes.slice(2)).toEqual([[0.004, 20], [0.005, null]]);
    expect(python.cartes.cycle.map((c) => Math.round(c[2]!))).toEqual([604, 607]);
    expect(python.cartes.bac).toEqual({ kappa: 6.17, limite: 0.00465, rho: 0.721 });
  });
  it('la limite du fond ne protège pas loin du fond', () => {
    expect(python.cartes.sorties).toEqual([[0.5, 0.5, 0.004, 3], [0.3, 3, 0.004, 4], [2, 2, 0.004, null]]);
    expect(descendre([0.5, 0.5], 0.004, 3)[3]![0]).toBeLessThan(0);
  });
  it('le premier essai d’Armijo change le travail, pas la réponse', () => {
    for (const [pas0, tours, essais, hors, mm] of python.cartes.armijo as number[][]) {
      const r = armijo([2, 2], pas0);
      expect([r.pas.length, r.essais]).toEqual([tours, essais]);
      const [x, y] = r.points.at(-1)!;
      expect(1000 * Math.hypot(x - 1, y - 2)).toBeCloseTo(mm!, 1);
      expect(mm).toBeLessThan(1);
      if (pas0 === 0.02) expect(essais! - hors! + 1).toBe(30); // coûts différents, départ compris
      else expect([tours, essais]).toEqual([17, 149]);
    }
  });
  it('échelles : tours selon les unités et le pas', () => {
    expect(python.cartes.echelles.map((l) => l[3])).toEqual([194585, 139618, 19, 8, 2]);
    expect(python.cartes.unites).toEqual([250, 155.6, 1.56]);
  });
  it('tours par chiffre et voisins de la réponse', () => {
    expect(python.cartes.kappa.map((l) => l[2])).toEqual([3.3, 11.5, 115.1, 1151.3]);
    for (const p of [[1.1, 2], [0.9, 2], [1, 2.2], [1, 1.8]] as Point[]) expect(cout(p) / 600).toBeLessThan(1.004);
  });
});

describe('ce que montre le simulateur', () => {
  it('le bilan est vrai à tous les réglages, dans les deux langues', () => {
    for (const a of d.reglages['a']!.choix) for (const k of d.reglages['k']!.choix) for (const s of d.reglages['d']!.choix) {
      const p = glisser(a.valeur, k.valeur, DEPARTS[s.valeur]!);
      const y = p.map((q) => q[1]);
      const change = y.some((v, i) => i > 0 && v * y[i - 1]! < 0);
      const grandit = Math.abs(y[40]!) > Math.abs(y[0]!);
      const [fr, en] = [calcul(a.valeur, k.valeur, s.valeur), calcul(a.valeur, k.valeur, s.valeur, 'en')];
      expect(fr.bilan).toContain(grandit ? 'grandit : la descente finit par s’éloigner sans limite, et le tracé sort du cadre' : change ? 'mais il diminue' : 'sans changer de côté');
      expect(en.bilan).toContain(grandit ? 'grows: the descent ends up moving away without limit, and the path leaves the frame' : change ? 'but it shrinks' : 'without switching sides');
      for (let i = 0; i < fr.images; i++) {
        expect(`${fr.instant(i)}${en.instant(i)}`).not.toMatch(/NaN|Infinity|undefined/);
        const dehors = Math.abs(y[i]!) > BORD;
        expect(fr.instant(i).includes('hors du cadre')).toBe(dehors);
        expect(en.instant(i).includes('outside the frame')).toBe(dehors);
        if (dehors) expect(grandit).toBe(true);
        if (estTableau(fr.dessin(i))) throw new Error('graphique attendu');
      }
    }
  });
  it('la question, l’essai et l’explication', () => {
    const r = calcul(0.25, 10, 1);
    expect([0, 1, 2].map((i) => r.instant(i).match(/y = (.*?) ;/)![1])).toEqual(['0,100', '−0,150', '0,225']);
    expect(r.bilan).toContain('plus de 1');
    // D’abord plus près du fond, puis de plus en plus loin, puis hors du cadre.
    const p = glisser(0.25, 10, DEPARTS[1]!);
    const loin = p.map(taille);
    const { plus_proche: proche, sort_du_cadre: sortie } = python.cartes.essai;
    expect([proche, sortie]).toEqual([6, 11]);
    loin.slice(1).forEach((v, i) => expect(v < loin[i]!).toBe(i + 1 <= proche));
    expect(p.findIndex((q) => Math.abs(q[1]) > BORD)).toBe(sortie);
    for (const [l, mot] of [['fr', 'tour'], ['en', 'round']] as const) {
      expect(d.prediction.explication[l]).toContain(`${mot} ${proche}`);
      expect(d.prediction.explication[l]).toContain(`${mot} ${sortie}`);
    }
    expect(calcul(0.25, 1, 0).bilan).toContain('inférieure à 0,001');
    expect(valeursInitiales(d)).not.toEqual(d.prediction.essai);
  });
});
