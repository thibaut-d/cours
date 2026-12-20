import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { leconSchema } from '../lecon/schema';
import { typographierLecon } from '../lib/typographie';
import { indexer, parcours, fondamentaux } from './parcours';
import { identifier, reglages } from './direct/calculs';
import { profil, arrondir } from './profil';
import { criteres } from './comparaison';

const charger = (suffixe: string) =>
  typographierLecon(
    leconSchema.parse(
      parse(
        readFileSync(
          'contenu/superieur/data-sciences/atlas-reseaux-neurones/lecon' + suffixe + '.yaml',
          'utf8',
        ),
      ),
    ),
  );

describe('Atlas bilingue', () => {
  const fr = charger('');
  const en = charger('.en');
  it('conserve les clés de lecture et les prérequis', () => {
    for (const lecon of [fr, en]) {
      const etapes = parcours(lecon);
      expect(etapes.length).toBeGreaterThanOrEqual(20);
      expect(new Set(etapes.map((e) => e.cle)).size).toBe(etapes.length);
      expect(etapes.map((e) => e.cle)).toEqual(expect.arrayContaining(fondamentaux));
      const lus = new Set<string>();
      lecon.chapitres.forEach((chap, i) => {
        if (i > 0) expect(lus.has(etapes[i]!.base?.identifiant ?? ''), chap.titre).toBe(true);
        expect(chap.questions?.length).toBeGreaterThan(0);
        expect(chap.cartes.some((c) => c.exercices?.length)).toBe(true);
        chap.cartes.forEach((c) => lus.add(c.identifiant!));
      });
    }
  });
  it('relie chaque notice à un calcul et à une autre notice', () => {
    for (const lecon of [fr, en]) {
      const { notices, relations } = indexer(lecon);
      const noms = notices.map((n) => n.nom);
      expect(noms).toHaveLength(141);
      for (const nom of noms)
        expect(criteres(nom, lecon.langue === 'fr' ? 0 : 1).cout.length).toBeGreaterThan(20);
      for (const [, , texte] of relations) expect(texte[0]).not.toBe('compare les choix');
      const paires = relations.map(([a, b]) => [a, b].sort().join('/'));
      expect(new Set(paires).size).toBe(paires.length);
      expect(new Set(relations.flatMap(([a, b]) => [a, b]))).toEqual(new Set(noms));
      expect(
        notices
          .filter((r) => !r.id)
          .map((r) => r.nom)
          .sort(),
      ).toEqual([...fondamentaux].sort());
    }
  });
  it('garde les entiers exacts et les mêmes calculs dans les deux langues', () => {
    expect(arrondir(16384)).toBe('16384');
    const donnees = (lecon: typeof fr) =>
      lecon.chapitres
        .flatMap((ch) => ch.cartes)
        .map((c) => {
          const p = c.profil;
          if (!p) return c.identifiant;
          const { code, nom, annee, voisin, url, type, impression: valeurs } = p;
          const d = reglages[identifier(c.identifiant!)];
          const resultats = valeurs.map((x) => d.calcul(x, d.k.depart));
          expect(new Set(valeurs).size).toBe(5);
          expect(
            lecon.sources.some((s) => s.url === url),
            nom,
          ).toBe(true);
          expect(profil(valeurs, resultats)).not.toMatch(/NaN|Infinity|undefined/);
          return { code, nom, annee, voisin, url, type, valeurs, resultats };
        });
    expect(donnees(fr)).toEqual(donnees(en));
  });
});
