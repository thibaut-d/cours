import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/echantillonner-et-fft.json';
import definitions, { bout, fantome, limite } from './echantillonner-et-fft';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);
const F = 'frequence-fantome', R = 'roue-filmee';

describe('échantillonnage, comparé à Python', () => {
  it.each(python.courbes)('$f Hz, $fs points par seconde', ({ f, fs, limite: l, lente }) => {
    expect(limite(f, fs)).toBe(l);
    expect(Math.abs(fantome(f, fs))).toBeCloseTo(Math.abs(lente), 9);
    if (!l) expect(fantome(f, fs)).toBeCloseTo(lente, 9);
  });
  it.each(python.roues)('roue, $v tours/s, $c images/s', ({ v, c, limite: l, degres, tours }) => {
    expect(limite(8 * v, c)).toBe(l);
    if (!l) { expect(fantome(8 * v, c) / 8).toBeCloseTo(tours, 9); expect((360 * fantome(8 * v, c)) / 8 / c).toBeCloseTo(degres, 9); }
  });
  it('la sinusoïde lente passe par tous les points mesurés', () => {
    for (const { f, fs, limite: l } of python.courbes) {
      const vue = calcul(F, { f, fs }).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      const g = l ? 0 : fantome(f, fs);
      for (const p of vue.series[2]!.points) expect(p.y).toBeCloseTo(Math.sin((2 * Math.PI * g * p.x) / 1000), 9);
    }
  });
  it('les rayons tournent dans le sens des aiguilles d’une montre', () => {
    expect(bout(0).y).toBeCloseTo(0.5);
    expect(bout(0.25).x).toBeCloseTo(0.5);
  });
});

describe('ce que disent les simulateurs', () => {
  it('les nombres des questions et des explications sont affichés', () => {
    expect(calcul(R, { v: 2.75, c: 24, p: 1 }).bilan).toContain('recule de 3,75° : le film montre 0,25 tour par seconde, en arrière');
    expect(calcul(R, { v: 3.25, c: 24, p: 1 }).bilan).toContain('avance de 3,75° : le film montre 0,25 tour par seconde, en avant');
    expect(calcul(R, { v: 3.25, c: 24, p: 1 }, 'en').bilan).toContain('0.25 turns per second, forwards');
    expect(calcul(R, { v: 3, c: 24, p: 1 }).bilan).toContain('semble arrêtée');
    expect(calcul(R, { v: 3, c: 48, p: 1 }).bilan).toContain('ne dit pas dans quel sens');
    expect(calcul(R, { v: 2.75, c: 48, p: 1 }).bilan).toContain('2,75 tours par seconde, en avant');
    expect(calcul(R, { v: 2.75, c: 24, p: 2 }).bilan).toContain('avance de 41,25° par image');
    // Avec un rayon peint, le film dit la vérité : le bilan parle au conditionnel de la roue sans marque.
    expect(calcul(R, { v: 2.75, c: 24, p: 2 }).bilan).toContain('sans le rayon peint, le film montrerait 0,25 tour par seconde, en arrière');
    expect(calcul(R, { v: 3, c: 24, p: 2 }).bilan).toContain('sans le rayon peint, la roue semblerait arrêtée');
    expect(calcul(R, { v: 3, c: 48, p: 2 }).bilan).toContain('sans le rayon peint, le film ne dirait pas');
    expect(calcul(R, { v: 3, c: 24, p: 2 }, 'en').bilan).toContain('without the painted spoke, the wheel would seem to stand still');
    expect(calcul(R, { v: 3, c: 48, p: 2 }, 'en').bilan).toContain('without the painted spoke, the film would not say');
    expect(calcul(F, { f: 50, fs: 60 }).bilan).toContain('est à 10 Hz');
    expect(calcul(F, { f: 50, fs: 80 }).bilan).toContain('est à 30 Hz');
    expect(calcul(F, { f: 50, fs: 100 }).bilan).toContain('valent 0');
    expect(calcul(F, { f: 50, fs: 120 }, 'en').bilan).toContain('at 50 Hz: it is indeed the true signal');
  });
  it('tout reste dans le cadre, à tous les réglages', () => {
    for (const [id, d] of Object.entries(definitions)) {
      const tous = Object.entries(d.reglages).reduce<Record<string, number>[]>((l, [cle, r]) => l.flatMap((v) => r.choix.map((c) => ({ ...v, [cle]: c.valeur }))), [{}]);
      for (const v of tous) {
        const res = calcul(id, v);
        expect(res.images).toBeLessThanOrEqual(120);
        for (const i of [0, Math.floor(res.images / 2), res.images - 1]) {
          const vue = res.dessin(i);
          if (estTableau(vue)) throw new Error('graphique attendu');
          for (const s of vue.series) for (const q of s.points) expect(Math.abs(q.y)).toBeLessThanOrEqual(vue.y.max);
        }
      }
    }
  });
});
