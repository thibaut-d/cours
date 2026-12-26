import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/projet-ecoulement.json';
import definitions, { calcul, COTE, decoder, enHertz, frequence, morceler, phase, PHASES, REYNOLDS, tours, vitesse } from './projet-ecoulement';

const D = definitions['rythme-des-tourbillons']!;
const lancer = (re: number, langue: 'fr' | 'en' = 'fr') => D.calculer({ re }, langue);
const vues = (re: number, k: number) => calcul(re).vues[k]!.split('|').map(decoder);

describe('écoulement autour d’un obstacle, comparé à Python', () => {
  it('le simulateur reprend les calculs à 8 cases par côté', () => {
    expect(calcul(100).st).toBeCloseTo(python.grille['8'], 4);
    REYNOLDS.slice(1).forEach((re, i) => expect(calcul(re).st).toBeGreaterThan(calcul(REYNOLDS[i]!).st));
    expect(python.programmes_identiques).toBe(true);
    expect(Math.abs(python.six_cases - calcul(100).st)).toBeLessThan(0.001);
  });
  it('conversions en hertz de la leçon', () => {
    expect(vitesse(100)).toBeCloseTo(0.02, 12);
    expect(enHertz(python.grille['64'], 0.02, COTE)).toBeCloseTo(python.hertz.tige, 2);
    expect(enHertz(python.grille['64'], 5, 0.1)).toBeCloseTo(python.hertz.mat_a_tort, 1);
  });
  it('ordre, marge et verdict, refaits ici', () => {
    const [a, b, c] = [python.grille['16'], python.grille['32'], python.grille['64']];
    const p = Math.log2((b - a) / (c - b)), gci = (3 * Math.abs(c - b)) / (2 ** p - 1);
    expect(p).toBeCloseTo(python.ordre, 1);
    expect(gci).toBeCloseTo(python.gci, 4);
    expect(c - 0.146).toBeCloseTo(python.E, 4);
    expect(Math.abs(python.E) + 2 * python.u_val).toBeLessThan(0.0073);
  });
});

describe('les images et le signal du simulateur', () => {
  it('un tour : le signal part de zéro, et la seconde moitié est l’opposé de la première', () => {
    for (const re of REYNOLDS) {
      const s = calcul(re).signal, haut = Math.max(...s);
      expect(s).toHaveLength(PHASES);
      expect(Math.abs(s[0]!)).toBeLessThan(0.07 * haut);
      expect(s[1]!).toBeGreaterThan(0);
      for (let k = 0; k < 8; k++) expect(Math.abs(s[k]! + s[k + 8]!)).toBeLessThan(0.1 * haut);
    }
  });
  it('les gouttes restent hors du carré et dans le dessin', () => {
    for (const re of REYNOLDS) for (let k = 0; k < PHASES; k++) for (const p of vues(re, k).flat()) {
      expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeGreaterThan(0.45);
      expect(p.x > -1.53 && p.x < 10.51 && Math.abs(p.y) < 4).toBe(true);
    }
    expect(decoder('###')).toEqual([{ x: -1.52, y: -4 }]);
    expect(morceler([{ x: 0, y: 0 }, { x: 0.2, y: 0 }, { x: 2, y: 0 }]).length).toBe(1);
  });
  it('à tous les réglages : nombres affichés justes, dans les deux langues', () => {
    for (const re of REYNOLDS) for (const langue of ['fr', 'en'] as const) {
      const r = lancer(re, langue);
      expect(r.images).toBe(41);
      expect(Number(/(\d+) (tours|full)/.exec(r.bilan)![1])).toBe(Math.floor(tours(re, r.images! - 1)));
      for (let i = 0; i < r.images!; i++) {
        expect(phase(re, i)).toBeLessThan(PHASES);
        expect(estTableau(r.dessin(i))).toBe(false);
        expect(r.instant!(i)).not.toMatch(/undefined|NaN|\{/);
        if (langue === 'en') expect(r.instant!(i) + r.bilan).not.toMatch(/\d,\d/);
      }
    }
  });
  it('la bonne réponse et les nombres de l’explication sont ceux du simulateur', () => {
    const [f, bonne] = [frequence(120) / frequence(60), D.prediction!];
    expect(f).toBeGreaterThan(2.4);
    expect(f).toBeLessThan(2.55);
    expect(bonne.bonne).toBe(2);
    for (const [re, a, b] of [[60, '0,31', '0,13'], [120, '0,76', '0,16']] as const) for (const t of [a, b]) {
      expect(lancer(re).bilan).toContain(t);
      expect(bonne.explication.fr).toContain(t);
      expect(lancer(re, 'en').bilan).toContain(t.replace(',', '.'));
      expect(bonne.explication.en).toContain(t.replace(',', '.'));
    }
  });
});
