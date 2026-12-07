import { describe, expect, it } from 'vitest';
import { boutonsJustes, ItemExercice, texteAEcouter } from './exercices';

describe('boutonsJustes', () => {
  it('rang des bons boutons parmi les boutons de la phrase', () => {
    expect(boutonsJustes('[*Le chien] [aboie] [fort].')).toEqual([0]);
    expect(boutonsJustes('Le chat *dort et il *rêve.')).toEqual([2, 5]);
  });

  it('un mot en double : seul celui marqué est juste', () => {
    // « Le chat voit *le chien » : boutons Le(0) chat(1) voit(2) le(3) chien(4).
    expect(boutonsJustes('Le chat voit *le chien.')).toEqual([3]);
  });
});

describe('ItemExercice : toucher', () => {
  it('juste du premier coup : réussi et verrouillé', () => {
    const item = new ItemExercice({ type: 'toucher', justes: [0] });
    expect(item.repondre(0)).toBe('juste');
    expect(item.reussi).toBe(true);
    expect(item.touches).toEqual([0]);
    expect(item.repondre(1)).toBeUndefined();
  });

  it('faux puis juste', () => {
    const item = new ItemExercice({ type: 'toucher', justes: [0] });
    expect(item.repondre(2)).toBe('faux');
    expect(item.reussi).toBe(false);
    expect(item.touches).toEqual([]);
    expect(item.repondre(0)).toBe('juste');
  });

  it('deux bonnes réponses : chaque bon bouton reste marqué, réussi quand tous le sont', () => {
    const item = new ItemExercice({ type: 'toucher', justes: [2, 5] });
    expect(item.repondre(5)).toBe('avance');
    expect(item.touches).toEqual([5]);
    expect(item.reussi).toBe(false);
    expect(item.repondre(5)).toBeUndefined();
    expect(item.repondre(1)).toBe('faux');
    expect(item.touches).toEqual([5]);
    expect(item.repondre(2)).toBe('juste');
    expect(item.touches).toEqual([2, 5]);
    expect(item.reussi).toBe(true);
  });

  it('mot en double : le premier « le » est faux, le second juste', () => {
    const item = new ItemExercice({ type: 'toucher', justes: boutonsJustes('Le chat voit *le chien.') });
    expect(item.repondre(0)).toBe('faux');
    expect(item.repondre(3)).toBe('juste');
  });
});

describe('ItemExercice : choisir', () => {
  it('le bon choix seulement', () => {
    const item = new ItemExercice({ type: 'choisir', reponse: 'chantons' });
    expect(item.repondre('chantez')).toBe('faux');
    expect(item.repondre('chantons')).toBe('juste');
  });
});

describe('ItemExercice : ecrire', () => {
  it('« Chantons » accepté (majuscule et espaces ignorés)', () => {
    const item = new ItemExercice({ type: 'ecrire', reponses: ['chantons'] });
    expect(item.repondre('  Chantons ')).toBe('juste');
  });

  it('« chantont » refusé, accents comptés', () => {
    const item = new ItemExercice({ type: 'ecrire', reponses: ['chantons'] });
    expect(item.repondre('chantont')).toBe('faux');
    const accent = new ItemExercice({ type: 'ecrire', reponses: ['été'] });
    expect(accent.repondre('ete')).toBe('faux');
    expect(accent.repondre('Été')).toBe('juste');
  });

  it('plusieurs réponses justes possibles', () => {
    const item = new ItemExercice({ type: 'ecrire', reponses: ['il', 'elle'] });
    expect(item.repondre('elle')).toBe('juste');
  });

  it('un champ vide ne compte pas comme un essai', () => {
    const item = new ItemExercice({ type: 'ecrire', reponses: ['chantons'] });
    expect(item.repondre('   ')).toBeUndefined();
    expect(item.essaisFaux).toBe(0);
  });
});

describe('Voir la réponse et Recommencer', () => {
  it('« Voir la réponse » après le deuxième essai faux', () => {
    const item = new ItemExercice({ type: 'choisir', reponse: 'a' });
    item.repondre('à');
    expect(item.voirReponse).toBe(false);
    item.repondre('à');
    expect(item.voirReponse).toBe(true);
    item.montrerReponse();
    expect(item.reponseMontree).toBe(true);
    expect(item.voirReponse).toBe(false);
    expect(item.repondre('a')).toBeUndefined();
  });

  it('pas de « Voir la réponse » une fois réussi', () => {
    const item = new ItemExercice({ type: 'choisir', reponse: 'a' });
    item.repondre('à');
    item.repondre('à');
    item.repondre('a');
    expect(item.voirReponse).toBe(false);
  });

  it('Recommencer remet tout à zéro', () => {
    const item = new ItemExercice({ type: 'toucher', justes: [1, 3] });
    item.repondre(0);
    item.repondre(0);
    item.repondre(1);
    item.montrerReponse();
    item.recommencer();
    expect(item.essaisFaux).toBe(0);
    expect(item.touches).toEqual([]);
    expect(item.reussi).toBe(false);
    expect(item.reponseMontree).toBe(false);
    expect(item.voirReponse).toBe(false);
    expect(item.repondre(1)).toBe('avance');
  });
});

describe('texteAEcouter', () => {
  it('la consigne puis la phrase, le blanc lu « blanc »', () => {
    expect(texteAEcouter('Choisis le bon verbe.', 'Nous ___ une chanson.', 'blanc')).toBe('Choisis le bon verbe. Nous blanc une chanson.');
  });

  it('sans crochets ni étoiles', () => {
    expect(texteAEcouter('Touche le sujet.', '[*Le chien] [aboie] [fort].', 'blanc')).toBe('Touche le sujet. Le chien aboie fort.');
  });

  it('sans phrase ou sans consigne', () => {
    expect(texteAEcouter('Quel type de phrase ?', undefined, 'blanc')).toBe('Quel type de phrase ?');
    expect(texteAEcouter(undefined, 'Il ___ un vélo.', 'blanc')).toBe('Il blanc un vélo.');
  });

  it('ajoute un point entre la consigne et la phrase si besoin', () => {
    expect(texteAEcouter('Touche le verbe', 'Il *dort.', 'blanc')).toBe('Touche le verbe. Il dort.');
  });
});
