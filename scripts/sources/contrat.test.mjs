import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { validerDescription } from './contrat.mjs';

describe('consigne-description.md', () => {
  it('contient des exemples JSON qui passent le validateur', () => {
    const texte = fs.readFileSync(new URL('./consigne-description.md', import.meta.url), 'utf8');
    const blocs = [...texte.matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => JSON.parse(m[1]));
    expect(blocs.map((b) => b.nature)).toEqual(['fiche', 'apercu']);
    for (const b of blocs) expect(validerDescription(b)).toEqual({ ok: true, erreurs: [] });
  });
});

const SHA = 'a'.repeat(64);

function fiche() {
  return {
    fichier_origine: 'D’un désaccord à plusieurs solutions(1).png',
    chemin_origine: 'sources/a_trier/D’un désaccord à plusieurs solutions(1).png',
    sha256: SHA,
    dimensions: [1024, 1536],
    format: 'A4-portrait',
    date_generation: '2026-11-20T22:40:43',
    source_date: 'c2pa',
    nature: 'fiche',
    visual_reviewed: true,
    rangement: {
      cours: 'comprendre-et-agir-college-a4',
      serie: 'serie-2-photo-bandeaux',
      groupe_versions: 'desaccord-plusieurs-solutions',
      rang_version: 2,
      retenue: false,
      raison: 'La version 3 se lit en un coup d’œil.',
    },
    contenu: {
      langue: 'fr',
      titre: 'D’un désaccord à plusieurs solutions',
      sous_titre: '',
      sections: [{ titre: 'Étape 1', elements: [{ picto: 'loupe', mot_cle: 'Observer', valeur: 'Je regarde' }], notes: '' }],
      images: [{ sujet: 'deux élèves', style: 'photo réaliste', place: 'bandeau' }],
      messages_cles: ['Écouter avant de répondre'],
      idees: ['Reformuler'],
    },
    qualite: {
      mots_estimes: 120,
      lisibilite: 'directe',
      texte_faux: [],
      doutes_factuels: [],
      exemple: 'pertinent',
      manques: [],
      graphisme: '',
    },
  };
}

function courte(nature = 'apercu') {
  return {
    fichier_origine: 'a.png',
    sha256: SHA,
    format: 'carré',
    date_generation: null,
    nature,
    visual_reviewed: true,
    rangement: { cours: 'hors-classement' },
    description: 'Un aperçu de plusieurs fiches.',
  };
}

describe('validerDescription : fiche', () => {
  it('accepte l’exemple de la conception', () => {
    expect(validerDescription(fiche())).toEqual({ ok: true, erreurs: [] });
  });

  it('refuse une fiche sans qualite et nomme le champ', () => {
    const f = fiche();
    delete f.qualite;
    const r = validerDescription(f);
    expect(r.ok).toBe(false);
    expect(r.erreurs.join('\n')).toContain('qualite');
  });

  it('refuse un format inconnu, une lisibilité inconnue, un exemple inconnu', () => {
    const a = fiche();
    a.format = 'A3';
    expect(validerDescription(a).ok).toBe(false);
    const b = fiche();
    b.qualite.lisibilite = 'moyenne';
    expect(validerDescription(b).ok).toBe(false);
    const c = fiche();
    c.qualite.exemple = 'bof';
    expect(validerDescription(c).ok).toBe(false);
  });

  it('accepte lisibilité « chargée » et exemple « sans objet »', () => {
    const f = fiche();
    f.qualite.lisibilite = 'chargée';
    f.qualite.exemple = 'sans objet';
    expect(validerDescription(f).ok).toBe(true);
  });

  it('refuse retenue vrai sans raison', () => {
    const f = fiche();
    f.rangement.retenue = true;
    f.rangement.raison = '  ';
    const r = validerDescription(f);
    expect(r.ok).toBe(false);
    expect(r.erreurs.join('\n')).toContain('raison');
  });

  it('accepte retenue vrai avec raison, groupe vide, rang null, série null, dimensions null', () => {
    const f = fiche();
    f.rangement.retenue = true;
    f.rangement.groupe_versions = '';
    f.rangement.rang_version = null;
    f.rangement.serie = null;
    f.dimensions = null;
    f.date_generation = null;
    f.source_date = 'aucune';
    expect(validerDescription(f).ok).toBe(true);
  });

  it('valide les bornes de la date', () => {
    for (const d of ['2026-13-01T00:00:00', '2026-00-10T00:00:00', '2026-01-32T00:00:00', '2026-01-01T24:00:00', '2026-01-01T00:60:00', '2026-01-01T00:00:60']) {
      const f = fiche();
      f.date_generation = d;
      expect(validerDescription(f).ok, d).toBe(false);
    }
  });

  it('refuse un rang de version à 0, des dimensions négatives, une date mal formée', () => {
    const a = fiche();
    a.rangement.rang_version = 0;
    expect(validerDescription(a).ok).toBe(false);
    const b = fiche();
    b.dimensions = [-1, 10];
    expect(validerDescription(b).ok).toBe(false);
    const c = fiche();
    c.date_generation = '2026-11-20';
    expect(validerDescription(c).ok).toBe(false);
  });

  it('refuse une empreinte mal formée et visual_reviewed faux', () => {
    const a = fiche();
    a.sha256 = 'ABC';
    expect(validerDescription(a).ok).toBe(false);
    const b = fiche();
    b.visual_reviewed = false;
    expect(validerDescription(b).ok).toBe(false);
  });

  it('accepte une illustration', () => {
    const f = fiche();
    f.nature = 'illustration';
    f.rangement.serie = null;
    expect(validerDescription(f).ok).toBe(true);
  });

  it('cours « a-classer » : remarque_rangement obligatoire (fiche et forme courte)', () => {
    const f = fiche();
    f.rangement.cours = 'a-classer';
    const r = validerDescription(f);
    expect(r.ok).toBe(false);
    expect(r.erreurs.join('\n')).toContain('remarque_rangement');
    f.rangement.remarque_rangement = 'Public incertain : collège ou fac.';
    expect(validerDescription(f).ok).toBe(true);
    const c = courte();
    c.rangement = { cours: 'a-classer', remarque_rangement: '  ' };
    expect(validerDescription(c).ok).toBe(false);
    c.rangement.remarque_rangement = 'Cours incertain.';
    expect(validerDescription(c).ok).toBe(true);
  });

  it('accepte remarque_rangement optionnel', () => {
    const f = fiche();
    f.rangement.remarque_rangement = 'Semble venir d’un autre cours.';
    expect(validerDescription(f).ok).toBe(true);
  });
});

describe('validerDescription : forme courte', () => {
  it('accepte un aperçu sans contenu', () => {
    expect(validerDescription(courte('apercu'))).toEqual({ ok: true, erreurs: [] });
    expect(validerDescription(courte('graphique')).ok).toBe(true);
    expect(validerDescription(courte('hors-cours')).ok).toBe(true);
  });

  it('refuse la même forme courte avec nature « fiche »', () => {
    expect(validerDescription(courte('fiche')).ok).toBe(false);
  });

  it('refuse une description vide', () => {
    const c = courte();
    c.description = '';
    expect(validerDescription(c).ok).toBe(false);
  });

  it('refuse une nature inconnue ou un objet qui n’en est pas un', () => {
    expect(validerDescription(courte('autre')).ok).toBe(false);
    expect(validerDescription(null).ok).toBe(false);
    expect(validerDescription([]).ok).toBe(false);
  });
});
