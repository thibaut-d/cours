import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/multigrille-et-sous-domaines.json';
import definitions, { apres, cycle, depart, descendre, monter, plusGrande, POINTS, residu, travail, type Depart } from './multigrille-et-sous-domaines';

const simu = definitions['grilles-du-cycle']!;
const { lecon } = python;
const departs: Depart[] = ['bosse', 'ondulations', 'deux'];
const reste = (grilles: number, quoi: Depart) => (100 * plusGrande(apres(grilles, quoi))) / plusGrande(depart(quoi));

describe('cycle en V sur la tige, comparé à Python', () => {
  it.each(python.simulateur)('$grilles grille(s)', (cas) => {
    for (const quoi of departs) expect(reste(cas.grilles, quoi)).toBeCloseTo(cas[quoi], 2);
  });
  it('les transferts sont transposés l’un de l’autre et gardent les watts loin des bouts', () => {
    const r = Array.from({ length: 7 }, (_, i) => Math.cos(3 * i)), e = [2, 3, 1];
    const produit = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i]!, 0);
    expect(produit(descendre(r), e)).toBeCloseTo(produit(r, monter(e)), 12);
    expect(monter(e)).toEqual([1, 2, 2.5, 3, 2, 1, 0.5]);
    expect(descendre([0, 0, 1, 0, 0, 0, 0])).toEqual([0.5, 0.5, 0]);
  });
  it('exemple à la main : trois points, 1 W partout', () => {
    const watts = descendre([1, 1, 1]);
    const x = monter(watts.map((w) => w / (2 * 0.5)));
    expect([watts, x, residu(x, [1, 1, 1], 1)]).toEqual([lecon.a_la_main.watts, lecon.a_la_main.x, lecon.a_la_main.residu]);
  });
  it('un cycle garde la solution exacte', () => {
    const x = depart('deux'), b = residu(x, new Array<number>(POINTS).fill(0), 1).map((v) => -v);
    expect(plusGrande(cycle(x, b, 5).map((v, i) => v - x[i]!))).toBeLessThan(1e-12);
  });
});

describe('nombres de la leçon', () => {
  it('facteurs de lissage 1/3 et 3/5, aux meilleurs ω', () => {
    expect(lecon.lissage).toMatchObject({ une: 0.3333, deux: 0.6, meilleur_une: 0.67, meilleur_deux: 0.8 });
  });
  it('le facteur du cycle ne grandit pas avec la plaque', () => {
    expect(lecon.cycle_plaque).toEqual([0.19, 0.19, 0.19, 0.19, 0.19]);
    expect([lecon.une_passe, lecon.sans_le_4]).toEqual([0.37, 0.98]);
    expect(Math.max(...lecon.cycle_tige)).toBeLessThan(0.09);
  });
  it('conduction 100 fois meilleure dans un sens : 343 cycles au lieu de 9', () => {
    expect(lecon.sens.map((s) => s.cycles)).toEqual([9, 42, 343]);
    expect(lecon.sens.map((s) => s.une_direction)).toEqual([9, 10, 9]);
    expect(lecon.sens.map((s) => s.par_colonnes)).toEqual([9, 6, 5]);
    expect(lecon.semi.somme).toBe(1.89);
  });
  it('conduction variable : douce, le facteur tient ; saut de 1 000, l’erreur grandit', () => {
    expect(lecon.variable).toEqual([0.2, 0.21, 0.21]);
    expect(lecon.saut_fait_grandir).toBe(true);
  });
  it('erreur égale : le multigrille complet garde 1,21 fois l’erreur de la grille', () => {
    for (const cas of [...lecon.erreur_egale, ...python.grands.moyennes, python.grands]) expect([cas.complet, cas.complet_solveur]).toEqual([1.21, 0.22]);
    expect(lecon.cycles_par_grille).toEqual([[21, 20], [2.3, 1.3], [1.2, 0.22]]);
    expect([...lecon.erreur_egale, python.grands.moyennes[1]!, python.grands].map((s) => s.incomplet)).toEqual([76, 159, 327, 677]);
    expect(python.grands).toMatchObject({ gradient: 2177, avec_cycle: 5, cycles: 11 });
  });
  it('sous-domaines : sans grille grossière, le nombre de tours monte', () => {
    expect(lecon.schwarz.map((s) => s.seuls)).toEqual([[15, 12], [34, 19], [62, 32]]);
    expect(lecon.schwarz.map((s) => s.avec_grille)).toEqual([[15, 12], [22, 16], [22, 16]]);
    expect(python.grands.morceaux_256).toEqual([118, 22]);
    for (const { mesure, formule } of lecon.alterne) expect(mesure).toBe(formule);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    expect(simu.calculer(valeursInitiales(simu), 'fr').bilan).toBe('Après un cycle, la plus grande erreur vaut 76,3 % de celle du départ. Travail : autant que 6,8 passes sur la grille fine, sans compter les transferts.');
    expect(simu.calculer(simu.prediction.essai, 'fr').bilan).toContain('8,7 %');
    expect(simu.calculer(simu.prediction.essai, 'en').bilan).toContain('8.7%');
    expect(simu.calculer({ grilles: 1, depart: 1 }, 'fr').bilan).toContain('0,0 %');
    expect(travail(5)).toBeCloseTo(7.35, 1);
  });
  it('les tracés tiennent dans le cadre', () => {
    for (const g of simu.reglages['grilles']!.choix) for (const d of simu.reglages['depart']!.choix) {
      const vue = simu.calculer({ grilles: g.valeur, depart: d.valeur }, 'fr').dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const p of s.points) {
        expect(p.x).toBeGreaterThanOrEqual(vue.x.min); expect(p.x).toBeLessThanOrEqual(vue.x.max);
        expect(p.y).toBeGreaterThanOrEqual(vue.y.min); expect(p.y).toBeLessThanOrEqual(vue.y.max);
      }
    }
  });
  it('calcule en moins de 50 ms', () => {
    const t = performance.now();
    simu.calculer(simu.prediction.essai, 'fr').dessin(0);
    expect(performance.now() - t).toBeLessThan(50);
  });
});
