import { describe, expect, it } from 'vitest';
import type { Lecon } from './schema';
import { adresse, aligner, grouperVersions } from './versions';

function lecon(extra: Partial<Lecon> = {}): Lecon {
  return {
    titre: 'T',
    public: 'superieur',
    matiere: 'data-sciences',
    matiereLibelle: 'Data',
    sujets: [],
    ordre: 1,
    langue: 'en',
    statut: 'publie',
    sources: [{ libelle: 'S' }],
    chapitres: [
      {
        titre: 'C1',
        cartes: [
          { picto: 'a', motCle: 'm', phrases: ['p'], image: { fichier: 'x.webp', alt: 'alt', credit: 'generee' } },
          { motCle: 'm2', formule: 'f', points: ['q'] },
        ],
      },
      { titre: 'C2', cartes: [{ motCle: 'm3' }] },
    ],
    ...extra,
  } as Lecon;
}

function copie(): Lecon {
  return structuredClone(lecon());
}

describe('grouperVersions', () => {
  it('regroupe par dossier, la langue vient de data.langue', () => {
    const groupes = grouperVersions([
      { id: 'a/b/x/lecon', data: lecon({ langue: 'en' }) },
      { id: 'a/b/x/lecon.fr', data: lecon({ langue: 'fr' }) },
      { id: 'a/b/y/lecon', data: lecon({ langue: 'fr' }) },
    ]);
    expect(groupes).toHaveLength(2);
    const x = groupes.find((g) => g.slug === 'x')!;
    expect(x.dossier).toBe('a/b/x');
    expect(Object.keys(x.versions).sort()).toEqual(['en', 'fr']);
    expect(x.principale.id).toBe('a/b/x/lecon');
    const y = groupes.find((g) => g.slug === 'y')!;
    expect(Object.keys(y.versions)).toEqual(['fr']);
    expect(y.principale.id).toBe('a/b/y/lecon');
  });

  it('trouve la principale même si la traduction vient en premier', () => {
    const g = grouperVersions([
      { id: 'a/b/x/lecon.fr', data: lecon({ langue: 'fr' }) },
      { id: 'a/b/x/lecon', data: lecon({ langue: 'en' }) },
    ]);
    expect(g[0]!.principale.id).toBe('a/b/x/lecon');
  });
});

describe('adresse', () => {
  it('français : sans préfixe', () =>
    expect(adresse(lecon(), 'x', 'fr')).toBe('superieur/data-sciences/x/'));
  it('anglais : préfixe en/', () =>
    expect(adresse(lecon(), 'x', 'en')).toBe('en/superieur/data-sciences/x/'));
});

describe('aligner', () => {
  it('vide si seuls les textes diffèrent', () => {
    const t = copie();
    t.titre = 'Titre';
    t.resume = 'Résumé';
    t.matiereLibelle = 'Autre';
    t.langue = 'fr';
    t.chapitres[0]!.titre = 'Chap';
    t.chapitres[0]!.cartes[0]!.motCle = 'mot';
    t.chapitres[0]!.cartes[0]!.phrases = ['autre phrase'];
    t.chapitres[0]!.cartes[1]!.formule = 'g';
    expect(aligner(lecon(), t)).toEqual([]);
  });

  it('sujets différents', () => {
    const p = copie();
    p.sujets = ['nlp', 'llm'];
    const t = copie();
    t.sujets = ['nlp'];
    expect(aligner(p, t)).toEqual(['sujets : « nlp » au lieu de « nlp, llm »']);
    t.sujets = ['nlp', 'llm'];
    expect(aligner(p, t)).toEqual([]);
  });

  it('nombre de chapitres', () => {
    const t = copie();
    t.chapitres.pop();
    expect(aligner(lecon(), t)).toEqual(['chapitres : 1 au lieu de 2']);
  });

  it('nombre de cartes', () => {
    const p = copie();
    const t = copie();
    for (let i = 0; i < 5; i++) p.chapitres[1]!.cartes.push({ motCle: 'z' });
    for (let i = 0; i < 4; i++) t.chapitres[1]!.cartes.push({ motCle: 'z' });
    expect(aligner(p, t)).toEqual(['chapitre 2 : 5 cartes au lieu de 6']);
  });

  it('fichier d’image', () => {
    const t = copie();
    (t.chapitres[0]!.cartes[0]!.image as { fichier: string }).fichier = 'y.webp';
    expect(aligner(lecon(), t)).toEqual([expect.stringContaining('image')]);
  });

  it('picto', () => {
    const t = copie();
    t.chapitres[0]!.cartes[0]!.picto = 'b';
    expect(aligner(lecon(), t)).toEqual([expect.stringContaining('picto')]);
  });

  it('présence de formule, phrases, points', () => {
    const t = copie();
    delete t.chapitres[0]!.cartes[1]!.formule;
    delete t.chapitres[0]!.cartes[1]!.points;
    delete t.chapitres[0]!.cartes[0]!.phrases;
    const m = aligner(lecon(), t);
    expect(m).toHaveLength(3);
    expect(m.join()).toContain('formule');
    expect(m.join()).toContain('points');
    expect(m.join()).toContain('phrases');
  });

  it('étiquettes : nombre et position', () => {
    const p = copie();
    const img = p.chapitres[0]!.cartes[0]!.image as { etiquettes?: { texte: string; x: number; y: number }[] };
    img.etiquettes = [{ texte: 'a', x: 10, y: 20 }];
    const t = structuredClone(p);
    expect(aligner(p, t)).toEqual([]);
    (t.chapitres[0]!.cartes[0]!.image as typeof img).etiquettes![0]!.texte = 'autre';
    expect(aligner(p, t)).toEqual([]);
    (t.chapitres[0]!.cartes[0]!.image as typeof img).etiquettes![0]!.x = 11;
    expect(aligner(p, t)).toEqual([expect.stringContaining('étiquette')]);
    (t.chapitres[0]!.cartes[0]!.image as typeof img).etiquettes!.push({ texte: 'b', x: 1, y: 1 });
    expect(aligner(p, t)).toEqual([expect.stringContaining('étiquette')]);
  });

  it('public, matiere, ordre, statut', () => {
    const t = copie();
    t.public = '6e' as Lecon['public'];
    t.matiere = 'autre';
    t.ordre = 2;
    t.statut = 'brouillon';
    const m = aligner(lecon(), t);
    expect(m).toHaveLength(4);
    for (const mot of ['public', 'matiere', 'ordre', 'statut']) expect(m.join()).toContain(mot);
  });
});
