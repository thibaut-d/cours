import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ecrireIndex } from './index-cours.mjs';

let racine;
beforeEach(async () => {
  racine = await fs.mkdtemp(path.join(os.tmpdir(), 'index-'));
});
afterEach(async () => {
  await fs.rm(racine, { recursive: true, force: true });
});

function fiche(nom, { serie = 'serie-1', groupe, rang, retenue = false, raison = '', titre = 'Titre', lisibilite = 'directe', date = '2026-01-02T10:30:00' }) {
  return {
    fichier_origine: nom,
    chemin_origine: `/x/${nom}`,
    sha256: 'a'.repeat(64),
    dimensions: [10, 10],
    format: 'carré',
    date_generation: date,
    source_date: 'aucune',
    nature: 'fiche',
    visual_reviewed: true,
    rangement: { cours: 'cours-test', serie, groupe_versions: groupe, rang_version: rang, retenue, raison, remarque_rangement: '' },
    contenu: { langue: 'fr', titre, sous_titre: '', sections: [], images: [], messages_cles: [], idees: [] },
    qualite: { mots_estimes: 0, lisibilite, texte_faux: [], doutes_factuels: [], exemple: 'sans objet', manques: [], graphisme: '' },
  };
}

async function ecrire(sousChemin, objet) {
  const complet = path.join(racine, sousChemin);
  await fs.mkdir(path.dirname(complet), { recursive: true });
  await fs.writeFile(complet, typeof objet === 'string' ? objet : JSON.stringify(objet));
}

describe('ecrireIndex', () => {
  it('liste un tableau par groupe, rangs dans l’ordre, version retenue en gras', async () => {
    await ecrire('serie-1/a.json', fiche('a.png', { groupe: 'g-trois', rang: 3, titre: 'Troisième' }));
    await ecrire('serie-1/b.json', fiche('b.png', { groupe: 'g-trois', rang: 1, retenue: true, raison: 'la plus claire', titre: 'Première' }));
    await ecrire('serie-1/c.json', fiche('c.png', { groupe: 'g-trois', rang: 2, titre: 'Deuxième' }));
    await ecrire('serie-2/d.json', fiche('d.png', { serie: 'serie-2', groupe: 'g-seul', rang: 1, titre: 'Seule | barre' }));
    const md = await ecrireIndex(racine);
    expect(md.split('\n')[0]).toMatch(/généré.*ne pas modifier/i);
    expect(md).toContain('g-trois');
    expect(md).toContain('g-seul');
    expect(md.indexOf('Première')).toBeLessThan(md.indexOf('Deuxième'));
    expect(md.indexOf('Deuxième')).toBeLessThan(md.indexOf('Troisième'));
    expect(md).toContain('**oui**');
    expect(md).toContain('la plus claire');
    expect(md).toContain('Seule \\| barre');
    expect(md).not.toContain('Fiches sans groupe');
  });

  it('met les fiches sans groupe dans un tableau final, lit apercus et notes', async () => {
    await ecrire('serie-1/a.json', fiche('a.png', { groupe: '', rang: null }));
    await ecrire('apercus/p.json', {
      fichier_origine: 'p.png',
      sha256: 'b'.repeat(64),
      format: 'carré',
      date_generation: null,
      nature: 'apercu',
      visual_reviewed: true,
      rangement: { cours: 'cours-test', remarque_rangement: '' },
      description: 'Un aperçu du cours.',
    });
    await ecrire('notes/memo.md', '# note');
    const md = await ecrireIndex(racine);
    expect(md).toContain('Fiches sans groupe');
    expect(md).toContain('Un aperçu du cours.');
    expect(md).toContain('memo.md');
    expect(md).toMatch(/apercu/);
  });

  it('liste les cours complets (PDF, PowerPoint) du dossier complet/', async () => {
    await ecrire('complet/cours.pptx', 'x');
    await ecrire('complet/cours.pptx.pdf', 'x');
    const md = await ecrireIndex(racine);
    expect(md).toContain('## Cours complets');
    expect(md).toContain('- cours.pptx\n- cours.pptx.pdf');
  });

  it('ignore les JSON qui ne sont pas des fiches et nomme un JSON illisible', async () => {
    await ecrire('serie-1/a.json', fiche('a.png', { groupe: 'g', rang: 1 }));
    await ecrire('serie-1/autre.json', { quelque: 'chose' });
    const md = await ecrireIndex(racine);
    expect(md).toContain('1 fiche(s)');
    await ecrire('serie-1/casse.json', '{pas du json');
    await expect(ecrireIndex(racine)).rejects.toThrow('casse.json');
  });
});
