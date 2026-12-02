import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { appliquerEcarts, ecartsDepuisDescriptions, validerEntrees } from './routage.mjs';

const sha = (c) => c.repeat(64);
const r = (cours, serie, nature, valide = false) => ({ cours, serie, nature, confiance: 'dossier', raison: 'r', valide });

function routageType() {
  return {
    [sha('a')]: r('x', 's1', 'fiche'),
    [sha('b')]: r('x', null, 'illustration'),
    [sha('c')]: r('y', 's2', 'fiche', true),
    [sha('d')]: r(null, null, null),
  };
}

describe('validerEntrees', () => {
  it('par cours : passe valide:true les entrées du cours et compte les changées', () => {
    const { routage, changees, refus } = validerEntrees(routageType(), { cours: 'x' });
    expect(refus).toEqual([]);
    expect(changees).toBe(2);
    expect(routage[sha('a')].valide).toBe(true);
    expect(routage[sha('b')].valide).toBe(true);
    expect(routage[sha('d')].valide).toBe(false);
  });

  it('ne compte pas une entrée déjà valide', () => {
    expect(validerEntrees(routageType(), { cours: 'y' }).changees).toBe(0);
  });

  it('par lot : refuse une entrée sans cours, une fiche sans série, une empreinte inconnue ; rien ne change', () => {
    const depart = routageType();
    depart[sha('e')] = r('x', null, 'fiche');
    const { routage, changees, refus } = validerEntrees(depart, { lot: new Set([sha('a'), sha('d'), sha('e'), sha('f')]) });
    expect(changees).toBe(0);
    expect(refus.map((x) => x.sha256)).toEqual([sha('d'), sha('e'), sha('f')]);
    expect(refus.map((x) => x.raison).join(' ; ')).toMatch(/sans cours.*sans série.*absente/);
    expect(routage[sha('a')].valide).toBe(false);
  });

  it('une fiche a-classer sans série est acceptée', () => {
    const { refus, changees } = validerEntrees({ [sha('a')]: r('a-classer', null, 'fiche') }, { cours: 'a-classer' });
    expect(refus).toEqual([]);
    expect(changees).toBe(1);
  });
});

describe('ecartsDepuisDescriptions et appliquerEcarts', () => {
  const fiche = (c, rangement, nature = 'fiche') => ({ sha256: sha(c), nature, rangement: { cours: 'x', serie: 's1', ...rangement } });
  const courte = (c, cours, nature = 'apercu') => ({ sha256: sha(c), nature, rangement: { cours } });

  it('liste les écarts de cours, série et nature ; ignore la série des formes courtes', () => {
    const ecarts = ecartsDepuisDescriptions(routageType(), [
      fiche('a', {}),
      fiche('b', { serie: null }, 'fiche'),
      fiche('c', { cours: 'z', serie: 's3' }),
      courte('d', 'hors-classement'),
    ]);
    expect(ecarts).toEqual([
      { sha256: sha('b'), champ: 'nature', routage: 'illustration', description: 'fiche' },
      { sha256: sha('c'), champ: 'cours', routage: 'y', description: 'z' },
      { sha256: sha('c'), champ: 'serie', routage: 's2', description: 's3' },
      { sha256: sha('d'), champ: 'cours', routage: null, description: 'hors-classement' },
      { sha256: sha('d'), champ: 'nature', routage: null, description: 'apercu' },
    ]);
  });

  it('signale une description sans entrée de routage', () => {
    const ecarts = ecartsDepuisDescriptions({}, [fiche('a', {})]);
    expect(ecarts).toEqual([{ sha256: sha('a'), champ: 'entrée', routage: null, description: 'absente du routage' }]);
  });

  it('applique les écarts et remet valide:false sur les entrées modifiées seulement', () => {
    const depart = routageType();
    depart[sha('a')].valide = true;
    const descriptions = [fiche('a', {}), fiche('c', { cours: 'z', serie: 's3' }), fiche('n', { cours: 'w', serie: 'q' })];
    const { routage, modifiees } = appliquerEcarts(depart, ecartsDepuisDescriptions(depart, descriptions), descriptions);
    expect(modifiees).toBe(2);
    expect(routage[sha('a')].valide).toBe(true);
    expect(routage[sha('c')]).toMatchObject({ cours: 'z', serie: 's3', nature: 'fiche', valide: false });
    expect(routage[sha('n')]).toMatchObject({ cours: 'w', serie: 'q', nature: 'fiche', valide: false });
    expect(depart[sha('c')].cours).toBe('y'); // l'objet de départ n'est pas modifié
  });
});

describe('CLI', () => {
  const script = path.resolve(import.meta.dirname, 'routage.mjs');
  let racine;
  let fichier;
  beforeEach(async () => {
    racine = await fs.mkdtemp(path.join(os.tmpdir(), 'routage-'));
    fichier = path.join(racine, 'routage.json');
    await fs.writeFile(fichier, JSON.stringify(routageType()));
  });
  afterEach(async () => {
    await fs.rm(racine, { recursive: true, force: true });
  });
  const lancer = (...args) => spawnSync(process.execPath, [script, '--routage', fichier, ...args], { encoding: 'utf8' });
  const lire = async () => JSON.parse(await fs.readFile(fichier, 'utf8'));
  const sauvegardes = async () => (await fs.readdir(racine)).filter((n) => n.endsWith('.bak.json'));

  it('--valider --cours écrit après une copie datée et affiche le nombre de changées', async () => {
    const res = lancer('--valider', '--cours', 'x');
    expect(res.status, res.stderr).toBe(0);
    expect(res.stdout).toContain('2 entrée(s)');
    expect((await lire())[sha('a')].valide).toBe(true);
    expect(await sauvegardes()).toHaveLength(1);
    expect((await fs.readdir(racine)).filter((n) => n.includes('.tmp-'))).toEqual([]);
  });

  it('--valider --lot refusé : rien n’est écrit', async () => {
    const lot = path.join(racine, 'lot.txt');
    await fs.writeFile(lot, `${sha('a')}\n${sha('d')}\n`);
    const res = lancer('--valider', '--lot', lot);
    expect(res.status).toBe(1);
    expect(res.stderr).toContain(sha('d'));
    expect((await lire())[sha('a')].valide).toBe(false);
    expect(await sauvegardes()).toEqual([]);
  });

  it('--depuis-descriptions liste sans écrire ; --confirmer écrit', async () => {
    const desc = path.join(racine, 'descriptions');
    await fs.mkdir(desc);
    await fs.writeFile(path.join(desc, `${sha('c')}.json`), JSON.stringify({ sha256: sha('c'), nature: 'fiche', rangement: { cours: 'z', serie: 's2' } }));
    await fs.writeFile(path.join(desc, 'cassé.json'), '{');
    const liste = lancer('--depuis-descriptions', desc);
    expect(liste.status, liste.stderr).toBe(0);
    expect(liste.stdout).toContain('cours');
    expect(liste.stderr).toContain('cassé.json');
    expect((await lire())[sha('c')].cours).toBe('y');
    expect(await sauvegardes()).toEqual([]);
    const ecrit = lancer('--depuis-descriptions', desc, '--confirmer');
    expect(ecrit.status, ecrit.stderr).toBe(0);
    expect((await lire())[sha('c')]).toMatchObject({ cours: 'z', valide: false });
    expect(await sauvegardes()).toHaveLength(1);
  });

  it('exige exactement une action', () => {
    expect(lancer().status).toBe(1);
    expect(lancer('--valider').status).toBe(1);
    expect(lancer('--valider', '--cours', 'x', '--lot', 'l').status).toBe(1);
  });
});
