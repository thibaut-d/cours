import { describe, expect, it } from 'vitest';
import { motSignale } from './ancre';
import type { Lecon } from './schema';

type Carte = Lecon['chapitres'][number]['cartes'][number];
const carte = (morceau: object): Carte => morceau as Carte;

describe('motSignale', () => {
  it('prend le mot-clé de la carte', () => {
    expect(motSignale(carte({ motCle: 'estuaire' }))).toBe('estuaire');
  });
  it('à défaut, joint les mots français du vocabulaire', () => {
    expect(motSignale(carte({ vocabulaire: { id: 'chat', fr: ['cha', 't'], en: ['cat'] } }))).toBe('chat');
  });
  it('sans mot-clé ni vocabulaire, renvoie une chaîne vide', () => {
    expect(motSignale(carte({ phrases: ['Une phrase.'] }))).toBe('');
  });
  it('réduit les espaces et les retours à la ligne', () => {
    expect(motSignale(carte({ motCle: '  deux \n  mots\t ici ' }))).toBe('deux mots ici');
  });
  it('coupe à 200 caractères', () => {
    const mot = motSignale(carte({ motCle: 'a'.repeat(300) }));
    expect(mot).toHaveLength(200);
  });
});
