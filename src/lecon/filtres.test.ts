import { describe, expect, it } from 'vitest';
import {
  boutonsMatieres, boutonsPublics, boutonsSujets, ecrireAdresse, estMontree, grouperParMatiere, lireAdresse, nettoyer,
  matiereAffichee, publicsCorrespondants,
} from './filtres';
import { leconSchema } from './schema';

const l = (publicLecon: string, matiere = 'histoire', ordre = 1, titre = 'T', matiereLibelle = 'Histoire', sujets: string[] = []) => ({
  id: `${publicLecon}/${matiere}/${titre}/lecon`,
  data: leconSchema.parse({
    titre, public: publicLecon, matiere, matiereLibelle, ordre, statut: 'publie', sources: [{ libelle: 's' }], sujets,
    chapitres: [{ titre: 'c', cartes: [{ motCle: 'm' }] }],
  }),
});

describe('publicsCorrespondants', () => {
  it('une classe : elle-même et son cycle', () => expect(publicsCorrespondants('6e')).toEqual(['6e', 'college']));
  it('un cycle : lui-même et ses classes', () =>
    expect(publicsCorrespondants('college')).toEqual(['college', '6e', '5e', '4e', '3e']));
  it('un public à part : lui-même', () => expect(publicsCorrespondants('professeurs')).toEqual(['professeurs']));
  it('le supérieur n’a pas de classes', () => expect(publicsCorrespondants('superieur')).toEqual(['superieur']));
});

describe('boutonsPublics', () => {
  it('une leçon de collège donne le collège et ses classes, dans l’ordre', () =>
    expect(boutonsPublics([l('college')]).map((b) => b.id)).toEqual(['college', '6e', '5e', '4e', '3e']));
  it('porte le libellé', () => expect(boutonsPublics([l('tle')])[1]).toEqual({ id: 'tle', libelle: 'Terminale' }));
  it('libellés dans la langue du site', () =>
    expect(boutonsPublics([l('superieur'), l('6e')], 'en').map((b) => b.libelle)).toEqual(['Middle school', '6e (France)', 'Higher education']));
});

describe('boutonsMatieres', () => {
  it('trie par libellé sans doublon', () =>
    expect(boutonsMatieres([l('6e', 'maths', 1, 'a', 'Mathématiques'), l('6e', 'histoire', 1, 'b'), l('5e', 'histoire', 1, 'c')]))
      .toEqual([{ matiere: 'histoire', libelle: 'Histoire' }, { matiere: 'maths', libelle: 'Mathématiques' }]));
  it('préfère le libellé d’une leçon dans la langue du site', () => {
    const anglaise = l('superieur', 'ds', 1, 'a', 'Data sciences');
    anglaise.data.langue = 'en';
    const francaise = l('6e', 'ds', 1, 'b', 'Science des données');
    expect(boutonsMatieres([anglaise, francaise], 'fr')).toEqual([{ matiere: 'ds', libelle: 'Science des données' }]);
    expect(boutonsMatieres([francaise, anglaise], 'en')).toEqual([{ matiere: 'ds', libelle: 'Data sciences' }]);
  });
});

describe('estMontree', () => {
  const cours = { public: 'college', matiere: 'histoire', sujets: [] as string[] } as const;
  it('sans filtre', () => expect(estMontree(cours, { publics: [], matieres: [], sujets: [] })).toBe(true));
  it('une classe du cycle', () => expect(estMontree(cours, { publics: ['6e'], matieres: [], sujets: [] })).toBe(true));
  it('un autre cycle', () => expect(estMontree(cours, { publics: ['lycee'], matieres: [], sujets: [] })).toBe(false));
  it('une autre matière', () => expect(estMontree(cours, { publics: [], matieres: ['svt'], sujets: [] })).toBe(false));
  it('public et matière combinés', () =>
    expect(estMontree(cours, { publics: ['6e'], matieres: ['histoire'], sujets: [] })).toBe(true));
});

describe('adresse', () => {
  it('lit les valeurs séparées par des virgules', () =>
    expect(lireAdresse('?public=6e,xyz&matiere=')).toEqual({ publics: ['6e', 'xyz'], matieres: [], sujets: [] }));
  it('null sans paramètre', () => expect(lireAdresse('')).toBeNull());
  it('écrit rien sans filtre', () => expect(ecrireAdresse({ publics: [], matieres: [], sujets: [] })).toBe(''));
  it('omet le paramètre vide', () => expect(ecrireAdresse({ publics: ['6e'], matieres: [], sujets: [] })).toBe('?public=6e'));
  it('aller-retour', () => {
    const f = { publics: ['6e', '5e'], matieres: ['histoire'], sujets: ['nlp'] };
    expect(lireAdresse(ecrireAdresse(f))).toEqual(f);
  });
});

describe('nettoyer', () => {
  it('retire les valeurs inconnues et les doublons', () =>
    expect(nettoyer({ publics: ['6e', 'xyz', '6e'], matieres: ['svt', 'histoire'], sujets: [] }, ['6e', '5e'], ['histoire'], []))
      .toEqual({ publics: ['6e'], matieres: ['histoire'], sujets: [] }));
});

describe('sujets', () => {
  it('aucun bouton sans leçon', () => expect(boutonsSujets([])).toEqual([]));
  it('aucun bouton quand aucune leçon n’a de sujet', () => expect(boutonsSujets([l('6e')])).toEqual([]));
  it('boutons dans l’ordre de SUJETS, seulement les sujets présents, sans doublon', () =>
    expect(boutonsSujets([
      l('superieur', 'ds', 1, 'a', 'DS', ['computer-vision']), l('superieur', 'ds', 2, 'b', 'DS', ['llm', 'nlp']), l('superieur', 'ds', 3, 'c', 'DS', ['nlp']),
    ])).toEqual([
      { id: 'nlp', libelle: 'NLP' }, { id: 'llm', libelle: 'LLM' }, { id: 'computer-vision', libelle: 'Vision par ordinateur' },
    ]));
  it('libellés dans la langue du site', () =>
    expect(boutonsSujets([l('superieur', 'ds', 1, 'a', 'DS', ['llm', 'computer-vision'])], 'en').map((b) => b.libelle)).toEqual(['LLMs', 'Computer vision']));
  it('un sujet commun suffit', () =>
    expect(estMontree({ public: 'superieur', matiere: 'data-sciences', sujets: ['nlp', 'llm'] }, { publics: [], matieres: [], sujets: ['llm'] })).toBe(true));
  it('leçon sans sujet cachée par un filtre de sujet', () =>
    expect(estMontree({ public: 'superieur', matiere: 'data-sciences', sujets: [] }, { publics: [], matieres: [], sujets: ['llm'] })).toBe(false));
  it('sujet combiné à la matière', () =>
    expect(estMontree({ public: 'superieur', matiere: 'data-sciences', sujets: ['nlp'] }, { publics: [], matieres: ['histoire'], sujets: ['nlp'] })).toBe(false));
  it('écrit ?sujet=', () =>
    expect(ecrireAdresse({ publics: [], matieres: [], sujets: ['nlp', 'computer-vision'] })).toBe('?sujet=nlp,computer-vision'));
  it('écrit les trois paramètres dans l’ordre', () =>
    expect(ecrireAdresse({ publics: ['superieur'], matieres: ['ds'], sujets: ['llm'] })).toBe('?public=superieur&matiere=ds&sujet=llm'));
  it('lit ?sujet=', () => expect(lireAdresse('?sujet=nlp')).toEqual({ publics: [], matieres: [], sujets: ['nlp'] }));
  it('nettoie les sujets', () =>
    expect(nettoyer({ publics: [], matieres: [], sujets: ['nlp', 'inconnu', 'nlp'] }, [], [], ['nlp'])).toEqual({ publics: [], matieres: [], sujets: ['nlp'] }));
});

describe('grouperParMatiere', () => {
  it('propose les deux matières et choisit un seul groupe à afficher', () => {
    const lecon = l('6e', 'vocabulaire', 1, 'Mots difficiles', 'Vocabulaire');
    lecon.data.matieresAssociees = [{ matiere: 'anglais', libelle: 'Anglais' }];
    expect(grouperParMatiere([lecon])).toEqual([
      { matiere: 'anglais', libelle: 'Anglais', lecons: [lecon] },
      { matiere: 'vocabulaire', libelle: 'Vocabulaire', lecons: [lecon] },
    ]);
    const matieres = ['vocabulaire', 'anglais'];
    expect(matiereAffichee(matieres, [])).toBe('vocabulaire');
    expect(matiereAffichee(matieres, ['anglais'])).toBe('anglais');
    expect(matiereAffichee(matieres, ['anglais', 'vocabulaire'])).toBe('vocabulaire');
  });

  it('groupes triés par libellé ; ordre de PUBLICS (collège, 6e, 2de), puis ordre, puis titre', () => {
    const g = grouperParMatiere([
      l('2de', 'histoire', 1, 'D'), l('6e', 'histoire', 2, 'B'), l('college', 'histoire', 1, 'C'),
      l('6e', 'histoire', 1, 'Z'), l('6e', 'histoire', 1, 'A'), l('6e', 'maths', 1, 'M', 'Mathématiques'),
    ]);
    expect(g.map((x) => x.matiere)).toEqual(['histoire', 'maths']);
    expect(g[0]!.libelle).toBe('Histoire');
    expect(g[0]!.lecons.map((x) => x.data.titre)).toEqual(['C', 'A', 'Z', 'B', 'D']);
  });
});
