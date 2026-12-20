# Repères scientifiques de l’atlas · 18 décembre 2026

Sélection de publications originales. Les dates arXiv sont celles de la première version. Les résultats d’un banc d’essai ne fondent aucune hiérarchie universelle. Les exemples d’inspection et leurs poids sont construits pour vérifier les calculs.

## Décisions pour les trois premiers chapitres

- [Rumelhart, Hinton et Williams, 1986](https://www.nature.com/articles/323533a0) étudient la formation de représentations internes par propagation du gradient. Distinguer le calcul du gradient de son utilisation par l’optimiseur. Le MLP de l’exemple utilise des ReLU modernes.
- [LeCun et al., 1989](https://papers.nips.cc/paper/1989/hash/53c3bce66e43be4f209556518c2fcb54-Abstract.html) contraignent la connectivité pour lire des chiffres. [Araujo et al., 2019](https://distill.pub/2019/computing-receptive-fields/) permettent de contrôler le champ récepteur. Préciser la convention de corrélation croisée de Conv2d.
- [Bahdanau et al., 2014](https://arxiv.org/abs/1409.0473) alignent sortie et source. [Vaswani et al., 2017, § 3 et tableau 1](https://arxiv.org/abs/1706.03762) donnent la normalisation des scores, les têtes et le bloc. [FlashAttention](https://arxiv.org/abs/2205.14135) justifie de distinguer nombre de paires et mémoire matérialisée. [GQA](https://arxiv.org/abs/2305.13245) partage les clés et valeurs.
- Contrats PyTorch vérifiés dans la documentation de [Linear](https://docs.pytorch.org/docs/2.16/generated/torch.nn.Linear.html), [Conv2d](https://docs.pytorch.org/docs/2.16/generated/torch.nn.Conv2d.html), [SDPA](https://docs.pytorch.org/docs/2.16/generated/torch.nn.functional.scaled_dot_product_attention.html) et [TransformerEncoderLayer](https://docs.pytorch.org/docs/2.16/generated/torch.nn.TransformerEncoderLayer.html).

## Filiations et méthodes

| Question | Publications et portée |
| --- | --- |
| Que paramètre une liaison ? | [KAN](https://arxiv.org/abs/2404.19756) apprend des fonctions univariées sur les arêtes. Comparer à budget et protocole égaux. |
| Comment augmenter la profondeur ? | [VGG](https://arxiv.org/abs/1409.1556), [Inception](https://arxiv.org/abs/1409.4842), [ResNet](https://arxiv.org/abs/1512.03385), [DenseNet](https://arxiv.org/abs/1608.06993). Séparer empilement, branches, addition et concaténation. |
| Où dépenser le budget en vision ? | [MobileNet](https://arxiv.org/abs/1704.04861), [EfficientNet](https://arxiv.org/abs/1905.11946), [ViT](https://arxiv.org/abs/2010.11929), [Swin](https://arxiv.org/abs/2103.14030), [ConvNeXt](https://arxiv.org/abs/2201.03545). Isoler l’effet des recettes d’entraînement. |
| Quelle mémoire garder ? | [LSTM](https://pubmed.ncbi.nlm.nih.gov/9377276/), [porte d’oubli](https://pubmed.ncbi.nlm.nih.gov/11032042/), [GRU](https://arxiv.org/abs/1406.1078), [Seq2Seq](https://arxiv.org/abs/1409.3215). La porte d’oubli est postérieure à la cellule initiale. |
| Comment traiter un long signal ? | [S4](https://arxiv.org/abs/2111.00396), [Mamba](https://arxiv.org/abs/2312.00752), [dualité structurée](https://arxiv.org/abs/2405.21060), [Gated DeltaNet](https://arxiv.org/abs/2412.06464), [Mamba-3, ICLR 2026](https://arxiv.org/abs/2603.15569). Étudier discrétisation, état complexe et plusieurs entrées et sorties. Mesurer la latence effective. |
| Comment combiner des blocs ? | [MoE](https://arxiv.org/abs/1701.06538) et [Jamba](https://arxiv.org/abs/2403.19887). Distinguer routage par jeton et alternance de couches. |
| Qui peut échanger un message ? | [GCN](https://arxiv.org/abs/1609.02907), [GraphSAGE](https://arxiv.org/abs/1706.02216), [GAT](https://arxiv.org/abs/1710.10903), [Graphormer](https://arxiv.org/abs/2106.05234). Séparer échantillonnage, pondération et codage structurel. |
| Que prédire sans annotation ? | [VAE](https://arxiv.org/abs/1312.6114), [VQ-VAE](https://arxiv.org/abs/1711.00937), [MAE](https://arxiv.org/abs/2111.06377), [SimCLR](https://arxiv.org/abs/2002.05709), [CLIP](https://arxiv.org/abs/2103.00020), [I-JEPA](https://arxiv.org/abs/2301.08243), [V-JEPA 2](https://arxiv.org/abs/2506.09985). Comparer reconstruction, alignement et prédiction dans un espace appris. |
| Quel chemin de génération ? | [GAN](https://arxiv.org/abs/1406.2661), [DDPM](https://arxiv.org/abs/2006.11239), [DDIM](https://arxiv.org/abs/2010.02502), [diffusion latente](https://arxiv.org/abs/2112.10752), [DiT](https://arxiv.org/abs/2212.09748), [Flow Matching](https://arxiv.org/abs/2210.02747). Séparer réseau, objectif et échantillonneur. |
| Quelle structure de sortie ? | [YOLO](https://arxiv.org/abs/1506.02640), [DETR](https://arxiv.org/abs/2005.12872), [U-Net](https://arxiv.org/abs/1505.04597), [PointNet](https://arxiv.org/abs/1612.00593), [Neural ODE](https://arxiv.org/abs/1806.07366), [FNO](https://arxiv.org/abs/2010.08895). Les objets prédits sont des ensembles, des grilles, des trajectoires ou des fonctions. |

## Compléments du parcours

Les deux versions donnent les mêmes références au niveau des cartes. Les dates correspondent aux articles retenus. Les démonstrations n’utilisent ni poids publiés ni mesures de performance extraites de ces articles.

| Lecture | Question à vérifier |
| --- | --- |
| [Perceptron](https://pubmed.ncbi.nlm.nih.gov/13602029/), [RBF](https://sci2s.ugr.es/keel/pdf/algorithm/articulo/1988-Broomhead-CS.pdf), [Adam](https://arxiv.org/abs/1412.6980) | La forme de la région de décision vient-elle du modèle ou de l’optimiseur ? |
| [LeNet](https://bottou.org/papers/lecun-98h), [AlexNet](https://proceedings.neurips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html), [ResNeXt](https://arxiv.org/abs/1611.05431) | Comparer résolution, effet d’un maximum et groupes de canaux. |
| [Seq2Seq](https://arxiv.org/abs/1409.3215), [alignement](https://arxiv.org/abs/1409.0473), [FlashAttention](https://arxiv.org/abs/2205.14135) | Distinguer résumé, consultation et stratégie mémoire. |
| [Graphes de messages](https://arxiv.org/abs/1704.01212), [hypergraphes](https://arxiv.org/abs/1809.09401), [réseaux équivariants](https://arxiv.org/abs/2102.09844) | Que doit changer une permutation ou une rotation ? |
| [Siamois](https://proceedings.neurips.cc/paper_files/paper/1993/hash/288cc0ff022877bd3df94bc9360b9c5d-Abstract.html), [cGAN](https://arxiv.org/abs/1411.1784), [WGAN](https://arxiv.org/abs/1701.07875), [flots](https://arxiv.org/abs/1505.05770) | Séparer partage des paramètres, conditionnement, fonction critique et changement de variables. |
| [Mask R-CNN](https://arxiv.org/abs/1703.06870), [SAM](https://arxiv.org/abs/2304.02643), [SAM 3](https://arxiv.org/abs/2511.16719), [NeRF](https://arxiv.org/abs/2003.08934) | Distinguer masque par instance, guidage spatial, recherche de concepts et synthèse de vues. La carte SAM porte sur le modèle de 2023. |
| [TCN](https://arxiv.org/abs/1803.01271), [PatchTST](https://arxiv.org/abs/2211.14730), [WaveNet](https://arxiv.org/abs/1609.03499), [Conformer](https://arxiv.org/abs/2005.08100) | Vérifier les observations disponibles à la date de sortie, y compris le fenêtrage du signal. |
| [PINN](https://arxiv.org/abs/1711.10561), [DeepONet](https://arxiv.org/abs/1910.03193), [MeshGraphNets](https://arxiv.org/abs/2010.03409) | Apprendre une solution ou une transformation entre fonctions. Contrôler le changement de grille. |
| [Hopfield](https://pubmed.ncbi.nlm.nih.gov/6953413/), [Boltzmann](https://www.sciencedirect.com/science/article/pii/S0364021385800124), [DBN](https://pubmed.ncbi.nlm.nih.gov/16764513/), [réseaux liquides](https://arxiv.org/abs/2006.04439), [capsules](https://arxiv.org/abs/1710.09829) | Comparer énergie, tirage stochastique, constante de temps et accord de vecteurs. |
| [Normalisation par lot](https://arxiv.org/abs/1502.03167), [par couche](https://arxiv.org/abs/1607.06450), [distillation](https://arxiv.org/abs/1503.02531), [quantification](https://arxiv.org/abs/1712.05877), [MLPerf](https://arxiv.org/abs/1911.02549) | Délimiter les axes normalisés et distinguer coûts théoriques, temps par requête et débit. |

## Six études de cas simulées

Les publications motivent les mécanismes et les tâches. Les valeurs des capteurs, rangs et chronométrages sont fictifs. L’exercice documentaire médical classe des liens à vérifier, sans prédiction clinique.

- [PatchCore](https://arxiv.org/abs/2106.08265) pour une banque de régions normales et [inspection de chaussées](https://arxiv.org/abs/1801.09454) pour des dommages localisés.
- [PrimeKG](https://www.nature.com/articles/s41597-023-01960-3) pour la structure documentaire, [DistMult](https://arxiv.org/abs/1412.6575) pour le score bilinéaire.
- [Durée de vie restante](https://arxiv.org/abs/2104.05049) pour le temps utile avant une panne. Le scénario de préavis ne reprend pas une métrique publiée.
- [FNO](https://arxiv.org/abs/2010.08895) pour amortir des simulations répétées et [DPR](https://arxiv.org/abs/2004.04906) pour la recherche de passages par deux encodeurs.

## Modèles du monde · lecture du 19 décembre 2026

- [World Models](https://arxiv.org/abs/1803.10122) sépare l’encodeur, la mémoire prédictive et le contrôleur. [PlaNet](https://arxiv.org/abs/1811.04551) compare des commandes dans un état latent et observe à nouveau après la première action. Les dates de la frise correspondent aux premières prépublications.
- [DreamerV3](https://arxiv.org/abs/2301.04104) apprend le comportement à partir de trajectoires imaginées. [Dreamer 4](https://arxiv.org/abs/2509.24527) apprend une dynamique vidéo avec un Transformer et le « shortcut forcing ». Les exemples isolent l’actualisation d’une récompense et le nombre de mises à jour.
- [V-JEPA 2 et 2-AC](https://arxiv.org/html/2506.09985v1) distinguent la représentation vidéo, l’adaptation aux actions et la planification. La figure 7 précise la distance L1. La carte emploie une autre distance, quadratique, sur deux coordonnées. [V-JEPA 2.1](https://arxiv.org/abs/2603.14482) étend le signal aux régions visibles.
- [LeWorldModel](https://arxiv.org/abs/2603.19312) combine prédiction et régularisation des codes. Le calcul à deux valeurs illustre la variance, sans reproduire SIGReg. [H-JEPA](https://arxiv.org/abs/2610.06805) apprend plusieurs niveaux temporels. Le décompte binaire de candidats est un exemple construit.
- La [fiche technique de Genie 4](https://deepmind.google/models/model-cards/genie-4/) décrit la génération interactive. Le test du bloc masqué est une proposition pédagogique, sans résultat attribué au modèle.

La table et ses commandes sont fictives. Les deux règles de transition permettent d’isoler l’effet d’une dérive. Elles ne reproduisent ni une expérience publiée ni un entraînement de robot.

## 20 décembre 2026 · approfondissements

Les [cours de vision](https://cs231n.stanford.edu/2026/schedule.html) et [de modélisation du langage](https://cs336.stanford.edu/) de Stanford ont servi à comparer les prérequis et la profondeur attendue. Les détails et dates sont tirés des références scientifiques des deux fiches, avec l’année de première prépublication pour arXiv.

- Pour distinguer [écart de généralisation](https://arxiv.org/abs/1912.02178), [calibration](https://proceedings.mlr.press/v70/guo17a.html) et [changement de distribution](https://arxiv.org/abs/1906.02530), conserver séparément erreurs en apprentissage, erreurs sur une nouvelle livraison et confiance annoncée.
- Pour les gradients, comparer l’initialisation de [Xavier](https://proceedings.mlr.press/v9/glorot10a.html) et [He](https://arxiv.org/abs/1502.01852), puis isoler la décroissance de [AdamW](https://arxiv.org/abs/1711.05101).
- [RoPE](https://arxiv.org/abs/2104.09864), [GQA](https://arxiv.org/abs/2305.13245), [RMSNorm](https://arxiv.org/abs/1910.07467) et [SwiGLU](https://arxiv.org/abs/2002.05202) interviennent à des endroits différents. Séparer lecture des positions, cache KV, normalisation et porte. La comparaison de coûts s’appuie aussi sur [Megatron-LM](https://arxiv.org/abs/1909.08053) et [Chinchilla](https://arxiv.org/abs/2203.15556).
- [DINOv3](https://arxiv.org/abs/2508.10104) et [LoRA](https://arxiv.org/abs/2106.09685) permettent de distinguer représentation initiale et adaptation. Le témoin à deux comptes du chapitre 27 est indépendant de [TabPFN](https://arxiv.org/abs/2207.01848) et du [rapport 3.5](https://arxiv.org/abs/2609.17895).
- Pour les séries, comparer le découpage de [TimesFM](https://arxiv.org/abs/2310.10688) au partage entre séries de [Chronos-2](https://arxiv.org/abs/2510.15821). Pour la multimodalité, distinguer la lecture croisée de [Flamingo](https://arxiv.org/abs/2204.14198) et la projection de [LLaVA](https://arxiv.org/abs/2304.08485).
- [OpenVLA](https://arxiv.org/abs/2406.09246) prédit des jetons d’action. [Diffusion Policy](https://arxiv.org/abs/2303.04137) et [π₀](https://arxiv.org/abs/2410.24164) construisent des suites de commandes. Les études de 2026 sur les [limites de la planification](https://arxiv.org/abs/2609.39235) et [l’évaluation en boucle fermée](https://arxiv.org/abs/2609.29669) motivent le contrôle après exécution. Le comparatif du chapitre 30 n’attribue aucune supériorité générale à une famille.
