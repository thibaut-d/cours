import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import python from '../references/filtres-non-lineaires.json';
import definitions, { BRUITS, filtrer, NOMBRES, RELEVES, TIRAGES } from './filtres-non-lineaires';

const sim = definitions['groupe-qui-survit']!;
const vide = (N: number, b: number, q: number) => filtrer(N, b, q).findIndex((e) => e.enA === 0 || e.enA === N);

describe('filtre particulaire, comparé à Python', () => {
  it.each(python.simulateur)('$N particules, bruit $bruit m, tirage $graine', (p) => {
    const e = filtrer(p.N, p.bruit, p.graine);
    expect(e).toHaveLength(RELEVES + 1);
    expect(e[RELEVES]!.enA).toBe(p.en_A);
    expect(100 * e[RELEVES]!.poidsA).toBeCloseTo(p.poids_A, -0.31);
    expect(Math.max(0, vide(p.N, p.bruit, p.graine))).toBe(p.vide);
  });
  it('fréquence des groupes perdus, sur 300 autres tirages', () => {
    for (const { N, bruit, un_perdu } of python.groupes.filter((g) => g.N < 500)) {
      const part = Array.from({ length: 300 }, (_, i) => vide(N, bruit, 1000 + i) > 0).filter(Boolean).length / 3;
      expect(Math.abs(part - un_perdu)).toBeLessThan(10);
    }
  });
  it('la réponse de l’essai vaut pour les quatre tirages', () => {
    const { nombre: N, bruit } = sim.prediction.essai as { nombre: number; bruit: number };
    const survivant = TIRAGES.map((q) => (filtrer(N, bruit, q)[RELEVES]!.enA === N ? 'A' : filtrer(N, bruit, q)[RELEVES]!.enA === 0 ? 'B' : ''));
    expect(survivant).toEqual(['A', 'B', 'A', 'B']);
    for (const b of BRUITS) for (const q of TIRAGES) expect(vide(500, b, q)).toBe(-1);
  });
  it('bilans et instants, à tous les réglages', () => {
    for (const nombre of NOMBRES) for (const bruit of BRUITS) for (const tirage of TIRAGES) for (const l of ['fr', 'en'] as const) {
      const r = sim.calculer({ nombre, bruit, tirage }, l);
      expect(r.images).toBe(RELEVES + 1);
      expect(r.bilan + r.instant(0) + r.instant(RELEVES)).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
});

describe('nombres de la leçon, comparés à la référence', () => {
  const lire = (f: string) => fs.readFileSync(`contenu/superieur/simulation/filtres-non-lineaires/${f}`, 'utf8').replace(/\s+/g, ' ');
  const fr = lire('lecon.yaml'), en = lire('lecon.en.yaml');
  const affiche = (v: number, d: number, francais: string, anglais: string) => {
    const t = v.toFixed(d).replace('-', '−');
    expect(fr).toContain(francais.replace('#', t.replace('.', ',')));
    expect(en).toContain(anglais.replace('#', t));
  };
  const { inconnu, connu, cap, main, groupes, recopie, copies, dimension, hasard_du_nuage: nuage } = python;
  const c20 = cap.find((q) => q.deg === 20)!, perdu = (N: number, b: number) => groupes.find((g) => g.N === N && g.bruit === b)!.un_perdu;
  it('tangente et points sigma', () => {
    affiche(main.d, 2, 'donc à # m de la balise', 'so # m from the beacon');
    affiche(c20.moyenne, 2, 'En moyenne, elle vaut # m', 'On average, it is # m');
    expect(c20.ukf).toBe(c20.moyenne);
    affiche(c20.couv_ekf, 0, 'À 20°, # fois', 'At 20°, # times');
    for (const q of cap) expect(q.couv_ukf).toBe(95);
    affiche(inconnu.ekf.r7.a, 2, 'L’EKF se trompe de # m', 'The EKF is off by # m');
    affiche(inconnu.ukf.r7.a, 2, 'L’UKF essaie les deux côtés : # m', 'The UKF tries both sides: # m');
    affiche(inconnu.ekf_R16.r7.a, 2, 'l’erreur reste à # m', 'the error stays at # m');
    affiche(connu.ekf.r7.a, 2, 'jeu égal, à # m', 'are level, at # m');
    expect(connu.ukf.r7.a).toBe(connu.ekf.r7.a);
    for (const q of [inconnu.ekf_repete, inconnu.ekf]) expect(q.r7.a).toBe(0.37);
    affiche(inconnu.ekf_ordre2.r7.a, 2, 'fait comme l’UKF : # m', 'does as well as the UKF: # m');
    expect(python.huit).toEqual([{ kappa: -5, centre: -1.67, moyenne: 8, variance: -40 }, { kappa: 0, centre: 0, moyenne: 8, variance: 0 }]);
    affiche(python.huit[0]!.variance, 0, 'donnent une variance de #, au lieu de 16', 'give a variance of # instead of 16');
    affiche(python.part_du_mur, 0, 'donne # % de chances au mur', 'a #% chance');
  });
  it('particules', () => {
    affiche(recopie.sans.ne[0]!, 0, 'nₑ vaut déjà #', 'nₑ is already #');
    affiche(recopie.sans.ne[39]!, 1, 'Au relevé 40, il reste #', 'At reading 40, # is left');
    affiche(copies[0]!.valeurs, 0, 'il ne reste que # positions', 'only # different positions');
    affiche(copies[1]!.ancetres, 0, 'descendent de # particules', 'descend from only # starting');
    expect(python.copies_etendue).toEqual([[80, 40, 150], [100, 60, 120]]);
    expect(fr).toContain('il reste 80 positions en médiane, et de 40 à 150');
    expect(en).toContain('80 positions are left as a median, and 40 to 150');
    affiche(python.images.ne[8]!, 0, 'retombe aussitôt à #.', 'falls straight back to #.');
    affiche(nuage[1]!.a_mm, 0, 'varie de # mm sans jamais recopier', 'varies by # mm if we never copy');
    affiche(perdu(20, 0.1), 0, 'disparaît dans # % des trajets avec 20', 'disappears in #% of journeys with 20');
    expect([perdu(100, 0.1), perdu(20, 0.3), perdu(100, 0.3), perdu(500, 0.3)].map(Math.round)).toEqual([33, 59, 4, 0]);
    expect(fr).toContain('dans un tiers environ avec 100, et dans 1 % environ avec 500');
    expect(dimension.lignes.map((l) => l.tire)).toEqual([601, 360, 79, 11]);
    expect(dimension.lignes.map((l) => l.modele)).toEqual([513, 199, 14, 2]);
  });
  it('même départ : les particules parties d’une seule cloche', () => {
    const large = inconnu.part1000_large;
    affiche(large.r7.a, 2, 'elles montent à # m', 'they rise to # m');
    affiche(large.r7.mur, 0, 'il met encore # % de son poids dans le mur', 'puts #% of its weight in the wall');
    expect([large.r7.a, large.r10.c]).toEqual([0.24, 0.24]);
    expect(large.r7.a).toBeGreaterThan(inconnu.ukf.r7.a);
    expect(large.r10.c).toBeGreaterThan(inconnu.ukf.r10.c);
  });
  it('séries longues, notées dans le script (option --complet)', () => {
    const script = fs.readFileSync('scripts/simulation/filtres-non-lineaires.py', 'utf8');
    for (const t of ['33,7 % avec 100 particules, 0,9 % avec 500', 'UKF 0,171 et 0,185', '0,151 et 0,183, avec 4 trajets finis du mauvais côté', 'à 0,002 mm près']) expect(script).toContain(t);
    expect(fr).toContain('4 trajets sur 5 000 finissent du mauvais côté : l’erreur y vaut 0,18 m');
    expect(en).toContain('4 journeys out of 5,000 end on the wrong side: the error there is 0.18 m');
  });
  it('duel et réponse', () => {
    expect([inconnu.deux, inconnu.part1000, inconnu.grille].map((q) => q.r7.a)).toEqual([0.15, 0.15, 0.15]);
    expect([inconnu.ekf, inconnu.ukf, inconnu.deux, inconnu.part1000, inconnu.grille].map((q) => q.r10.c)).toEqual([0.28, 0.18, 0.15, 0.16, 0.15]);
    affiche(inconnu.ukf.r10.c, 2, 'il se trompe de # m sur c', 'it is off by # m on c');
    affiche(inconnu.ekf.r10.c, 2, 'L’EKF reste à # m', 'The EKF stays at # m');
    affiche(inconnu.ekf.r10.couv_c, 0, 'ne contient c que # fois sur 100', 'contains c only # times out of 100');
    expect(inconnu.ekf.r10.couv_a).toBe(64);
    affiche(inconnu.part100.r10.c, 2, 'sur c monte à # m', 'on c rises to # m');
    affiche(inconnu.pari.r7.c, 2, 'couloir au hasard donne # m', 'corridor at random gives # m');
  });
});
