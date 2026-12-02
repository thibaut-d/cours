import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { validerDossier, validerGroupes, lireLot } from './valider-fiches.mjs';

const NL = String.fromCharCode(10);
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

describe('rapprochement avec le manifeste et cours permis', () => {
  const manifeste = () => ({ date: 'd', entrees: [entree('a', { dateGeneration: '2026-11-20T22:40:43', sourceDate: 'c2pa', largeur: 1024, hauteur: 1536, format: 'A4-portrait' })] });
  const fiche = (extra = {}) => ({
    fichier_origine: 'a.png', chemin_origine: 'x/a.png', sha256: sha('a'), dimensions: [1024, 1536], format: 'A4-portrait',
    date_generation: '2026-11-20T22:40:43', source_date: 'c2pa', nature: 'fiche', visual_reviewed: true,
    rangement: { cours: 'x', serie: null, groupe_versions: '', rang_version: null, retenue: false, raison: '' },
    contenu: { langue: 'fr', titre: 't', sous_titre: '', sections: [], images: [], messages_cles: [], idees: [] },
    qualite: { mots_estimes: 1, lisibilite: 'directe', texte_faux: [], doutes_factuels: [], exemple: 'sans objet', manques: [], graphisme: '' },
    ...extra,
  });

  it('accepte une fiche conforme au manifeste', async () => {
    await ecrire(`${sha('a')}.json`, fiche());
    expect((await validerDossier({ dossier, manifeste: manifeste() })).valides).toBe(1);
  });

  it('signale une recopie fausse (dimensions, format, date, chemin)', async () => {
    await ecrire(`${sha('a')}.json`, fiche({ dimensions: [1024, 1535], format: 'carré', date_generation: null, chemin_origine: 'y/a.png' }));
    const r = await validerDossier({ dossier, manifeste: manifeste() });
    const texte = r.erreurs[0].erreurs.join(NL);
    for (const champ of ['dimensions', 'format', 'date_generation', 'chemin_origine']) expect(texte).toContain(champ);
  });

  it('contrôle le cours quand la liste est fournie', async () => {
    await ecrire(`${sha('a')}.json`, fiche());
    expect((await validerDossier({ dossier, manifeste: manifeste(), cours: ['x'] })).valides).toBe(1);
    const r = await validerDossier({ dossier, manifeste: manifeste(), cours: ['autre'] });
    expect(r.valides).toBe(0);
    expect(r.erreurs[0].erreurs.join(NL)).toContain('rangement.cours');
  });

  it('accepte hors-classement même hors liste', async () => {
    await ecrire(`${sha('a')}.json`, courte('a', { rangement: { cours: 'hors-classement' } }));
    const m = { date: 'd', entrees: [entree('a')] };
    expect((await validerDossier({ dossier, manifeste: m, cours: ['autre'] })).valides).toBe(1);
  });

  it('signale une empreinte du lot absente du manifeste', async () => {
    const r = await validerDossier({ dossier, manifeste: manifeste(), lot: new Set([sha('q')]) });
    expect(r.erreurs[0].erreurs.join(NL)).toContain('lot');
  });
});

describe('CLI', () => {
  const cli = path.resolve('scripts/sources/valider-fiches.mjs');
  it('sort en 0 si tout est propre, en 1 sinon', async () => {
    const m = path.join(dossier, '..', `m-${path.basename(dossier)}.json`);
    await fs.writeFile(m, JSON.stringify({ date: 'd', entrees: [entree('a')] }));
    const sous = path.join(dossier, 'desc');
    await fs.mkdir(sous);
    await fs.writeFile(path.join(sous, `${sha('a')}.json`), JSON.stringify(courte('a')));
    const c = path.join(dossier, 'cours.json');
    await fs.writeFile(c, JSON.stringify(['x']));
    const propre = spawnSync('node', [cli, '--dossier', sous, '--manifeste', m, '--cours', c]);
    expect(propre.status).toBe(0);
    await fs.writeFile(path.join(sous, `${sha('a')}.json`), '{ cassé');
    const sale = spawnSync('node', [cli, '--dossier', sous, '--manifeste', m, '--cours', c]);
    expect(sale.status).toBe(1);
    await fs.rm(m);
  });

  it('exige --cours, et un cours.json fait d’un tableau de slugs sûrs', async () => {
    const m = path.join(dossier, 'm.json');
    await fs.writeFile(m, JSON.stringify({ date: 'd', entrees: [entree('a')] }));
    const sous = path.join(dossier, 'desc');
    await fs.mkdir(sous);
    await fs.writeFile(path.join(sous, `${sha('a')}.json`), JSON.stringify(courte('a')));
    const sans = spawnSync('node', [cli, '--dossier', sous, '--manifeste', m], { encoding: 'utf8' });
    expect(sans.status).toBe(1);
    expect(sans.stderr).toContain('--cours');
    for (const contenu of ['{"x":1}', '["x", "../evasion"]', '["x", 3]']) {
      const c = path.join(dossier, 'cours.json');
      await fs.writeFile(c, contenu);
      const r = spawnSync('node', [cli, '--dossier', sous, '--manifeste', m, '--cours', c], { encoding: 'utf8' });
      expect(r.status, contenu).toBe(1);
      expect(r.stderr, contenu).toContain('cours.json');
    }
  });

  it('--routage et --groupes', async () => {
    const m = path.join(dossier, 'm.json');
    await fs.writeFile(m, JSON.stringify({ date: 'd', entrees: [entree('a', { largeur: 1024, hauteur: 1536, format: 'A4-portrait' })] }));
    const sous = path.join(dossier, 'desc');
    await fs.mkdir(sous);
    const f = ficheMin('a', { serie: 's1' });
    await fs.writeFile(path.join(sous, `${sha('a')}.json`), JSON.stringify(f));
    const c = path.join(dossier, 'cours.json');
    await fs.writeFile(c, JSON.stringify(['x']));
    const rt = path.join(dossier, 'routage.json');
    await fs.writeFile(rt, JSON.stringify({ [sha('a')]: { cours: 'x', serie: 's2', nature: 'fiche', valide: false } }));
    const base = [cli, '--dossier', sous, '--manifeste', m, '--cours', c];
    expect(spawnSync('node', base).status).toBe(0);
    const r = spawnSync('node', [...base, '--routage', rt], { encoding: 'utf8' });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('serie');
    const g = spawnSync('node', [...base, '--groupes'], { encoding: 'utf8' });
    expect(g.status).toBe(1);
    expect(g.stderr).toContain('groupe_versions');
  });
});

function ficheMin(c, rangement = {}) {
  return {
    fichier_origine: `${c}.png`, chemin_origine: `x/${c}.png`, sha256: sha(c), dimensions: [1024, 1536], format: 'A4-portrait',
    date_generation: null, source_date: 'aucune', nature: 'fiche', visual_reviewed: true,
    rangement: { cours: 'x', serie: null, groupe_versions: '', rang_version: null, retenue: false, raison: '', ...rangement },
    contenu: { langue: 'fr', titre: 't', sous_titre: '', sections: [], images: [], messages_cles: [], idees: [] },
    qualite: { mots_estimes: 1, lisibilite: 'directe', texte_faux: [], doutes_factuels: [], exemple: 'sans objet', manques: [], graphisme: '' },
  };
}

describe('correctifs de la relecture finale', () => {
  const ficheEntree = (c, extra = {}) => entree(c, { largeur: 1024, hauteur: 1536, format: 'A4-portrait', ...extra });

  it('doublon exact : la description de l’original reste valide même si la copie suit dans le manifeste', async () => {
    const original = entree('a', { nom: 'x.png', chemin: 'x/x.png' });
    const copie = entree('a', { nom: 'x(1).png', chemin: 'x/x(1).png', doublonDe: 'x/x.png' });
    await ecrire(`${sha('a')}.json`, courte('a', { fichier_origine: 'x.png' }));
    const r = await validerDossier({ dossier, manifeste: { date: 'd', entrees: [original, copie] } });
    expect(r).toEqual({ valides: 1, erreurs: [], manquantes: [] });
  });

  it('a-classer est permis comme hors-classement', async () => {
    await ecrire(`${sha('a')}.json`, courte('a', { rangement: { cours: 'a-classer', remarque_rangement: 'Public incertain.' } }));
    const r = await validerDossier({ dossier, manifeste: { date: 'd', entrees: [entree('a')] }, cours: ['autre'] });
    expect(r.valides).toBe(1);
  });

  it('refuse un cours.json qui n’est pas un tableau de slugs sûrs', async () => {
    const manifeste = { date: 'd', entrees: [entree('a')] };
    for (const cours of [{ x: 1 }, ['x', '../y'], ['x', 3], 'x']) {
      await expect(validerDossier({ dossier, manifeste, cours }), JSON.stringify(cours)).rejects.toThrow(/cours\.json/);
    }
  });

  describe('série contrôlée contre le routage', () => {
    const manifeste = () => ({ date: 'd', entrees: [ficheEntree('a'), entree('b')] });
    const routage = (serie) => ({ [sha('a')]: { cours: 'x', serie, nature: 'fiche', valide: false }, [sha('b')]: { cours: 'x', serie: null, nature: 'apercu', valide: false } });

    it('accepte une série égale à celle du routage ; ne contrôle pas les natures courtes', async () => {
      await ecrire(`${sha('a')}.json`, ficheMin('a', { serie: 'serie-1' }));
      await ecrire(`${sha('b')}.json`, courte('b'));
      expect((await validerDossier({ dossier, manifeste: manifeste(), routage: routage('serie-1') })).valides).toBe(2);
    });

    it('refuse une série nulle, différente du routage ou inutilisable comme dossier ; une fiche sans routage', async () => {
      for (const [serie, serieRoutage] of [[null, null], ['serie-1', 'serie-2'], ['../x', '../x'], ['CON', 'CON']]) {
        await ecrire(`${sha('a')}.json`, ficheMin('a', { serie }));
        const r = await validerDossier({ dossier, manifeste: manifeste(), routage: routage(serieRoutage) });
        expect(r.valides, String(serie)).toBe(0);
        expect(r.erreurs[0].erreurs.join(NL), String(serie)).toContain('rangement.serie');
      }
      await ecrire(`${sha('a')}.json`, ficheMin('a', { serie: 'serie-1' }));
      const r = await validerDossier({ dossier, manifeste: manifeste(), routage: {} });
      expect(r.erreurs[0].erreurs.join(NL)).toContain('routage');
    });
  });
});

describe('validerGroupes', () => {
  const f = (c, rangement) => ficheMin(c, { serie: 's', ...rangement });

  it('accepte des groupes complets', () => {
    const r = validerGroupes([
      f('a', { groupe_versions: 'g1', rang_version: 1 }),
      f('b', { groupe_versions: 'g1', rang_version: 2, retenue: true, raison: 'Plus directe.' }),
      f('c', { groupe_versions: 'g2', rang_version: 1, retenue: true, raison: 'Seule version.' }),
      courte('d'),
      { ...f('e', {}), nature: 'illustration' },
    ]);
    expect(r).toEqual({ groupes: 2, erreurs: [] });
  });

  it('signale groupe vide, rang absent, rangs non continus ou en double, cours mêlés, retenue absente ou multiple', () => {
    const cas = [
      [[f('a', { rang_version: 1, retenue: true, raison: 'r' })], 'groupe_versions'],
      [[f('a', { groupe_versions: 'g', retenue: true, raison: 'r' })], 'rang_version'],
      [[f('a', { groupe_versions: 'g', rang_version: 1, retenue: true, raison: 'r' }), f('b', { groupe_versions: 'g', rang_version: 3 })], 'rangs'],
      [[f('a', { groupe_versions: 'g', rang_version: 1, retenue: true, raison: 'r' }), f('b', { groupe_versions: 'g', rang_version: 1 })], 'rangs'],
      [[f('a', { groupe_versions: 'g', rang_version: 1, retenue: true, raison: 'r' }), f('b', { groupe_versions: 'g', rang_version: 2, cours: 'y' })], 'cours'],
      [[f('a', { groupe_versions: 'g', rang_version: 1 })], 'retenue'],
      [[f('a', { groupe_versions: 'g', rang_version: 1, retenue: true, raison: 'r' }), f('b', { groupe_versions: 'g', rang_version: 2, retenue: true, raison: 'r' })], 'retenue'],
      [[f('a', { groupe_versions: 'g', rang_version: 1, retenue: true, raison: ' ' })], 'raison'],
    ];
    for (const [descriptions, mot] of cas) {
      const r = validerGroupes(descriptions);
      expect(r.erreurs.length, mot).toBeGreaterThan(0);
      expect(r.erreurs.join(NL), mot).toContain(mot);
    }
  });
});
