import { describe, expect, it } from 'vitest';
import { actionDeTouche, borner, demandeImpression, echelle, numeroDepuisAdresse } from './diaporama';

describe('actionDeTouche', () => {
  it('flèches, espace et pages : suivante ou précédente', () => {
    for (const t of ['ArrowRight', 'ArrowDown', ' ', 'PageDown']) expect(actionDeTouche(t)).toBe('suivante');
    for (const t of ['ArrowLeft', 'ArrowUp', 'PageUp']) expect(actionDeTouche(t)).toBe('precedente');
  });

  it('Début, Fin, Échap', () => {
    expect(actionDeTouche('Home')).toBe('debut');
    expect(actionDeTouche('End')).toBe('fin');
    expect(actionDeTouche('Escape')).toBe('fiche');
  });

  it('autre touche : rien', () => {
    expect(actionDeTouche('a')).toBeUndefined();
    expect(actionDeTouche('Enter')).toBeUndefined();
  });
});

describe('numeroDepuisAdresse', () => {
  it('« #3 » → 3', () => {
    expect(numeroDepuisAdresse('#3', 10)).toBe(3);
  });

  it('vide ou illisible → 1', () => {
    expect(numeroDepuisAdresse('', 10)).toBe(1);
    expect(numeroDepuisAdresse('#abc', 10)).toBe(1);
    expect(numeroDepuisAdresse('#2.5', 10)).toBe(1);
  });

  it('hors limites → borné', () => {
    expect(numeroDepuisAdresse('#0', 10)).toBe(1);
    expect(numeroDepuisAdresse('#99', 10)).toBe(10);
  });
});

describe('borner', () => {
  it('garde le numéro entre 1 et le total', () => {
    expect(borner(0, 5)).toBe(1);
    expect(borner(6, 5)).toBe(5);
    expect(borner(3, 5)).toBe(3);
  });
});

describe('echelle', () => {
  it('1280 × 720 → 1', () => {
    expect(echelle(1280, 720)).toBe(1);
  });

  it('la plus petite des deux proportions (bandes autour)', () => {
    expect(echelle(1920, 1080)).toBe(1.5);
    expect(echelle(1280, 1000)).toBe(1);
    expect(echelle(2000, 720)).toBe(1);
    expect(echelle(640, 720)).toBe(0.5);
  });
});

describe('demandeImpression', () => {
  it('?imprimer (bouton PDF), seul ou avec d’autres paramètres', () => {
    expect(demandeImpression('?imprimer')).toBe(true);
    expect(demandeImpression('?a=1&imprimer')).toBe(true);
  });
  it('sans le paramètre : diaporama ordinaire', () => {
    expect(demandeImpression('')).toBe(false);
    expect(demandeImpression('?imprimante')).toBe(false);
  });
});
