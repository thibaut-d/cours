# Vision par ordinateur en master — progression en 17 leçons et une synthèse

Décision du 12 décembre 2026. Le parcours reste unique, bilingue et sans TP. La [conception initiale](../specs/2026-12-11-vision-master.md) part du choix de la sortie et aboutit au contrôle sur le terrain. On garde les adresses existantes et le cas industriel final. Les quatre leçons ViT restent consécutives, aux rangs 7 à 10.

Le lecteur connaît les vecteurs, les matrices et le principe de la descente de gradient. Il découvre la vision. Chaque chapitre part d’une question précise. Les données, les calculs essentiels, la lecture du schéma et la conséquence pour l’équipe restent visibles quand les approfondissements sont fermés.

## Ordre et preuves de compréhension

Les liens pointent sur les dossiers des leçons. Chaque dossier porte les deux langues et les schémas communs.

| Étape | Cours | Travail | Ce que le lecteur doit pouvoir justifier |
| --- | --- | --- | --- |
| 1 | [Choisir la sortie](../../../contenu/superieur/data-sciences/vision-predictions/) | Conserver | Relier plusieurs observations à deux défauts et choisir entre classe, boîte, masque et trajectoire. |
| 2 | [Annoter et séparer les données](../../../contenu/superieur/data-sciences/vision-annotations/) | Conserver | Arbitrer un désaccord sur un contour et éviter que deux vues de la même route se retrouvent dans deux lots. |
| 3 | [Formation et transformation de l’image](../../../contenu/superieur/data-sciences/vision-formation-image/) | Créer | Distinguer une information perdue à la capture d’une erreur de redimensionnement. Transformer ensemble image, boîte et masque. |
| 4 | [Convolutions](../../../contenu/superieur/data-sciences/vision-convolutions/) | Relier à la préparation des pixels | Refaire la réponse du filtre et expliquer l’effet du pas sur un détail fin. |
| 5 | [Architecture et apprentissage d’un CNN](../../../contenu/superieur/data-sciences/vision-architecture-cnn/) | Créer | Suivre les dimensions, le raccourci résiduel et la correction d’un poids à partir de la perte. |
| 6 | [Transfert](../../../contenu/superieur/data-sciences/vision-transfert/) | Renforcer | Choisir les couches à ajuster et vérifier si la performance moyenne masque une classe mal reconnue. |
| 7 | [Attention](../../../contenu/superieur/data-sciences/vit-attention/) | Conserver | Passer des requêtes, clés et valeurs à une composante du mélange puis à la carte d’attention. |
| 8 | [Bloc transformer](../../../contenu/superieur/data-sciences/vit-transformer-block/) | Conserver | Suivre un jeton et expliquer pourquoi l’ordre spatial requiert une information de position. |
| 9 | [Vision Transformer](../../../contenu/superieur/data-sciences/vit-vision-transformer/) | Conserver | Chiffrer l’effet de la taille des patchs sur la séquence et sur le coût. |
| 10 | [Après le ViT](../../../contenu/superieur/data-sciences/vit-after-vit/) | Renforcer | Choisir entre similarité, détection et segmentation. Confronter une réponse en langage naturel à ce qui est visible. |
| 11 | [Génération et restauration](../../../contenu/superieur/data-sciences/vision-generation-restauration/) | Créer | Expliquer le débruitage conditionnel et décider si une reconstruction peut servir de preuve. |
| 12 | [Détection et segmentation](../../../contenu/superieur/data-sciences/vision-detection-segmentation/) | Renforcer | Comparer YOLO et DETR, traiter un doublon et passer des scores aux pixels du masque. |
| 13 | [Évaluation et robustesse](../../../contenu/superieur/data-sciences/vision-evaluation/) | Renforcer | Choisir le seuil sur la validation puis rechercher une dégradation liée aux conditions d’acquisition. |
| 14 | [Suivi vidéo](../../../contenu/superieur/data-sciences/vision-suivi-video/) | Créer | Distinguer mouvement apparent et identité, associer les observations et repérer une rupture après occultation. |
| 15 | [De la caméra à la carte](../../../contenu/superieur/data-sciences/vision-camera-carte/) | Renforcer | Retrouver la direction d’un rayon à partir d’un pixel calibré et diagnostiquer une erreur de projection. |
| 16 | [Profondeur et reconstruction 3D](../../../contenu/superieur/data-sciences/vision-profondeur-3d/) | Créer | Établir une correspondance stéréo, calculer une profondeur et estimer son incertitude. |
| 17 | [Contrôle visuel industriel](../../../contenu/superieur/data-sciences/controle-visuel-incremental/) | Conserver en synthèse | Décider quand enrichir la mémoire, demander une mesure ou maintenir le contrôle humain. |
| 18 | [Choisir une méthode de vision](../../../contenu/superieur/data-sciences/vision-choisir-une-methode/) | Créer en synthèse | Partir d’une situation décrite, choisir la sortie, la méthode, la métrique et le protocole de validation, puis justifier ce choix. |

## Fil des exemples

- La chaussée sert à relier annotation, détails fins, prédiction, suivi et projection. Les données pédagogiques sont distinguées des mesures réelles. Un changement de scène ou de lot est annoncé avant le calcul.
- Les animaux isolent la question de l’apprentissage et les cônes celle de la localisation. La restauration revient au détail fin perdu à l’étape 3. Le calcul du contour reprend la photo originale.
- L’étude de cas finale change de métier. Elle mobilise la représentation, les seuils et la validation indépendante sur des rondelles. Le [parcours MLOps](https://seedwy.com/cours/parcours/mlops/) prolonge la question de la mise en service.

## Repères pour la relecture

| Étapes | Calcul à refaire, approfondissements fermés | Conclusion attendue |
| --- | --- | --- |
| 3 et 11 | Les deux blocs de quatre intensités ont une moyenne de 120. Inverser les colonnes conserve cette moyenne. | Le contrôle par réduction accepte deux traits de positions différentes. Reprendre la photo originale. |
| 4 | Déplacer le trait sombre d’une colonne avec un pas de deux. Les sorties avant activation passent de [0, 0] à [−3, 3]. | Distinguer une perte due au pas de l’effet de la ReLU. |
| 5 et 6 | La correction du poids augmente le score de 0,50 à 0,55. Sur un autre jeu, la moyenne des réussites par race inverse le classement des modèles. | Une perte plus faible ne garantit pas le franchissement du seuil. Choisir le critère avant de comparer. |
| 7 à 9 | Refaire les scores 4, 2 et 0, puis les composantes 5,75 et 2,45. Placer le quinzième poids de la carte. Compter les scores du ViT avec le jeton de classe. | Identifier la contribution de l’œil et situer le poids au début de la deuxième rangée. Distinguer les patchs des jetons. |
| 11 | Calculer une étape de débruitage DDIM avec 0,96 × 0,275 + 0,28 × 0,4. | La valeur 0,376 entre dans la grille suivante. Le réseau doit de nouveau estimer le bruit. |
| 10, 12 et 13 | Recompter les cônes, distinguer deux boîtes dupliquées et vérifier que le masque juste après seuillage peut encore avoir une perte de Dice de 0,19. Choisir le seuil pour trois contrôles puis pour un seul. Retrouver les 101 niveaux de rappel, l’AP de 56/101 et le rappel sous la pluie. | Contrôler séparément existence, contours et conditions de prise de vue. |
| 14 à 16 | Neuf détections, sept liens. Un pixel permet de remonter à une direction. Les deux vues donnent un creux compris approximativement entre 8 et 12 cm avec les incertitudes du cas. | Conserver la piste à travers une occultation. Utiliser une mesure indépendante quand le seuil de 9 cm tombe dans cet intervalle. |
| 17 | Rejouer la rayure avec les deux mémoires. Comparer les 110 ms du 95e centile du délai aux 100 ms disponibles. | Conserver la première mémoire. Pour mesurer les fausses alertes, il faut aussi comparer les deux versions sur les mêmes pièces mates conformes. Maintenir le tri humain et examiner le défaut manqué. |

## Réalisation

- [x] Fixer l’ordre des 17 cours et les compétences à démontrer.
- [x] Rédiger les cinq nouvelles leçons, leurs exemples résolus et leurs schémas dans les deux langues.
- [x] Renforcer transfert, multimodalité, détection, segmentation, robustesse et calibration de la caméra.
- [x] Contrôler les calculs et les transitions, puis faire relire les deux langues et les figures indépendamment.
- [x] Vérifier les deux index, la navigation et la lecture à 390 et 1 280 px, volets fermés.
- [x] Reprendre les 17 leçons dans l’ordre avec les approfondissements fermés, corriger les passages implicites et vérifier les calculs, les figures et les questions en français et en anglais.
- [x] Ajouter 69 exemples résolus dans les deux langues. Les 20 premiers portent sur les leçons 1 à 6, 20 sur les quatre leçons ViT, 13 sur les leçons 11 à 13 et 16 sur les leçons 14 à 17. Chaque exemple a son propre schéma et un lien depuis le sommaire.
- [x] Vérifier les exemples, les calculs, les légendes, la lecture audio et l’ordre des diapositives. Maintenir les numéros des 170 cartes par langue.
- [x] Corriger les deux versions des 17 leçons après la relecture des exemples. Reprendre 26 schémas et leurs textes alternatifs.
  - Leçons 1 à 6. Montrer la case contestée, la miniature et les valeurs de chaque fenêtre. Conserver les pixels sombres à 0 et les clairs à 1. Relier les deux scores de races à la perte.
  - Leçons 7 à 10. Suivre le même patch de l’oreille, calculer les scores et la normalisation, puis distinguer les 196 patchs du jeton de classe dans MAE.
  - Leçons 11 à 16. Accepter une zone uniforme comme origine possible du gris. Distinguer proposition et alerte, rétablir l’IoU minimale de 0,50, vérifier les distances et séparer le réglage de la caméra du contrôle de la fissure.
  - Leçon 17. Compter les 100 ms disponibles à partir du déclenchement de la prise de vue et distinguer le délai d’une pièce du 95e centile du lot.
- [x] Approfondir le parcours le 19 décembre 2026 (détail dans `TODO.md`). Corriger les imprécisions relevées par quatre relectures expertes. Ajouter dans les deux langues les chapitres sur le dimensionnement et l’entraînement d’un CNN, l’acquisition et les traitements classiques, l’auto-supervision après DINO, les familles génératives et les détecteurs, l’évaluation des défauts rares, Kalman, RANSAC, la 3D active, la détection d’anomalies et la mise en production. Ajouter ensuite les modèles vision-langage et SAM 2, les modèles vidéo, PointNet, NeRF et 3D Gaussian Splatting. Ajouter des exercices interactifs à chaque leçon sauf les convolutions, redessiner les anciens schémas aux règles actuelles et créer la leçon de synthèse.
- [x] Ajouter le 21 décembre 2026 deux leçons, en brouillon : [La vision sans réseau de neurones](../../../contenu/superieur/data-sciences/vision-sans-reseau/) (rang 58) et [Projeter et calibrer une caméra](../../../contenu/superieur/data-sciences/vision-geometrie-camera/) (rang 59).
- [x] Ajouter le 23 décembre 2026 deux leçons, en brouillon : [Lire un code, retrouver une image](../../../contenu/superieur/data-sciences/vision-lire-et-retrouver/) (rang 53) et [Points clés, pose et trajet de la caméra](../../../contenu/superieur/data-sciences/vision-reperes-et-mouvement/) (rang 57).
- [x] Faire valider les brouillons par l’auteur ; les 18 leçons sont publiées le 21 décembre 2026.
- [x] Ajouter le 22 décembre 2026, à la demande de l’auteur, les défauts sur une surface texturée : un chapitre de huit cartes dans [La vision sans réseau de neurones](../../../contenu/superieur/data-sciences/vision-sans-reseau/), une carte dans [Apprendre les défauts visuels avec l’équipe qualité](../../../contenu/superieur/data-sciences/controle-visuel-incremental/) et une dans [Choisir une méthode de vision](../../../contenu/superieur/data-sciences/vision-choisir-une-methode/). Simulations avec apprentissage, réglage et test séparés. Cinq articles cités ne sont connus que par leur résumé ou leur notice : Ngan 2011, Chetverikov 2002, Woodham 1980, Jain 1991 et, par larges extraits, Xie 2008.
