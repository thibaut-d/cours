import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/systemes-raides.json';
import definitions, { avancer, degres, DUREE, exacte, FACTEURS, matrice, valeursPropres, type NomMethode } from './systemes-raides';

const METHODES: NomMethode[] = ['euler', 'rk4', 'implicite', 'trapezes'];
const pieces = python.simulateur as { c: number; methode: NomMethode; minutes: number; pire: number; fin: number; debut: number[] }[];
const trouver = (c: number, m: NomMethode, minutes: number) => pieces.find((p) => p.c === c && p.methode === m && p.minutes === minutes)!;
const relatif = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1e-4 * Math.max(1, Math.abs(b)));

describe('pièce à deux températures, comparée à Python', () => {
  it('valeurs propres', () => valeursPropres(matrice()).forEach((v, i) => expect(v).toBeCloseTo(python.propres[i]!, 5)));
  it.each(pieces)('$methode, $minutes min, $c MJ/K', ({ c, methode, minutes, pire, fin, debut }) => {
    const [A, h] = [matrice(c), minutes / 60];
    const u = avancer(methode, A, h, DUREE);
    const e = u.map((x, i) => Math.abs(x[0] - exacte(A, i * h)[0]));
    relatif(Math.max(...e), pire);
    relatif(e.at(-1)!, fin);
    debut.forEach((t, i) => relatif(u[i + 1]![0] + 5, t));
  });
});

const reglages = (id: string) => {
  const r = definitions[id]!.reglages;
  return (r['c']?.choix ?? [{ valeur: 0.1 }]).flatMap((c) => r['methode']!.choix.flatMap((m) => r['minutes']!.choix.map((h) => ({ methode: m.valeur, minutes: h.valeur, c: c.valeur }))));
};

describe('nombres cités dans la leçon', () => {
  it('écarts de l’air aux mêmes instants', () => {
    expect(python.air['euler 12']).toEqual({ '1 h': 0.84, '24 h': 0.03 });
    expect(python.air['implicite 60']).toEqual({ '1 h': 0.26, '24 h': 0.14 });
    expect(python.air['implicite 12']['24 h']).toBe(0.03);
    expect(python.pose.lent_1h).toEqual([0.2, 0.24]);
  });
  it('solve_ivp : des conclusions, pas des comptes', () => {
    const { compte, tolerance, pas_moyen_rk45_18_a_24_min: pas45 } = python.solveurs;
    expect(compte['1'].plus_de_3).toEqual([false, false, false]);
    expect(compte['24'].plus_de_3).toEqual([true, true, true]);
    expect(compte['100'].plus_de_10).toEqual([true, true, true]);
    expect(tolerance).toEqual({ ecart_fond: true, radau_plus_que_rk45: true, tous_sous_2_5: true });
    expect(pas45).toEqual([true, true]);
  });
});

describe('ce que montrent les simulateurs', () => {
  it.each(Object.keys(definitions))('%s : le texte est vrai à tous les réglages', (id) => {
    for (const v of reglages(id)) {
      const m = METHODES[v.methode]!;
      const p = trouver(v.c, m, v.minutes);
      const [fr, en] = [definitions[id]!.calculer(v, 'fr'), definitions[id]!.calculer(v, 'en')];
      const explose = Math.abs(FACTEURS[m]((v.minutes / 60) * valeursPropres(matrice(v.c))[0])) > 1;
      expect(explose).toBe(p.fin > 100);
      expect(p.pire < 4).toBe(!explose);
      expect(fr.bilan.includes('Le calcul explose')).toBe(explose);
      expect(en.bilan.includes('blows up')).toBe(explose);
      expect(fr.bilan).toContain(degres(p.fin, 'fr', 2));
      expect(en.bilan).toContain(degres(p.fin, 'en', 2));
      if (!explose) expect(fr.bilan).toContain(degres(p.pire, 'fr', 2));
      expect(fr.images).toBe(600 / v.minutes + 1);
      expect(fr.images).toBeLessThanOrEqual(120);
      const vue = fr.dessin(fr.images - 1);
      if (estTableau(vue)) throw new Error('graphique attendu');
      expect(vue.series[1]!.points).toHaveLength(fr.images);
      if (!explose) for (const q of vue.series[1]!.points) expect(q.y > 0 && q.y < 30).toBe(true);
    }
  });
  it('questions, essais et explications', () => {
    const [a, z] = [definitions['air-qui-explose']!, definitions['zigzag-des-trapezes']!];
    for (const d of [a, z]) expect(valeursInitiales(d)).not.toEqual(d.prediction.essai);
    expect(a.calculer(a.prediction.essai, 'fr').instant(3)).toBe('Après 1 h : air calculé 23,4 °C, vraie température 16,7 °C.');
    expect(a.calculer(a.prediction.essai, 'en').instant(3)).toBe('After 1 h: calculated air 23.4 °C, true temperature 16.7 °C.');
    expect(a.calculer({ methode: 0, minutes: 15, c: 0.1 }, 'fr').bilan).toContain('explose.');
    expect(a.calculer({ methode: 1, minutes: 15, c: 0.1 }, 'fr').bilan).toContain('n’explose pas');
    // Le plus grand pas permis change avec la capacité de l’air, pour RK4.
    const tient = (c: number) => a.reglages['minutes']!.choix.filter((h) => a.calculer({ methode: 1, minutes: h.valeur, c }, 'fr').bilan.includes('n’explose pas')).length;
    expect([0.05, 0.1, 0.2].map(tient)).toEqual([1, 3, 5]);
    expect(z.calculer(valeursInitiales(z), 'fr').bilan).toContain('il reste 0,02 °C');
    expect(z.calculer(z.prediction.essai, 'fr').bilan).toContain('il reste 0,76 °C');
    // Trois choix séparés : sous 0,1 °C, proche de 1 °C, plus de 3 °C. Un seul est vrai.
    const fin = trouver(0.1, 'trapezes', 120).fin;
    expect([fin < 0.1, Math.abs(fin - 1) < 0.5, fin > 3]).toEqual([0, 1, 2].map((i) => i === z.prediction.bonne));
    expect(z.calculer({ methode: 2, minutes: 120 }, 'fr').bilan).toContain('il reste 0,37 °C');
  });
});
