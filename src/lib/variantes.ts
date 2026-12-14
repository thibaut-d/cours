// Copies d'une image de leçon produites à la construction (astro:assets), à côté de celles de la fiche :
// JPEG pour l'impression du diaporama, variante réduite pour le PowerPoint fabriqué dans le navigateur.
// Module séparé de images.ts, que les tests unitaires lisent sans Astro.
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

/** Qualité des JPEG imprimés (sur 100), comme les images du PowerPoint (tailles-images.ts). */
const QUALITE_IMPRESSION = 80;

/**
 * Adresse d'une copie JPEG de `largeur` px au plus, que le diaporama imprime à la place du WebP : Chromium
 * recopie un JPEG tel quel dans le PDF mais y stocke un WebP décompressé, 8 à 9 fois plus lourd. Fond blanc
 * si elle a un canal alpha. Les schémas déclarés transparents gardent leur WebP.
 */
export async function jpegPourImpression(
  source: ImageMetadata | undefined,
  largeur: number | undefined,
  fondTransparent?: boolean,
): Promise<string | undefined> {
  if (!source || !largeur || fondTransparent) return undefined;
  const copie = await getImage({ src: source, width: Math.min(source.width, largeur), format: 'jpg', quality: QUALITE_IMPRESSION, background: '#ffffff' });
  return copie.src;
}

/**
 * Largeur de l'image lue par le PowerPoint du navigateur : deux fois la plus grande largeur posée sur une
 * diapositive (564 px), arrondie à une largeur que la fiche publie déjà dans son `srcset`.
 */
export const LARGEUR_LUE_PPTX = 1200;

/**
 * Adresse de la variante WebP de la fiche à `LARGEUR_LUE_PPTX` (ou de l'original s'il est plus étroit) :
 * mêmes réglages que le `srcset` de la fiche, donc le même fichier, aucun de plus sur le site.
 */
export async function variantePptx(source: ImageMetadata): Promise<string> {
  const variante = await getImage({ src: source, width: Math.min(LARGEUR_LUE_PPTX, source.width) });
  return variante.src;
}

/**
 * Adresse de la plus grande variante WebP de la fiche (`largeur`, la dernière du `srcset`) : même réglages,
 * donc le même fichier. Le lien « Agrandir l'image » y mène sans JavaScript, et la visionneuse l'affiche.
 */
export async function varianteAgrandie(source: ImageMetadata, largeur: number): Promise<string> {
  const variante = await getImage({ src: source, width: Math.min(largeur, source.width) });
  return variante.src;
}
