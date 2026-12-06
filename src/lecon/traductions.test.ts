import { describe, expect, it } from 'vitest';
import { leconSchema } from './schema';
import { controlerTraductions } from './traductions';

const fiche = (langue: 'fr' | 'en', cartes = 1) => ({
  data: leconSchema.parse({
    titre: 'T', public: 'superieur', matiere: 'essai', matiereLibelle: 'M', ordre: 1, langue, statut: 'publie',
    sources: [{ libelle: 's' }],
    chapitres: [{ titre: 'c', cartes: Array.from({ length: cartes }, () => ({ motCle: 'm' })) }],
  }),
});
const v = (id: string, langue: 'fr' | 'en', cartes = 1) => ({ id, ...fiche(langue, cartes) });

describe('controlerTraductions', () => {
  it('ne dit rien pour une traduction alignée', () =>
    expect(controlerTraductions([v('a/b/c/lecon', 'en'), v('a/b/c/lecon.fr', 'fr')])).toEqual([]));
  it('signale une traduction sans lecon.yaml', () =>
    expect(controlerTraductions([v('a/b/c/lecon.fr', 'fr')])).toEqual([
      { id: 'a/b/c/lecon.fr', message: "pas de lecon.yaml dans ce dossier" },
    ]));
  it('signale une langue différente du suffixe', () =>
    expect(controlerTraductions([v('a/b/c/lecon', 'en'), v('a/b/c/lecon.fr', 'en')]).map((p) => p.message)).toEqual(
      expect.arrayContaining(['langue « en » au lieu de « fr » (suffixe du fichier)']),
    ));
  it('signale deux fichiers de la même langue', () =>
    expect(controlerTraductions([v('a/b/c/lecon', 'fr'), v('a/b/c/lecon.fr', 'fr')]).map((p) => p.message)).toEqual(
      ['même langue « fr » que lecon.yaml'],
    ));
  it('signale une traduction dont les sujets diffèrent', () => {
    const principale = v('a/b/c/lecon', 'en');
    principale.data.sujets = ['nlp', 'llm'];
    const traduction = v('a/b/c/lecon.fr', 'fr');
    traduction.data.sujets = ['nlp'];
    expect(controlerTraductions([principale, traduction])).toEqual([
      { id: 'a/b/c/lecon.fr', message: 'sujets : « nlp » au lieu de « nlp, llm »' },
    ]);
  });
  it('préfixe les écarts d\'alignement', () =>
    expect(controlerTraductions([v('a/b/c/lecon', 'en', 2), v('a/b/c/lecon.fr', 'fr', 1)])).toEqual([
      { id: 'a/b/c/lecon.fr', message: 'chapitre 1 : 1 cartes au lieu de 2' },
    ]));
});
