import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/construire-un-modele.json';
import definitions, { exacte, nuit } from './construire-un-modele';

const d = definitions['hypotheses-une-a-une']!;
const bilan = (M: number, D: number, V: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ M, D, V }, langue).bilan;

describe('construire un modèle, comparé à Python', () => {
  it.each(python)('murs $murs, dehors $dehors, vent $vent', ({ murs, dehors, vent, T }) => {
    const t = nuit({ murs: murs === 1, fin: dehors ? -4 : 5, G: vent ? 60 : 40 }, 40, 0.25);
    [4, 20, 40].forEach((k, i) => expect(Math.abs(t[k]![0] - T[i]!)).toBeLessThan(2e-4));
  });
  it('la solution exacte du modèle de départ', () => {
    expect(nuit({ murs: false, fin: 5, G: 40 }, 40, 0.25)[40]![0]).toBeCloseTo(exacte(10), 8);
    expect(exacte(10)).toBeCloseTo(5 + 15 * Math.exp(-1), 12);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toContain('10,52 °C, au-dessus de 8 °C. Effet sur la réponse : 0,00');
    expect(bilan(0, 1, 0)).toContain('7,21 °C, sous 8 °C');
    expect(bilan(0, 0, 1, 'en')).toContain('8.35 °C, above 8 °C');
    expect(bilan(1, 0, 0)).toContain('10,44 °C, au-dessus');
  });
  it('une seule hypothèse, retirée seule, fait passer sous 8 °C', () => {
    expect([bilan(1, 0, 0), bilan(0, 1, 0), bilan(0, 0, 1)].map((b) => b.includes('sous 8'))).toEqual([false, true, false]);
  });
  it('les courbes restent dans le cadre et ne font que descendre', () => {
    for (const M of [0, 1]) for (const D of [0, 1]) for (const V of [0, 1]) {
      const r = d.calculer({ M, D, V }, 'en');
      const vue = r.dessin(r.images - 1);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) s.points.forEach((q, i) => {
        expect(q.y).toBeGreaterThanOrEqual(vue.y.min);
        expect(q.y).toBeLessThanOrEqual(i ? s.points[i - 1]!.y : vue.y.max);
      });
    }
  });
});
