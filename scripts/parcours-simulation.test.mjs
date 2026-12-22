import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { controler, documents, dossier, etapes, lire, notion, prerequis } from './parcours-simulation.mjs';

const texte = readFileSync(join(dossier, 'programme.yaml'), 'utf8').replaceAll('\r\n', '\n');
const remplacer = (avant, apres) => {
  expect(texte).toContain(avant);
  return controler(lire(texte.replace(avant, apres))).join('\n');
};

describe('parcours de simulation', () => {
  const programme = lire();

  it('respecte ses propres règles', () => {
    expect(controler(programme)).toEqual([]);
  });

  it('a des documents à jour', () => {
    for (const [nom, contenu] of Object.entries(documents(programme)))
      expect(readFileSync(join(dossier, nom), 'utf8').replaceAll('\r\n', '\n'), nom).toBe(contenu);
  });

  it('donne à chaque itinéraire tous ses prérequis', () => {
    const { complets } = prerequis(programme);
    for (const i of programme.itineraires) {
      const ids = new Set(etapes(programme, i).map((l) => l.id));
      for (const id of ids) for (const p of complets.get(id)) expect(ids.has(p), `${i.nom} : ${p} avant ${id}`).toBe(true);
    }
  });

  it('refuse une notion jamais enseignée', () => {
    expect(remplacer('utilise: puissance, proportionnalite', 'utilise: telepathie, proportionnalite')).toContain('« telepathie », jamais enseigné');
  });

  it('refuse une notion enseignée trop tard', () => {
    expect(remplacer('utilise: puissance, proportionnalite', 'utilise: mpi, proportionnalite')).toContain('« mpi », enseigné seulement en');
  });

  it('refuse une notion enseignée deux fois', () => {
    expect(remplacer('enseigne: unite-si,', 'enseigne: unite-si, fonction,')).toContain('« fonction » déjà enseigné en M1');
  });

  it('refuse un chapitre sans objectif', () => {
    expect(remplacer('chapitres: Un nombre et une unité |', 'chapitres: De plus | Un nombre et une unité |')).toContain('5 objectifs pour 6 chapitres');
  });

  it('refuse une leçon produite avant son prérequis', () => {
    expect(remplacer('lecons: H4, H5, H6', 'lecons: H4, H5')).toContain('H6 : dans aucune vague');
    const avance = texte.replace('lecons: S6, T5,', 'lecons: S6, J13, T5,').replace('X7, J12, J13\n  - nom: 10', 'X7, J12\n  - nom: 10');
    expect(controler(lire(avance)).join('\n')).toContain('J13 : produite avant son prérequis X4');
  });

  it('écrit les notions en français', () => {
    expect(notion('integrale-d-ito')).toBe('intégrale d’Itô');
    expect(notion('passage-a-l-echelle')).toBe('passage à l’échelle');
    expect(notion('loi-a-priori')).toBe('loi a priori');
  });
});

// Les nombres des cas suivis, écrits dans la conception et repris par les leçons.
describe('cas suivis', () => {
  const rk4 = (f, y, h) => {
    const plus = (a, b, k) => a.map((v, i) => v + k * b[i]);
    const k1 = f(y), k2 = f(plus(y, k1, h / 2)), k3 = f(plus(y, k2, h / 2)), k4 = f(plus(y, k3, h));
    return y.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  };
  const euler = (f, y, h) => f(y).map((d, i) => y[i] + h * d);
  const portee = (cd, pas = rk4, h = 1e-3) => {
    const k = (0.5 * 1.2 * cd * Math.PI * 0.11 ** 2) / 0.43;
    const f = ([, , vx, vy]) => [vx, vy, -k * Math.hypot(vx, vy) * vx, -9.81 - k * Math.hypot(vx, vy) * vy];
    const angle = (40 * Math.PI) / 180;
    let y = [0, 0, 25 * Math.cos(angle), 25 * Math.sin(angle)];
    for (;;) {
      const s = pas(f, y, h);
      if (s[1] < 0) return y[0] + ((s[0] - y[0]) * y[1]) / (y[1] - s[1]);
      y = s;
    }
  };

  it('ballon : portée sans air, avec air, et erreur d’Euler', () => {
    expect(portee(0)).toBeCloseTo(62.74, 2);
    expect(portee(0.25)).toBeCloseTo(40.09, 2);
    expect(portee(0, euler, 0.1)).toBeCloseTo(64.65, 2);
    expect(portee(0, euler, 0.05)).toBeCloseTo(63.70, 2);
  });

  it('pièce : température après dix heures et erreur d’Euler', () => {
    const tau = 1.44e6 / 40 / 3600;
    expect(tau).toBeCloseTo(10, 9);
    expect(5 + 15 * Math.exp(-10 / tau)).toBeCloseTo(10.518, 3);
    expect(5 + 15 * (1 - 1 / tau) ** 10).toBeCloseTo(10.23, 2);
    expect(0.01 ** 2 / (2 * 8e-7)).toBeCloseTo(62.5, 6);
    expect(0.2 ** 2 / 8e-7 / 3600).toBeCloseTo(13.9, 1);
  });

  it('oscillateur : amortissement et résonance', () => {
    const zeta = 2 / (2 * Math.sqrt(100));
    expect(zeta).toBeCloseTo(0.1, 9);
    expect(1 / (2 * zeta * Math.sqrt(1 - zeta ** 2))).toBeCloseTo(5.025, 3);
    expect((2 * Math.PI) / (10 * Math.sqrt(1 - zeta ** 2))).toBeCloseTo(0.6315, 4);
  });

  it('guichet : temps dans le système à 80 et 95 % de charge', () => {
    expect(1 / (1 - 0.8)).toBeCloseTo(5, 9);
    expect(1 / (1 - 0.95)).toBeCloseTo(20, 9);
  });
});
