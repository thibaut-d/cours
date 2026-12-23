import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import { nombre } from '../types';
import python from '../references/estimer-des-parametres.json';
import definitions, { CENT, effet, logVraisemblances, meilleur, normale, posterieure, serie, SIGMA, SIX, temperature, type Depart } from './estimer-des-parametres';

const d = definitions['depart-et-releves']!;
const calcul = (a: number, n: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ a, n }, langue);
const loi = (a: number, n: number) => posterieure(a as Depart, logVraisemblances(serie(n)).at(-1)!);
const f = (v: number, c = 2) => nombre(v, 'fr', c);

describe('lois a posteriori, comparées à Python', () => {
  it('les cent relevés sont ceux de Python', () => expect(CENT).toEqual(python.y100));
  it.each(python.simulateur)('départ $a, $n relevés', ({ a, n, moyenne, ecart, quantiles, mode }) => {
    const p = loi(a, n);
    [[p.moyenne, moyenne], [p.ecart, ecart], [p.bas, quantiles[0]], [p.haut, quantiles[2]], [p.mode, mode]].forEach(([x, y]) => expect(Math.abs(x! - y!)).toBeLessThan(0.0011));
  });
  it('densités, produits et information', () => {
    for (const [tau, v] of Object.entries(python.densites)) {
      const l = SIX.map((y, t) => normale(y - temperature(t, Number(tau))));
      l.forEach((x, i) => expect(Math.abs(x - v.densites[i]!)).toBeLessThan(0.0006));
      expect(l.reduce((p, x) => p * x, 1) / v.produit).toBeCloseTo(1, 1);
    }
    const info = SIX.reduce((s, _, t) => s + effet(t, 10) ** 2, 0) / SIGMA ** 2;
    expect(info).toBeCloseTo(python.fisher.six, 1);
  });
});

describe('nombres des cartes', () => {
  it('maximum, faute, biais', () => {
    expect(python.maximum).toMatchObject({ laplace: 10.23, faute: [13.32, 10.37], sigma_n: 0.127, sigma_n1: 0.14, marge: 0.533 });
    expect(python.maximum.tau.toFixed(2)).toBe('10.10');
    expect(python.guichet).toEqual({ clients: [8, 2, 31], vraisemblance: 0.911, carres: 0.966, ecarts: [0.133, 0.146] });
  });
  it('réécriture, couverture, borne, modèle faux', () => {
    expect(python.reecrire).toEqual({ mode_tau: 11, mode_k: 0.0857, mode_k_en_heures: 11.7, proba_tau: 0.52, proba_k: 0.52 });
    expect(python.couverture).toEqual({ plat_10: 0.95, trop_sur_10: 0.2, trop_sur_tires: 0.95 });
    expect([python.fisher.six, python.fisher.dix_heures, python.series.six.borne, python.series.dix_heures.borne]).toEqual([14, 45.7, 0.268, 0.148]);
    expect(python.dehors8.map((v) => [v.n, f(v.moyenne, 1), f(v.ecart)])).toEqual([[25, '7,8', '0,18'], [50, '7,8', '0,08'], [100, '7,2', '0,04']]);
    expect(python.dehors8.map((v) => [f(v.quantiles[0]!, 1), f(v.quantiles[2]!, 1), v.residu])).toEqual([['7,5', '8,2', 0.14], ['7,6', '7,9', 0.18], ['7,1', '7,2', 0.31]]);
  });
  it('un degré d’erreur, a priori plat en 1/τ', () => {
    const seul = (depart: number, dehors: number) => 10 / Math.log((depart - dehors) / (temperature(10, 10) - dehors));
    expect([seul(20, 6), seul(21, 5)].map((v) => Number(v.toFixed(2)))).toEqual([python.decalages.dehors6, python.decalages.depart21]);
    const [deux, six] = [python.plat_inverse['2'].quantiles, python.plat_inverse['6'].quantiles];
    expect(deux.map((v) => f(v, 1))).toEqual(['8,3', '11,0', '16,0']);
    const plat = loi(0, 6);
    expect(Math.max(plat.bas - six[0]!, plat.haut - six[2]!)).toBeLessThan(0.02);
  });
});

describe('ce que montre le simulateur', () => {
  it('le bilan est vrai à tous les réglages, dans les deux langues', () => {
    for (const { valeur: a } of d.reglages['a']!.choix) for (const { valeur: n } of d.reglages['n']!.choix) {
      const p = loi(a, n);
      const seuls = loi(0, n);
      const pic = meilleur(logVraisemblances(serie(n)).at(-1)!)!;
      const [fr, en] = [calcul(a, n), calcul(a, n, 'en')];
      expect(fr.images).toBe(n + 1);
      expect(fr.bilan).toContain(`95 % de l’aire de ${f(p.bas)} à ${f(p.haut)} h`);
      expect(fr.bilan).toContain(`${f(pic)} h`);
      const centre = { 1: 8, 2: 7 }[a];
      if (centre) {
        const [x, y] = [p.bas <= centre && centre <= p.haut, p.bas <= pic && pic <= p.haut];
        expect(fr.bilan).toContain(x && y ? 'contient les deux centres' : x ? `contient ${centre} h` : y ? `contient ${f(pic)} h` : `ne contient ni ${centre} h`);
        expect(en.bilan).toContain(x && y ? 'contains both centres' : x ? `contains ${centre} h` : y ? `contains ${nombre(pic, 'en', 2)} h` : `contains neither ${centre} h`);
        expect(p.ecart).toBeLessThan(Math.min(seuls.ecart, a === 1 ? 1 : 0.5));
      }
      if (a === 0) expect(Math.abs(p.mode - pic)).toBeLessThan(1e-9);
      if (a === 3) {
        expect(pic).toBeGreaterThan(9);
        expect(p.x.at(-1)).toBeCloseTo(9, 9);
        expect(p.mode).toBeCloseTo(9, 9);
      }
      for (const i of [0, 1, 2, n]) {
        expect(`${fr.instant(i)}${en.instant(i)}`).not.toMatch(/NaN|Infinity|undefined|null/);
        const v = fr.dessin(i);
        if (estTableau(v)) throw new Error('graphique attendu');
        for (const s of v.series) for (const q of s.points) expect(q.y >= 0 && q.y <= 1).toBe(true);
      }
    }
  });
  it('la question, l’essai et l’explication', () => {
    const r = calcul(2, 6);
    const p = loi(2, 6);
    expect(p.bas > 7 && p.haut < 10.1).toBe(true);
    // Une seule bosse : la courbe monte, puis descend.
    const k = p.p.indexOf(Math.max(...p.p));
    p.p.forEach((v, i) => { if (i) expect(i <= k ? v >= p.p[i - 1]! : v <= p.p[i - 1]!).toBe(true); });
    for (const x of ['9,07', '9,91', '0,21']) expect([r.bilan.includes(x), d.prediction.explication.fr.includes(x)]).toEqual([true, true]);
    for (const x of ['9.07', '9.91', '0.21']) expect([calcul(2, 6, 'en').bilan.includes(x), d.prediction.explication.en.includes(x)]).toEqual([true, true]);
    expect(valeursInitiales(d)).toEqual({ a: 0, n: 6 });
  });
});
