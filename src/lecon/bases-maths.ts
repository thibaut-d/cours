import type { Langue } from '../lib/libelles';

// Leçons de maths utiles avant un cours appliqué du supérieur : le bloc « Avant de commencer » de la fiche.
// Une seule liste, pour ne pas répéter les renvois dans chaque `lecon.yaml` et sa traduction. N'y mettre que
// des notions dont le cours se sert vraiment, trois leçons au plus, dans l'ordre où les lire.
// `src/lecon/bases-maths.test.ts` vérifie que chaque leçon et chaque cours cités existent.

/** Leçons de maths, par nom de dossier, et ce qu'elles apportent au cours qui suit. */
export const BASES = {
  'fonctions-et-echelles': { fr: 'lire une exponentielle ou un logarithme', en: 'read an exponential or a logarithm' },
  'cercle-et-sinusoides': { fr: 'manier les angles, le cosinus et le sinus', en: 'work with angles, cosine and sine' },
  'vecteurs-matrices-systemes': { fr: 'calculer avec des vecteurs et des matrices', en: 'calculate with vectors and matrices' },
  'espaces-et-projections': { fr: 'projeter des données, comprendre le rang', en: 'project data, understand rank' },
  'nombres-complexes': { fr: 'voir un produit comme une rotation', en: 'see a product as a rotation' },
  'valeurs-propres': { fr: 'trouver les directions qu’une matrice conserve', en: 'find the directions a matrix keeps' },
  'deriver-et-integrer': { fr: 'mesurer comment un résultat change', en: 'measure how a result changes' },
  'plusieurs-variables': { fr: 'lire un gradient ou une jacobienne', en: 'read a gradient or a Jacobian' },
  'hasard-et-lois': { fr: 'comprendre variance, loi normale et formule de Bayes', en: 'understand variance, the normal distribution and Bayes’ rule' },
  'du-hasard-aux-donnees': { fr: 'lire une covariance ou un intervalle de confiance', en: 'read a covariance or a confidence interval' },
  'softmax-entropie-vraisemblance': { fr: 'passer d’un score à une probabilité, puis à une perte', en: 'go from a score to a probability, then to a loss' },
  'decider-etape-par-etape': { fr: 'comprendre état, politique, récompense et valeur', en: 'understand state, policy, reward and value' },
  'geometrie-affine-reperes': { fr: 'changer de repère, couper un plan par une droite', en: 'change frames, intersect a line with a plane' },
  'geometrie-projective': { fr: 'comprendre ce qu’une image garde de la scène', en: 'understand what an image keeps of the scene' },
  'moindres-carres-et-rang': { fr: 'ajuster un modèle à des mesures', en: 'fit a model to measurements' },
} as const satisfies Record<string, Record<Langue, string>>;

export type Base = keyof typeof BASES;

/** Cours appliqués, par nom de dossier, et les leçons de maths qui les préparent. */
export const BASES_DU_COURS: Record<string, readonly Base[]> = {
  // NLP, LLM et agents
  'nlp-words-to-numbers': ['fonctions-et-echelles', 'vecteurs-matrices-systemes'],
  'nlp-text-analysis': ['vecteurs-matrices-systemes', 'espaces-et-projections'],
  'nlp-architectures': ['vecteurs-matrices-systemes', 'plusieurs-variables', 'softmax-entropie-vraisemblance'],
  'nlp-llm-agents': ['softmax-entropie-vraisemblance'],
  'nlp-rag': ['vecteurs-matrices-systemes'],
  'nlp-real-project': ['vecteurs-matrices-systemes', 'softmax-entropie-vraisemblance'],
  'agents-specialises-dans-la-connaissance': ['fonctions-et-echelles', 'vecteurs-matrices-systemes'],
  // Réseaux de neurones et mesure
  'atlas-reseaux-neurones': ['vecteurs-matrices-systemes', 'plusieurs-variables', 'softmax-entropie-vraisemblance'],
  'maths-ia-reseaux-neurones': ['vecteurs-matrices-systemes', 'deriver-et-integrer', 'plusieurs-variables'],
  'metriques-ia': ['fonctions-et-echelles', 'hasard-et-lois', 'softmax-entropie-vraisemblance'],
  'probabilites-statistiques-decider': ['hasard-et-lois'],
  // Vision
  'vision-predictions': ['softmax-entropie-vraisemblance'],
  'vision-formation-image': ['hasard-et-lois'],
  'vision-architecture-cnn': ['deriver-et-integrer', 'plusieurs-variables', 'softmax-entropie-vraisemblance'],
  'vit-attention': ['vecteurs-matrices-systemes', 'softmax-entropie-vraisemblance'],
  'vit-transformer-block': ['vecteurs-matrices-systemes', 'plusieurs-variables'],
  'vit-vision-transformer': ['vecteurs-matrices-systemes', 'softmax-entropie-vraisemblance'],
  'vit-after-vit': ['vecteurs-matrices-systemes', 'softmax-entropie-vraisemblance'],
  'vision-generation-restauration': ['hasard-et-lois', 'softmax-entropie-vraisemblance'],
  'vision-detection-segmentation': ['softmax-entropie-vraisemblance'],
  'vision-evaluation': ['hasard-et-lois', 'softmax-entropie-vraisemblance'],
  'vision-lire-et-retrouver': ['vecteurs-matrices-systemes', 'softmax-entropie-vraisemblance'],
  'vision-suivi-video': ['vecteurs-matrices-systemes', 'hasard-et-lois'],
  'vision-camera-carte': ['geometrie-affine-reperes', 'geometrie-projective'],
  'vision-geometrie-camera': ['vecteurs-matrices-systemes', 'geometrie-affine-reperes', 'geometrie-projective'],
  'vision-profondeur-3d': ['hasard-et-lois', 'geometrie-affine-reperes', 'geometrie-projective'],
  'vision-reperes-et-mouvement': ['vecteurs-matrices-systemes', 'geometrie-projective'],
  'vision-sans-reseau': ['plusieurs-variables', 'moindres-carres-et-rang'],
  'vision-tolerances-et-mesure': ['hasard-et-lois', 'du-hasard-aux-donnees'],
  'controle-visuel-incremental': ['vecteurs-matrices-systemes', 'du-hasard-aux-donnees'],
  // Robotique
  'reperes-et-poses': ['vecteurs-matrices-systemes', 'geometrie-affine-reperes'],
  'matrices-de-transformation': ['cercle-et-sinusoides', 'vecteurs-matrices-systemes'],
  'angles-euler-rpy': ['cercle-et-sinusoides', 'vecteurs-matrices-systemes'],
  quaternions: ['cercle-et-sinusoides', 'vecteurs-matrices-systemes', 'nombres-complexes'],
  'vecteur-de-rotation': ['vecteurs-matrices-systemes', 'valeurs-propres'],
  'modele-geometrique-direct': ['cercle-et-sinusoides', 'vecteurs-matrices-systemes'],
  'pilotage-articulaire-ou-cartesien': ['vecteurs-matrices-systemes', 'plusieurs-variables'],
  'cinematique-inverse-six-axes': ['cercle-et-sinusoides', 'vecteurs-matrices-systemes'],
  'cinematique-inverse-redondante': ['plusieurs-variables', 'espaces-et-projections', 'moindres-carres-et-rang'],
  'capteurs-et-perception': ['geometrie-affine-reperes', 'geometrie-projective'],
  'localisation-et-navigation': ['hasard-et-lois', 'du-hasard-aux-donnees'],
  'robots-qui-apprennent': ['decider-etape-par-etape'],
  'apprentissage-par-renforcement': ['softmax-entropie-vraisemblance', 'decider-etape-par-etape'],
  'simuler-avant-d-agir': ['decider-etape-par-etape'],
  'modeles-du-monde': ['hasard-et-lois', 'decider-etape-par-etape'],
  'dynamique-et-commande-en-effort': ['vecteurs-matrices-systemes', 'plusieurs-variables'],
};
