import { describe, expect, it } from 'vitest';
import { recadrageCouverture, tailleReduite } from './tailles-images';

describe('tailleReduite', () => {
  it('deux fois la largeur posée, proportions gardées', () =>
    expect(tailleReduite(300, { largeur: 1536, hauteur: 1024 })).toEqual({ largeur: 600, hauteur: 400 }));
  it('largeur arrondie au pixel supérieur', () =>
    expect(tailleReduite(300.2, { largeur: 1536, hauteur: 1024 }).largeur).toBe(601));
  it('1280 px au plus', () => expect(tailleReduite(1000, { largeur: 3000, hauteur: 2000 })).toEqual({ largeur: 1280, hauteur: 853 }));
  it("n'agrandit jamais l'original", () => expect(tailleReduite(525, { largeur: 800, hauteur: 600 })).toEqual({ largeur: 800, hauteur: 600 }));
});

describe('recadrageCouverture', () => {
  it('image plus large que 4:3 : bandes gauche et droite retirées, centré', () =>
    expect(recadrageCouverture({ largeur: 1600, hauteur: 900 }, { largeur: 224, hauteur: 168 })).toEqual({ x: 200, y: 0, largeur: 1200, hauteur: 900 }));
  it('image plus haute que 4:3 : bandes haut et bas retirées', () =>
    expect(recadrageCouverture({ largeur: 900, hauteur: 900 }, { largeur: 224, hauteur: 168 })).toEqual({ x: 0, y: 112.5, largeur: 900, hauteur: 675 }));
  it('déjà en 4:3 : toute l’image', () =>
    expect(recadrageCouverture({ largeur: 800, hauteur: 600 }, { largeur: 224, hauteur: 168 })).toEqual({ x: 0, y: 0, largeur: 800, hauteur: 600 }));
});
