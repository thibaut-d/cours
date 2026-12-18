# Repères scientifiques de l’atlas · 18 décembre 2026

Sélection de publications originales. Les dates arXiv sont celles de la première version. Les résultats d’un banc d’essai ne fondent aucune hiérarchie universelle. Les exemples d’inspection et leurs poids sont construits pour vérifier les calculs.

## Décisions pour les trois premiers chapitres

- [Rumelhart, Hinton et Williams, 1986](https://www.nature.com/articles/323533a0) étudient la formation de représentations internes par propagation du gradient. Distinguer le calcul du gradient de son utilisation par l’optimiseur. Le MLP de l’exemple utilise des ReLU modernes.
- [LeCun et al., 1989](https://papers.nips.cc/paper/1989/hash/53c3bce66e43be4f209556518c2fcb54-Abstract.html) contraignent la connectivité pour lire des chiffres. [Araujo et al., 2019](https://distill.pub/2019/computing-receptive-fields/) permettent de contrôler le champ récepteur. Préciser la convention de corrélation croisée de Conv2d.
- [Bahdanau et al., 2014](https://arxiv.org/abs/1409.0473) alignent sortie et source. [Vaswani et al., 2017, § 3 et tableau 1](https://arxiv.org/abs/1706.03762) donnent la normalisation des scores, les têtes et le bloc. [FlashAttention](https://arxiv.org/abs/2205.14135) justifie de distinguer nombre de paires et mémoire matérialisée. [GQA](https://arxiv.org/abs/2305.13245) partage les clés et valeurs.
- Contrats PyTorch vérifiés dans la documentation de [Linear](https://docs.pytorch.org/docs/2.16/generated/torch.nn.Linear.html), [Conv2d](https://docs.pytorch.org/docs/2.16/generated/torch.nn.Conv2d.html), [SDPA](https://docs.pytorch.org/docs/2.16/generated/torch.nn.functional.scaled_dot_product_attention.html) et [TransformerEncoderLayer](https://docs.pytorch.org/docs/2.16/generated/torch.nn.TransformerEncoderLayer.html).

## Pistes documentées pour les lots suivants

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

Étendre cette recherche avant la rédaction de chaque lot, notamment pour l’audio, les modèles historiques et les études de cas. Les notices servent de points d’entrée, sans méta-analyse des performances.
