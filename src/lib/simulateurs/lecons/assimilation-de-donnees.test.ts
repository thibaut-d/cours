import { describe, expect, it } from 'vitest';
import reference from '../references/assimilation-de-donnees.json';
import type { Dessin } from '../dessin.ts';
import definitions, { ASSIMILE, SUR_400, essai, normales } from './assimilation-de-donnees.ts';

const def = definitions['membres-et-mesures']!;
const membres = [3, 5, 10, 50];
const intervalles = [0.1, 0.2, 0.4];
const tirages = [1, 2, 3];

describe('membres et mesures', () => {
  it('reprend la table des 400 essais du script Python', () => {
    expect(SUR_400.map(([i, N, ...q]) => [Math.round(i * 100), N, ...q])).toEqual(reference.decrochage);
  });
  it('dessine les mêmes essais que Python, écrit autrement (au centième, à deux près)', () => {
    for (const [N, intervalle, attendus] of reference.simulateur as [number, number, number[]][])
      attendus.forEach((t, i) => expect(Math.abs(essai(N, intervalle, i + 1).decroche - t)).toBeLessThan(0.025));
  });
  it('garde les conclusions du duel et des remèdes', () => {
    const { duel, modeleFaux, sansPerturber, sansPerturberGonfle, racineCarree, membres: m, fenetre, seuils } = reference;
    const e = (d: { etendu: number[]; var4: number[]; var3: number[]; ensemble: number[] }) => [d.etendu[0]!, d.var4[0]!, d.var3[0]!, d.ensemble[0]!] as const;
    const [etendu, var4, var3, ens] = e(duel);
    for (const x of [etendu, var4]) expect(Math.abs(x - ens)).toBeLessThanOrEqual(0.15); // au coude à coude, à 4 et 20 lancers
    expect(var3).toBeGreaterThan(etendu + 0.5);
    expect(duel.regression[0]).toBeGreaterThan(var3);
    expect(e(modeleFaux.memesReglages)[3]).toBeGreaterThan(e(modeleFaux.memesReglages)[0] + 1);
    expect(sansPerturber[1]).toBe(48.5);
    expect(sansPerturberGonfle[1]).toBeLessThan(2);
    expect(racineCarree[0]![2]).toBeLessThan(m.find((l) => l[0] === 10)![2]!);
    expect(fenetre.map((l) => l[1]! > 2 * l[3]!)).toEqual([true, true, true]);
    for (let i = 0; i < 4; i++) { // même classement à tous les seuils
      const l = [seuils['20 membres'][i]!, seuils['10 membres'][i]!, seuils['20 sans perturber'][i]!, seuils['3 membres'][i]!];
      expect(l).toEqual([...l].sort((a, b) => a - b));
    }
  });
  it('garde l’essai 1 que l’explication raconte', () => {
    expect(essai(50, 0.1, 1).decroche).toBeLessThan(essai(10, 0.1, 1).decroche - 0.5);
  });
  it('tire des nombres normaux', () => {
    const g = normales(7);
    const l = Array.from({ length: 20000 }, g);
    const m = l.reduce((s, x) => s + x, 0) / l.length;
    expect(Math.abs(m)).toBeLessThan(0.03);
    expect(l.reduce((s, x) => s + (x - m) ** 2, 0) / l.length).toBeCloseTo(1, 1);
  });
  it('répond juste : 50 membres ne tiennent pas visiblement plus que 10', () => {
    const med = (N: number, i: number) => SUR_400.find((l) => l[0] === i && l[1] === N)![3];
    expect(Math.abs(med(50, 0.1) - med(10, 0.1))).toBeLessThan(0.2);
    expect(med(3, 0.1)).toBeLessThan(med(10, 0.1));
    expect(med(10, 0.4)).toBeLessThan(med(10, 0.2));
    expect(def.prediction.bonne).toBe(2);
  });
  it('garde courbes, instants et bilans cohérents à tous les réglages', () => {
    for (const m of membres) for (const i of intervalles) for (const t of tirages) for (const langue of ['fr', 'en'] as const) {
      const r = def.calculer({ membres: m, intervalle: i, tirage: t }, langue);
      expect(Number.isInteger(r.images)).toBe(true);
      expect(r.images).toBeLessThanOrEqual(120);
      expect(r.bilan).not.toMatch(/NaN|undefined/);
      const v = r.dessin(r.images - 1) as Dessin;
      const points = v.series.flatMap((s) => s.points);
      expect(Math.max(...points.map((p) => Math.abs(p.y)))).toBeLessThanOrEqual(35);
      expect(Math.max(...points.map((p) => p.x))).toBeLessThanOrEqual(10.001);
      const mesures = v.series.find((s) => s.genre === 'points')!.points;
      expect(Math.max(...mesures.map((p) => p.x))).toBeLessThanOrEqual(ASSIMILE + 1e-9);
      expect((r.dessin(0) as Dessin).series.every((s) => s.points.length > 0)).toBe(true);
    }
  });
});
