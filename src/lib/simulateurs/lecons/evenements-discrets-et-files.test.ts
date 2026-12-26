import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/evenements-discrets-et-files.json';
import definitions, { ARRIVEES, CLIENTS, erlang, GRAINES, GUICHETS, simuler } from './evenements-discrets-et-files';

const d = definitions['guichets-et-attente']!;

describe('la file, comparée à Python', () => {
  it.each(python.simulateur)('%d client/min, %d guichet(s) : même attente moyenne', (lam, c, attente) => {
    expect(simuler(lam!, c!, 2026, 3000, 100).fin).toBeCloseTo(attente!, 5);
  });
  it('formule d’Erlang C : Python, puis le tableau du cours d’Adan et Resing à 90 %', () => {
    for (const [c, attendre, attente] of python.erlang_table) {
      const e = erlang(c!, 0.9);
      expect(e.attendre).toBeCloseTo(attendre!, 2);
      expect(Math.abs(e.attente - attente!)).toBeLessThan(0.0051);
    }
    const adan: [number, number][] = [[1, 9], [2, 4.26], [5, 1.53], [10, 0.67], [20, 0.28]];
    for (const [c, attente] of adan) expect(Math.abs(erlang(c, 0.9).attente - attente)).toBeLessThan(0.01);
  });
  it('un guichet : la formule redonne ρ/(1 − ρ)', () => {
    for (const rho of [0.5, 0.8, 0.9, 0.95, 0.99]) expect(erlang(1, rho).attente).toBeCloseTo(rho / (1 - rho), 9);
  });
});

describe('ce que dit le simulateur', () => {
  const attentes = (lam: number, c: number) => GRAINES.map((g) => simuler(lam, c, g).fin);
  it('les nombres de l’explication, avec les trois graines', () => {
    const [un, deux] = [attentes(0.95, 1), attentes(1.9, 2)];
    expect([Math.min(...un), Math.max(...un)].map(Math.round)).toEqual([17, 21]);
    expect([Math.min(...deux), Math.max(...deux)].map(Math.round)).toEqual([8, 10]);
    expect(erlang(1, 0.95).attente).toBeCloseTo(19, 9);
    for (const v of attentes(0.8, 1)) expect(Math.abs(v - 4)).toBeLessThan(0.2);
    expect(d.prediction.explication.fr).toContain('de 17 à 21 min');
    expect(d.prediction.explication.fr).toContain('de 8 à 10 min');
  });
  it('au départ, la réponse n’est pas donnée', () => {
    const v = valeursInitiales(d);
    expect(v).toMatchObject({ arrivees: 0.8, guichets: 1 });
    expect(d.calculer(v, 'fr').bilan).not.toContain('19');
  });
  it('tous les réglages : texte juste, points dans le graphique, calcul rapide', () => {
    simuler(0.8, 1, 2026); // Premier passage, pour chauffer.
    for (const arrivees of ARRIVEES) for (const guichets of GUICHETS) for (const graine of GRAINES) {
      const r = d.calculer({ arrivees, guichets, graine }, 'fr'), g = r.dessin(0);
      // Le meilleur de cinq essais : un poste chargé ralentit un essai, rarement les cinq.
      const durees = Array.from({ length: 5 }, () => { const debut = performance.now(); d.calculer({ arrivees, guichets, graine }, 'fr').dessin(0); return performance.now() - debut; });
      expect(Math.min(...durees)).toBeLessThan(200);
      const stable = arrivees < guichets;
      expect(r.bilan.includes('La théorie prévoit')).toBe(stable);
      expect(r.bilan.includes('la file s’allonge sans fin')).toBe(!stable);
      // Le texte de la file sans fin parle « du guichet » : il ne sert qu’avec un seul.
      if (!stable) expect(guichets).toBe(1);
      if (estTableau(g)) throw new Error('graphique attendu');
      expect(g.series.length).toBe(stable ? 2 : 1);
      for (const s of g.series) for (const q of s.points) expect(q.x >= 0 && q.x <= CLIENTS / 1000 && q.y >= 0 && q.y <= g.y.max).toBe(true);
    }
  });
});

describe('nombres des cartes', () => {
  it('cinq clients à la main', () => {
    expect(python.main).toMatchObject({ debut: [1, 3, 6, 7, 9], fin: [3, 6, 7, 9, 10], attente: [0, 1, 2, 2, 0], total: [2, 4, 3, 4, 1], aire10: 14, aire6: 9 });
  });
  it('M/M/1 : quantiles, par la loi de l’attente', () => {
    const seuil = (rho: number, p: number) => Math.log(rho / p) / (1 - rho);
    expect([0.5, 0.1, 0.01].map((p) => Number(seuil(0.8, p).toFixed(1)))).toEqual([2.4, 10.4, 21.9]);
    expect(Math.round(seuil(0.95, 0.1))).toBe(45);
    expect(0.8 * Math.exp(-1)).toBeCloseTo(0.29, 2);
  });
  it('plusieurs guichets, et le guichet deux fois plus rapide', () => {
    const { attendre, attente } = erlang(2, 0.8);
    expect([attendre, attente].map((v) => v.toFixed(3))).toEqual(['0.711', '1.778']);
    expect(erlang(4, 0.8).attente).toBeCloseTo(0.75, 2);
    expect(0.8 / 0.2 / 2).toBeCloseTo(2, 12);
    // La file la plus courte : par l’essai, puis par la chaîne de Markov.
    expect(python.courte).toEqual([1.94, 1.956]);
  });
  it('près du mur : 2 % d’arrivées en plus, un service 10 % plus court', () => {
    const w = (rho: number) => rho / (1 - rho);
    expect([w(0.816).toFixed(1), Math.round(w(0.969)), (w(0.855) * 0.9).toFixed(1)]).toEqual(['4.4', 31, '5.3']);
  });
  it('longues séries : clients indépendants équivalents, clients nécessaires', () => {
    const [v80, v95] = [0.8, 0.95].map((r) => python.longue.find((l) => l[0] === r)!) as [number[], number[]];
    expect([v80[1], v80[2], v95[1], v95[2]]).toEqual([24, 1976, 399, 607601]);
    expect(Math.round(1e5 / v80[3]! / 100)).toBe(12);
    expect(Math.round(1e5 / v95[3]!)).toBe(66);
    expect(Math.round(Math.sqrt(v80[3]!))).toBe(9);
    expect(python.longue.map((l) => l[4])).toEqual([45000, 190000, 681000, 2586000]);
    expect(Math.round(2586000 / 190000)).toBe(14);
    expect(2.6e6 / 0.95 / 1440 / 365).toBeGreaterThan(5);
  });
  it('variance longue : la formule de la carte, contre le calcul en fractions, puis contre la simulation', () => {
    const formule = (r: number) => (r * (2 + 5 * r - 4 * r ** 2 + r ** 3)) / (1 - r) ** 4;
    for (const [r, , exacte] of python.longue) expect(formule(r!) / exacte!).toBeCloseTo(1, 8);
    expect(python.longue_mesuree.map((l) => l[3])).toEqual([1970]);
    // Écart de moins de trois erreurs types.
    for (const [r, , , mesure, erreur] of python.longue_mesuree) expect(Math.abs(mesure! / formule(r!) - 1)).toBeLessThan((3 * erreur!) / 100);
  });
  it('marges : exactes pour 100 000 clients, puis tirées de 20 séries ; séries trop courtes', () => {
    expect([24, 1976].map((v) => Number((1.96 * Math.sqrt(v / 1e5)).toFixed(2)))).toEqual([0.03, 0.28]);
    expect(python.marges).toEqual([0.03, 0.28, 0.2, 0.28, 0.39]);
    expect([0.14, 0.94].map((p) => Math.round(196 * Math.sqrt((p * (1 - p)) / 200)))).toEqual([5, 3]);
    expect(python.courtes[4]).toBeLessThan(94);
    expect(python.courtes[5]).toBeGreaterThan(2);
  });
  it('vérifier une loi : seuils du second contrôle, rejets à tort', () => {
    expect(python.longs200).toEqual([10.5, 16.5]);
    expect(python.rejets).toBe(7);
  });
  it('chauffe, journée, couverture, comparaison, durée finie', () => {
    expect(python.pilote['0.8'].slice(0, 4)).toEqual([2.87, 3.73, 4.18, 3.83]);
    const p95 = python.pilote['0.95'], moyenne = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
    expect(moyenne(p95.slice(15, 20))).toBeGreaterThan(moyenne(p95.slice(10, 15)) + 1);
    expect(python.journee).toEqual([[0.8, 3.8, 2, 6], [0.95, 10.7, 4.3, 19.8]]);
    expect(python.couverture.map((l) => l.slice(3).map((v) => Math.round(v)))).toEqual([[19, 97], [13, 76], [16, 89]]);
    expect(python.deux).toMatchObject({ rho: 0.79, ecart_sans: 0.19 });
    expect(python.fini.at(-1)!.slice(0, 3)).toEqual([48000, 3.62, 3.62]);
    expect(python.v200).toEqual([0.87, 1.15]);
  });
});
