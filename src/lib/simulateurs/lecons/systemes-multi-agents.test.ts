import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/systemes-multi-agents.json';
import { generateur } from './hasard-et-lois';
import definitions, { avancer, BOUCHON, DENSITES, GRAINES, mesurer, RALENTIR, rangee, rouler } from './systemes-multi-agents';

const d = definitions['route-en-cercle']!;

describe('l’automate, comparé à Python', () => {
  it.each(python.simulateur)('$d voitures par km, p = $p, graine $graine : mêmes voitures, une à une', (r) => {
    const m = mesurer(r.d, r.p, r.graine), fin = m.film.at(-1)!;
    expect([m.arretees, m.chemin]).toEqual([r.arretees, r.chemin]);
    expect(fin.x.slice(0, 5)).toEqual(r.x);
    expect(fin.v.slice(0, 5)).toEqual(r.v);
  });
  it('l’exemple fait à la main : A ralentit, B freine, C avance', () => {
    const tirages = [0, 1, 1];
    const e = avancer({ x: [0, 4, 6], v: [2, 3, 1] }, 0.3, () => tirages.shift()!, 100);
    expect(e).toEqual({ x: [2, 5, 8], v: [2, 1, 2] });
  });
  it('jamais deux voitures dans une case, et l’ordre du cercle est gardé', () => {
    for (const p of RALENTIR) for (const e of rouler(120, p, 2026, 300)) {
      expect(new Set(e.x).size).toBe(120);
      const tours = e.x.filter((x, i) => e.x[(i + 1) % 120]! < x).length;
      expect(tours).toBe(1);
    }
  });
  it('sans hasard : débit min(5ρ, 1 − ρ) exact, et aucun arrêt depuis le départ régulier', () => {
    for (const parKm of DENSITES) {
      const m = mesurer(parKm, 0, 2026), rho = m.N / 400;
      expect(m.chemin / (400 * 120)).toBeCloseTo(Math.min(5 * rho, 1 - rho), 12);
      expect(Math.max(...rouler(m.N, 0, 2026, 720).map((e) => rangee(e.v)))).toBe(0);
    }
  });
  it('rangée de voitures arrêtées, même à cheval sur la fin du tableau', () => {
    expect([rangee([0, 0, 1, 0]), rangee([1, 0, 2, 0]), rangee([0, 0]), rangee([3, 1])]).toEqual([3, 1, 2, 0]);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de l’explication, avec les trois graines', () => {
    const vingt = GRAINES.map((g) => mesurer(20, 0.3, g)), parts = vingt.map((m) => Math.round(m.part)), suites = vingt.map((m) => m.suite);
    expect([Math.min(...parts), Math.max(...parts)]).toEqual([18, 20]);
    expect([Math.min(...suites), Math.max(...suites)]).toEqual([6, 15]);
    expect(d.prediction.explication.fr).toContain('18 à 20 %');
    expect(d.prediction.explication.fr).toContain('6 à 15 voitures');
    for (const g of GRAINES) {
      expect(mesurer(10, 0.3, g).arretees).toBe(0);
      expect(mesurer(40, 0.3, g).suite).toBeGreaterThanOrEqual(BOUCHON);
    }
    expect(Math.floor(1000 / 7.5 / 6)).toBe(22);
  });
  it('au départ, la réponse n’est pas donnée', () => {
    const v = valeursInitiales(d);
    expect(v).toMatchObject({ densite: 40, p: 0 });
    expect(d.calculer(v, 'fr').bilan).toContain('Aucune voiture ne s’est arrêtée');
  });
  it('tous les réglages : verdict juste, points dans le graphique, calcul rapide', () => {
    mesurer(40, 0.3, 2026); // Premier passage, pour chauffer.
    for (const densite of DENSITES) for (const p of RALENTIR) for (const graine of GRAINES) {
      const debut = performance.now(), r = d.calculer({ densite, p, graine }, 'fr'), g = r.dessin(0);
      expect(performance.now() - debut).toBeLessThan(200);
      const { suite, arretees } = mesurer(densite, p, graine);
      expect(r.bilan.includes('Il y a eu un bouchon')).toBe(suite >= BOUCHON);
      expect(r.bilan.includes('Aucune voiture ne s’est arrêtée')).toBe(arretees === 0);
      if (estTableau(g)) throw new Error('graphique attendu');
      const arrets = g.series.at(-1)!.points.length;
      expect(arrets > 0).toBe(arretees > 0);
      if (arretees < 300) expect(arrets).toBe(arretees);
      for (const s of g.series) for (const q of s.points) expect(q.x >= 0 && q.x <= 3 && q.y >= 0 && q.y <= 120).toBe(true);
    }
  });
  it('le premier bouchon de la figure, graine 2026, à la 38ᵉ seconde', () => {
    expect(rouler(60, 0.3, 2026, 60).findIndex((e) => rangee(e.v) >= BOUCHON) + 1).toBe(38);
  });
  it('une voiture seule roule à 4,7 cases par seconde', () => {
    const h = generateur(2026);
    let e = { x: [0], v: [5] }, s = 0;
    // Une voiture seule sur le cercle voit 399 cases vides.
    for (let t = 0; t < 100000; t++) s += (e = avancer(e, 0.3, h)).v[0]!;
    expect(Math.abs(s / 100000 - 4.7)).toBeLessThan(0.01);
  });
});

describe('nombres des cartes', () => {
  const A = (rho: number) => python.A.find(([r]) => r === rho)!, B = (rho: number) => python.B.find(([r]) => r === rho)!;
  it('sans hasard', () => {
    expect(python.sans_hasard).toBe(true);
    expect(python.dissoudre).toEqual([[30, 29, 0], [60, 59, 0], [90, 1000, 29]]);
    expect(python.une_cellule).toEqual([0.227, 0.226]);
  });
  it('sans hasard, départs tirés au sort : le nombre d’arrêts n’augmente plus, aucun bouchon ne naît', () => {
    for (const e of python.depart_tire) expect([e.hausse, e.nait]).toEqual([false, false]);
    // Des bouchons du départ restent quand la place manque.
    expect(python.depart_tire.at(-1)!.fin).toBeGreaterThan(0);
  });
  it('diagramme fondamental, naissance et survie', () => {
    expect([0.075, 0.1, 0.105, 0.1125, 0.13, 0.15, 0.225, 0.3].map((r) => A(r)[1])).toEqual([1261, 1647, 1698, 1680, 1676, 1644, 1537, 1420]);
    expect(Math.max(...python.A.map((l) => l[1]!))).toBe(1698);
    // Le sommet est à 14 par km avec les trois graines, et 15 en est à moins de 2 %.
    const [quatorze, quinze] = python.sommet.map((l) => l.slice(1)) as [number[], number[]];
    quatorze.forEach((q, i) => (expect(q).toBeGreaterThan(quinze[i]!), expect(Math.round(q / 100)).toBe(17), expect(Math.round(quinze[i]! / 10)).toBeGreaterThanOrEqual(168), expect(quinze[i]! / q).toBeGreaterThan(0.98)));
    expect([A(0.075)[2], A(0.15)[2]]).toEqual([0, 18.5]);
    expect(python.naissance).toEqual([[10, 0, null, 0], [15, 99, 324, 11], [20, 100, 28, 87.2]]);
    for (const [q] of python.sortie) (expect(Math.round(q! / 100)).toBe(17), expect(A(0.075)[1]!).toBeLessThan(q!));
    const [treize, quatorzeParKm] = python.passage.map((l) => l[1]! / 200) as [number, number];
    expect(treize > 0.15 && treize < 1 / 3).toBe(true);
    expect(quatorzeParKm > 0.6 && quatorzeParKm < 0.95).toBe(true);
    expect(python.longue).toEqual([5, 13]);
    expect(python.definitions.map((l) => l[1])).toEqual([[0, 0, 0], [100, 100, 100]]);
    expect((python.definitions[1]![2] as number[])[1]).toBe(87.2);
    expect((python.definitions[1]![2] as number[])[2]!).toBeLessThan(50);
    // Règle B : le sommet dépasse la sortie d’un bouchon, pour chaque graine.
    expect(Math.min(...python.sommet_B)).toBeGreaterThan(Math.max(...python.sortie_B));
    const moyenne = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
    expect([moyenne(python.sommet_B), moyenne(python.sortie_B), moyenne(quinze)].map((q) => Math.round(q / 10) * 10)).toEqual([1820, 1770, 1680]);
    expect(20 * 4.7 * 27).toBeCloseTo(2538, 6);
  });
  it('onde de choc et barrière', () => {
    expect(python.onde).toEqual([-15, -12]);
    expect((0 - 1700) / (1000 / 7.5 - 14)).toBeCloseTo(-14.2, 1);
    expect(python.cordes).toEqual([[0.1, -21, -22], [0.3, -14, -14], [0.5, -10, -9]]);
    // Avant d’un bouchon plein : 0,7 case par seconde, soit 18,9 km/h.
    expect(0.7 * 27).toBeCloseTo(18.9, 12);
    for (const [, avant] of python.sortie) expect(avant).toBe(-19);
    expect(python.barriere.at(-1)).toEqual([180, 67.7, 0.9, 66, 69, 68.6]);
    for (const [, m, , , , e] of python.barriere) expect(Math.abs(e! - m! - 0.8)).toBeLessThan(0.3);
  });
  it('transitoire, taille, réplications, comparaison', () => {
    expect([python.regulier[0], python.tas[0], python.regulier[5], python.tas[5], python.regulier[6], python.tas[6]]).toEqual([6.7, 87.8, 18.6, 19.5, 18.4, 18.6]);
    expect(python.tailles.map((l) => l[1])).toEqual([16.1, 18.6, 18.7]);
    expect(python.repliques).toMatchObject({ moyenne: 18.5, naive: 0.19, couvre: 14 });
    expect(python.memes).toMatchObject({ q5: 1641, q4: 1606, rho: 0.21 });
    const [a, b] = python.routes as [number[], number[]], e = a.map((v, i) => b[i]! - v), m = e.reduce((s, v) => s + v, 0) / 20;
    expect(m).toBeCloseTo(-9.4, 1);
    expect((2.09 * Math.sqrt(e.reduce((s, v) => s + (v - m) ** 2, 0) / 19)) / Math.sqrt(20)).toBeCloseTo(0.44, 1);
    expect([Math.min(...a), Math.max(...a), Math.min(...b), Math.max(...b)]).toEqual([16.6, 20.4, 7.8, 11.1]);
  });
  it('deux règles, un même débit, à 3 % près environ', () => {
    for (const r of [0.075, 0.15, 0.225, 0.3]) expect(Math.abs(B(r)[1]! / A(r)[1]! - 1)).toBeLessThan(0.03);
    expect(Math.round(Math.max(...python.ecart_AB))).toBe(3);
    expect(B(0.15)[2]).toBe(28.9);
    expect(B(0.1125)[1]! / A(0.1125)[1]!).toBeGreaterThan(1.07);
    expect(python.anneau).toBe(11);
  });
});
