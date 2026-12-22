import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/nombres-de-la-machine.json';
import definitions, { ecart, nombresEcrits } from './nombres-de-la-machine';

const d = definitions['nombres-ecrits']!;

describe('nombres de la machine, comparé à Python', () => {
  it.each(python.zones)('zone à partir de $debut, $bits bits', ({ debut, bits, nombres }) => {
    expect(nombresEcrits(debut, bits)).toEqual(nombres);
    expect(nombres[1]! - nombres[0]!).toBe(ecart(debut, bits));
  });
});

describe('ce que dit le simulateur', () => {
  it('la question donne le nombre affiché au départ', () => {
    expect(d.calculer(valeursInitiales(d), 'fr').instant(0)).toBe('De 1 à 2 (2 exclu), 4 nombres : 1 ; 1,25 ; 1,5 ; 1,75.');
    expect(d.calculer(valeursInitiales(d), 'fr').bilan).toContain('0,25');
  });
  it('les nombres de l’explication sont affichés', () => {
    expect(d.calculer(d.prediction.essai, 'fr').instant(0)).toContain('4 nombres : 4 ; 5 ; 6 ; 7.');
    expect(d.calculer(d.prediction.essai, 'en').instant(0)).toBe('From 4 to 8 (8 not included), 4 numbers: 4, 5, 6, 7.');
    expect(d.calculer(d.prediction.essai, 'fr').bilan).toBe('Écart entre deux voisins : 1.');
  });
  it('un bit de plus divise chaque écart par deux', () => {
    for (const bits of [1, 2, 3, 4]) for (const z of [0.5, 1, 2, 4]) expect(ecart(z, bits) / ecart(z, bits + 1)).toBe(2);
  });
  it('tous les points tiennent dans le graphique', () => {
    for (const bits of [1, 2, 3, 4, 5]) for (const zone of [0, 0.5, 1, 2, 4]) {
      const vue = d.calculer({ bits, zone }, 'fr').dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const p of vue.series[0]!.points) {
        expect(p.x).toBeGreaterThanOrEqual(vue.x.min);
        expect(p.x).toBeLessThan(vue.x.max);
        expect(p.y).toBeGreaterThanOrEqual(vue.y.min);
        expect(p.y).toBeLessThanOrEqual(vue.y.max);
      }
    }
  });
});
