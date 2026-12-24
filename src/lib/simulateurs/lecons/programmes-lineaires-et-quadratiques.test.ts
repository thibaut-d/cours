import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/programmes-lineaires-et-quadratiques.json';
import definitions, { CABINE, SANS, SCIE, gain, heures, meilleurs, sommets } from './programmes-lineaires-et-quadratiques';

const d = definitions['coin-gagnant']!;
const reglages = python.simulateur.map(({ t, s, c }) => ({ t, s, c }));

describe('meilleur coin, comparé à linprog', () => {
  it.each(python.simulateur)('table $t €, scie $s h, cabine $c h', ({ t, s, c, statut, gain: g }) => {
    const m = meilleurs(t, s, c);
    expect(m === null).toBe(statut === 3);
    if (!m) return;
    expect(m.gain).toBeCloseTo(g!, 2);
    for (const p of sommets(s, c)!) {
      expect(Math.min(...p)).toBeGreaterThanOrEqual(0);
      if (s !== SANS) expect(heures(SCIE, p)).toBeLessThanOrEqual(s + 1e-9);
      if (c !== SANS) expect(heures(CABINE, p)).toBeLessThanOrEqual(c + 1e-9);
    }
  });
  it('tous les réglages du simulateur sont dans la référence', () => {
    const n = ['t', 's', 'c'].reduce((k, r) => k * d.reglages[r]!.choix.length, 1);
    expect(reglages.length).toBe(n);
  });
});

describe('nombres écrits dans la leçon', () => {
  it('simplexe : deux pas, ou trois avec Bland, et les bilans finals', () => {
    expect(python.pas.grand.gains).toEqual([0, 2300, 3100]);
    expect(python.pas.bland.gains).toEqual([0, 1800, 2500, 3100]);
    expect(python.pas.grand.net).toEqual([-40, 0, 0, -25, -20]);
    expect([python.sommets.essais, python.sommets.permis.length, python.sommets.grand]).toEqual([10, 6, 30045015]);
  });
  it('prix : 25 € de 20 à 120 h de scie, 20 € de 40 à 240 h de cabine', () => {
    const scie = Object.fromEntries(python.prix.courbe.map((l) => [l[0], l[2]])) as Record<number, number[]>;
    const cabine = Object.fromEntries(python.prix.cabine.map((l) => [l[0], l[2]])) as Record<number, number[]>;
    expect([19, 21, 61, 119, 121].map((h) => scie[h]![0])).toEqual([105, 25, 25, 25, 0]);
    expect([41, 81, 239, 241].map((h) => cabine[h]![1])).toEqual([20, 20, 20, 0]);
    expect(cabine[39]![1]).not.toBe(20);
    expect(python.prix.statuts).toEqual([2, 3]);
    const plan = (l: (number | number[])[]) => l[1];
    expect(python.prix.table.map(plan).slice(1, 3)).toEqual([[0, 16, 12], [0, 16, 12]]);
    expect(python.prix.table.map(plan)[0]).not.toEqual([0, 16, 12]);
    expect(python.prix.table.map(plan)[3]).not.toEqual([0, 16, 12]);
    expect(plan(python.prix.chaise[0]!)).toEqual([0, 16, 12]);
    expect(plan(python.prix.chaise[1]!)).not.toEqual([0, 16, 12]);
  });
  it('trois contrôles : la réponse passe, le plan sans étagère échoue au deuxième', () => {
    expect(python.controles).toEqual([[true, true, true], [true, false, true]]);
  });
  it('cyclage, pire cas et tirages', () => {
    expect(python.cycle).toEqual({ grand: ['cycle', 6, Array(7).fill('0')], bland: ['optimum', 6, ['0', '0', '0', '0', '0', '1/125', '1/20']] });
    for (const [n, k] of python.klee) expect(k).toBe(2 ** n! - 1);
    expect(python.klee.at(-1)).toEqual([10, 1023, 177]);
    expect(python.hasard).toEqual([[10, 4, 1, 12], [20, 8, 2, 23], [30, 12, 4, 33], [30, 12, 3, 34]]);
  });
  it('point intérieur : l’écart vaut 4w, et le pas de Newton', () => {
    for (const l of python.interieur.chemin) expect(l.at(-1)).toBeCloseTo(4 * l[0]!, 2);
    expect(python.newton[0]).toMatchObject({ pente: [-30, -55], H: [[18, 16], [16, 22]], d: [-1.57, 3.64], arrivee: [8.43, 13.64] });
    expect(Math.min(...python.newton[1]!.marges)).toBeLessThan(0);
  });
  it('coût en cuvette : coin, bord, intérieur, et deux optimums locaux', () => {
    expect(python.cuvette.deux.map((l) => l[1])).toEqual([[15, 10], [11.54, 12.31], [9, 11.5]]);
    expect(python.cuvette.trois.at(-1)!.slice(1, 3)).toEqual([[3.33, 14.67, 9.33], 2340]);
    expect(python.cuvette.trois.slice(1, 3).map((l) => l[1])[0]).toEqual([0, 16, 12]);
    expect(python.cuvette.trois[2]![1]).not.toEqual([0, 16, 12]);
    expect(python.cuvette.locaux.map((l) => l.slice(1))).toEqual([[[20, 0], 1000], [[0, 20], 1500]]);
    expect(python.cuvette.seuils).toEqual([0.8, 4.375, 1.25]);
    expect(python.cuvette.propres).toEqual([[2, 2, 6], [4, 0, 8], [6, -2, 10]]);
  });
});

describe('plans en nombres entiers', () => {
  it('la réponse est entière par chance ; ailleurs, arrondir perd du gain', () => {
    const { fixe60, fixe61, baisse, arrondi } = python.entier;
    expect([fixe60[0], fixe61[0]]).toEqual([[3100, 0, 16, 12], [3100, 0, 16, 12]]);
    expect(baisse[0]).toEqual([2330, 5, 14, 8]);
    expect(arrondi).toEqual([2310, 60, 78]);
  });
});

describe('ce que montre le simulateur', () => {
  it('le texte est vrai à tous les réglages, dans les deux langues', () => {
    for (const v of reglages) {
      const m = meilleurs(v.t, v.s, v.c);
      const [fr, en] = [d.calculer(v, 'fr'), d.calculer(v, 'en')];
      expect(fr.bilan.includes('Rien n’arrête')).toBe(m === null);
      expect(en.bilan.includes('Nothing stops')).toBe(m === null);
      expect(fr.bilan.includes('égalité')).toBe(m !== null && m.plans.length > 1);
      expect(en.bilan.includes('tie')).toBe(m !== null && m.plans.length > 1);
      for (let i = 0; i < fr.images; i++) {
        expect(`${fr.instant(i)}${en.instant(i)}${fr.bilan}${en.bilan}`).not.toMatch(/NaN|Infinity|undefined|null|−/);
        if (estTableau(fr.dessin(i)) || estTableau(en.dessin(i))) throw new Error('graphique attendu');
      }
    }
  });
  it('sans limite, la droite reste dans le cadre jusqu’à la dernière image', () => {
    for (const t of [45, 115, 130, 135, 160]) expect(d.calculer({ t, s: SANS, c: SANS }, 'fr').instant(30)).toContain('6 000 €'.replace(' ', '\u202f'));
    expect(gain([50, 45], 45)).toBeGreaterThan(6000);
  });
  it('la question, l’essai et l’explication', () => {
    expect(meilleurs(115, 60, 80)).toEqual({ gain: 2500, plans: [[15, 10]] });
    expect(meilleurs(130, 60, 80)).toEqual({ gain: 2650, plans: [[15, 10]] });
    expect(meilleurs(135, 60, 80)!.plans).toEqual([[15, 10], [0, 20]]);
    expect(meilleurs(160, 60, 80)!.plans).toEqual([[0, 20]]);
    expect(gain([15, 10], 130)).toBe(2650);
    expect(valeursInitiales(d)).not.toEqual(d.prediction.essai);
    expect(d.calculer({ t: 130, s: 60, c: 80 }, 'fr').bilan).toContain('15 chaises et 10 tables');
  });
});
