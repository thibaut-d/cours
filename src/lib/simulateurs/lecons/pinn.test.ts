import { describe, expect, it } from 'vitest';
import poids from '../../../../scripts/simulation/pinn-poids.json';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/pinn.json';
import definitions, { A, ARCHES, court, evaluer, exacte, IMAGES, instantDe, juger, LIMITE, POIDS, reseau } from './pinn';

const d = definitions['poids-et-arches']!;
const { duel, essais, inverse, methodes, reseaux, series, spectre, vallee } = python;
const cas = ARCHES.flatMap((k) => POIDS.map((w) => ({ k, w, nom: `k${k} w${w}` as keyof typeof series & keyof typeof reseaux })));
const reglages = { k: 4, w: 1 };

describe('calculs comparés à Python', () => {
  it('même solution exacte', () => {
    expect(A).toBe(python.a);
    ARCHES.forEach((k, i) => [[0.3, 0.1], [0.45, 0.2]].forEach(([x, t], j) => expect(Math.abs(exacte(x!, t!, k) - python.exact[i]![j]!)).toBeLessThan(1e-5)));
  });
  it.each(cas)('mêmes poids, même perte, même erreur : $nom', ({ k, w, nom }) => {
    expect(reseau(k, w)).toEqual((poids.poids as Record<string, number[]>)[nom]);
    const j = juger(k, w);
    expect(Math.abs(j.perte / reseaux[nom].perte - 1)).toBeLessThan(0.06);
    expect(Math.abs(j.E / reseaux[nom].E - 1)).toBeLessThan(0.06);
  });
  it('le résidu contient les bonnes dérivées', () => {
    const th = reseau(4, 100), h = 1e-3, u = (x: number, t: number) => evaluer(th, x, t).u;
    const r = (u(0.3, 0.2 + h) - u(0.3, 0.2 - h)) / (2 * h) - (A * (u(0.3 + h, 0.2) - 2 * u(0.3, 0.2) + u(0.3 - h, 0.2))) / h ** 2;
    expect(Math.abs(r - evaluer(th, 0.3, 0.2).r)).toBeLessThan(1e-3);
  });
});

describe('nombres des cartes', () => {
  it('échecs sur dix départs', () => {
    expect(cas.map((c) => series[c.nom].echecs)).toEqual([0, 0, 0, 0, 0, 0, 10, 10, 0, 10, 10, 10]);
    expect(Math.max(...cas.filter((c) => c.k < 4).map((c) => series[c.nom].E[1]!))).toBeLessThan(2);
    expect(series['k1 w1'].E[1]).toBeLessThan(0.01);
    expect(series['k8 m60'].echecs).toBe(10);
  });
  it('quatre arches, poids 100 : cent départs, un échec sur cinq', () => {
    expect(series['k4 cent']).toMatchObject({ departs: 100, echecs: 20, part: [13, 29], E: [2.6, 12] });
    expect(series['k4 cent'].medianes.E).toBe(4.1);
    expect(series['k4 regulier']).toMatchObject({ departs: 100, echecs: 94 });
    expect(series['k4 regulier'].medianes.E).toBe(14);
    expect(series['k4 w100'].part).toEqual([0, 31]);
    expect(series['k8 w100'].part).toEqual([69, 100]);
  });
  it('huit arches : ce que les essais séparent', () => {
    const lu = (n: keyof typeof essais) => [...essais[n].E, essais[n].mediane, essais[n].departs];
    expect(lu('recopie k8')).toEqual([23, 67, 44, 20]);
    expect(lu('recopie k8 long')).toEqual([14, 66, 28, 20]);
    expect(lu('recopie k8 peu a peu')).toEqual([15, 36, 23, 20]);
    expect(lu('pinn k8 peu a peu')).toEqual([52, 110, 63, 10]);
    expect(python.mieux_a_60).toBe(9);
    expect(Math.max(...spectre.ecart_pire)).toBeLessThan(0.02);
    expect(spectre.huit_au_depart[0]).toBe(0.03);
    expect([Math.min(...vallee.raide), Math.max(...vallee.raide)]).toEqual([67, 88]);
    expect(Math.max(...vallee.mediane)).toBeLessThan(0.0003);
    expect(Math.min(...vallee.cosinus)).toBeGreaterThan(0.99);
  });
  it('perte petite, erreur grande', () => {
    expect(series['k1 n4'].perte[1]).toBeLessThan(1e-8);
    expect(series['k1 n4'].E[0]! / series['k1 n20'].E[1]!).toBeGreaterThan(400);
    expect(reseaux['k1 n4'].residu).toBeGreaterThan(0.1);
  });
  it.each(Object.entries(reseaux))('plancher ≤ pire erreur ≤ plafond : %s', (_, r) => {
    expect(r.plancher).toBeLessThanOrEqual(r.pire * 1.001);
    expect(r.pire).toBeLessThanOrEqual(r.plafond);
  });
  it('descentes, duel, problème inverse, contrôles', () => {
    expect(methodes.gradient[0]).toBeGreaterThan(LIMITE);
    expect(methodes.levenberg[1]).toBeLessThan(0.2);
    for (const v of Object.values(duel)) expect(v.E < v.cible && v.E > 0.85 * v.cible).toBe(true);
    expect(Object.values(duel).map((v) => [v.N, v.atteints])).toEqual([[26, 20], [51, 20], [17, 19]]);
    expect(inverse.solveur).toBeLessThanOrEqual(inverse.reseau['1']);
    expect(python.controle).toMatchObject({ rapport: 4, pentes: [true, true] });
  });
});

describe('simulateur', () => {
  it('départ, essai et réponse', () => {
    expect(valeursInitiales(d)).toEqual(reglages);
    expect(d.calculer(reglages, 'fr').bilan).toBe('Perte finale : 0,022. Erreur E : 16 %. Échec : notre limite est 5 %.');
    expect(d.calculer({ k: 4, w: 0.01 }, 'en').bilan).toBe('Final loss: 0.0025. Error E: 65%. Failure: our limit is 5%.');
    expect(d.calculer({ k: 4, w: 100 }, 'fr').bilan).toBe('Perte finale : 0,021. Erreur E : 2,7 %. Réussite : notre limite est 5 %.');
    expect(d.prediction).toMatchObject({ bonne: 2, essai: { k: 4, w: 0.01 } });
  });
  it('explication vraie : 1 et 2 arches réussissent, 8 jamais', () => {
    for (const c of cas) if (c.k !== 4) expect(juger(c.k, c.w).E < LIMITE).toBe(c.k < 4);
  });
  it('courbes dans le cadre à tous les réglages', () => {
    for (const { k, w } of cas) {
      const r = d.calculer({ k, w }, 'fr');
      expect(r.images).toBe(IMAGES);
      for (let i = 0; i < IMAGES; i++) {
        const s = r.dessin(i);
        if (estTableau(s)) throw new Error('courbes attendues');
        expect(s.series!.every((l) => l.points.every((p) => p.y >= s.y.min && p.y <= s.y.max))).toBe(true);
      }
    }
    expect([instantDe(0), instantDe(IMAGES - 1)]).toEqual([0, 1]);
  });
  it('petits nombres en puissances de dix', () => {
    expect([court(3.2e-8, 'fr'), court(0.0025, 'en'), court(16.2, 'fr')]).toEqual(['3,2 × 10⁻⁸', '0.0025', '16']);
  });
});
