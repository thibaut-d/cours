import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/tomographie.json';
import definitions, { ANGLES, lire, N64, reconstruire } from './tomographie';

const d = definitions['angles-et-trainees']!;
const cas = (n: number, f: number) => python.simulateur.find((s) => s.N === n && s.filtre === f)!;

describe('calculs comparés à Python', () => {
  it('mêmes images et mêmes comptes, à tous les réglages', () => {
    expect(python.simulateur).toHaveLength(3 * ANGLES.length);
    for (const s of python.simulateur) {
      const x = reconstruire(s.N, s.filtre), e = lire(x);
      s.ligne.forEach((v, i) => expect(Math.abs(v - x[31 * N64 + 4 * i]!)).toBeLessThan(6e-5));
      expect([e.faux, e.sur]).toEqual([s.faux, s.sur]);
      if (s.net === null) expect(e.net).toBeNull();
      else expect(Math.abs(e.net! - s.net)).toBeLessThan(0.0051);
      expect(Math.abs(e.fort - s.fort)).toBeLessThan(5.1e-4);
    }
  });
});

describe('la prédiction', () => {
  it('avec 24 angles, les traînées commencent environ deux fois plus loin', () => {
    const p = d.prediction!;
    expect([p.bonne, p.essai]).toEqual([1, { n: 24, f: 1 }]);
    const rapport = lire(reconstruire(24, 1)).net! / lire(reconstruire(12, 1)).net!;
    expect(rapport).toBeGreaterThan(1.8);
    expect(rapport).toBeLessThan(2.4);
    expect(cas(24, 1).faux).toBeGreaterThan(0);
  });
  it('les nombres de l’explication sont ceux du calcul', () => {
    const fr = d.prediction!.explication.fr, en = d.prediction!.explication.en;
    for (const n of [12, 24]) {
      const e = lire(reconstruire(n, 1));
      for (const v of [e.net!, 100 * e.fort]) {
        expect(fr).toContain(v.toFixed(1).replace('.', ','));
        expect(en).toContain(v.toFixed(1));
      }
    }
  });
});

describe('affichage', () => {
  it('textes et dessin à tous les réglages, dans les deux langues', () => {
    for (const n of ANGLES) for (const f of [0, 1, 2]) for (const langue of ['fr', 'en'] as const) {
      const r = d.calculer({ n, f }, langue), vue = r.dessin(0), texte = `${r.instant(0)} ${r.bilan}`;
      expect(texte).not.toMatch(/NaN|undefined|null|Infinity/);
      if (estTableau(vue)) throw new Error('graphique attendu');
      expect(vue.series.filter((s) => s.nom).length).toBeLessThanOrEqual(2);
      expect(vue.series.length).toBeGreaterThan(0);
      for (const s of vue.series) for (const q of s.points) {
        expect(Math.abs(q.x)).toBeLessThanOrEqual(4.8 + 1e-9);
        expect(Math.abs(q.y)).toBeLessThanOrEqual(4.8 + 1e-9);
      }
    }
  });
  it('les réglages de départ sont ceux de la question', () => {
    expect(valeursInitiales(d)).toEqual({ n: 12, f: 1 });
  });
  it('la carte ne donne pas la réponse avant l’essai', () => {
    const carte = readFileSync('contenu/superieur/simulation/tomographie/lecon.yaml', 'utf8').split('20-essai.webp')[1]!.split('questions:')[0]!;
    expect(carte).not.toMatch(/deux fois|doubl|1,9|0,9/);
  });
});
