import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/svd-et-acp.json';
import definitions, { comparer, decomposer, garder, image, svd } from './svd-et-acp';

const d = definitions['plaque-en-couches']!;

describe('SVD par rotations de Jacobi, comparée à LAPACK', () => {
  it.each(python.plaque)('plaque à $angle° : valeurs singulières et pixels faux', ({ angle, total, s, faux }) => {
    const dec = decomposer(angle);
    s.forEach((v, i) => expect(dec.s[i]).toBeCloseTo(v, 5));
    faux.forEach((n, i) => expect(comparer(image(angle), garder(dec, i + 1))).toEqual({ faux: n, total }));
  });
  it('toutes les couches redonnent l’image', () => {
    for (const angle of [0, 20]) {
      const [a, m] = [image(angle), garder(decomposer(angle), 28)];
      a.forEach((l, i) => l.forEach((v, j) => expect(m[i]![j]).toBeCloseTo(v, 9)));
    }
  });
  it('la matrice de la leçon, [1,2 0,4 ; 1,1 1,2] : 2 et 0,5', () => {
    const { s } = svd([[1.2, 0.4], [1.1, 1.2]]);
    expect(s[0]).toBeCloseTo(2, 12);
    expect(s[1]).toBeCloseTo(0.5, 12);
  });
});

describe('ce que dit le simulateur', () => {
  it('au départ, 1 couche', () => {
    const r = d.calculer(valeursInitiales(d), 'fr');
    expect(r.instant(0)).toBe('Couches gardées : 1 sur 28. Plaque droite.');
    expect(r.bilan).toContain('Pixels faux sur la plaque : 113 sur 576.');
  });
  it('les nombres de l’explication sont affichés', () => {
    expect(d.calculer({ couches: 6, angle: 0 }, 'fr').bilan.replace(/\s/g, ' ')).toBe('Pixels faux sur la plaque : 0 sur 576. Nombres à garder : 438, contre 1 232 pour l’image entière.');
    expect(d.calculer({ couches: 6, angle: 0 }, 'en').bilan).toBe('Wrong pixels on the sign: 0 out of 576. Numbers to store: 438, against 1,232 for the whole image.');
  });
  it('ce que la leçon en dit : moins de 6 ne suffit pas ; penchée, il en faut 14', () => {
    const [droite, penchee] = python.plaque as [(typeof python.plaque)[0], (typeof python.plaque)[0]];
    expect(droite.faux.findIndex((n) => n === 0)).toBe(5);
    expect(droite.faux[4]).toBe(8);
    expect(droite.regle[0]).toEqual([90, 4, 34]); // la règle « garder 90 % des carrés » échoue
    expect(penchee.faux.findIndex((n) => n === 0)).toBe(13);
    for (const p of python.plaque) expect(p.faux.slice(p.faux.indexOf(0)).every((n) => n === 0)).toBe(true);
    expect(d.calculer({ couches: 6, angle: 20 }, 'fr').bilan).toContain('25 sur 578');
  });
  it('les nombres du texte qui ne sortent d’aucun programme affiché', () => {
    const l = python.lecon;
    expect(l.ecart_sans_bruit).toBeCloseTo(0.03, 2);
    expect(l.non_centre).toEqual([9122, 99.9, 0.03, 0.034]);
    expect([l.correlation_v1, l.correlation_chauffage]).toEqual([[0.93, 0.35, -0.45], [0, -0.34]]);
    expect([l.machine_seule, l.machine_cherchee]).toEqual([3.9, [13, 0.13, 0.007]]);
    expect(l.bruit_pur).toEqual([9.2, 9.5]);
    expect(l.capteur_bruyant).toEqual([28.4, 33.8, 0.97]);
    expect([l.source_mobile_motifs, l.source_fixe_motifs]).toEqual([6, 1]);
    expect(l.station.map((v) => v.toFixed(2))).toEqual(['79.53', '99.96', '60.00']);
    expect(l.rangs_carre).toEqual([2, 1]);
  });
  it('le tracé reste dans le cadre et léger', () => {
    for (const couches of [1, 3, 6, 14, 28]) for (const angle of [0, 20]) {
      const vue = d.calculer({ couches, angle }, 'fr').dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      expect(vue.series.length).toBeLessThan(500);
      for (const s of vue.series) for (const p of s.points) {
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.x).toBeLessThanOrEqual(44);
        expect(p.y).toBeGreaterThan(0);
        expect(p.y).toBeLessThan(28);
      }
    }
  });
});
