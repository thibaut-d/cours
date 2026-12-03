import { getCollection } from 'astro:content';
import { estVisible, modeApercu } from '../lecon/visibilite';
import type { Lecon } from '../lecon/schema';
import { grouperVersions, type GroupeLecon } from '../lecon/versions';

// Seule porte d'accès aux leçons : les brouillons n'en sortent qu'en mode aperçu.
// Les traductions (`lecon.<langue>.yaml`) sont écartées : les pages actuelles n'affichent que `lecon.yaml`.
export async function leconsVisibles(): Promise<{ id: string; data: Lecon }[]> {
  const apercu = modeApercu();
  const toutes = await getCollection('lecons');
  return toutes.filter((l) => l.id.endsWith('/lecon') && estVisible(l.data.statut, apercu));
}

/** Les leçons visibles, une entrée par dossier avec toutes ses versions (visibilité décidée par `lecon.yaml`). */
export async function groupesVisibles(): Promise<GroupeLecon[]> {
  const apercu = modeApercu();
  const toutes = await getCollection('lecons');
  return grouperVersions(toutes.map((l) => ({ id: l.id, data: l.data }))).filter((g) => estVisible(g.principale.data.statut, apercu));
}
