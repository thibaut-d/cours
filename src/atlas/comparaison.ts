import type { Paire } from './reperes';
type Critere = [string[], Paire, Paire, Paire];
const groupes: Critere[] = [
  [
    ['MLP', 'Perceptron', 'RBF', 'KAN', 'Linear probing'],
    ['Vecteur de d mesures', 'Vector of d measurements'],
    [
      'Une couche dense de largeur h coûte dh produits et dh poids hors biais. Pour une base radiale, compte aussi les centres.',
      'A dense layer of width h uses dh products and dh weights before biases. For radial bases also count centres.',
    ],
    [
      'Mesures de taille fixe. Compare aux arbres sur un lot inédit et contrôle l’effet des unités.',
      'Fixed features. Compare against trees on an unseen batch and check sensitivity to units.',
    ],
  ],
  [
    [
      'CNN',
      'LeNet',
      'AlexNet',
      'VGG',
      'ResNet',
      'DenseNet',
      'Inception',
      'MobileNet',
      'EfficientNet',
      'ConvNeXt',
      'Dilation',
      'Group convolution',
    ],
    ['Image ou grille', 'Image or grid'],
    [
      'Une convolution dense k × k de C à D canaux coûte HWk²CD produits pour H × W sorties. Divise par le nombre de groupes pour une convolution groupée. Les positions sont parallèles.',
      'A dense k × k convolution from C to D channels uses HWk²CD products for H × W positions. Divide by the group count for grouped convolution. Positions run in parallel.',
    ],
    [
      'Mesure la mémoire des cartes et le rappel des petits défauts après réduction de résolution.',
      'Measure feature memory and small-defect recall after downsampling.',
    ],
  ],
  [
    ['RNN', 'LSTM', 'GRU', 'Reservoir Computing', 'Liquid Time-Constant', 'Seq2Seq'],
    ['Mesures ordonnées', 'Ordered observations'],
    [
      'Une récurrence dense de largeur d prend O(nd²) sur n pas à largeur fixe par entrée d. État O(d) pour une couche simple en flux. Les pas se suivent.',
      'A width d dense recurrence takes O(nd²) over n steps with input width d. A simple streaming layer holds O(d) state. Steps depend on previous steps.',
    ],
    [
      'Décale le signal utile vers le passé. Mesure combien de pas la décision reste correcte.',
      'Move the cue further back. Measure how long decisions stay correct.',
    ],
  ],
  [
    ['Transformer', 'Attention', 'ViT', 'FlashAttention', 'Causal decoder', 'Local attention', 'GQA', 'RoPE'],
    ['Suite de n jetons de largeur d', 'Sequence of n tokens of width d'],
    [
      'Référence dense par couche, O(n²d + nd²). Les scores complets occupent O(n²) par tête si matérialisés. Les requêtes connues se calculent en parallèle.',
      'Dense baseline per layer, O(n²d + nd²). Full scores take O(n²) per head when materialised. Known queries run in parallel.',
    ],
    [
      'Compare temps du premier jeton et temps des suivants. Double n. Distingue fenêtre locale, cache KV et calcul par blocs.',
      'Compare time to first token with later tokens. Double n. Separate local windows, KV caching and tiled computation.',
    ],
  ],
  [
    ['S4', 'Mamba', 'Mamba-2', 'Mamba-3', 'Gated DeltaNet', 'Jamba'],
    ['Flux à état récurrent', 'Recurrent stream'],
    [
      'À taille d’état fixe, la partie récurrente lit n pas en O(n). L’état en flux est indépendant de n. Un balayage peut paralléliser l’entraînement. Chiffre séparément les couches d’attention hybrides.',
      'For fixed state size the recurrence reads n steps in O(n). Streaming state is independent of n. A scan can parallelise training. Account separately for hybrid attention layers.',
    ],
    [
      'Teste une impulsion noyée dans le bruit puis la restitution exacte de deux événements éloignés.',
      'Test a pulse in noise and then exact recall of two distant events.',
    ],
  ],
  [
    ['GNN', 'GCN', 'GraphSAGE', 'GAT', 'EGNN', 'MeshGraphNets', 'HGNN', 'Graph Transformer'],
    ['Sommets et relations', 'Nodes and relations'],
    [
      'Une somme locale de vecteurs de taille d sur E arêtes coûte O(Ed), hors projections. Attention globale sur n sommets, O(n²d) pour les scores.',
      'Local summation of d-wide vectors over E edges costs O(Ed), excluding projections. Global attention on n nodes uses O(n²d) for scores.',
    ],
    [
      'Vérifie les sommets isolés et les sommets à très fort degré. Mesure la taille des voisinages réellement chargés.',
      'Check isolated and high-degree nodes. Measure neighbourhoods actually loaded.',
    ],
  ],
  [
    ['YOLO', 'Faster R-CNN', 'DETR', 'U-Net', 'Mask R-CNN', 'DeepLab', 'SAM'],
    ['Image et annotations spatiales', 'Image and spatial labels'],
    [
      'Compte séparément extraction, propositions et masques. Un masque pleine résolution conserve HW valeurs. Plusieurs objets peuvent multiplier ce coût.',
      'Count feature extraction, proposals and masks separately. One full-resolution mask holds HW values. Multiple objects can multiply this cost.',
    ],
    [
      'Mesure la latence complète et le rappel des petits objets. Pour une prise, contrôle aussi les contours.',
      'Measure end-to-end latency and small-object recall. For grasping check boundaries too.',
    ],
  ],
  [
    ['DDPM', 'DDIM', 'Latent Diffusion', 'DiT', 'Flow Matching', 'Rectified Flow', 'Diffusion Policy', 'π0'],
    ['Échantillon bruité ou état initial', 'Noisy sample or initial state'],
    [
      'Pour S évaluations successives de coût F, compte SF. La mémoire d’inférence dépend surtout de la taille du réseau et de son état courant.',
      'For S successive evaluations of cost F count SF. Inference memory mostly depends on network size and current state.',
    ],
    [
      'À budget de temps identique, varie le nombre de pas. Mesure qualité, diversité et erreurs rares.',
      'At fixed time budget vary step count. Measure quality, diversity and rare errors.',
    ],
  ],
  [
    [
      'OpenVLA',
      'World Action Model',
      'PlaNet',
      'DreamerV3',
      'Dreamer 4',
      'World Models',
      'V-JEPA 2-AC',
      'LeWorldModel',
      'H-JEPA',
      'Genie 4',
    ],
    ['Observations et commandes', 'Observations and commands'],
    [
      'Pour une planification explicite de P plans de H pas, compte PH transitions. Les plans sont parallélisables. Pour une politique directe, mesure le coût par décision.',
      'Explicit planning with P plans of H steps uses PH transitions. Plans can run in parallel. For a direct policy measure cost per decision.',
    ],
    [
      'Mêmes départs et perturbations. Compare réussite, collisions et délai après chaque nouvelle observation.',
      'Use matched starts and perturbations. Compare success, collisions and latency after each new observation.',
    ],
  ],
  [
    ['TabTransformer', 'FT-Transformer', 'TabPFN'],
    ['Table de mesures', 'Table of measurements'],
    [
      'Une attention sur C champs de largeur d coûte O(C²d) par ligne pour les scores. Si le réseau lit aussi le contexte, mesure le coût quand le nombre de lignes double.',
      'Attention over C fields of width d costs O(C²d) per row for scores. If context is used too measure cost when rows double.',
    ],
    [
      'Compare aux arbres avec les mêmes catégories inconnues et sans information postérieure au verdict.',
      'Compare against trees with the same unknown categories and no post-outcome features.',
    ],
  ],
  [
    ['TCN', 'WaveNet', 'PatchTST', 'Chronos', 'TimesFM', 'Chronos-2', 'Conformer', 'STFT'],
    ['Signal échantillonné', 'Sampled signal'],
    [
      'Pour n segments de dimension d, une attention dense prend O(n²d) pour les scores. Un filtre à k coefficients sur N valeurs coûte O(Nk) en calcul direct.',
      'For n segments of dimension d dense attention uses O(n²d) for scores. Direct filtering with k coefficients over N values costs O(Nk).',
    ],
    [
      'Mesure le délai de mise en tampon et la qualité au même horizon. Masque les données indisponibles en direct.',
      'Measure buffering delay and quality at the same horizon. Mask inputs unavailable online.',
    ],
  ],
  [
    [
      'DINO',
      'SimCLR',
      'CLIP',
      'Dual encoder',
      'Siamese',
      'MAE',
      'I-JEPA',
      'V-JEPA 2',
      'V-JEPA 2.1',
      'Autoencoder',
      'VAE',
      'VQ-VAE',
    ],
    ['Exemples à représenter', 'Examples to encode'],
    [
      'Stocker N codes de largeur d prend Nd valeurs. Une recherche exhaustive en lit autant par requête. Distingue ce coût de celui de l’encodeur.',
      'N codes of width d require Nd values. Exact search reads that many per query. Separate this cost from encoding.',
    ],
    [
      'Gèle les codes puis entraîne une petite sonde. Vérifie que le détail utile survit au changement de vue.',
      'Freeze codes and train a small probe. Check whether the useful detail survives a view change.',
    ],
  ],
  [
    ['PINN', 'DeepONet', 'FNO', 'Neural ODE'],
    ['Conditions physiques', 'Physical conditions'],
    [
      'Pour N points et S évaluations, compte les appels réseau, les dérivées et le stockage des champs séparément. Amortis l’apprentissage sur les essais.',
      'For N points and S evaluations count network calls, derivatives and field storage separately. Amortise training over trials.',
    ],
    [
      'Teste une nouvelle condition aux limites face au solveur. Mesure l’erreur maximale et les lois de conservation.',
      'Test an unseen boundary condition against the solver. Measure maximum error and conservation laws.',
    ],
  ],
  [
    ['Flamingo', 'LLaVA', 'Gated fusion'],
    ['Texte et observations visuelles', 'Text and visual observations'],
    [
      'Avec T mots et R régions, la lecture croisée utilise TR scores par tête. La concaténation donne une matrice carrée de côté T + R avant masque.',
      'With T words and R regions cross-attention uses TR scores per head. Concatenation gives a square matrix of side T + R before masking.',
    ],
    [
      'Remplace la photo à question fixe. Mesure la précision et la mémoire quand la résolution double.',
      'Change the image for a fixed question. Measure accuracy and memory when resolution doubles.',
    ],
  ],
  [
    ['Swin'],
    ['Tuiles d’image', 'Image patches'],
    [
      'Pour n tuiles et w tuiles par fenêtre, compte nw scores par tête. Les fenêtres se traitent en parallèle.',
      'For n patches and w patches per window count nw scores per head. Windows run in parallel.',
    ],
    [
      'Teste un objet qui traverse la frontière de deux fenêtres. Compare les couches avec et sans décalage.',
      'Test an object crossing a window boundary. Compare layers with and without shifting.',
    ],
  ],
  [
    ['GAN', 'cGAN', 'WGAN', 'PixelCNN', 'Normalizing Flow'],
    ['Exemples à générer', 'Examples to generate'],
    [
      'Compte les appels successifs pour un échantillon. PixelCNN génère les positions dans l’ordre. Un générateur GAN classique fait une passe. Pour un flot, mesure le coût de l’inversion.',
      'Count successive calls per sample. PixelCNN generates positions in order. A standard GAN generator runs once. For a flow measure inversion cost.',
    ],
    [
      'Mesure la diversité à condition fixée et le temps par exemple, à résolution égale.',
      'Measure diversity at fixed condition and time per sample at matching resolution.',
    ],
  ],
  [
    ['NeRF', 'PointNet'],
    ['Scène en trois dimensions', '3D scene'],
    [
      'Compter les points traités. Pour un rendu NeRF classique, multiplie rayons et échantillons par rayon. PointNet partage le même calcul entre points.',
      'Count processed points. For standard NeRF rendering multiply rays by samples per ray. PointNet shares computation across points.',
    ],
    [
      'Garde des angles ou nuages inédits. Distingue qualité du rendu et précision géométrique.',
      'Hold out views or point clouds. Separate rendering quality and geometry accuracy.',
    ],
  ],
  [
    ['Neural Turing Machine', 'Hopfield', 'Boltzmann', 'RBM', 'DBN', 'SNN', 'Capsule Networks'],
    ['États et interactions', 'States and interactions'],
    [
      'Compte les connexions actives à chaque mise à jour et les tours successifs. Une interaction dense entre n unités peut coûter O(n²) par tour.',
      'Count active connections per update and successive rounds. Dense interaction between n units can cost O(n²) per round.',
    ],
    [
      'Change un seul signe ou une seule entrée. Vérifie la stabilité de la sortie et le délai de convergence.',
      'Change one sign or input. Check output stability and time to convergence.',
    ],
  ],
  [
    ['MoE'],
    ['Jetons à router', 'Tokens to route'],
    [
      'Sur E experts, k actifs par jeton limitent le calcul mais le système stocke les E jeux de poids.',
      'Among E experts, k active per token limit compute but all E weight sets are stored.',
    ],
    [
      'Mesure le déséquilibre de charge et le coût de communication aux pics de trafic.',
      'Measure load imbalance and communication at peak traffic.',
    ],
  ],
  [
    ['Adam', 'SGD + momentum', 'AdamW', 'He initialization', 'Gradient propagation', 'LoRA'],
    ['Poids et gradients', 'Weights and gradients'],
    [
      'Pour P poids entraînables, compte P gradients et les états de l’optimiseur. Adam conserve deux moments par poids. Distingue ces états des activations.',
      'For P trainable weights count P gradients and optimiser states. Adam stores two moments per weight. Separate these states from activations.',
    ],
    [
      'Garde données et budget fixes. Compare les pertes de validation et les normes des gradients sur plusieurs initialisations.',
      'Fix data and budget. Compare validation loss and gradient norms across initialisations.',
    ],
  ],
  [
    [
      'Supervised learning',
      'Masked prediction',
      'Policy gradient',
      'Distillation',
      'Generalization gap',
      'Calibration',
    ],
    ['Cibles et prédictions', 'Targets and predictions'],
    [
      'Le coût dépend du réseau. Compte séparément annotations, calcul de l’enseignant et interactions avec l’environnement selon le signal choisi.',
      'Cost depends on the network. Count labels, teacher inference and environment interactions separately as appropriate.',
    ],
    [
      'À architecture identique, évalue sur des données indépendantes et contrôle les sous-groupes rares.',
      'Keep the architecture fixed, evaluate on independent data and inspect rare groups.',
    ],
  ],
  [
    ['BatchNorm', 'LayerNorm', 'Dropout', 'RMSNorm', 'SwiGLU'],
    ['Activations', 'Activations'],
    [
      'Les opérations élémentaires parcourent les activations. Compte en plus les réductions par groupe et les éventuelles projections apprises.',
      'Elementwise operations traverse activations. Add group reductions and any learned projections.',
    ],
    [
      'Compare entraînement et inférence avec un lot de taille 1 puis un grand lot.',
      'Compare training and inference with batch size 1 and then a large batch.',
    ],
  ],
  [
    [
      'Quantization',
      'Pruning',
      'Activation memory',
      'Latency',
      'Data parallelism',
      'Latency budget',
      'Tensor parallelism',
      'Compute scaling',
    ],
    ['Charge et ressources', 'Workload and resources'],
    [
      'P poids sur b bits occupent Pb/8 octets bruts. Ajoute activations, métadonnées et transferts. Le temps dépend du matériel et de la taille des lots.',
      'P weights at b bits use Pb/8 raw bytes. Add activations, metadata and transfers. Time depends on hardware and batch size.',
    ],
    [
      'Mesure le pic de mémoire et le 99ᵉ centile du délai à qualité fixée sur le matériel cible.',
      'Measure peak memory and 99th percentile latency at fixed quality on the target device.',
    ],
  ],
];
export function criteres(nom: string, langue: 0 | 1) {
  const groupe = groupes.find(([noms]) => noms.includes(nom));
  if (!groupe) throw new Error('Repère sans critères de comparaison ' + nom);
  const [, donnees, cout, controle] = groupe;
  if (nom === 'ViT') return {
    donnees: langue === 0 ? 'Image découpée en n tuiles' : 'Image split into n patches',
    cout: cout[langue],
    controle: langue === 0 ? 'Double la résolution à taille de tuile fixe. Mesure le délai par image et le rappel des petits défauts.' : 'Double resolution at fixed patch size. Measure time per image and small-defect recall.',
  };
  return { donnees: donnees[langue], cout: cout[langue], controle: controle[langue] };
}
