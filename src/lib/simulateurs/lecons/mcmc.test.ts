import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/mcmc.json';
import definitions, { chaine, equivalents, GRILLE, lnF, TEMPS } from './mcmc';

const d = definitions['taille-du-saut']!;
const { deux, dix, modes, sauts, un } = python;

describe('Metropolis, comparé à Python', () => {
  it('coût d’un tirage indépendant : même table que le script', () => {
    expect(sauts.every((s) => s.stationnaire)).toBe(true);
    for (const s of sauts) expect(TEMPS[s.saut]! / s.temps).toBeCloseTo(1, 2);
  });
  it('la loi de la grille', () => {
    const [n, a, b] = [38000, 2, 40];
    const x = Array.from({ length: n }, (_, i) => a + ((i + 0.5) * (b - a)) / n);
    const p = x.map((t) => Math.exp(lnF(t) - lnF(10.1)));
    const total = p.reduce((s, v) => s + v, 0);
    const part = (h: number) => p.reduce((s, v, i) => s + (x[i]! < h ? v : 0), 0) / total;
    expect(p.reduce((s, v, i) => s + v * x[i]!, 0) / total).toBeCloseTo(un.moyenne, 2);
    expect(GRILLE.moyenne).toBe(un.moyenne);
    expect(part(GRILLE.bas)).toBeCloseTo(0.025, 3);
    expect(part(GRILLE.haut)).toBeCloseTo(0.975, 3);
  });
  it.each(sauts.map((s) => [s.saut, s.oui, s.temps] as const))('saut %d h : taux et coût sur de nombreuses chaînes', (saut, oui, temps) => {
    // Quarante chaînes, départs tirés de la loi elle-même (une longue chaîne bien réglée, un état sur 100).
    const departs = chaine(0.6, 10, 4100, 7).tau.filter((_, i) => i > 100 && i % 100 === 0);
    const l = departs.map((x, i) => chaine(saut, x, 2000, 100 + i));
    const taux = (100 * l.reduce((s, c) => s + c.oui.at(-1)!, 0)) / l.length / 2000;
    expect(Math.abs(taux - oui)).toBeLessThan(1.5);
    if (saut === 0.02) return; // chaînes trop courtes pour mesurer ce coût
    const moyennes = l.map((c) => c.tau.slice(1).reduce((a, b) => a + b, 0) / 2000);
    const cout = (2000 * moyennes.reduce((s, m) => s + (m - un.moyenne) ** 2, 0)) / l.length / un.ecart ** 2;
    // Une variance estimée sur 40 chaînes : 22 % d’écart type. On accepte un facteur 2.
    expect(cout / temps).toBeGreaterThan(0.5);
    expect(cout / temps).toBeLessThan(2);
  });
});

describe('ce que dit le simulateur', () => {
  const bilan = (saut: number, depart: number, l: 'fr' | 'en' = 'fr') => d.calculer({ saut, depart }, l).bilan;
  it('les nombres de l’explication s’affichent, dans les deux langues', () => {
    for (const [saut, n] of [[0.1, '26'], [3, '76'], [0.6, '220']] as const) {
      expect(bilan(saut, 10)).toContain(`environ ${n} tirages`);
      expect(bilan(saut, 10, 'en')).toContain(`about ${n} independent`);
      expect(d.prediction.explication.fr).toContain(n);
      expect(d.prediction.explication.en).toContain(n);
    }
    expect(equivalents(3)).toBeGreaterThan(equivalents(0.1));
  });
  it('« presque tous acceptés », « presque tous refusés », et la chaîne qui n’arrive pas', () => {
    expect(chaine(0.1, 10).oui[1000]).toBeGreaterThan(850);
    expect(chaine(3, 10).oui[1000]).toBeLessThan(150);
    expect(Math.min(...chaine(0.02, 16).tau)).toBeGreaterThan(GRILLE.haut);
  });
  it('au départ, le bilan ne donne pas la réponse ; tout tient dans le graphique', () => {
    const v = valeursInitiales(d);
    expect(v).not.toEqual(d.prediction.essai);
    for (const { valeur: saut } of d.reglages['saut']!.choix) for (const { valeur: depart } of d.reglages['depart']!.choix) {
      const r = d.calculer({ saut, depart }, 'fr');
      const g = r.dessin(r.images - 1);
      if (estTableau(g)) throw new Error('graphique attendu');
      for (const s of g.series) for (const p of s.points) expect(p.y >= g.y.min && p.y <= g.y.max).toBe(true);
      expect(r.instant(0)).toContain('Départ');
    }
  });
});

describe('ce que disent les cartes', () => {
  it('dix paramètres : les chaînes et la grille emboîtée, deux calculs séparés, s’accordent', () => {
    expect(dix.pente_ok).toBe(true);
    expect(dix.ecart_max).toBeLessThan(0.1);
    expect(dix.R_max).toBeLessThan(1.01);
    expect(dix.ne_min).toBeGreaterThan(400);
    expect(dix.bloque).toBe(0);
    expect(dix.dehors95[0]! < 4 && dix.dehors95[1]! > 4).toBe(true); // la vraie valeur, 4 °C
  });
  it('coûts : HMC au moins huit fois moins que Metropolis, avec ou sans la covariance', () => {
    const { metropolis, hmc, oriente, hmc_oriente } = dix.couts;
    expect(metropolis[0]! / hmc[0]!).toBeGreaterThan(8);
    expect(oriente[0]! / hmc_oriente[0]!).toBeGreaterThan(8);
    // Les nombres écrits sur la carte, à 20 % près.
    for (const [c, n] of [[metropolis, 700], [hmc, 45], [oriente, 40], [hmc_oriente, 4]] as const) expect(Math.abs(c[0]! / n - 1)).toBeLessThan(0.2);
  });
  it('deux paramètres : Gibbs lent comme le prévoit la formule', () => {
    expect(Math.abs(deux.gibbs / deux.theorie - 1)).toBeLessThan(0.2);
    expect(deux.droit[0]! / deux.biais[0]!).toBeGreaterThan(3);
    expect(Math.abs(deux.droit[0]! / 30 - 1)).toBeLessThan(0.2);
    expect(Math.abs(deux.biais[0]! / 8 - 1)).toBeLessThan(0.2);
    expect(deux.rho).toBe(-0.948);
  });
  it('deux bosses : diagnostics parfaits, moitié de la loi manquée', () => {
    expect(modes.part_haut).toBe(50);
    expect(modes.essais).toEqual([[1.58, 1, 1900, 100], [1.41, 15.11, 4, 75]]);
    expect(modes.hmc_bas).toBe(0);
    expect(modes.avec_1s).toBeGreaterThan(99.9);
  });
  it('entonnoir : bon taux, col presque jamais vu, et la règle refuse tous les groupes', () => {
    expect(Object.values(python.entonnoir)).toEqual([true, true, true, true]);
  });
  it('un seul paramètre : 12 % acceptés valent trois fois moins que le repère de 44 %', () => {
    expect(python.repere.oui).toBeCloseTo(44, 0);
    expect(sauts[3]!.temps / python.repere.temps).toBeCloseTo(3, 0);
    expect(sauts[2]!.temps / python.repere.temps).toBeCloseTo(1, 1);
  });
  it('refus oubliés et terme correctif', () => {
    expect(python.trois.sans_refus).toEqual([0.333, 0.333, 0.333]);
    expect(python.hastings.chaines).toEqual([python.hastings.grille, python.hastings.sans]);
  });
});
