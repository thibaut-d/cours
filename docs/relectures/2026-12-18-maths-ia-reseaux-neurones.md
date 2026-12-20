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

## Relecture scientifique de tout le parcours, le 19 décembre

Les valeurs du calcul principal sont conservées. La relecture des deux langues porte sur les 20 formules, les exemples des 20 approfondissements et les 14 questions corrigées. Les 41 visuels ont été confrontés à leur texte et à leur description. Sur les 21 schémas repris, les corrections concernent notamment les axes, les indices, les arrondis et la séparation des échelles.

| Carte | Point vérifié dans le texte et les figures |
| --- | --- |
| 1 · Prédiction | Le diagnostic connu sert à vérifier la prédiction. La décision d’inspection dépend du seuil choisi par l’atelier. L’égalité à 60 % déclenche l’inspection. |
| 2 · Entrées | A donne (4, 2) et B (0, 4) en mm/s après arrondi. La division par 2 mm/s donne les lignes (2, 1) et (0, 2) sans unité. Le zéro est un relevé arrondi. |
| 3 · Neurone | Pour A, le premier neurone calcule 2 × 1 + 1 × (−1) + 0 = 1. Les poids sont choisis au départ. |
| 4 · Couche dense | Une colonne de W regroupe les poids d’un neurone. L’ajout d’un troisième moteur allonge X et Z d’une ligne et conserve W. Le même biais est ajouté à chaque ligne. |
| 5 · ReLU | Les lignes (1, −1) et (−2, 2) deviennent (1, 0) et (0, 2). L’abscisse est le score caché, l’ordonnée son activation. |
| 6 · Score | Pour A, 1 × 2 − 2 = 0. Pour B, 2 × 1 − 2 = 0. Le biais de sortie seul décalerait les deux scores de la même quantité. Un biais caché peut avoir des effets différents selon les activations. |
| 7 · Sigmoïde | Les scores −2, 0 et 2 donnent environ 0,12, 0,50 et 0,88. Ces probabilités prédites restent à confronter à des fréquences observées sur d’autres données. |
| 8 · Perte individuelle | Pour une prédiction de 0,9, la probabilité attribuée au diagnostic connu est de 0,9 pour A et de 0,1 pour B. Le logarithme naturel donne des pertes de 0,105 et 2,303 environ. |
| 9 · Moyenne | Dans l’essai séparé à 0,8 et 0,6, la perte moyenne vaut environ 0,570. B déclenche une fausse alerte. On reprend ensuite les deux prédictions à 0,5. |
| 10 · Chaîne | Les trois dérivées concernent le chemin de A. Une hausse de 0,01 de son score seul donne une variation estimée à −0,0025. Le calcul direct donne environ −0,00249375. |
| 11 · Scores | Le facteur 1/2 vient de la moyenne sur deux moteurs. Les dérivées par rapport aux scores sont −0,25 pour A et +0,25 pour B. |
| 12 · Sortie | Les activations pondèrent les contributions aux deux poids de sortie. Elles donnent −0,25 et 0,5. Pour le biais commun, les contributions s’annulent. |
| 13 · Activations | Chaque ligne du gradient reprend la dérivée d’un score multipliée par les deux poids de sortie. On obtient (−0,5, −0,25) puis (0,5, 0,25). |
| 14 · Masque | Les deux scores cachés négatifs bloquent la dérivée. Au point zéro, la ReLU n’est pas dérivable. Le zéro utilisé pour le calcul en ce point est une convention. |
| 15 · Poids | La transposition de X rassemble les mesures d’un seul capteur. Le produit donne les lignes (−1, 0) et (−0,5, 0,5). Le format carré masquerait une erreur de transposition. |
| 16 · Biais | Les sommes par colonne donnent −0,5 et 0,25. La colonne de uns répète le biais à l’aller et sert à sommer au retour. |
| 17 · Différence centrée | Seul le premier poids varie. Pour 0,99 et 1,01, les pertes valent environ 0,70325 et 0,68325. Leur différence divisée par 0,02 donne une pente proche de −1. |
| 18 · Descente | On utilise les neuf dérivées au même point. Au taux de 0,2, le premier poids passe de 1 à 1,2. Les deux paramètres de dérivée nulle restent inchangés. |
| 19 · Nouveaux scores | Après la mise à jour, les activations de A sont (1,6, 0) et celles de B (0, 1,75). Les scores recalculés sont 1,28 et −0,425. |
| 20 · Décision | La perte moyenne passe de 0,69315 à 0,37419 environ. Les probabilités de 78,2 % et 39,5 % conduisent à inspecter A seul au seuil de 60 %, aucun moteur à 80 %. Seule la décision change avec le seuil. |

Le [calcul de référence](../../scripts/calculs-maths-reseaux.mjs) alimente les figures. Pour reproduire les contrôles numériques, lancer `pnpm exec vitest run scripts/calculs-maths-reseaux.test.mjs`. Le pas de 0,01 de la carte 17 permet une lecture à la main. Le test emploie un pas de 0,00001 pour vérifier séparément les neuf dérivées, sans arrondir les pertes avant la soustraction.

Les points de comparaison sont la [règle de la chaîne](https://cs231n.github.io/optimization-2/) et les [différences centrées](https://cs231n.github.io/neural-networks-3/) de Stanford, ainsi que les cours de Google sur les [activations](https://developers.google.com/machine-learning/crash-course/neural-networks/activation-functions), la [perte logarithmique](https://developers.google.com/machine-learning/crash-course/logistic-regression/loss-regularization) et les [seuils de classification](https://developers.google.com/machine-learning/crash-course/classification/thresholding). La règle d’égalité au seuil est précisée pour cet exemple fictif.

## Pourquoi diviser par 2 mm/s ?

L’auteur s’est arrêté à « On choisit de les diviser par 2 mm/s. » Le capteur droit de A affiche justement 2 mm/s. On pouvait croire que sa mesure servait de diviseur pour chaque moteur.

La carte explique désormais le choix de l’échelle dès le texte visible. Pour faire les calculs à la main, on fixe une référence commune qui donne de petits entiers sur ces données simulées. Sur B, le capteur droit indique 4 mm/s après arrondi. On divise toujours par 2 mm/s et on trouve 2. Diviser par la mesure de droite donnerait 1 et changerait le sens de cette colonne.

Le [calcul de référence](../../scripts/calculs-maths-reseaux.mjs) fixe cette valeur indépendamment des capteurs et du seuil de décision. En multipliant chaque entrée par 2 mm/s, on retrouve les quatre crêtes arrondies. Une autre référence serait possible à condition d’en tenir compte dans les calculs du réseau.

## D’où viennent les poids et le biais du premier neurone ? Le 20 décembre

L’auteur a demandé pourquoi il fallait « choisir les poids 1 et −1 et un biais nul ». Dire « pour comparer gauche et droite » laissait le calcul à deviner. On pourrait aussi comparer les entrées en prenant deux fois leur différence. Le signe serait le même, mais la valeur du score changerait.

La carte donne maintenant le but précis dès le départ. On veut obtenir exactement x₁ − x₂ pour toutes les entrées. Le coefficient de x₁ vaut donc +1 et celui de x₂ vaut −1. À entrées égales, les deux produits s’annulent et il reste le biais. On le fixe à zéro pour que le score le soit aussi.

Le [calcul de référence](../../scripts/calculs-maths-reseaux.mjs) donne 1 sur A, −2 sur B et 0 avec deux entrées de 2. En ne changeant que le biais pour le porter à 1, ce dernier score passe à 1. Les flèches du volet représentent les contributions avec les paramètres de départ. Après le premier pas au taux de 0,2, la première colonne de W vaut (1,2 et −0,9) et le premier biais vaut 0,1. Les mêmes entrées de A et B donnent alors 1,6 et −1,7.

## Pourquoi deux neurones pour un seul écart ? Le 20 décembre

L’auteur a relevé que « le second neurone calcule l’écart inverse du premier » laissait son utilité à deviner. On parle désormais de scores opposés. La densité décrit les connexions de la couche. Le choix de deux neurones répond ici à ce que fera la ReLU.

Avec les poids et biais de départ, le premier score donne déjà la différence gauche moins droite. La ReLU en efface la partie négative. Que peut encore distinguer le réseau ?

| Entrées gauche et droite | Premier score | Première réponse seule | Deux réponses après ReLU | Écart retrouvé par h₁ − h₂ |
| --- | ---: | ---: | --- | ---: |
| A (2 et 1) | 1 | 1 | (1 et 0) | 1 |
| B (0 et 2) | −2 | 0 | (0 et 2) | −2 |
| Égalité (1 et 1) | 0 | 0 | (0 et 0) | 0 |
| Égalité (3 et 3) | 0 | 0 | (0 et 0) | 0 |

Le deuxième neurone distingue B de l’égalité. Les deux réponses conservent le sens et la taille de l’écart mais perdent le niveau commun. La soustraction h₁ − h₂ permet de vérifier cette propriété. La sortie du réseau effectue un autre calcul, 2h₁ + h₂ − 2. Son score vaut 0 pour A et B et −2 à égalité. Le [test numérique](../../scripts/calculs-maths-reseaux.test.mjs) vérifie séparément ces deux calculs avant tout apprentissage.

## Pourquoi donner la même estimation aux deux moteurs ? Le 20 décembre

L’auteur s’est arrêté à « On choisit 2 et 1 à la main pour créer une égalité. » Il restait à expliquer pourquoi cette égalité est utile et comment en déduire les paramètres. On démarre volontairement avec deux estimations de 50 % pour observer comment les diagnostics opposés conduisent l’apprentissage à relever l’estimation de A et à abaisser celle de B. Ce choix pédagogique ne dit rien de la fréquence réelle des défauts.

Les réponses après ReLU sont (1 et 0) pour A et (0 et 2) pour B. Avant le biais, A donne donc v₁ et B donne 2v₂. Pour obtenir une égalité, il suffit de prendre v₁ = 2v₂. Le choix de v₂ = 1 donne de petits entiers. Les deux sommes valent alors 2. Comme la sigmoïde donne 50 % au score zéro, on ajoute −2 à chacune.

| Poids de sortie | Biais | Score de A | Score de B | Ce que montre le calcul |
| --- | ---: | ---: | ---: | --- |
| 2 et 1 | 0 | 2 | 2 | Les deux sommes sont déjà égales. |
| 2 et 1 | −2 | 0 | 0 | Les deux estimations valent 50 %. |
| 2 et 1 | −1 | 1 | 1 | Modifier le biais commun conserve l’égalité. |
| 4 et 2 | −4 | 0 | 0 | Une autre combinaison donne le même point de départ pour les prédictions. |
| 1 et 1 | −2 | −1 | 0 | Donner le même poids aux deux neurones laisse les deux scores différents. |

Le [test du score de sortie](../../scripts/calculs-maths-reseaux.test.mjs) reprend ces cas. Tous les calculs des chapitres suivants conservent le choix initial de 2, 1 et −2 avant le premier ajustement.

## Rendu

Les deux versions affichent 20 formules en MathML. La règle de la chaîne juxtapose trois fractions indexées sur A. Le T en exposant et la colonne de 1 reprennent les symboles des figures.

Le schéma du moteur est visible dès le titre de la fiche et sur la première diapositive. Les 20 volets sont repliés à l’ouverture. Une fois tous les volets ouverts, les 41 images se chargent et les cartes, équations et calculs détaillés tiennent à 320, 390 et 1 280 px. Captures relues à 390 et 1 280 px. En émulation d’impression, le diaporama français compte 110 pages et le diaporama anglais 109, au format 1 280 × 720 px, sans débordement. Les 20 formules restent chacune sur la même diapositive que le schéma et l’explication de la carte. Les 20 illustrations des approfondissements figurent aussi dans le diaporama.
