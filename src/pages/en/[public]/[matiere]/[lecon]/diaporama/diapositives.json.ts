// Données du PowerPoint fabriqué dans le navigateur (bouton de la fiche) : plan de diapositives déjà calculé
// avec les proportions réelles des images, comme le diaporama voisin, et adresses publiées des images.
// Une par diaporama anglais (mêmes adresses que index.astro).
import type { APIRoute } from 'astro';
import { donneesDiapositives } from '../../../../../../exports/donnees';
import { groupesVisibles } from '../../../../../../lib/lecons';
import { resoudreImage } from '../../../../../../lib/images';
import { pagesDeLangue } from '../../../../../../lecon/pages';
import type { Version } from '../../../../../../lecon/versions';

export async function getStaticPaths() {
  return pagesDeLangue(await groupesVisibles(), 'en').flatMap((page) => {
    if (!('version' in page)) return [];
    const { data } = page.groupe.principale;
    return [{ params: { public: data.public, matiere: data.matiere, lecon: page.groupe.slug }, props: { version: page.version, slug: page.groupe.slug } }];
  });
}

export const GET: APIRoute = ({ props }) => {
  const { version, slug } = props as { version: Version; slug: string };
  // Adresse de l'original, que la construction publie de toute façon sous _astro/ (nom avec empreinte du
  // contenu) : aucun fichier de plus sur le site, et les mêmes octets que ceux que lit le fournisseur Node.
  const donnees = donneesDiapositives(version.data, slug, (fichier) => {
    const image = resoudreImage(version.id, fichier);
    return { url: image.src, largeur: image.width, hauteur: image.height };
  });
  return new Response(JSON.stringify(donnees), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
