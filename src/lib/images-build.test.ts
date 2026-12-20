import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { imagesPubliees } from '../../scripts/images-cours';

describe('images du build sans brouillons', () => {
  let racine: string;
  let contenu: string;

  beforeEach(() => {
    racine = mkdtempSync(join(tmpdir(), 'cours-images-'));
    contenu = join(racine, 'fiches');
    mkdirSync(contenu);
  });
  afterEach(() => rmSync(racine, { recursive: true, force: true }));

  function ecrire(nom: string, statut: string, fichier: string) {
    const chemin = join(contenu, 'histoire', nom);
    mkdirSync(dirname(chemin), { recursive: true });
    writeFileSync(chemin, JSON.stringify({
      statut, illustration: { fichier }, chapitres: [{ cartes: [{ image: { fichier: './carte.webp' } }] }],
    }));
  }

  it('suit la version principale et déduplique les cartes des traductions', () => {
    ecrire('un/lecon.yaml', 'publie', '../commun.jpg');
    ecrire('un/lecon.en.yaml', 'publie', 'anglais.png');
    ecrire('deux/lecon.yaml', 'brouillon', 'cache.webp');
    ecrire('deux/lecon.en.yaml', 'publie', 'cache-en.webp');
    writeFileSync(join(contenu, 'histoire/un/inutilise.webp'), '');
    expect(imagesPubliees(racine, contenu)).toEqual([
      '/fiches/histoire/commun.jpg', '/fiches/histoire/un/anglais.png', '/fiches/histoire/un/carte.webp',
    ]);
  });

  it('tolère une collection sans images publiées', () => {
    ecrire('un/lecon.yaml', 'brouillon', 'cache.webp');
    expect(imagesPubliees(racine, contenu)).toEqual([]);
  });

  it.each(['../../../hors.png', 'carte.webp?raw', 'carte.ts'])('refuse une référence invalide %s', fichier => {
    ecrire('un/lecon.yaml', 'publie', fichier);
    expect(() => imagesPubliees(racine, contenu)).toThrow(/Image invalide/);
  });
});
