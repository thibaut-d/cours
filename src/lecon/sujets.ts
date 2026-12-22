import type { Langue } from '../lib/libelles';

// Sujets d'une leçon : étiquettes transversales aux matières, filtrables sur l'accueil. Liste fermée ; pour
// en ajouter un, ajouter une entrée (l'ordre de la liste est celui des boutons de filtre).
export const SUJETS = [
  { id: 'nlp', fr: 'NLP', en: 'NLP' },
  { id: 'llm', fr: 'LLM', en: 'LLMs' },
  { id: 'computer-vision', fr: 'Vision par ordinateur', en: 'Computer vision' },
  { id: 'mlops', fr: 'MLOps', en: 'MLOps' },
  { id: 'robotique', fr: 'Robotique intelligente', en: 'Intelligent robotics' },
  { id: 'simulation', fr: 'Simulation et calcul scientifique', en: 'Simulation and scientific computing' },
] as const satisfies readonly { id: string; fr: string; en: string }[];

export type SujetId = (typeof SUJETS)[number]['id'];

export const IDS_SUJETS = SUJETS.map((s) => s.id) as [SujetId, ...SujetId[]];

/** Libellé d'un sujet dans la langue demandée. */
export function libelleSujet(id: SujetId, langue: Langue): string {
  return SUJETS.find((s) => s.id === id)![langue];
}
