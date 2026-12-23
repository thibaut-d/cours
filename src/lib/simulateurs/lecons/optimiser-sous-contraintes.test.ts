import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/optimiser-sous-contraintes.json';
import definitions, { cout, duale, gradient, moinsCher, optimum, penaliser, surLeBord, temperatures } from './optimiser-sous-contraintes';

const d = definitions['le-long-du-bord']!;
const calcul = (b: number, m: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ b, m }, langue);

describe('optimum sous contraintes, comparé à SciPy', () => {
  it.each(python.simulateur)('limite $b °C, matin $m centimes', ({ b, m, optimum: o, cout: c, debut, fin }) => {
    const p = moinsCher(b, m);
    o.forEach((v, i) => expect(p[i]).toBeCloseTo(v, 2));
    expect(cout(p, m)).toBeCloseTo(c, 1);
    const n = calcul(b, m).images;
    const bouts = [surLeBord(b, (b - 12.5) / 12.5), surLeBord(b, (b - 8.75) / 6.25)] as const;
    expect(cout(bouts[0], m)).toBeCloseTo(debut, 1);
    expect(cout(bouts[1], m)).toBeCloseTo(fin, 1);
    expect(n).toBeLessThanOrEqual(120);
  });
  it('prix, avec et sans plafond', () => {
    for (const [b, x, y, f, mu] of python.cartes.prix as number[][]) {
      const r = optimum(b!);
      expect(r.p[0]).toBeCloseTo(x!, 2);
      expect(r.p[1]).toBeCloseTo(y!, 2);
      expect(r.cout).toBeCloseTo(f!, 1);
      expect(r.prix).toBeCloseTo(mu!, 1);
    }
    for (const [b, x, y, f, mu, nu] of python.cartes.plafond as number[][]) {
      const r = optimum(b!, 0.8);
      expect(r.p[0]).toBeCloseTo(x!, 2);
      expect(r.p[1]).toBeCloseTo(y!, 2);
      expect(r.cout).toBeCloseTo(f!, 1);
      expect(r.prix).toBeCloseTo(mu!, 1);
      expect(6.25 * r.prix - gradient(r.p)[0]).toBeCloseTo(nu!, 0);
    }
  });
  it('fonction duale et pénalité', () => {
    for (const [mu, q] of python.cartes.duale as number[][]) expect(duale(mu!)).toBeCloseTo(q!, 1);
    for (const [w, x, y, t, prix] of python.cartes.penalite as number[][]) {
      const r = penaliser(w!);
      expect(r.p[0]).toBeCloseTo(x!, 3);
      expect(r.p[1]).toBeCloseTo(y!, 3);
      expect(temperatures(r.p)[1]).toBeCloseTo(t!, 3);
      expect(r.prix).toBeCloseTo(prix!, 2);
    }
  });
  it('réponse : marge utile, loi de la pompe, prix du matin', () => {
    const { exact, lois, seuil } = python.cartes;
    expect(exact.choisi[1]).toBeLessThan(18);
    expect(Math.min(...exact.marge)).toBeGreaterThan(18);
    expect(cout([0.748, 0.374])).toBeCloseTo(exact.cout_marge, 1);
    for (const [n, x, y, t] of lois as [number, number, number, number][]) {
      // Pente nulle le long du bord : x = 2^(1/(n−1)) y ; à rendement constant, tout la nuit.
      const k = 2 ** (1 / (n - 1)), p: [number, number] = n === 1 ? [1.48, 0] : [(1.48 * k) / (k + 2), 1.48 / (k + 2)];
      expect(Math.abs(p[0] - x)).toBeLessThan(0.006);
      expect(Math.abs(p[1] - y)).toBeLessThan(0.006);
      expect(Math.abs(temperatures(p)[0] - t)).toBeLessThan(0.06);
    }
    expect(moinsCher(18, seuil - 0.1)[0]).toBeCloseTo(0.44, 9);
    expect(moinsCher(18, seuil + 0.1)[0]).toBeGreaterThan(0.44);
    expect(Math.round(seuil)).toBe(17);
  });
});

describe('ce que montre le simulateur', () => {
  it('le bilan est vrai à tous les réglages, dans les deux langues', () => {
    for (const { valeur: b } of d.reglages['b']!.choix) for (const { valeur: m } of d.reglages['m']!.choix) {
      const [fr, en] = [calcul(b, m), calcul(b, m, 'en')];
      const [debut, somme] = [(b - 12.5) / 12.5, (b - 8.75) / 6.25];
      const couts = Array.from({ length: fr.images }, (_, i) => cout(surLeBord(b, i === fr.images - 1 ? somme : debut + i * 0.02), m));
      const monte = couts.every((c, i) => i === 0 || c > couts[i - 1]!);
      expect(fr.bilan).toContain(monte ? 'il ne fait que monter' : 'puis remonte');
      expect(en.bilan).toContain(monte ? 'it only rises' : 'then climbs back');
      const bas = Math.min(...couts).toFixed(1);
      expect(en.bilan).toContain(`${bas} cents`);
      expect(fr.bilan).toContain(`${bas.replace('.', ',')} centimes`);
      for (let i = 0; i < fr.images; i++) {
        expect(`${fr.instant(i)}${en.instant(i)}`).not.toMatch(/NaN|Infinity|undefined|−/);
        expect(en.instant(i)).toContain(`${b}.0 °C at noon`);
        if (estTableau(fr.dessin(i))) throw new Error('graphique attendu');
      }
    }
  });
  it('la question, l’essai et l’explication', () => {
    const r = calcul(18, 40);
    expect(r.instant(0)).toContain('44,6');
    expect(r.instant(15)).toContain('Nuit : 0,74 kW ; matin : 0,37 kW. Coût : 38,3');
    expect(r.instant(r.images - 1)).toContain('76,7');
    expect(calcul(18, 10).bilan).toContain('il ne fait que monter');
    expect(valeursInitiales(d)).not.toEqual(d.prediction.essai);
  });
});
