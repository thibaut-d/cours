import { describe, expect, it } from 'vitest';
import { dessiner, estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/hasard-et-lois.json';
import definitions, { aireNormale, detecteur, LOIS, poisson, tirages } from './hasard-et-lois';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);

describe('hasard et lois, comparé à Python', () => {
  it.each(python.tirages)('loi $loi, $n tirages : mêmes barres', ({ loi, n, comptes, moyenne, ecart }) => {
    const t = tirages(loi, n);
    expect(t.comptes).toEqual(comptes);
    expect(t.moyenne).toBeCloseTo(moyenne, 6);
    expect(t.ecart).toBeCloseTo(ecart, 6);
  });
  it.each(python.theorie)('loi $loi : probabilité de chaque barre', ({ loi, parts, ecart }) => {
    tirages(loi, 10).parts.forEach((p, i) => expect(p).toBeCloseTo(parts[i]!, 6));
    expect(LOIS[loi]!.ecart).toBeCloseTo(ecart, 6);
  });
  it.each(python.bayes)('pannes $base %, fausses alarmes $fausses %', ({ base, fausses, apres, silence }) => {
    expect(detecteur(base, fausses).apres).toBeCloseTo(apres, 8);
    expect(detecteur(base, fausses).silence).toBeCloseTo(silence, 8);
  });
});

describe('ce que disent les simulateurs', () => {
  it('les nombres des explications sont affichés', () => {
    const attente = calcul('tirages', { loi: 5, n: 1000 });
    expect(attente.instant(0)).toContain('Barre la plus haute : de 0,0 à 0,5 min, 33,5 %');
    expect(attente.bilan).toContain('Moyenne des tirages : 1,30 min ; en théorie, 1,25 min');
    const alarme = calcul('taux-de-base', { base: 2, fausses: 5 });
    expect(alarme.instant(0)).toContain('670 alarmes : 180 viennent d’une pompe en panne, 490 d’une pompe saine');
    expect(alarme.bilan).toContain('27 %');
    expect(calcul('taux-de-base', { base: 2, fausses: 1 }).bilan).toContain('65 %');
    const d = definitions['taux-de-base']!;
    expect(d.calculer(valeursInitiales(d), 'en').bilan).toContain('95%');
  });
  it('à 10 tirages, la barre isolée et les écarts types cités dans la leçon', () => {
    expect(calcul('tirages', { loi: 5, n: 10 }).instant(0)).toContain('Dernière : de 3,5 à 4,0 min, 20,0 %');
    expect(calcul('tirages', { loi: 1, n: 10 }).bilan).toContain('Écart type des tirages : 0,19 °C');
    expect(calcul('tirages', { loi: 1, n: 1000 }).bilan).toContain('Écart type des tirages : 0,21 °C');
    // Volet « forme d’une loi » : dans les cinq situations, un trou entre deux barres remplies, et une barre loin de son point.
    for (const loi of [1, 2, 3, 4, 5]) {
      const { comptes, parts } = tirages(loi, 10);
      expect(comptes.join('').replace(/^0+|0+$/g, '')).toContain('0');
      expect(Math.max(...comptes.map((c, i) => Math.abs(c / 10 - parts[i]!)))).toBeGreaterThan(0.15);
    }
  });
  it('les nombres de clients : graduations de 0, pluriel anglais', () => {
    for (const loi of [3, 4]) for (const langue of ['fr', 'en'] as const) {
      const svg = dessiner(calcul('tirages', { loi, n: 1000 }, langue).dessin(0), langue);
      expect(svg).toContain('>0</text>');
      expect(svg).toContain('>1</text>');
      expect(svg).not.toMatch(/>[−-]\d/);
    }
    expect(calcul('tirages', { loi: 3, n: 10 }, 'en').instant(0)).toContain('0 customers, 20.0%');
    expect(calcul('tirages', { loi: 4, n: 10 }, 'en').instant(0)).toContain('1 customer, 20.0%');
    expect(calcul('tirages', { loi: 3, n: 10 }).instant(0)).toContain('0 client, 20,0 %');
  });
  it('les attentes descendent, à 1 000 tirages comme en théorie', () => {
    const { comptes, parts } = tirages(5, 1000);
    expect(comptes[0]).toBe(Math.max(...comptes));
    parts.slice(1).forEach((p, i) => expect(p).toBeLessThan(parts[i]!));
  });
  it('aucune barre ne sort du graphique', () => {
    for (const loi of [1, 2, 3, 4, 5]) for (const n of [10, 100, 1000, 10000]) {
      const vue = calcul('tirages', { loi, n }).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const p of s.points) expect(p.y).toBeLessThanOrEqual(vue.y.max + 1e-9);
    }
  });
  it('les probabilités font 1 au total', () => {
    expect(aireNormale(18, 22)).toBeCloseTo(1, 9);
    expect(Array.from({ length: 40 }, (_, k) => poisson(4, k)).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
  });
});
