// Seule porte d'accès aux billets du blog : les brouillons n'en sortent qu'en mode aperçu, comme les leçons.
import { getCollection } from 'astro:content';
import { modeApercu } from '../../lecon/visibilite';
import { billetsVisibles, type Billet } from './billets';

/** Les billets publiés, du plus récent au plus ancien. */
export async function billetsPublies(): Promise<Billet[]> {
  return billetsVisibles(await getCollection('billets'), modeApercu());
}
