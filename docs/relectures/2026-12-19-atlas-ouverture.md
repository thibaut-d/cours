# Relecture de l’atlas des réseaux de neurones

## Pourquoi s’arrêter à la première phrase

L’auteur a signalé qu’il ne comprenait pas le lien entre « Deux capteurs se contredisent », la rayure et la vibration. Le lecteur ne pouvait déterminer ni la grandeur mesurée ni la décision à prendre. L’image montrait six entrées, alors que le premier réseau en reçoit deux. Les remarques suivantes viennent d’une relecture éditoriale avec « Relire pour comprendre ». Aucun essai auprès d’autres lecteurs n’a été réalisé.

## Reconstruire le premier calcul

Le premier chapitre fournissait déjà les deux valeurs 1 et 0,25 et la limite stricte de 0,5. Dans la situation fictive corrigée, ces valeurs se lisent en millimètres sur la même échelle. Deux capteurs mesurent l’épaisseur d’une feuille au même point. L’opératrice refait la mesure quand l’écart dépasse la limite. Elle ne sait pas encore quel capteur se trompe ni si la feuille est conforme.

- On inverse les valeurs sur le dessin. La différence signée devient −0,75 mm. L’écart reste de 0,75 mm. La décision doit donc rester la même.
- Le premier test échoue dans un sens. Les quatre coins du carré permettent ensuite de comprendre pourquoi **aucun** choix de poids d’un seul perceptron ne résout le problème.
- Deux neurones calculent les deux soustractions. ReLU empêche leur annulation. Avec les poids initiaux, le réseau retrouve la règle. En diminuant un seul poids, on peut lui faire manquer un des deux cas.
- La règle connue sert à vérifier le réseau. La cible fictive de la carte suivante sert à montrer comment le corriger par rétropropagation. Au chapitre 2, l’atelier vérifie cette fois si l’épaisseur convient au passage entre les rouleaux.

## Vérifier les autres situations

Les vingt introductions ont été reprises dans les deux langues. Les vingt et une cartes modifiées précisent notamment la signification des coordonnées, l’effet d’un réglage ou les conséquences d’un résultat.

La relecture indépendante a fait apparaître trois confusions. La distance à la cible de l’unité RBF est exprimée en dixièmes de millimètre. Les indices de contraste et de netteté du Transformer ne suffisent pas à reconnaître une rayure. Dans le modèle de refroidissement, le paramètre x contrôle la pente initiale de la courbe.

Les six projets finaux sont indépendants et simulés. Pour la maintenance, on distingue le délai avant la panne de la marge après intervention. Pour la recherche documentaire, on explique pourquoi le reclassement ne peut récupérer une notice écartée. La source sur PrimeKG décrit un autre graphe que le catalogue de l’exemple.

## Vérification de la fiche

Sur la version construite, l’ouverture et le premier chapitre ont été revus à 320, 390, 768 et 1 280 px, dans les deux langues. Le premier texte a été raccourci après examen du téléphone pour rapprocher les mesures du dessin. Les commandes fonctionnent au clavier. L’échelle et la réponse initiale restent visibles sans JavaScript. Les règles A et AA exécutées par axe sur l’ouverture n’ont relevé aucune infraction en clair et en sombre.

Le script de vérification de l’atlas teste le signe avant et après inversion puis les décisions du MLP à poids 1 et 0,5. En émulation d’impression, les 380 diapositives en français et les 368 en anglais tiennent dans leur cadre.
