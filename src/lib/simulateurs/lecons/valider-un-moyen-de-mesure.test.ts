import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/valider-un-moyen-de-mesure.json';
import definitions, { anova, etude, verdict, vraie } from './valider-un-moyen-de-mesure';

const D = definitions['verdict-de-l-etude']!, C = python.cartes;
const calcul = (pieces: number, operateurs: number, langue: 'fr' | 'en' = 'fr') => D.calculer({ pieces, operateurs }, langue);
const PETIT = [[[-8, -10], [-9, -5]], [[1, 5], [12, 10]], [[13, 11], [19, 21]]];
const fr = (v: number, d = 1) => v.toFixed(d).replace('.', ',');

describe('étude R&R, comparée à Python (méthode des totaux)', () => {
  it('les 90 lectures sont celles du programme', () => expect(etude().flat(2)).toEqual(python.etude));
  it.each(python.simulateur)('axes $pieces µm, opérateurs $operateurs µm', ({ pieces, operateurs, M, v, bilan }) => {
    const a = anova(etude(pieces, operateurs));
    [a.M.P, a.M.O, a.M.PO, a.M.r].forEach((x, i) => expect(x).toBeCloseTo(M[i]!, 3));
    [a.v.P, a.v.O, a.v.PO, a.v.r].forEach((x, i) => expect(x).toBeCloseTo(v[i]!, 3));
    [Math.sqrt(a.mesure), a.variation, a.tolerance].forEach((x, i) => expect(x).toBeCloseTo(bilan[i]!, 3));
  });
  it('petit essai fait à la main', () => {
    const a = anova(PETIT);
    expect(a.m).toBeCloseTo(5, 10);
    [[a.S, [1176, 108, 24, 24]], [a.ddl, [2, 1, 2, 6]], [a.M, C.petit.M], [a.v, C.petit.v]].forEach(([o, l]) =>
      Object.values(o as object).forEach((x, i) => expect(x).toBeCloseTo((l as number[])[i]!, 8)));
    expect(PETIT.flat(2).reduce((s, x) => s + (x - 5) ** 2, 0)).toBe(1332);
    [Math.sqrt(a.mesure), a.variation, a.tolerance].forEach((x, i) => expect(x).toBeCloseTo(C.petit.bilan[i]!, 3));
  });
  it('un instrument décalé de 40 µm rend les mêmes parts', () => {
    const a = anova(etude()), b = anova(etude().map((p) => p.map((c) => c.map((x) => x + 40))));
    expect(b.variation).toBeCloseTo(a.variation, 10); expect(b.variation).toBeCloseTo(C.decale[1]!, 3);
    expect(b.m - a.m).toBeCloseTo(40, 10);
  });
});

describe('nombres du texte, hors simulateur', () => {
  it('opérateurs identiques : M_O sous M_PO dans 61 % des études', () => expect(1 - (1 + 1 / 9) ** -9).toBeCloseTo(0.61, 2));
  it('test F et puissance', () => {
    expect(C.F.slice(0, 2).map((v) => v.toFixed(2))).toEqual(['1.61', '0.23']);
    expect(C.puissance[0]!.toFixed(2)).toBe('0.72');
  });
  it('intervalles, et leur réussite sur 1 000 études', () => {
    expect(C.intervalles.map((i) => i.map((v) => v.toFixed(1)))).toEqual([['7.4', '19.7'], ['0.0', '3.2'], ['2.0', '4.0'], ['11.8', '37.0'], ['10.0', '19.9']]);
    C.couverture.forEach((c) => { expect(c).toBeGreaterThan(0.93); expect(c).toBeLessThan(0.975); });
    expect(C.contribution.map((v) => v.toFixed(0))).toEqual(['1', '14']);
    expect(C.sans_effet[2]!).toBeLessThan(0.92); expect(C.sans_effet[2]!).toBeGreaterThan(0.85);
  });
  it('le verdict change d’une étude à l’autre', () => {
    // Le programme 02 a d’autres tirages : il affiche ces pourcentages, à un ou deux points près.
    ([['2x3', 61, 19], ['3x3', 70, 18], ['5x3', 78, 14], ['10x3', 84, 8], ['3x10', 70, 18]] as const).forEach(([cle, tot, tol]) => {
      expect(Math.abs(C.refaire[cle][2]! - tot)).toBeLessThan(2);
      expect(Math.abs(C.refaire[cle][3]! - tol)).toBeLessThan(2);
    });
    expect(C.refaire['3x10'][2]! - C.refaire['3x3'][2]!).toBeLessThan(3);
    expect(C.refaire['10x3'][2]! - C.refaire['3x10'][2]!).toBeGreaterThan(10);
    expect(C.refaire['3x10'][0]!).toBeLessThan(0.5); expect(C.refaire['3x10'][1]!).toBeGreaterThan(7.4);
  });
  it('sans effet des opérateurs, F varie beaucoup', () => {
    expect(C.fisher[0]!).toBeLessThan(0.75); expect(C.fisher[1]!).toBeLessThan(0.05); expect(C.fisher[2]!).toBeGreaterThan(4);
    expect(C.F[5]!.toFixed(2)).toBe('3.55');
  });
  it('d’autres tirages : verdict solide à 4 µm, de justesse à 30 µm ; estimations basses une fois sur huit', () => {
    expect(C.retirages.plus30a4).toBeGreaterThan(0.99);
    expect(C.retirages.moins10a30).toBeGreaterThan(0.55); expect(C.retirages.moins10a30).toBeLessThan(0.7);
    [C.retirages.operateurs_bas, C.retirages.couple_bas].forEach((x) => { expect(x).toBeGreaterThan(0.11); expect(x).toBeLessThan(0.14); });
  });
  it('dérive : le hasard protège l’effet opérateur, pas la répétabilité', () => {
    expect(C.derive.blocs[1]!.toFixed(1)).toBe('2.5'); expect(C.derive.hasard[1]!.toFixed(1)).toBe('1.5'); expect(C.derive.hasard[3]!.toFixed(1)).toBe('2.7');
    expect(C.souvenir).toBe(1); expect(C.negatif[0]!.toFixed(0)).toBe('53');
  });
  it('capabilité et kappa', () => {
    expect(C.capabilite.vraie.map((v) => v.toFixed(2))).toEqual(['1.67', '1.25']);
    expect(C.capabilite.coulisse.map((v) => v.toFixed(2))).toEqual(['1.33', '1.00']);
    expect(C.capabilite.micrometre[0]!.toFixed(2)).toBe('1.64');
    expect(C.kappa.exemple).toEqual([0.8, 0.5, 0.6]);
    expect(C.kappa.rares.map((l) => l[2]!.toFixed(2))).toEqual(['0.76', '0.75', '0.33']);
    expect(C.kappa.expert[2]!.toFixed(2)).toBe('0.73');
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de l’explication sont affichés', () => {
    const debut = anova(etude(12, 1.5)), mieux = anova(etude(4, 1.5));
    expect(calcul(12, 1.5).bilan).toBe('Étude de 90 lectures. La mesure prend 20,1 % de la variation totale. Verdict : à discuter selon l’usage. Vraie part dans le modèle : 21,9 %. Rapportée à la tolérance : 11,1 %.');
    expect(calcul(4, 1.5).bilan).toContain('50,7 % de la variation totale. Verdict : mesure à améliorer');
    expect(calcul(4, 1.5, 'en').bilan).toContain('takes 50.7% of the total variation. Verdict: measurement to be improved');
    expect(calcul(30, 1.5).bilan).toContain('8,4 % de la variation totale. Verdict : l’instrument convient');
    expect(D.prediction.explication.fr).toContain('8,4 %'); expect(D.prediction.explication.en).toContain('8.4%');
    [debut, mieux].forEach((a) => { expect(D.prediction.explication.fr).toContain(fr(a.variation)); expect(a.tolerance.toFixed(0)).toBe('11'); });
  });
  it('verdicts aux seuils', () => expect([9.99, 10, 30, 30.01].map(verdict)).toEqual([0, 1, 1, 2]));
  it('trois opérateurs trop semblables : l’étude dit 28 %, le modèle 47 %', () => {
    expect(anova(etude(12, 6)).variation.toFixed(0)).toBe('28'); expect(vraie(12, 6).toFixed(0)).toBe('47');
  });
  it('le graphique tient dans le cadre à tous les réglages', () => {
    for (const p of D.reglages['pieces']!.choix) for (const o of D.reglages['operateurs']!.choix) {
      const vue = calcul(p.valeur, o.valeur).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const q of vue.series.flatMap((s) => s.points)) {
        expect(q.x).toBeGreaterThanOrEqual(vue.x.min); expect(q.x).toBeLessThanOrEqual(vue.x.max);
        expect(Math.abs(q.y)).toBeLessThanOrEqual(80);
      }
    }
  });
});
