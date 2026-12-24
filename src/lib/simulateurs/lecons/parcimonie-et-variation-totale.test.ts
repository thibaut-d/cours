import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import { nombre } from '../types';
import python from '../references/parcimonie-et-variation-totale.json';
import definitions, { DOSES, essai, lissage, MESURES, PENTE, RELIEF, variationTotale } from './parcimonie-et-variation-totale';

const d = definitions['dose-et-preference']!;
const calcul = (s: number, p: number, dose: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ s, p, d: dose }, langue);
const proche = (a: number[], b: number[], e: number) => a.forEach((v, i) => expect(Math.abs(v - b[i]!)).toBeLessThan(e));

describe('calculs comparés à Python', () => {
  it('mesures et vrais signaux', () => {
    expect(MESURES).toEqual([python.simulateur.relief.y, python.simulateur.pente.y]);
    proche(RELIEF, python.simulateur.relief.vrai, 1e-9);
    proche(PENTE, python.simulateur.pente.vrai, 1e-3);
  });
  it('mêmes réponses qu’avec un autre algorithme, à toutes les doses', () => {
    [python.simulateur.relief, python.simulateur.pente].forEach((s, ligne) => {
      expect(s.cas).toHaveLength(2 * DOSES.length);
      for (const c of s.cas) {
        const e = essai(ligne, c.genre === 'tv' ? 1 : 0, c.dose);
        proche(e.x, c.x, 2e-6);
        expect(Math.abs(e.erreur - c.erreur)).toBeLessThan(0.0051);
      }
    });
  });
  it('les deux réponses vérifient leurs conditions d’optimalité', () => {
    for (const y of MESURES) for (const g of DOSES.slice(1)) {
      const x = variationTotale(y, g);
      let s = 0;
      x.forEach((v, i) => {
        s += y[i]! - v;
        const saut = (x[i + 1] ?? v) - v;
        expect(Math.abs(s)).toBeLessThan(i === x.length - 1 ? 1e-8 : g + 1e-8);
        if (Math.abs(saut) > 1e-6) expect(s).toBeCloseTo(-g * Math.sign(saut), 8);
      });
      const z = lissage(y, g);
      z.forEach((v, i) => expect(v - y[i]! + g * g * ((i ? v - z[i - 1]! : 0) + (i < 79 ? v - z[i + 1]! : 0))).toBeCloseTo(0, 8));
    }
  });
});

describe('nombres des cartes', () => {
  it('chapitres 1 et 2', () => {
    expect(python.bases).toEqual({ ligne: [30, 8, 13], onde: [30, 6, 4], eclats: [3, 12, 24] });
    expect(python.image_haar).toEqual({ non_nuls: 140, pour99: 80, cosinus99: 133, pixels99: 980 });
    expect(python.garder).toEqual({ 20: { erreur: 1.28, par_coefficients: 1.28 }, 60: { erreur: 0.6, par_coefficients: 0.6 }, 100: { erreur: 0.26, par_coefficients: 0.26 } });
    expect(python.sauts).toEqual({ image: 116, sur: 1984, ligne: 4 });
    expect(python.choix).toEqual([28, '5.5e+41']);
    for (const [y, g, grille, formule, carre] of python.petit_probleme) {
      expect(grille).toBe(formule);
      expect(carre).toBeCloseTo(y! / (1 + g!), 2);
    }
    expect(python.laplace).toEqual({ sommet: 0, moyenne: 0.33 });
    expect(python.losange).toEqual({ norme2: [0.8, 1.6], norme1: [0, 2] });
  });
  it('chapitre 3', () => {
    expect(python.deux_inconnues).toEqual({ debut: [[0, 0], [0.6, 1.4], [0.52, 1.44], [0.44, 1.48]], fin: [0, 1.75], zero_au_tour: 9, haut_bas: [1.875, 1.875] });
    expect(python.pesees.g2).toMatchObject({ x: { 5: 2.59, 17: -1.62 }, haut: 9.25, ecart_ok: true });
    expect(python.pesees.plus_petite).toEqual({ x5: 0.97, x17: -0.7, plus_grand_autre: 0.7, sur_0_1: 18 });
    expect(python.pesees.petit_pas).toEqual({ deplacement: 0.0003, haut: 40.9, ecart: 34.3 });
    expect(python.pesees.grand_pas_explose).toBe(true);
    expect(python.pesees.pas_1_9).toEqual({ remonte: false, tour_100: 9.32 });
    // Le biais sur la pièce 5, à trois doses, et la marge des masses réajustées.
    expect([python.pesees['g0.87'], python.pesees.g2, python.pesees.g4].map((g) => 3 - g.x[5])).toEqual([0.23, 0.41, 0.75].map((v) => expect.closeTo(v, 6)));
    expect(python.pesees['g0.87'].x).toMatchObject({ 5: 2.77, 17: -1.81 });
    for (const g of [python.pesees.g2.marge[1], python.pesees.g2.marge[2]]) expect(g!.toFixed(2)).toBe('0.04');
    expect(python.pesees.essais).toEqual({ exactement: 91, manque: 0, ajoute: 9, erreur_lasso: 0.19, erreur_reajuste: 0.02 });
    expect([python.pesees.regle, python.pesees.L]).toEqual([0.87, 63.4]);
  });
  it('chapitre 4', () => {
    expect([python.vt_exemples, python.carres_exemples]).toEqual([[5, 10, 10], [100, 20]]);
    expect(python.creneau).toEqual({ 1: [2.025, 7.8], 5: [2.125, 7], au_bout: 7.5 });
    expect(python.escaliers).toEqual({ plats: 0.69, plats_min: 0.61, lisse: 0.01 });
    expect(python.ligne).toMatchObject({ dose: 0.9, beta: 0.54, erreurs: [0.47, 0.49, 0.24] });
    const { paliers, onde, eclats } = python.duel;
    expect([paliers.tv_bat_lisse, onde.tv_bat_lisse, eclats.tv_bat_lisse]).toEqual([99, 0, 100]);
    expect(paliers.erreur).toEqual({ rien: 0.5, moyenne: 0.45, lisse: 0.41, tv: 0.23, haar: 0.32, seuil: 0.69 });
    expect(onde.erreur).toEqual({ rien: 0.49, moyenne: 0.21, lisse: 0.24, tv: 0.39, haar: 0.4, seuil: 0.69 });
    expect(eclats.erreur).toEqual({ rien: 0.5, moyenne: 0.5, lisse: 0.61, tv: 0.4, haar: 0.42, seuil: 0.27 });
    for (const f of [paliers, onde, eclats]) for (const v of Object.values(f.ecart_type)) expect(v > 0.025 && v < 0.085).toBe(true);
    expect(paliers.verite).toMatchObject({ tv: 0.18, haar: 0.29, lisse: 0.35 });
    expect(onde.verite).toMatchObject({ moyenne: 0.18, lisse: 0.19, tv: 0.27 });
    expect(eclats.verite).toMatchObject({ seuil: 0.25, tv: 0.34 });
    // Le meilleur réglage choisi avec la vérité garde le même vainqueur entre variation totale et lissage.
    expect(Math.min(...Object.values(paliers.verite))).toBe(paliers.verite.tv);
    expect(onde.verite.lisse).toBeLessThan(onde.verite.tv);
    expect(Math.min(...Object.values(eclats.verite))).toBe(eclats.verite.seuil);
  });
  it('chapitre 5', () => {
    expect(python.reussites).toEqual({ 5: 40, 7: 40, 9: 37, 11: 32, 13: 16, 15: 9, 17: 1, 19: 0 });
    expect(python.piege).toEqual([2, 2, 0]);
    const { masques_tv: m, blocs_etales: b, blocs_tv: t } = python.images;
    expect([m.scene[0], m.plaques[0], m.disques[0], m.taches[0], m.grains[0]]).toEqual([0.08, 0.07, 0.1, 0.17, 2.93]);
    expect([b.scene[0], b.plaques[0], b.disques[0], b.taches[0], b.grains[0]]).toEqual([0.78, 0.57, 0.62, 0.04, 2.6]);
    expect([t.scene[0], t.disques[0], t.taches[0], t.grains[0]]).toEqual([0.57, 0.51, 0.06, 2.51]);
    expect(['tv', 'blocs', 'blocs_tv', 'lisse'].map((k) => python.vues[k as 'tv'].erreur)).toEqual([0.08, 0.78, 0.57, 0.94]);
    expect([python.images.norme2, python.a_part.scene, python.a_part.grains[0]]).toEqual([3.7, [0.13, 0.08], 2.87]);
    expect((10 / Math.sqrt(12)).toFixed(2)).toBe('2.89');
  });
  it('séries longues : le résultat noté dans le script est celui des cartes', () => {
    const script = readFileSync(new URL('../../../../scripts/simulation/parcimonie-et-variation-totale.py', import.meta.url), 'utf8');
    const ligne = (nom: string) => {
      const l = script.split('\n').find((x) => x.startsWith(`# ${nom} `) && x.includes('['))!;
      return l.match(/\d+\.\d{3}/g)!.map((v) => Number(v).toFixed(2));
    };
    expect(ligne('256, scène  ')).toEqual(['0.08', '0.05', '0.10']);
    expect(ligne('128, scène')).toEqual(['0.28', '0.11', '0.52']);
    expect(Number(ligne('64, scène')[0])).toBeGreaterThan(1);
    expect(['256, scène tournée de 45°', '256, disques', 'bruit supposé 0,13', 'bruit supposé 0,2', 'masques 0 ou 1, puis soustraction', '256 cosinus lents, scène'].map((n) => ligne(n)[0])).toEqual(['0.13', '0.10', '0.11', '0.19', '0.18', '0.03']);
    expect(Math.abs(Number(ligne('bruit supposé 0,07')[0]) - 0.08)).toBeLessThan(0.011);
    for (const x of ['2 pièce(s) fausse(s) : liste exacte 291', '3 pièce(s) fausse(s) : liste exacte 189', '4 pièce(s) fausse(s) : liste exacte 105']) expect(script).toContain(x);
  });
});

describe('ce que montre le simulateur', () => {
  it('le bilan est vrai à tous les réglages, dans les deux langues', () => {
    for (const s of [0, 1]) for (const p of [0, 1]) for (const dose of DOSES) {
      const [fr, en, e] = [calcul(s, p, dose), calcul(s, p, dose, 'en'), essai(s, p, dose)];
      const tout = `${fr.bilan}${en.bilan}${fr.instant(0)}${en.instant(0)}`;
      expect(tout).not.toMatch(/NaN|Infinity|undefined|\bnull\b|−0[,.]0/);
      expect(fr.bilan).toContain(`${nombre(e.erreur, 'fr', 2)} niveau`);
      expect(en.bilan).toContain(`${nombre(e.erreur, 'en', 2)} levels`);
      expect(fr.bilan.includes('Le pic a disparu')).toBe(!s && !!p && dose === 8);
      expect(en.bilan.includes('The peak has vanished')).toBe(!s && !!p && dose === 8);
      if (s && dose) expect(fr.bilan.includes('aucun pas n’est plat')).toBe(!p);
      const v = fr.dessin(0);
      if (estTableau(v)) throw new Error('graphique attendu');
      for (const serie of v.series) expect(serie.points.every((q) => q.y >= 0 && q.y <= 10)).toBe(true);
    }
  });
  it('la question, l’essai et l’explication', () => {
    expect(valeursInitiales(d)).toEqual({ s: 0, p: 1, d: 1 });
    expect(d.prediction.essai).toEqual({ s: 0, p: 1, d: 8 });
    expect(calcul(0, 1, 1).bilan).toContain('de 5,2 (vrai : 6)');
    expect(calcul(0, 1, 8).bilan).toContain('de 0,0 (vrai : 6), le plateau de 0,8 (vrai : 2)');
    expect(calcul(0, 1, 8).bilan).toContain('vaut 0,6 (vrai : 2)');
    expect(calcul(0, 0, 8).bilan).toContain('vaut 0,1 (vrai : 2)');
    for (const x of ['0,0', '5,2', '0,8', '0,6', '0,1']) {
      expect(d.prediction.explication.fr).toContain(x);
      expect(d.prediction.explication.en).toContain(x.replace(',', '.'));
    }
  });
});
