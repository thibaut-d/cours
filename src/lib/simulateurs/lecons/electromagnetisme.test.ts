import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/electromagnetisme.json';
import definitions, * as m from './electromagnetisme';

const d = definitions['champ-de-deux-charges']!;
const chiffres = (t: string) => t.replace(/[\u00a0\u202f]/g, ' ');
const calcul = (signes: number, ecart: number, point: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ signes, ecart, point }, langue);
/** Sommet de E, affiné par une parabole. */
function sommet(E: number[]): number {
  const i = E.indexOf(Math.max(...E));
  const [a, b, c] = [E[i - 1]!, E[i]!, E[i + 1]!];
  return i + (a - c) / (a - 2 * b + c) / 2;
}

describe('champ de deux charges, comparé au gradient du potentiel (Python)', () => {
  it.each(python.charges)('$signes à $ecart cm, P en $P', ({ signes, ecart, P, E }) => {
    const [a, b] = m.total([{ q: signes[0]! * 1e-9, x: -ecart / 200, y: 0 }, { q: signes[1]! * 1e-9, x: ecart / 200, y: 0 }], P[0]! / 100, P[1]! / 100);
    expect(a).toBeCloseTo(E[0]!, 0);
    expect(b).toBeCloseTo(E[1]!, 0);
  });
  it('nombres cités dans la leçon', () => {
    expect(python.unCharge.map((u) => u.E)).toEqual([3595, 898.8, 224.7]);
    expect([python.flux.attendu, python.flux.cube]).toEqual([112.9, [112.9, 112.9, 0]]);
    expect([python.fil.microtesla, python.fil.circulation, python.boucle.volts, python.bobine.mH, python.bobine.courte]).toEqual([20, 12.566, 1, 12.57, 10.9]);
    expect([python.somme, python.fil.mA, python.bobine.exces]).toEqual([1271, 0.002, 15.7]);
    expect([python.questions.lune, python.questions.trois, python.questions.B1]).toEqual([1.28, 0.855, 0.0033]);
    expect([python.proton.force, python.proton.rayonCm, python.plaques.pente]).toEqual([1.602, 10.44, 1.13]);
    expect([python.c, python.nappe, python.trajets.ms300km]).toEqual([299792458, 188.4, 1.001]);
  });
});

describe('schéma de Yee', () => {
  it.each(python.vitesses)('bosse de $w m, Co = $Co : $v millions de m/s', ({ w, Co, v }) => {
    const dt = (Co * 0.01) / m.C;
    const { E, B } = m.bosse(1001, 0.01, dt, 2, w);
    const n = Math.round(20e-9 / dt);
    m.yee(E, B, 0.01, dt, n);
    expect((sommet(E) * 0.01 - 2) / (n * dt) / 1e6).toBeCloseTo(v, 1);
  });
  it('métal : E revient à l’envers, B à l’endroit', () => {
    const dt = 0.01 / m.C;
    const { E, B } = m.bosse(1001, 0.01, dt, 2, 0.1);
    m.yee(E, B, 0.01, dt, 1200);
    expect(E[600]).toBeCloseTo(-1, 5);
    expect(m.C * B[599]!).toBeCloseTo(1, 1);
  });
  it('nappe de courant : même hauteur à 1 et 3 m, retard d/c', () => {
    const dt = 0.01 / m.C;
    for (const [pas, i] of [[100, 600], [300, 800]] as const) {
      const [E, B] = [new Array<number>(1001).fill(0), new Array<number>(1000).fill(0)];
      m.yee(E, B, 0.01, dt, pas + Math.round(3e-9 / dt), (t) => Math.exp(-((t / 1e-9 - 3) ** 2)), 500);
      expect(E[i]).toBeCloseTo(-python.nappe, 0);
    }
  });
});

describe('ce que dit le simulateur', () => {
  it('l’essai : vers la droite, avec les nombres de l’explication', () => {
    const v = d.prediction.essai;
    expect(chiffres(d.calculer(v, 'fr').bilan)).toContain('(2 157 ; 2 876). Charge de droite : (2 157 ; −2 876). Somme : (4 314 ; 0), soit 4 314 V/m vers la droite.');
    expect(d.calculer(v, 'en').bilan).toContain('Sum: (4,314, 0), that is 4,314 V/m to the right.');
    expect(v).not.toEqual(Object.fromEntries(Object.entries(d.reglages).map(([k, r]) => [k, r.defaut])));
  });
  it('cas à part : point sur une charge, champ nul', () => {
    expect(calcul(0, 12, 3).bilan).toBe('P est sur la charge de droite. À distance nulle, la formule divise par zéro : le champ n’y est pas défini.');
    expect(calcul(1, 12, 3, 'en').bilan).toContain('not defined there');
    for (const ecart of [6, 8, 12]) for (const s of [0, 3]) expect(calcul(s, ecart, 0).bilan).toContain('Le champ est nul en ce point.');
  });
  it('à tous les réglages : ni « NaN », ni « −0 », et des nombres finis à dessiner', () => {
    for (const s of [0, 1, 2, 3]) for (const e of [6, 8, 12]) for (const q of [0, 1, 2, 3]) for (const l of ['fr', 'en'] as const) {
      const r = calcul(s, e, q, l);
      expect(r.bilan + r.instant(0)).not.toMatch(/NaN|Infinity|−0(?!\d)/);
      const vue = r.dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const t of vue.series) for (const u of t.points) expect(Number.isFinite(u.x + u.y)).toBe(true);
    }
  });
});
