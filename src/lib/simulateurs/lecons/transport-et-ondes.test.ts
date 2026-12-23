import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/transport-et-ondes.json';
import definitions, { allure, AMONT, avancer, bosse, bouffee, CENTRE, corde, erreurDepart, facteur, largeur, LAX, module } from './transport-et-ondes';

const D = definitions['front-transporte']!;
const calcul = (s: number, co: number, langue: 'fr' | 'en' = 'fr') => D.calculer({ s, co }, langue);

describe('transport et ondes, comparé à Python', () => {
  it.each(python.bouffee)('schéma $schema, Co = $co', ({ schema, co, noeuds, T }) => {
    const calcule = avancer(bouffee(), co, schema, Math.round(50 / co));
    noeuds.forEach((i, k) => expect(calcule[i]!).toBeCloseTo(T[k]!, 5));
  });
  it.each(python.bosse)('bosse, Δx = $dx, Co = $co', ({ dx, co, sommet }) => {
    expect(Math.max(...avancer(bosse(Math.round(14 / dx) + 1, dx), co, AMONT, Math.round(5 / dx / co)))).toBeCloseTo(sommet, 5);
  });
  it.each(python.sinus)('sinusoïde, $points points par longueur d’onde', ({ points, reste, vitesse }) => {
    [AMONT, LAX].forEach((s, k) => {
      const theta = (2 * Math.PI) / points;
      expect(module(facteur(s, 0.5, theta)) ** 100).toBeCloseTo(reste[k]!, 6);
      expect(allure(s, 0.5, theta)).toBeCloseTo(vitesse[k]!, 6);
    });
  });
  it.each(python.corde)('corde, bord $bord, bosse de $w m', ({ bord, w, haut, bas }) => {
    const y = corde(bord, 0.1, { w });
    expect(Math.max(...y)).toBeCloseTo(haut, 6);
    expect(Math.min(...y)).toBeCloseTo(bas, 6);
  });
});

describe('nombres cités par la leçon', () => {
  it.each(python.depart)('premier pas, $n cases', ({ n, naif, bon }) => {
    expect(erreurDepart(n, true)).toBeCloseTo(naif, 7);
    expect(erreurDepart(n, false)).toBeCloseTo(bon, 7);
  });
  it('bord sortant : moitié moins de retour avec deux fois plus de cases, 0,06 % puis 0,6 % avec la règle centrée', () => {
    expect(Math.max(...corde(2, 0.1, { n: 200 }).map(Math.abs))).toBeCloseTo(python.sortie[0]!.reste, 6);
    expect((100 * python.sortie[0]!.reste) / 2).toBeCloseTo(0.22, 2);
    expect((100 * python.sortie[1]!.reste) / 2).toBeCloseTo(0.06, 2);
    expect((100 * python.sortie[2]!.reste) / 2).toBeCloseTo(0.6, 1);
  });
  it('Lax-Wendroff : |G|² du volet, stable pour Co entre −1 et 1', () => {
    for (const co of [-1.1, -1, -0.5, 0.3, 0.8, 1, 1.1]) {
      const g = Array.from({ length: 181 }, (_, d) => (d * Math.PI) / 180).map((a) => {
        const m = module(facteur(LAX, co, a));
        expect(m ** 2).toBeCloseTo(1 - 4 * co ** 2 * (1 - co ** 2) * Math.sin(a / 2) ** 4, 10);
        return m;
      });
      expect(Math.max(...g) <= 1 + 1e-9).toBe(Math.abs(co) <= 1);
    }
  });
  it('gaine à deux vitesses : 1,13 m', () => {
    const co = Array.from({ length: 121 }, (_, i) => (i <= 50 ? 0.5 : 1));
    expect(python.deux).toBeCloseTo(1.13, 2);
    expect(largeur(avancer(bouffee(), co, AMONT, 80))).toBeCloseTo(python.deux, 4);
  });
  it('grille deux fois plus fine : 0,91 m pour l’amont, 12,2 °C pour Lax-Wendroff', () => {
    expect(largeur(avancer(bouffee(241, 0.05), 0.5, AMONT, 200), 0.05)).toBeCloseTo(0.91, 2);
    expect(Math.max(...avancer(bouffee(241, 0.05), 0.5, LAX, 200))).toBeCloseTo(12.2, 1);
    expect(Math.max(...avancer(bouffee(), 0.5, LAX, 100))).toBeCloseTo(12, 1);
    expect(Math.min(...avancer(bouffee(), 0.5, LAX, 100))).toBeCloseTo(-2, 1);
  });
});
describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    expect(calcul(AMONT, 0.5).bilan).toBe('Après 50 s : le front passe de 9 à 1 °C en 1,28 m. Plus haut : 10,0 °C. Plus bas : 0,0 °C.');
    expect(calcul(AMONT, 0.25).bilan).toContain('en 1,57 m.');
    expect(calcul(AMONT, 1).bilan).toContain('en 0,08 m.');
    expect(calcul(AMONT, 0.25, 'en').bilan).toContain('over 1.57 m.');
  });
  it('le schéma centré explose à tous les réglages, les deux autres seulement à Co = 1,25', () => {
    for (const s of [AMONT, CENTRE, LAX]) for (const co of [0.25, 0.5, 1, 1.25]) expect(calcul(s, co).bilan.includes('explosé')).toBe(s === CENTRE || co > 1);
  });
  it('sans explosion, les courbes restent dans le cadre et la quantité de chaleur ne change pas', () => {
    for (const s of [AMONT, LAX]) for (const co of [0.25, 0.5, 1]) {
      const r = calcul(s, co);
      for (let i = 0; i < r.images; i++) {
        const vue = r.dessin(i);
        if (estTableau(vue)) throw new Error('graphique attendu');
        const y = vue.series[1]!.points.map((p) => p.y);
        expect(Math.min(...y)).toBeGreaterThanOrEqual(vue.y.min);
        expect(Math.max(...y)).toBeLessThanOrEqual(vue.y.max);
        expect(y.reduce((a, b) => a + b, 0) / 310).toBeCloseTo(1, 2);
      }
    }
  });
  it('la largeur du départ est celle d’un saut entre deux nœuds', () => expect(largeur(bouffee())).toBeCloseTo(0.08, 10));
});
