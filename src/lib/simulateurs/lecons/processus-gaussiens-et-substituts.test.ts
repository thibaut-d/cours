import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import { nombre } from '../types';
import python from '../references/processus-gaussiens-et-substituts.json';
import definitions, { aire, espere, essai, GRILLE, LONGUEURS, nuit, NUITS, processus, RHO } from './processus-gaussiens-et-substituts';

const d = definitions['prochaine-nuit']!;
const calcul = (l: number, n: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ l, n }, langue);
const { chap1, chap2, chap3, chap45 } = python;

describe('calculs comparés à Python', () => {
  it('le silencieux : formule contre matrices', () => GRILLE.forEach((x, i) => expect(nuit(x)).toBeCloseTo(chap1.vrai[i]!, 2)));
  it('aire sous la cloche', () => {
    expect(aire(0)).toBe(0.5);
    expect(aire(1.96)).toBeCloseTo(0.9750021, 6);
    expect(aire(-3)).toBeCloseTo(0.0013499, 6);
    expect(espere(90.5, 0.3, 90)).toBeCloseTo(python.exemple.sage, 3);
    expect(espere(92, 2, 90)).toBeCloseTo(python.exemple.hardi, 3);
  });
  it.each(python.simulateur)('l = $l, n = $n', (v) => {
    const e = essai(v.l, v.n);
    if (v.ei > 0.002) expect(e.ou.x).toBe(v.ou);
    expect(Math.abs(e.gain - v.ei)).toBeLessThan(0.002);
    expect(e.ou.m).toBeCloseTo(v.m, 1);
    expect(e.dedans / 101).toBeCloseTo(v.couverture, 1);
    v.trace.forEach((m, i) => expect(Math.abs(e.p[20 * i]!.m - m)).toBeLessThan(0.02));
  });
  it('à la main : une nuit, puis deux', () => {
    const [un, deux] = [processus([40], [91.9], [50], { l: 20, pepite: 0 })[0]!, processus([40, 60], [91.9, 90], [50, 80], { l: 20, pepite: 0 })];
    expect([un.m, un.u, deux[0]!.m, deux[0]!.u, deux[1]!.m, deux[1]!.u].map((v) => Number(v.toFixed(2)))).toEqual([92.15, 1.41, 90.65, 0.52, 91.45, 2.22]);
    expect([chap2.un.m[1], chap2.un.u[1], ...chap2.paire.m.slice(0, 2)]).toEqual([92.15, 1.41, 90.65, 91.45]);
    // Le même calcul à deux nuits, par la formule de la carte : poids ρ₁₀ / (1 + ρ₂₀).
    const p = RHO.se(0.5) / (1 + RHO.se(1));
    expect(94 + p * (91.9 - 94 + 90 - 94)).toBeCloseTo(deux[0]!.m, 9);
  });
});

describe('nombres des cartes', () => {
  it('chapitres 1 et 2', () => {
    expect(chap1.six).toEqual([96.2, 91.9, 90, 92.9, 91.8, 98.8]);
    expect(chap1).toMatchObject({ parabole: { pire: 2.6, typique: 1 }, spline: { pire: 1.5, typique: 0.7, ou: 73 }, creux: [64, 89.94], ans: 2.74 });
    expect(chap2).toMatchObject({ rho: { 5: 0.969, 10: 0.882, 20: 0.607, 40: 0.135, 60: 0.011 }, vrai50: 90.67, vrai200: 90.67, couverture20: 0.37, a80: [92.59, 0.18, 93.63] });
  });
  it('chapitre 3', () => {
    expect(chap3.fixe.six).toMatchObject({ 5: -15.1, 10: -15.1, 20: -18.6 });
    expect(chap3.couvertures).toMatchObject({ six: { 5: 1, 10: 1, 20: 0.37 }, quatre: { 10: 1, 30: 0.49 } });
    expect(Math.max(...Object.values(chap3.fixe.quatre))).toBe(chap3.fixe.quatre['30']);
    expect(chap3.regle.six_m52.bord).toBe(true);
    expect(chap3.regle.huit_se.pics).toHaveLength(2);
    expect(chap3.regle.onze_m52).toMatchObject({ l: 19, bord: false, u0: 3.4, typique: 0.25, pire: 0.9, couverture: 0.87 });
    expect([Math.min(...chap3.regle.onze_m52.dehors), Math.max(...chap3.regle.onze_m52.dehors)]).toEqual([74, 87]);
    expect(chap3.z20.filter((z) => Math.abs(z) > 1.96)).toHaveLength(4);
    expect(chap3.z10.filter((z) => Math.abs(z) > 1.96)).toHaveLength(0);
    expect(chap3).toMatchObject({ echoue: true, kappa: { paire: 160000 }, bruit: [91.96, 0.49], marche: { haut: 95.6, bas: 90.5, couverture: 0.6 }, onze: { z: [1.758, 1.956], plausible: [9, 36] } });
    expect(Math.max(...chap3.marche.z.map(Math.abs))).toBe(1.6);
    expect(chap3.fente).toMatchObject({ bande: [93.7, 93.9], creux: [42, 89.7], bosse: [62, 95.3], couverture: 0.56, gain: 0, meilleur: 89.7 });
    expect(chap3.fente.z.every((z) => Math.abs(z) < 1.9)).toBe(true);
    expect(chap3.fente.suite).toHaveLength(10);
  });
  it('chapitres 4 et 5', () => {
    expect(chap45).toMatchObject({
      validation: { typique: 0.59, dedans: 9 }, mille: { typique: 0.43, dedans: 0.84, pire: 2.8 }, degre2: 1.4, optimum: [74, 50, 90.9],
      duel: { ei: { pres: 40 }, latin: { mediane: 0.2, pire: 0.9, pres: 13 }, latin_puis_creux: { pire: 0.5, pres: 32 } },
    });
    expect(chap45.bilans.map((b) => b.typique)).toEqual([1.3, 0.7, 0.4]);
    expect(chap45.bilans[2]!.couverture).toBe(0.86);
    expect(python.boucle.map((b) => b[0])).toEqual([65, 60, 75, 63]);
  });
});

describe('le duel et la confiance dans le substitut', () => {
  it('la descente ordinaire, pour quatre premiers pas', () => {
    const { duel } = chap45;
    expect([duel.descente10, duel.descente15, duel.descente20, duel.descente30].map((e) => e.pres)).toEqual([40, 39, 39, 40]);
    expect([duel.descente10, duel.descente15, duel.descente20, duel.descente30].map((e) => e.tres_pres)).toEqual([33, 34, 27, 22]);
    expect(duel.descente15.pire).toBe(0.2);
    expect(duel.ei.tres_pres).toBe(40);
  });
  it('dix contrôles, mille couples, 40 nuits devinées une à une', () => {
    const f = chap45.fiable;
    expect(f).toMatchObject({ sous04: 9, sans_pire: 0.18, mediane: 0.08, plus1: 47, pire_en: [22, 20], elargir: 1.6, bord: [0.7, 0.73], interieur: [0.15, 0.91], croisee: { dehors: 1, max: 2.2 } });
    expect(f.dix.filter((e) => e < 0.4)).toHaveLength(9);
    expect(f.fines).toMatchObject({ longueurs: [61, 38], dedans: 8 });
    expect(chap45.longueurs).toEqual([57, 40]);
    expect(f.tranches).toEqual({ avant: [40, 40], apres: [33, 38] });
    expect(f.bornes).toEqual({ 13: [19, 49], 32: [64, 91], 39: [87, 100], 40: [91, 100] });
  });
});

describe('ce que montre le simulateur', () => {
  it('le bilan est vrai à tous les réglages, dans les deux langues', () => {
    for (const l of LONGUEURS)
      for (const n of NUITS) {
        const [fr, en, e] = [calcul(l, n), calcul(l, n, 'en'), essai(l, n)];
        expect(e.x).toHaveLength(n);
        expect(new Set(e.x).size).toBe(n);
        expect(fr.bilan).toContain(`Prochain essai : ${e.ou.x} cm`);
        expect(en.bilan).toContain(`Next run: ${e.ou.x} cm`);
        expect(fr.bilan).toContain(`(${e.meilleur} cm, ${nombre(e.b, 'fr')} dB)`);
        expect(e.p.every((q) => q.u <= e.flou.u)).toBe(true);
        const ecart = Math.abs(nuit(e.ou.x) - e.ou.m);
        if (fr.bilan.includes(' : dans la bande')) expect(ecart).toBeLessThanOrEqual(1.96 * e.ou.u + 1e-9);
        if (fr.bilan.includes('hors de la bande')) expect(ecart).toBeGreaterThan(1.96 * e.ou.u);
        expect(fr.bilan.includes('hors de la bande')).toBe(en.bilan.includes('outside the band'));
        const v = fr.dessin(0);
        if (estTableau(v)) throw new Error('graphique attendu');
        for (const s of v.series) for (const p of s.points) expect(p.y >= v.y.min && p.y <= v.y.max && p.x >= 20 && p.x <= 120).toBe(true);
        expect(`${fr.bilan}${en.bilan}${fr.instant(0)}${en.instant(0)}`).not.toMatch(/NaN|Infinity|undefined|null|-0/);
      }
  });
  it('la question, l’essai et l’explication', () => {
    expect(valeursInitiales(d)).toEqual({ l: 10, n: 4 });
    expect(essai(10, 4).ou.x).toBe(54);
    const [e, long] = [essai(20, 4), essai(30, 4)];
    expect([e.ou.x, e.flou.x, long.ou.x]).toEqual([77, 88, 65]);
    // Du côté de la meilleure nuit : plus près de 60 que de 110, et la moyenne est moins bonne à 88 cm.
    expect(e.p[68]!.m).toBeGreaterThan(e.ou.m);
    for (const t of [d.prediction.explication.fr, d.prediction.explication.en]) for (const x of ['77', '88', '65']) expect(t).toContain(x);
  });
});
