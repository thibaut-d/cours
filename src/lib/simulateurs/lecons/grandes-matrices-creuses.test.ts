import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/grandes-matrices-creuses.json';
import definitions, { chauffer, corriger, gradientConjugue, lancer, operations, plaque, produit } from './grandes-matrices-creuses';

const taille = definitions['tours-et-taille']!;
const precond = definitions['preconditionner-la-plaque']!;
const tours = (s: { residus: number[] }) => s.residus.length - 1;

describe('plaque et solveurs, comparés à Python', () => {
  it.each(python.simulateur)('$N × $N points, moitié droite $droite', (cas) => {
    const A = plaque(cas.N, cas.droite), b = chauffer(cas.N);
    expect(A.nz).toBe(cas.nz);
    const { x } = gradientConjugue(A, b, 'cholesky', 1e-11);
    expect(Math.max(...x)).toBeCloseTo(cas.haut, 4);
    // κ élevé : le nombre de tours dépend un peu du cumul des arrondis.
    const marge = cas.kappa > 1000 ? 0.03 * cas.gradient : 0;
    expect(Math.abs(tours(gradientConjugue(A, b)) - cas.gradient)).toBeLessThanOrEqual(marge);
    expect(tours(gradientConjugue(A, b, 'diagonal'))).toBe(cas.diagonal);
    if (cas.jacobi) expect(tours(corriger(A, b, false))).toBe(cas.jacobi);
  });
  it('κ de la plaque : 1 / tan²(π / (2(N + 1)))', () => {
    for (const { N, droite, kappa } of python.simulateur) if (droite === 1) expect(1 / Math.tan(Math.PI / (2 * (N + 1))) ** 2 / kappa).toBeCloseTo(1, 3);
  });
  it('les trois méthodes et les trois préconditionneurs résolvent le même système', () => {
    const A = plaque(16, 0.1), b = chauffer(16);
    for (const { x } of [corriger(A, b, false), corriger(A, b, true), gradientConjugue(A, b), gradientConjugue(A, b, 'diagonal'), gradientConjugue(A, b, 'cholesky')]) {
      const r = produit(A, x).map((v, i) => b[i]! - v);
      expect(Math.hypot(...r) / Math.hypot(...b)).toBeLessThan(1.01e-6);
    }
  });
  it('coût d’un tour, en opérations par point : 19, 22 et 30', () => {
    const A = plaque(32);
    expect((['aucun', 'diagonal', 'cholesky'] as const).map((q) => Math.round(operations(A, q) / A.n))).toEqual([19, 22, 30]);
  });
});

describe('ce que dit le simulateur', () => {
  it('taille : les nombres de la question et de l’explication sont affichés', () => {
    expect(taille.calculer(valeursInitiales(taille), 'fr').bilan).toBe('Il faut 42 tours pour que le résidu passe sous un millionième de la taille de b.');
    expect(taille.calculer(taille.prediction.essai, 'fr').bilan).toContain('80 tours');
    expect([tours(lancer(16, 'jacobi')), tours(lancer(32, 'jacobi'))]).toEqual([756, 2852]);
    expect(taille.calculer({ taille: 32, methode: 0 }, 'en').bilan).toContain('2,852 rounds');
  });
  it('préconditionneur : aucun gain sur l’acier seul, un grand gain avec deux matières', () => {
    expect(precond.calculer(precond.prediction.essai, 'fr').bilan).toBe('Avec le préconditionneur : 80 tours, 1,78 million d’opérations. Sans : 80 tours, 1,54 million.');
    expect(precond.calculer(valeursInitiales(precond), 'en').bilan).toContain('90 rounds, 2.00 million operations');
    expect(precond.calculer({ rapport: 1, precond: 2 }, 'fr').bilan).toContain('26 tours, 0,81 million');
    expect(precond.calculer({ rapport: 100, precond: 2 }, 'fr').bilan).toContain('29 tours');
    expect(precond.calculer({ rapport: 100, precond: 0 }, 'fr').bilan).toContain('9,37 millions');
  });
  it('les tracés tiennent dans le cadre, sauf le dernier point sous la tolérance', () => {
    for (const d of [taille, precond]) {
      const [a, b] = Object.entries(d.reglages);
      for (const u of a![1].choix) for (const v of b![1].choix) {
        const vue = d.calculer({ [a![0]]: u.valeur, [b![0]]: v.valeur }, 'fr').dessin(0);
        if (estTableau(vue)) throw new Error('graphique attendu');
        for (const s of vue.series) {
          expect(s.points.length).toBeLessThanOrEqual(201);
          for (const p of s.points.slice(0, -1)) {
            expect(p.y).toBeGreaterThan(vue.y.min);
            expect(p.y).toBeLessThan(vue.y.max);
          }
          expect(s.points.at(-1)!.x).toBeLessThanOrEqual(vue.x.max);
        }
      }
    }
  });
});

describe('nombres du texte, hors simulateurs', () => {
  const { lecon, grands } = python;
  const norme = (v: ArrayLike<number>) => Math.hypot(...Array.from(v));
  it('un point chauffé au centre : petit résidu, grande erreur', () => {
    const N = 100, A = plaque(N), b = new Float64Array(N * N);
    b[(N / 2 - 1) * N + N / 2 - 1] = 100;
    const x = gradientConjugue(A, b, 'cholesky', 1e-11).x, j = corriger(A, b, false, 1e-2);
    expect(tours(j)).toBe(lecon.point_chauffe.jacobi);
    expect(norme(x.map((v, i) => v - j.x[i]!)) / norme(x)).toBeCloseTo(lecon.point_chauffe.erreur, 3);
    expect([Math.max(...x), Math.max(...j.x)].map((v) => Math.round(v * 10) / 10)).toEqual(lecon.point_chauffe.sommet);
  });
  it('64 × 64 points : tours et opérations, sans et avec Cholesky incomplet', () => {
    const A = plaque(64), b = chauffer(64);
    const [seul, avec] = (['aucun', 'cholesky'] as const).map((q) => tours(gradientConjugue(A, b, q)));
    expect([seul, avec]).toEqual(lecon.grille_64.tours);
    expect((seul! * operations(A, 'aucun')) / lecon.grille_64.operations[0]!).toBeCloseTo(1, 2);
    expect((avec! * operations(A, 'cholesky')) / lecon.grille_64.operations[1]!).toBeCloseTo(1, 2);
  });
  it('les deux langues affichent les nombres de référence', () => {
    const t = lecon.point_chauffe, m = grands.plaque_1000, c = grands.cube_100, [nG, oG] = grands.G_plaque_1000, [nC, oC] = lecon.dissection_cube_100;
    const milliards = (v: number) => Math.round(v / 1e9);
    for (const [fichier, langue] of [['lecon.yaml', 'fr-FR'], ['lecon.en.yaml', 'en-GB']] as const) {
      const texte = readFileSync(`contenu/superieur/simulation/grandes-matrices-creuses/${fichier}`, 'utf8').replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ');
      const n = (v: number, d = 0) => v.toLocaleString(langue, { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/[\u00a0\u202f]/g, ' ');
      const attendus = [
        n(t.jacobi), n(t.gradient), `${n(t.erreur * 100)}`, `${n((1 - t.sommet[1]! / t.sommet[0]!) * 100)}`,
        n(m.tours[0]!), n(m.tours[1]!), n(c.tours[0]!), n(c.tours[1]!), n(nG!), n((nG! * 8) / 1e9, 2), n((nG! * 12) / 1e9, 2), n((nG! * 24) / 1e9, 2),
        n(m.octets[1]! / 1e9, 2), n(c.octets[1]! / 1e9, 2), n((nC! * 8) / 1e9, 1), n(milliards(oC!) / 1000, 1).replace(/[.,]/, langue === 'fr-FR' ? ' ' : ',') + '00',
        n(lecon.plafond[3]!.tours), n(Math.round(lecon.kappa_diagonale / 10) * 10), n(lecon.jacobi_1000 / 1e6, 1), n(lecon.gmres[0]!), n(lecon.gmres[1]!),
      ];
      for (const v of attendus) expect(texte, `${fichier} : ${v}`).toContain(v);
      const mot = langue === 'fr-FR' ? 'milliards' : 'billion';
      for (const v of [oG!, m.operations[0]!, m.operations[1]!, c.operations[1]!]) expect(texte, `${fichier} : ${v}`).toMatch(new RegExp(`\\b${milliards(v)}\\b.{0,60}${mot}`));
    }
    expect([lecon.inverse_oubliee, lecon.info_au_dernier_tour, lecon.damier_20_tours, lecon.sans_arrondi]).toEqual([true, [80, 80], 0.91, 411]);
    expect(lecon.splu_100).toEqual({ COLAMD: 645750, MMD_AT_PLUS_A: 371346 });
  });
});
