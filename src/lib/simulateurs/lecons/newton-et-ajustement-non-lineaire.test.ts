import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/newton-et-ajustement-non-lineaire.json';
import definitions, { courbure, courbureGN, PLAFOND, pente, S, suivre, type Methode } from './newton-et-ajustement-non-lineaire';

const d = definitions['depart-et-methode']!;
const calcul = (depart: number, m: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ d: depart, m }, langue);
const { six, bac, cent, chauffage } = python;

describe('ajustement, comparé à Python', () => {
  it.each(python.simulateur)('méthode $m, départ $d h', ({ m, d: depart, essais }) => {
    const l = suivre(m as Methode, depart).slice(1);
    expect(l.length).toBe(essais.length);
    essais.forEach(([tau, s, garde], i) => {
      expect(Math.abs(l[i]!.tau - (tau as number))).toBeLessThan(0.001);
      expect(Math.abs(l[i]!.S - (s as number))).toBeLessThan(0.001);
      expect(l[i]!.garde).toBe(garde);
    });
  });
  it('S, pente et courbures', () => {
    for (const [x, s, p, c, gn] of six.pentes as number[][]) {
      [S(x!), pente(x!), courbure(x!), courbureGN(x!)].forEach((v, i) => expect(Math.abs(v - [s, p, c, gn][i]!)).toBeLessThan(0.001));
    }
    expect(Math.abs(pente(six.tau))).toBeLessThan(1e-3);
    expect(S(1e7)).toBeCloseTo(82.48, 2);
  });
});

describe('nombres des cartes', () => {
  it('six relevés', () => {
    expect([six.grille, six.essais, six.bascule]).toEqual([10.1, 151, 16.28]);
    expect(six.newton8.map((v) => v.toFixed(2))).toEqual(['8.00', '9.31', '9.97', '10.10', '10.10']);
    expect([six.s, six.type, six.marge].map((v) => v.toFixed(2))).toEqual(['0.14', '0.19', '0.49']);
    expect(Math.round(100 * six.couverture)).toBe(94);
    expect([25, 30].map((x) => pente(x).toFixed(2))).toEqual(['1.50', '1.21']);
    expect(S(suivre(1, 20)[1]!.tau).toFixed(2)).toBe('224.84');
    expect(six.dehors.map((v) => v[1]!.toFixed(1))).toEqual(['10.9', '10.1', '9.3']);
    expect(six.libre).toEqual({ b: 15.075, tau: 9.952, marges: [0.32, 0.84], S: 0.0885 });
  });
  it('bac : tours, coûts et gradients', () => {
    expect(bac.pur).toEqual(bac.pur_cm);
    const l = (k: 'descente' | 'bfgs' | 'newton') => bac.compare.map((c) => c[k].tours);
    expect([l('descente'), l('bfgs'), l('newton')]).toEqual([[10, 8, 16, 16, 14, 24], [7, 6, 8, 8, 8, 10], [4, 7, 5, 4, 8, 6]]);
    const c = bac.compare[0]!;
    expect([c.descente, c.bfgs, c.newton].map((v) => [v.couts, v.gradients])).toEqual([[30, 11], [9, 8], [6, 5]]);
    expect([c.newton.mu[0], ...bac.indefinie.vers]).toEqual([40, 3, 0]);
  });
  it('cent relevés et pièce chauffée', () => {
    expect(cent.trois.q.map((v) => v.toFixed(1))).toEqual(['3.5', '16.4', '11.5']);
    expect(cent.trois.corr[2]!.toFixed(2)).toBe('-0.99');
    expect(cent.dehors.map((v) => [v.a, v.tau, v.signes])).toEqual([[5, 10.01, 56], [6, 9.06, 50], [8, 7.16, 26]]);
    expect([chauffage.G, chauffage.marge[0], chauffage.corr]).toEqual([39.71, 0.92, -0.868]);
    expect([chauffage.C.toFixed(3), chauffage.marge[1]]).toEqual(['1.472', 0.036]);
    expect(chauffage.cinq_heures).toEqual({ G: 42.5, marge: 17, C: 1.47, marge_C: 0.14 });
    expect(chauffage.absolu[0]!.toFixed(2)).toBe('0.51');
    // Les deux séries fabriquées ont des erreurs différentes.
    const ecart = (y: number[], f: (i: number) => number) => y.slice(0, 41).map((v, i) => Math.round(10 * (v - f(i))));
    expect(ecart(chauffage.y, (i) => 20 - 15 * Math.exp(-i / 20))).not.toEqual(ecart(cent.y, (i) => 5 + 15 * Math.exp(-i / 100)));
    expect([chauffage.par_colonne.length, chauffage.par_colonne.filter((l) => !l[4]).length, chauffage.brut.slice(0, 3)]).toEqual([9, 2, [40, 18, 5]]);
    expect([chauffage.angle_refroidissement, chauffage.sans_depart_infini, chauffage.couverture_correcte]).toEqual([1, true, true]);
  });
});

describe('ce que montre le simulateur', () => {
  it('le bilan est vrai à tous les réglages, dans les deux langues', () => {
    for (const depart of d.reglages['d']!.choix) for (const m of d.reglages['m']!.choix) {
      const l = suivre(m.valeur as Methode, depart.valeur);
      const fin = l.at(-1)!;
      const tours = l.length - 1;
      const refus = l.filter((e) => !e.garde).length;
      const [fr, en] = [calcul(depart.valeur, m.valeur), calcul(depart.valeur, m.valeur, 'en')];
      expect(fr.images).toBe(l.length);
      const arrive = Math.abs(fin.tau - six.tau) < 0.01;
      if (fin.tau <= 0) {
        expect(tours).toBe(1);
        expect(fr.bilan).toContain('est impossible ici');
        expect(en.bilan).toContain('is impossible here');
      } else if (arrive) {
        expect(tours).toBeLessThan(PLAFOND);
        expect(fr.bilan).toContain(`τ = 10,10 h en ${tours} tours`);
        expect(en.bilan).toContain(`τ = 10.10 h in ${tours} rounds`);
        if (m.valeur === 2) expect([fr.bilan.includes(`dont ${refus} refusé`), en.bilan.includes(`${refus} of them rejected`)]).toEqual([true, true]);
      } else {
        // « τ grandit à chaque tour » : vrai tour par tour, et S finit plus haut qu’au départ.
        expect([m.valeur, tours]).toEqual([0, PLAFOND]);
        l.slice(1).forEach((e, i) => expect(e.tau).toBeGreaterThan(l[i]!.tau));
        expect(fin.S).toBeGreaterThan(l[0]!.S);
        expect(fr.bilan).toContain('n’est pas arrivé');
        expect(en.bilan).toContain('has not arrived');
      }
      if (m.valeur === 2) {
        const gardes = l.filter((e) => e.garde).map((e) => e.S);
        gardes.slice(1).forEach((s, i) => expect(s).toBeLessThan(gardes[i]!));
      }
      for (let i = 0; i < fr.images; i++) {
        expect(`${fr.instant(i)}${en.instant(i)}`).not.toMatch(/NaN|Infinity|undefined/);
        expect([fr.instant(i).includes('Refusé'), en.instant(i).includes('Rejected')]).toEqual([!l[i]!.garde, !l[i]!.garde]);
        if (estTableau(fr.dessin(i))) throw new Error('graphique attendu');
      }
    }
  });
  it('la question, l’essai et l’explication', () => {
    expect(suivre(1, 2).length - 1).toBe(5);
    const r = calcul(30, 1);
    expect(r.images).toBe(2);
    expect(r.instant(1)).toContain('−21,93');
    expect(d.prediction.explication.fr).toContain('−21,93');
    expect(d.prediction.explication.en).toContain('−21.93');
    expect(d.prediction.bonne).toBe(2);
    const depuis20 = suivre(1, 20).map((e) => e.tau);
    expect(depuis20[1]).toBeGreaterThan(0);
    expect(depuis20[1]).toBeLessThan(six.tau);
    expect(valeursInitiales(d)).not.toEqual(d.prediction.essai);
  });
  it('Levenberg-Marquardt depuis 30 h : les nombres de la carte', () => {
    expect(suivre(2, 30).slice(1).map((e) => e.tau.toFixed(2))).toEqual(['4.03', '25.28', '8.38', '9.73', '10.09', '10.10', '10.10']);
  });
});
