import type { Paire } from './reperes';
type Branche = [string, Paire, string, string, Paire];
// La seconde question affine la branche indiquée. Elle est repérée par le nom de la première proposition.
export const branches: Record<string, Branche> = {
  MLP: [
    'non',
    [
      'Les observations sont-elles toutes numériques et de taille fixe ?',
      'Are observations numeric and fixed in size?',
    ],
    'MLP',
    'FT-Transformer',
    [
      'Compare à une règle explicite et à des arbres sur des lots séparés.',
      'Compare with an explicit rule and trees on held-out batches.',
    ],
  ],
  'U-Net': [
    'oui',
    ['Faut-il distinguer deux pièces qui se touchent ?', 'Must touching parts be separated?'],
    'Mask R-CNN',
    'U-Net',
    ['Mesure les contours manqués sur les petits objets.', 'Measure missed boundaries on small objects.'],
  ],
  Mamba: [
    'oui',
    [
      'La tâche impose-t-elle de retrouver mot pour mot une ancienne entrée ?',
      'Does the task require verbatim recall of a past entry?',
    ],
    'Neural Turing Machine',
    'Mamba',
    [
      'Pour une restitution exacte, garde une archive indexée et vérifie le passage retrouvé. Une mémoire neuronale de taille fixe ne suffit pas pour un flux sans limite. Pour résumer le flux, compare aussi à une GRU.',
      'For exact recall keep an indexed archive and verify the retrieved passage. Fixed neural memory cannot retain an unbounded stream exactly. For summaries compare a GRU too.',
    ],
  ],
  GAT: [
    'oui',
    ['Le voisinage complet tient-il en mémoire ?', 'Does the whole neighbourhood fit in memory?'],
    'GAT',
    'GraphSAGE',
    [
      'Si tu échantillonnes comme GraphSAGE, ajoute une attention sur les voisins retenus pour apprendre leurs poids. Vérifie les voisins rares sur des nœuds inédits.',
      'If sampling as in GraphSAGE, apply attention to the sampled neighbours to learn their weights. Check rare neighbours on unseen nodes.',
    ],
  ],
  YOLO: [
    'non',
    ['Le délai de détection est-il la contrainte principale ?', 'Is detection latency the main constraint?'],
    'YOLO',
    'Faster R-CNN',
    [
      'Mesure le rappel des petites pièces et le délai complet sur la cible.',
      'Measure small-part recall and total delay on target hardware.',
    ],
  ],
  TCN: [
    'non',
    ['Des variables futures sont-elles connues à l’avance ?', 'Are future inputs known ahead of time?'],
    'Chronos-2',
    'TCN',
    [
      'Garde un test chronologique et le même horizon de prévision.',
      'Hold out later dates and keep the forecast horizon fixed.',
    ],
  ],
  PINN: [
    'non',
    ['As-tu des trajectoires sur un maillage irrégulier ?', 'Do you have trajectories on an irregular mesh?'],
    'MeshGraphNets',
    'PINN',
    [
      'Contrôle les conditions aux limites et compare au solveur. Un PINN suppose aussi une équation connue.',
      'Check boundary conditions and compare with the solver. A PINN also needs a known equation.',
    ],
  ],
  'V-JEPA 2-AC': [
    'non',
    [
      'Veux-tu produire directement une commande à partir de démonstrations annotées par des consignes ?',
      'Do you want to produce a command directly from instruction-labelled demonstrations?',
    ],
    'OpenVLA',
    'V-JEPA 2-AC',
    [
      'Vérifie que les données couvrent les commandes. Compare le taux de réussite après exécution des gestes.',
      'Check that the data cover the commands. Compare success rates after executing moves.',
    ],
  ],
  MAE: [
    'non',
    [
      'Veux-tu retrouver des pièces similaires sans reconstruire les pixels ?',
      'Do you need similar parts without reconstructing pixels?',
    ],
    'DINO',
    'MAE',
    [
      'Évalue sur des défauts localisés avec un petit lot annoté indépendant.',
      'Evaluate local defects on a small independent labelled batch.',
    ],
  ],
  'Gated fusion': [
    'non',
    ['Le système doit-il produire une réponse en texte libre ?', 'Must the system generate free text?'],
    'LLaVA',
    'Gated fusion',
    [
      'Remplace une seule modalité et vérifie que le résultat change pour la bonne raison.',
      'Replace one modality and check the result changes for the right reason.',
    ],
  ],
};
branches.Transformer = [
  'non',
  ['Faut-il prévoir des séries numériques par blocs ?', 'Are you forecasting numeric series in patches?'],
  'PatchTST',
  'Transformer',
  [
    'Compare la prévision à horizon fixé. Pour un texte, mesure plutôt le temps de réponse et le cache KV.',
    'Compare forecasts at a fixed horizon. For text measure response time and KV cache instead.',
  ],
];
