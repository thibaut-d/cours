import { getCollection } from 'astro:content';
import { estVisible, modeApercu } from '../lecon/visibilite';
import { grouperVersions, type GroupeLecon } from '../lecon/versions';

// Seule porte d'accès aux leçons : les brouillons n'en sortent qu'en mode aperçu.
/** Les leçons visibles, une entrée par dossier avec toutes ses versions (visibilité décidée par `lecon.yaml`). */
export function groupesVisibles(): Promise<GroupeLecon[]> {
  // La collection est fixe pendant le rendu statique. En développement, Astro
  // doit pouvoir remplacer les données après chaque modification de YAML.
  if (import.meta.env.DEV) return lireGroupes();
  return (construction ??= lireGroupes());
}

let construction: Promise<GroupeLecon[]> | undefined;

async function lireGroupes(): Promise<GroupeLecon[]> {
  const apercu = modeApercu();
  const toutes = await getCollection('lecons');
  return grouperVersions(toutes.map((l) => ({ id: l.id, data: l.data }))).filter((g) => estVisible(g.principale.data.statut, apercu));
}
