import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/champs-divergence-rotationnel.json';
import definitions, * as m from './champs-divergence-rotationnel';

const CHAMPS: Record<string, m.Champ> = { carte: m.carte, accelere: m.accelere, cisaille: m.cisaille, eventail: m.eventail, tourbillon: m.tourbillon };
const chiffres = (t: string) => t.replace(/[\u00a0\u202f]/g, ' ');
const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer({ cote: 20, ...v }, langue);

describe('flux et circulation, comparés à Python', () => {
  it.each(python.boucles)('$champ, boucle de $cote m en ($x ; $y)', ({ champ, x, y, cote, flux, circulation }) => {
    const s = m.carre(x, y, cote);
    m.parCote(CHAMPS[champ]!, s, 'flux').forEach((v, i) => expect(v).toBeCloseTo(flux[i]!, 1));
    m.parCote(CHAMPS[champ]!, s, 'circulation').forEach((v, i) => expect(v).toBeCloseTo(circulation[i]!, 1));
  });
  it('nombres cités dans la leçon', () => {
    const a = python.boucles.find((b) => b.champ === 'carte' && b.x === -50 && b.cote === 20)!;
    expect(a.flux).toEqual([-20, -20.6667, -20, -19.3333]);
    expect(a.circulation).toEqual([32.6667, 10, 47.3333, 10]);
    expect(python.coin.map((c) => c.rapport)).toEqual([-0.12, -0.16, -0.18, -0.196]);
    expect([python.ouest.bord, python.ouest.dedans, python.nord.bord, python.nord.dedans]).toEqual([-2400, -2400, 3600, 3600]);
    expect(python.relief.voisins).toEqual([789.61, 771.59, 792.6, 768.6]);
    expect([python.relief.cercle, python.relief.laplacien]).toEqual([0.6, 240]);
    const local = (champ: string) => python.local.filter((l) => l.champ === champ);
    for (const l of local('carte')) expect([l.div, l.rot]).toEqual([expect.closeTo(l.x / 250, 4), expect.closeTo(l.y / 100, 4)]);
    for (const c of ['eventail', 'tourbillon']) for (const l of local(c)) expect([l.div, l.rot]).toEqual([0, 0]);
    for (const l of local('cisaille')) expect([l.div, l.rot]).toEqual([0, -0.05]);
    for (const l of local('accelere')) expect([l.div, l.rot]).toEqual([0.05, 0]);
  });
});

describe('ce que disent les simulateurs', () => {
  it('l’éventail : rien à côté du centre, 400π au centre', () => {
    for (const cote of [20, 40]) {
      expect(chiffres(calcul('boucle-et-flux', { champ: 2, position: 2, cote }).bilan)).toContain('Flux sortant : 0,0 m²/s ; il sort autant');
      expect(chiffres(calcul('boucle-et-flux', { champ: 2, position: 2, cote }, 'en').bilan)).toContain('Outward flux: 0.0 m²/s; as much');
      expect(chiffres(calcul('boucle-et-flux', { champ: 2, position: 0, cote }).bilan)).toContain('+1 256,6 m²/s');
      expect(chiffres(calcul('boucle-et-circulation', { champ: 2, position: 0, cote }).bilan)).toContain('+1 256,6 m²/s');
    }
  });
  it('le vent tout droit plus fort au nord : circulation négative, gain au sud plus petit que la perte au nord', () => {
    for (const cote of [20, 40]) {
      const [sud, est, nord, ouest] = m.parCote(m.cisaille, m.carre(0, 0, cote), 'circulation');
      expect(sud!).toBeGreaterThan(0);
      expect(-nord!).toBeGreaterThan(sud!);
      expect([est, ouest]).toEqual([0, 0]);
    }
    const dit = (champ: number, position: number, langue: 'fr' | 'en' = 'fr') => chiffres(calcul('boucle-et-circulation', { champ, position }, langue).bilan);
    expect(dit(1, 0)).toContain('−20,0 m²/s ; au total, l’air freine la marche.');
    expect(dit(1, 0, 'en')).toContain('−20.0 m²/s; overall, the air holds the walk back.');
    expect(dit(0, 1)).toContain('+100,0 m²/s ; au total, l’air pousse dans le sens de la marche.');
    expect(dit(0, 1, 'en')).toContain('+100.0 m²/s; overall, the air pushes the walk along.');
    expect(dit(2, 2)).toContain('Circulation : 0,0 m²/s ; au total, l’air n’aide ni ne freine le tour.');
    expect(dit(2, 2, 'en')).toContain('Circulation: 0.0 m²/s; overall, the air neither helps nor hinders the lap.');
  });
  it('le total affiché à la fin du tour est celui du bilan', () => {
    for (const id of Object.keys(definitions)) for (const champ of [0, 1, 2]) for (const position of [0, 1, 2, 3]) for (const cote of [20, 40]) for (const langue of ['fr', 'en'] as const) {
      const r = calcul(id, { champ, position, cote }, langue);
      const total = r.instant(r.images - 1).match(/[+−]?[\d.,\u00a0\u202f]+ m²\/s/)![0];
      expect(r.bilan).toContain(total);
      expect(r.bilan + r.instant(3)).not.toMatch(/−0[.,]0+(?!\d)/);
      const vue = r.dessin(r.images - 1);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series.slice(1)) for (const q of s.points) expect(Math.abs(q.y)).toBeLessThanOrEqual(60);
    }
  });
});
