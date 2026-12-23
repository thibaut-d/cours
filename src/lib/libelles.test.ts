import { describe, expect, it } from 'vitest';
import { libelles } from './libelles';
import { libellePublic, PUBLICS } from '../lecon/publics';

describe('libelles', () => {
  it('les deux langues ont exactement les mêmes clés', () => {
    expect(Object.keys(libelles('en')).sort()).toEqual(Object.keys(libelles('fr')).sort());
  });
  it("contient les clés de l'accueil et du sélecteur de langue", () => {
    for (const l of ['fr', 'en'] as const) {
      const t = libelles(l);
      for (const k of ['cours', 'accueilChapeau', 'public', 'matiere', 'toutVoir', 'aucuneLecon', 'aucuneCorrespondance', 'filAriane', 'enFrancais', 'enAnglais', 'versionAutre', 'langue'] as const)
        expect(t[k]).toBeTruthy();
    }
    expect(libelles('fr').public).toBe('Public');
    expect(libelles('en').matiere).toBe('Subject');
  });
  it('mention des cours non validés', () => {
    expect(libelles('fr').brouillon).toBe('Brouillon, en cours de relecture');
    expect(libelles('en').brouillon).toBe('Draft, under review');
  });
  it('textes exacts des téléchargements (PowerPoint fabriqué au clic, PDF par impression)', () => {
    expect(libelles('fr').preparation).toBe('Préparation…');
    expect(libelles('en').preparation).toBe('Preparing…');
    expect(libelles('fr').erreurPowerpoint).toBe("Le PowerPoint n'a pas pu être préparé. Réessayez ou utilisez le PDF.");
    expect(libelles('en').erreurPowerpoint).toBe('The PowerPoint could not be prepared. Try again or use the PDF.');
    expect(libelles('fr').aideImpression).toBe("Choisissez « Enregistrer au format PDF » dans la fenêtre d'impression.");
    expect(libelles('en').aideImpression).toBe('Choose “Save as PDF” in the print dialog.');
  });
  it('libellePublic', () => {
    expect(libellePublic('superieur', 'en')).toBe('Higher education');
    expect(libellePublic('6e', 'en')).toBe('6e (France)');
    expect(libellePublic('superieur', 'fr')).toBe('Supérieur');
    // « Collège » est un faux ami en anglais : les cycles sont traduits, les classes gardent leur nom français.
    expect(libellePublic('college', 'en')).toBe('Middle school');
    expect(libellePublic('lycee', 'en')).toBe('High school');
    expect(libellePublic('primaire', 'en')).toBe('Primary school');
    expect(libellePublic('5e', 'en')).toBe('5e (France)');
    expect(libellePublic('cm1', 'en')).toBe('CM1 (France)');
    expect(libellePublic('tle', 'en')).toBe('Terminale (France)');
    expect(libellePublic('professeurs', 'en')).toBe('Teachers');
    expect(libellePublic('tout-public', 'en')).toBe('General public');
  });
  it('textes exacts de la visionneuse d’images et de l’invite de rotation du diaporama', () => {
    expect(libelles('fr').agrandirImage).toBe("Agrandir l'image");
    expect(libelles('en').agrandirImage).toBe('Enlarge image');
    expect(libelles('fr').imageAgrandie).toBe('Image agrandie');
    expect(libelles('en').imageAgrandie).toBe('Enlarged image');
    expect(libelles('fr').tournerTelephone).toBe('Tournez le téléphone pour agrandir la diapositive');
    expect(libelles('en').tournerTelephone).toBe('Turn your phone to enlarge the slide');
    expect(libelles('fr').masquerConseil).toBe('Masquer ce conseil');
    expect(libelles('en').masquerConseil).toBe('Hide this tip');
  });
  it("aucun libellé anglais n'écrit « collège » ni « lycée »", () => {
    for (const p of PUBLICS) expect(libellePublic(p.id, 'en')).not.toMatch(/coll[èe]ge|lyc[ée]e/i);
  });
});
