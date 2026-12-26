import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/reduction-de-modeles.json';
import definitions, { C, CAS, ceder, ecart, face, modes, POINTS } from './reduction-de-modeles';

const simu = definitions['modes-hors-des-cliches']!;
const { mur, hyper, dmd, front, thermostat, grands } = python;

describe('mur simple, comparé à Python', () => {
  it.each(python.simulateur.map((s, i) => ({ ...s, i })))('$cas', ({ i, mini, erreurs }) => {
    [1, 2, 3, 4, 6].forEach((r, k) => expect(ecart(face(r, CAS[i]!))).toBeCloseTo(erreurs[k]!, 3));
    expect(Math.min(...face(1, CAS[i]!).complet)).toBeCloseTo(mini, 1);
  });
  it('les modes sont orthonormés pour le poids C', () => {
    const V = modes().slice(0, 6);
    V.forEach((a, i) => V.forEach((b, j) => expect(a.reduce((s, v, k) => s + v * C[k]! * b[k]!, 0)).toBeCloseTo(i === j ? 1 : 0, 9)));
  });
  it('un mur à température uniforme ne cède rien entre ses points', () => {
    const y = ceder(new Array<number>(POINTS).fill(1), 12);
    expect([y[0], y[POINTS - 1], Math.max(...y.slice(1, -1).map(Math.abs))]).toEqual([12, 8, 0]);
  });
  it('avec tous les modes utiles, le réduit rejoint le complet', () => expect(ecart(face(12, CAS[1]!))).toBeLessThan(1e-4));
});

describe('nombres de la leçon', () => {
  it('sept modes, choisis sur trois nuits, jugés sur dix autres', () => {
    expect(mur.retenus).toBe(7);
    expect([mur.choisir[5], mur.choisir[6], mur.juger[6]]).toEqual([0.102, 0.046, 0.073]);
    expect(mur.juger_partout).toEqual([4.45, 0.48, 0.1]);
    expect([mur.perte[0], mur.perte[2], mur.juger[2]]).toEqual([1.148, 0.0179, 0.59]);
    expect(grands).toMatchObject({ points: 100701, choisir: [0.397, 0.046, 0.012], juger: [0.576, 0.073, 0.018], grilles_juger: [0.087, 0.033] });
    expect(grands).toMatchObject({ pire_partout_ou: [0, 10], pire_nuit_du_lot: [1.184, 0.13, 0.034], grilles_pire_nuit_du_lot: [0.09, 0.035] });
  });
  it('sur 1 500 autres nuits : la part qui dépasse, et le nombre de modes choisi par triplet', () => {
    expect(mur.lot).toMatchObject({ nuits: 1500, depassent: 13, pire: 0.13, vent_plus_de_26: 12, froid_au_moins: -8.9, dehors: [-15.6, 19], pire_8: 0.05, triplets: 500 });
    expect(mur.lot.gardent).toEqual({ 5: 0, 6: 0, 7: 129, 8: 370, 9: 1 });
    expect(mur.lot.pire_nuit).toBe(1061);
    expect(mur.saut_moins_10).toEqual([0.11, 0.12]);
    expect(mur.depart_18).toEqual([0.23, 0.01]);
  });
  it('centrer, peser, borner', () => {
    expect(mur.centrage).toMatchObject({ moyenne: 0.045, moyenne_sans_depart: 0.276, brut: [0.126, 0.031], part_brut: 99.97 });
    expect(mur.poids_surface).toBe(0.097);
    expect(mur.bornes['7']).toEqual({ projection: 0.035, reduit: 0.045, borne: 0.207, rapport: [3.3, 13.7], un_point: 0.48 });
    expect(mur.perte_photos.par_sigma).toBe(mur.perte_photos.mesure);
    expect(mur.ecart_modes_propres).toBe(true);
  });
  it('hors du domaine, et rival sans photo', () => {
    expect(mur.chauffage).toEqual([0.9, 0.68]);
    expect(mur.chauffage_photographie[1]).toBe(0.034);
    expect(mur.modes_propres['40']).toEqual([0.049, 0.076]);
    expect(mur.vent).toEqual([[20, 0.019], [30, 0.04], [60, 0.084], [100, 0.131]]);
  });
  it('DEIM : quatre points sur 141, et l’exemple à la main', () => {
    expect(hyper.points).toBe(141);
    expect(hyper.erreurs).toEqual({ 0: 0.001, 1: 0.36, 2: 0.032, 4: 0.001 });
    expect(hyper.main).toEqual({ points: [4, 1], poids: [1, 2], f: [8, 5, 4, 8, 3] });
  });
  it('DMD : sans bruit, avec bruit, et ses rivaux', () => {
    expect(dmd).toMatchObject({ periode: 24, lente: 10.7, lente_exacte: 9.4, quatre_modes: 0.01 });
    expect(dmd['bruit_0.1']).toEqual({ simple: 1.79, douze: 0.05, choisie: 0.07, hier: 0.12, forme: 0.03, gagne: 77, gagne_fixe: 98, sans_periode: 95 });
    expect(dmd['bruit_0.3']).toEqual({ simple: 2.02, douze: 0.18, choisie: 0.47, hier: 0.31, forme: 0.09, gagne: 14, gagne_fixe: 95, sans_periode: 76 });
    expect(dmd.quatrieme).toEqual({ 1: [0.3, 0.9], 12: [5.4, 1.5] });
    expect(thermostat).toMatchObject({ vers: 35, a_10h: 27.6, coupe: 2.9 });
  });
  it('front mobile', () => expect(front).toMatchObject({ pour_99: 34, reste_7: 1.29, pire_7: 8.2, suivi: 1, plus_loin: 10 }));
});

describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    expect(simu.calculer(valeursInitiales(simu), 'fr').bilan).toContain('0,100 °C');
    expect(simu.calculer({ modes: 6, cas: 1 }, 'fr').bilan).toContain('moins de 0,001 °C');
    expect(simu.calculer({ modes: 2, cas: 2 }, 'fr').bilan).toContain('0,865 °C');
    expect(simu.calculer(simu.prediction.essai, 'fr').bilan).toContain('0,275 °C');
    expect(simu.calculer(simu.prediction.essai, 'en').bilan).toContain('0.275 °C');
  });
  it('l’écart baisse à chaque mode ajouté', () => {
    for (const c of CAS) {
      const e = [1, 2, 3, 4, 6].map((r) => ecart(face(r, c)));
      expect([...e].sort((a, b) => b - a)).toEqual(e);
    }
  });
  it('les tracés tiennent dans le cadre', () => {
    for (const m of simu.reglages['modes']!.choix) for (const c of simu.reglages['cas']!.choix) {
      const vue = simu.calculer({ modes: m.valeur, cas: c.valeur }, 'fr').dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const p of s.points) {
        expect(p.y).toBeGreaterThanOrEqual(vue.y.min);
        expect(p.y).toBeLessThanOrEqual(vue.y.max);
      }
    }
  });
  it('calcule en moins de 50 ms', () => {
    const duree = () => { const t = performance.now(); simu.calculer(simu.prediction.essai, 'fr').dessin(0); return performance.now() - t; };
    expect(Math.min(duree(), duree(), duree())).toBeLessThan(50);
  });
});
