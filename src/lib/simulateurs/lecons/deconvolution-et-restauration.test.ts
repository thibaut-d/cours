import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import { nombre } from '../types';
import python from '../references/deconvolution-et-restauration.json';
import definitions, { BRUITS, DOSES, essai, FLOUS, TIRAGE } from './deconvolution-et-restauration';

const d = definitions['flou-bruit-et-detail']!;
const calcul = (s: number, b: number, dose: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ s, b, d: dose }, langue);

describe('calculs comparés à Python', () => {
  it('même tirage, mêmes creux et mêmes erreurs à tous les réglages', () => {
    expect(TIRAGE).toEqual(python.simulateur.tirage);
    expect(python.simulateur.cas).toHaveLength(FLOUS.length * BRUITS.length * DOSES.length);
    for (const c of python.simulateur.cas) {
      const e = essai(c.s, c.b, c.d);
      expect(Math.abs(e.creux - c.creux)).toBeLessThan(0.0051);
      expect(Math.abs(e.erreur - c.erreur)).toBeLessThan(0.0051);
    }
  });
});

describe('nombres des cartes', () => {
  it('chapitres 1 et 2', () => {
    expect(python.photo).toEqual({ moyenne: 86.9, bruit: 9.3, bruit_vrai: 9.4, erreur: 62.6, sans_bruit: 61.8, creux: [24, 8, -4, -2], sommet: 4, reste: { 16: 73.46, 8: 29.12, 6: 11.16, 4: 0.72 } });
    expect(python.diviser).toEqual({ plus_petit: 0.0002, exacte_ok: true, entiers: 38, bruit: 5008, photo: 43, flou2_sans_bruit_ratee: true });
    expect([python.bouge.nuls, python.bouge.rayures, python.bouge.etoiles_retrouvees]).toEqual([[8, 16, 24, 32], true, true]);
  });
  it('chapitre 3', () => {
    expect(python.wiener).toEqual({ vrai: { erreur: 47, creux: [86, 78, 8, -2] }, autres: { erreur: 48, creux: [85, 65, 2, -5] }, plat: { erreur: 50, creux: [77, 52, 0, -6] }, plat_beta: 0.09, meme_que_tikhonov: true });
    expect(python.regle).toEqual({ beta: 0.14, erreur: 51, creux: [74, 38, -2, -7] });
    expect(Object.values(python.doses).map((v) => [v.ecart, v.erreur, v.creux[1]])).toEqual([[0.91, 104, 79], [0.94, 51, 69], [1.01, 52, 36], [1.33, 61, 6]]);
    expect(python.bords).toEqual({ photo: { bande: 21, coeur: 18 }, fft: { bande: 40, coeur: 15 }, miroir: { bande: 19, coeur: 15 } });
    expect(python.crime).toEqual({ meme: [51.5, 36], fin: [52.5, 33] });
    expect(python.faux['1.6']).toMatchObject({ erreur: 54, min: 23, max: 297, ecart: 0.94 });
    expect(python.faux['2']).toMatchObject({ erreur: 51, min: -1, max: 335, ecart: 1 });
    expect(python.faux['2.4']).toMatchObject({ erreur: 54, min: -62, max: 379, ecart: 1.1 });
  });
  it('chapitre 4', () => {
    expect(python.lucy).toMatchObject({ arret: 30, erreur: 51, creux: [75, 38, -1, -10], meilleur: 49, meilleur_tour_dizaine: 80, somme: true, min: true });
    expect(python.lucy.erreurs.at(-1)).toBe(67.5);
    expect(python.aveugle).toMatchObject({ cout_mire: [0, 89, 112, 152, 225, 344], rien_nest_flou: 10, sur: 10 });
    expect(python.aveugle.toutes).toEqual({ mire: 1.75, plaques: [1.75, 1.5, 1.75], etoiles: [1.75, 1.75, 1.75], nuages: [4, 4, 4] });
    expect(python.point).toEqual({ moyenne: 2, ecart_type: 0.02, tout_inconnu: [2, 0.03] });
    const { photo, tikhonov, lucy, arret, meilleur, plafond_150 } = python.cent;
    expect([photo.creux.slice(0, 2), tikhonov.creux.slice(0, 2), lucy.creux.slice(0, 2)]).toEqual([[[24.4, 0.6], [8.5, 0.7]], [[73.1, 2.6], [36.9, 4.5]], [[74.3, 2.6], [36.6, 4.4]]]);
    expect([photo.erreur[0], tikhonov.erreur[0], lucy.erreur[0], arret[0], arret[2], meilleur[0], meilleur[2]]).toEqual([62.6, 51.4, 50.8, 20, 47, 77, 104]);
    expect([plafond_150.part, plafond_150.restauree.creux[0]![0], python.cent['dose_0.15'].creux[0]![0]]).toEqual([17, 14.9, 72.9]);
  });
  it('chapitre 5', () => {
    const { plaques, etoiles, nuages } = python.duel;
    expect(plaques.erreur).toEqual({ rien: [31, 3], tikhonov: [26, 2], lucy: [26, 2], tv: [21, 3] });
    expect(etoiles.erreur).toEqual({ rien: [261, 15], tikhonov: [251, 15], lucy: [209, 19], tv: [253, 15] });
    expect(nuages.erreur).toEqual({ rien: [13, 0], tikhonov: [10, 0], lucy: [10, 0], tv: [10, 1] });
    expect(plaques.creux).toEqual({ rien: [13, 2], tikhonov: [36, 8], lucy: [41, 9], tv: [43, 15] });
    expect(etoiles.creux).toEqual({ rien: [1, 0], tikhonov: [11, 2], lucy: [27, 5], tv: [13, 1] });
    expect(nuages.creux).toEqual({ rien: [12.1, 2.9], tikhonov: [1.1, 2.5], lucy: [3, 2.6], tv: [4.7, 4.5] });
    expect([plaques.gagne.tv, etoiles.gagne.lucy, nuages.gagne.rien]).toEqual([12, 12, 0]);
    expect(nuages.moins_que_la_photo).toEqual({ tikhonov: 12, lucy: 12, tv: 11 });
    expect([plaques, etoiles, nuages].map((f) => f.ecart_tv)).toEqual([[1, 1], [1, 1], [1, 1]]); // la variation totale a convergé
    expect(etoiles.positif).toEqual({ tikhonov: 250, tv: 253, photons_gagnent: 12 });
    expect([python.appris['2'].nombres, python.appris['3.5'].nombres]).toEqual([[12, 26.2, 24.5], [3.3, 24.6, 24.5]]);
    expect(python.verdicts.map((v) => [v.vrai, v.suppose, v.vrai_creux, v.confirme, v.contredit, v.indecis])).toEqual([
      [2, 2, 100, 500, 0, 0], [2, 2, 0, 0, 500, 0], [2.5, 2.5, 100, 408, 1, 91], [2.5, 2.5, 0, 10, 430, 60],
      [3.5, 3.5, 100, 0, 0, 500], [3.5, 3.5, 0, 0, 0, 500], [2.5, 2, 0, 481, 19, 0], [2, 2.5, 100, 130, 331, 39],
      [2, 2.4, 100, 373, 109, 18], [2, 2, 82, 498, 2, 0], [2, 2, 60, 373, 127, 0], [2, 2, 33, 32, 468, 0],
    ]);
    expect(python.fixes).toEqual({ bruit_egal_une_sur: 740, 2: { faux_accepte: 1.7, vrai_rejete: 1.5 }, 2.5: { faux_accepte: 1.2, vrai_rejete: 1.1 } });
    expect(python.simulateur.une_dose_separe).toEqual({ '4;1': 16, '2;10': 100 });
    for (const v of python.verdicts) expect(v.creux_montre_min).toBe(100);
  });
});

describe('ce que montre le simulateur', () => {
  it('le bilan est vrai à tous les réglages, dans les deux langues', () => {
    for (const s of FLOUS) for (const b of BRUITS) for (const dose of DOSES) {
      const [fr, en, e] = [calcul(s, b, dose), calcul(s, b, dose, 'en'), essai(s, b, dose)];
      expect(`${fr.bilan}${en.bilan}${fr.instant(0)}${en.instant(0)}`).not.toMatch(/NaN|Infinity|undefined|\bnull\b|−0\b/);
      expect(fr.bilan).toContain(`${nombre(e.creux, 'fr', 0)} % du vrai`);
      expect(en.bilan).toContain(`${nombre(e.creux, 'en', 0)}% of the true`);
      expect(fr.bilan.includes('les deux traits se distinguent')).toBe(e.creux > 10 && e.creux > 2 * e.hasard);
      expect(en.bilan.includes('can be told apart')).toBe(e.separes);
      const hors = Math.min(...e.x) < -100 || Math.max(...e.x) > 500;
      expect(fr.instant(0).includes('sort du cadre')).toBe(hors);
      const v = fr.dessin(0);
      if (estTableau(v)) throw new Error('graphique attendu');
      expect(v.series[0]!.points.every((p) => p.y > -100 && p.y < 500)).toBe(true);
    }
  });
  it('l’écart type du creux est celui de tirages indépendants', () => {
    // Le creux est linéaire : bruit de 10 moins bruit de 1, avec le même tirage, donne 9 fois l’effet de ce tirage.
    for (const dose of DOSES) {
      const effet = (essai(2, 10, dose).creux - essai(2, 1, dose).creux) / 9;
      expect(Math.abs(effet)).toBeLessThan(3 * essai(2, 1, dose).hasard);
      expect(essai(2, 10, dose).hasard).toBeCloseTo(10 * essai(2, 1, dose).hasard, 9);
    }
  });
  it('la question, l’essai et l’explication', () => {
    expect(valeursInitiales(d)).toEqual({ s: 2, b: 1, d: 0.03 });
    expect(essai(2, 1, 0.03).separes).toBe(true);
    expect(DOSES.some((q) => essai(2, 10, q).separes)).toBe(true);
    expect(DOSES.some((q) => essai(4, 1, q).separes)).toBe(false);
    expect(calcul(2, 10, 0.1).bilan).toContain('48 % du vrai ; le hasard du bruit le fait varier, avec un écart type de 9 points');
    expect(calcul(4, 1, 0.003).bilan).toContain('3 % du vrai ; le hasard du bruit le fait varier, avec un écart type de 24 points');
    const reste = (s: number) => Math.exp(-2 * (Math.PI * s / 6) ** 2);
    expect([(100 * reste(2)).toFixed(0), (100 * reste(4)).toFixed(2), Math.round(reste(2) / reste(4) / 100)]).toEqual(['11', '0.02', 7]);
  });
});
