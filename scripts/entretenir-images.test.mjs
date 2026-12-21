import { afterEach, beforeEach, expect, it } from 'vitest';
import {
  linkSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, symlinkSync, utimesSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { comparer, inventorier } from './entretenir-images.mjs';

let racine, cache, site, local;
const image = nom => nom + '.Ab12cd34_abCD.webp';

function ajouter(dossier, nom) {
  const fichier = join(dossier, nom);
  writeFileSync(fichier, 'image');
  utimesSync(fichier, 1, 1);
  return fichier;
}

beforeEach(() => {
  racine = mkdtempSync(join(realpathSync.native(tmpdir()), 'cache-'));
  cache = join(racine, 'cache');
  site = join(racine, 'site');
  local = join(racine, 'dist');
  mkdirSync(cache);
  mkdirSync(join(site, 'cours'), { recursive: true });
  mkdirSync(join(site, '_astro'));
  mkdirSync(join(local, '_astro'), { recursive: true });
  ajouter(site, 'cours/index.html');
});
afterEach(() => rmSync(racine, { recursive: true, force: true }));

it('simule puis retire uniquement les anciennes variantes absentes des deux sorties', () => {
  for (const nom of ['brouillon', 'locale', 'ancienne', 'modifiee', 'distante', 'liee']) ajouter(cache, image(nom));
  ajouter(site, '_astro/' + image('brouillon'));
  ajouter(local, '_astro/' + image('locale'));
  ajouter(cache, image('distante') + '.json');
  linkSync(join(cache, image('liee')), join(racine, 'partage'));
  ajouter(cache, 'original.webp');
  writeFileSync(join(cache, image('recente')), 'nouvelle');
  const avant = inventorier(cache);
  ajouter(cache, image('ajoutee'));
  writeFileSync(join(cache, image('modifiee')), 'autre version');
  const noms = readdirSync(cache);
  const retrait = { nombre: 1, octets: 5 };
  expect(comparer(cache, avant, site, local, false)).toEqual(retrait);
  expect(readdirSync(cache)).toEqual(noms);
  expect(comparer(cache, avant, site, local, true)).toEqual(retrait);
  expect(readdirSync(cache)).toEqual(noms.filter(nom => nom !== image('ancienne')));
});

it('refuse une sortie incomplète et un cache partagé par jonction', () => {
  ajouter(cache, image('ancienne'));
  const avant = inventorier(cache);
  expect(() => comparer(cache, avant, site, local, true)).toThrow('Aucune variante');
  ajouter(site, '_astro/' + image('brouillon'));
  writeFileSync(join(site, 'cours/index.html'), '');
  expect(() => comparer(cache, avant, site, local, true)).toThrow('incomplète');
  const autre = join(racine, 'partage');
  symlinkSync(cache, autre, 'junction');
  expect(() => inventorier(autre)).toThrow('partagé');
  expect(readdirSync(cache)).toEqual([image('ancienne')]);
});
