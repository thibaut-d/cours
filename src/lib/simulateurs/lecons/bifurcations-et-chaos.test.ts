import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/bifurcations-et-chaos.json';
import definitions, { deuxDeparts, ecart, H, logistique, lorenz, rk4 } from './bifurcations-et-chaos';

const d = definitions['deux-departs-voisins']!;
const RHO = d.reglages['rho']!.choix.map((c) => c.valeur);
const ECARTS = d.reglages['ecart']!.choix.map((c) => c.valeur);
const calcul = (rho: number, e: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ rho, ecart: e }, langue);

describe('séparations, comparées à Python', () => {
  it.each(python.lorenz.simulateur)('ρ = $rho, écart $d0', ({ rho, d0, pas }) => {
    const { separation } = deuxDeparts(rho, d0);
    if (pas < 0) expect(separation).toBe(-1);
    else expect(Math.abs(separation - pas)).toBeLessThanOrEqual(1);
  });
  it('tous les réglages y sont', () => {
    expect(python.lorenz.simulateur.map((s) => [s.rho, s.d0])).toEqual(RHO.flatMap((r) => ECARTS.map((e) => [r, e])));
  });
});

describe('nombres des cartes, venus du script de référence', () => {
  it('la lame : pli, bascules, périodes, fourche', () => {
    expect(python.lame.pli).toEqual([2.89, 96.2]);
    expect(python.lame.comptes).toEqual({ '0': 3, '-60': 3, '-96': 3, '-97': 1, '-120': 1 });
    expect(python.lame.bascule).toEqual([-96.3, 96.3]);
    expect(python.lame.arrivee).toEqual([-5.78, -5.78]);
    expect(python.lame.periodes).toEqual([0.63, 0.84, 1.37]);
    expect(python.lame.fourche).toEqual([1, 2, 5]);
    expect(python.lame.fourcheLacher).toEqual([0, 1, 2]);
    expect(python.lame.fourchePoussee).toEqual([1, 1, 3]);
  });
  it('le cycle : même taille depuis deux départs, naissance douce ou brutale', () => {
    expect(python.vent.simule).toEqual([[-0.3, 0, 0], [0.3, 2, 2], [1.2, 4, 4], [10, 12.5, 12.5]]);
    expect(python.vent.formule).toEqual([[0.3, 2], [1.2, 4], [10, 11.5]]);
    expect(python.vent.brutal).toEqual([[-0.05, 0.5, 0], [-0.05, 1.5, 2.3], [0.02, 0.5, 2.5], [-0.13, 3, 0]]);
    expect([python.vent.bilan, python.vent.pliCycles]).toEqual([[0.87, 2.29], -0.1125]);
  });
  it('la suite logistique : périodes, valeurs, exposants, lenteur à r = 3', () => {
    const l = python.logistique;
    expect(l.periodes).toEqual({ '2.8': 1, '3.2': 2, '3.5': 4, '3.55': 8, '3.83': 3, '3.9': 0 });
    expect(l.cycles['3.2']).toEqual([0.513, 0.799]);
    expect(l.cycles['3.5']).toEqual([0.383, 0.501, 0.827, 0.875]);
    expect(l.cycles['3.83']).toEqual([0.156, 0.505, 0.957]);
    expect(l.lyapunov).toEqual({ '2.8': -0.2, '3.2': -0.9, '3.5': -0.9, '3.83': -0.4, '3.9': 0.5, '4.0': 0.7 });
    expect(l.lenteur.filter(([r]) => r === 3)).toEqual([[3, 20, 0.043], [3, 100, 0.0219], [3, 1000, 0.0073]]);
    expect([l.separation, l.separationsAutres, l.plusLong]).toEqual([21, 18, [43, 0.425]]);
    expect(l.ensuite).toEqual([true, true, true]);
    expect(l.euler).toEqual({ '0.5': 1, '2.3': 2, '2.7': 0 });
    expect(logistique(3.5, 0.2, 4, 5000).map((x) => Number(x.toFixed(3))).sort()).toEqual(l.cycles['3.5']);
  });
  it('Lorenz : horizons, trois erreurs, exposant, moyennes', () => {
    const l = python.lorenz;
    expect(l.horizons).toEqual([[1e-4, 11, 12], [1e-6, 16, 17], [1e-8, 21, 22]]);
    expect(l.decalage).toEqual([true, true, true]);
    expect(l.plage4).toEqual([true, true]);
    expect(l.avantFormule).toEqual([true, true]);
    expect(l.gainParDix).toBe(2.5);
    expect(l.erreurs).toEqual([true, 12, true]);
    expect(l.exposantCourt).toEqual([true, true]);
    expect(l.exposantLong).toEqual([0.9, true]);
    expect(l.moyenneEntre23et24).toEqual([true, true]);
    expect([l.finDispersee, l.borne]).toEqual([true, true]);
    expect(l.partHaute).toEqual([12, true]);
    expect(l.partDroite).toEqual([true, true]);
    expect(l.calme20).toEqual([true, true]);
    expect(l.agite20).toEqual([true, true]);
  });
});

describe('ce que montre le simulateur', () => {
  it('un état à l’équilibre de Lorenz ne bouge pas', () => {
    const c = Math.sqrt((8 / 3) * 27);
    expect(ecart(rk4(lorenz(28), [c, c, 27], H), [c, c, 27])).toBeLessThan(1e-12);
  });
  it('le texte dit « séparés » exactement quand l’écart a atteint 5', () => {
    for (const rho of RHO) for (const e of ECARTS) {
      const { a, b, separation } = deuxDeparts(rho, e);
      const r = calcul(rho, e);
      const premier = a.findIndex((u, i) => ecart(u, b[i]!) >= 5);
      expect(premier).toBe(separation);
      for (let i = 0; i < r.images; i++) expect(r.instant(i).includes('Pas encore')).toBe(premier < 0 || i * 20 < premier);
    }
  });
  it('le dessin reste dans son cadre et le texte existe, à tous les réglages', () => {
    for (const rho of RHO) for (const e of ECARTS) for (const l of ['fr', 'en'] as const) {
      const r = calcul(rho, e, l);
      expect(r.images).toBe(101);
      for (let i = 0; i < r.images; i += 10) {
        const vue = r.dessin(i);
        if (estTableau(vue)) throw new Error('graphique attendu');
        expect(vue.series.every((s) => s.points.every((q) => Math.abs(q.x) <= 30 && q.y >= 0 && q.y <= 60))).toBe(true);
      }
      expect(r.bilan + r.instant(100)).not.toMatch(/NaN|Infinity|undefined/);
    }
  });
  it('la question, l’essai et l’explication', () => {
    expect(valeursInitiales(d)).toEqual({ rho: 28, ecart: 0.001 });
    expect(calcul(28, 0.001).bilan).toContain('t = 9,2');
    expect(calcul(28, 0.000001).bilan).toContain('t = 16,6');
    expect(calcul(28, 0.000001, 'en').bilan).toContain('t = 16.6');
    for (const rho of [10, 20]) for (const e of ECARTS) expect(calcul(rho, e).bilan).toContain('n’atteint jamais 5');
  });
});
