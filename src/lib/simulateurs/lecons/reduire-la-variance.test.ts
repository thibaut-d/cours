import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/reduire-la-variance.json';
import definitions, { bande, CONTROLE, detaille, entrees, estimations, HASARD, inverseNormale, LATIN, OPPOSES, PROBLEMES, simple, SOBOL, sobol } from './reduire-la-variance';

const d = definitions['bande-etroite']!;
const c = python.cartes;
const TECHNIQUES = [HASARD, OPPOSES, CONTROLE, LATIN, SOBOL];

describe('réduire la variance, comparé à Python', () => {
  it('modèle détaillé et modèle simple', () => {
    for (const [G, Td, Q, y, m] of python.modele) {
      expect(detaille(G!, Td!, Q!)).toBeCloseTo(y!, 5);
      expect(simple(G!, Td!, Q!)).toBeCloseTo(m!, 5);
    }
    // Autre calcul, pas de 36 s : le pas d’une heure ne change la facture que de quelques centimes.
    expect(Math.abs(detaille(40, 5, 200) - python.fin)).toBeLessThan(0.03);
  });
  it('inverse de la loi normale et suite de Sobol', () => {
    expect(inverseNormale(0.975)).toBeCloseTo(1.959963984540054, 12);
    expect(inverseNormale(1e-9)).toBeCloseTo(-5.9978070150076865, 10);
    expect(inverseNormale(0.5)).toBe(0);
    expect(sobol(8).map((x) => x.map((v) => v / 2 ** 32))).toEqual([[0, 0, 0], [0.5, 0.5, 0.5], [0.75, 0.25, 0.25], [0.25, 0.75, 0.75], [0.375, 0.375, 0.625], [0.875, 0.875, 0.125], [0.625, 0.125, 0.875], [0.125, 0.625, 0.375]]);
  });
  it.each(python.simulateur)('problème $probleme, $n calculs : mêmes dispersions sur 600 essais', ({ probleme, n, ecarts }) => {
    TECHNIQUES.forEach((t, i) => {
      const e = bande(estimations(probleme, t, n, 600)).ecart;
      // Deux écarts types estimés, chacun à 3 % près environ (écart type) : on accepte 20 %.
      expect(Math.abs(e / ecarts[i]! - 1), `technique ${t}`).toBeLessThan(0.2);
    });
  });
});

describe('ce que dit le simulateur', () => {
  const bilan = (technique: number, l: 'fr' | 'en' = 'fr') => d.calculer({ probleme: 2, technique, n: 64 }, l).bilan;
  it('les nombres de l’explication', () => {
    const attendus = [[LATIN, '0,62'], [CONTROLE, '1,44'], [OPPOSES, '1,60'], [HASARD, '1,05']] as const;
    for (const [t, v] of attendus) {
      expect(bilan(t)).toContain(`Largeur de la bande : ${v} kWh`);
      expect(d.prediction.explication.fr).toContain(v);
      expect(d.prediction.explication.en).toContain(v.replace(',', '.'));
      expect(bilan(t, 'en')).toContain(`Width of the band: ${v.replace(',', '.')} kWh`);
    }
  });
  it('en mi-saison, l’hypercube latin gagne des trois à tous les budgets ; en janvier, les trois battent le hasard', () => {
    const e = (p: number, t: number, n: number) => bande(estimations(p, t, n)).ecart;
    for (const n of [16, 64, 256]) {
      expect(e(2, LATIN, n)).toBeLessThan(Math.min(e(2, OPPOSES, n), e(2, CONTROLE, n)));
      for (const t of [OPPOSES, CONTROLE, LATIN]) expect(e(1, t, n)).toBeLessThan(e(1, HASARD, n) / 3);
    }
  });
  it('avec 2 000 essais, hasard simple et variable de contrôle sont presque à égalité en mi-saison', () => {
    const l = [HASARD, CONTROLE].map((t) => 3.92 * bande(estimations(2, t, 64, 2000)).ecart);
    l.forEach((v, i) => expect(Math.abs(v / c.saison[i]! - 1)).toBeLessThan(0.1));
    expect(Math.abs(l[1]! / l[0]! - 1)).toBeLessThan(0.1);
    // b estimée sur les mêmes calculs : une petite perte, plus forte avec peu de calculs.
    expect(c.gain_b[1]![1]!).toBeLessThan(1);
    expect(c.gain_b[0]![1]!).toBeLessThan(c.gain_b[1]![1]!);
  });
  it('la réponse n’est pas donnée au départ, et tout tient dans le graphique', () => {
    const v = valeursInitiales(d);
    expect(d.calculer(v, 'fr').bilan).not.toContain('latin');
    for (const { valeur: probleme } of d.reglages['probleme']!.choix) for (const technique of TECHNIQUES) for (const { valeur: n } of d.reglages['n']!.choix) {
      const g = d.calculer({ probleme, technique, n }, 'fr').dessin(0);
      if (estTableau(g)) throw new Error('graphique attendu');
      for (const s of g.series) for (const p of s.points) expect(p.y >= g.y.min && p.y <= g.y.max).toBe(true);
    }
    expect(entrees([0.5, 0.5, 0.5], PROBLEMES[1]!)).toEqual([40, 5, 200]);
  });
});

describe('nombres des cartes', () => {
  it('gains de janvier', () => {
    expect([c.mu, c.s, c.rho_paire, c.gain_paire]).toEqual([62.1, 12.25, -0.9844, 64]);
    expect([c.rho, c.b, c.gain_controle]).toEqual([0.981, 0.812, 26.5]);
    expect(c.communs).toMatchObject({ A: 53.95, B: 57.04, ecart: -3.09, s: 0.79, separes: 16.1 });
    expect([c.communs.essai, c.communs.essai_separes]).toEqual([[-2.99, 0.14], [-5.5, 3.1]]);
    // Gains mesurés sur des tirages : bornes larges.
    const entre = (v: number, a: number, b: number) => (expect(v).toBeGreaterThanOrEqual(a), expect(v).toBeLessThanOrEqual(b));
    const g = Object.fromEntries(c.remplir.map(([n, , v]) => [n, v])) as Record<number, number>;
    entre(g[10]!, 21, 25); entre(g[25]!, 53, 62); entre(g[64]!, 95, 112); entre(g[100]!, 114, 127);
    entre(c.strates, 1.5, 1.8);
    expect(c.gain_100[0]!).toBeGreaterThan(100); // cent fois moins de calculs, intervalle compris
    entre(c.quatre[0]!, 0.155, 0.172); entre(c.quatre[1]!, 0.42, 0.49);
    expect([c.parts, c.additif, c.produit]).toEqual([[44, 39, 16], 99.4, 1]);
  });
  it('événement rare : bonne loi, loi trop étroite, région oubliée', () => {
    expect([c.p_rare, c.gain_rare]).toEqual([6.76, 400]);
    expect(c.largeurs.map((l) => l[1])).toEqual([94, 95, 91, 61]);
    expect(c.largeurs[3]![2]! + c.largeurs[3]![1]!).toBe(100); // tous les ratés sont trop bas
    expect(c.oubli).toEqual([[2.7, 0.3, 196], [4, 0.5, 181]]);
    expect(c.froid + c.chaud).toBeCloseTo(3.95, 10);
    // L’écart type des y double avec la loi trop étroite, pas avec la bonne.
    const [bon, etroit] = c.doubler;
    expect(Math.abs(bon![2]! / bon![1]! - 1)).toBeLessThan(0.05);
    expect(etroit![2]! / etroit![1]!).toBeGreaterThan(1.6);
    // Région oubliée : 1,5 fois plus large ne suffit pas, 3 fois suffit en général.
    expect(c.elargir.map((l) => l[0])).toEqual([1, 1.5, 2, 3]);
    expect(c.elargir[1]![2]!).toBeLessThan(10);
    expect(c.elargir[3]![2]!).toBeGreaterThan(75);
  });
  it('Sobol : 100 points font moins bien que 64 ; la réponse du chapitre 5', () => {
    const e = Object.fromEntries(c.sobol.map(([n, , v]) => [n, v])) as Record<number, number>;
    expect(e[100]!).toBeGreaterThan(e[64]!);
    expect(c.grand).toEqual([62.15, 0.24]);
    expect([c.un_latin, c.series]).toEqual([62.02, [62.19, 0.19]]);
    // Gain de Sobol : l’essai du programme (340) était chanceux.
    expect(c.gain_sobol).toBeGreaterThan(245);
    expect(c.gain_sobol).toBeLessThan(300);
    expect(c.couverture[0]!).toBeGreaterThanOrEqual(92);
    expect(c.couverture[1]!).toBeGreaterThanOrEqual(88);
    expect(c.couverture[1]!).toBeLessThan(95);
    expect(12.25 / Math.sqrt(100 * 120)).toBeLessThan(12.25 / Math.sqrt(10000));
  });
});
