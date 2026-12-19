# Les maths des réseaux de neurones · relecture du 18 décembre 2026

Relecture éditoriale indépendante des deux langues, sans essai auprès d’étudiants. Les huit références sont dans les deux fiches. Les passages accessibles des deux articles Medium situent le pas de descente et les notations. Le contrôle des calculs s’appuie aussi sur les cours de Stanford, de Google et sur Dive into Deep Learning.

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

Les 20 figures ont été comparées aux valeurs des cartes et à leurs descriptions dans les deux langues. Les flèches ont été espacées des indices pour que le nom de la matrice résultat reste lisible.

## Deuxième lecture du parcours

La première version demandait « Quels poids faut-il changer, et dans quel sens ? » avant de montrer le réseau. Le seuil d’inspection apparaissait dans la dernière question. Il fallait donc attendre la fin pour comprendre la conséquence des deux estimations identiques.

La nouvelle ouverture donne le seuil et le diagnostic des deux moteurs simulés. Le schéma montre où la cible intervient. Les questions de fin de chapitre permettent de contrôler chaque transition, approfondissements fermés.

| Étape | Ce que le lecteur doit pouvoir expliquer |
| --- | --- |
| Mesures | Pourquoi les deux capteurs suffisent à prédire, et à quel moment le diagnostic devient nécessaire. |
| Décision | Comment deux activations différentes aboutissent au même score nul et à la même probabilité de 50 %. |
| Perte | Pourquoi passer de 50 % à 55 % sur le moteur défectueux améliore la prédiction sans déclencher l’inspection. |
| Sortie | Comment le même gradient des scores sert à calculer les corrections des poids de sortie et à remonter aux activations. |
| Couche cachée | Où la ReLU bloque la dérivée et pourquoi la transposition rassemble les mesures d’un même capteur. |
| Ajustement | Comment vérifier le signe d’une dérivée avant de choisir le pas et de modifier les neuf paramètres ensemble. |
| Nouvelle décision | Quels calculs refaire avec les nouveaux paramètres et ce qui changerait avec un seuil de 80 %. |

Les nouveaux paramètres restaient dans un volet fermé. Une carte les montre maintenant avec les scores cachés et les activations recalculées. Sur la figure finale, la ligne du seuil s’arrête avant la perte, car elle s’applique uniquement aux probabilités.

## Relecture des approfondissements du 19 décembre

« A donne 2 et 1. B donne 0 et 2. » Même avec la précision « Les mesures sont en unités relatives », il fallait deviner ce que mesuraient les capteurs et comment retrouver les nombres de la matrice. La nouvelle carte précise la référence de 2 mm/s. Le volet permet de refaire le calcul à partir des deux relevés simulés. Les vingt volets des deux langues commencent maintenant par une situation qui permet de lire leur illustration. Le texte qui suit reprend les valeurs et explique leur rôle.

| Question du lecteur | Ce que montre le volet |
| --- | --- |
| Que représentent les deux premières cases de X ? | La photo situe les capteurs. Le schéma suivant montre les vitesses simulées de 4 et 2 mm/s, divisées par la référence commune de 2 mm/s. On obtient 2 et 1 pour A. |
| Pourquoi la même prédiction donne-t-elle deux pertes ? | Pour un risque de 90 %, la part attribuée au bon diagnostic est de 90 % sur A et de 10 % sur B. Les pertes valent environ 0,105 et 2,303. |
| Une meilleure moyenne garantit-elle une meilleure décision pour chaque moteur ? | Dans un essai à 80 % pour A et 60 % pour B, la moyenne baisse à 0,570. L’atelier inspecterait aussi B, qui fonctionne bien. On rétablit les probabilités initiales avant la rétropropagation. |
| Comment interpréter la pente de −0,25 ? | Si seul le score de A augmente de 0,01, la perte moyenne calculée directement passe de 0,69315 à 0,69065. La baisse de 0,0025 correspond à l’estimation par la pente. |
| Pourquoi additionner deux contributions au gradient d’un poids ? | Les deux moteurs utilisent le même poids de sortie v₂. Une augmentation de 0,1 laisse le score de A inchangé et augmente celui de B de 0,2. |
| Que change le seuil de l’atelier ? | Les repères à 78,2 % et 39,5 % restent fixes. En déplaçant le seuil de 60 % à 80 %, on manque le défaut de A, avec la même perte. |

Les valeurs ont été recalculées sans arrondir les étapes intermédiaires. Les vingt illustrations supplémentaires ont été comparées à leurs descriptions en français et en anglais. Le repère de A reste visible juste à gauche du seuil de 80 %.

## L’entrée dans le cours, le 19 décembre

L’auteur s’est arrêté à « Deux capteurs mesurent la vitesse de vibration à gauche et à droite de chaque moteur. » La photo se trouvait dans le premier approfondissement. Dès l’introduction, il fallait imaginer ce qui bougeait et faire la différence entre la rotation de l’axe et les vibrations du boîtier.

Le schéma de titre montre la tige qui tourne, le boîtier bleu qui tremble et les deux capteurs argentés. La première version disait « Plus le tracé est haut, plus le boîtier vibre fort. » L’auteur a relevé que les courbes sans axes laissaient confondre déplacement et vitesse.

La nouvelle illustration trace la vitesse verticale en mm/s en fonction du temps en ms. Les deux courbes simulées ont les mêmes graduations. La crête est le maximum de la valeur absolue de la vitesse sur les 40 ms observées. Cette convention est explicitée dans le [guide de Mitutoyo, p. 46, rubrique « Velocity »](https://www2.mitutoyo.co.jp/eng/products/menu/QuickGuide_Vibration-Testing-Machines.pdf#page=1).

| Temps en ms | 0 | 10 | 20 | 30 | 40 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Vitesse à gauche en mm/s | 0 | +4 | 0 | −4 | 0 |
| Vitesse à droite en mm/s | 0 | +2 | 0 | −2 | 0 |

Les signes opposés à 10 et 30 ms indiquent la montée puis la descente. Les deux courbes décrivent un cycle en 40 ms, soit 25 Hz. Les crêtes de 4 et 2 mm/s donnent 2 et 1 dans la matrice après division par la référence de 2 mm/s, fixe pour tous les moteurs.

## Rendu

Les deux versions affichent 20 formules en MathML. Les signes de multiplication séparent les trois fractions de la règle de la chaîne. Le T en exposant et la colonne de 1 reprennent les symboles des figures.

Le schéma du moteur est visible dès le titre de la fiche et sur la première diapositive. Les 20 volets sont repliés à l’ouverture. Une fois tous les volets ouverts, les 41 images se chargent et les cartes, équations et calculs détaillés tiennent à 320, 390 et 1 280 px. Captures relues à 390 et 1 280 px. En émulation d’impression, chacun des deux diaporamas compte 109 pages de 1 280 × 720 px, sans débordement. Les 20 formules restent chacune sur la même diapositive que le schéma et l’explication de la carte. Les 20 illustrations des approfondissements figurent aussi dans le diaporama.
