import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/operateurs-neuronaux.json';
import definitions, { arrivee, depart, erreur, fno, poids, solveur } from './operateurs-neuronaux';

const sim = definitions['vagues-hors-du-domaine']!;
const net = (t: string) => t.replace(/[\u00a0\u202f]/g, ' ');

describe('calculs comparés à Python', () => {
  it('le petit FNO a bien 6 457 réglages', () => expect(poids().length).toBe(python.reglages.petit));
  it.each(python.simulateur)('$A cm/s, $K modes', (cas) => {
    const vrai = arrivee(cas.K, cas.A), calcul = fno(depart(cas.K, cas.A));
    [0, 20, 45].forEach((j, i) => {
      expect(Math.abs(vrai[j]! - cas.vrai[i]!)).toBeLessThan(0.006);
      expect(Math.abs(calcul[j]! - cas.reseau[i]!)).toBeLessThan(0.006);
    });
    expect(Math.abs(100 * erreur(calcul, vrai) - cas.erreur)).toBeLessThan(0.06);
  });
  it('sans termes de transport, une très petite vague ne fait que diffuser', () => {
    const u = Array.from({ length: 64 }, (_, j) => 1e-4 * Math.sin((2 * Math.PI * j) / 64)), fin = solveur(u);
    expect(fin[16]! / u[16]!).toBeCloseTo(Math.exp(-1e-3 * (2 * Math.PI) ** 2 * 3), 5);
  });
  it('décaler l’entrée décale la réponse du réseau', () => {
    const u = depart(4, 10), a = fno([...u.slice(5), ...u.slice(0, 5)]), b = fno(u);
    a.forEach((x, j) => expect(x).toBeCloseTo(b[(j + 5) % 64]!, 9));
  });
  it('les mêmes réglages donnent la même réponse sur 64 et 256 points', () => {
    const a = fno(depart(4, 5)), b = fno(depart(4, 5, 256));
    a.forEach((x, j) => expect(Math.abs(x - b[4 * j]!)).toBeLessThan(0.01));
  });
});

describe('ce que dit le simulateur', () => {
  it('au départ, rien ne donne la réponse', () => {
    const vue = sim.calculer(valeursInitiales(sim), 'fr');
    expect(net(vue.bilan)).toBe('Le réseau se trompe de 0,8 %, soit 0,01 cm/s d’écart typique. Cette vague est dans la famille apprise.');
    expect(vue.bilan + vue.instant(0)).not.toMatch(/22/);
  });
  it('les nombres de l’explication sont affichés', () => {
    const { essai, explication, bonne } = sim.prediction;
    expect(bonne).toBe(2);
    for (const [reglages, fr, en] of [[essai, '22,3', '22.3'], [{ A: 20, K: 4 }, '34,4', '34.4']] as const) {
      expect(sim.calculer(reglages, 'fr').bilan).toContain(fr);
      expect(sim.calculer(reglages, 'en').bilan).toContain(en);
      expect(explication.fr).toContain(fr);
      expect(explication.en).toContain(en);
    }
  });
  it('à tous les réglages : tracé dans le cadre, domaine bien nommé', () => {
    for (const A of [5, 10, 15, 20]) for (const K of [2, 4, 8, 12]) {
      const r = sim.calculer({ A, K }, 'fr'), vue = r.dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const p of s.points) expect(Math.abs(p.y)).toBeLessThanOrEqual(A + 1e-9);
      expect(r.bilan.includes('hors de')).toBe(A > 10 || K > 4);
      expect(r.bilan).not.toMatch(/NaN|undefined/);
    }
  });
  it('répond en moins de 50 ms une fois lancé', () => {
    sim.calculer({ A: 20, K: 12 }, 'fr');
    const chrono = () => { const t = performance.now(); sim.calculer({ A: 20, K: 12 }, 'fr'); return performance.now() - t; };
    let duree = chrono(); // sur un poste saturé, on recommence : c’est le calcul qu’on mesure, pas l’attente
    for (let essai = 0; duree >= 50 && essai < 30; essai++) duree = Math.min(duree, chrono());
    expect(duree).toBeLessThan(50);
  });
});

describe('les nombres de la leçon viennent des calculs', () => {
  const lire = (f: string) => readFileSync(`contenu/superieur/simulation/operateurs-neuronaux/${f}`, 'utf8').replace(/\s+/g, ' ');
  const fr = lire('lecon.yaml'), en = lire('lecon.en.yaml'), { duel, petit, dix_mille_vagues: grand } = python.releve;
  const bornes = (l: number[], d: number) => [Math.min(...l), Math.max(...l)].map((v) => v.toFixed(d)) as [string, string];
  it.each([[duel.DON.mediane, 1], [duel.noy.mediane, 1], [duel.FNO.mediane, 2], [duel.FNO['20_cm_s'], 0], [petit.regimes['5-8'], 0], [petit.regimes['20-4'], 0], [petit.modes_hauts_front['64'], 0], [petit.modes_hauts_front['64, 8 modes'], 0], [grand.FNO.sur_99, 1], [grand.FNO.pire, 0], [grand.noy.pire, 0], [grand.DON.sur_99, 0], [grand.DON.pire, 0]] as [number[], number][])('étendue %#', (l, d) => {
    const [a, b] = bornes(l, d);
    expect(fr).toContain(`${a} à ${b} %`.replaceAll('.', ','));
    expect(en).toMatch(new RegExp(`${a} to ${b}%`.replaceAll('.', '\\.')));
  });
  it('coûts et formes', () => {
    expect(Math.round(python.couts.seuil / 1000)).toBe(25);
    expect(Object.values(python.couts.seuil_selon_appels_par_tour).map((n) => Math.round(n / 1000))).toEqual([17, 25, 34]);
    expect(python.probleme_lineaire).toEqual({ '4_modes': 0, '8_modes': 2.1 });
    expect(python.noyau_sans_copies.map(Math.round)).toEqual([9, 10, 10, 10, 10]);
    expect(python.solveur_mille_vagues_neuves[0]).toBe(0.15);
    expect(python.solveur_mille_vagues_neuves[2]).toBeCloseTo(3.5, 1);
    expect(Math.round(python.couts.reseau / python.couts.bon)).toBe(23);
    expect(Math.round(python.couts.fin / python.couts.reseau)).toBe(50);
    for (const v of [python.formes['9'], python.formes['25'], python.solveurs[2]!.erreur[0]!]) expect(fr).toContain(`${v} %`.replace('.', ','));
  });
});
