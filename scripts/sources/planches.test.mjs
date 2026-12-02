import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { fabriquerPng } from './outils-test.mjs';
import { choisirEntrees, fabriquerPlanches } from './planches.mjs';

describe('choisirEntrees', () => {
  const e = (c, extra = {}) => ({ sha256: c.repeat(64), chemin: `/x/${c}.png`, nom: `${c}.png`, origine: 'a_trier', lisible: true, doublonDe: null, ...extra });
  const manifeste = {
    entrees: [e('a'), e('b'), e('c', { origine: 'reference' }), e('d', { lisible: false }), e('f', { doublonDe: '/x/a.png' }), e('1')],
  };
  const routage = { ['a'.repeat(64)]: { cours: 'x' }, ['c'.repeat(64)]: { cours: 'x' }, ['d'.repeat(64)]: { cours: 'x' }, ['1'.repeat(64)]: { cours: 'y' } };

  it('exclut références, illisibles et doublons ; filtre par cours ou sans cours', () => {
    expect(choisirEntrees(manifeste, routage, { cours: 'x' }).map((x) => x.nom)).toEqual(['a.png']);
    expect(choisirEntrees(manifeste, routage, { sansCours: true }).map((x) => x.nom)).toEqual(['b.png']);
  });
});

let racine;
const entrees = [];

beforeAll(async () => {
  racine = await fs.mkdtemp(path.join(os.tmpdir(), 'planches-'));
  for (let i = 0; i < 23; i++) {
    const chemin = path.join(racine, `image-${i}.png`).replaceAll('\\', '/');
    await fs.writeFile(chemin, fabriquerPng({ largeur: 40, hauteur: 56, couleur: [i * 10, 100, 200 - i * 5] }));
    entrees.push({ sha256: i.toString(16).padStart(64, '0'), chemin, nom: `image-${i}.png` });
  }
  // une image illisible : doit rester visible comme case vide
  const casse = path.join(racine, 'casse.png').replaceAll('\\', '/');
  await fs.writeFile(casse, '');
  entrees.push({ sha256: 'f'.repeat(64), chemin: casse, nom: 'casse.png' });
}, 30000);

afterAll(() => fs.rm(racine, { recursive: true, force: true }));

describe('fabriquerPlanches', () => {
  it('découpe en planches de 20 cases numérotées, sans rien perdre', async () => {
    const dossier = path.join(racine, 'sortie');
    const planches = await fabriquerPlanches({ entrees, parPlanche: 20, dossier, prefixe: 'essai' });
    expect(planches).toHaveLength(2);
    expect(planches[0].cases.map((c) => c.numero)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(planches[1].cases.map((c) => c.numero)).toEqual([1, 2, 3, 4]);
    const vus = planches.flatMap((p) => p.cases.map((c) => c.sha256));
    expect(new Set(vus).size).toBe(entrees.length);
    expect(vus).toHaveLength(entrees.length);
    for (const p of planches) {
      expect((await fs.stat(p.fichier)).size).toBeGreaterThan(1000);
      const json = JSON.parse(await fs.readFile(p.fichier.replace(/\.png$/, '.json'), 'utf8'));
      expect(json.cases).toEqual(p.cases);
    }
    expect(path.basename(planches[0].fichier)).toBe('essai-001.png');
    expect(path.basename(planches[1].fichier)).toBe('essai-002.png');
  }, 60000);
});
