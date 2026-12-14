import { describe, expect, it } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chargerMotifs, trouverMotsInterdits } from './mots-interdits.mjs';

describe('mots interdits', () => {
  const m = chargerMotifs('# commentaire\nmot secret\n\n\\bXZ\\b');

  it('ignore les commentaires et les lignes vides', () => {
    expect(m).toHaveLength(2);
  });

  it('trouve un mot sans tenir compte de la casse, avec son numéro de ligne', () => {
    expect(trouverMotsInterdits('ligne 1\nUn Mot Secret ici', m)).toEqual([
      { ligne: 2, extrait: 'Un Mot Secret ici' },
    ]);
  });

  it("n'attrape pas un mot plus long", () => {
    expect(trouverMotsInterdits('un xzylophone', m)).toEqual([]);
  });

  it('borne correctement un terme qui finit ou commence par une lettre accentuée', () => {
    const a = chargerMotifs('Zorbé\nÉlbor');
    expect(trouverMotsInterdits('chez Zorbé ici', a)).toHaveLength(1);
    expect(trouverMotsInterdits('chez zorbé, puis Élbor.', a)).toHaveLength(1);
    expect(trouverMotsInterdits('Zorbé', a)).toHaveLength(1);
    expect(trouverMotsInterdits('Élbor', a)).toHaveLength(1);
    expect(trouverMotsInterdits('un Zorbéen et un Pélbor', a)).toEqual([]);
    expect(trouverMotsInterdits('Zorbés', a)).toEqual([]);
  });

  it('attrape le code isolé', () => {
    expect(trouverMotsInterdits('le code XZ', m)).toHaveLength(1);
  });

  it('limite l’exception au terme simple qui suit le commentaire', () => {
    const liste = '# autorise-blog\nmon cousin\nnom secret\n# autorise-blog\nidentifiant[0-9]';
    const message = 'Mon cousin\nMon cousin, Nom Secret\nun identifiant7';
    expect(trouverMotsInterdits(message, chargerMotifs(liste)).map((m) => m.ligne)).toEqual([1, 2, 3]);
    expect(trouverMotsInterdits(message, chargerMotifs(liste, { blog: true })).map((m) => m.ligne)).toEqual([2, 3]);
  });

  it('autorise la formule dans le billet seul, dans l’index et avant le push', () => {
    const dossier = mkdtempSync(join(tmpdir(), 'cours-filtre-prive-'));
    const script = fileURLToPath(new URL('./verifier-prive.mjs', import.meta.url));
    const git = (...args) => execFileSync('git', args, { cwd: dossier, encoding: 'utf8' });
    const texte = (nom, contenu) => writeFileSync(join(dossier, nom), contenu);
    const verifier = (...args) => spawnSync(process.execPath, [script, ...args], { cwd: dossier, encoding: 'utf8' });

    try {
      git('init', '-q');
      git('config', 'user.name', 'Test');
      git('config', 'user.email', 'test@example.invalid');
      git('config', 'core.hooksPath', 'hooks-test');
      git('commit', '-qm', 'Point de départ', '--allow-empty');
      const base = git('rev-parse', 'HEAD').trim();
      mkdirSync(join(dossier, 'prive'));
      mkdirSync(join(dossier, 'contenu/blog'), { recursive: true });
      texte('prive/mots-interdits.txt', '# autorise-blog\nmon cousin\nnom secret\n');

      const billet = 'contenu/blog/billet.md';
      texte(billet, 'Mon cousin a lu cet article.\n');
      git('add', '--', billet);
      expect(verifier('--index').status).toBe(0);
      git('commit', '-qm', 'Ajouter le billet');
      expect(verifier('--commits', `${base}..HEAD`).status).toBe(0);

      texte(billet, 'Mon cousin, Nom Secret, a lu cet article.\n');
      texte('contenu/note.md', 'Mon cousin a lu cette note.\n');
      texte('contenu/blog/mon cousin.md', 'Un autre billet.\n');
      git('add', '--', billet, 'contenu/note.md', 'contenu/blog/mon cousin.md');
      const index = verifier('--index');
      expect(index.status).toBe(1);
      expect(index.stderr).toContain(`${billet}:1`);
      expect(index.stderr).toContain('contenu/note.md:1');
      expect(index.stderr).toContain('chemins indexés:1');

      texte('message.txt', 'Mon cousin\n');
      expect(verifier('--message', 'message.txt').status).toBe(1);
      git('commit', '-qm', 'Mon cousin');
      const commits = verifier('--commits', `${base}..HEAD`);
      expect(commits.status).toBe(1);
      for (const source of ['diff du blog', 'diff hors blog', 'chemins des commits', 'messages des commits']) {
        expect(commits.stderr).toContain(`${source}:`);
      }
    } finally {
      rmSync(dossier, { recursive: true, force: true });
    }
  }, process.platform === 'win32' ? 60_000 : 15_000);
});
