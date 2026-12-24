import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/calculer-des-valeurs-propres.json';
import definitions, { DEPARTS, iterer, matrice, MAX, TOL, V, type Vecteur } from './calculer-des-valeurs-propres';

const def = definitions['vitesse-des-puissances']!;
const bilan = (l2: number, depart: number, langue: 'fr' | 'en' = 'fr') => def.calculer({ l2, depart }, langue).bilan;
const produit = (A: Vecteur[], x: Vecteur) => A.map((l) => l.reduce((s, a, i) => s + a * x[i]!, 0));

describe('puissance itérée, comparée à la formule des doses', () => {
  it('la matrice a les valeurs et les directions propres annoncées', () => {
    for (const l2 of [5, 9, 9.9, 10, -10]) [10, l2, 1].forEach((l, k) => produit(matrice(l2), V[k]!).forEach((y, i) => expect(y).toBeCloseTo(l * V[k]![i]!, 12)));
  });
  it.each(python.simulateur)('deuxième valeur $l2 : $tours tours', (cas) => {
    const { tours, angle, fin } = iterer(cas.l2, DEPARTS[0]!);
    expect([tours, fin]).toEqual([cas.tours, 'v1']);
    expect(angle(10)).toBeCloseTo(cas.angle_10, 3);
    expect(angle(tours)).toBeLessThan(TOL);
    expect(angle(tours - 1)).toBeGreaterThanOrEqual(TOL);
  });
  it('sans gagnant, ou mauvais départ : la fin dit ce qui se passe', () => {
    const fins = DEPARTS.map((d) => [5, 9, 9.9, 10, -10].map((l2) => iterer(l2, d)));
    expect(fins.map((l) => l.map(({ fin }) => fin))).toEqual([
      ['v1', 'v1', 'v1', 'ailleurs', 'saute'],
      ['v1', 'ailleurs', 'ailleurs', 'ailleurs', 'ailleurs'],
    ]);
    fins.flat().forEach(({ tours, fin }) => expect(tours === MAX).toBe(fin !== 'v1'));
    expect(fins[1]![0]!.tours).toBe(75);
    expect(fins[1]!.slice(1).map(({ valeur }) => Math.round(valeur * 10) / 10)).toEqual([9, 9.9, 10, -10]);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    expect(def.calculer(valeursInitiales(def), 'fr').bilan).toBe('Il faut 21 tours pour que l’angle passe sous 0,0001°.');
    expect(def.calculer(def.prediction.essai, 'fr').bilan).toContain('133 tours');
    expect(def.prediction.explication.en).toContain('133 rounds');
    expect(bilan(9.9, 0, 'en')).toContain('1,389 rounds');
  });
  it('les cas sans fin sont décrits', () => {
    expect(bilan(-10, 0)).toContain('saute sans fin');
    expect(bilan(10, 0)).toContain('63,4° de v₁. Il s’est posé sur une autre direction propre, de valeur 10.');
    expect(bilan(5, 1)).toContain('75 tours');
    expect(bilan(9, 1, 'en')).toContain('90.0° away from v₁');
  });
  it('les tracés tiennent dans le cadre', () => {
    for (const l2 of [5, 9, 9.9, 10, -10]) for (const depart of [0, 1]) {
      const vue = def.calculer({ l2, depart }, 'fr').dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      const { points } = vue.series[0]!;
      expect(points.length).toBeLessThanOrEqual(201);
      for (const p of points.slice(0, -1)) {
        expect(p.y).toBeGreaterThanOrEqual(vue.y.min);
        expect(p.y).toBeLessThan(vue.y.max);
      }
      expect(points.at(-1)!.x).toBeLessThanOrEqual(vue.x.max);
    }
  });
});

describe('nombres du texte, hors simulateur', () => {
  const { polynome, puissances_K, rayleigh, toile, singulier, sensible, krylov, double, salle } = python;
  it('les conclusions tiennent', () => {
    expect([polynome.exact, polynome.complexes, toile.calcul_juste, toile.moins_de_45_resolutions, krylov.resolutions_sous_45]).toEqual([true, 10, true, true, true]);
    expect(Object.values(singulier)).toEqual([true, true, true]);
    expect([sensible.tailles, sensible.symetrique_sous_1e10]).toEqual([0.1, true]);
    expect([krylov['defaut_simple_plus_de_0.1'], krylov.plusieurs_copies, krylov.une_seule_si_complet, krylov.defaut_complet_sous_1e13]).toEqual([true, true, true, true]);
    expect(krylov.bords_100_sous_1e6).toBe(20);
    expect(Object.values(salle.tirages).every((t) => t.borne_tient)).toBe(true);
    expect(polynome.wilkinson[0]).toBe(10);
    const { exact, ...conclusions } = double;
    expect(exact[1]).toBe(exact[2]);
    expect(Object.values(conclusions)).toEqual([true, true, true, true, true, true]);
    expect(salle.bruit).toEqual([9, 3]);
    expect(Math.max(...toile.ecart_mHz)).toBeLessThan(1);
    expect(toile.modes).toEqual([[1, 1], [2, 1], [1, 2], [3, 1]]);
    expect(puissances_K.map((l) => l.slice(0, 2))).toEqual([[1, 0], [2, -1], [5, -4], [14, -13]]);
  });
  it('les deux langues affichent les nombres de référence', () => {
    for (const [fichier, langue] of [['lecon.yaml', 'fr-FR'], ['lecon.en.yaml', 'en-GB']] as const) {
      const texte = readFileSync(`contenu/superieur/simulation/calculer-des-valeurs-propres/${fichier}`, 'utf8').replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ');
      const n = (v: number, d = 0) => v.toLocaleString(langue, { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/[\u00a0\u202f]/g, ' ');
      const [un, troisPassages, trois] = [salle.tirages['13,0'], salle.tirages['13,1'], salle.tirages['3,0']];
      const attendus = [
        ...polynome.racines.filter(([x, y]) => x === 16.73 && y! > 0).flatMap((r) => r.map((v) => n(v, 2))),
        n(puissances_K[1]![2]!, 1), n(puissances_K[2]![2]!, 3), n(rayleigh[1]![1]!, 4), n(rayleigh[0]![2]!, 4), n(rayleigh[1]![2]!, 4), n(rayleigh[2]![2]!, 4),
        n(toile.lambda[0]! / 1e4, 7), n(toile.lambda[1]! / 1e4, 7), n(toile.plus_grande, 5), n(toile.tours_par_10_en_haut), n(toile.rapport_inverse, 3), n(toile.nombres_L_et_U_en_millions, 1),
        ...toile.hertz_toile.map((f) => n(f, 2)), ...toile.ecart_mHz.map((e) => n(e, 2)).slice(0, 3), ...salle.sigma.slice(0, 4).map((v) => n(v, 1)),
        n(un.erreur[0]!), n(un.erreur[1]!), n(un.erreur[2]!), n(trois.erreur[0]!), n(trois.erreur[1]!), n(trois.erreur[2]!), n(un.perte[1]!, 2),
        ...polynome.wilkinson.slice(1).map((v) => n(v, 2)), n(un.borne), n(troisPassages.borne),
        n(krylov.puissance_50[0]!, 2), n(krylov.puissance_50[1]!, 2), n(krylov.puissance_50[2]!, 2), n(krylov.lanczos_50[1]!, 4), n(krylov.lanczos_50[0]!, 5), ...krylov.produits_centaines.map((c) => n(c * 100)),
        ...python.simulateur.slice(2).map((s) => n(s.tours)),
      ];
      for (const v of attendus) expect(texte, `${fichier} : ${v}`).toContain(v);
    }
  });
});
