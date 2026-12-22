import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/valeurs-propres.json';
import definitions, { DEPARTS, deuxMasses, directions, image, pulsations, valeursPropres } from './valeurs-propres';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);
const chiffres = (t: string) => t.replace(/[\u00a0\u202f]/g, ' ');

describe('directions conservées et deux masses, comparées à Python', () => {
  it.each(python.directions)('directions de [2 $b ; $c 2]', ({ b, c, attendu }) => {
    const { toutes, liste } = directions(b, c);
    expect(toutes).toBe(attendu === 'toutes');
    if (typeof attendu === 'string') return;
    expect(liste.map((d) => d.angle)).toEqual(attendu.map((d) => d.angle));
    liste.forEach((d, i) => expect(d.facteur).toBeCloseTo(attendu[i]!.facteur, 6));
  });
  it.each(python.masses)('départ $depart, ressort du milieu $milieu N/m, $t s', ({ depart, milieu, t, x }) => {
    const y = deuxMasses(DEPARTS[depart]!, milieu, t);
    expect(y[0]).toBeCloseTo(x[0]!, 5);
    expect(y[1]).toBeCloseTo(x[1]!, 5);
  });
  it('valeurs propres citées dans la leçon', () => {
    const [grande, petite] = valeursPropres(-0.15, 0.05, 0.05, -0.15);
    expect([petite!.re, grande!.re]).toEqual(python.deux_pieces.valeurs.map((v) => expect.closeTo(v, 6)));
    valeursPropres(0, 1, -100, -2).forEach((v, i) => {
      expect(v.re).toBeCloseTo(python.oscillateur[i]![0]!, 6);
      expect(v.im).toBeCloseTo(python.oscillateur[i]![1]!, 6);
    });
    expect(python.deux_pieces.x10.map((v) => (v + 5).toFixed(1))).toEqual(['9.4', '8.0']);
    expect(python.croissance_passagere.max).toBeCloseTo(2.02, 2);
    expect(python.croissance_passagere.t).toBeCloseTo(0.68, 2);
    expect(python.croissance_passagere.a_4).toBeCloseTo(0.14, 2);
    expect(python.polynome_40.reste_max).toBeGreaterThan(1);
    expect(python.polynome_40.bornes[0]).toBeGreaterThan(0);
    expect(python.polynome_40.bornes[1]).toBeLessThan(4);
    expect(python.chaine.valeurs.map((v) => v.toFixed(3))).toEqual(['0.022', '0.089', '0.198']);
  });
  it('les formes de 20 masses dessinées sont des sinus', () => {
    python.chaine.formes.forEach((forme, j) => {
      const s = forme.map((_, i) => Math.sin(((j + 1) * Math.PI * (i + 1)) / 21));
      const haut = Math.max(...s.map(Math.abs));
      forme.forEach((v, i) => expect(v).toBeCloseTo(s[i]! / haut, 5));
    });
  });
});

describe('ce que disent les simulateurs', () => {
  it('les directions annoncées restent sur leur droite', () => {
    expect(image(-1, -1, 1, 1)).toEqual({ x: 1, y: 1 });
    expect(image(-1, -1, 1, -1)).toEqual({ x: 3, y: -3 });
    const d = definitions['directions-conservees']!;
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toContain('Directions conservées : 2, à 45°');
    const r = calcul('directions-conservees', { b: -1, c: 0 });
    expect(r.bilan).toBe('Directions conservées : 1, à 0° (flèche × 2).');
    const memes = Array.from({ length: r.images }, (_, i) => r.instant(i)).filter((t) => t.includes('même droite'));
    expect(memes).toHaveLength(1);
    expect(calcul('directions-conservees', { b: -1, c: 1 }).bilan).toContain('aucune');
    expect(calcul('directions-conservees', { b: -1, c: 0 }, 'en').bilan).toContain('kept: 1, at 0°');
  });
  it('les nombres de l’explication des deux masses sont affichés', () => {
    const bilan = calcul('deux-masses', { depart: 0, milieu: 10 }).bilan;
    for (const t of ['1,00 cm', '3,15 s', '10,00 et 10,95 rad/s']) expect(chiffres(bilan)).toContain(t);
    const en = calcul('deux-masses', { depart: 0, milieu: 10 }, 'en').bilan;
    for (const t of ['1.00 cm', '3.15 s', '10.00 and 10.95 rad/s']) expect(chiffres(en)).toContain(t);
    // Vers 3,15 s, la masse 1 est presque arrêtée : elle ne s’écarte plus de 0,1 cm pendant toute une oscillation.
    for (let t = 3; t <= 3.5; t += 0.01) expect(Math.abs(deuxMasses([1, 0], 10, t)[0])).toBeLessThan(0.15);
    // Décalage d’un demi-tour entre les deux formes.
    const [a, b] = pulsations(10);
    expect((b - a) * 3.3).toBeCloseTo(Math.PI, 1);
  });
  it('un départ selon une forme propre garde cette forme', () => {
    for (const milieu of [10, 50, 100]) for (let t = 0; t < 4; t += 0.13) {
      const [a, b] = deuxMasses([1, 1], milieu, t);
      const [c, d] = deuxMasses([1, -1], milieu, t);
      expect(a).toBeCloseTo(b, 9);
      expect(c).toBeCloseTo(-d, 9);
    }
  });
  it('les courbes restent dans le cadre', () => {
    for (const milieu of [10, 50, 100]) {
      const r = calcul('deux-masses', { depart: 0, milieu });
      const vue = r.dessin(r.images - 1);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const q of s.points) expect(Math.abs(q.y)).toBeLessThanOrEqual(1.5);
    }
  });
});
