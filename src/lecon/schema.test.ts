import { describe, expect, it } from 'vitest';
import { leconSchema } from './schema';

const base = {
  titre: 'Vivre au Paléolithique', public: '6e', matiere: 'histoire', matiereLibelle: 'Histoire',
  ordre: 1, statut: 'brouillon', sources: [{ libelle: 'Programme de 6e' }],
  chapitres: [{ titre: 'Chasse', cartes: [{ motCle: 'chasser', image: { aGenerer: 'chasseurs et rennes', alt: 'Des chasseurs' } }] }],
};
const avecImage = (etiquettes: unknown) => ({
  ...base,
  chapitres: [{ titre: 'c', cartes: [{ motCle: 'm', image: { aGenerer: 'd', alt: 'a', etiquettes } }] }],
});

describe('leconSchema', () => {
  it('accepte un programme Python ou C++ du dossier code, rien d’autre', () => {
    const avecCode = (code: string) => ({ ...base, chapitres: [{ titre: 'c', cartes: [{ motCle: 'm', code }] }] });
    for (const code of ['code/01-pas.py', 'code/01-grille.cpp']) expect(leconSchema.safeParse(avecCode(code)).success).toBe(true);
    for (const code of ['code/01-pas.sh', 'code/01-pas.cpp.txt', '../01-pas.py', 'code/01pas']) expect(leconSchema.safeParse(avecCode(code)).success).toBe(false);
  });
  it('conserve le mot-clé entier et refuse les séparations ambiguës ou les lettres perdues', () => {
    const avecDecoupage = (decoupage: string) => ({
      ...base,
      chapitres: [{ titre: 'c', cartes: [{
        motCle: 'pièce polie', decoupage, image: { aGenerer: 'objet', alt: 'Objet' },
      }] }],
    });
    const carte = leconSchema.parse(avecDecoupage('pièce po|lie')).chapitres[0]!.cartes[0]!;
    expect(carte.motCle).toBe('pièce polie');
    expect(carte.decoupage).toBe('pièce po|lie');
    for (const texte of ['piece po|lie', 'pièce po||lie', 'pièce |polie', 'pièce polie|', '|pièce polie']) {
      expect(leconSchema.safeParse(avecDecoupage(texte)).success).toBe(false);
    }
  });

  it('exige une version linéaire de la formule composée pour la voix et le PowerPoint', () => {
    const avecFormule = (formule?: string) => ({
      ...base,
      chapitres: [{ titre: 'Calcul', cartes: [{ motCle: 'moitié', formuleTex: '\\frac{1}{2}', formule }] }],
    });
    expect(leconSchema.safeParse(avecFormule()).success).toBe(false);
    expect(leconSchema.safeParse(avecFormule('1 / 2')).success).toBe(true);
  });

  it('conserve le fichier et le texte alternatif de l’illustration de tête', () => {
    const illustration = { fichier: 'ouverture.webp', alt: 'Une caméra inspecte une rondelle.', credit: 'generee' };
    expect(leconSchema.parse({ ...base, illustration }).illustration).toEqual(illustration);
    expect(leconSchema.safeParse({ ...base, illustration: { ...illustration, alt: '' } }).success).toBe(false);
  });
  it('accepte un brouillon avec image à générer', () => expect(leconSchema.safeParse(base).success).toBe(true));
  it('refuse un champ inconnu sur un chapitre, qui serait ignoré sans bruit', () => {
    const exercices = [{ type: 'toucher', phrase: 'la [chasse]' }];
    const chapitre = { ...base.chapitres[0]!, exercices };
    expect(leconSchema.safeParse({ ...base, chapitres: [chapitre] }).success).toBe(false);
  });
  it('refuse une leçon publiée avec image à générer', () => {
    const r = leconSchema.safeParse({ ...base, statut: 'publie' });
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error)).toContain('image à générer');
  });
  it('refuse une carte vide', () =>
    expect(leconSchema.safeParse({ ...base, chapitres: [{ titre: 'x', cartes: [{}] }] }).success).toBe(false));
  it('refuse une étiquette hors image', () =>
    expect(leconSchema.safeParse(avecImage([{ texte: 't', x: 120, y: 10 }])).success).toBe(false));
  it('refuse une frise qui vise une carte inexistante', () =>
    expect(leconSchema.safeParse({
      ...base,
      chapitres: [{ ...base.chapitres[0], ensemble: { type: 'frise', periodes: [{ libelle: 'a', dates: 'x', carte: 9 }, { libelle: 'b', dates: 'y' }] } }],
    }).success).toBe(false));
  it('accepte une frise qui vise une carte existante', () =>
    expect(leconSchema.safeParse({
      ...base,
      chapitres: [{ ...base.chapitres[0], ensemble: { type: 'frise', periodes: [{ libelle: 'a', dates: 'x', carte: 1 }, { libelle: 'b', dates: 'y' }] } }],
    }).success).toBe(true));
  it('langue par défaut fr', () => expect(leconSchema.parse(base).langue).toBe('fr'));
  it('sujets : aucun par défaut', () => expect(leconSchema.parse(base).sujets).toEqual([]));
  it('sujets : accepte des identifiants connus', () =>
    expect(leconSchema.parse({ ...base, sujets: ['nlp', 'computer-vision'] }).sujets).toEqual(['nlp', 'computer-vision']));
  it('sujets : refuse un identifiant inconnu', () => expect(leconSchema.safeParse({ ...base, sujets: ['nlp', 'chimie'] }).success).toBe(false));
  it('sujets : refuse un doublon', () => expect(leconSchema.safeParse({ ...base, sujets: ['nlp', 'nlp'] }).success).toBe(false));

  const avecImageDetail = (statut: string, image: unknown) => ({
    ...base,
    statut,
    chapitres: [
      {
        titre: 'c',
        cartes: [
          {
            motCle: 'm',
            image: { fichier: '01-m.webp', alt: 'a', credit: 'generee' },
            enSavoirPlus: 'Plus de détails.',
            enSavoirPlusImage: image,
          },
        ],
      },
    ],
  });
  it('accepte une image dans le « en savoir plus »', () =>
    expect(leconSchema.safeParse(avecImageDetail('publie', { fichier: '01-m-detail.webp', alt: 'schéma', credit: 'generee' })).success).toBe(true));
  it('refuse une image de « en savoir plus » à générer dans une leçon publiée', () => {
    const r = leconSchema.safeParse(avecImageDetail('publie', { aGenerer: 'un schéma', alt: 'schéma' }));
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error)).toContain('image à générer');
  });
  it('accepte une image de « en savoir plus » à générer dans un brouillon', () =>
    expect(leconSchema.safeParse(avecImageDetail('brouillon', { aGenerer: 'un schéma', alt: 'schéma' })).success).toBe(true));

  const avecExercices = (exercices: unknown[]) => ({ ...base, chapitres: [{ titre: 'c', cartes: [{ motCle: 'm', exercices }] }] });
  it('accepte des exercices de chaque type', () =>
    expect(leconSchema.safeParse(avecExercices([
      { type: 'toucher', phrase: '[*Le chat] dort.', indice: 'i' },
      { type: 'choisir', choix: ['a', 'b'], reponse: 'a', indice: 'i' },
      { type: 'ecrire', phrase: 'Il ___.', reponse: ['dort', 'rêve'], indice: 'i' },
    ])).success).toBe(true));
  it('refuse un type d\'exercice inconnu', () =>
    expect(leconSchema.safeParse(avecExercices([{ type: 'glisser', phrase: 'x', indice: 'i' }])).success).toBe(false));
});
