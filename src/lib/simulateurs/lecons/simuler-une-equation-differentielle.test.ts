import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/simuler-une-equation-differentielle.json';
import definitions, { avancer, ballon, DEPART, erreur, euler, longueur, METHODES, PRECIS } from './simuler-une-equation-differentielle';

const d = definitions['pas-divise-par-deux']!;
const calcul = (methode: number, h: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ methode, h }, langue);
const pas = d.reglages['h']!.choix.map((c) => c.valeur);

describe('équation différentielle, comparée à Python', () => {
  it('position presque exacte à 1,6 s', () => python.simulateur.etat.forEach((v, i) => expect(PRECIS[i]).toBeCloseTo(v, 9)));
  it.each(python.simulateur.erreurs)('méthode $methode, pas $h', ({ methode, h, erreur: e }) => {
    expect(Math.abs(erreur(methode, h) / e - 1)).toBeLessThan(1e-3);
  });
  it('quatre pas d’Euler', () => {
    const u = avancer(euler, ballon(), DEPART, 1.6, 0.4);
    python.cartes.euler_pas.forEach((p, i) => p.forEach((v, j) => expect(u[i + 1]![j]).toBeCloseTo(v, 3)));
  });
});

describe('ce que montre le simulateur', () => {
  it('le texte est vrai à tous les réglages', () => {
    for (const m of [1, 2, 4]) for (const h of pas) {
      const [e, double] = [erreur(m, h), erreur(m, 2 * h)];
      const [fr, en] = [calcul(m, h), calcul(m, h, 'en')];
      expect(double).toBeGreaterThan(e);
      expect(fr.bilan).toContain(longueur(e, 'fr'));
      expect(en.bilan).toContain(longueur(double, 'en'));
      expect(fr.bilan).toContain(`environ ${Math.round(double / e)} fois plus`);
      expect(fr.instant(0)).toContain(`${Math.round(1.6 / h) * METHODES[m]!.pentes} calculs`);
      const vue = fr.dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const p of vue.series.flatMap((s) => s.points)) expect(p.x > 0.01 && p.x < 1 && p.y > vue.y.min && p.y < vue.y.max).toBe(true);
    }
  });
  it('la question, l’essai et l’explication', () => {
    expect(longueur(erreur(4, 0.4), 'fr')).toBe('0,686 mm');
    expect(longueur(erreur(4, 0.4), 'en')).toBe('0.686 mm');
    expect(erreur(4, 0.2) * 1000).toBeCloseTo(0.04, 2);
    expect(calcul(4, 0.2).bilan).toContain('environ 17 fois plus');
    expect(valeursInitiales(d)).not.toEqual(d.prediction.essai);
  });
});
