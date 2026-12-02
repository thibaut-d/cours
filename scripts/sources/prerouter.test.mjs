import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { construireRoutage, prerouter } from './prerouter.mjs';

const versSlash = (p) => p.replaceAll('\\', '/');
const A_TRIER = versSlash(path.resolve('dep/sources/a_trier'));

function entree(chemin, surcharge = {}) {
  const nom = chemin.split('/').at(-1);
  return { sha256: 'a'.repeat(64), chemin, nom, origine: 'a_trier', doublonDe: null, ...surcharge };
}

describe('prerouter', () => {
  it('lit le cours et la nature dans le sous-dossier de a_trier', () => {
    const r = prerouter(entree(`${A_TRIER}/apercus-de-fiches/comprendre-et-agir/fiche 3.png`), { aTrier: A_TRIER });
    expect(r).toMatchObject({ cours: 'comprendre-et-agir-college-a4', nature: 'apercu', confiance: 'dossier' });
    expect(r.raison).toBeTruthy();
  });

  it('un dossier de natures mêlées donne la nature sans le cours', () => {
    const r = prerouter(entree(`${A_TRIER}/illustrations/vie-au-college-et-apprentissage/x.png`), { aTrier: A_TRIER });
    expect(r).toMatchObject({ cours: null, nature: 'illustration' });
  });

  it('reconnaît un graphique par son nom', () => {
    const r = prerouter(entree('C:/dl/chart-1(4).png', { origine: 'telechargements' }), { aTrier: A_TRIER });
    expect(r).toMatchObject({ nature: 'graphique', cours: null, confiance: 'aucune' });
  });

  it('reconnaît le cours douleur par un mot du nom', () => {
    const r = prerouter(entree('C:/dl/Le nocicepteur au repos.png', { origine: 'telechargements' }), { aTrier: A_TRIER });
    expect(r).toMatchObject({ cours: 'douleur-chronique-initiation-a5', confiance: 'nom' });
  });

  it('la glycine relève de la douleur', () => {
    const r = prerouter(entree('C:/dl/La glycine freine un neurone.png', { origine: 'telechargements' }), { aTrier: A_TRIER });
    expect(r.cours).toBe('douleur-chronique-initiation-a5');
  });

  it('plante, potager et pimentier ne désignent aucun cours', () => {
    for (const nom of ['plante.png', 'Le potager.png', 'pimentier fiche.png']) {
      const r = prerouter(entree(`C:/dl/${nom}`, { origine: 'telechargements' }), { aTrier: A_TRIER });
      expect(r).toMatchObject({ cours: null, confiance: 'aucune' });
    }
  });

  it('sans règle assez sûre, ne choisit pas', () => {
    const r = prerouter(entree('C:/dl/Comparer plusieurs solutions.png', { origine: 'telechargements' }), { aTrier: A_TRIER });
    expect(r).toMatchObject({ cours: null, confiance: 'aucune' });
  });

  it('un doublon exact n’a ni cours ni nature', () => {
    const r = prerouter(entree('C:/dl/x.png', { doublonDe: 'C:/dl/y.png' }), { aTrier: A_TRIER });
    expect(r).toMatchObject({ cours: null, nature: null, raison: 'doublon exact' });
  });

  it('ne capte pas les titres ambigus', () => {
    for (const nom of ["La douleur d'un deuil.png", "Apprendre l'espagnol en jouant.png", 'tables de multiplication.png']) {
      const r = prerouter(entree(`C:/dl/${nom}`, { origine: 'telechargements' }), { aTrier: A_TRIER });
      expect(r).toMatchObject({ cours: null, confiance: 'aucune' });
    }
  });

  it('reconnaît une multiplication chiffrée', () => {
    const r = prerouter(entree('C:/dl/Affiche pédagogique _ 6 × 8 = 48.png', { origine: 'telechargements' }), { aTrier: A_TRIER });
    expect(r).toMatchObject({ cours: 'multiplications-et-calcul', confiance: 'nom' });
  });
});

describe('construireRoutage', () => {
  const orig = entree('C:/dl/Le nocicepteur.png', { sha256: '1'.repeat(64) });
  const doublon = entree('C:/dl/copie.png', { sha256: '1'.repeat(64), doublonDe: orig.chemin });

  it('un doublon listé avant son original ne masque pas l’original', () => {
    const routage = construireRoutage({ entrees: [doublon, orig] }, { aTrier: A_TRIER });
    expect(routage['1'.repeat(64)]).toMatchObject({ cours: 'douleur-chronique-initiation-a5', valide: false, serie: null });
  });

  it('garde l’existant intact et n’ajoute que les empreintes absentes', () => {
    const existant = { ['1'.repeat(64)]: { cours: 'x', serie: null, nature: null, confiance: 'aucune', raison: 'main', valide: true } };
    const autre = entree('C:/dl/autre.png', { sha256: '2'.repeat(64) });
    const routage = construireRoutage({ entrees: [orig, autre] }, { aTrier: A_TRIER, existant });
    expect(routage['1'.repeat(64)]).toEqual(existant['1'.repeat(64)]);
    expect(Object.keys(routage)).toHaveLength(2);
  });
});

describe('correctifs de la relecture finale', () => {
  it('résout un aTrier relatif', () => {
    const relatif = 'tmp-relatif/a_trier';
    const chemin = versSlash(path.resolve(relatif, 'apercus-de-fiches/comprendre-et-agir/f.png'));
    const r = prerouter(entree(chemin), { aTrier: relatif });
    expect(r).toMatchObject({ cours: 'comprendre-et-agir-college-a4', confiance: 'dossier' });
  });

  it('exclut les références et les illisibles du routage', () => {
    const ref = entree('C:/ref/Le nocicepteur.png', { sha256: '3'.repeat(64), origine: 'reference' });
    const ill = entree('C:/dl/Le nocicepteur cassé.png', { sha256: '4'.repeat(64), lisible: false });
    const bon = entree('C:/dl/Le nocicepteur.png', { sha256: '5'.repeat(64), lisible: true });
    expect(prerouter(ref, { aTrier: A_TRIER })).toMatchObject({ cours: null, nature: null, raison: 'référence' });
    expect(prerouter(ill, { aTrier: A_TRIER })).toMatchObject({ cours: null, nature: null, raison: 'illisible' });
    const routage = construireRoutage({ entrees: [ref, ill, bon] }, { aTrier: A_TRIER });
    expect(Object.keys(routage)).toEqual(['5'.repeat(64)]);
  });
});

describe('CLI', () => {
  const script = path.resolve(import.meta.dirname, 'prerouter.mjs');
  let racine;
  beforeEach(async () => {
    racine = await fs.mkdtemp(path.join(os.tmpdir(), 'prerouter-'));
  });
  afterEach(async () => {
    await fs.rm(racine, { recursive: true, force: true });
  });

  it('accepte un --a-trier relatif ; --completer garde une copie datée et ne laisse aucun temporaire', async () => {
    const aTrier = path.join(racine, 'a_trier');
    const chemin = versSlash(path.join(aTrier, 'apercus-de-fiches', 'comprendre-et-agir', 'f.png'));
    const manifeste = path.join(racine, 'manifeste.json');
    await fs.writeFile(manifeste, JSON.stringify({ entrees: [entree(chemin, { sha256: '6'.repeat(64), lisible: true })] }));
    const lancer = (...args) => spawnSync(process.execPath, [script, '--manifeste', manifeste, '--a-trier', 'a_trier', '--sortie', 'suivi/routage.json', ...args], { cwd: racine, encoding: 'utf8' });
    const r = lancer();
    expect(r.status, r.stderr).toBe(0);
    const routage = JSON.parse(await fs.readFile(path.join(racine, 'suivi', 'routage.json'), 'utf8'));
    expect(routage['6'.repeat(64)].cours).toBe('comprendre-et-agir-college-a4');
    expect(lancer().status).toBe(1);
    const r2 = lancer('--completer');
    expect(r2.status, r2.stderr).toBe(0);
    const fichiers = (await fs.readdir(path.join(racine, 'suivi'))).sort();
    expect(fichiers).toHaveLength(2);
    expect(fichiers[0]).toMatch(/^routage\.\d{4}-\d{2}-\d{2}T\d{6}\.bak\.json$/);
    expect(fichiers[1]).toBe('routage.json');
  });
});
