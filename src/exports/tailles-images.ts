// Règles de taille des images d'un PowerPoint, communes aux deux fournisseurs (Node : images-node.ts, avec
// sharp ; navigateur : images-navigateur.ts, avec canvas), pour que les deux fichiers soient identiques.

/**
 * Taille des images d'un PowerPoint : deux fois la largeur occupée sur la diapositive de 1280 px (net sur un
 * écran haute densité ou un projecteur 1080p, où la diapositive est agrandie 1,5 ×), 1280 px au plus.
 */
export const DENSITE_IMAGE = 2;
export const LARGEUR_IMAGE_MAX = 1280;
/** Qualité JPEG des images (sur 100) ; les images avec transparence restent en PNG. */
export const QUALITE_JPEG = 80;
/** Vignette 4:3 recadrée de la mosaïque « vue d'ensemble », et sa qualité JPEG. */
export const VIGNETTE = { largeur: 224, hauteur: 168 };
export const QUALITE_VIGNETTE = 85;
/** Côté des pictogrammes rasterisés (PNG transparent), posés à 48 px : net même agrandis. */
export const COTE_PICTO = 192;

type Taille = { largeur: number; hauteur: number };

/** Taille encodée d'une image posée sur `largeurPx` de la diapositive : jamais plus grande que l'original. */
export function tailleReduite(largeurPx: number, original: Taille): Taille {
  const largeur = Math.min(LARGEUR_IMAGE_MAX, Math.ceil(largeurPx * DENSITE_IMAGE), original.largeur);
  return { largeur, hauteur: Math.round((original.hauteur * largeur) / original.largeur) };
}

/** Zone de l'original à garder pour remplir `cible` sans déformer (recadrage centré, comme `fit: cover`). */
export function recadrageCouverture(original: Taille, cible: Taille): Taille & { x: number; y: number } {
  const ratio = cible.largeur / cible.hauteur;
  const plusLarge = original.largeur / original.hauteur > ratio;
  const largeur = plusLarge ? original.hauteur * ratio : original.largeur;
  const hauteur = plusLarge ? original.hauteur : original.largeur / ratio;
  return { x: (original.largeur - largeur) / 2, y: (original.hauteur - hauteur) / 2, largeur, hauteur };
}
