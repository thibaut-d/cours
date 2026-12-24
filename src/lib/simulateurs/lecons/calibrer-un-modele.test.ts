import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/calibrer-un-modele.json';
import definitions, { air, BRUIT, calibrer, constantes, heures, lois, releves, taille } from './calibrer-un-modele';

const d = definitions['parametre-qui-derive']!;
const { chap1, lois: L, chap5 } = python;
const GENRES = ['aucun', 'libre', 'physique'];
const proche = (a: number[], b: number[], e = 0.02) => a.forEach((v, i) => expect(Math.abs(v - b[i]!)).toBeLessThan(e));

describe('calculs comparés à Python', () => {
  it('bruit, relevés, constantes de temps', () => {
    expect(BRUIT).toEqual(python.bruit);
    expect(releves(10)).toEqual(chap1.releves);
    for (const [H, [lente, rapide]] of Object.entries(python.constantes)) {
      expect(constantes(Number(H) / 40).lente).toBeCloseTo(lente!, 2);
      expect(constantes(Number(H) / 40).rapide).toBeCloseTo(rapide!, 2);
    }
    Object.entries(chap1.ecart10).forEach(([t, v]) => expect(air(+t) - 5 - 15 * Math.exp(-t / 10)).toBeCloseTo(v, 2));
  });
  it.each(python.simulateur)('H = $H, écart $a_priori', (v) => {
    const l = lois(v.H, GENRES.indexOf(v.a_priori), Object.keys(v.q).map(Number));
    l.forEach((x) => proche(x.q, v.q[String(x.D) as keyof typeof v.q], 0.03));
  });
  it('prévision de la leçon', () => {
    const p = calibrer(heures(10), releves(10), 2, [1, 3, 6, 9, 12, 16, 20, 24, 30]).prevision;
    proche(p.map((q) => q.m), chap5.prevoir.physique.m);
    proche(p.map((q) => 1.96 * q.u), chap5.prevoir.physique.marge);
  });
});

describe('nombres des cartes', () => {
  it('chapitres 1 et 2', () => {
    expect(chap1).toMatchObject({ tau: 9.37, S: 2.36, rms: 0.34, signes: 1, petit_S: 0.76, durees: { 5: 8.6, 10: 9.4, 20: 9.8, 40: 10 }, ideal: { 5: 8.66, 10: 9.4, 20: 9.81, 40: 9.94 }, lent: 10.71, rapide: 0.62, aire: 10 });
    expect(chap1.residus.map((v) => v > 0)).toEqual(Array.from({ length: 20 }, (_, i) => i >= 10));
    expect(L.aucun.nuit).toMatchObject({ q: [9.19, 9.37, 9.56], largeur: 0.38, cg: 0, lent: 0 });
    expect(L.aucun.serre).toMatchObject({ q: [9.35, 9.42, 9.48], largeur: 0.12, cg: 0, lent: 0 });
    expect(python.gonfle).toMatchObject({ q: [9.06, 9.38, 9.71], cg: 0, lent: 0 });
  });
  it('chapitres 3 et 4', () => {
    expect(L.libre.nuit).toMatchObject({ q: [7.25, 9.71, 13.3], largeur: 6.21, cg: 1, lent: 1 });
    expect(L.libre.serre.largeur).toBe(5.24);
    expect(L.libre.long).toMatchObject({ largeur: 4.5, cg: 1, lent: 1 });
    expect(L.physique.nuit).toMatchObject({ q: [7.71, 9.42, 11.51], cg: 1, lent: 1 });
    expect(L.physique.jour).toMatchObject({ cg: 0.99, lent: 0.76 });
    expect(L.physique.long).toMatchObject({ q: [10.27, 10.54, 10.8], cg: 0.18, lent: 0.28 });
    expect(L.aucun.long).toMatchObject({ q: [9.9, 10.02, 10.14], cg: 0.85 });
    expect(python.taille).toMatchObject({ 0: -20.8, 0.3: -0.4, 0.5: -0.5, 1: -2.2, 3: -6.6 });
    expect(python.partage).toEqual({ somme: [13.8, 0.09], modele: [14, 0.7] });
    expect(python.sans_defaut).toEqual({ 26: 1, 28: 0.99, 30: 0.99 });
    expect([python.long_bosse[2].cg, python.long_bosse[6].cg]).toEqual([0.12, 0.84]);
    expect(python.signes.juste).toMatchObject({ moyenne: 9.8, un: 0, disjoints: 0.001 });
    expect(python.signes.juste.cinq).toBeCloseTo(0.02, 2);
    expect(python.signes.defaut).toMatchObject({ disjoints: 0.957 });
    expect([python.signes.defaut.un, python.signes.defaut.cinq].map((v) => Math.round(100 * v))).toEqual([9, 77]);
    expect(python.reglages).toMatchObject({ 'libre 1 3 0': [7.2, 9.7, 13.3], 'libre 0.5 3 0': [8.2, 9.6, 11.2], 'libre 2 3 0': [5.8, 10.3, 20.7], 'libre 1 2 0': [7.3, 9.5, 12.6], 'libre 1 5 0': [7.5, 9.9, 13.7], 'physique 1 3 2': [9.2, 9.7, 10.3], 'physique 1 3 6': [6.8, 8.9, 11.7] });
    expect([1, 4, 10, 20].map((t) => Number(taille(2, t).toFixed(2)))).toEqual([0.53, 1, 0.56, 0.09]);
  });
  it('chapitre 5', () => {
    const { prevoir: p, epreuves: e, riche } = chap5;
    expect(p.physique.couverture).toEqual([0.87, 0.95, 0.97, 0.97, 1, 1, 1, 1, 1]);
    expect(p.physique.fort.slice(-2)).toEqual([0.96, 0.88]);
    expect(p.petit.couverture).toEqual([0.03, 0.96, 0.97, 0.95, 0.93, 0.83, 0.55, 0.38, 0.23]);
    expect(p.petit.fort.slice(4)).toEqual([0.41, 0, 0, 0, 0]);
    expect(p.aucun.couverture.slice(0, 4)).toEqual([0, 0, 0.9, 0]);
    expect([p.physique.marge[7], p.libre.marge[7], p.vrai[7], p.vrai[2]]).toEqual([0.61, 2.19, 6.48, 12.96]);
    expect(['aucun', 'physique', 'deux'].map((n) => { const v = e[n as 'deux']; return [v.hasard[0], v.tard[0], v.neuf[0]]; })).toEqual([[0.38, 0.42, 1.69], [0.23, 0.29, 1.53], [0.22, 0.22, 0.35]]);
    expect(e.physique.neuf[1]).toBeLessThan(0.01);
    expect([riche.aucun.neuf[0], riche.deux.neuf[0], chap5.riche_ecart]).toEqual([2.57, 0.32, 0.5]);
    expect(chap5.neuf).toMatchObject({ vrai: [16.2, 13.7, 11.6, 10], un: [18.5, 15.9, 12.9, 10.7] });
    expect([chap5.deux.part[0], chap5.deux.part[2], chap5.avec_mur.part[0], chap5.avec_mur.part[2]]).toEqual([0.02, 0.6, 0.46, 0.66]);
    expect([chap5.deux.H[0], chap5.deux.H[2], chap5.avec_mur.H[0], chap5.avec_mur.H[2]]).toEqual([100, 760, 80, 160]);
    expect([chap5.deux.tau, chap5.avec_mur.tau].map((q) => [q[0], q[2]])).toEqual([[9.54, 10.22], [9.73, 10.23]]);
    expect(Object.fromEntries(Object.entries(chap5.nombre).map(([n, v]) => [n, v.part]))).toEqual({ air20: 0.56, air40: 0.38, mixte40: 0.21, air200: 0.15, mixte200: 0.1 });
    expect(chap5.neuf.coeur).toBe(15);
    expect([chap5.evidence, chap5.aic]).toEqual([{ aucun: -20.8, libre: -2.2, physique: -3.1, deux: 3.1 }, { un: 61, deux: 15 }]);
  });
});

describe('simulateur', () => {
  it('la bonne réponse est juste, les autres sont fausses', () => {
    expect(d.prediction!.bonne).toBe(1);
    const [dix, fin] = lois(150, 2, [10, 40]).map((v) => v.q);
    expect(fin![0]).toBeGreaterThan(10);
    expect(fin![2]! - fin![0]!).toBeLessThan((dix![2]! - dix![0]!) / 3);
  });
  it.each([0, 150, 75].flatMap((H) => [0, 1, 2].map((genre) => ({ H, genre }))))('dessin et textes, H = $H, écart $genre', (v) => {
    for (const langue of ['fr', 'en'] as const) {
      const r = d.calculer(v, langue);
      const g = r.dessin(0);
      if (estTableau(g)) throw new Error('courbes attendues');
      for (const s of g.series) for (const p of s.points) {
        expect(p.x).toBeGreaterThanOrEqual(g.x.min);
        expect(p.x).toBeLessThanOrEqual(g.x.max);
        expect(p.y).toBeGreaterThanOrEqual(g.y.min);
        expect(p.y).toBeLessThanOrEqual(g.y.max);
      }
      expect(r.bilan).not.toMatch(/NaN|undefined/);
    }
  });
  it('sans défaut, a priori physique : au-dessus de 10 h entre 25 et 30 h, et le bilan reste juste', () => {
    const l = lois(0, 2, [20, 24, 25, 26, 27, 28, 29, 30, 31, 40]);
    expect(l.filter((v) => v.q[0] > 10).map((v) => v.D)).toEqual([25, 26, 27, 28, 29, 30]);
    expect(BRUIT.slice(48, 50).every((b) => b > 0.5)).toBe(true);
    expect(d.calculer({ H: 0, genre: 2 }, 'fr').bilan).toContain('À 40 h, C/G = 10,0 h : dans l’intervalle.');
  });
  it('part du modèle sans écart', () => expect(valeursInitiales(d)).toEqual({ H: 150, genre: 0 }));
});
