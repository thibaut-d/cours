import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/chaine-de-mesure.json';
import definitions, { afficher, mesurer, normales, pas, sonde } from './chaine-de-mesure';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);
const D = 'detail-qui-disparait', S = 'sonde-en-retard';

describe('chaîne de mesure, comparée à Python', () => {
  it.each(python.detail)('$bits bits, bruit $bruit, $fs lectures', ({ bits, bruit, fs, plat, amplitude, hasard, ecart }) => {
    const m = mesurer(bits, bruit, fs);
    expect(m.plat).toBe(plat);
    // La théorie donne la moyenne de tous les tirages ; le nôtre s’en écarte d’au plus trois fois la dispersion prévue.
    expect(Math.abs(m.amplitude - amplitude)).toBeLessThan(3 * hasard + 2e-4);
    // Sans bruit, seul l’arrondi de la référence à quatre décimales sépare les deux calculs (0,00335 écrit 0,0034) : limite en °C, pas en proportion.
    expect(Math.abs(m.ecart - ecart)).toBeLessThan(bruit ? 0.2 * ecart : 1e-4);
  });
  it.each(python.sonde)('sonde, $duree s, τ = $tau s, $a °C/s', ({ duree, tau, a, lue }) => expect(sonde(duree, tau, a)).toBeCloseTo(lue, 5));
  it('le code 218 couvre de 20,09 à 20,42 °C', () => {
    expect(pas(10)).toBeCloseTo(0.3223, 4);
    for (const T of [20.1, 20.2, 20.3, 20.4]) expect(afficher(T, 10)).toBeCloseTo(20.254, 3);
    expect(afficher(20.5, 10)).toBeCloseTo(20.576, 3);
    expect(afficher(400, 10)).toBeCloseTo(279.68, 2);
  });
});

describe('nombres des cartes « un bruit utile » et « choisir les bits et la fréquence »', () => {
  it('dispersion d’une lecture à température fixe, par tirages', () => {
    const alea = normales(200_000);
    const disperse = (T: number) => {
      const l = alea.map((b) => afficher(T + 0.1 * b, 10)), m = l.reduce((a, x) => a + x, 0) / l.length;
      return Math.sqrt(l.reduce((a, x) => a + (x - m) ** 2, 0) / l.length);
    };
    [20.25, 20.3, 20.415].forEach((T, i) => expect(Math.abs(disperse(T) - python.cartes.fixe[i]!)).toBeLessThan(0.001));
    expect(python.cartes.fixe[1]).toBeCloseTo(0.117, 3);
    expect(python.cartes.fixe_bornes).toEqual([0.105, 0.162]);
  });
  it('meilleure dose de bruit, par une série de Fourier', () => {
    // En moyenne sur la place du signal : biais² = Σ e^(−4π²k²σ²)/(2π²k²), et biais² + variance = σ² + 1/12.
    const total = (s: number, n: number) => {
      let b = 0;
      for (let k = 1; k <= 30; k++) b += Math.exp(-4 * Math.PI ** 2 * k * k * s * s) / (2 * Math.PI ** 2 * k * k);
      return Math.sqrt(b + (s * s + 1 / 12 - b) / n);
    };
    const essais = Array.from({ length: 601 }, (_, i) => 0.2 + i / 1000);
    for (const { n, meilleur, erreur, deux_tiers } of python.cartes.dose) {
      const s = essais.reduce((a, x) => (total(x, n) < total(a, n) ? x : a));
      expect(Math.abs(s - meilleur)).toBeLessThan(0.006);
      expect(Math.abs(s - (n === 100 ? 0.37 : 0.5))).toBeLessThan(0.006);
      expect(total(s, n)).toBeCloseTo(erreur, 3);
      expect(total(2 / 3, n)).toBeCloseTo(deux_tiers, 3);
    }
  });
});

describe('ce que disent les simulateurs', () => {
  it('les nombres des questions et des explications sont affichés', () => {
    expect(calcul(D, { bits: 10, bruit: 0, fs: 1 }).bilan).toBe('q = 0,32 °C. Tous les points valent 20,25 °C : l’oscillation a disparu. Écart typique entre les points et la vraie courbe : 0,08 °C.');
    expect(calcul(D, { bits: 10, bruit: 0, fs: 100 }).bilan).toContain('a disparu');
    expect(calcul(D, { bits: 10, bruit: 0.1, fs: 100 }).bilan).toContain('amplitude de 0,09 °C');
    expect(calcul(D, { bits: 10, bruit: 0.1, fs: 100 }).bilan).toContain('courbe : 0,02 °C');
    expect(calcul(D, { bits: 10, bruit: 0.1, fs: 100 }, 'en').bilan).toContain('amplitude of 0.09 °C');
    expect(calcul(D, { bits: 10, bruit: 0.1, fs: 1 }).bilan).toContain('courbe : 0,14 °C');
    expect(calcul(S, { duree: 20, tau: 10, a: 0.1 }).bilan).toContain('Écart : 0,86 °C');
    expect(calcul(S, { duree: 100, tau: 10, a: 0.1 }).bilan).toContain('Écart : 1,00 °C');
    expect(calcul(S, { duree: 100, tau: 10, a: 0.1 }, 'en').bilan).toContain('Gap: 1.00 °C');
  });
  it('tout reste dans le cadre, à tous les réglages', () => {
    for (const [id, d] of Object.entries(definitions)) {
      const tous = Object.entries(d.reglages).reduce<Record<string, number>[]>((l, [cle, r]) => l.flatMap((v) => r.choix.map((c) => ({ ...v, [cle]: c.valeur }))), [{}]);
      for (const v of tous) {
        const vue = calcul(id, v).dessin(0);
        if (estTableau(vue)) throw new Error('graphique attendu');
        for (const p of vue.series.flatMap((s) => s.points)) {
          expect(p.x).toBeGreaterThanOrEqual(vue.x.min); expect(p.x).toBeLessThanOrEqual(vue.x.max);
          expect(p.y).toBeGreaterThanOrEqual(vue.y.min); expect(p.y).toBeLessThanOrEqual(vue.y.max);
        }
      }
    }
  });
});
