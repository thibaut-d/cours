// Billets du blog : tri, brouillons, catégories, étiquettes, billets liés. Repris de src/utils/blog.ts
// d'AstroWind (licence MIT : voir src/portail/LICENCE-astrowind.txt), simplifié : pas de module de
// configuration, adresses fixes (/blog/<billet>/, /blog/categorie/<c>/, /blog/etiquette/<e>/).
// Fonctions pures, testées sans Astro ; la lecture de la collection est dans publies.ts.
import type { CollectionEntry } from 'astro:content';
import { lienSite } from '../../lib/lien';
import { CATEGORIES, type Categorie } from './schema';

export type Billet = CollectionEntry<'billets'>;

/** Ce que les fonctions ci-dessous lisent d'un billet. */
type BilletMinimal = { id: string; data: { date: Date; brouillon: boolean; categorie: Categorie; etiquettes: string[] } };

/** Billets par page dans les listes. */
export const BILLETS_PAR_PAGE = 10;

/** Les billets publiés, du plus récent au plus ancien ; les brouillons seulement en aperçu, comme les leçons. */
export function billetsVisibles<T extends BilletMinimal>(tous: T[], apercu: boolean): T[] {
  return tous.filter((b) => apercu || !b.data.brouillon).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const libelleCategorie = (c: Categorie): string => CATEGORIES[c];

/** Adresse d'une étiquette : minuscules, sans accents, mots séparés par des tirets. */
export function slugifier(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Étiquettes présentes dans les billets : adresse → libellé (le premier rencontré). */
export function etiquettesDe(billets: BilletMinimal[]): Map<string, string> {
  const etiquettes = new Map<string, string>();
  for (const b of billets) for (const e of b.data.etiquettes) if (!etiquettes.has(slugifier(e))) etiquettes.set(slugifier(e), e);
  return etiquettes;
}

/** Catégories qui ont au moins un billet, dans l'ordre de CATEGORIES. */
export function categoriesDe(billets: BilletMinimal[]): Categorie[] {
  const presentes = new Set(billets.map((b) => b.data.categorie));
  return (Object.keys(CATEGORIES) as Categorie[]).filter((c) => presentes.has(c));
}

export const adresseBillet = (b: { id: string }): string => lienSite(`blog/${b.id}/`);
export const adresseCategorie = (c: Categorie): string => lienSite(`blog/categorie/${c}/`);
export const adresseEtiquette = (e: string): string => lienSite(`blog/etiquette/${slugifier(e)}/`);

/** Les `n` billets qui partagent le plus d'étiquettes avec `b` (puis les plus récents) ; aucun sans étiquette commune. */
export function billetsLies<T extends BilletMinimal>(b: T, tous: T[], n = 3): T[] {
  const siennes = new Set(b.data.etiquettes.map(slugifier));
  return tous
    .filter((autre) => autre.id !== b.id)
    .map((autre) => ({ autre, score: new Set(autre.data.etiquettes.map(slugifier).filter((e) => siennes.has(e))).size }))
    .filter(({ score }) => score > 0)
    .sort((x, y) => y.score - x.score || y.autre.data.date.valueOf() - x.autre.data.date.valueOf())
    .slice(0, n)
    .map(({ autre }) => autre);
}
