import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/simulation-differentiable.json';
import definitions, { APPRIS, DUREES, essai, frottement, masse, suivre } from './simulation-differentiable';

const d = definitions['au-dela-des-mesures']!;
const { duel, energie, terme } = python;

describe('calculs comparés à Python', () => {
  it.each(Object.entries(python.simulateur))('durée et part de physique %s', (cle, v) => {
    const [duree, niveau] = cle.split('/').map(Number) as [number, number];
    const e = essai(duree, niveau);
    expect(Math.abs(e.pendant - v.pendant)).toBeLessThan(0.051);
    if (v.apres < 1000) expect(Math.abs(e.apres - v.apres)).toBeLessThan(0.051);
    else expect(e.apres).toBeGreaterThan(1000);
  });
  it('retour à l’envers, frottement brusque', () => {
    const f = masse((_, v) => frottement(v, 0.01));
    const fin = suivre(f, [2, 0], 100).at(-1)!;
    expect(Math.abs(100 * suivre(f, fin, 100, -0.02).at(-1)![0] - python.envers.sec)).toBeLessThan(1);
  });
  it('réglages : 42, 19 et 2', () => {
    for (const duree of DUREES) expect(APPRIS[duree]!.map((t) => t.length)).toEqual([42, 19, 2]);
  });
});

describe('nombres des cartes', () => {
  it('chapitre 1 : les deux gradients', () => {
    expect(python.pentes.map((p) => [p.differences, p.programme, p.equation])).toEqual([[40.08, 40.08, 37.21], [35.47, 35.47, 34.24], [33.58, 33.58, 33.03], [32.55, 32.55, 32.34]]);
    expect(python.vraie_pente).toBe(31.9);
  });
  it('chapitre 2 : fenêtres et faux creux', () => {
    expect(['0.04', '0.4', '2'].map((l) => (python.fenetres['reseau seul'] as Record<string, number[]>)[l]![0])).toEqual([2.3, 0.97, 0.68]);
    expect(python.fenetres.deux_bat_04).toEqual({ 'reseau seul': 7, 'physique+reseau': 10 });
    for (const l of ['1', '2'] as const) expect(python.fenetres['reseau seul'][l][2]).toBeGreaterThan(20);
    expect(python.creux['1']).toEqual([100]);
    expect(python.creux['4']).toEqual([22, 41, 65, 100, 143, 184, 230, 280]);
  });
  it('chapitre 3 : le duel, dedans puis loin', () => {
    const { sec, air } = duel;
    const ordre = [sec['bonne formule'], sec['physique+reseau'], sec['reseau seul'], sec['poly solveur'], sec['k,c'], sec.rien].map((m) => m.dedans[0]!);
    expect(ordre).toEqual([...ordre].sort((a, b) => a - b));
    expect(sec.rien.dedans[0]).toBe(14.89);
    expect(sec['reseau seul'].loin[0]).toBeGreaterThan(sec.rien.loin[0]!);
    expect(sec['physique+reseau'].loin[2]).toBeLessThan(5);
    expect([sec['poly solveur'].metre, air['poly solveur'].metre]).toEqual([18, 6]);
    expect(air['physique+reseau'].loin[0]).toBeGreaterThan(10 * air["loi de l'air"].loin[0]!);
    expect(python.manches).toEqual({ seul_pire_que_rien: 15, reseau_table: [20, 13], table_seul: 14, reseau_poly_air: 11, reseau_table_air: [11, 12], 'regle_reseau_0.3': 15, 'reseau_regle_0.6': 17 });
    expect([sec['table solveur'].dedans[0], sec['table solveur'].loin[0]]).toEqual([0.6, 1.2]);
    expect(python.vitesses.sec).toEqual([-1.63, 1.02]);
    expect([terme.bas[7], terme.haut[7], terme.bas[9], terme.haut[9]]).toEqual([0.9, 1.1, -2.1, 1.4]);
  });
  it('chapitre 4 : mémoire, raideur, chaos', () => {
    expect(python.memoire).toMatchObject({ tout: 3200, etats: 202, reprises: { 1: 4950, 5: 316, 10: 222, 100: 99 } });
    expect(python.envers).toEqual({ doux: 200, sec: -311, sec_fin: 67 });
    expect([python.raide['0.1'].produit, python.raide['0.005'].produit]).toEqual([0.24, 4.04]);
    expect(python.raide['0.005'].vitesse).toEqual([1, 3.2]);
    expect(python.chaos).toEqual({ puissances: { 5: 1, 10: 2, 20: 6, 30: 9, 40: 13 }, vraie: 1 });
  });
  it('chapitre 5 : durée, énergie, partage', () => {
    const c = python.cents as Record<string, { mediane: number; plus_de_100: number }>;
    expect(['0.3', '0.6', '1', '2'].map((t) => [0, 1, 2].map((n) => c[`${t}/${n}`]!.mediane))).toEqual([[45, 16, 8.1], [17, 4.2, 7.1], [4.3, 1.9, 6], [1.1, 0.78, 5.6]]);
    expect(c['0.3/0']).toMatchObject({ plus_de_100: 7, plus_de_1000: 4 });
    expect(python.fins).toMatchObject({ plus_de_1000: 4, moins_de_150: 16, simulateur: 1 });
    expect(python.ecart_trois).toBeLessThan(1);
    expect(python.entrainement).toEqual({ 'reseau seul': 2.2, 'physique+reseau': 2 });
    expect(energie['reseau seul']).toEqual({ monte: 13, hausse: 116, fautifs: 18, zone: 13 });
    expect(energie['physique+reseau']).toMatchObject({ monte: 0, fautifs: 0 });
    expect(python.identifiable.map((i) => [i.c, i.terme[3], i.somme[3]])).toEqual([[0, 3.2, 3.2], [2, 1.2, 3.2], [4, -0.8, 3.2]]);
  });
});

describe('simulateur', () => {
  it('réponse : l’équation apprise finit à plus de 1 m', () => {
    const { duree, niveau } = d.prediction.essai as { duree: number; niveau: number };
    const { appris, pendant } = essai(duree, niveau);
    expect(d.prediction.bonne).toBe(2);
    expect(pendant).toBeLessThan(1.5);
    expect(Math.abs(appris.at(-1)![0]) / 10).toBeGreaterThan(1);
    expect(Math.abs(essai(0.3, 1).appris.at(-1)![0]) / 10).toBeLessThan(0.01);
    expect(valeursInitiales(d)).not.toEqual(d.prediction.essai);
  });
  it.each(['fr', 'en'] as const)('tous les réglages, %s', (langue) => {
    for (const duree of DUREES) for (const niveau of [0, 1, 2]) {
      const r = d.calculer({ duree, niveau }, langue);
      expect(r.images).toBe(101);
      for (const i of [0, 1, 50, 100]) {
        const vue = r.dessin(i);
        if (estTableau(vue)) throw new Error('un graphique est attendu');
        for (const s of vue.series) for (const p of s.points) expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
        expect(r.instant(i)).not.toMatch(/NaN|undefined|Infinity|−0,0 |−0\.0 /);
      }
      expect(r.bilan).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
});
