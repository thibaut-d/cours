# Sources et origine du cas

| Source | Contribution au cours |
| --- | --- |
| [Roth et al., Towards Total Recall in Industrial Anomaly Detection, CVPR 2022](https://arxiv.org/abs/2106.08265) | Descripteurs locaux, couches intermédiaires, coreset, distance à la banque normale, score image et localisation. |
| [Implémentation de référence de PatchCore](https://github.com/amazon-science/patchcore-inspection) | Préparation de la mémoire, recherche des voisins, évaluation sur images. |
| [Anomalib, implémentation de PatchCore](https://anomalib.readthedocs.io/en/latest/markdown/guides/reference/models/image/patchcore.html) | Autre implémentation du détecteur, pour suivre les entrées et les sorties du modèle. |
| [Documentation scikit-learn sur les plus proches voisins](https://scikit-learn.org/stable/modules/neighbors.html) | Distances, classification par voisinage et vote pondéré. |
| [Redmon et al., You Only Look Once, CVPR 2016](https://arxiv.org/abs/1506.02640) | Principe du détecteur supervisé qui prédit des boîtes et des catégories. La comparaison vise cet usage classique. |
| [MVTec AD, jeu de données des auteurs](https://www.mvtec.com/research-teaching/datasets/mvtec-ad) | Images normales d’apprentissage et références d’évaluation pour un prolongement du TP. Consulter les conditions du fournisseur pour toute réutilisation d’images. |
| [Amershi et al., Guidelines for Human-AI Interaction, CHI 2019](https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/) | Correction, prise en compte du retour, maîtrise de l’utilisateur et adaptation dans le temps. |

## Le scénario de l’atelier

La seconde mémoire, les seuils de décision et la révision des noms sont des choix de cet atelier. Les images, les vecteurs, les résultats de contrôle et les délais sont synthétiques. Le navigateur et Python calculent les distances sur ces vecteurs. Au tableau 4, Roth et ses coauteurs obtiennent 99,6 % d’aire sous la courbe ROC au niveau image, en moyenne sur les catégories de MVTec AD, avec un ensemble de trois réseaux. Cette mesure évalue le classement des images par score sur un jeu de référence. Pour mesurer la qualité du tri sur la présérie, il faudrait des pièces expertisées indépendamment et des chronométrages sur le poste.
