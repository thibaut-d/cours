// `diapositives.json` d'un diaporama (données du PowerPoint fabriqué dans le navigateur) : chemins et réponse
// communs aux pages française et anglaise (src/pages/**/diaporama/diapositives.json.ts), qui ne diffèrent que
// par la langue.
import type { APIRoute } from 'astro';
import { donneesDiapositives, fichiersImages } from '../exports/donnees';
import { pagesDeLangue } from '../lecon/pages';
import type { Langue, Version } from '../lecon/versions';
import { resoudreImage } from './images';
import { groupesVisibles } from './lecons';
import { variantePptx } from './variantes';

/** Un `diapositives.json` par diaporama de la langue (mêmes adresses que index.astro). */
export async function cheminsDiapositives(langue: Langue) {
  return pagesDeLangue(await groupesVisibles(), langue).flatMap((page) => {
    if (!('version' in page)) return [];
    const { data } = page.groupe.principale;
    return [{ params: { public: data.public, matiere: data.matiere, lecon: page.groupe.slug }, props: { version: page.version, slug: page.groupe.slug } }];
  });
}

/**
 * Plan de diapositives déjà calculé avec les proportions réelles des images, comme le diaporama voisin, et
 * adresses publiées des images.
 */
export const reponseDiapositives: APIRoute = async ({ props }) => {
  const { version, slug } = props as { version: Version; slug: string };
  // Adresse de la variante de 1200 px que la fiche publie déjà (srcset) plutôt que de l'original (jusqu'à
  // 600 Ko) : moins à télécharger et à décoder sur un téléphone, aucun fichier de plus sur le site. Les
  // dimensions restent celles de l'original, que le plan utilise (mêmes proportions).
  const fichiers = [...fichiersImages(version.data)];
  const adresses = new Map(await Promise.all(fichiers.map(async (f) => [f, await variantePptx(resoudreImage(version.id, f))] as const)));
  const donnees = donneesDiapositives(version.data, slug, (fichier) => {
    const image = resoudreImage(version.id, fichier);
    return { url: adresses.get(fichier)!, largeur: image.width, hauteur: image.height };
  });
  return new Response(JSON.stringify(donnees), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
