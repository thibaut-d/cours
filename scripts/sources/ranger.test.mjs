import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { appliquer, appliquerAvecRapport, nomNettoye, planifier, prefixeDate } from './ranger.mjs';

let racine;
beforeEach(async () => {
  racine = await fs.mkdtemp(path.join(os.tmpdir(), 'ranger-'));
  for (const d of ['a_trier', 'telechargements', 'descriptions', 'cible']) await fs.mkdir(path.join(racine, d));
});
afterEach(async () => {
  await fs.rm(racine, { recursive: true, force: true });
});

const chemin = (...p) => path.join(racine, ...p).replaceAll('\\', '/');
const sha = (contenu) => createHash('sha256').update(contenu).digest('hex');
const existe = (p) => fs.access(p).then(() => true, () => false);

function descriptionFiche(entree, { cours = 'comprendre-et-agir', serie = 'serie-1', nature = 'fiche' } = {}) {
  return {
    fichier_origine: entree.nom,
    chemin_origine: entree.chemin,
    sha256: entree.sha256,
    dimensions: [10, 10],
    format: 'carré',
    date_generation: entree.dateGeneration,
    source_date: 'aucune',
    nature,
    visual_reviewed: true,
    rangement: { cours, serie, groupe_versions: 'g', rang_version: 1, retenue: false, raison: '', remarque_rangement: '' },
    contenu: { langue: 'fr', titre: 't', sous_titre: '', sections: [], images: [], messages_cles: [], idees: [] },
    qualite: { mots_estimes: 0, lisibilite: 'directe', texte_faux: [], doutes_factuels: [], exemple: 'sans objet', manques: [], graphisme: '' },
  };
}

function descriptionCourte(entree, { cours = 'comprendre-et-agir', nature = 'apercu' } = {}) {
  return {
    fichier_origine: entree.nom,
    sha256: entree.sha256,
    format: 'carré',
    date_generation: entree.dateGeneration,
    nature,
    visual_reviewed: true,
    rangement: { cours, remarque_rangement: '' },
    description: 'Un aperçu.',
  };
}

/** Crée l'image source et renvoie l'entrée de manifeste. */
async function image(dossier, nom, contenu, extra = {}) {
  const fichier = chemin(dossier, nom);
  await fs.writeFile(fichier, contenu);
  return {
    sha256: sha(contenu), chemin: fichier, nom, origine: dossier === 'a_trier' ? 'a_trier' : 'telechargements', octets: contenu.length,
    largeur: 10, hauteur: 10, format: 'carré', dateGeneration: '2026-11-20T22:40:43', sourceDate: 'aucune', lisible: true,
    doublonDe: null, ...extra,
  };
}

async function decrire(entree, description) {
  await fs.writeFile(chemin('descriptions', `${entree.sha256}.json`), JSON.stringify(description, null, 2));
}

const routageValide = (entree, cours = 'comprendre-et-agir', serie = 'serie-1') => ({ [entree.sha256]: { cours, serie, nature: 'fiche', confiance: 'haute', raison: 'r', valide: true } });

const planifierCas = (entrees, routage) =>
  planifier({ manifeste: { date: 'd', entrees }, routage, descriptions: chemin('descriptions'), cible: chemin('cible') });

describe('prefixeDate et nomNettoye', () => {
  it('formate le préfixe sans deux-points', () => {
    expect(prefixeDate('2026-11-20T22:40:43')).toBe('2026-11-20T2240');
    expect(prefixeDate(null)).toBe('sans-date');
  });
  it('ne retire le suffixe (n) que pour .png.crdownload', () => {
    expect(nomNettoye('Fiche (2).png.crdownload')).toBe('Fiche.png');
    expect(nomNettoye('Fiche (2).png')).toBe('Fiche (2).png');
    expect(nomNettoye('Fiche(1).png')).toBe('Fiche(1).png');
  });
});

describe('planifier', () => {
  it('range une fiche datée avec son JSON voisin, nom conservé', async () => {
    const e = await image('a_trier', 'D’un désaccord à plusieurs solutions(1).png', Buffer.from('un'));
    await decrire(e, descriptionFiche(e));
    const plan = await planifierCas([e], routageValide(e));
    expect(plan.refus).toEqual([]);
    expect(plan.operations).toHaveLength(1);
    const op = plan.operations[0];
    expect(op.destination).toBe(chemin('cible', 'cours/comprendre-et-agir/serie-1/2026-11-20T2240_D’un désaccord à plusieurs solutions(1).png'));
    expect(op.json).toBe(chemin('cible', 'cours/comprendre-et-agir/serie-1/2026-11-20T2240_D’un désaccord à plusieurs solutions(1).json'));
    expect(op).toMatchObject({ action: 'deplacer', etat: 'a-faire' });
    expect(plan.totaux).toMatchObject({ cours: 1, refus: 0, fait: 0, 'comprendre-et-agir/serie-1': 1 });
  });

  it('suffixe la seconde image de même nom et même date par _sha8', async () => {
    await fs.mkdir(chemin('a_trier', 'b'));
    const e1 = await image('a_trier', 'f.png', Buffer.from('un'));
    const e2 = { ...(await image('a_trier', 'f2.png', Buffer.from('deux'))), nom: 'f.png' };
    await fs.rename(chemin('a_trier', 'f2.png'), chemin('a_trier', 'b', 'f.png'));
    e2.chemin = chemin('a_trier', 'b', 'f.png');
    for (const e of [e1, e2]) await decrire(e, descriptionFiche(e));
    const plan = await planifierCas([e1, e2], { ...routageValide(e1), ...routageValide(e2) });
    const base = chemin('cible', 'cours/comprendre-et-agir/serie-1');
    expect(plan.operations[0].destination).toBe(`${base}/2026-11-20T2240_f.png`);
    expect(plan.operations[1].destination).toBe(`${base}/2026-11-20T2240_f_${e2.sha256.slice(0, 8)}.png`);
  });

  it('suffixe aussi quand la destination du disque porte une autre empreinte', async () => {
    const e = await image('a_trier', 'f.png', Buffer.from('un'));
    await decrire(e, descriptionFiche(e));
    const dossier = chemin('cible', 'cours/comprendre-et-agir/serie-1');
    await fs.mkdir(dossier, { recursive: true });
    await fs.writeFile(`${dossier}/2026-11-20T2240_f.png`, 'autre');
    const plan = await planifierCas([e], routageValide(e));
    expect(plan.operations[0].destination).toBe(`${dossier}/2026-11-20T2240_f_${e.sha256.slice(0, 8)}.png`);
  });

  it('sans-date quand la date manque ; nom parasite conservé', async () => {
    const nom = 'Choisir la bonne méthode ગણ.png';
    const e = await image('a_trier', nom, Buffer.from('un'), { dateGeneration: null });
    await decrire(e, descriptionFiche(e));
    const plan = await planifierCas([e], routageValide(e));
    expect(path.basename(plan.operations[0].destination)).toBe(`sans-date_${nom}`);
  });

  it('retire (n) et .crdownload d’un téléchargement en cours ; copie, jamais déplacement', async () => {
    const e = await image('telechargements', 'Plan (1).png.crdownload', Buffer.from('un'));
    await decrire(e, descriptionFiche(e));
    const plan = await planifierCas([e], routageValide(e));
    expect(path.basename(plan.operations[0].destination)).toBe('2026-11-20T2240_Plan.png');
    expect(plan.operations[0].action).toBe('copier');
  });

  it('refuse : sans JSON, JSON invalide, routage non valide, cours discordant, série absente', async () => {
    const sansJson = await image('a_trier', 'a.png', Buffer.from('a'));
    const invalide = await image('a_trier', 'b.png', Buffer.from('b'));
    await decrire(invalide, { nature: 'fiche' });
    const nonValide = await image('a_trier', 'c.png', Buffer.from('c'));
    await decrire(nonValide, descriptionFiche(nonValide));
    const discordant = await image('a_trier', 'd.png', Buffer.from('d'));
    await decrire(discordant, descriptionFiche(discordant));
    const sansSerie = await image('a_trier', 'e.png', Buffer.from('e'));
    await decrire(sansSerie, descriptionFiche(sansSerie, { serie: null }));
    const routage = {
      ...routageValide(sansJson), ...routageValide(invalide),
      [nonValide.sha256]: { ...routageValide(nonValide)[nonValide.sha256], valide: false },
      ...routageValide(discordant, 'autre-cours'), ...routageValide(sansSerie),
    };
    const plan = await planifierCas([sansJson, invalide, nonValide, discordant, sansSerie], routage);
    expect(plan.operations).toEqual([]);
    expect(plan.refus.map((r) => r.sha256)).toEqual([sansJson, invalide, nonValide, discordant, sansSerie].map((e) => e.sha256));
    expect(plan.refus[2].raison).toContain('valide:false');
    expect(plan.refus[3].raison).toContain('cours');
    expect(plan.refus[4].raison).toContain('série');
    expect(plan.totaux.refus).toBe(5);
  });

  it('refuse une fiche ou illustration hors-classement, une série qui sort du dossier', async () => {
    const f = await image('a_trier', 'f.png', Buffer.from('f'));
    await decrire(f, descriptionFiche(f, { cours: 'hors-classement' }));
    const i = await image('a_trier', 'i.png', Buffer.from('i'));
    await decrire(i, descriptionFiche(i, { cours: 'hors-classement', serie: null, nature: 'illustration' }));
    const s = await image('a_trier', 's.png', Buffer.from('s'));
    await decrire(s, descriptionFiche(s, { serie: '../evasion' }));
    const plan = await planifierCas([f, i, s], { ...routageValide(f, 'hors-classement'), ...routageValide(i, 'hors-classement'), ...routageValide(s) });
    expect(plan.operations).toEqual([]);
    expect(plan.refus).toHaveLength(3);
  });

  it('route illustration, aperçu, graphique et hors-cours', async () => {
    const ill = await image('a_trier', 'i.png', Buffer.from('i'));
    await decrire(ill, descriptionFiche(ill, { serie: null, nature: 'illustration' }));
    const ap = await image('a_trier', 'a.png', Buffer.from('a'));
    await decrire(ap, descriptionCourte(ap));
    const gr = await image('a_trier', 'g.png', Buffer.from('g'));
    await decrire(gr, descriptionCourte(gr, { nature: 'graphique' }));
    const apHors = await image('a_trier', 'h.png', Buffer.from('h'));
    await decrire(apHors, descriptionCourte(apHors, { cours: 'hors-classement' }));
    const hc = await image('a_trier', 'x.png', Buffer.from('x'));
    await decrire(hc, descriptionCourte(hc, { nature: 'hors-cours', cours: 'hors-classement' }));
    const routage = { ...routageValide(ill), ...routageValide(ap), ...routageValide(gr), ...routageValide(apHors, 'hors-classement'), ...routageValide(hc, 'hors-classement') };
    const plan = await planifierCas([ill, ap, gr, apHors, hc], routage);
    expect(plan.refus).toEqual([]);
    const dossiers = plan.operations.map((o) => path.relative(chemin('cible'), path.dirname(o.destination)).replaceAll('\\', '/'));
    expect(dossiers).toEqual([
      'cours/comprendre-et-agir/illustrations', 'cours/comprendre-et-agir/apercus', 'cours/comprendre-et-agir/apercus',
      '_hors-cours/apercus', '_hors-cours',
    ]);
    expect(plan.totaux).toMatchObject({ cours: 3, horsCours: 2, 'comprendre-et-agir/apercus': 2, 'comprendre-et-agir/illustrations': 1 });
    expect(plan.operations.every((o) => o.json)).toBe(true);
  });

  it('doublon exact → _doublons-exacts sans JSON ni préfixe ; illisible → _a-classer ; priorité à illisible', async () => {
    const dup = await image('a_trier', 'copie (1).png', Buffer.from('d'), { doublonDe: chemin('a_trier', 'orig.png') });
    const ill = await image('a_trier', 'cassee.png', Buffer.from(''), { lisible: false, largeur: null, hauteur: null });
    const les_deux = await image('a_trier', 'les-deux.png', Buffer.from('z'), { lisible: false, doublonDe: 'x' });
    const plan = await planifierCas([dup, ill, les_deux], {});
    expect(plan.refus).toEqual([]);
    expect(plan.operations.map((o) => [path.relative(chemin('cible'), o.destination).replaceAll('\\', '/'), o.json])).toEqual([
      ['_doublons-exacts/copie (1).png', null],
      ['_a-classer/cassee.png', null],
      ['_a-classer/les-deux.png', null],
    ]);
    expect(plan.totaux).toMatchObject({ doublons: 1, aClasser: 2 });
  });

  it('deux doublons de même nom et même contenu reçoivent des noms distincts', async () => {
    await fs.mkdir(chemin('a_trier', 'b'));
    const d1 = await image('a_trier', 'c.png', Buffer.from('d'), { doublonDe: 'x' });
    const d2 = { ...d1, chemin: chemin('a_trier', 'b', 'c.png') };
    await fs.writeFile(d2.chemin, 'd');
    const plan = await planifierCas([d1, d2], {});
    expect(new Set(plan.operations.map((o) => o.destination.toLowerCase())).size).toBe(2);
  });

  it('une référence n’a aucune opération', async () => {
    const r = await image('a_trier', 'ref.png', Buffer.from('r'), { origine: 'reference' });
    const plan = await planifierCas([r], {});
    expect(plan.operations).toEqual([]);
    expect(plan.refus).toEqual([]);
  });

  it('refuse une source dont le contenu ne correspond plus au manifeste', async () => {
    const e = await image('a_trier', 'f.png', Buffer.from('un'));
    await decrire(e, descriptionFiche(e));
    await fs.writeFile(e.chemin, 'modifié');
    const plan = await planifierCas([e], routageValide(e));
    expect(plan.refus).toHaveLength(1);
  });

  it('reprise : destination déjà écrite avec la bonne empreinte et source absente → fait', async () => {
    const e = await image('a_trier', 'f.png', Buffer.from('un'));
    await decrire(e, descriptionFiche(e));
    const routage = routageValide(e);
    const plan1 = await planifierCas([e], routage);
    await appliquer(plan1);
    const plan2 = await planifierCas([e], routage);
    expect(plan2.refus).toEqual([]);
    expect(plan2.operations[0]).toMatchObject({ etat: 'fait', destination: plan1.operations[0].destination });
    expect(plan2.totaux.fait).toBe(1);
    expect(await appliquer(plan2)).toEqual({ faites: 0, deja: 1 });
  });

  it('source absente et destination absente → refus', async () => {
    const e = await image('a_trier', 'f.png', Buffer.from('un'));
    await decrire(e, descriptionFiche(e));
    await fs.rm(e.chemin);
    const plan = await planifierCas([e], routageValide(e));
    expect(plan.refus).toHaveLength(1);
  });

  it('un JSON voisin différent déjà présent → refus', async () => {
    const e = await image('a_trier', 'f.png', Buffer.from('un'));
    await decrire(e, descriptionFiche(e));
    const dossier = chemin('cible', 'cours/comprendre-et-agir/serie-1');
    await fs.mkdir(dossier, { recursive: true });
    await fs.writeFile(`${dossier}/2026-11-20T2240_f.json`, '{}');
    const plan = await planifierCas([e], routageValide(e));
    expect(plan.refus).toHaveLength(1);
  });
});

describe('appliquer', () => {
  it('déplace depuis a_trier (copie vérifiée, JSON identique) mais copie depuis les Téléchargements', async () => {
    const a = await image('a_trier', 'a.png', Buffer.from('a'));
    const t = await image('telechargements', 't.png', Buffer.from('t'));
    for (const e of [a, t]) await decrire(e, descriptionFiche(e));
    const plan = await planifierCas([a, t], { ...routageValide(a), ...routageValide(t) });
    expect(await appliquer(plan)).toEqual({ faites: 2, deja: 0 });
    expect(await existe(a.chemin)).toBe(false);
    expect(await existe(t.chemin)).toBe(true);
    for (const [op, e] of [[plan.operations[0], a], [plan.operations[1], t]]) {
      expect(sha(await fs.readFile(op.destination))).toBe(e.sha256);
      expect(await fs.readFile(op.json)).toEqual(await fs.readFile(chemin('descriptions', `${e.sha256}.json`)));
    }
  });

  it('doublon et illisible : déplacés sans JSON', async () => {
    const dup = await image('a_trier', 'd.png', Buffer.from('d'), { doublonDe: 'x' });
    const ill = await image('a_trier', 'i.png', Buffer.from('i'), { lisible: false });
    const plan = await planifierCas([dup, ill], {});
    await appliquer(plan);
    expect((await fs.readdir(chemin('cible', '_doublons-exacts')))).toEqual(['d.png']);
    expect((await fs.readdir(chemin('cible', '_a-classer')))).toEqual(['i.png']);
    expect(await existe(dup.chemin)).toBe(false);
  });

  it('refuse de démarrer si le plan a des refus, sans rien toucher', async () => {
    const bon = await image('a_trier', 'bon.png', Buffer.from('b'));
    await decrire(bon, descriptionFiche(bon));
    const sansJson = await image('a_trier', 'sans.png', Buffer.from('s'));
    const plan = await planifierCas([bon, sansJson], { ...routageValide(bon), ...routageValide(sansJson) });
    expect(plan.refus).toHaveLength(1);
    await expect(appliquer(plan)).rejects.toThrow(/refus/);
    expect(await existe(bon.chemin)).toBe(true);
    expect(await fs.readdir(chemin('cible'))).toEqual([]);
  });

  it('destination apparue avec une autre empreinte : erreur, rien n’est touché (même les autres opérations)', async () => {
    const e1 = await image('a_trier', 'un.png', Buffer.from('un'));
    const e2 = await image('a_trier', 'deux.png', Buffer.from('deux'));
    for (const e of [e1, e2]) await decrire(e, descriptionFiche(e));
    const plan = await planifierCas([e1, e2], { ...routageValide(e1), ...routageValide(e2) });
    await fs.mkdir(path.dirname(plan.operations[1].destination), { recursive: true });
    await fs.writeFile(plan.operations[1].destination, 'intrus');
    await expect(appliquer(plan)).rejects.toThrow(/écras/);
    expect(await existe(e1.chemin)).toBe(true);
    expect(await existe(e2.chemin)).toBe(true);
    expect(await existe(plan.operations[0].destination)).toBe(false);
    expect(await fs.readFile(plan.operations[1].destination, 'utf8')).toBe('intrus');
  });

  it('JSON voisin différent apparu : erreur avant tout geste', async () => {
    const e = await image('a_trier', 'f.png', Buffer.from('un'));
    await decrire(e, descriptionFiche(e));
    const plan = await planifierCas([e], routageValide(e));
    await fs.mkdir(path.dirname(plan.operations[0].json), { recursive: true });
    await fs.writeFile(plan.operations[0].json, '{}');
    await expect(appliquer(plan)).rejects.toThrow(/JSON différent/);
    expect(await existe(e.chemin)).toBe(true);
    expect(await existe(plan.operations[0].destination)).toBe(false);
  });

  it('destination existante de même empreinte, source présente (a_trier) : source retirée après vérification', async () => {
    const e = await image('a_trier', 'f.png', Buffer.from('un'));
    await decrire(e, descriptionFiche(e));
    const routage = routageValide(e);
    const plan = await planifierCas([e], routage);
    await fs.mkdir(path.dirname(plan.operations[0].destination), { recursive: true });
    await fs.copyFile(e.chemin, plan.operations[0].destination);
    const plan2 = await planifierCas([e], routage);
    expect(plan2.operations[0].etat).toBe('fait');
    expect(await appliquer(plan2)).toEqual({ faites: 0, deja: 1 });
    expect(await existe(e.chemin)).toBe(false);
    expect(await existe(plan2.operations[0].json)).toBe(true);
  });

  it('source modifiée entre le plan et l’application : erreur, rien ne bouge', async () => {
    const e = await image('a_trier', 'f.png', Buffer.from('un'));
    await decrire(e, descriptionFiche(e));
    const plan = await planifierCas([e], routageValide(e));
    await fs.writeFile(e.chemin, 'autre');
    await expect(appliquer(plan)).rejects.toThrow(/Source modifiée/);
    expect(await existe(plan.operations[0].destination)).toBe(false);
  });
});

describe('garde-fous (correctifs de revue)', () => {
  async function planUnique(nom = 'f.png', contenu = 'un') {
    const e = await image('a_trier', nom, Buffer.from(contenu));
    await decrire(e, descriptionFiche(e));
    return { e, plan: await planifierCas([e], routageValide(e)) };
  }
  const temporaires = async (op) => (await fs.readdir(path.dirname(op.destination))).filter((n) => n.includes('.tmp-'));
  const opMain = (e, extra = {}) => ({
    sha256: e.sha256, source: e.chemin, destination: chemin('cible', '_a-classer', 'i.png'), json: null, jsonSource: null,
    action: 'copier', etat: 'a-faire', ...extra,
  });
  const planMain = (operations) => ({ operations, refus: [], totaux: {}, cible: chemin('cible') });

  it('reste d’une copie interrompue : ignoré au plan, nettoyé à l’application, jamais au vrai nom', async () => {
    const { e, plan } = await planUnique();
    const op = plan.operations[0];
    const dossier = path.dirname(op.destination);
    await fs.mkdir(dossier, { recursive: true });
    await fs.writeFile(`${dossier}/.${path.basename(op.destination)}.tmp-${e.sha256.slice(0, 8)}`, 'tronqué');
    const plan2 = await planifierCas([e], routageValide(e));
    expect(plan2.operations[0].destination).toBe(op.destination);
    await appliquer(plan2);
    expect(sha(await fs.readFile(op.destination))).toBe(e.sha256);
    expect(await temporaires(op)).toEqual([]);
  });

  it('copie corrompue : temporaire retiré, rien au vrai nom, source conservée', async () => {
    const { e, plan } = await planUnique();
    const op = plan.operations[0];
    await expect(appliquer(plan, { avantVerification: (_o, tmp) => fs.writeFile(tmp, 'tronqué') })).rejects.toThrow(/empreinte/);
    expect(await existe(op.destination)).toBe(false);
    expect(await temporaires(op)).toEqual([]);
    expect(await existe(e.chemin)).toBe(true);
  });

  it('course : destination apparue après la pré-vérification → aucun écrasement, source conservée', async () => {
    const { e, plan } = await planUnique();
    const op = plan.operations[0];
    await expect(appliquer(plan, { avantPlacement: () => fs.writeFile(op.destination, 'intrus') })).rejects.toThrow();
    expect(await fs.readFile(op.destination, 'utf8')).toBe('intrus');
    expect(await existe(e.chemin)).toBe(true);
    expect(await temporaires(op)).toEqual([]);
  });

  it('course : JSON voisin apparu après la pré-vérification → erreur, source conservée', async () => {
    const { e, plan } = await planUnique();
    const op = plan.operations[0];
    await expect(appliquer(plan, { avantPlacement: () => fs.writeFile(op.json, '{}') })).rejects.toThrow(/JSON différent/);
    expect(await existe(e.chemin)).toBe(true);
    expect(await fs.readFile(op.json, 'utf8')).toBe('{}');
  });

  it('plan écrit à la main : destinations en double → erreur avant tout geste', async () => {
    const { e, plan } = await planUnique();
    const op = plan.operations[0];
    await expect(appliquer({ ...plan, operations: [op, { ...op, json: null }] })).rejects.toThrow(/deux fois/);
    expect(await existe(e.chemin)).toBe(true);
    expect(await existe(op.destination)).toBe(false);
  });

  it('plan écrit à la main : destination hors de la cible → erreur', async () => {
    const { e, plan } = await planUnique();
    const op = { ...plan.operations[0], destination: chemin('dehors', 'f.png'), json: null };
    await expect(appliquer({ ...plan, operations: [op] })).rejects.toThrow(/hors de la cible/);
    expect(await existe(e.chemin)).toBe(true);
  });

  it('source égale à la destination (casse différente) : refus à l’application, fichier conservé', async () => {
    const dir = chemin('cible', 'a_trier');
    await fs.mkdir(dir, { recursive: true });
    const e = await image('a_trier', 'x.png', Buffer.from('un'));
    const source = `${dir}/i.png`;
    await fs.writeFile(source, 'un');
    const op = opMain(e, { source, destination: `${dir}/I.PNG`, action: 'deplacer' });
    await expect(appliquer(planMain([op]))).rejects.toThrow(/identiques/);
    expect(await existe(source)).toBe(true);
  });

  it('planifier refuse une source qui est déjà la destination', async () => {
    const dir = chemin('cible', '_a-classer');
    await fs.mkdir(dir, { recursive: true });
    const fichier = `${dir}/i.png`;
    await fs.writeFile(fichier, 'i');
    const e = { sha256: sha('i'), chemin: fichier, nom: 'i.png', origine: 'telechargements', octets: 1, largeur: null, hauteur: null,
      format: 'autre', dateGeneration: null, sourceDate: 'aucune', lisible: false, doublonDe: null };
    const plan = await planifierCas([e], {});
    expect(plan.operations).toEqual([]);
    expect(plan.refus[0].raison).toContain('identiques');
    expect(await existe(fichier)).toBe(true);
  });

  it('refuse un déplacement dont la source est dans la cible mais hors de a_trier (plan et application)', async () => {
    const dir = chemin('cible', 'cours', 'x', 'serie-1');
    await fs.mkdir(dir, { recursive: true });
    const fichier = `${dir}/i.png`;
    await fs.writeFile(fichier, 'i');
    const e = { sha256: sha('i'), chemin: fichier, nom: 'i.png', origine: 'a_trier', octets: 1, largeur: null, hauteur: null,
      format: 'autre', dateGeneration: null, sourceDate: 'aucune', lisible: false, doublonDe: null };
    const plan = await planifierCas([e], {});
    expect(plan.refus[0].raison).toContain('hors de a_trier');
    await expect(appliquer(planMain([opMain(e, { source: fichier, action: 'deplacer' })]))).rejects.toThrow(/hors de a_trier/);
    expect(await existe(fichier)).toBe(true);
  });

  it('A.png et a.png de contenus différents → destinations distinctes (Windows insensible à la casse)', async () => {
    await fs.mkdir(chemin('a_trier', 'b'));
    const e1 = await image('a_trier', 'A.png', Buffer.from('un'));
    const e2 = { ...(await image('a_trier', 'tmp.png', Buffer.from('deux'))), nom: 'a.png' };
    await fs.rename(chemin('a_trier', 'tmp.png'), chemin('a_trier', 'b', 'a.png'));
    e2.chemin = chemin('a_trier', 'b', 'a.png');
    for (const e of [e1, e2]) await decrire(e, descriptionFiche(e));
    const plan = await planifierCas([e1, e2], { ...routageValide(e1), ...routageValide(e2) });
    expect(plan.refus).toEqual([]);
    expect(new Set(plan.operations.map((o) => o.destination.toLowerCase())).size).toBe(2);
    await appliquer(plan);
    const dossier = path.dirname(plan.operations[0].destination);
    expect((await fs.readdir(dossier)).filter((n) => n.endsWith('.png'))).toHaveLength(2);
  });

  it('refuse les noms de dossier Windows interdits (point ou espace final, noms réservés)', async () => {
    const cas = [['cours.', 'serie-1'], ['cours ', 'serie-1'], ['CON', 'serie-1'], ['x', 'serie-1.'], ['x', 'Nul.txt'], ['x', 'com1'], ['x', 'LPT9']];
    for (const [i, [cours, serie]] of cas.entries()) {
      const e = await image('a_trier', `n${i}.png`, Buffer.from(`n${i}`));
      await decrire(e, descriptionFiche(e, { cours, serie }));
      const plan = await planifierCas([e], routageValide(e, cours));
      expect(plan.operations, `${cours}/${serie}`).toEqual([]);
      expect(plan.refus, `${cours}/${serie}`).toHaveLength(1);
    }
  });

  it('une image nommée .json ne prend pas la place du JSON d’une autre image', async () => {
    await fs.mkdir(chemin('a_trier', 'b'));
    const e1 = await image('a_trier', 'f.png', Buffer.from('un'));
    const e2 = { ...(await image('a_trier', 'tmp.png', Buffer.from('deux'))), nom: 'f.json' };
    await fs.rename(chemin('a_trier', 'tmp.png'), chemin('a_trier', 'b', 'f.json'));
    e2.chemin = chemin('a_trier', 'b', 'f.json');
    // e1 réserve « …_f.json » pour son JSON : e2 (nommée f.json) doit changer de nom.
    for (const e of [e1, e2]) await decrire(e, descriptionFiche(e));
    const plan = await planifierCas([e1, e2], { ...routageValide(e1), ...routageValide(e2) });
    const reserves = plan.operations.flatMap((o) => [o.destination, o.json].filter(Boolean).map((c) => c.toLowerCase()));
    expect(new Set(reserves).size).toBe(reserves.length);
    expect(plan.operations).toHaveLength(1);
    expect(plan.refus).toHaveLength(1);
  });

  it('une image dont le nom est son propre JSON voisin → refus', async () => {
    const e = await image('a_trier', 'f.json', Buffer.from('un'));
    await decrire(e, descriptionFiche(e));
    const plan = await planifierCas([e], routageValide(e));
    expect(plan.operations).toEqual([]);
    expect(plan.refus[0].raison).toContain('JSON');
  });

  it('état final de chaque opération mis à jour en place (rapport)', async () => {
    const { plan } = await planUnique();
    await appliquer(plan);
    expect(plan.operations.every((o) => o.etat === 'fait')).toBe(true);
  });
});

describe('correctifs de la relecture finale', () => {
  it('refuse une fiche dont la série diffère de celle du routage', async () => {
    const e = await image('a_trier', 'f.png', Buffer.from('un'));
    await decrire(e, descriptionFiche(e, { serie: 'serie-1' }));
    const plan = await planifierCas([e], routageValide(e, 'comprendre-et-agir', 'serie-2'));
    expect(plan.operations).toEqual([]);
    expect(plan.refus[0].raison).toMatch(/série.*routage/);
  });

  it('cours a-classer (routage validé, même cours) → _a-classer/<préfixe>_<nom> avec son JSON', async () => {
    const f = await image('a_trier', 'f.png', Buffer.from('f'));
    const fiche = descriptionFiche(f, { cours: 'a-classer', serie: null });
    fiche.rangement.remarque_rangement = 'Public incertain.';
    await decrire(f, fiche);
    const a = await image('telechargements', 'a.png', Buffer.from('a'));
    await decrire(a, { ...descriptionCourte(a, { cours: 'a-classer' }), rangement: { cours: 'a-classer', remarque_rangement: 'Cours incertain.' } });
    const plan = await planifierCas([f, a], { ...routageValide(f, 'a-classer', null), ...routageValide(a, 'a-classer', null) });
    expect(plan.refus).toEqual([]);
    expect(plan.operations.map((o) => [path.relative(chemin('cible'), o.destination).replaceAll('\\', '/'), path.basename(o.json)])).toEqual([
      ['_a-classer/2026-11-20T2240_f.png', '2026-11-20T2240_f.json'],
      ['_a-classer/2026-11-20T2240_a.png', '2026-11-20T2240_a.json'],
    ]);
    expect(plan.totaux).toMatchObject({ aClasser: 2, cours: 0 });
  });

  it('essai à blanc : refuse une destination ou un nom temporaire de plus de 240 caractères', async () => {
    const e = await image('a_trier', 'f.png', Buffer.from('un'));
    const cours = `c${'x'.repeat(237 - chemin('cible', 'cours').length - 'serie-1/2026-11-20T2240_f.png'.length)}`;
    await decrire(e, descriptionFiche(e, { cours }));
    expect(`${chemin('cible', 'cours')}/${cours}/serie-1/2026-11-20T2240_f.png`).toHaveLength(240);
    const plan = await planifierCas([e], routageValide(e, cours));
    // destination d'au plus 240 caractères, mais nom temporaire plus long : refusé quand même
    expect(plan.operations).toEqual([]);
    expect(plan.refus[0].raison).toContain('240');
  });

  it('--copie-seule : aucune source retirée ; une relance normale retire les sources dont la copie est en place', async () => {
    const a = await image('a_trier', 'a.png', Buffer.from('a'));
    const t = await image('telechargements', 't.png', Buffer.from('t'));
    for (const e of [a, t]) await decrire(e, descriptionFiche(e));
    const routage = { ...routageValide(a), ...routageValide(t) };
    const plan = await planifierCas([a, t], routage);
    expect(await appliquer(plan, { copieSeule: true })).toEqual({ faites: 2, deja: 0 });
    expect(await existe(a.chemin)).toBe(true);
    expect(await existe(t.chemin)).toBe(true);
    expect(plan.operations.map((o) => o.etat)).toEqual(['copie', 'fait']);
    for (const op of plan.operations) expect(sha(await fs.readFile(op.destination))).toBe(op.sha256);
    const plan2 = await planifierCas([a, t], routage);
    expect(plan2.refus).toEqual([]);
    expect(plan2.operations.map((o) => o.etat)).toEqual(['fait', 'fait']);
    expect(await appliquer(plan2)).toEqual({ faites: 0, deja: 2 });
    expect(await existe(a.chemin)).toBe(false);
    expect(await existe(t.chemin)).toBe(true);
  });

  it('erreur d’écriture du rapport : ne masque pas l’erreur d’appliquer', async () => {
    const e = await image('a_trier', 'f.png', Buffer.from('un'));
    await decrire(e, descriptionFiche(e));
    const plan = await planifierCas([e], routageValide(e));
    await fs.writeFile(e.chemin, 'modifié');
    const echec = appliquerAvecRapport(plan, { ecrireRapport: async () => { throw new Error('disque plein'); } });
    await expect(echec).rejects.toThrow(/Source modifiée[\s\S]*disque plein/);
    let ecrit = 0;
    await expect(appliquerAvecRapport(plan, { ecrireRapport: async () => { ecrit++; } })).rejects.toThrow(/Source modifiée/);
    expect(ecrit).toBe(1);
  });

  it('CLI : --copie-seule laisse les sources, la relance les retire', async () => {
    const e = await image('a_trier', 'f.png', Buffer.from('un'));
    await decrire(e, descriptionFiche(e));
    const manifeste = chemin('manifeste.json');
    const routage = chemin('routage.json');
    await fs.writeFile(manifeste, JSON.stringify({ date: 'd', entrees: [e] }));
    await fs.writeFile(routage, JSON.stringify(routageValide(e)));
    const script = path.resolve(import.meta.dirname, 'ranger.mjs');
    const args = ['--manifeste', manifeste, '--routage', routage, '--descriptions', chemin('descriptions'), '--cible', chemin('cible'), '--rapport', chemin('rapport.json'), '--appliquer'];
    const r1 = spawnSync(process.execPath, [script, ...args, '--copie-seule'], { encoding: 'utf8' });
    expect(r1.status, r1.stderr).toBe(0);
    expect(await existe(e.chemin)).toBe(true);
    const r2 = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
    expect(r2.status, r2.stderr).toBe(0);
    expect(await existe(e.chemin)).toBe(false);
  });
});
