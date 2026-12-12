// Schéma d'un billet du blog (contenu/blog/*.md, en-tête YAML). Conception :
// docs/superpowers/specs/2026-12-06-seedwy-astrowind-design.md, § Blog.
import { z } from 'zod';
import type { SchemaContext } from 'astro:content';
import { typographier } from '../../lib/typographie';

/** Catégories du blog et leur libellé affiché. */
export const CATEGORIES = {
  article: 'Article',
  introduction: 'Introduction',
  'cours-et-manifestes': 'Cours et manifestes',
} as const;

export type Categorie = keyof typeof CATEGORIES;

const categorie = z.enum(Object.keys(CATEGORIES) as [Categorie, ...Categorie[]]);

/** Un fichier à télécharger (diaporama, PDF), hébergé ailleurs : toujours une adresse https. */
export const telechargementSchema = z.object({
  libelle: z.string().min(1),
  format: z.enum(['pptx', 'pdf']),
  href: z.url({ protocol: /^https$/ }),
});

export type Telechargement = z.infer<typeof telechargementSchema>;

/** Champs d'un billet, l'image mise à part (elle dépend du chargeur de contenu d'Astro). */
export function champsBillet<I extends z.ZodType>(image: I) {
  return z.object({
    titre: z.string().min(1),
    date: z.coerce.date(),
    extrait: z.string().min(1),
    categorie,
    etiquettes: z.array(z.string().min(1)).default([]),
    image: image.optional(),
    vignetteEntiere: z.boolean().optional(),
    imageEnTete: z.boolean().default(true),
    auteur: z.string().min(1),
    telechargements: z.array(telechargementSchema).default([]),
    brouillon: z.boolean().default(false),
  });
}

/** Typographie française au rendu (espaces insécables), comme pour les leçons : le fichier reste simple à écrire. */
function typographierBillet<T extends { titre: string; extrait: string; telechargements: Telechargement[] }>(b: T): T {
  return {
    ...b,
    titre: typographier(b.titre),
    extrait: typographier(b.extrait),
    telechargements: b.telechargements.map((t) => ({ ...t, libelle: typographier(t.libelle) })),
  };
}

/** Schéma de la collection `billets` (src/content.config.ts). */
export const billetSchema = ({ image }: SchemaContext) => champsBillet(image()).transform(typographierBillet);
