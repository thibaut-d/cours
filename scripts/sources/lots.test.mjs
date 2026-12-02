import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { choisirEmpreintes, ecrireLots } from './lots.mjs';

const sha = (n) => n.toString(16).padStart(64, '0');
const entree = (n, extra = {}) => ({ sha256: sha(n), chemin: `/x/${n}.png`, nom: `${n}.png`, origine: 'a_trier', lisible: true, doublonDe: null, ...extra });

let racine;
beforeEach(async () => {
  racine = await fs.mkdtemp(path.join(os.tmpdir(), 'lots-'));
});
afterEach(async () => {
  await fs.rm(racine, { recursive: true, force: true });
});

describe('choisirEmpreintes', () => {
  it('garde le cours visé ; exclut référence, illisible, doublon, déjà décrite, déjà en lot', () => {
    const manifeste = {
      entrees: [
        entree(1), entree(2, { origine: 'reference' }), entree(3, { lisible: false }), entree(4, { doublonDe: '/x/1.png' }),
        entree(5), entree(6), entree(7), entree(8),
      ],
    };
    const routage = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [sha(n), { cours: 'x' }]));
    routage[sha(8)] = { cours: 'y' };
    const r = choisirEmpreintes({ manifeste, routage, cours: 'x', decrites: new Set([sha(5)]), dejaEnLot: new Set([sha(6)]) });
    expect(r).toEqual([sha(1), sha(7)]);
  });
});

describe('ecrireLots', () => {
  it('découpe par taille, numérote à la suite des lots existants, n’en réécrit aucun', async () => {
    const dossier = path.join(racine, 'lots');
    await fs.mkdir(dossier);
    await fs.writeFile(path.join(dossier, 'lot-002.txt'), 'ancien\n');
    const ecrits = await ecrireLots({ empreintes: [sha(1), sha(2), sha(3)], taille: 2, dossier });
    expect(ecrits.map((f) => path.basename(f))).toEqual(['lot-003.txt', 'lot-004.txt']);
    expect(await fs.readFile(path.join(dossier, 'lot-003.txt'), 'utf8')).toBe(`${sha(1)}\n${sha(2)}\n`);
    expect(await fs.readFile(path.join(dossier, 'lot-004.txt'), 'utf8')).toBe(`${sha(3)}\n`);
    expect(await fs.readFile(path.join(dossier, 'lot-002.txt'), 'utf8')).toBe('ancien\n');
  });
});

describe('CLI', () => {
  const script = path.resolve(import.meta.dirname, 'lots.mjs');

  it('écrit les lots du cours, exclut les décrites et les empreintes déjà en lot à la relance', async () => {
    const manifeste = path.join(racine, 'manifeste.json');
    const routage = path.join(racine, 'routage.json');
    const descriptions = path.join(racine, 'descriptions');
    const dossier = path.join(racine, 'lots');
    await fs.mkdir(descriptions);
    await fs.writeFile(manifeste, JSON.stringify({ entrees: [1, 2, 3, 4, 5].map((n) => entree(n)) }));
    await fs.writeFile(routage, JSON.stringify(Object.fromEntries([1, 2, 3, 4, 5].map((n) => [sha(n), { cours: 'x' }]))));
    await fs.writeFile(path.join(descriptions, `${sha(2)}.json`), '{}');
    const args = ['--manifeste', manifeste, '--routage', routage, '--cours', 'x', '--taille', '3', '--dossier', dossier, '--descriptions', descriptions];
    const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
    expect(r.status, r.stderr).toBe(0);
    expect((await fs.readdir(dossier)).sort()).toEqual(['lot-001.txt', 'lot-002.txt']);
    expect((await fs.readFile(path.join(dossier, 'lot-001.txt'), 'utf8')).trim().split('\n')).toEqual([sha(1), sha(3), sha(4)]);
    const r2 = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
    expect(r2.status, r2.stderr).toBe(0);
    expect(r2.stdout).toContain('0 lot');
    expect((await fs.readdir(dossier)).sort()).toEqual(['lot-001.txt', 'lot-002.txt']);
  });

  it('exige les options', () => {
    const r = spawnSync(process.execPath, [script, '--cours', 'x'], { encoding: 'utf8' });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Option manquante');
  });
});
