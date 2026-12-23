import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/espace-de-phase-et-equilibres.json';
import definitions, { avancer, energie, euler, lacher, lame, ressort, rk4 } from './espace-de-phase-et-equilibres';

const d = definitions['lame-a-deux-positions']!;
const calcul = (x: number, c: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ x, c }, langue);

describe('plan de phase, comparé à Python', () => {
  it.each(python.simulateur)('départ $x cm, frottement $c', ({ x, c, fin, passages }) => {
    const r = lacher(x, c);
    fin.forEach((v, i) => expect(r.fin[i]).toBeCloseTo(v, 3));
    expect(r.passages).toBe(passages);
  });
  it('Euler et RK4 sur l’oscillateur, après 3 s', () => {
    const taille = ([x, v]: [number, number]) => Math.hypot(x, v / 10);
    for (const { methode, c, h, taille: t } of python.cartes.euler) {
      expect(taille(avancer(methode === 'euler' ? euler : rk4, ressort(c), [1, 0], 3, h).at(-1)!)).toBeCloseTo(t, 3);
    }
  });
  it('l’énergie ne monte jamais avec un frottement', () => {
    const e = avancer(rk4, lame(2), [8.5, 0], 6, 0.002).map(energie);
    for (let i = 1; i < e.length; i++) expect(e[i]! - e[i - 1]!).toBeLessThan(1e-9);
  });
});

describe('nombres des cartes', () => {
  const fin = (x: number, v: number, c = 2) => avancer(rk4, lame(c), [x, v], 8, 0.002).at(-1)![0];
  it('écart avec le système linéarisé pendant 1 s : 1,33 cm depuis 7 cm, 0,94 cm depuis 3 cm', () => {
    const ecart = (e: number) => {
      const droit = avancer(rk4, ressort(2), [e, 0], 1, 0.002);
      return Math.max(...avancer(rk4, lame(2), [5 + e, 0], 1, 0.002).map((u, i) => Math.abs(u[0] - 5 - droit[i]![0])));
    };
    for (const [e, attendu] of python.cartes.loupe) expect(ecart(e!)).toBeCloseTo(attendu!, 2);
    expect(ecart(2)).toBeCloseTo(1.33, 2);
    expect(ecart(-2)).toBeCloseTo(0.94, 2);
  });
  it('sans vitesse, l’arrivée change de côté vers 7,8, 9,6 et 11,4 cm', () => {
    const bornes = python.cartes.bornes['2'].slice(-4, -1);
    expect(bornes).toHaveLength(3);
    [7.8, 9.6, 11.4].forEach((b, i) => {
      const [avant, apres] = bornes[i]!;
      expect(Math.abs((avant! + apres!) / 2 - b)).toBeLessThan(0.05);
      expect(fin(avant!, 0) * fin(apres!, 0)).toBeLessThan(0);
    });
  });
  it('sur la droite d’entrée, la vraie lame passe le milieu et finit à gauche', () => {
    for (const [x, v, cote] of python.cartes.entree) {
      expect(cote).toBe(-5);
      expect(v!).toBeCloseTo((-1 - Math.sqrt(51)) * x!, 1);
      expect(fin(x!, (-1 - Math.sqrt(51)) * x!)).toBeCloseTo(-5, 1);
    }
  });
  it('le passage est à 312,5 cm²/s² par kilogramme, soit 0,03125 J pour 1 kg', () => {
    expect(energie([0, 0])).toBe(312.5);
    for (const [x, v, e] of python.cartes.energie) expect(energie([x!, v!])).toBeCloseTo(e!, 6);
    expect(python.cartes.joules).toBeCloseTo(0.03125, 8);
  });
});

describe('ce que montre le simulateur', () => {
  it('le texte est vrai à tous les réglages', () => {
    for (const x of d.reglages['x']!.choix) for (const c of d.reglages['c']!.choix) {
      const r = lacher(x.valeur, c.valeur);
      const [fr, en] = [calcul(x.valeur, c.valeur), calcul(x.valeur, c.valeur, 'en')];
      expect(Math.abs(Math.abs(r.fin[0]) - 5)).toBeLessThan(0.05);
      expect(fr.bilan).toContain(r.fin[0] > 0 ? 'à droite : x = 5,0 cm' : 'à gauche : x = −5,0 cm');
      expect(en.bilan).toContain(r.fin[0] > 0 ? 'on the right: x = 5.0 cm' : 'on the left: x = −5.0 cm');
      for (let i = 0; i < fr.images; i++) {
        const vue = fr.dessin(i);
        if (estTableau(vue)) throw new Error('graphique attendu');
        expect(vue.series.every((s) => s.points.every((p) => Math.abs(p.x) <= 12 && Math.abs(p.y) <= 100))).toBe(true);
      }
    }
  });
  it('la question, l’essai et l’explication', () => {
    expect(calcul(8.5, 2).bilan).toContain('à gauche : x = −5,0 cm après 6 s. Elle a franchi le milieu 1 fois.');
    expect(calcul(10.5, 2).bilan).toContain('à droite');
    expect(calcul(10.5, 2).bilan).toContain('2 fois');
    expect(calcul(8.5, 5).bilan).toContain('à droite');
    expect(calcul(10.5, 5).bilan).toContain('à gauche');
    expect(valeursInitiales(d)).not.toEqual(d.prediction.essai);
  });
});
