import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import { nombre } from '../types';
import python from '../references/problemes-inverses.json';
import definitions, { A, appliquer, BRUITS, DOSES, essai, EXACT, moindresCarres, moins, puissance, LIGNE, RELEVES, rms, tikhonov, VRAI } from './problemes-inverses';

const d = definitions['dose-et-sonde']!;
const calcul = (s: number, b: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ s, b }, langue);
const proche = (a: number[], b: number[], e: number) => a.forEach((v, i) => expect(Math.abs(v - b[i]!)).toBeLessThan(e));

describe('calculs comparés à Python', () => {
  it('relevés, programme, matrice', () => {
    expect(RELEVES).toEqual(python.y);
    proche(EXACT, python.exact, 1e-4);
    proche(VRAI, python.vrai, 1e-4);
    proche(A.slice(0, 14).map((l) => l[0]!), python.trace, 0.0051);
    expect(rms(moins(RELEVES, EXACT))).toBeCloseTo(python.bruit, 3);
  });
  it('la ligne brisée dessinée est le programme', () => {
    for (let k = 1; k < LIGNE.length; k++) {
      const [p, q] = [LIGNE[k - 1]!, LIGNE[k]!];
      if (q.x > p.x) expect(puissance((p.x + q.x) / 2)).toBeCloseTo((p.y + q.y) / 2, 9);
    }
  });
  it.each(python.simulateur)('bruit $s, dose $b', ({ s, b, erreur, sans, bruit, ecart }) => {
    const e = essai(s, b);
    proche([e.erreur, e.sans, e.bruit, e.ecart], [erreur, sans, bruit, ecart], 6e-4);
  });
  it('préférer petit, préférer lisse', () => {
    for (const [lisse, v] of [[false, python.petit], [true, python.lisse]] as const) {
      const x = tikhonov(v.beta, RELEVES, lisse);
      proche(x, v.x, 0.003);
      expect(rms(moins(RELEVES, appliquer(x)))).toBeCloseTo(0.1, 2);
    }
    proche(moindresCarres([[1, 0], [1, 1], [1, 2]], [20, 17, 17]), [19.5, -1.5], 1e-9);
  });
});

describe('nombres des cartes', () => {
  it('chapitres 2 et 3', () => {
    expect(python.couple).toEqual([0.8, 0.07, 1.07, 0.46]);
    expect([python.motif_invisible, python.alterne_ecart < 0.01]).toEqual([true, true]);
    expect(python.rides).toEqual({ 6: 0.00609, 1: 0.16, 0.1: 15.8 });
    expect(python.kappa).toEqual({ 12: 25.6, 24: 160, 48: 1190, 96: 9340, 240: 145000 });
    expect(python.brut).toMatchObject({ min: -5, max: 6, erreur: 2.5 });
    expect([4, 12, 30].map((k) => python.tronquee[String(k) as '4'].erreur)).toEqual([0.24, 0.14, 0.22]);
  });
  it('chapitres 4 et 5', () => {
    expect(python.petit).toMatchObject({ beta: 0.67, dedans: 40, matin: 2.08, marge_matin: 0.08, soir: 4.76 });
    expect(python.lisse).toMatchObject({ beta: 1.71, dedans: 30, matin: 2.15, marge_matin: 0.06, soir: 5.22 });
    expect(python.cru).toEqual({ '0.05': { beta: 0.06, erreur: 0.47 }, '0.2': { beta: 1.38, erreur: 0.15 } });
    expect(python.coin).toEqual({ petit: { beta: 0.19, erreur: 0.16 }, lisse: { beta: 0.89, erreur: 0.06 } });
    expect(python.couverture).toEqual({ moyenne: 0.8, creneau18: 0.05, dernier: 0 });
    expect(python.crime).toMatchObject({ parfait: true, fin: 0.1, fin_max: 0.28, sonde: [0.09, 0.09] });
    expect(python.complements).toMatchObject({
      impulsions: { petit: 0.21, lisse: 0.21 }, deux_heures: { petit: { soir: 5 }, lisse: { soir: 5 } }, marge_soir: { petit: 0.11 },
      couverture: { mediane: 0.94, sous_moitie: 6, lisse: 0.63 }, tronquee_12_27: [0.11, 0.14], pic: 2.8, taille_vrai: 3.2, entre_releves: 0.05,
    });
    // Heures et paliers de la carte 27 : 5 h 30 à 9 h vers 0,6 kW, puis dès 16 h 30 vers 0,8 kW ; tirages : une demi-heure au plus du vrai.
    for (const v of Object.values(python.complements.horaires)) {
      expect(v.ici.slice(0, 3)).toEqual([5.5, 9, 16.5]);
      expect(v.ici.slice(3).map((p) => p.toFixed(1))).toEqual(['0.6', '0.8']);
      [17 / 3, 55 / 6, 16.5].forEach((vrai, i) => [v.min, v.max].forEach((m) => expect(Math.abs(m[i]! - vrai)).toBeLessThanOrEqual(0.5)));
    }
  });
});

describe('ce que montre le simulateur', () => {
  it('le bilan est vrai à tous les réglages, dans les deux langues', () => {
    for (const s of BRUITS) {
      const erreurs = DOSES.map((b) => essai(s, b).erreur);
      const k = erreurs.indexOf(Math.min(...erreurs));
      DOSES.forEach((b, i) => {
        const [fr, en, e] = [calcul(s, b), calcul(s, b, 'en'), essai(s, b)];
        const n = (v: number, l: 'fr' | 'en' = 'fr') => nombre(v, l, 2);
        expect(fr.bilan).toContain(`Erreur typique : ${n(e.erreur)} kW`);
        expect(en.bilan).toContain(`Typical error: ${n(e.erreur, 'en')} kW`);
        // Le conseil « plus forte » ou « plus faible » se vérifie sur la dose voisine, aux deux décimales affichées.
        const [mot, word] = i === k ? ['la meilleure', 'the best'] : i > k ? ['Trop aplati', 'Too flat'] : s ? ['Trop bruité', 'Too noisy'] : ['Même sans bruit', 'Even without noise'];
        expect(fr.bilan).toContain(mot);
        expect(en.bilan).toContain(word);
        if (i !== k) expect(erreurs[i > k ? i - 1 : i + 1]!).toBeLessThan(erreurs[i]!);
        // « Trop aplati » : la réponse est plus petite, en taille, qu’avec la meilleure dose.
        if (i > k) expect(rms(e.x)).toBeLessThan(rms(essai(s, DOSES[k]!).x));
        if (i !== k) expect(n(erreurs[k]!)).not.toBe(n(erreurs[i]!));
        const v = fr.dessin(0);
        if (estTableau(v)) throw new Error('graphique attendu');
        const dehors = v.series[0]!.points.some((p) => p.y < -1 || p.y > 1.5);
        expect(fr.bilan.includes('sort du cadre')).toBe(dehors);
        expect(en.bilan.includes('leaves the frame')).toBe(dehors);
        expect(`${fr.bilan}${en.bilan}${fr.instant(0)}${en.instant(0)}`).not.toMatch(/NaN|Infinity|undefined|null/);
      });
    }
  });
  it('la question, l’essai et l’explication', () => {
    expect(calcul(0.1, 0.8).bilan).toContain('0,12 kW');
    expect(calcul(0.1, 0.8).bilan).toContain('déplace la réponse de 0,03 kW');
    expect(calcul(0.01, 0.8).bilan).toContain('Erreur typique : 0,11 kW');
    expect(calcul(0.01, 0.1).bilan).toContain('Erreur typique : 0,05 kW');
    for (const x of ['0,11', '0,12', '0,03', '0,05']) {
      expect(d.prediction.explication.fr).toContain(x);
      expect(d.prediction.explication.en).toContain(x.replace(',', '.'));
    }
    expect(valeursInitiales(d)).toEqual({ s: 0.1, b: 0 });
  });
});
