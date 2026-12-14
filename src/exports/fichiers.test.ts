import { describe, expect, it } from 'vitest';
import type { Lecon } from '../lecon/schema';
import { exportInterdit, controlerDiaporamasTrouves, controlerMiseEnPage, nomExport, telechargements } from './fichiers';

function lecon(extra: Partial<Lecon> = {}): Lecon {
  return {
    titre: 'T',
    public: 'superieur',
    matiere: 'data-sciences',
    matiereLibelle: 'Data',
    ordre: 1,
    langue: 'en',
    statut: 'publie',
    sources: [{ libelle: 'S' }],
    chapitres: [{ titre: 'C1', cartes: [{ motCle: 'm' }] }],
    ...extra,
  } as Lecon;
}

describe('nomExport', () => {
  it('français : le slug seul', () => {
    expect(nomExport('rome', 'fr', 'pdf')).toBe('rome.pdf');
    expect(nomExport('rome', 'fr', 'pptx')).toBe('rome.pptx');
  });
  it('anglais : suffixe -en', () => {
    expect(nomExport('bi', 'en', 'pdf')).toBe('bi-en.pdf');
    expect(nomExport('bi', 'en', 'pptx')).toBe('bi-en.pptx');
  });
});

describe('controlerMiseEnPage', () => {
  const pleine = { numero: '1', x: 0, largeur: 1280, hauteur: 720 };

  it('rien à redire : document de 1280 px, diapositives pleine page depuis le bord gauche', () => {
    expect(controlerMiseEnPage({ largeurDocument: 1280, diapositives: [pleine, { ...pleine, numero: '2' }] })).toEqual([]);
  });

  it('document plus large que la page : Chromium réduirait tout le PDF', () => {
    expect(controlerMiseEnPage({ largeurDocument: 1600, diapositives: [pleine] })).toEqual([
      'mise en page imprimée fautive : document de 1600 px de large pour des pages de 1280 px',
    ]);
  });

  it('diapositive décalée ou à la mauvaise taille (défaut constaté : colonne de lecture de la fiche)', () => {
    expect(controlerMiseEnPage({ largeurDocument: 1280, diapositives: [pleine, { numero: '2', x: 320, largeur: 1280, hauteur: 720 }, { numero: '3', x: 0, largeur: 1024, hauteur: 576 }] })).toEqual([
      'mise en page imprimée fautive : diapositive 2 à x = 320, 1280 × 720 px au lieu de x = 0, 1280 × 720',
      'mise en page imprimée fautive : diapositive 3 à x = 0, 1024 × 576 px au lieu de x = 0, 1280 × 720',
    ]);
  });

  it('aucune diapositive : erreur aussi', () => {
    expect(controlerMiseEnPage({ largeurDocument: 1280, diapositives: [] })).toEqual(['mise en page imprimée fautive : aucune diapositive']);
  });
});

describe('telechargements', () => {
  it('fiche française : impression du diaporama, données du PowerPoint, nom sans suffixe', () =>
    expect(telechargements(lecon({ langue: 'fr', public: '6e', matiere: 'histoire' }), 'rome')).toEqual({
      diaporama: '6e/histoire/rome/diaporama/',
      imprimer: '6e/histoire/rome/diaporama/?imprimer',
      donnees: '6e/histoire/rome/diaporama/diapositives.json',
      nomPptx: 'rome.pptx',
    }));
  it('fiche anglaise : sous en/, nom suffixé -en', () =>
    expect(telechargements(lecon(), 'bi')).toEqual({
      diaporama: 'en/superieur/data-sciences/bi/diaporama/',
      imprimer: 'en/superieur/data-sciences/bi/diaporama/?imprimer',
      donnees: 'en/superieur/data-sciences/bi/diaporama/diapositives.json',
      nomPptx: 'bi-en.pptx',
    }));
});

describe('controlerDiaporamasTrouves', () => {
  it('aucun diaporama dans dist/ : erreur (construction incomplète ou chemins changés)', () =>
    expect(controlerDiaporamasTrouves([])).toEqual(['aucun diaporama trouvé dans dist/']));
  it('au moins un diaporama : rien à signaler', () => expect(controlerDiaporamasTrouves(['6e/histoire/rome/diaporama/'])).toEqual([]));
});

it('réserve les PDF statiques aux deux versions du CV du portail', () => {
  expect(exportInterdit('cv/Thibaut-Deveraux-CV-FR.pdf')).toBe(false);
  expect(exportInterdit('cv/Thibaut-Deveraux-CV-EN.pdf')).toBe(false);
  expect(exportInterdit('cours/cv/Thibaut-Deveraux-CV-EN.pdf')).toBe(true);
  expect(exportInterdit('cv/autre.PDF')).toBe(true);
  expect(exportInterdit('cv/Thibaut-Deveraux-CV-FR.pptx')).toBe(true);
  expect(exportInterdit('cours/test.PPTX')).toBe(true);
});
