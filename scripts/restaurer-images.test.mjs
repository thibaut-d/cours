import { afterEach, beforeEach, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { estVariante, restaurerImages } from './restaurer-images.mjs';

let dossier;
beforeEach(() => { dossier = mkdtempSync(join(tmpdir(), 'variantes-')); });
afterEach(() => rmSync(dossier, { recursive: true, force: true }));

it('reconnaît les deux empreintes et exclut les chemins', () => {
  expect(estVariante('une.carte.ab_cd-12_Z1a2.webp')).toBe(true);
  expect(estVariante('../une.carte.ab_cd-12_Z1a2.webp')).toBe(false);
  expect(estVariante('carte.ab_cd-12.webp')).toBe(false);
});

it('ne reprend ni page, ni script, ni original, ni fichier vide et préserve le cache courant', () => {
  const source = join(dossier, 'source');
  const cache = join(dossier, 'cache');
  expect(restaurerImages(source, cache)).toBe(0);
  mkdirSync(source);
  const image = 'carte.Ab12Cd34_ab23.jpg';
  for (const nom of [image, 'index.html', 'carte.Ab12Cd34_ab23.js', 'carte.Ab12Cd34.jpg', image + '.json']) {
    writeFileSync(join(source, nom), 'ancien');
  }
  writeFileSync(join(source, 'vide.Ab12Cd34_ab23.jpg'), '');
  mkdirSync(join(source, 'dossier.Ab12Cd34_ab23.jpg'));
  expect(restaurerImages(source, cache)).toBe(1);
  expect(readdirSync(cache)).toEqual([image]);
  expect(readFileSync(join(cache, image), 'utf8')).toBe('ancien');
  const autre = 'fiche.Ab12Cd34_bc34.webp';
  writeFileSync(join(cache, autre), 'en place');
  writeFileSync(join(source, autre), 'autre');
  expect(restaurerImages(source, cache)).toBe(0);
  expect(readFileSync(join(cache, autre), 'utf8')).toBe('en place');
});
