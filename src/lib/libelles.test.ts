import { describe, expect, it } from 'vitest';
import { libelles } from './libelles';
import { libellePublic } from '../lecon/publics';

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
  it('libellePublic', () => {
    expect(libellePublic('superieur', 'en')).toBe('Higher education');
    expect(libellePublic('6e', 'en')).toBe('6e (France)');
    expect(libellePublic('cm1', 'en')).toBe('CM1');
    expect(libellePublic('superieur', 'fr')).toBe('Supérieur');
    expect(libellePublic('college', 'en')).toBe('Collège');
    expect(libellePublic('5e', 'en')).toBe('5e');
  });
});
