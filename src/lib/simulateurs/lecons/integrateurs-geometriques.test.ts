import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/integrateurs-geometriques.json';
import definitions, { attraction, auPlusLoin, avancer, CERCLE, ecartEnergie, ELLIPSE, energie, euler, rk4, tourner, verlet, type Etat } from './integrateurs-geometriques';

const d = definitions['cent-tours-de-planete']!;
const calcul = (methode: number, pas: number, tours: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ methode, pas, tours }, langue);
const distance = (u: Etat) => Math.hypot(u[0], u[1]);
const relatif = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(0.02 * Math.abs(b) + 1e-3);

describe('orbites, comparées à Python', () => {
  // Après un passage près de l’étoile, la place donnée par Euler dépend trop des arrondis : on ne la compare pas.
  it.each(python.simulateur)('méthode $methode, $pas pas, $tours tours', ({ methode, pas, tours, plusGrand, place }) => {
    const r = tourner(methode, pas, tours);
    relatif(r.plusGrand, plusGrand);
    if (methode > 0) relatif(r.place, place);
  });
});

describe('nombres des cartes', () => {
  it('Euler sur le cercle : 1,077 ua et +6,8 % après 1 an, 1,493 ua et +33,3 % après 10 ans', () => {
    const e = avancer(euler, CERCLE, 0.001, 10_000);
    expect(distance(e[1000]!)).toBeCloseTo(1.077, 3);
    expect(ecartEnergie(e[1000]!, CERCLE)).toBeCloseTo(6.8, 1);
    expect(distance(e[10_000]!)).toBeCloseTo(1.493, 3);
    expect(ecartEnergie(e[10_000]!, CERCLE)).toBeCloseTo(33.3, 1);
    expect(energie(CERCLE)).toBeCloseTo(-19.74, 2);
    expect(energie(ELLIPSE)).toBeCloseTo(-19.74, 2);
  });
  it('un pas d’Euler de 0,1 an : 1,18 ua ; dix fois plus de pas : +0,78 % puis +6,84 %', () => {
    expect(distance(avancer(euler, CERCLE, 0.1, 1)[1]!)).toBeCloseTo(1.18, 2);
    const e = avancer(euler, CERCLE, 0.0001, 100_000);
    expect(ecartEnergie(e[10_000]!, CERCLE)).toBeCloseTo(0.78, 2);
    expect(ecartEnergie(e[100_000]!, CERCLE)).toBeCloseTo(6.84, 2);
  });
  it('Verlet sur le cercle, 100 ans : à 0,00002 ua près', () => {
    const plus = avancer(verlet, CERCLE, 0.001, 100_000).reduce((m, u) => Math.max(m, Math.abs(distance(u) - 1)), 0);
    expect(plus).toBeLessThan(2.05e-5);
  });
  it('à coût égal, RK4 dépasse Verlet vers les tours 3, 23 et 178', () => {
    for (const [forces, tour] of [[200, 3], [400, 23], [800, 178]] as const) {
      const borne = tourner(1, forces, 3).plusGrand;
      const n = forces / 4;
      const rang = tourner(2, n, tour + 5).jusque.findIndex((v) => v > borne);
      expect(Math.abs(rang / n - tour)).toBeLessThan(1);
    }
  });
  it('ellipse de 0,8 à 1,2 ua : croisement vers le tour 125', () => {
    const u0 = auPlusLoin(0.2);
    const borne = Math.max(...avancer(verlet, u0, 1 / 400, 1200).map((u) => Math.abs(ecartEnergie(u, u0))));
    const rang = avancer(rk4, u0, 1 / 100, 13_000).findIndex((u) => Math.abs(ecartEnergie(u, u0)) > borne);
    expect(Math.abs(rang / 100 - 125)).toBeLessThan(1);
  });
  it('la comète adoucie garde son énergie à moins de 10 %, la vraie explose', () => {
    const u0 = auPlusLoin(0.99);
    const plus = (eps: number) => Math.max(...avancer(verlet, u0, 0.001, 1000, attraction(eps)).map((u) => Math.abs(ecartEnergie(u, u0, eps))));
    expect(plus(0.1)).toBeLessThan(10);
    expect(plus(0)).toBeGreaterThan(30_000);
  });
});

describe('valeurs du script de référence citées sur les cartes', () => {
  it('le croisement dépend de l’orbite, et la position se croise au tour 17', () => {
    expect(python.orbites).toEqual([{ e: 0, tour: 0 }, { e: 0.2, tour: 125 }, { e: 0.5, tour: 23 }, { e: 0.8, tour: 0 }]);
    expect(python.placeCroisement).toBe(17);
  });
  it('à 400 forces par tour : l’ordre 4 ne dérive pas, DOP853 dérive', () => {
    const l = (m: string, f: number) => Object.fromEntries(python.eleve.find((x) => x.methode === m && x.forces === f)!.ecarts);
    expect(l('verlet', 400)).toMatchObject({ 100: 0.066, 1000: 0.066 });
    expect(l('suzuki', 400)).toMatchObject({ 1: 0.003, 100: 0.003, 1000: 0.003 });
    expect(l('dop853', 370)).toMatchObject({ 100: 0.0004, 1000: 0.004 });
    expect(l('dop853', 220)).toMatchObject({ 1000: 0.5 });
    expect(python.eleve.filter((x) => x.forces >= 370).map((x) => x.place)).toEqual([0.14, 0.01, 0.001]);
  });
  it('ellipse tournée de 88°, planète un peu en avance ; comète à pas symétrique ; Euler sur trois corps', () => {
    expect([python.rosette.angle, python.rosette.planete]).toEqual([-88, -85]);
    const [large, fin] = python.comete.symetrique;
    expect(large!.plusGrand).toBeGreaterThan(100);
    expect(fin!.plusGrand).toBeCloseTo(6.9, 1);
    expect(python.troisEuler).toMatchObject({ impulsion: 0, moment: 37 });
  });
  it('chaos : 150 km entre 7 et 8 ans, 1 ua dans une large plage', () => {
    expect(python.chaos.tient150km && python.chaos.tient1ua).toBe(true);
    expect(python.chaos.energie35ans).toBeLessThan(0.15);
  });
});

describe('ce que montre le simulateur', () => {
  it('l’énergie monte et redescend d’une image à l’autre, à toutes les durées', () => {
    for (const pas of [50, 100, 200]) for (const tours of [1, 10, 100]) {
      const r = calcul(1, pas, tours);
      const ecarts = Array.from({ length: r.images }, (_, i) => r.instant!(i).match(/Écart d’énergie : ([^;]+) ;/)![1]!);
      const valeurs = ecarts.map((t) => (t.startsWith('moins') ? 0 : Math.abs(Number(t.replace(/[^\d,]/g, '').replace(',', '.')))));
      const haut = Math.max(...valeurs);
      expect(haut).toBeGreaterThan(0.6 * tourner(1, pas, tours).plusGrand);
      expect(valeurs.filter((v) => v < haut / 10).length).toBeGreaterThan(2);
      expect(r.instant!(r.images - 1)).toContain(tours === 1 ? 't = 1,00 an' : `t = ${tours},0 ans`);
    }
  });
  it('le dessin et le texte existent à tous les réglages', () => {
    for (const m of d.reglages['methode']!.choix) for (const p of d.reglages['pas']!.choix) for (const t of d.reglages['tours']!.choix) for (const l of ['fr', 'en'] as const) {
      const r = calcul(m.valeur, p.valeur, t.valeur, l);
      const vue = r.dessin(r.images - 1);
      if (estTableau(vue)) throw new Error('graphique attendu');
      expect(vue.series.every((s) => s.points.every((q) => Number.isFinite(q.x) && Number.isFinite(q.y)))).toBe(true);
      expect(r.bilan + r.instant!(r.images - 1)).not.toMatch(/NaN|Infinity|undefined/);
    }
  });
  it('la question, l’essai et l’explication', () => {
    expect(calcul(1, 100, 1).bilan).toContain('1,0 %');
    expect(calcul(1, 100, 100).bilan).toContain('1,0 %');
    expect(calcul(1, 100, 100).bilan).toContain('2,02 ua');
    expect(calcul(2, 50, 1).bilan).toContain('0,09 %');
    expect(calcul(2, 50, 100, 'en').bilan).toContain('9.6%');
    expect(valeursInitiales(d)).not.toEqual(d.prediction.essai);
  });
});
