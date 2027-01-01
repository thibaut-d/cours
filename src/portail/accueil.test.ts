import { describe, expect, it } from 'vitest';
import { boitesAccueil } from './accueil';

describe('boitesAccueil', () => {
  it('présente RoboOnTask avant Brindilo puis Le pèse-mots, avec leurs liens', () => {
    const b = boitesAccueil(32, new Date('2026-12-06'));
    expect(b.map((x) => x.titre)).toEqual(['Blog', 'Cours', 'Algiagraph', 'RoboOnTask', 'Brindilo', 'Le pèse-mots']);
    expect(b[3]!.liens.map((l) => l.href)).toEqual(['https://roboontask.seedwy.com/', 'https://github.com/thibaut-d/robobench']);
    expect(b[5]!.liens.map((l) => l.href)).toEqual(['https://pesemots.seedwy.com/', 'https://github.com/thibaut-d/MotMiroir']);
    expect(b[2]!.liens.map((l) => l.href)).toEqual(['https://algiagraph.com', 'https://github.com/thibaut-d/hyphagraph']);
    expect(b[2]!.resultat).toBeUndefined();
    expect(b[4]!.resultat).toBeUndefined();
    expect(b[4]!.liens.map((l) => l.href)).toEqual(['https://brindilo.com']);
    expect(b[1]!.liens.map((l) => l.href)).toEqual(['/cours/']);
    expect(b[0]!.liens.map((l) => l.href)).toEqual(['/blog/']);
    expect(b[1]!.resultat).toBe('32 leçons, en français et en anglais');
  });

  it('une seule leçon : singulier', () => {
    expect(boitesAccueil(1)[1]!.resultat).toBe('1 leçon, en français et en anglais');
  });

  it('Blog : date du dernier article en français, sinon pas de résultat', () => {
    expect(boitesAccueil(3, new Date('2026-12-06'))[0]!.resultat).toBe('Dernier article : 6 décembre 2026');
    expect(boitesAccueil(3, new Date('2027-01-01'))[0]!.resultat).toBe('Dernier article : 1er janvier 2027');
    expect(boitesAccueil(3)[0]!.resultat).toBeUndefined();
  });

  it('chaque boîte a au moins un lien et des étiquettes', () => {
    for (const b of boitesAccueil(3)) {
      expect(b.liens.length).toBeGreaterThan(0);
      expect(b.etiquettes.length).toBeGreaterThan(0);
    }
  });
});
