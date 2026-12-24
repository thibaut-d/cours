import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/coupler-plusieurs-physiques.json';
import definitions, { degres, facteur, pente, unTour } from './coupler-plusieurs-physiques';

const d = definitions['piece-et-eau-collees']!;
const L = python.lecon;
const chiffres = (t: string) => t.replace(/[\u00a0\u202f]/g, ' ');

describe('pièce et eau collées, comparées à Python', () => {
  it.each(python.simulateur)('$eau J/K, pas $pas s, ordre $ordre', ({ eau, pas, ordre, debut, exact }) => {
    unTour(eau, pas, ordre).slice(0, 7).forEach((t, i) => expect(t).toBeCloseTo(debut[i]!, 2));
    expect(20 + pente(eau) * 60).toBeCloseTo(exact, 2);
  });
  it('l’erreur sur le flux est multipliée par le rapport des capacités', () => {
    for (const { eau, pas, ordre } of python.simulateur) {
      const T = unTour(eau, pas, ordre);
      const bosse = (n: number) => T[n + 1]! - T[n]! - pente(eau) * pas;
      expect(bosse(3) / bosse(2)).toBeCloseTo(-facteur(eau, ordre), 6);
    }
  });
});

describe('nombres cités dans la leçon', () => {
  it('équilibre, avec et sans retour', () => {
    expect(L.regime['300']).toMatchObject({ T: 69.44, dilatation: 0.1187, H: 0.3187, G: 6.07, gain: 1.117, sans_retour: 220, surface_seule: 219, avec_surface: 69.42, fin: [161.5, 30.2] });
    expect(L.regime['100']).toMatchObject({ T: 47.98, dilatation: 0.0671, H: 0.2671, gain: 0.754, fin: [48, 48] });
    expect([L.seuil, L.fermer.Pmax, L.fermer.T10, L.fermer.H10]).toEqual([211, 13.18, 29.6, 0.177]);
    expect(L.sensible.extremes).toEqual([64.9, 74.9]);
    expect(L.fermer).toMatchObject({ T10_haut: 55.7, gains: [0.39, 2.25], bloc: { 20: 29.6, 60: 55.7 } });
    expect(L.visc).toMatchObject({ rapport: 2.46, valeurs: [1, 0.41], T: 55.1, H: 0.284, gain: 1.45, fente_fixe: 85.8, seuil: 98, demi: [6, 55] });
    expect([L.conduction, L.omega_max, L.imparfait]).toEqual([0.16, 0.94, { '10': -1.86, '1': -1, '0.5': -0.5 }]);
  });
  it('allers-retours, arrêt, bloc et coût', () => {
    expect([L.relaxe['0.5'][0], L.relaxe['0.05']]).toEqual([5, [53, 0.0794, 1.02]]);
    expect(L.newton.slice(-3)).toEqual([69.56, 69.44, 69.44]);
    expect(L.temps['300 1 15']).toEqual({ un: [0.29, 20], tours: [1.56, 94], bloc: [1.56, 53] });
    expect(L.temps['300 1 2.5']).toMatchObject({ tours: [0.27, 327], bloc: [0.27, 240] });
    expect(L.temps['10 -1 60']).toMatchObject({ un: [0.27, 10], tours: [0.21, 30] });
    expect(L.bilans).toEqual({ '10 1 1.0': [45.31, 984], '10 60 1.0': [44, 0], '10 60 0.9': [44.83, 621], '5 1 1.0': [44.67, 500], '5 60 1.0': [44, 0], '5 60 0.9': [44.83, 621] });
  });
  it('découpage : ordre 1, puis ordre 2', () => {
    const { simple, symetrique } = L.decoupage;
    expect(simple[2]! / simple[3]!).toBeCloseTo(2, 1);
    expect(symetrique[2]! / symetrique[3]!).toBeCloseTo(4, 1);
    expect([L.pires.simple[2], L.pires.implicite[2], L.pires.symetrique[2], L.pires.trapezes[2]]).toEqual([2.433, 1.05, 0.341, 0.235]);
    expect(L.fort).toEqual([6.08, 3.2, 1.62, 0.8]);
    expect([L.faux_equilibre, L.un_pas.ensemble]).toEqual([[34.1, 41.5, 45.6], [13.06, 4.17]]);
    expect([L.sous.somme, L.sous.dernier]).toEqual([[37.4, 35.5, 71, 71], [39.8, 38.6, 62.4, 77.2]]);
  });
  it('grilles et moyennes', () => {
    expect([L.grilles.partage, L.grilles.watts]).toEqual([[70, 30.4, 13.6, 6], [300, 307.2, 300]]);
    expect(L.homogene).toMatchObject({ serie: 4.56, parallele: 48, sommet: 10.96, naif: 1.04, ecarts: { 5: 3.46, 10: 1.82, 20: 0.93, 40: 0.47, 80: 0.24 } });
    expect(L.trou.at(-1)).toBeCloseTo(0.58, 2);
  });
});

describe('ce que dit le simulateur', () => {
  it('l’essai : les nombres de l’explication', () => {
    const v = d.prediction.essai;
    expect(chiffres(d.calculer({ ...v, pas: 10 }, 'fr').bilan)).toContain('calcul −52,0 °C');
    const r = d.calculer(v, 'fr');
    expect(chiffres(r.instant(12))).not.toContain('écart plus de');
    expect(chiffres(r.instant(13))).toContain('écart plus de 1 000 °C');
    expect(d.prediction.essai['pas']).not.toBe(d.reglages['pas']!.defaut);
  });
  it('vrai à tous les réglages, dans les deux langues', () => {
    for (const { eau, pas, ordre } of python.simulateur)
      for (const langue of ['fr', 'en'] as const) {
        const r = d.calculer({ eau, pas, ordre }, langue);
        expect(r.images).toBe(60 / pas + 1);
        expect(estTableau(r.dessin(r.images - 1))).toBe(false);
        const T = unTour(eau, pas, ordre);
        const e = T.map((t, n) => Math.abs(t - 20 - pente(eau) * n * pas));
        const [explose, garde] = langue === 'fr' ? ['explose', 'même taille'] : ['blows up', 'same size'];
        expect(r.bilan.includes(explose)).toBe(e.at(-1)! > 2 * e[1]!);
        if (r.bilan.includes(garde)) for (let n = 1; n < e.length; n++) expect(e[n]).toBeCloseTo(n % 2 ? e[1]! : 0, 6);
        expect(r.bilan + r.instant(r.images - 1)).not.toMatch(/NaN|Infinity|e\+/);
      }
    expect(degres(-5000, 'fr')).toBe('moins de −1 000 °C');
  });
});
