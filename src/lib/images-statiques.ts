import type { ImageMetadata } from 'astro';

// Un seul module de rendu au lieu d'un fragment par image lors du build.
// La racine d'essai ne comporte que les illustrations des fiches de test.
export const images = import.meta.glob<ImageMetadata>('@images-cours/**/*.{webp,png,jpg,jpeg}', {
  eager: true,
  import: 'default',
});
