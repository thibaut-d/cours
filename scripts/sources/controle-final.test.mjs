import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { controler } from './controle-final.mjs';

let racine;
let cible;
beforeEach(async () => {
  racine = await fs.mkdtemp(path.join(os.tmpdir(), 'controle-'));
  cible = path.join(racine, 'sources');
  await fs.mkdir(path.join(cible, 'a_trier'), { recursive: true });
});
afterEach(async () => {
  await fs.rm(racine, { recursive: true, force: true });
});

const sha = (c) => createHash('sha256').update(c).digest('hex');

async function poser(sous, contenu) {
  const complet = path.join(cible, sous);
  await fs.mkdir(path.dirname(complet), { recursive: true });
  await fs.writeFile(complet, contenu);
}

function description(contenuImage, nom) {
  return {
    fichier_origine: nom,
    chemin_origine: `/x/${nom}`,
    sha256: sha(contenuImage),
    dimensions: [10, 10],
    format: 'carré',
    date_generation: null,
    source_date: 'aucune',
    nature: 'fiche',
    visual_reviewed: true,
    rangement: { cours: 'c', serie: 's', groupe_versions: 'g', rang_version: 1, retenue: false, raison: '', remarque_rangement: '' },
    contenu: { langue: 'fr', titre: 't', sous_titre: '', sections: [], images: [], messages_cles: [], idees: [] },
    qualite: { mots_estimes: 0, lisibilite: 'directe', texte_faux: [], doutes_factuels: [], exemple: 'sans objet', manques: [], graphisme: '' },
  };
}

const entree = (contenu, nom, extra = {}) => ({ sha256: sha(contenu), chemin: `/x/${nom}`, nom, origine: 'a_trier', lisible: true, doublonDe: null, ...extra });

async function arborescencePropre() {
  await poser('cours/c/s/sans-date_a.png', 'image-a');
  await poser('cours/c/s/sans-date_a.json', JSON.stringify(description('image-a', 'a.png')));
  await poser('_hors-cours/h.png', 'image-h');
  await poser('_hors-cours/h.json', JSON.stringify({ ...description('image-h', 'h.png'), nature: 'hors-cours', description: 'x', rangement: { cours: 'c', remarque_rangement: '' }, contenu: undefined, qualite: undefined, chemin_origine: undefined, dimensions: undefined, source_date: undefined }));
  await poser('_doublons-exacts/a-bis.png', 'image-a');
  await poser('_a-classer/i.png', 'image-i');
  await poser('chatgpt-6e/ref.png', 'image-ref');
  return {
    date: '2026-12-02',
    entrees: [
      entree('image-a', 'a.png'),
      entree('image-a', 'a-bis.png', { doublonDe: '/x/a.png' }),
      entree('image-h', 'h.png'),
      entree('image-i', 'i.png', { lisible: false }),
      entree('image-ref', 'ref.png', { origine: 'reference' }),
    ],
  };
}

describe('controler', () => {
  it('accepte une arborescence propre et donne les totaux', async () => {
    const manifeste = await arborescencePropre();
    const r = await controler({ manifeste, cible });
    expect(r.ecarts).toEqual([]);
    expect(r.ok).toBe(true);
    expect(r.totaux).toEqual({ entree: 4, ranges: 2, aClasser: 1, horsCours: 1, doublons: 1 });
  });

  it('signale une empreinte présente deux fois sous cours/', async () => {
    const manifeste = await arborescencePropre();
    await poser('cours/c/s/sans-date_copie.png', 'image-a');
    await poser('cours/c/s/sans-date_copie.json', JSON.stringify(description('image-a', 'a.png')));
    const r = await controler({ manifeste, cible });
    expect(r.ok).toBe(false);
    expect(r.ecarts.join('\n')).toContain(sha('image-a'));
  });

  it('signale une image restée dans a_trier et une empreinte absente', async () => {
    const manifeste = await arborescencePropre();
    await poser('a_trier/reste.png', 'autre');
    await fs.rm(path.join(cible, 'cours/c/s/sans-date_a.png'));
    const r = await controler({ manifeste, cible });
    expect(r.ok).toBe(false);
    const texte = r.ecarts.join('\n');
    expect(texte).toContain('a_trier');
    expect(texte).toContain('reste.png');
  });

  it('signale une image sans JSON voisin valide et un fichier temporaire', async () => {
    const manifeste = await arborescencePropre();
    await fs.rm(path.join(cible, 'cours/c/s/sans-date_a.json'));
    await poser('cours/c/s/.x.png.tmp-abcdef12', 'x');
    const r = await controler({ manifeste, cible });
    const texte = r.ecarts.join('\n');
    expect(texte).toContain('sans-date_a.png');
    expect(texte).toContain('tmp-abcdef12');
  });

  it('signale un JSON dont l’empreinte ne correspond pas à l’image', async () => {
    const manifeste = await arborescencePropre();
    await poser('cours/c/s/sans-date_a.json', JSON.stringify(description('autre-contenu', 'a.png')));
    const r = await controler({ manifeste, cible });
    expect(r.ok).toBe(false);
    expect(r.ecarts.join('\n')).toContain('sans-date_a.json');
  });

  it('signale une empreinte absente quand sa seule copie a disparu', async () => {
    const manifeste = await arborescencePropre();
    await fs.rm(path.join(cible, '_hors-cours/h.png'));
    await fs.rm(path.join(cible, '_hors-cours/h.json'));
    const r = await controler({ manifeste, cible });
    expect(r.ok).toBe(false);
    const texte = r.ecarts.join(' ; ');
    expect(texte).toContain('empreinte absente de la cible');
    expect(texte).toContain(sha('image-h'));
  });

  it('considère absente une empreinte dont la seule copie est dans a_trier', async () => {
    const manifeste = await arborescencePropre();
    await fs.rm(path.join(cible, '_a-classer/i.png'));
    await poser('a_trier/i.png', 'image-i');
    const r = await controler({ manifeste, cible });
    const texte = r.ecarts.join(' ; ');
    expect(texte).toContain('empreinte absente de la cible');
    expect(texte).toContain(sha('image-i'));
  });

  it('signale des totaux non réconciliés', async () => {
    const manifeste = await arborescencePropre();
    manifeste.entrees.push(entree('image-z', 'z.png'));
    const r = await controler({ manifeste, cible });
    expect(r.ecarts.join(' ; ')).toContain('totaux non réconciliés');
  });

  it('réconcilie deux fichiers vides (même empreinte, le second en doublon) placés dans _a-classer', async () => {
    const manifeste = await arborescencePropre();
    await poser('_a-classer/v1.png', '');
    await poser('_a-classer/v2.png', '');
    manifeste.entrees.push(entree('', 'v1.png', { lisible: false }), entree('', 'v2.png', { lisible: false, doublonDe: '/x/v1.png' }));
    const r = await controler({ manifeste, cible });
    expect(r.ecarts).toEqual([]);
    expect(r.totaux).toEqual({ entree: 6, ranges: 2, aClasser: 3, horsCours: 1, doublons: 1 });
  });
});
