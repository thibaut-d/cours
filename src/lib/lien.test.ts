import { describe, expect, it } from 'vitest';
import { lien, lienSite } from './lien';

// Le site est servi à la racine de seedwy.com ; les cours vivent sous `/cours/`.
describe('lien', () => {
  it('préfixe /cours', () => expect(lien('/6e/')).toBe('/cours/6e/'));
  it('accepte un chemin sans barre initiale', () => expect(lien('6e/histoire/')).toBe('/cours/6e/histoire/'));
  it('racine des cours', () => expect(lien('')).toBe('/cours/'));
  it('racine des cours avec une barre', () => expect(lien('/')).toBe('/cours/'));
});

describe('lienSite', () => {
  it('lien du portail', () => expect(lienSite('/blog/')).toBe('/blog/'));
  it('racine du site', () => expect(lienSite('')).toBe('/'));
});
