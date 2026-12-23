import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/optique.json';
import definitions, { airy, demiFente, demiTache, DISTANCE, fente, flou, FOCALE, image, PIXEL, premierNoir, profil, tache } from './optique';

const D = definitions['fente-et-tache']!;
const calcul = (a: number, nm: number, langue: 'fr' | 'en' = 'fr') => D.calculer({ a, nm }, langue);

describe('optique, comparée à Python', () => {
  it('caméra : distance de l’image, focale en pixels, millimètres par pixel', () => {
    expect(image(DISTANCE)).toBeCloseTo(python.camera.zi, 5);
    expect(image(DISTANCE) / PIXEL).toBeCloseTo(python.camera.focalePx, 4);
    expect((PIXEL * DISTANCE) / image(DISTANCE)).toBeCloseTo(python.camera.mmParPixel, 6);
    expect((PIXEL * DISTANCE) / FOCALE).toBeCloseTo(python.camera.faux, 6);
  });
  it.each(python.fente)('fente de $a mm, $nm nm', ({ a, nm, noir, moitie, cote }) => {
    // Le premier noir de la somme, à distance finie, est celui de la formule à 0,1 % près.
    expect(Math.abs(premierNoir(a, nm * 1e-6) / noir - 1)).toBeLessThan(1e-3);
    expect(fente(noir / 2, a, nm * 1e-6)).toBeCloseTo(moitie, 2);
    expect(fente(noir * 1.5, a, nm * 1e-6)).toBeCloseTo(cote, 2);
  });
  it('ouverture ronde : premier noir à 1,22 et 84 % de la lumière', () => {
    const q = Math.PI * python.disque.zero;
    expect(tache(q)).toBeLessThan(1e-6);
    let somme = 0;
    for (let i = 0; i < 400; i++) somme += tache((q * (i + 0.5)) / 400) * ((q * (i + 0.5)) / 400) * (q / 400);
    expect(somme / 2).toBeCloseTo(python.disque.part, 3);
    expect(python.disque.zero).toBeCloseTo(1.22, 3);
    expect(python.disque.part).toBeCloseTo(0.84, 2);
  });
  it.each(python.taches)('f/$N, point à $Z mm', ({ N, Z, flou: c, demi }) => {
    expect(flou(N, Z)).toBeCloseTo(c, 4);
    expect(demiTache(N, Z)).toBeCloseTo(demi, 1);
  });
  it.each(python.fft)('la transformée de Fourier d’une image de l’ouverture donne la même tache, f/$N à $Z mm', ({ N, Z, demi }) => {
    expect(Math.abs(demiTache(N, Z) / demi - 1)).toBeLessThan(0.02);
  });
  it.each(python.criteres)('fente, nombre de Fresnel $F', ({ F, demi }) => expect(Math.abs(demiFente(F) / demi - 1)).toBeLessThan(0.01));
});

describe('nombres cités par la leçon', () => {
  it('critère : 1 % sous 0,1, 4 % au-dessus de 3, et rien de bon entre les deux', () => {
    expect(python.limites.onde).toBeLessThan(0.0105);
    expect(python.limites.rayon).toBeLessThan(0.04);
    expect(python.delft).toBeCloseTo(-0.06, 2);
    const l = demiFente(0.5);
    expect(0.5 / l - 1).toBeCloseTo(0.42, 2);
    expect(python.onde / 2 / l - 1).toBeCloseTo(-0.23, 2);
  });
  it('compromis pour 15 mm de relief : f/9,4 par le calcul, f/9,0 par la règle', () => {
    expect(python.meilleur['15'].N).toBeCloseTo(9.4, 1);
    expect(python.meilleur['15'].egal).toBeCloseTo(9.04, 2);
    expect(flou(9.04, 285) / airy(9.04)).toBeCloseTo(1, 2);
    expect(demiTache(8, 285)).toBeLessThan(demiTache(5.6, 285));
    expect(demiTache(11, 285)).toBeLessThan(demiTache(16, 285));
  });
  it('même à F = 3 et à F = 9,1, les rayons (intensité 1) ne voient pas les franges', () => {
    for (const { F, centre, bas, haut } of python.franges) {
      const y = Array.from({ length: 401 }, (_, i) => profil(i / 1000, F, 2000));
      expect(y[0]!).toBeCloseTo(centre, 2);
      expect(Math.min(...y)).toBeCloseTo(bas, 2);
      expect(Math.max(...y)).toBeCloseTo(haut, 2);
      expect(haut - bas).toBeGreaterThan(0.7);
    }
  });
  it('profondeur de champ à 7 µm : 14,8 mm à f/8, 29,6 mm à f/16, 16 mm par la formule approchée', () => {
    const [f8, f16] = [python.champ[0]!, python.champ[1]!];
    for (const v of [f8, f16]) for (const z of [v.pres, v.loin]) expect(flou(v.N, z)).toBeCloseTo(7, 4);
    expect([f8.pres, f8.loin, f8.total, f16.total].map((v) => v.toFixed(1))).toEqual(['292.8', '307.6', '14.8', '29.6']);
    expect(f8.approche / f8.total).toBeCloseTo(1.09, 2);
  });
  it('flou ou tache d’Airy : 2 % sous A/4, 8 % au-dessus de 8A, 5,2 µm pour c = 3 µm', () => {
    expect(python.bornesTache.airy).toBeCloseTo(0.014, 3);
    expect(python.bornesTache.rayon).toBeCloseTo(0.076, 3);
    expect(python.troisMicrons).toBeCloseTo(5.21, 2);
    const z = 1 / (1 / DISTANCE + 0.003 / ((FOCALE / 8) * image(DISTANCE)));
    expect(flou(8, z)).toBeCloseTo(3, 6);
    expect(demiTache(8, z)).toBeCloseTo(python.troisMicrons, 1);
    expect(demiTache(8, DISTANCE) / airy(8)).toBeCloseTo(0.438, 2);
  });
  it('pour 90 % de la lumière, le meilleur réglage devient f/7,3', () => expect(python.meilleur90).toBeCloseTo(7.3, 6));
  it.each(python.lampes)('deux lampes, $n sauts : contraste moyen √(π/4n)', ({ n, moyen }) => {
    expect(Math.abs(moyen / Math.sqrt(Math.PI / (4 * n)) - 1)).toBeLessThan(0.02);
    expect(moyen).toBeCloseTo(n === 100 ? 0.09 : 0.009, n === 100 ? 2 : 3);
  });
  it('tache d’Airy : 11,7 µm à f/8, soit 3,4 pixels', () => {
    expect(airy(8)).toBeCloseTo(11.7, 1);
    expect(airy(8) / 3.45).toBeCloseTo(3.4, 1);
    expect(demiTache(8, 300)).toBeCloseTo(5.1, 1);
  });
  it('le profil derrière la fente garde toute la lumière', () => {
    let somme = 0;
    for (let i = 0; i < 4000; i++) somme += profil(0.005 * (i + 0.5), 1) * 0.01;
    expect(somme).toBeCloseTo(1, 1);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    for (const [a, nm, mm] of [[0.2, 550, '11,0'], [0.1, 550, '22,0'], [0.4, 550, '5,5'], [0.2, 450, '9,0'], [0.2, 650, '13,0']] as const) expect(calcul(a, nm).bilan).toContain(`la tache centrale mesure ${mm} mm.`);
    expect(calcul(0.1, 550, 'en').bilan).toContain('the central spot measures 22.0 mm.');
  });
  it('à tous les réglages, la tache tient dans le cadre et le maximum est au centre', () => {
    for (const a of [0.05, 0.1, 0.2, 0.4]) for (const nm of [450, 550, 650]) {
      const vue = calcul(a, nm).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      expect(premierNoir(a, nm * 1e-6)).toBeLessThan(30);
      const y = vue.series[1]!.points.map((p) => p.y);
      expect(Math.max(...y)).toBeCloseTo(y[200]!, 6);
      expect(y[200]!).toBeGreaterThan(0.98);
      expect(y[200]!).toBeLessThanOrEqual(1);
    }
  });
});
