import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { leconSchema } from './lecon/schema';
import { typographierLecon } from './lib/typographie';

export const collections = {
  lecons: defineCollection({
    loader: glob({ pattern: '**/lecon*.yaml', base: process.env['CONTENU_DIR'] ?? './contenu' }),
    // Typographie française au rendu (espaces insécables) : les fichiers de leçon restent simples à écrire.
    schema: leconSchema.transform(typographierLecon),
  }),
};
