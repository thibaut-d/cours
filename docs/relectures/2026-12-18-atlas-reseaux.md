# Relecture de l’atlas · premier lot

Relecture éditoriale suivant « Relire pour comprendre » et vérification indépendante des deux langues. Il n’y a pas encore eu d’essai avec des étudiants.

## Questions et corrections

1. **Deux capteurs.** La flèche entre la somme et le XOR suggérait que le neurone savait déjà répondre. Le dessin signale désormais l’impossibilité. Le calcul sur les quatre coins explique pourquoi. Après le curseur, la dérivée repart explicitement de w = 1 et d’une cible de score indépendante de la règle initiale.
2. **Caméra.** Le symbole de multiplication pouvait appeler un produit matriciel. La figure montre le produit terme à terme. Le noyau a deux lignes et les indices de sortie commencent à zéro. Si le signe change, ReLU peut faire disparaître la réponse.
3. **Trois vues.** Le contraste et la netteté donnent un sens aux deux colonnes. Une sortie d’attention agrège des valeurs. Elle ne décide pas à elle seule si la pièce est défectueuse. La figure désigne la requête active et la seconde connexion résiduelle. La démonstration d’une tête et le test de dimensions du bloc PyTorch sont distincts.
4. **Lecture libre.** Les extraits de phrases sortis du chapitre présupposaient des notations. Le glossaire définit les douze notions et donne accès au calcul. La frise date les articles. La carte sépare comparaison et réutilisation, notamment pour les états récurrents et les modèles génératifs.
5. **Simulations courtes.** La première inversion de bruit réutilisait le signal propre à chaque étape. Désormais, une mauvaise estimation laisse une erreur observable à l’arrivée. Le décodeur à deux coordonnées est qualifié d’affine, car il ajoute 0,5.

## Vérifications numériques

- Extraits exécutés sur processeur avec PyTorch 2.16.0. Score 0,25 et dérivée 0,1875. Vérification numérique indépendante par différence centrée.
- Carte 3 × 4 avec lignes [0,2,0,0], [0,1,1,0] et [0,0,2,0]. Tous les départs et les cinq gains sont testés.
- Attention sans masque, environ 2,9930, 4,5244 et 3,3333. En mode causal, la première sortie reste égale à 2. Le bloc indépendant conserve 1 × 3 × 2.
- Les tests des simulations complémentaires couvrent les portes, le gradient, le premier tour où D reçoit un signal, les coins de la grille, le premier pas adversarial et l’inversion du bruit.

## Ce qui reste à observer avec un lecteur

Lui demander de prédire l’effet de w = 0, puis de montrer où se trouve le bord. Pour l’attention, lui demander quelle vue contribue le plus avant de révéler le calcul. Vérifier si le lecteur distingue poids et contribution. L’auteur garde la validation du brouillon.
## Extension aux vingt chapitres

Relecture indépendante des textes français et anglais, des publications et des WebP par quatre ensembles. Les cinq réglages de chaque nouvelle carte ont été contrôlés par calcul séparé à 10⁻⁶ près puis rejoués avec PyTorch. Certaines pages d’éditeurs ont nécessité une notice bibliographique ou une copie d’auteur. Les valeurs illustrent les mécanismes. Elles ne reproduisent pas les résultats empiriques des articles.

| Chapitres | Figures supplémentaires | Résultats par langue | Corrections importantes |
| --- | ---: | ---: | --- |
| 2, 4, 5, 7 et 8 | 29 | 145 | Petits gradients d’Adam, maximum unique, normalisation par blocs, degrés et radians, taille fixe de la mémoire. |
| 9 à 12 | 26 | 130 | Permutations, signe d’une similarité positive au sens des paires, masque du pixel courant, entiers exacts pour le code latent. |
| 13 à 16 | 23 | 115 | Seuil de SAM, partie entière de PatchTST, modes conservés par FNO, propositions distinctes. |
| 17 à 20 | 26 | 130 | Quantification et intervalle, exemples de normalisation, poids élagués, banc d’essai indépendant et référence de DistMult. |

Le contrôle des 520 points se reproduit avec scripts/calculs-atlas.mjs. Les tests de parcours vérifient la présence d’un exercice corrigé dans chaque chapitre, l’antériorité des prérequis, les deux langues, les liens de la carte et les clés de lecture. Les trois titres signalés par la validation dépassent de peu la longueur conseillée. Ils restent formulés pour annoncer le problème.
## Contrôle de la fiche construite

- Chromium, largeurs 320, 390, 768 et 1 280 px. Parcours, carte, frise, comparaison, aide au choix, glossaire et démonstrations en français et anglais. Essai des cinq positions de chaque profil et de la remise à zéro, cohérence du code affiché, réponses des quiz et persistance après rechargement.
- Captures à 390 et 1 280 px. Vérification visuelle des 22 dessins géométriques complémentaires. Pour le MAE, le dessin répartit les tuiles cachées. Le code regroupe les lignes conservées, car seul leur nombre intervient dans le coût.
- Analyse automatisée du contenu principal français avec axe en clair et sombre, sans violation détectée sur les critères A et AA testés. Contrôle du repli sans JavaScript à 320 px. Ces tests ne remplacent pas un essai d’usage avec un lecteur.
- Impression de la fiche par son diaporama. Les découpages automatiques diffèrent selon la langue. Les 346 diapositives en français et 334 en anglais tiennent dans leur cadre.
## Nouvelle vérification du 19 décembre 2026

Les 104 dessins remplacent le sélecteur d’essais. La lecture fait avancer x et garde k constant. Sur 22 dessins, on peut aussi déplacer un point, tourner une direction ou déplacer une boîte directement. Toutes les valeurs restent réglables au clavier.

- Les deux langues ont les mêmes identifiants, abscisses d’impression et instructions PyTorch. Le programme de comparaison vérifie 2 080 calculs, dont les 520 points des supports statiques. Tolérance relative de 10⁻⁶ et absolue de 10⁻⁷.
- Les 1 322 958 couples de paramètres donnent une valeur finie. Ce dénombrement ne constitue pas une comparaison exhaustive à PyTorch. Les 9 801 couples de SAM respectent le seuil strict après conversion des scores en vingtièmes.
- Une seconde lecture des deux langues et des six planches de dessins a permis de rectifier notamment les degrés du GCN, la projection siamoise, les échelles de NeRF et du réseau équivariant, la position limite de la voiture et les flèches de U-Net. Les scores concurrents de SimCLR sont affichés en parallèle.
- Chromium a contrôlé les quatre coins de chaque domaine et les valeurs initiales. Aucun chevauchement entre textes SVG ni sortie de cadre détectés dans ces configurations. Captures relues à 390 et 1 280 px. Aucun échec des règles A et AA exécutées par axe sur le contenu principal français en clair et sombre. La fiche de secours reste disponible à 320 px sans JavaScript.
- Les essais de la fiche en français et anglais à 320, 390, 768 et 1 280 px sont passés. Les contrôles des profils portent sur la présence des deux curseurs, les pas avant et arrière, les bornes, le code, la réinitialisation et le changement de dessin. La gaussienne sert au test clavier et lecture automatique, YOLO au test de pointage. Le contrôle des diaporamas ne relève aucun débordement pour l’atlas.
