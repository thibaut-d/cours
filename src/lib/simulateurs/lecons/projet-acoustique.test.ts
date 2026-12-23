import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/projet-acoustique.json';
import definitions, { A, AUCUN, B, baisse, LES_DEUX, propager, zoneCalme } from './projet-acoustique';

const CAS = [AUCUN, A, B, LES_DEUX];
const film = (z: number, f: number, langue: 'fr' | 'en' = 'fr') => definitions['bouffee-et-panneau']!.calculer({ z, f }, langue);
const carte = (x: number, p: number, f: number, langue: 'fr' | 'en' = 'fr') => definitions['ou-placer-le-panneau']!.calculer({ x, p, f }, langue);

describe('salle, comparée à Python', () => {
  it.each(python.salles)('machine à $x m, $f Hz', ({ x, f, m, niveaux }) => {
    CAS.forEach((panneaux, k) => expect(propager({ x, panneaux, f, m }).niveau).toBeCloseTo(niveaux[k]!, 5));
  });
  it.each(python.total)('panneau qui absorbe tout de face, $f Hz', ({ f, niveau }) => {
    expect(propager({ x: 1, panneaux: A, f, z: 1 }).niveau).toBeCloseTo(niveau, 5);
  });
  it('murs rigides : le calcul tend vers la somme exacte des modes, environ quatre fois plus près à chaque grille', () => {
    for (const { f, exact } of python.rigide) {
      const e = [10, 20].map((m) => propager({ x: 1, panneaux: AUCUN, f, m, murs: 1e12 }).niveau - exact);
      expect(Math.abs(e[0]!)).toBeLessThan(0.2);
      expect(e[0]! / e[1]!).toBeGreaterThan(3);
      expect(e[0]! / e[1]!).toBeLessThan(5);
    }
  });
});

describe('phrases de la leçon', () => {
  it('une grille deux fois plus fine change chaque baisse de 0,06 dB au plus', () => {
    python.fines.forEach(({ f, m, baisses }) => [A, B, LES_DEUX].forEach((panneaux, k) => {
      expect(Math.abs(baisse({ x: 1, panneaux, f, m: m / 2 }) - baisses[k]!)).toBeLessThan(0.06);
    }));
  });
  it('déplacer de 20 cm : A garde la meilleure pire baisse, aucun panneau seul n’atteint 3 dB, les deux y arrivent 2 fois sur 8', () => {
    for (const { pires: [a, b] } of python.deplacements) {
      expect(a!).toBeGreaterThan(b!);
      expect(a!).toBeLessThan(3);
    }
    expect(python.deplacements.filter(({ pires }) => pires[2]! >= 3)).toHaveLength(2);
  });
  it('à 100 Hz, B l’emporte nettement', () => {
    expect(baisse({ x: 1, panneaux: A, f: 100 })).toBeCloseTo(python.cent[0]!, 5);
    expect(python.cent[1]! - python.cent[0]!).toBeGreaterThan(1.5);
  });
  it('échanger la machine et un point d’écoute ne change rien (réciprocité), même avec un panneau', () => {
    // Machine en (1 ; 1) et écoute en (5 ; 1), puis l’inverse.
    const [ny, m] = [41, 10];
    const lire = (x: number, vers: number) => propager({ x, panneaux: A, f: 250 }).carres[vers * m * ny + m]!;
    expect(lire(1, 5) / lire(5, 1)).toBeCloseTo(1, 9);
  });
});

describe('conditions de la réponse', () => {
  const dit = python.phrases;
  const pires = (cas: number[][]) => [0, 1, 2].map((k) => Math.min(...cas.map((b) => b[k]!)));
  it('sur 200 ms, les huit déplacements passent 3 dB avec les deux panneaux, et A garde la tête', () => {
    for (const { pires200: [a, b, deux] } of python.deplacements) {
      expect(deux!).toBeGreaterThan(3);
      expect(a!).toBeGreaterThan(b!);
    }
    expect(pires(python.long).map((v) => v.toFixed(1))).toEqual(['2.6', '2.2', '4.0']);
  });
  it('avec z = 4, les deux panneaux manquent le but', () => {
    expect(dit.z4.map((v) => v.toFixed(2))).toEqual(['3.26', '2.96', '2.77']);
    expect(baisse({ x: 1, panneaux: LES_DEUX, f: 250, z: 4 })).toBeCloseTo(dit.z4[1]!, 5);
  });
  it('bout du panneau compté à moitié : l’ordre 2 revient, et le but reste atteint', () => {
    const [a, b, c] = dit.bouts as [number, number, number];
    expect((a - b) / (b - c)).toBeGreaterThan(3.5);
    const [g, h, i] = [baisse({ x: 1, panneaux: LES_DEUX, f: 125 }), python.fines[0]!.baisses[2]!, dit.troisieme[2]!];
    expect((g - h) / (h - i)).toBeCloseTo(2.5, 0);
    expect(dit.bouts500).toBeGreaterThan(3);
  });
  it('l’avance de A sur B tient sur la grille fine : 0,24 puis 0,23 dB', () => {
    const [a, b] = pires(python.fines.map((c) => c.baisses));
    expect(a! - b!).toBeCloseTo(0.227, 3);
  });
  it('fréquences : A aggrave à 90 Hz, puis ne perd jamais plus de 0,01 dB de 140 à 500 Hz', () => {
    expect(dit.f90[0]!).toBeCloseTo(-0.3, 1);
    for (const { baisses: [a, b] } of dit.balayage) expect(a! - b!).toBeGreaterThan(-0.01);
  });
  it('machine au milieu ou à 50 cm : B passe devant', () => {
    expect(dit.milieu500[1]!).toBeGreaterThan(dit.milieu500[0]!);
    expect(dit.loin[1]!).toBeGreaterThan(dit.loin[0]!);
  });
  it('au bureau, la pression reste sous 2 Pa, et les échos dominent le son direct', () => {
    for (const pic of dit.pics) expect(pic).toBeLessThan(2);
    expect(python.salles[1]!.niveaux[0]! - dit.direct).toBeGreaterThan(10);
  });
  it('fautes glissées : l’ordre les trahit, et la paroi en retard n’explose qu’avec un bon absorbant', () => {
    const rapport = (e: number[]) => e[1]! / e[2]!;
    expect(rapport(dit.mode.juste)).toBeCloseTo(4, 0);
    expect(rapport(dit.mode.bord)).toBeLessThan(2.5);
    expect(rapport(dit.mode.recopie)).toBeCloseTo(2, 0);
    expect(dit.explose).toEqual({ co71: true, co70: false, retard3: true, retard39: false, centree: [false, false, false, false, false] });
  });
});

describe('ce que disent les simulateurs', () => {
  it('nombres du film', () => {
    expect(film(3, 250).bilan).toBe('Au bureau, sur 100 ms : 83,1 dB sans panneau. Le panneau fait baisser ce niveau de 2,2 dB.');
    expect(film(1, 250).bilan).toContain('de 2,9 dB');
    expect(film(3, 250, 'en').bilan).toContain('by 2.2 dB');
    expect(film(0, 250).instant(49)).toContain('100 %');
  });
  it('nombres de la carte : l’ordre de A et de B s’inverse avec la machine au milieu', () => {
    expect(carte(1, A, 250).bilan).toContain('une baisse de 2,2 dB');
    expect(carte(1, B, 250).bilan).toContain('une baisse de 1,6 dB');
    expect(carte(3, A, 250).bilan).toContain('une baisse de 1,2 dB');
    expect(carte(3, B, 250).bilan).toContain('une baisse de 2,0 dB');
    expect(carte(3, B, 250, 'en').bilan).toContain('a drop of 2.0 dB');
  });
  it('chaque réglage donne une baisse, une zone non vide et un dessin dans la salle', () => {
    for (const x of [1, 3, 5]) for (const p of [A, B, LES_DEUX]) for (const f of [125, 250]) {
      const z = zoneCalme({ x, panneaux: p, f });
      expect(z.baisse).toBeGreaterThan(1);
      expect(z.part).toBeGreaterThan(1);
      const vue = carte(x, p, f).dessin(0);
      if (estTableau(vue)) throw new Error('dessin attendu');
      expect(vue.series[0]!.points.length).toBeGreaterThan(0);
    }
  });
});
