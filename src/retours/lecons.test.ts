import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { chargerLecon } from './lecons';

const modele = readFileSync('contenu/6e/francais/cod-et-coi/lecon.yaml', 'utf8');
const retour = (morceau: object = {}) => ({ lecon: '6e/francais/exemple', langue: 'fr' as const, ...morceau });

describe('chargerLecon', () => {
  let contenu: string;
  let dossier: string;
  beforeEach(() => {
    contenu = mkdtempSync(join(tmpdir(), 'retours-'));
    dossier = join(contenu, '6e', 'francais', 'exemple');
    mkdirSync(dossier, { recursive: true });
  });
  afterEach(() => rmSync(contenu, { recursive: true, force: true }));

  it('choisit la version dont la langue est celle du retour', () => {
    writeFileSync(join(dossier, 'lecon.yaml'), modele);
    writeFileSync(join(dossier, 'lecon.en.yaml'), modele.replace(/^langue: fr$/m, 'langue: en'));
    expect(chargerLecon(contenu, retour())?.langue).toBe('fr');
    expect(chargerLecon(contenu, retour({ langue: 'en' }))?.langue).toBe('en');
  });
  it('ignore un fichier voisin cassé sans perdre la bonne version', () => {
    writeFileSync(join(dossier, 'lecon.en.yaml'), 'titre: [pas fermé\n  : :');
    writeFileSync(join(dossier, 'lecon.yaml'), modele);
    expect(chargerLecon(contenu, retour())?.langue).toBe('fr');
    expect(chargerLecon(contenu, retour({ langue: 'en' }))).toBeUndefined();
  });
  it('ignore un fichier qui ne respecte pas le schéma', () => {
    writeFileSync(join(dossier, 'lecon.a.yaml'), 'rien: 1\n');
    writeFileSync(join(dossier, 'lecon.yaml'), modele);
    expect(chargerLecon(contenu, retour())?.langue).toBe('fr');
  });
  it('dossier absent : undefined', () => {
    expect(chargerLecon(contenu, retour({ lecon: '6e/francais/absent' }))).toBeUndefined();
  });
  it('chemin hors du contenu refusé', () => {
    writeFileSync(join(contenu, 'lecon.yaml'), modele);
    expect(chargerLecon(contenu, retour({ lecon: '../..' }))).toBeUndefined();
    expect(chargerLecon(contenu, retour({ lecon: '6e/francais/../..' }))).toBeUndefined();
    expect(chargerLecon(contenu, retour({ lecon: '/etc/x/y' }))).toBeUndefined();
  });
});
