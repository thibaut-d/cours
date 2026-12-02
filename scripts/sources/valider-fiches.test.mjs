import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { validerDossier, lireLot } from './valider-fiches.mjs';

const sha = (c) => c.repeat(64);

function entree(c, extra = {}) {
  return { sha256: sha(c), chemin: `x/${c}.png`, nom: `${c}.png`, origine: 'a_trier', octets: 1, largeur: 10, hauteur: 10,
    format: 'carré', dateGeneration: null, sourceDate: 'aucune', lisible: true, doublonDe: null, ...extra };
}

function courte(c, extra = {}) {
  return { fichier_origine: `${c}.png`, sha256: sha(c), format: 'carré', date_generation: null, nature: 'apercu',
    visual_reviewed: true, rangement: { cours: 'x' }, description: 'Un aperçu.', ...extra };
}

let dossier;
beforeEach(async () => {
  dossier = await fs.mkdtemp(path.join(os.tmpdir(), 'valider-'));
});
afterEach(async () => {
  await fs.rm(dossier, { recursive: true, force: true });
});

const ecrire = (nom, contenu) => fs.writeFile(path.join(dossier, nom), typeof contenu === 'string' ? contenu : JSON.stringify(contenu));

describe('validerDossier', () => {
  it('compte les descriptions valides', async () => {
    await ecrire(`${sha('a')}.json`, courte('a'));
    const manifeste = { date: 'd', entrees: [entree('a')] };
    expect(await validerDossier({ dossier, manifeste })).toEqual({ valides: 1, erreurs: [], manquantes: [] });
  });

  it('signale un sha256 différent du nom de fichier', async () => {
    await ecrire(`${sha('a')}.json`, courte('b'));
    const manifeste = { date: 'd', entrees: [entree('a'), entree('b')] };
    const r = await validerDossier({ dossier, manifeste });
    expect(r.valides).toBe(0);
    expect(r.erreurs).toHaveLength(1);
    expect(r.erreurs[0].fichier).toBe(`${sha('a')}.json`);
    expect(r.erreurs[0].erreurs.join('\n')).toContain('nom du fichier');
  });

  it('liste en manquantes les entrées sans JSON, sauf doublons, illisibles et références', async () => {
    const manifeste = {
      date: 'd',
      entrees: [entree('a'), entree('b', { doublonDe: sha('a') }), entree('c', { lisible: false }), entree('d', { origine: 'reference' })],
    };
    const r = await validerDossier({ dossier, manifeste });
    expect(r.manquantes).toEqual([sha('a')]);
  });

  it('signale visual_reviewed faux', async () => {
    await ecrire(`${sha('a')}.json`, courte('a', { visual_reviewed: false }));
    const r = await validerDossier({ dossier, manifeste: { date: 'd', entrees: [entree('a')] } });
    expect(r.valides).toBe(0);
    expect(r.erreurs[0].erreurs.join('\n')).toContain('visual_reviewed');
  });

  it('signale une empreinte absente du manifeste', async () => {
    await ecrire(`${sha('z')}.json`, courte('z'));
    const r = await validerDossier({ dossier, manifeste: { date: 'd', entrees: [entree('a')] } });
    expect(r.erreurs[0].erreurs.join('\n')).toContain('manifeste');
  });

  it('signale un fichier non JSON ou illisible sans planter', async () => {
    await ecrire(`${sha('a')}.json`, '{ pas du json');
    await ecrire('notes.txt', 'bonjour');
    const r = await validerDossier({ dossier, manifeste: { date: 'd', entrees: [entree('a')] } });
    expect(r.valides).toBe(0);
    expect(r.erreurs.map((e) => e.fichier).sort()).toEqual([`${sha('a')}.json`, 'notes.txt'].sort());
  });

  it('limite le contrôle à un lot', async () => {
    await ecrire(`${sha('a')}.json`, courte('a'));
    await ecrire(`${sha('b')}.json`, '{ cassé');
    const manifeste = { date: 'd', entrees: [entree('a'), entree('b'), entree('c')] };
    const r = await validerDossier({ dossier, manifeste, lot: new Set([sha('a'), sha('c')]) });
    expect(r).toEqual({ valides: 1, erreurs: [], manquantes: [sha('c')] });
  });
});

describe('lireLot', () => {
  it('ignore lignes vides et commentaires', async () => {
    const f = path.join(dossier, 'lot.txt');
    await fs.writeFile(f, `# lot 1\n${sha('a')}\n\n  ${sha('b')}  \r\n`);
    expect([...(await lireLot(f))]).toEqual([sha('a'), sha('b')]);
  });
});
