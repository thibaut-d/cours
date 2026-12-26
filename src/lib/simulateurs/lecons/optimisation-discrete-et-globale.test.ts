import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/optimisation-discrete-et-globale.json';
import definitions, { BUDGET, DEPART, FONDS, RELIEF, compter, creux, marcher } from './optimisation-discrete-et-globale';

const d = definitions['puits-atteint']!;

describe('marcheurs, comparés à la loi exacte (puissances de la matrice, en Python)', () => {
  it('même relief, et les fonds sont bien les plus bas de chaque creux', () => {
    expect(RELIEF).toEqual(python.relief.altitudes);
    FONDS.forEach((x, k) => {
      expect(creux(x)).toBe(k);
      expect(RELIEF[x]).toBe(Math.min(...RELIEF.filter((_, p) => creux(p) === k)));
    });
    expect(Math.min(...RELIEF)).toBe(RELIEF[FONDS[1]!]);
  });
  it.each(python.relief.lois)('T = $T m, $N marcheur(s)', ({ T, N, parts }) => {
    // Plusieurs graines : assez de marcheurs pour que chaque part soit à quelques pour cent de la loi exacte.
    const graines = N === 200 ? 4 : N === 20 ? 30 : 60;
    const c = [0, 0, 0];
    for (let g = 1; g <= graines; g++) compter(marcher(T, N, g).at(-1)!).forEach((v, k) => (c[k]! += v));
    const n = graines * N;
    c.forEach((v, k) => {
      const p = parts[k]! / 100;
      expect(Math.abs(v / n - p)).toBeLessThan(4 * Math.sqrt((p * (1 - p)) / n) + 0.006);
    });
  });
});

describe('nombres écrits dans la leçon', () => {
  it('vingt villes : deux méthodes exactes donnent 363 km', () => {
    const { exact, comptes } = python;
    expect([exact.longueur, exact.longueur_du_trajet, exact.milp, exact.front.at(-1)]).toEqual([363, 363, [344, 363], 363]);
    expect(new Set(exact.trajet).size).toBe(20);
    expect(exact.petite).toEqual([23, [23, 26, 27]]);
    expect(exact.milp60).toEqual([571, 588]);
    expect([comptes.annees, comptes.cases, comptes.additions, comptes.voisins]).toEqual([1927, 9961472, 44826624, 170]);
  });
  it('atelier : neuf nœuds, et aucun arrondi ne vaut le meilleur plan entier', () => {
    const { atelier } = python;
    expect(atelier.noeuds.map((l) => l.at(-1))).toEqual(['coupe', 'coupe', 'entier', 'coupe', 'coupe', 'entier', 'entier', 'vide', 'borne']);
    expect([atelier.meilleur, atelier.force, atelier.milp]).toEqual([[7800, [2, 4]], [7800, [2, 4]], [7800, [2, 4]]]);
    expect(atelier.plans).toBe(24);
    expect(atelier.arrondis.filter((l) => l[2])).toEqual([[4, 2, true, 6600]]);
  });
  it('duel : la descente gagne à 20 villes, le recuit à 60, marges comprises', () => {
    const { vingt, soixante } = python.recherche;
    const devant = (a: { moyen: number; marge: number }, b: { moyen: number; marge: number }) => a.moyen + a.marge < b.moyen - b.marge;
    expect(devant(vingt.descente, vingt.recuit)).toBe(true);
    expect(devant(vingt.recuit, vingt.evolution)).toBe(true);
    expect(devant(vingt.evolution, vingt.hasard)).toBe(true);
    expect(devant(soixante.recuit, soixante.descente)).toBe(true);
    expect(devant(soixante.recuit, soixante.evolution)).toBe(true);
  });
  it('front : seize plans sur vingt échappent à la somme pondérée', () => {
    expect(python.exact.front.length).toBe(20);
    expect(python.pareto.croissant).toBe(true);
    expect(python.pareto.obtenus).toEqual([[1, 0], [18, 298], [19, 318], [20, 363]]);
    expect(python.repas).toEqual([6]);
  });
});

describe('ce que montre le simulateur', () => {
  it('le texte est vrai à tous les réglages, dans les deux langues', () => {
    for (const { valeur: T } of d.reglages['T']!.choix) {
      for (const { valeur: N } of d.reglages['N']!.choix) {
        const suite = marcher(T, N);
        const fin = compter(suite.at(-1)!);
        expect(suite[0]!.every((x) => x === DEPART)).toBe(true);
        const [fr, en] = [d.calculer({ T, N }, 'fr'), d.calculer({ T, N }, 'en')];
        expect(fr.images).toBe(suite.length);
        expect(compter(suite.at(-2)!)).toEqual(fin);
        expect(fr.instant(fr.images - 2).replace(/\s/g, ' ')).toContain(`${(BUDGET / N).toLocaleString('fr')} essais`.replace(/\s/g, ' '));
        if (N > 1) {
          const noms = [['creux de départ', 'starting dip'], ['creux étroit', 'narrow dip'], ['creux large', 'wide dip']];
          const k = fin.indexOf(Math.max(...fin));
          expect(fin.filter((v) => v === fin[k]).length).toBe(1);
          expect(fr.bilan).toContain(`dans le ${noms[k]![0]}.`);
          expect(en.bilan).toContain(`in the ${noms[k]![1]}.`);
          expect(fr.bilan).toContain(`Creux de départ : ${fin[0]} ; étroit : ${fin[1]} ; large : ${fin[2]}.`);
        }
        for (let i = 0; i < fr.images; i++) {
          expect(`${fr.instant(i)}${en.instant(i)}${fr.bilan}${en.bilan}`).not.toMatch(/NaN|Infinity|undefined|null|−/);
          const vue = fr.dessin(i);
          if (estTableau(vue)) throw new Error('graphique attendu');
          for (const s of vue.series) for (const p of s.points) expect(p.y >= 0 && p.y <= vue.y.max && p.x >= 0 && p.x <= 60).toBe(true);
        }
      }
    }
  });
  it('la question, l’essai et l’explication', () => {
    const [froid, chaud] = [4, 40].map((T) => compter(marcher(T, 20).at(-1)!)) as [number[], number[]];
    expect([froid[1], chaud[1], chaud[2]]).toEqual([17, 4, 11]);
    expect(froid[1]).toBeGreaterThan(10);
    expect(chaud[2]).toBeGreaterThan(10);
    expect(compter(marcher(4, 200).at(-1)!)[0]).toBe(158);
    expect(d.prediction.explication.fr).toContain('158 sont encore');
    expect(valeursInitiales(d)).not.toEqual(d.prediction.essai);
    expect(d.prediction.explication.fr).toContain('17 marcheurs sur 20');
    expect(d.prediction.explication.en).toContain('only 4 do, and 11');
  });
});
