import { expect, it } from 'vitest';
import { classerCopie } from './auditer-copies.mjs';

const propre = { integree: true, etat: [], index: ['H README.md'], liens: [] };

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
