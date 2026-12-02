import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { segmentSur } from './segments.mjs';
import { ecrireJsonSauvegarde, horodatage } from './suivi.mjs';

let dossier;
beforeEach(async () => {
  dossier = await fs.mkdtemp(path.join(os.tmpdir(), 'suivi-'));
});
afterEach(async () => {
  await fs.rm(dossier, { recursive: true, force: true });
});

describe('segmentSur', () => {
  it('accepte un slug ordinaire, refuse les noms dangereux ou interdits sous Windows', () => {
    for (const s of ['comprendre-et-agir', 'serie-1', 'série_2.b']) expect(segmentSur(s), s).toBe(true);
    for (const s of ['', '..', '../x', 'a/b', 'a\\b', 'x.', 'x ', 'CON', 'nul.txt', 'com1', 'LPT9', '-x', null, 3]) {
      expect(segmentSur(s), String(s)).toBe(false);
    }
  });
});

describe('ecrireJsonSauvegarde', () => {
  const date = new Date(Date.UTC(2026, 11, 2, 9, 5, 7));

  it('horodatage AAAA-MM-JJTHHMMSS', () => {
    expect(horodatage(date)).toBe('2026-12-02T090507');
  });

  it('crée le fichier sans copie quand il n’existe pas', async () => {
    const f = path.join(dossier, 'routage.json');
    expect(await ecrireJsonSauvegarde(f, { a: 1 }, { maintenant: date })).toBeNull();
    expect(JSON.parse(await fs.readFile(f, 'utf8'))).toEqual({ a: 1 });
    expect(await fs.readdir(dossier)).toEqual(['routage.json']);
  });

  it('copie datée de l’ancien contenu puis remplacement, sans temporaire restant', async () => {
    const f = path.join(dossier, 'routage.json');
    await fs.writeFile(f, '{"ancien":true}\n');
    const copie = await ecrireJsonSauvegarde(f, { nouveau: true }, { maintenant: date });
    expect(path.basename(copie)).toBe('routage.2026-12-02T090507.bak.json');
    expect(await fs.readFile(copie, 'utf8')).toBe('{"ancien":true}\n');
    expect(JSON.parse(await fs.readFile(f, 'utf8'))).toEqual({ nouveau: true });
    expect((await fs.readdir(dossier)).sort()).toEqual(['routage.2026-12-02T090507.bak.json', 'routage.json']);
  });

  it('n’écrase jamais une copie de la même seconde', async () => {
    const f = path.join(dossier, 'routage.json');
    await fs.writeFile(f, '1');
    await ecrireJsonSauvegarde(f, 2, { maintenant: date });
    const copie2 = await ecrireJsonSauvegarde(f, 3, { maintenant: date });
    expect(path.basename(copie2)).toBe('routage.2026-12-02T090507-2.bak.json');
    expect(await fs.readFile(path.join(dossier, 'routage.2026-12-02T090507.bak.json'), 'utf8')).toBe('1');
  });
});
