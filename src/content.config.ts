import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { leconSchema } from './lecon/schema';
import { billetSchema } from './portail/blog/schema';
import { typographierLecon } from './lib/typographie';

const contenu = process.env['CONTENU_DIR'] ?? './contenu';

export const collections = {
  lecons: defineCollection({
    loader: glob({ pattern: '**/lecon*.yaml', base: contenu }),
    // Typographie française au rendu (espaces insécables) : les fichiers de leçon restent simples à écrire.
    schema: leconSchema.transform(typographierLecon),
  }),
  // Billets du blog du portail (contenu/blog/*.md) ; le nom du fichier donne l'adresse /blog/<nom>/.
  billets: defineCollection({
    loader: glob({ pattern: '*.md', base: `${contenu}/blog` }),
    schema: billetSchema,
  }),
};
