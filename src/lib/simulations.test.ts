import { describe, expect, it } from 'vitest';
import { reglages, simulations, simuler } from './simulations';

describe('simulations des métriques', () => {
  it('inclut le seuil et indique une contrainte impossible', () => {
    for (const [minimum, choix] of [[83, 'C'], [90, 'B'], [92, 'B'], [95, 'A'], [99, 'Aucun']] as const) {
      expect(simuler('seuil', minimum, 'fr').bilan.split(' ')[0]).toBe(choix);
    }
  });

  it('compte chaque case une seule fois dans l’union', () => {
    expect(simuler('cadres', 0, 'fr').bilan).toBe('IoU = 6/6 = 1');
    expect(simuler('cadres', 1, 'fr').bilan).toBe('IoU = 4/8 = 0,5');
    expect(simuler('cadres', 3, 'fr').bilan).toBe('IoU = 0/12 = 0');
  });

  it('prend la racine après la moyenne des carrés', () => {
    expect(simuler('erreurs', 6, 'en').lignes.map(l => l.texte)).toEqual(['MAE · 3 m', 'RMSE · 3.7 m']);
    expect(simuler('erreurs', 60, 'fr').lignes[0]?.texte).toBe('MAE · 21 m');
  });

  it('normalise par le classement idéal à gains linéaires', () => {
    expect(simuler('classement', 0, 'fr').bilan).toContain('NDCG = 0,797');
    expect(simuler('classement', 1, 'en').bilan).toContain('NDCG = 1');
  });

  it('fait basculer le rang 95 à la sixième requête lente', () => {
    expect(simuler('latence', 5, 'fr').bilan).toContain('200 ms');
    expect(simuler('latence', 6, 'en').bilan).toContain('800 ms');
  });

  it('garde les tracés dans leur échelle pour tous les réglages', () => {
    for (const type of simulations) {
      const { min, max } = reglages[type];
      for (let x = min; x <= max; x++) {
        for (const ligne of simuler(type, x, 'fr').lignes) {
          expect(ligne.largeur).toBeGreaterThanOrEqual(0);
          expect(ligne.largeur + (ligne.debut ?? 0)).toBeLessThanOrEqual(100);
        }
      }
    }
  });
});
