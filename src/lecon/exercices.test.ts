import { describe, expect, it } from 'vitest';
import { controlerExercices } from './exercices';
import { leconSchema } from './schema';

const lecon = (exercices: unknown[], extra: object = {}) =>
  leconSchema.parse({
    titre: 'Le sujet', public: '6e', matiere: 'francais', matiereLibelle: 'Français',
    ordre: 1, statut: 'brouillon', sources: [{ libelle: 'Programme' }],
    chapitres: [{ titre: 'Sujet', cartes: [{ motCle: 'sujet', exercices, ...extra }] }],
  });
const toucher = { type: 'toucher', consigne: 'Touche le sujet.', phrase: '[*Le chat] dort.', indice: 'Qui dort ?' };

describe('controlerExercices', () => {
  it('leçon valide : aucune erreur', () => {
    const r = controlerExercices(lecon([toucher], { analyse: '[sujet:Le chat] [verbe:dort].' }));
    expect(r).toEqual({ erreurs: [], avertissements: [] });
  });
  it('toucher sans *', () => {
    const r = controlerExercices(lecon([{ ...toucher, phrase: '[Le chat] dort.' }]));
    expect(r.erreurs).toHaveLength(1);
    expect(r.erreurs[0]).toMatch(/chapitre 1.*carte 1/);
  });
  it('toucher : étoile mal placée', () => {
    const r = controlerExercices(lecon([{ ...toucher, phrase: 'Le *chat do*rt.' }]));
    expect(r.erreurs).toHaveLength(1);
    expect(r.erreurs[0]).toMatch(/chapitre 1.*carte 1.*exercice 1.*étoile/);
  });
  it('crochet non fermé', () => {
    const r = controlerExercices(lecon([{ ...toucher, phrase: '[*Le chat dort.' }]));
    expect(r.erreurs[0]).toContain('chapitre');
    expect(r.erreurs[0]).toContain('carte 1');
  });
  it('choisir : réponse hors choix', () => {
    const r = controlerExercices(lecon([{ type: 'choisir', consigne: 'c', choix: ['a', 'b'], reponse: 'z', indice: 'i' }]));
    expect(r.erreurs[0]).toMatch(/chapitre 1.*carte 1/);
  });
  it('plus d\'un trou', () => {
    const r = controlerExercices(lecon([{ type: 'ecrire', consigne: 'c', phrase: '___ et ___', reponse: 'a', indice: 'i' }]));
    expect(r.erreurs[0]).toMatch(/chapitre 1.*carte 1/);
  });
  it('ecrire sans trou', () => {
    const r = controlerExercices(lecon([{ type: 'ecrire', consigne: 'c', phrase: 'rien', reponse: ['a'], indice: 'i' }]));
    expect(r.erreurs[0]).toMatch(/chapitre 1.*carte 1/);
  });
  it('analyse invalide', () => {
    const r = controlerExercices(lecon([toucher], { analyse: '[inconnu:x]' }));
    expect(r.erreurs[0]).toMatch(/chapitre 1.*carte 1.*analyse/);
  });
  it('premier item sans consigne', () => {
    const r = controlerExercices(lecon([{ ...toucher, consigne: undefined }]));
    expect(r.erreurs[0]).toMatch(/chapitre 1.*carte 1.*consigne/);
  });
  it('7 items : un avertissement', () => {
    const r = controlerExercices(lecon(Array.from({ length: 7 }, () => toucher)));
    expect(r.erreurs).toEqual([]);
    expect(r.avertissements).toHaveLength(1);
  });
});
