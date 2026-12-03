import { describe, expect, it } from 'vitest';
import type { Lecon } from './schema';
import { grouperVersions } from './versions';
import { adressesVersions, affichageTuile, pagesDeLangue, versionsAffichees } from './pages';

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
  // Identifiant « sluggé » d'une traduction : la langue ne doit jamais en être déduite.
  { id: 'superieur/data-sciences/bi/leconfr', data: lecon({ titre: 'Bi FR', langue: 'fr' }) },
  { id: 'superieur/data-sciences/anglais/lecon', data: lecon({ titre: 'Anglais' }) },
  { id: '6e/histoire/rome/lecon', data: lecon({ titre: 'Rome', langue: 'fr', public: '6e', matiere: 'histoire' }) },
]);
const groupe = (slug: string) => groupes.find((g) => g.slug === slug)!;

describe('affichageTuile', () => {
  it('version dans la langue du site, sans mention', () => {
    const a = affichageTuile(groupe('bi'), 'fr');
    expect(a.version.data.titre).toBe('Bi FR');
    expect(a.chemin).toBe('superieur/data-sciences/bi/');
    expect(a.mention).toBeUndefined();
    const b = affichageTuile(groupe('bi'), 'en');
    expect(b.version.data.titre).toBe('Bi EN');
    expect(b.chemin).toBe('en/superieur/data-sciences/bi/');
  });

  it('leçon française seule en mode anglais : version française, adresse française, « en français »', () => {
    const a = affichageTuile(groupe('rome'), 'en');
    expect(a.version.data.titre).toBe('Rome');
    expect(a.chemin).toBe('6e/histoire/rome/');
    expect(a.mention).toBe('enFrancais');
  });

  it('leçon anglaise seule en mode français : version anglaise, adresse anglaise, « en anglais »', () => {
    const a = affichageTuile(groupe('anglais'), 'fr');
    expect(a.chemin).toBe('en/superieur/data-sciences/anglais/');
    expect(a.mention).toBe('enAnglais');
  });
});

describe('versionsAffichees', () => {
  it('une version par groupe, celle de la tuile', () =>
    expect(versionsAffichees(groupes, 'en').map((v) => v.data.titre)).toEqual(['Bi EN', 'Anglais', 'Rome']));
});

describe('pagesDeLangue', () => {
  it('français : fiche pour chaque version française, redirection pour une leçon anglaise seule', () => {
    const pages = pagesDeLangue(groupes, 'fr');
    expect(pages.map((p) => [p.chemin, 'version' in p ? p.version.data.titre : p.redirection])).toEqual([
      ['superieur/data-sciences/bi/', 'Bi FR'],
      ['superieur/data-sciences/anglais/', 'en/superieur/data-sciences/anglais/'],
      ['6e/histoire/rome/', 'Rome'],
    ]);
  });

  it('anglais : seulement les groupes qui ont une version anglaise', () => {
    const pages = pagesDeLangue(groupes, 'en');
    expect(pages.map((p) => [p.chemin, 'version' in p ? p.version.data.titre : p.redirection])).toEqual([
      ['en/superieur/data-sciences/bi/', 'Bi EN'],
      ['en/superieur/data-sciences/anglais/', 'Anglais'],
    ]);
  });

  it('une leçon française seule dont la principale est anglaise : impossible, mais pas de redirection en anglais', () => {
    const g = grouperVersions([{ id: 'a/b/x/lecon', data: lecon({ langue: 'fr' }) }]);
    expect(pagesDeLangue(g, 'en')).toEqual([]);
  });
});

describe('adressesVersions', () => {
  it('une adresse par version existante', () => {
    expect(adressesVersions(groupe('bi'))).toEqual({ fr: 'superieur/data-sciences/bi/', en: 'en/superieur/data-sciences/bi/' });
    expect(adressesVersions(groupe('anglais'))).toEqual({ en: 'en/superieur/data-sciences/anglais/' });
    expect(adressesVersions(groupe('rome'))).toEqual({ fr: '6e/histoire/rome/' });
  });
});
