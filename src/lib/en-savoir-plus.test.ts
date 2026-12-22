import { describe, expect, it } from 'vitest';
import { blocsEnSavoirPlus, defautReperes, imagesEnSavoirPlus, segmentsEnSavoirPlus } from './en-savoir-plus';

const NBSP = ' ';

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
      { type: 'formule', texte: `tf-idf = tf × log(N${NBSP}/${NBSP}df)` },
      { type: 'paragraphe', texte: 'Avec N documents.' },
    ]);
  });

  it('reconnaît une liste (toutes les lignes commencent par « - »)', () => {
    expect(blocsEnSavoirPlus('- un\n- deux')).toEqual([{ type: 'liste', items: [{ texte: 'un' }, { texte: 'deux' }] }]);
  });

  it('ignore les blocs vides et les espaces en trop', () => {
    expect(blocsEnSavoirPlus('\n\n  A.  \n\n\n')).toEqual([{ type: 'paragraphe', texte: 'A.' }]);
  });

  it('reconnaît un intertitre (bloc d’une ligne qui commence par « ## »)', () => {
    expect(blocsEnSavoirPlus('## Example\n\nTexte.')).toEqual([
      { type: 'intertitre', texte: 'Example' },
      { type: 'paragraphe', texte: 'Texte.' },
    ]);
  });

  it('sépare le terme et sa définition dans une liste « terme: définition »', () => {
    expect(blocsEnSavoirPlus('- tf(t, d): how often t appears in d\n- N: number of documents\n- une ligne sans terme')).toEqual([
      {
        type: 'liste',
        items: [
          { terme: 'tf(t, d)', texte: 'how often t appears in d' },
          { terme: 'N', texte: 'number of documents' },
          { texte: 'une ligne sans terme' },
        ],
      },
    ]);
  });

  it('accepte le deux-points français précédé d’une espace', () => {
    expect(blocsEnSavoirPlus('- an : année')).toEqual([{ type: 'liste', items: [{ terme: 'an', texte: 'année' }] }]);
  });

  it('ne prend pas pour un terme une phrase dont le deux-points arrive tard', () => {
    expect(blocsEnSavoirPlus('- A long sentence that explains something important first: then more')).toEqual([
      { type: 'liste', items: [{ texte: 'A long sentence that explains something important first: then more' }] },
    ]);
  });

  it('rend insécables les espaces entre parenthèses d’une formule : elle ne se coupe qu’entre ses termes', () => {
    expect(blocsEnSavoirPlus('= Attention(Q, K, V) = softmax(Q · Kᵀ / √d) · V')).toEqual([
      { type: 'formule', texte: `Attention(Q,${NBSP}K,${NBSP}V) = softmax(Q${NBSP}·${NBSP}Kᵀ${NBSP}/${NBSP}√d) · V` },
    ]);
  });

  it('garde les retours à la ligne d’une formule sur plusieurs lignes (l’auteur choisit les coupures)', () => {
    expect(blocsEnSavoirPlus('= Attention(Q, K, V)\n  = softmax(Q · Kᵀ / √d) · V')).toEqual([
      { type: 'formule', texte: `Attention(Q,${NBSP}K,${NBSP}V)\n= softmax(Q${NBSP}·${NBSP}Kᵀ${NBSP}/${NBSP}√d) · V` },
    ]);
  });
  it('garde l’indentation relative des lignes de suite d’une formule (code, JSON) et retire leur marge commune', () => {
    expect(blocsEnSavoirPlus('= async with Client(s) as c:\n    rep = await c.call()\nprint(rep)')).toEqual([
      { type: 'formule', texte: 'async with Client(s) as c:\n    rep = await c.call()\nprint(rep)' },
    ]);
    expect(blocsEnSavoirPlus('= densité =\n  habitants\n  ÷ superficie')).toEqual([
      { type: 'formule', texte: 'densité =\nhabitants\n÷ superficie' },
    ]);
    expect(blocsEnSavoirPlus('= {\n  "a": {\n    "b": 1\n  }\n}')).toEqual([
      { type: 'formule', texte: '{\n  "a": {\n    "b": 1\n  }\n}' },
    ]);
  });
});

describe('plusieurs schémas dans un « en savoir plus »', () => {
  const p = (texte: string) => ({ type: 'paragraphe', texte });
  const enSavoirPlus = 'Départ.\n\n## Étape\n\nUn.\n\n!image\n\nSuite.\n\nDeux.\n\n!image\n\nFin.';

  it('place chaque schéma après le bloc qui l’introduit, avec son intertitre', () => {
    expect(segmentsEnSavoirPlus({ enSavoirPlus, enSavoirPlusImages: ['a', 'b'] })).toEqual([
      { blocs: [p('Départ.')], apres: 0 },
      { blocs: [{ type: 'intertitre', texte: 'Étape' }, p('Un.'), p('Suite.')], apres: 1, image: 'a' },
      { blocs: [p('Deux.'), p('Fin.')], apres: 0, image: 'b' },
    ]);
  });

  it('garde un schéma unique après le premier bloc', () => {
    expect(segmentsEnSavoirPlus({ enSavoirPlus: 'Un.\n\nDeux.', enSavoirPlusImage: 'a' })).toEqual([{ blocs: [p('Un.'), p('Deux.')], apres: 0, image: 'a' }]);
    expect(imagesEnSavoirPlus({ enSavoirPlusImage: 'a' })).toEqual(['a']);
  });

  it('signale un repère manquant, en trop ou mal placé', () => {
    expect(defautReperes({ enSavoirPlus, enSavoirPlusImages: ['a', 'b'] })).toBeUndefined();
    expect(defautReperes({ enSavoirPlus: 'Un.' })).toBeUndefined();
    expect(defautReperes({ enSavoirPlus, enSavoirPlusImages: ['a'] })).toContain('2 repère(s)');
    expect(defautReperes({ enSavoirPlus: 'Un.', enSavoirPlusImages: ['a'] })).toContain('0 repère(s)');
    expect(defautReperes({ enSavoirPlus: '!image\n\nUn.', enSavoirPlusImages: ['a'] })).toContain('doit suivre');
    expect(defautReperes({ enSavoirPlus: 'Un.\n\n## T\n\n!image', enSavoirPlusImages: ['a'] })).toContain('doit suivre');
    expect(defautReperes({ enSavoirPlus: 'Un.\n\n!image', enSavoirPlusImage: 'z', enSavoirPlusImages: ['a'] })).toContain('ensemble');
  });
});
