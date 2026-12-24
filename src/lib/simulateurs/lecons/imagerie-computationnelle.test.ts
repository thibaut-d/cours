import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import { nombre } from '../types';
import python from '../references/imagerie-computationnelle.json';
import definitions, { BRUITS, cases, CLES, CODE, DOSES, essai, tirage } from './imagerie-computationnelle';

const d = definitions['plaque-et-bruit']!;
const pc = (v: { erreur: number[] }) => v.erreur[0];

describe('calculs comparés à Python', () => {
  it('même plaque, même tirage, mêmes doses et mêmes erreurs à tous les réglages', () => {
    expect(CODE).toEqual(python.code);
    python.simulateur.tirage.forEach((v, i) => expect(tirage()[i]).toBeCloseTo(v, 3));
    expect(python.simulateur.cas).toHaveLength(12);
    for (const c of python.simulateur.cas) {
      const [o, b] = [CLES.indexOf(c.o as (typeof CLES)[number]), BRUITS.indexOf(c.b)];
      const e = essai(o, b);
      expect(DOSES[o]![b]).toBeCloseTo(c.dose, 5);
      expect(Math.abs(e.erreur - c.erreur)).toBeLessThan(0.002);
      expect(Math.abs(e.erreurPhoto - c.photo)).toBeLessThan(0.002);
    }
  });
});

describe('nombres des cartes', () => {
  it('chapitres 1 et 2', () => {
    expect(python.deux_vues).toEqual({ disparites: [160, 80], un_pixel: [496.9, 1012.7], demi_degre: [7, 523] });
    expect(python.faisceaux).toMatchObject({ inconnues: 126, equations: 360, nulles: 7, jac_non_nuls: 6.3, jtj_non_nuls: 6918, jtj_cases: 15876, vraie: 150.7, trouvee: 150.3, marge: 1, avant: 138.6, reproj_avant: 21, reproj_apres: 0.4 });
    expect(python.faisceaux.serie).toMatchObject({ ecart_type: 0.5, dans_marge: 92, sur: 100, rates: 0 });
    expect(python.faisceaux.faute).toMatchObject({ erreur: 4.5, huber: 0.6, dans_marge: 26, sur: 40, plus_grand_residu: 40 });
  });
  it('chapitre 3', () => {
    expect(python.ouvertures).toMatchObject({ plein: { cases: 97, faibles: 1616 }, petit: { cases: 49, faibles: 1867 }, code: { cases: 49, faibles: 284, mini: 0.39 } });
    const { place, ...bruits } = python.bruit;
    expect(python.etiquettes_distinctes).toBe(140);
    expect(place.premiere_03 > 50 && place.derniere_3 > 50).toBe(true);
    expect(Object.values(bruits).map((v) => [v.plein[0], v.petit[0], v.code[0], v.rien[0], v.code_bat_plein])).toEqual([
      [0.057, 0.061, 0.049, 0.108, 95], [0.077, 0.079, 0.076, 0.109, 60], [0.091, 0.09, 0.095, 0.113, 4], [0.102, 0.103, 0.11, 0.149, 0],
    ]);
    expect(Object.values(python.hors.distance).map((v) => [v.plein_03[0], v.code_03[0], v.brute_03[0], v.rond[0], v.ensemble[0]]).sort((a, b) => a[2]! - b[2]!)).toEqual([
      [0.21, 0.135, 0.101, 0.124, 0.1], [0.108, 0.08, 0.105, 0.083, 0.069], [0.057, 0.049, 0.108, 0.07, 0.057], [0.104, 0.076, 0.112, 0.084, 0.07], [0.151, 0.111, 0.115, 0.106, 0.091],
    ]);
    expect([python.hors.mm, python.hors.dose_6, python.diffraction]).toEqual([[517, 484], [0.095, 0.081], [41, 32]]);
  });
  it('chapitre 4', () => {
    const c = python.phase.cas;
    expect([c['contour-simple'], c['contour-hybride'], c['carre-simple'], c['carre-hybride'], c['large-hybride']].map((v) => v.reussis)).toEqual([50, 50, 0, 50, 11]);
    expect(c['sans_signe-hybride']).toMatchObject({ petit_ecart: 40, trompeurs: 7 });
    expect(python.phase.sans_signe_2000).toEqual({ reussis: 50, petit_ecart: 50, trompeurs: 0 });
    expect(python.phase.causes).toEqual({ image: 16, forces: 0.9, phases: 16 });
    expect(python.phase).toMatchObject({ pixels: 79, trompeur: [0.9, 16], echange: { phase: 0.74, module: -0.2 }, memes_mesures: true });
  });
  it('chapitre 5', () => {
    const { constant: k, photons: p } = python.conception;
    expect(python.gradient_ok).toBe(true);
    expect([k.separe, k.rond, k.code, k.ensemble].map((v) => [v.cases, v.brute, pc(v)])).toEqual([[29, 0.091, 0.075], [81, 0.106, 0.07], [49, 0.114, 0.076], [57, 0.117, 0.057]]);
    expect([k.bat_rond, k.bat_separe, k.gain, p.gain]).toEqual([100, 100, 17, 12]);
    expect([pc(p.plein), pc(p.code), pc(p.rond), p.rond.cases, p.rond.brute, pc(p.ensemble)]).toEqual([0.07, 0.058, 0.044, 5, 0.05, 0.039]);
    expect(Object.values(python.hors.bruit).map((v) => [v.ensemble[0], v.rond[0], v.bat])).toEqual([[0.034, 0.051, 100], [0.057, 0.07, 100], [0.084, 0.087, 70], [0.106, 0.101, 0]]);
    expect([python.sens['un_sens-droites'].ecart, python.sens['un_sens-tournees'].ecart]).toEqual([1.3, 0.3]);
    expect(python.avec_diffraction).toMatchObject({ rond: [0.071, 0.072], ensemble: [0.06, 0.061], bat_rond: 99 });
  });
});

describe('ce que montre le simulateur', () => {
  it('textes justes à tous les réglages, dans les deux langues', () => {
    for (const o of [0, 1, 2]) for (const b of [0, 1, 2, 3]) {
      const [fr, en, e] = [d.calculer({ o, b }, 'fr'), d.calculer({ o, b }, 'en'), essai(o, b)];
      expect(`${fr.bilan}${en.bilan}${fr.instant(0)}${en.instant(0)}`).not.toMatch(/NaN|Infinity|undefined|null|−0\b/);
      expect(fr.bilan).toContain(`image restaurée ${nombre(e.erreur, 'fr', 1)} %`);
      expect(en.bilan).toContain(`restored image ${nombre(e.erreur, 'en', 1)}%`);
      expect(fr.instant(0)).toContain(`${cases(o)} cases ouvertes sur 97 : l’ouverture laisse passer ${[100, 51, 51][o]} %`);
      const v = fr.dessin(0);
      if (estTableau(v)) throw new Error('graphique attendu');
      for (const s of v.series) expect(s.points.every((q) => q.y > -40 && q.y < 160)).toBe(true);
    }
  });
  it('la question, l’essai et l’explication', () => {
    expect(valeursInitiales(d)).toEqual({ o: 0, b: 0 });
    const erreurs = (b: number) => [0, 1, 2].map((o) => nombre(essai(o, b).erreur, 'fr', 1));
    expect([erreurs(0), erreurs(2)]).toEqual([['8,7', '9,9', '7,2'], ['15,0', '15,4', '15,6']]);
    for (const v of [...erreurs(0), ...erreurs(2)]) expect(d.prediction!.explication.fr).toContain(`${v} %`);
    for (const v of [...erreurs(0), ...erreurs(2)]) expect(d.prediction!.explication.en).toContain(`${v.replace(',', '.')}%`);
  });
});
