import { describe, expect, it } from 'vitest';
import { CLE_LANGUE, accueil, adresseAccueil, lireChoix } from './langue';

// Stockage factice : seule `getItem` sert à la lecture.
const stockage = (valeur: string | null) => ({ getItem: (cle: string) => (cle === CLE_LANGUE ? valeur : null) });

describe('lireChoix', () => {
  it('stockage vide → null', () => {
    expect(lireChoix(stockage(null))).toBeNull();
  });

  it('stockage illisible → null', () => {
    const illisible = {
      getItem: () => {
        throw new Error('bloqué');
      },
    };
    expect(lireChoix(illisible)).toBeNull();
  });

  it('pas de localStorage (hors navigateur) → null', () => {
    expect(lireChoix()).toBeNull();
  });

  it('valeur inconnue → null', () => {
    expect(lireChoix(stockage('de'))).toBeNull();
    expect(lireChoix(stockage(''))).toBeNull();
    expect(lireChoix(stockage('"en"'))).toBeNull();
  });

  it('fr ou en → la langue retenue', () => {
    expect(lireChoix(stockage('fr'))).toBe('fr');
    expect(lireChoix(stockage('en'))).toBe('en');
  });
});

describe("adresse d'accueil", () => {
  it('accueil de chaque langue, avec la base', () => {
    expect(accueil('fr')).toBe('/cours/');
    expect(accueil('en')).toBe('/cours/en/');
  });

  it('garde la fin d’adresse (filtre de matière)', () => {
    expect(adresseAccueil('en', '')).toBe('/cours/en/');
    expect(adresseAccueil('en', '?matiere=histoire')).toBe('/cours/en/?matiere=histoire');
    expect(adresseAccueil('fr', '?matiere=data-sciences')).toBe('/cours/?matiere=data-sciences');
  });
});
