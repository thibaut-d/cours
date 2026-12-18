# Les maths des réseaux de neurones · relecture du 18 décembre 2026

Relecture éditoriale indépendante des deux langues, sans essai auprès d’étudiants. Les sept références sont dans les deux fiches. Les passages accessibles des deux articles Medium situent le pas de descente et les notations. Le contrôle des calculs s’appuie aussi sur les cours de Stanford, de Google et sur Dive into Deep Learning.

## Comprendre le calcul en gardant les détails fermés

Le lecteur sait dès le départ que seul le moteur A a un défaut. Il doit expliquer pourquoi le réseau donne pourtant deux probabilités identiques et retrouver le sens de la première correction.

- « La moyenne donne 0,5 » pouvait faire confondre la perte de 0,693 et sa dérivée par rapport à une perte individuelle. La carte sur la chaîne précise maintenant ce que l’on dérive.
- La première couche cachée et le sens des indices de G sont expliqués dans les cartes visibles. La correction sur la transposition compare le calcul erroné et le bon calcul. Avec une matrice carrée, la taille du résultat ne suffit pas pour déceler cette erreur.
- Au seuil de 60 %, aucun moteur ne serait signalé avant la mise à jour. Seul A le serait ensuite. Ces données ont servi à l’apprentissage et ne mesurent donc pas la généralisation.

## Vérification indépendante

Pour chaque poids et biais, une évaluation directe de la perte moyenne en ajoutant puis en retranchant 0,00001 au paramètre donne les dérivées suivantes par différence centrée. L’écart absolu avec la rétropropagation reste inférieur à 0,00000001.

| Paramètres | Dérivées dans l’ordre des lignes |
| --- | --- |
| W, ligne 1 | −1 et 0 |
| W, ligne 2 | −0,5 et 0,5 |
| b | −0,5 et 0,25 |
| v | −0,25 et 0,5 |
| c | 0 |

La mise à jour simultanée au taux de 0,2 donne les scores 1,28 et −0,425. Les probabilités correspondantes valent environ 0,78245 et 0,39532. La perte passe de 0,69315 à 0,37419.

Les 18 figures ont été comparées aux valeurs des cartes et à leurs descriptions dans les deux langues. Les flèches ont été espacées des indices pour que le nom de la matrice résultat reste lisible.

## Rendu

Les deux versions affichent 18 formules en MathML. Aucun débordement des cartes ou équations à 320, 390 et 1 280 px. Captures relues à 390 et 1 280 px. En émulation d’impression, les 70 diapositives en français et les 71 en anglais tiennent dans leurs pages de 1 280 × 720 px.
