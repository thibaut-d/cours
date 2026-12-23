import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/oscillations-et-ondes.json';
import definitions, { amplitudeEn, etabli, libre, onde, poussee } from './oscillations-et-ondes';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);

describe('oscillations et ondes, comparé à Python', () => {
  it.each(python.libres)('masse lâchée, c = $c, t = $t', ({ c, t, x }) => expect(libre(c, 5, t)).toBeCloseTo(x, 5));
  it.each(python.poussees)('masse poussée, c = $c, ω = $w, t = $t', ({ c, w, t, x }) => expect(poussee(c, w, t)).toBeCloseTo(x, 5));
  it.each(python.etablis)('régime établi, c = $c, ω = $w', ({ c, w, amplitude, phase }) => {
    expect(etabli(c, w).amplitude).toBeCloseTo(amplitude, 4);
    expect(etabli(c, w).phase).toBeCloseTo(phase, 4);
  });
  it.each(python.corde)('corde, b = $b, f = $f, x = $x', ({ b, f, x, amplitude }) => expect(amplitudeEn(b, f, x)).toBeCloseTo(amplitude, 4));
});

describe('ce que disent les simulateurs', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    expect(calcul('rythme-de-la-poussee', { c: 2, w: 5 }).bilan).toContain('1,32 cm');
    expect(calcul('rythme-de-la-poussee', { c: 2, w: 20 }).bilan).toContain('0,33 cm');
    expect(calcul('rythme-de-la-poussee', { c: 2, w: 10 }).bilan).toContain('5,00 cm');
    expect(calcul('rythme-de-la-poussee', { c: 2, w: 10 }, 'en').bilan).toContain('90° behind');
    expect(calcul('deux-ondes-opposees', { b: 2, f: 10 }).bilan).toBe('Points immobiles : x = 0,00 ; 1,00 ; 2,00 m. Au milieu entre deux d’entre eux, la corde monte et descend de 4,0 cm.');
    expect(calcul('deux-ondes-opposees', { b: 1, f: 10 }).bilan).toContain('Aucun point immobile');
  });
  it('le frottement réduit l’amplitude à la résonance', () => {
    const a = [2, 5, 10, 15].map((c) => etabli(c, 10).amplitude);
    expect(a).toEqual([...a].sort((x, y) => y - x));
  });
  it.each([5, 10, 15])('à %i Hz, les deux ondes égales annulent la corde à ses deux bouts et aux points annoncés', (f) => {
    const texte = calcul('deux-ondes-opposees', { b: 2, f }).bilan;
    const noeuds = texte.match(/x = ([^m]*) m/)![1]!.split(' ; ').map((x) => Number(x.replace(',', '.')));
    expect(noeuds).toHaveLength(f / 5 + 1);
    for (const x of [0, 2]) for (const t of [0, 0.013, 0.07]) expect(onde(2, 1, f, x, t) + onde(2, -1, f, x, t)).toBeCloseTo(0, 9);
    for (const x of noeuds) expect(amplitudeEn(2, f, x)).toBeLessThan(0.1); // écrits à 0,01 m près
  });
  it('les courbes restent dans le cadre', () => {
    for (const [id, d] of Object.entries(definitions)) {
      const [r1, r2] = Object.entries(d.reglages);
      for (const u of r1![1].choix) for (const v of r2![1].choix) {
        const res = calcul(id, { [r1![0]]: u.valeur, [r2![0]]: v.valeur });
        for (const i of [0, 20, res.images - 1]) {
          const vue = res.dessin(i);
          if (estTableau(vue)) throw new Error('graphique attendu');
          for (const s of vue.series) for (const q of s.points) expect(Math.abs(q.y)).toBeLessThanOrEqual(vue.y.max * 1.0001);
        }
      }
    }
  });
});
