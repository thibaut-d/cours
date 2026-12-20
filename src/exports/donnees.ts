// Données du PowerPoint fabriqué dans le navigateur : `diapositives.json`, publié dans le dossier de chaque
// diaporama. Le plan y est déjà calculé, avec les proportions réelles des images comme le diaporama (mêmes
// décisions de mise en page), et chaque image de la leçon y est résolue en adresse du site.
import { planDiapositives, type Diapositive } from '../lecon/diapositives';
import { fichiersImages } from '../lecon/fichiers-images';
import type { Lecon } from '../lecon/schema';
import type { MetaPptx } from './pptx';

/** Image de la leçon publiée par le site : adresse (base comprise) d'une variante réduite, dimensions de l'original. */
export type ImagePubliee = { url: string; largeur: number; hauteur: number };

export type DonneesDiapositives = {
  meta: MetaPptx;
  plan: Diapositive[];
  /** Par chemin d'image de la leçon (`image.fichier`, celui que le plan garde). */
  images: Record<string, ImagePubliee>;
};

export { fichiersImages };

/**
 * `lecon` est la version affichée (typographie appliquée, comme dans le diaporama) ; `resoudre` donne
 * l'adresse publiée et les dimensions de chaque image (à la construction : `resoudreImage`).
 */
export function donneesDiapositives(lecon: Lecon, slug: string, resoudre: (fichier: string) => ImagePubliee): DonneesDiapositives {
  const images: Record<string, ImagePubliee> = {};
  for (const fichier of fichiersImages(lecon)) images[fichier] = resoudre(fichier);
  const ratios = (fichier: string) => {
    const image = images[fichier];
    return image ? image.largeur / image.hauteur : undefined;
  };
  return { meta: { titre: lecon.titre, langue: lecon.langue, slug }, plan: planDiapositives(lecon, lecon.langue, ratios), images };
}
