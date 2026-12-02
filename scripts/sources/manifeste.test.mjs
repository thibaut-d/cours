import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { construireManifeste } from './manifeste.mjs';
import { fabriquerPng } from './outils-test.mjs';

let racine;
let aTrier;
let reference;
let telechargements;

const normaliser = (p) => p.replaceAll('\\', '/');
const ecrire = async (dossier, nom, contenu) => {
  const chemin = path.join(dossier, nom);
  await fs.mkdir(path.dirname(chemin), { recursive: true });
  await fs.writeFile(chemin, contenu);
  return normaliser(chemin);
};
const parNom = (manifeste, nom) => manifeste.entrees.find((e) => e.nom === nom);

beforeEach(async () => {
  racine = await fs.mkdtemp(path.join(os.tmpdir(), 'manifeste-'));
  aTrier = path.join(racine, 'a_trier');
  reference = path.join(racine, 'reference');
  telechargements = path.join(racine, 'telechargements');
  await fs.mkdir(aTrier);
  await fs.mkdir(reference);
  await fs.mkdir(telechargements);
});

afterEach(async () => {
  await fs.rm(racine, { recursive: true, force: true });
});

describe('construireManifeste', () => {
  it('parcourt récursivement et ne garde que les images', async () => {
    const png = fabriquerPng({ largeur: 1055, hauteur: 1491 });
    await ecrire(aTrier, 'a.png', png);
    await ecrire(aTrier, 'sous/dossier/b.PNG', png.subarray(0, png.length));
    await ecrire(aTrier, 'c.jpg', 'jpeg');
    await ecrire(aTrier, 'd.jpeg', 'jpeg');
    await ecrire(aTrier, 'e.svg', '<svg/>');
    await ecrire(aTrier, 'f.png.crdownload', png);
    await ecrire(aTrier, 'notes.json', '{}');
    await ecrire(aTrier, 'texte.txt', 'x');
    const m = await construireManifeste({ aTrier, reference, candidats: [] });
    expect(m.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(m.entrees.map((e) => e.nom).sort()).toEqual(
      ['a.png', 'b.PNG', 'c.jpg', 'd.jpeg', 'e.svg', 'f.png.crdownload'].sort(),
    );
    const a = parNom(m, 'a.png');
    expect(a.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(a.chemin).toBe(normaliser(path.join(aTrier, 'a.png')));
    expect(a).toMatchObject({
      origine: 'a_trier',
      octets: png.length,
      largeur: 1055,
      hauteur: 1491,
      format: 'A4-portrait',
      lisible: true,
      sourceDate: 'aucune',
      dateGeneration: null,
    });
  });

  it('marque le doublon exact de aTrier avec le chemin du premier', async () => {
    const png = fabriquerPng({ largeur: 100, hauteur: 100 });
    const premier = await ecrire(aTrier, 'a.png', png);
    await ecrire(aTrier, 'b.png', png);
    const m = await construireManifeste({ aTrier, reference, candidats: [] });
    expect(parNom(m, 'a.png').doublonDe).toBeNull();
    expect(parNom(m, 'b.png').doublonDe).toBe(premier);
  });

  it('renvoie vers reference quand une image de aTrier y est déjà', async () => {
    const png = fabriquerPng({ largeur: 100, hauteur: 100 });
    const dansRef = await ecrire(reference, 'zzz.png', png);
    await ecrire(aTrier, 'a.png', png);
    const m = await construireManifeste({ aTrier, reference, candidats: [] });
    expect(parNom(m, 'zzz.png')).toMatchObject({ origine: 'reference', doublonDe: null });
    expect(parNom(m, 'a.png').doublonDe).toBe(dansRef);
  });

  it('ordonne reference, a_trier, telechargements pour les doublons', async () => {
    const png = fabriquerPng({ largeur: 100, hauteur: 100 });
    const candidat = await ecrire(telechargements, 'a.png', png);
    const dansATrier = await ecrire(aTrier, 'z.png', png);
    const m = await construireManifeste({ aTrier, reference, candidats: [candidat] });
    expect(m.entrees.map((e) => e.origine)).toEqual(['a_trier', 'telechargements']);
    expect(parNom(m, 'a.png').doublonDe).toBe(dansATrier);
    expect(parNom(m, 'z.png').doublonDe).toBeNull();
  });

  it('lit un .png.crdownload complet comme un PNG, un tronqué comme illisible', async () => {
    await ecrire(aTrier, 'ok.png.crdownload', fabriquerPng({ largeur: 1672, hauteur: 941 }));
    await ecrire(aTrier, 'coupe.png.crdownload', fabriquerPng({ largeur: 1672, hauteur: 941, tronque: true }));
    const m = await construireManifeste({ aTrier, reference, candidats: [] });
    expect(parNom(m, 'ok.png.crdownload')).toMatchObject({ lisible: true, largeur: 1672, format: '16:9' });
    expect(parNom(m, 'coupe.png.crdownload')).toMatchObject({ lisible: false, largeur: null });
  });

  it('garde un fichier vide, illisible', async () => {
    await ecrire(aTrier, 'vide.png', '');
    await ecrire(aTrier, 'vide.jpg', '');
    const m = await construireManifeste({ aTrier, reference, candidats: [] });
    expect(parNom(m, 'vide.png')).toMatchObject({ lisible: false, octets: 0, motifIllisible: 'vide' });
    expect(parNom(m, 'vide.jpg')).toMatchObject({ lisible: false, octets: 0, motifIllisible: 'vide' });
  });

  it('note le motif d’illisibilité (signature, tronque) et null pour une image lisible', async () => {
    await ecrire(aTrier, 'faux.png', 'pas un png');
    await ecrire(aTrier, 'coupe.png', fabriquerPng({ largeur: 10, hauteur: 10, tronque: true }));
    await ecrire(aTrier, 'bon.png', fabriquerPng({ largeur: 10, hauteur: 10 }));
    await ecrire(aTrier, 'p.jpg', 'contenu jpeg');
    const m = await construireManifeste({ aTrier, reference, candidats: [] });
    expect(parNom(m, 'faux.png')).toMatchObject({ lisible: false, motifIllisible: 'signature' });
    expect(parNom(m, 'coupe.png')).toMatchObject({ lisible: false, motifIllisible: 'tronque' });
    expect(parNom(m, 'bon.png')).toMatchObject({ lisible: true, motifIllisible: null });
    expect(parNom(m, 'p.jpg')).toMatchObject({ lisible: true, motifIllisible: null });
  });

  it('traite JPEG et SVG comme lisibles sans dimensions', async () => {
    await ecrire(aTrier, 'p.jpg', 'contenu jpeg');
    await ecrire(aTrier, 'q.svg', '<svg/>');
    const m = await construireManifeste({ aTrier, reference, candidats: [] });
    for (const nom of ['p.jpg', 'q.svg']) {
      expect(parNom(m, nom)).toMatchObject({
        lisible: true,
        largeur: null,
        hauteur: null,
        format: 'autre',
        dateGeneration: null,
        sourceDate: 'aucune',
      });
    }
  });

  it('inclut les candidats avec l’origine telechargements', async () => {
    const candidat = await ecrire(telechargements, 'dl.png', fabriquerPng({ largeur: 1024, hauteur: 1024 }));
    const m = await construireManifeste({ aTrier, reference, candidats: [candidat] });
    expect(m.entrees).toHaveLength(1);
    expect(m.entrees[0]).toMatchObject({ origine: 'telechargements', chemin: candidat, format: 'carré' });
  });
});

describe('CLI', () => {
  const script = path.resolve(import.meta.dirname, 'manifeste.mjs');
  const lancer = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });

  it('écrit le manifeste, ignore commentaires et lignes vides, refuse d’écraser', async () => {
    const candidat = await ecrire(telechargements, 'dl.png', fabriquerPng({ largeur: 1024, hauteur: 1024 }));
    await ecrire(aTrier, 'a.png', fabriquerPng({ largeur: 1055, hauteur: 1491 }));
    const liste = await ecrire(racine, 'candidats.txt', `# commentaire\n\n${candidat}\n`);
    const sortie = path.join(racine, 'suivi', 'manifeste.json');
    const args = ['--a-trier', aTrier, '--reference', reference, '--candidats', liste, '--sortie', sortie];
    const r = lancer(...args);
    expect(r.status).toBe(0);
    const ecrit = JSON.parse(await fs.readFile(sortie, 'utf8'));
    expect(ecrit.entrees).toHaveLength(2);
    const avant = await fs.readFile(sortie, 'utf8');
    const r2 = lancer(...args);
    expect(r2.status).toBe(1);
    expect(await fs.readFile(sortie, 'utf8')).toBe(avant);
  });

  it('échoue en listant les candidats introuvables, sans rien écrire', async () => {
    const liste = await ecrire(racine, 'candidats.txt', `${normaliser(path.join(racine, 'absent.png'))}\n`);
    const sortie = path.join(racine, 'manifeste.json');
    const r = lancer('--a-trier', aTrier, '--reference', reference, '--candidats', liste, '--sortie', sortie);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('absent.png');
    await expect(fs.access(sortie)).rejects.toThrow();
  });
});
