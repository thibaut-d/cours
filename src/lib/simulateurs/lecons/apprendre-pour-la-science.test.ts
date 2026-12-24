import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import { nombre } from '../types';
import python from '../references/apprendre-pour-la-science.json';
import definitions, { ajuster, BRUIT, CUBES, PLANCHER, resistance, TAILLES } from './apprendre-pour-la-science';

const d = definitions['cubes-et-coefficients']!;
const calcul = (p: number, n: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ p, n }, langue);
const { separer, graines, arret, duel, six } = python;

describe('calculs comparés à Python', () => {
  it('mêmes cubes', () => {
    expect(BRUIT).toEqual(python.courbes.bruit);
    ajuster(3, 10).cubes.forEach((c, i) => expect(Math.abs(c.y - python.courbes.dix[i]!)).toBeLessThan(0.051));
    expect([0.28, 0.8].map((q) => Number(resistance(q, 28).toFixed(1)))).toEqual(duel.vrai);
  });
  it.each(Object.entries(python.courbes.tailles).flatMap(([n, l]) => l.map((v) => ({ n: Number(n), ...v }))))('p = $p, n = $n', (v) => {
    const e = ajuster(v.p, v.n);
    expect(Math.abs(e.connue - v.connue)).toBeLessThan(0.006);
    expect(Math.abs(e.neuve - v.neuve)).toBeLessThan(0.006);
  });
});

describe('nombres des cartes', () => {
  it('chapitre 1 : dix cubes, en moyenne sur tous les tirages', () => {
    const dix = python.courbes.tailles['10'];
    expect(dix.map((l) => l.moyenne[1])).toEqual([9.4, 3.7, 3.5, 3.7, 3.8, 3.9, 4.1, 4.3, 5, 8.7]);
    expect([dix[0]!, dix[2]!, dix[9]!].map((l) => [l.biais, l.dispersion])).toEqual([[8.8, 1], [0.1, 1.6], [0, 8.1]]);
    expect(Number(PLANCHER.toFixed(1))).toBe(duel.plancher);
  });
  it('chapitre 2 : séparer', () => {
    expect(separer.hasard).toMatchObject({ annoncee: 2.5, reelle: 5.8, trop_belle: 40 });
    expect(separer.gachee).toMatchObject({ annoncee: 3.5, reelle: 3.7, trop_belle: 22 });
    expect(separer.selection).toEqual({ avant: 2.4, dedans: 3.8 });
    expect(graines).toMatchObject({ triche: 3.2, triche_reelle: 3.5, juge_10_90: [2.5, 4.5] });
  });
  it('chapitre 4 : graines et arrêt', () => {
    expect(graines).toMatchObject({ reelle: 3.6, premiere: [[3.5, 4.2], [4.1, 5.7]], ecart_ici: 0.6, moyenne_des_dix: 3.5 });
    expect(arret).toEqual({ apprendre: [3.1, 2.7, 2.6], arret: 3.7, fin: 4.1, mieux: 33, choisir: 3.1, tour: [200, 1500, 3400] });
    expect(python.main).toMatchObject({ h: [0.462, 0.762], y: 1.686, mu_y: 0.972, mu_z: [1.528, 0.408], perte: 0.236, apres: 1.508 });
  });
  it('chapitres 4 et 5 : la première campagne', () => {
    expect(python.exemple).toMatchObject({ tour: 1300, choisir: 2.5, juger: 4.6, reelle: 3.7, sec: 58.5, mouille: 14.4 });
  });
  it('chapitre 5 : le duel', () => {
    expect([duel.gauss, duel.loi, duel.gauss_un, duel.polynome].map((m) => m.reelle)).toEqual([3.46, 3.55, 3.7, 3.75]);
    expect(duel.reseau.reelle >= 3.6 && duel.reseau.reelle <= 3.72).toBe(true);
    expect(duel.gauss.reelle).toBeLessThan(duel.loi.reelle);
    expect(duel.gauss_un.reelle).toBeGreaterThan(duel.loi.reelle);
    expect(duel.reseau).toMatchObject({ juge_10_90: [2.4, 4.5], dedans: 0.93 });
    expect([duel.loi, duel.reseau].map((m) => [m.sec, m.mouille])).toEqual([[[56, 61, 70], [16, 18, 23]], [[43, 52, 59], [17, 25, 30]]]);
  });
  it('chapitre 5 : marge de 7 MPa, plus faible aux bords', () => {
    const { partout, centre, sec, mouille } = duel.sept;
    for (const v of [partout, centre]) expect(Math.abs(v - 0.945)).toBeLessThan(0.011);
    for (const v of [sec, mouille]) expect(v > 0.88 && v < 0.935 && v < partout).toBe(true);
  });
  it('chapitre 5 : six entrées', () => {
    const un = (o: Record<string, number>) => [o.polynome!, o.gauss_un!, o.gauss!].map((v) => Number(v.toFixed(1)));
    expect(un(six[100])).toEqual([2.7, 3.1, 2.4]);
    expect(un(six[1000])).toEqual([2.1, 1.5, 1.3]);
    expect(six[100].reseau >= 2.86 && six[100].reseau <= 3.41 && six[1000].reseau >= 1.21 && six[1000].reseau <= 1.29).toBe(true);
  });
});

describe('ce que montre le simulateur', () => {
  it('le bilan est vrai à tous les réglages, dans les deux langues', () => {
    for (const p of TAILLES)
      for (const n of CUBES) {
        const [fr, en, e] = [calcul(p, n), calcul(p, n, 'en'), ajuster(p, n)];
        expect(e.cubes).toHaveLength(n);
        expect(e.neuve).toBeGreaterThan(PLANCHER);
        expect(fr.bilan).toContain(`Erreur neuve : ${nombre(e.neuve, 'fr')} MPa`);
        expect(en.bilan).toContain(`New error: ${nombre(e.neuve, 'en')} MPa`);
        expect(fr.bilan).toContain(`Erreur connue : ${nombre(e.connue, 'fr')} MPa`);
        const v = fr.dessin(0);
        if (estTableau(v)) throw new Error('graphique attendu');
        for (const s of v.series) for (const q of s.points) expect(q.y >= v.y.min && q.y <= v.y.max && q.x >= 1 && q.x <= 100).toBe(true);
        expect(`${fr.bilan}${en.bilan}${fr.instant(0)}${en.instant(0)}`).not.toMatch(/NaN|Infinity|undefined|null|-0/);
      }
  });
  it('la question, l’essai et l’explication', () => {
    expect(valeursInitiales(d)).toEqual({ p: 10, n: 10 });
    const [avant, apres] = [ajuster(10, 10), ajuster(10, 40)];
    expect(apres.connue).toBeGreaterThan(avant.connue);
    expect(apres.neuve).toBeLessThan(avant.neuve);
    const t = d.prediction.explication.fr;
    for (const v of [apres.connue, avant.neuve, apres.neuve, ajuster(3, 10).neuve, ajuster(10, 80).neuve]) expect(t).toContain(nombre(v, 'fr'));
    expect(d.prediction.question.fr).toContain(nombre(avant.neuve, 'fr'));
  });
});
