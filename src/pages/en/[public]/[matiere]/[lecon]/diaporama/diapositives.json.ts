// Données du PowerPoint fabriqué dans le navigateur (bouton de la fiche) : plan de diapositives déjà calculé
// avec les proportions réelles des images, comme le diaporama voisin, et adresses publiées des images.
// Une par diaporama anglais (mêmes adresses que index.astro).
import type { APIRoute } from 'astro';
import { donneesDiapositives, fichiersImages } from '../../../../../../exports/donnees';
import { groupesVisibles } from '../../../../../../lib/lecons';
import { resoudreImage } from '../../../../../../lib/images';
import { variantePptx } from '../../../../../../lib/variantes';
import { pagesDeLangue } from '../../../../../../lecon/pages';
import type { Version } from '../../../../../../lecon/versions';

export async function getStaticPaths() {
  return pagesDeLangue(await groupesVisibles(), 'en').flatMap((page) => {
    if (!('version' in page)) return [];
    const { data } = page.groupe.principale;
    return [{ params: { public: data.public, matiere: data.matiere, lecon: page.groupe.slug }, props: { version: page.version, slug: page.groupe.slug } }];
  });
}

export const GET: APIRoute = async ({ props }) => {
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
