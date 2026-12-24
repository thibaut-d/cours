import { readdirSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { dessiner, estTableau, legende } from './dessin';
import { definitions, parLecon, valeursInitiales } from './index';

const textes = (o: unknown): string[] => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(textes) : []);

// Ces essais s’enchaînent sans pause : on rend la main entre deux, sinon Vitest perd le contact après une minute sur un poste chargé.
afterEach(() => new Promise<void>((suite) => setImmediate(suite)));

describe('registre', () => {
  it('chaque fichier de lecons/ est inscrit, et chaque identifiant est unique', () => {
    const fichiers = readdirSync('src/lib/simulateurs/lecons').filter((f) => !f.endsWith('.test.ts')).map((f) => f.replace(/\.ts$/, ''));
    expect(Object.keys(parLecon).sort()).toEqual(fichiers.sort());
    expect(Object.values(parLecon).flatMap(Object.keys)).toHaveLength(Object.keys(definitions).length);
  });
});

describe.each(Object.entries(definitions))('simulateur %s', (_, d) => {
  it.each(['fr', 'en'] as const)('chaque réglage se calcule et se dessine (%s), sans valeur non numérique', (langue) => {
    let etats = [valeursInitiales(d)];
    for (const [cle, reg] of Object.entries(d.reglages)) etats = etats.flatMap((v) => reg.choix.map((c) => ({ ...v, [cle]: c.valeur })));
    for (const v of etats) {
      const res = d.calculer(v, langue);
      expect(res.images).toBeGreaterThan(0);
      expect(res.images).toBeLessThanOrEqual(120);
      for (const i of [0, res.images - 1]) {
        const vue = res.dessin(i);
        expect(dessiner(vue, langue) + legende(vue) + res.instant(i) + res.bilan).not.toMatch(/NaN|Infinity|undefined|∞/);
        if (estTableau(vue)) {
          expect(vue.lignes.length).toBeLessThanOrEqual(8);
          expect(vue.entetes.length).toBeLessThanOrEqual(4);
          for (const l of vue.lignes) expect(l).toHaveLength(vue.entetes.length);
        }
      }
    }
  });
  it('l’essai demandé existe, diffère du départ, et la bonne réponse est un choix', () => {
    const { reglages, prediction } = d;
    expect(prediction.choix[prediction.bonne]).toBeDefined();
    for (const [cle, valeur] of Object.entries(prediction.essai)) expect(reglages[cle]!.choix.map((c) => c.valeur)).toContain(valeur);
    expect({ ...valeursInitiales(d), ...prediction.essai }).not.toEqual(valeursInitiales(d));
    for (const reg of Object.values(reglages)) expect(reg.choix.map((c) => c.valeur)).toContain(reg.defaut);
  });
  it('apostrophes typographiques', () => {
    for (const t of textes({ titre: d.titre, reglages: d.reglages, prediction: d.prediction })) expect(t).not.toContain("'");
  });
});
