import type { ImageLecon } from './diapositives';
import type { Lecon } from './schema';

/** Chemins des images de la leçon (cartes, exemples, détails, questions), chacun une fois ; pas les images à générer. */
export function fichiersImages(lecon: Lecon): Set<string> {
  const fichiers = new Set<string>();
  const ajouter = (image: ImageLecon | undefined) => {
    if (image && 'fichier' in image) fichiers.add(image.fichier);
  };
  ajouter(lecon.illustration);
  for (const chapitre of lecon.chapitres) {
    for (const carte of chapitre.cartes) {
      ajouter(carte.image);
      ajouter(carte.exemple?.image);
      ajouter(carte.enSavoirPlusImage);
    }
    for (const q of chapitre.questions ?? []) ajouter(q.image);
  }
  return fichiers;
}
