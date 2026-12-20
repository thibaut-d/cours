import type { ImageMetadata } from 'astro';

// Publication avec brouillons. En développement et pour les builds sans
// brouillons, scripts/images-cours.ts remplace ce module avant lecture du glob.
export const images = import.meta.glob<ImageMetadata>('@images-cours/**/*.{webp,png,jpg,jpeg}', {
  eager: true,
  import: 'default',
});
