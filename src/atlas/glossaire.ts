import type { Paire } from './reperes';

export const glossaire: Record<string, Paire> = {
  neurone: [
    'Unité qui combine des entrées pondérées et un biais, puis applique une fonction. Ici, un seuil transforme le score en décision.',
    'A unit combining weighted inputs with a bias and applying a function. Here a threshold turns the score into a decision.',
  ],
  relu: [
    'Fonction qui garde les valeurs positives et remplace les autres par zéro. Ici, elle isole un sens de l’écart.',
    'A function retaining positive values and replacing the rest with zero. Here it isolates one direction of disagreement.',
  ],
  mlp: [
    'Limite entre deux décisions. Ici, le score s vaut zéro sur la frontière. Les pièces de score positif partent au contrôle.',
    'The boundary between two decisions. Here the score s is zero on the boundary. Parts with positive scores go to inspection.',
  ],
  gradient: [
    'Calcul des dérivées de la perte en remontant les opérations du réseau. Ici, il indique comment le poids w influence l’erreur.',
    'Computing loss derivatives by tracing network operations backwards. Here it tells us how weight w affects the error.',
  ],
  noyau: [
    'Petit tableau de poids réutilisé à chaque position. Ici, les signes opposés comparent droite et gauche.',
    'A small array of weights reused at every position. Here opposite signs compare right and left.',
  ],
  cnn: [
    'Grille des réponses d’un filtre aux différentes positions. Le pic localise ici un bord de la pièce.',
    'A grid of filter responses across positions. Here a peak locates an edge on the part.',
  ],
  champ: [
    'Ensemble des entrées qui peuvent influencer une sortie donnée. Deux filtres successifs élargissent ici la zone observée.',
    'The inputs that can affect a particular output. Two successive filters expand the observed area here.',
  ],
  equivariance: [
    'Propriété d’un calcul dont la sortie se transforme avec l’entrée. Ici, un déplacement du bord déplace sa réponse.',
    'A property of a computation whose output transforms with the input. Here shifting an edge shifts its response.',
  ],
  projections: [
    'Trois rôles dans l’attention. La requête décrit ce que cherche une vue, la clé ce qui permet de la retrouver et la valeur ce qu’elle transmet.',
    'Three roles in attention. A query describes what a view seeks, a key how it can be found and a value what it passes on.',
  ],
  transformer: [
    'Moyenne des valeurs pondérée par la correspondance entre requête et clés. Les trois vues peuvent contribuer différemment.',
    'An average of values weighted by query–key matches. The three views can contribute differently.',
  ],
  bloc: [
    'Module qui échange de l’information entre jetons puis transforme chaque jeton séparément. Des additions conservent un chemin direct.',
    'A module that exchanges information between tokens and then transforms each token independently. Additions preserve a direct path.',
  ],
  masque: [
    'Contrainte qui interdit de consulter le futur. Ici, la première vue ne peut utiliser que sa propre valeur.',
    'A restriction preventing access to the future. Here the first view can use only its own value.',
  ],
};
