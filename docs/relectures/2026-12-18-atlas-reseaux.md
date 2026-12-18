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
