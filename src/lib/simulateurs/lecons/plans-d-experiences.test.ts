import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/plans-d-experiences.json';
import definitions, { DEPARTS, DUREES, essayer, hauteur, HAUT, meilleur, niveau, SOMMET, TEMPERATURES } from './plans-d-experiences';

const D = definitions['pain-le-plus-haut']!;
const calcul = (m: number, d: number, langue: 'fr' | 'en' = 'fr') => D.calculer({ m, d }, langue);
const bilan = (m: number, d: number) => { const e = essayer(m, DEPARTS[d]!); return [e.length, hauteur(meilleur(e))] as const; };
const P = python.plan;

describe('carte des hauteurs, comparée à Python', () => {
  it('les 25 réglages', () => python.carte.forEach((l, j) => l.forEach((v, i) => expect(hauteur([TEMPERATURES[i]!, DUREES[j]!])).toBeCloseTo(v, 2))));
  it('le sommet, et les lignes de niveau', () => {
    expect(hauteur(SOMMET)).toBe(HAUT);
    for (const h of [60, 80, 95, 110, 118]) for (const p of niveau(h)) expect(hauteur(p)).toBeCloseTo(h, 8);
  });
});

describe('simulateur', () => {
  it('nombre d’essais et meilleur pain, à tous les réglages', () => {
    const r = [0, 1, 2].map((m) => [0, 1, 2].map((d) => bilan(m, d)));
    expect(r.map((l) => l.map(([n]) => n))).toEqual([[9, 9, 9], [9, 9, 9], [6, 8, 8]]);
    expect(r.map((l) => l.map(([, h]) => h.toFixed(1)))).toEqual([['118.6', '104.0', '104.0'], ['104.0', '104.0', '82.5'], ['104.2', '118.6', '118.6']]);
  });
  it('textes et dessins : tout reste dans le cadre, la carte n’apparaît qu’à la fin', () => {
    for (const m of [0, 1, 2]) for (const d of [0, 1, 2]) for (const l of ['fr', 'en'] as const) {
      const r = calcul(m, d, l), manque = HAUT - bilan(m, d)[1];
      expect(r.bilan).toContain(l === 'fr' ? (manque < 5 ? 'presque trouvé' : 'manqué') : manque < 5 ? 'almost found' : 'missed');
      expect(manque < 2 || manque > 15).toBe(true);
      for (let i = 0; i < r.images; i++) {
        const v = r.dessin(i);
        if (estTableau(v)) throw new Error('graphique attendu');
        expect(v.series.some((s) => s.genre === 'reference')).toBe(i === r.images - 1);
        for (const s of v.series.filter((x) => x.genre === 'points')) for (const q of s.points) expect(q.x > v.x.min && q.x < v.x.max && q.y > v.y.min && q.y < v.y.max).toBe(true);
        expect(r.instant(i)).not.toMatch(/NaN|undefined/);
      }
    }
  });
  it('question, essai et explication', () => {
    expect(valeursInitiales(D)).not.toEqual(D.prediction.essai);
    expect(calcul(0, 1).bilan).toContain('104,0 mm, à 25 °C et 90 min');
    expect(calcul(0, 1).bilan).toContain('16,0 mm');
    for (const e of [[25, 60], [25, 120], [22, 90], [28, 90]] as [number, number][]) expect(hauteur(e)).toBeLessThan(hauteur([25, 90]));
    expect([[25, 60], [25, 120], [22, 90], [28, 90]].map((e) => hauteur(e as [number, number]).toFixed(1))).toEqual(['79.8', '98.8', '95.0', '82.5']);
  });
});

describe('nombres des cartes', () => {
  const effet = (c: number[], h: number[]) => c.reduce((a, s, i) => a + s * h[i]!, 0) / (h.length / 2);
  const col = (...k: number[]) => P.X.map((x) => k.reduce((p, i) => p * x[i - 1]!, 1));
  it('carré fait à la main', () => {
    expect(python.carre).toEqual([62, 81, 119, 65]);
    expect(python.theta).toEqual([81.75, -8.75, 10.25, -18.25]);
    expect([effet([-1, 1, -1, 1], python.carre), effet([-1, -1, 1, 1], python.carre), effet([1, -1, -1, 1], python.carre)]).toEqual([-17.5, 20.5, -36.5]);
  });
  it('précision : 0,87 σ contre 0,5 σ', () => {
    python.precision.un.forEach((v) => expect(v).toBe(0.75));
    expect(python.precision.plan).toBe(0.25);
  });
  it('plan : générateurs, blocs équilibrés, alias', () => {
    expect(col(5)).toEqual(col(1, 2, 3));
    expect(col(6)).toEqual(col(2, 3, 4));
    expect(P.alias).toEqual(['12=35', '13=25', '14=56', '15=23=46', '16=45', '24=36', '26=34']);
    const jour = P.jour2.map((j) => (j ? 1 : -1));
    for (const c of [col(1, 2, 4), col(3, 4, 5), col(1, 3, 6), col(2, 5, 6)]) expect(c).toEqual(jour);
    for (let i = 1; i <= 6; i++) {
      expect(effet(col(i), jour)).toBe(0);
      for (let j = i + 1; j <= 6; j++) expect(effet(col(i, j), jour)).toBe(0);
    }
    expect(python.ordres.map((o) => o.map((i) => i + 1))).toEqual([[4, 5, 1, 15, 10, 11, 8, 14], [3, 9, 2, 6, 12, 16, 7, 13]]);
  });
  it('effets et marges', () => {
    for (const [n, v] of Object.entries(P.effets)) expect(effet(col(...[...n].map(Number)), P.h)).toBeCloseTo(v, 3);
    expect([P.effets['12'], P.effets['2'], P.effets['1'], P.effets['3'], P.effets['4']]).toEqual([-35.75, 20.75, -16.25, 6, 2.25]);
    expect(P.marges.map((v) => v.toFixed(1))).toEqual(['2.2', '4.9']);
    const grands = Object.entries(P.effets).filter(([n, v]) => n !== '124' && Math.abs(v) > P.marges[1]!).map(([n]) => n);
    expect(grands.sort()).toEqual(['1', '12', '2', '3']);
    expect([P.s.toFixed(1), (P.moyennes[1]! - P.moyennes[0]!).toFixed(0), P.fausses_alarmes[0]!.toFixed(1)]).toEqual(['1.6', '22', '0.3']);
    expect(P.h.indexOf(Math.max(...P.h))).toBe(14);
    expect(python.paire).toEqual([122, 124]);
    expect([python.chute.attendue, python.chute.ecart]).toEqual([35.75, 2.83]);
    const [bas, haut] = python.petrissage.bornes as [number, number];
    expect(bas > 0 && bas < 0.2 && haut > 4 && haut < 5 && python.petrissage.p < 0.05 && python.petrissage.p > 0.05 / 14).toBe(true);
  });
  it('dérive', () => {
    expect(python.derive.ordre).toEqual([0.6, 1.2, 2.4, 4.8, 0, 0]);
    expect(python.derive.hasard.toFixed(1)).toBe('1.4');
    expect(python.derive.theorie.toFixed(2)).toBe('1.43');
    expect(python.derive.total).toBeCloseTo(Math.hypot(1, python.derive.theorie), 2);
    expect(python.derive.total.toFixed(1)).toBe('1.7');
    python.derive.tirages.forEach((t, k) => expect(effet(t.map((v) => (v ? 1 : -1)), t.map((_, i) => 0.6 * i))).toBeCloseTo(python.derive.faux[k]!, 3));
  });
  it('surfaces : sommet, col et optimum dehors', () => {
    const { '22-120': bon, '22-90': loin, '30-90': col2 } = python.plans;
    expect([bon.lambda.map((v) => v.toFixed(1)), bon.ou.map(Math.round), bon.prevu]).toEqual([['-29.2', '-3.6'], [21, 131], 121.4]);
    expect([bon.distance, Math.hypot(...bon.z).toFixed(2), loin.distance > Math.SQRT2]).toEqual([0.76, '0.76', true]);
    expect(python.leviers[1]!).toBeGreaterThan(2 * python.leviers[0]!); // (1,3 ; 1,3) sort de la zone des essais
    expect([loin.lambda.every((v) => v < 0), loin.z[1]! > 1.4, loin.vrai.toFixed(0)]).toEqual([true, true, '59']);
    expect([loin.ou[1]!.toFixed(0), loin.prevu]).toEqual(['197', 144.5]);
    expect(col2.lambda[0]! * col2.lambda[1]!).toBeLessThan(0);
    expect([python.refaire.dedans, python.refaire.col, python.refaire.T, python.refaire.t]).toEqual([0.92, 0.97, [20.3, 21.7], [124, 139]]);
    expect(123 - python.refaire.vrai[0]!).toBeLessThan(1);
  });
  it('confirmation dans l’intervalle promis', () => {
    const c = python.confirmation, m = c.essais.reduce((a, b) => a + b) / 3;
    expect([c.prevu.toFixed(1), c.marge.toFixed(1), m.toFixed(1), c.s]).toEqual(['121.3', '2.0', '122.3', 1.16]);
    expect(Math.abs(m - c.prevu)).toBeLessThan(c.marge);
  });
  it('marge de confirmation : la nôtre est chanceuse', () => {
    const a = python.confirmation.autres;
    expect(a.marge).toBeCloseTo(3.6, 1);
    expect(python.confirmation.marge).toBeLessThanOrEqual(a.marges[0]! + 0.05);
    expect(a.s_petit > 0.015 && a.s_petit < 0.03).toBe(true);
    expect(a.residus_petits).toBeLessThan(0.01);
    expect(a.couverture).toBeCloseTo(0.95, 1);
    expect(a.celle_ci).toBeCloseTo(0.67, 1);
    expect(a.autre_jour).toBeLessThan(0.05);
  });
});
