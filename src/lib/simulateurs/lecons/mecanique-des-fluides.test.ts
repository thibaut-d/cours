import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/mecanique-des-fluides.json';
import definitions, { amplitude, calcul, coucheLimite, decoder, EAU, gouttes, morceler, REYNOLDS, reynolds } from './mecanique-des-fluides';

const D = definitions['coup-dans-le-sillage']!;
const bilan = (re: number, langue: 'fr' | 'en' = 'fr') => D.calculer({ re }, langue).bilan;

/** Deuxième écriture, sans FFT : tourbillons de Taylor et Green emportés à (1 ; 1), pression par gradient conjugué. */
function tourbillons(N: number, n: number, nu = 0.05, T = 0.5) {
  const h = (2 * Math.PI) / N, dt = T / n, k = (i: number, j: number) => ((i + N) % N) * N + ((j + N) % N);
  const champ = (f: (i: number, j: number) => number) => Float64Array.from({ length: N * N }, (_, m) => f(Math.floor(m / N), m % N));
  const u0 = (t: number) => champ((i, j) => 1 + Math.sin(i * h - t) * Math.cos((j + 0.5) * h - t) * Math.exp(-2 * nu * t));
  const v0 = (t: number) => champ((i, j) => 1 - Math.cos((i + 0.5) * h - t) * Math.sin(j * h - t) * Math.exp(-2 * nu * t));
  const lap = (f: Float64Array, i: number, j: number) => f[k(i + 1, j)]! + f[k(i - 1, j)]! + f[k(i, j + 1)]! + f[k(i, j - 1)]! - 4 * f[k(i, j)]!;
  const point = (a: Float64Array, b: Float64Array) => a.reduce((s, x, m) => s + x * b[m]!, 0);
  let [u, v] = [u0(0), v0(0)], fuite = 0;
  for (let s = 0; s < n; s++) {
    const uu = champ((i, j) => ((u[k(i, j)]! + u[k(i + 1, j)]!) / 2) ** 2), vv = champ((i, j) => ((v[k(i, j)]! + v[k(i, j + 1)]!) / 2) ** 2);
    const uv = champ((i, j) => ((u[k(i, j)]! + u[k(i, j - 1)]!) * (v[k(i, j)]! + v[k(i - 1, j)]!)) / 4);
    const a = champ((i, j) => u[k(i, j)]! + dt * ((nu * lap(u, i, j)) / h ** 2 - (uu[k(i, j)]! - uu[k(i - 1, j)]! + uv[k(i, j + 1)]! - uv[k(i, j)]!) / h));
    const b = champ((i, j) => v[k(i, j)]! + dt * ((nu * lap(v, i, j)) / h ** 2 - (vv[k(i, j)]! - vv[k(i, j - 1)]! + uv[k(i + 1, j)]! - uv[k(i, j)]!) / h));
    const r = champ((i, j) => -(a[k(i + 1, j)]! - a[k(i, j)]! + b[k(i, j + 1)]! - b[k(i, j)]!));
    const q = new Float64Array(N * N), p = r.slice();
    for (let m = 0, rr = point(r, r); m < 400 && rr > 1e-24; m++) {
      const Ap = champ((i, j) => -lap(p, i, j)), al = rr / point(p, Ap);
      q.forEach((_, c) => { q[c]! += al * p[c]!; r[c]! -= al * Ap[c]!; });
      const nouveau = point(r, r);
      p.forEach((_, c) => { p[c] = r[c]! + (nouveau / rr) * p[c]!; });
      rr = nouveau;
    }
    u = champ((i, j) => a[k(i, j)]! - q[k(i, j)]! + q[k(i - 1, j)]!);
    v = champ((i, j) => b[k(i, j)]! - q[k(i, j)]! + q[k(i, j - 1)]!);
    fuite = Math.max(...champ((i, j) => Math.abs(u[k(i + 1, j)]! - u[k(i, j)]! + v[k(i, j + 1)]! - v[k(i, j)]!)));
  }
  const exact = u0(T);
  return { erreur: Math.max(...u.map((x, m) => Math.abs(x - exact[m]!))), fuite };
}

describe('mécanique des fluides, comparée à Python', () => {
  it('sillages du simulateur : les mêmes textes que la référence', () => {
    for (const s of python.sillages) {
      expect(calcul(s.Re).vues).toEqual(s.vues);
      expect(calcul(s.Re).signal).toEqual(s.P);
      expect(s.vues.length * 2).toBe(48);
      expect(amplitude(s.Re, 40, 48)).toBeCloseTo(s.fin, 1);
    }
    expect(python.sillages.map((s) => s.Re)).toEqual(REYNOLDS);
  });
  it('les gouttes restent hors du carré et dans le canal', () => {
    for (const re of REYNOLDS) for (let i = 1; i <= 24; i++) for (const p of gouttes(re, i).flat()) {
      expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeGreaterThan(0.48);
      expect(p.x > -1.53 && p.x < 10.51 && Math.abs(p.y) < 4).toBe(true);
    }
    expect(decoder('###')).toEqual([{ x: -1.52, y: -4 }]);
    expect(morceler([{ x: 0, y: 0 }, { x: 0.2, y: 0 }, { x: 2, y: 0 }]).length).toBe(1);
  });
  it('projection et ordre 2 en espace, par une deuxième écriture', () => {
    const [a, b] = [tourbillons(16, 16), tourbillons(32, 64)];
    expect(a.erreur).toBeCloseTo(python.tourbillons.espace[0]!, 5);
    expect(b.erreur).toBeCloseTo(python.tourbillons.espace[1]!, 5);
    expect(Math.max(a.fuite, b.fuite)).toBeLessThan(1e-10);
    expect(python.fuite_nulle).toBe(true);
    python.tourbillons.ordre_espace.forEach((p) => expect(p).toBeCloseTo(2, 1));
    python.tourbillons.ordre_temps.forEach((p) => expect(p).toBeCloseTo(1, 1));
  }, 30000);
  it('angle mort, cavité, stabilité, couche limite', () => {
    const [avec, sans] = python.tourbillons.sur_place as [number, number];
    expect(avec).toBe(sans);
    expect(python.tourbillons.emportes[1]! / python.tourbillons.emportes[0]!).toBeGreaterThan(50);
    expect(python.cavite.cases32.ecart).toBeLessThan(0.0025);
    expect(python.cavite.cases16.ecart).toBeGreaterThan(0.015);
    expect(python.cavite.pas).toEqual([true, false]);
    expect(python.stabilite.justes).toBe(python.stabilite.essais);
    expect(python.blasius.epaisseur).toBe(4.91);
    expect(coucheLimite(0.1, 1, EAU) * 1000).toBeCloseTo(1.55, 2);
    expect(coucheLimite(0.4, 1, EAU) / coucheLimite(0.1, 1, EAU)).toBeCloseTo(2, 10);
    expect(reynolds(1, 1, EAU)).toBeCloseTo(1e6, 0);
  });
});

describe('textes du simulateur', () => {
  it('le verdict suit le calcul, à tous les réglages', () => {
    for (const re of [20, 40]) expect(bilan(re)).toContain('s’efface');
    for (const re of [60, 100]) expect(bilan(re)).toContain('a grandi');
    for (const re of REYNOLDS) for (const langue of ['fr', 'en'] as const) {
      const r = D.calculer({ re }, langue);
      expect(r.images).toBe(25);
      for (let i = 0; i < r.images; i++) {
        expect(estTableau(r.dessin(i))).toBe(false);
        expect(r.instant(i)).not.toMatch(/undefined|NaN|\{/);
        if (langue === 'en') expect(r.instant(i) + r.bilan).not.toMatch(/\d,\d/);
      }
    }
  });
  it('les nombres de l’explication sont ceux que le simulateur affiche', () => {
    for (const n of ['0,20', '0,29']) for (const t of [bilan(60), D.prediction!.explication.fr]) expect(t).toContain(n);
    for (const n of ['0.20', '0.29']) for (const t of [bilan(60, 'en'), D.prediction!.explication.en]) expect(t).toContain(n);
    const pics = calcul(60).signal.map(Math.abs).filter((v, k, s) => k > 37 && k < s.length - 1 && v >= s[k - 1]! && v > s[k + 1]!);
    expect(pics[8]! - pics[4]!).toBeLessThan((pics[4]! - pics[0]!) / 2);
    expect(amplitude(100, 40, 48)).toBeGreaterThan(amplitude(60, 40, 48));
  });
});
