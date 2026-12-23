import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import { nombre } from '../types';
import python from '../references/du-hasard-aux-donnees.json';
import definitions, { entreStudent, GRANDEURS, intervalles, MOYENNES, moyennes, SERIES, STUDENT, TOTAL } from './du-hasard-aux-donnees';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);

describe('du hasard aux données, comparé à Python', () => {
  it.each(python.moyennes)('grandeur $grandeur, moyennes de $n : mêmes barres, même théorie', ({ grandeur, n, comptes, ecart, parts }) => {
    const m = moyennes(grandeur, n);
    expect(m.comptes).toEqual(comptes);
    expect(m.ecart).toBeCloseTo(ecart, 7);
    m.parts.forEach((p, i) => expect(p).toBeCloseTo(parts[i]!, 6));
  });
  it.each(python.normale)('intervalles à 1,96, n = $n', ({ n, contiennent, surTotal, theorie }) => {
    expect(intervalles(n, 1).contiennent).toBe(contiennent);
    expect(intervalles(n, 1).surTotal).toBe(surTotal);
    expect(intervalles(n, 1).theorie).toBeCloseTo(theorie, 6);
  });
  it.each(python.student)('intervalles de Student, n = $n', ({ n, k, contiennent, surTotal, theorie }) => {
    expect(STUDENT[n]).toBe(k);
    expect(intervalles(n, 2).contiennent).toBe(contiennent);
    expect(intervalles(n, 2).surTotal).toBe(surTotal);
    expect(entreStudent(k, n - 1)).toBeCloseTo(theorie, 6);
    expect(theorie).toBeCloseTo(0.95, 3);
  });
});

describe('ce que disent les simulateurs', () => {
  it('la cloche : la moitié de la largeur quand n est multiplié par 4', () => {
    const d = definitions['moyennes']!;
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toContain('en théorie, 0,100 °C');
    expect(calcul('moyennes', { grandeur: 1, n: 16 }).bilan).toContain('en théorie, 0,050 °C');
    expect(calcul('moyennes', { grandeur: 1, n: 64 }, 'en').bilan).toContain('in theory, 0.025 °C');
    for (const g of [1, 2]) for (const n of [1, 4, 16, 64]) {
      const theorie = GRANDEURS[g]!.ecart / Math.sqrt(n);
      expect(Math.abs(moyennes(g, n).ecart / theorie - 1)).toBeLessThan(0.08);
    }
  });
  it('les intervalles : nombres de la question et de l’explication', () => {
    const d = definitions['intervalles']!;
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toContain('La théorie annonce 94,0 %');
    const petit = calcul('intervalles', { n: 3, facteur: 1 });
    expect(petit.instant(0)).toContain('87 intervalles contiennent 20,0 °C, 13 le ratent');
    expect(petit.bilan).toContain('81,0 % des intervalles contiennent μ. La théorie annonce 81,1 %');
    expect(d.prediction!.explication.fr).toContain('Les 100 séries dessinées en comptent 87, et non 81');
    const student = calcul('intervalles', { n: 3, facteur: 2 });
    expect(student.instant(0)).toContain('Facteur : 4,303. 97 intervalles');
    expect(student.bilan).toContain('94,9 % des intervalles');
    expect(intervalles(3, 2).largeur).toBeGreaterThan(2 * intervalles(3, 1).largeur);
  });
  it('les intervalles : 10 000 séries sont proches de la théorie, 100 peuvent s’en écarter', () => {
    for (const n of [3, 5, 30]) for (const f of [1, 2]) {
      const t = intervalles(n, f);
      expect(Math.abs(t.surTotal / TOTAL - t.theorie)).toBeLessThan(0.01);
      expect(Math.abs(t.contiennent / SERIES - t.theorie)).toBeLessThan(0.1);
      for (const i of t.liste) expect(i.bas > 18.5 && i.haut < 21.5).toBe(true);
    }
    // Environ 80 % reste la seule bonne réponse, loin de 94 % et de 50 %.
    expect(nombre((100 * intervalles(3, 1).surTotal) / TOTAL, 'fr', 0)).toBe('81');
  });
  it('aucune barre ne sort du graphique, et rien n’est perdu', () => {
    for (const grandeur of [1, 2]) for (const n of [1, 4, 16, 64]) {
      const vue = calcul('moyennes', { grandeur, n }).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const p of s.points) expect(p.y).toBeLessThanOrEqual(vue.y.max);
      const m = moyennes(grandeur, n);
      expect(m.comptes.reduce((a, b) => a + b, 0) + m.dehors).toBe(MOYENNES);
    }
  });
});
