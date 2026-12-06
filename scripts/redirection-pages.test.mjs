import { describe, expect, it } from 'vitest';
import { cibleRedirection } from './redirection-pages.mjs';

describe('cibleRedirection', () => {
  it('conserve le chemin d’une page de cours', () => {
    expect(cibleRedirection('/cours/6e/histoire/x/')).toBe('https://seedwy.com/cours/6e/histoire/x/');
  });
  it('renvoie /cours et /cours/ vers l’accueil des cours', () => {
    expect(cibleRedirection('/cours')).toBe('https://seedwy.com/cours/');
    expect(cibleRedirection('/cours/')).toBe('https://seedwy.com/cours/');
  });
  it('renvoie tout autre chemin vers l’accueil des cours', () => {
    expect(cibleRedirection('/')).toBe('https://seedwy.com/cours/');
    expect(cibleRedirection('/autre/page/')).toBe('https://seedwy.com/cours/');
    expect(cibleRedirection('/coursera/x')).toBe('https://seedwy.com/cours/');
  });
});
