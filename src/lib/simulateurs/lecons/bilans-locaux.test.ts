import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/bilans-locaux.json';
import definitions, { bouffee, etalement, reperes, tranches } from './bilans-locaux';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);
const tousLesCas = (id: string) =>
  Object.entries(definitions[id]!.reglages).reduce<Record<string, number>[]>((l, [n, r]) => l.flatMap((v) => r.choix.map((c) => ({ ...v, [n]: c.valeur }))), [{}]);

describe('bilans locaux, comparé à Python', () => {
  it.each(python.mur)('mur : entrée $e, sortie $s, source $q, $h h', ({ e, s, q, h, T }) => {
    reperes(tranches(e, s, q)[h * 6]!).forEach((v, i) => expect(Math.abs(v - T[i]!)).toBeLessThan(0.06)); // écart dû aux tranches de 1 cm
  });
  it.each(python.bouffee)('bouffée : v = $v, α = $a, $t s', ({ v, a, t, T }) => {
    [4, 6, 7, 8].forEach((x, i) => expect(bouffee(x, t, v, a)).toBeCloseTo(T[i]!, 5));
  });
});

describe('ce que disent les simulateurs', () => {
  it('mur : les nombres de l’explication sont affichés', () => {
    const r = calcul('tranches-du-mur', { e: 2400, s: 2400, q: 0 });
    expect(r.instant(r.images - 1)).toBe('Après 6 h : 27,0 °C côté pièce, 20,0 °C au milieu, 13,0 °C côté dehors.');
    expect(r.bilan).toContain('= 0 W. Sa température moyenne reste à 20,0 °C.');
  });
  it('l’énergie se conserve : la moyenne suit le bilan du mur entier', () => {
    for (const { e, s, q } of tousLesCas('tranches-du-mur') as { e: number; s: number; q: number }[]) {
      const fin = tranches(e, s, q)[36]!;
      expect(fin.reduce((a, b) => a + b, 0) / 20 - 20).toBeCloseTo(((e - s + q) * 21600) / 8e6, 9);
    }
  });
  it('bouffée : les nombres de la question et de l’explication sont affichés', () => {
    expect(calcul('bouffee-dans-la-gaine', { v: 0.1, a: 0.01 }).bilan).toContain('après 50 s. La bouffée fait alors 2,46 m');
    expect(calcul('bouffee-dans-la-gaine', { v: 0.2, a: 0.01 }, 'en').bilan).toContain('after 25 s. The puff is then 1.81 m');
    expect(etalement(0, 50)).toBeCloseTo(0.3, 12);
  });
  it('les courbes restent dans le cadre', () => {
    for (const id of Object.keys(definitions)) for (const v of tousLesCas(id)) {
      const res = calcul(id, v);
      for (let i = 0; i < res.images; i++) {
        const vue = res.dessin(i);
        if (estTableau(vue)) throw new Error('graphique attendu');
        const y = vue.series.flatMap((s) => s.points.map((q) => q.y));
        expect(Math.min(...y)).toBeGreaterThanOrEqual(vue.y.min);
        expect(Math.max(...y)).toBeLessThanOrEqual(vue.y.max);
      }
    }
  });
});
