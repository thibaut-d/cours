import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/tirer-au-hasard.json';
import definitions, { bord, COTE, dansEtang, erreurType, ESSAIS, ETANG, surfaces, TERRAIN } from './tirer-au-hasard';

const d = definitions['grains-de-sable']!;
const ecartType = (l: number[]) => {
  const m = l.reduce((a, b) => a + b, 0) / l.length;
  return Math.sqrt(l.reduce((a, b) => a + (b - m) ** 2, 0) / (l.length - 1));
};

describe('tirer au hasard, comparé à Python', () => {
  it.each(python.simulateur)('$n grains, graine $graine : mêmes surfaces', ({ n, graine, surfaces: attendues }) => {
    const l = surfaces(n, graine);
    expect(l).toHaveLength(ESSAIS);
    l.forEach((s, i) => expect(s).toBeCloseTo(attendues[i]!, 8));
  });
});

describe('l’étang', () => {
  it('le contour entoure 2 000 m² et reste dans le terrain', () => {
    const m = 3600;
    let aire = 0;
    for (let i = 0; i < m; i++) aire += (bord((2 * Math.PI * i) / m) ** 2 * Math.PI) / m;
    expect(aire).toBeCloseTo(ETANG, 6);
    for (let i = 0; i < m; i++) expect(bord((2 * Math.PI * i) / m)).toBeLessThan(COTE / 2);
  });
  it('le test « dans l’eau » suit le contour, juste dedans et juste dehors', () => {
    for (let i = 0; i < 720; i++) {
      const u = (Math.PI * (i + 0.5)) / 360;
      const point = (r: number) => dansEtang(COTE / 2 + r * Math.cos(u), COTE / 2 + r * Math.sin(u));
      expect(point(bord(u) * 0.999)).toBe(true);
      expect(point(bord(u) * 1.001)).toBe(false);
    }
    expect(dansEtang(COTE / 2, COTE / 2)).toBe(true);
    expect(dansEtang(0, 0)).toBe(false);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication', () => {
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toContain('En théorie, avec 100 grains : 400 m²');
    for (const [n, e] of [[200, 283], [1000, 126], [10000, 40]] as const) {
      expect(Math.round(erreurType(n))).toBe(e);
      expect(d.calculer({ n, graine: 2026 }, 'en').bilan).toContain(`${n.toLocaleString('en-GB')} grains: ${e} m²`);
      expect(d.prediction!.explication.fr).toContain(`${e} m²`);
      expect(d.prediction!.explication.en).toContain(`${e} m²`);
    }
    expect(erreurType(100) / erreurType(10000)).toBeCloseTo(10, 10);
    expect(d.prediction!.essai).toEqual({ n: 10000 });
  });
  it('la réponse n’est pas donnée avant l’essai', () => {
    const { bilan, instant } = d.calculer(valeursInitiales(d), 'fr');
    expect(`${bilan} ${instant(0)} ${d.prediction!.question.fr}`).not.toMatch(/10 000|cent fois/);
  });
  it('la dispersion suit la théorie, pour toutes les graines proposées', () => {
    for (const { valeur: graine } of d.reglages['graine']!.choix) for (const { valeur: n } of d.reglages['n']!.choix) {
      const l = surfaces(n, graine);
      // L’écart type de 100 valeurs a une erreur type relative d’environ 7 % : on accepte quatre fois plus.
      expect(Math.abs(ecartType(l) / erreurType(n) - 1)).toBeLessThan(0.28);
      const moyenne = l.reduce((a, b) => a + b, 0) / ESSAIS;
      expect(Math.abs(moyenne - ETANG)).toBeLessThan((4 * erreurType(n)) / Math.sqrt(ESSAIS));
    }
  });
  it('tous les points tiennent dans le graphique', () => {
    for (const { valeur: graine } of d.reglages['graine']!.choix) for (const { valeur: n } of d.reglages['n']!.choix) {
      const g = d.calculer({ n, graine }, 'fr').dessin(0);
      if (estTableau(g)) throw new Error('graphique attendu');
      for (const s of g.series) for (const p of s.points) expect(p.y >= g.y.min && p.y <= g.y.max).toBe(true);
    }
    expect(TERRAIN).toBe(10000);
  });
});
