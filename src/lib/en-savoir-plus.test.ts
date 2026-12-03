import { describe, expect, it } from 'vitest';
import { blocsEnSavoirPlus } from './en-savoir-plus';

describe('blocsEnSavoirPlus', () => {
  it('garde un texte d’un seul bloc comme un paragraphe', () => {
    expect(blocsEnSavoirPlus('Une phrase. Une autre.')).toEqual([{ type: 'paragraphe', texte: 'Une phrase. Une autre.' }]);
  });

  it('sépare les blocs sur les lignes vides et joint les lignes d’un paragraphe', () => {
    expect(blocsEnSavoirPlus('Ligne un\nsuite.\n\nDeuxième paragraphe.')).toEqual([
      { type: 'paragraphe', texte: 'Ligne un suite.' },
      { type: 'paragraphe', texte: 'Deuxième paragraphe.' },
    ]);
  });

  it('reconnaît une formule (bloc qui commence par « = »)', () => {
    expect(blocsEnSavoirPlus('Le poids :\n\n= tf-idf = tf × log(N / df)\n\nAvec N documents.')).toEqual([
      { type: 'paragraphe', texte: 'Le poids :' },
      { type: 'formule', texte: 'tf-idf = tf × log(N / df)' },
      { type: 'paragraphe', texte: 'Avec N documents.' },
    ]);
  });

  it('reconnaît une liste (toutes les lignes commencent par « - »)', () => {
    expect(blocsEnSavoirPlus('- un\n- deux')).toEqual([{ type: 'liste', items: ['un', 'deux'] }]);
  });

  it('ignore les blocs vides et les espaces en trop', () => {
    expect(blocsEnSavoirPlus('\n\n  A.  \n\n\n')).toEqual([{ type: 'paragraphe', texte: 'A.' }]);
  });
});
