import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/tableaux-et-figures.json';
import definitions, { comparer, ecriture, FORMES_A, FORMES_B } from './tableaux-et-figures';

describe('calculs comparés à Python', () => {
  it.each(python.formes)('forme de $a − $b', ({ a, b, resultat }) => {
    expect(comparer(a, b).resultat).toEqual(resultat);
  });
  it('toutes les formes proposées ont une référence', () => {
    expect(python.formes.map(({ a, b }) => [a, b])).toEqual(FORMES_A.flatMap((a) => FORMES_B.map((b) => [a, b])));
  });
  it.each(python.ecritures)('écrire dans b : manière $maniere, rang $rang', ({ maniere, rang, a, b }) => {
    expect(ecriture(maniere, rang)).toEqual({ a, b });
  });
});

describe('les textes disent ce que le simulateur affiche', () => {
  const calcul = (id: string, reglages = {}) => {
    const d = definitions[id]!;
    return d.calculer({ ...valeursInitiales(d), ...reglages }, 'fr');
  };
  it('accord de formes', () => {
    expect(calcul('accord-de-formes').bilan).toContain('(4, 3), soit 12 nombres');
    const essai = calcul('accord-de-formes', { b: 1 });
    expect(essai.images).toBe(2); // la comparaison s’arrête au premier désaccord
    expect(essai.instant(1)).toBe('Axe 1 : 3 et 4 ne sont pas égaux, et aucun ne vaut 1. Erreur.');
    expect(essai.bilan).toContain('échoue');
    expect(calcul('accord-de-formes', { b: 2 }).bilan).toContain('la forme (4, 3)');
    expect(calcul('accord-de-formes', { a: 2, b: 1 }).bilan).toContain('la forme (4, 4), soit 16 nombres');
  });
  it('le résultat se remplit depuis la droite', () => {
    const vue = calcul('accord-de-formes').dessin(1);
    expect(estTableau(vue) && vue.lignes).toEqual([['A (4, 3)', '4', '3'], ['B (3,)', '–', '3'], ['résultat', '', '3']]);
  });
  it('tranche de tableau', () => {
    expect(calcul('tranche-de-tableau').bilan).toBe('a n’a pas changé : a[0] vaut toujours 20,0.');
    expect(calcul('tranche-de-tableau', { maniere: 1 }).bilan).toBe('a a changé : a[0] est passé de 20,0 à 0,0.');
    expect(calcul('tranche-de-tableau', { maniere: 2 }).bilan).toBe('a n’a pas changé : a[0] vaut toujours 20,0.');
  });
});
