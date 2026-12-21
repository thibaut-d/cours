import { expect, it } from 'vitest';
import { linkSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { classerCopie, octetsPropres } from './auditer-copies.mjs';

const propre = { integree: true, etat: [], index: ['H README.md'], liens: [] };

it('mesure les fichiers propres sans suivre une jonction ni compter les fichiers partagés', () => {
  const racine = mkdtempSync(join(tmpdir(), 'copie-'));
  try {
    const copie = join(racine, 'copie');
    const commun = join(racine, 'commun');
    mkdirSync(copie);
    mkdirSync(commun);
    writeFileSync(join(copie, 'local'), '12345');
    writeFileSync(join(commun, 'partage'), '12345678');
    writeFileSync(join(commun, 'autre'), '123');
    linkSync(join(commun, 'partage'), join(copie, 'lien'));
    symlinkSync(commun, join(copie, 'jonction'), 'junction');
    expect(octetsPropres(copie)).toBe(5);
  } finally {
    rmSync(racine, { recursive: true, force: true });
  }
});

it('une révision intégrée et propre exige encore un contrôle de session', () => {
  expect(classerCopie(propre)).toBe('session à vérifier');
});

it('signale les fichiers ignorés sans en divulguer les noms', () => {
  const avis = classerCopie({ ...propre, etat: ['!! local/', '!! .env'], liens: ['node_modules'] });
  expect(avis).toContain('2 entrées ignorées');
  expect(avis).toContain('liens');
  expect(avis).not.toContain('.env');
});

it('distingue les modifications, les fichiers non suivis, les révisions et les index incomplets', () => {
  expect(classerCopie({ ...propre, etat: [' M fichier'] })).toContain('travail local');
  expect(classerCopie({ ...propre, etat: ['?? fichier'] })).toContain('travail local');
  expect(classerCopie({ ...propre, integree: false })).toContain('non intégrée');
  expect(classerCopie({ ...propre, index: ['S fichier'] })).toContain('index partiel');
});
