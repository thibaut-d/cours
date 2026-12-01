import { describe, expect, it } from 'vitest';
import { classerFormat } from './format.mjs';

describe('classerFormat', () => {
  it.each([
    [1055, 1491, 'x.png', 'A4-portrait'],
    [1748, 2480, 'x.png', 'A5-portrait'],
    [1055, 1491, 'fiche_A5_1.png', 'A5-portrait'],
    [1672, 941, 'x.png', '16:9'],
    [1280, 720, 'x.png', '16:9'],
    [1024, 1024, 'x.png', 'carré'],
    [941, 2000, 'x.png', 'mobile'],
    [1536, 1024, 'x.png', 'autre'],
    [null, null, 'x.png', 'autre'],
  ])('%s×%s %s -> %s', (largeur, hauteur, nom, attendu) => {
    expect(classerFormat({ largeur, hauteur, nom })).toBe(attendu);
  });
});
