import { describe, expect, it } from 'vitest';
import type { Lecon } from '../lecon/schema';
import { grouperVersions } from '../lecon/versions';
import { compterPagesPdf, controlerMiseEnPage, exportsAProduire, liensExports, nomExport, telechargements } from './fichiers';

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

// Trois cas : bilingue (principale anglaise), anglaise seule, française seule (6e).
const groupes = grouperVersions([
  { id: 'superieur/data-sciences/bi/lecon', data: lecon({ titre: 'Bi EN' }) },
  { id: 'superieur/data-sciences/bi/lecon.fr', data: lecon({ titre: 'Bi FR', langue: 'fr' }) },
  { id: 'superieur/data-sciences/anglais/lecon', data: lecon({ titre: 'Anglais' }) },
  { id: '6e/histoire/rome/lecon', data: lecon({ titre: 'Rome', langue: 'fr', public: '6e', matiere: 'histoire' }) },
]);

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

describe('liensExports', () => {
  it('fiche française : diaporama et fichiers dans le dossier de la fiche', () =>
    expect(liensExports(lecon({ langue: 'fr', public: '6e', matiere: 'histoire' }), 'rome')).toEqual({
      diaporama: '6e/histoire/rome/diaporama/',
      pdf: '6e/histoire/rome/rome.pdf',
      pptx: '6e/histoire/rome/rome.pptx',
    }));
  it('fiche anglaise : sous en/, fichiers suffixés', () =>
    expect(liensExports(lecon(), 'bi')).toEqual({
      diaporama: 'en/superieur/data-sciences/bi/diaporama/',
      pdf: 'en/superieur/data-sciences/bi/bi-en.pdf',
      pptx: 'en/superieur/data-sciences/bi/bi-en.pptx',
    }));
});

describe('exportsAProduire', () => {
  const exports = exportsAProduire(groupes);
  const resume = exports.map((e) => `${e.langue} ${e.version.data.titre} ${e.pdf} ${e.pptx}`);

  it('une production par version, jamais pour une redirection', () =>
    expect(resume.sort()).toEqual(
      [
        'fr Bi FR superieur/data-sciences/bi/bi.pdf superieur/data-sciences/bi/bi.pptx',
        'fr Rome 6e/histoire/rome/rome.pdf 6e/histoire/rome/rome.pptx',
        'en Bi EN en/superieur/data-sciences/bi/bi-en.pdf en/superieur/data-sciences/bi/bi-en.pptx',
        'en Anglais en/superieur/data-sciences/anglais/anglais-en.pdf en/superieur/data-sciences/anglais/anglais-en.pptx',
      ].sort(),
    ));

  it('adresse du diaporama et dossier de la leçon', () => {
    const rome = exports.find((e) => e.version.data.titre === 'Rome')!;
    expect(rome.diaporama).toBe('6e/histoire/rome/diaporama/');
    expect(rome.dossier).toBe('6e/histoire/rome');
  });

  it('la langue vient du contenu, pas du nom de fichier', () => {
    const g = grouperVersions([
      { id: 'superieur/x/y/lecon', data: lecon({ langue: 'fr' }) },
      { id: 'superieur/x/y/leconen', data: lecon({ langue: 'en' }) },
    ]);
    expect(exportsAProduire(g).map((e) => e.pdf).sort()).toEqual(['en/superieur/data-sciences/y/y-en.pdf', 'superieur/data-sciences/y/y.pdf']);
  });
});

describe('compterPagesPdf', () => {
  it('compte les objets /Type /Page sans compter /Pages', () => {
    const pdf = Buffer.from('%PDF-1.4\n1 0 obj << /Type /Pages /Count 2 >>\n2 0 obj << /Type /Page >>\n3 0 obj <</Type/Page/Parent 1 0 R>>\n');
    expect(compterPagesPdf(pdf)).toBe(2);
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
