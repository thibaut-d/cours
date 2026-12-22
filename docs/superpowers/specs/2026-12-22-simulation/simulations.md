<!-- Produit par scripts/parcours-simulation.mjs depuis programme.yaml : ne pas modifier à la main. -->

# Inventaire des simulations

[Conception](README.md). 118 simulations, une par leçon au moins, servies par 11 gabarits réutilisables. Le lecteur prédit toujours avant de lancer.

## Gabarits

| Gabarit | Ce qu’il dessine | Simulations | Dont tronc et mise à niveau |
| --- | --- | ---: | ---: |
| courbes | Une ou plusieurs courbes, avec axes, unités et légende ; modèle exact et calcul superposés. | 42 | 26 |
| champ-2d | Une carte de couleurs, des lignes de niveau ou des flèches, avec un point à déplacer. | 15 | 5 |
| tirages | Un histogramme ou un nuage qui se remplit, à graine fixée et relançable. | 11 | 5 |
| champ-1d | Un profil le long d’une ligne qui évolue dans le temps, avec lecture, pause et pas à pas. | 10 | 4 |
| matrice | Une grille de nombres ou l’image d’un carré, avec coefficients à changer. | 9 | 7 |
| image | Une petite image synthétique avant, après, et la différence. | 8 | 1 |
| convergence | L’erreur contre le pas, le coût ou l’itération, en échelles logarithmiques, avec la pente lue. | 7 | 5 |
| plan-de-phase | Des trajectoires dans l’espace des états, avec un point de départ à placer. | 6 | 1 |
| comparateur | Deux ou trois résultats côte à côte, pour un choix parmi quelques options. | 6 | 5 |
| evenements | Une frise d’événements, une file ou une route, avancée événement par événement. | 3 | 0 |
| particules | Quelques centaines de points en interaction, avec leurs grandeurs moyennes. | 1 | 0 |

## Cas suivis d’une leçon à l’autre

| Cas | Leçons |
| --- | --- |
| La pièce chauffée et son mur | M3, M4, P4, P5, P6, O1, N4, L2, S2, S6, E1, E2, A5, Q1, Q2, T2, T3, T7, K1, K3, K5, V1, V2, V4, V5, X2, X4, X7, J3, J12, J13 |
| L’oscillateur | M2, M6, M8, P3, F1, F2, F3, S3, S5, X3, X6, J2 |
| Le ballon | D1, P2, I1, O2, N2, S1, J1 |
| Le guichet | A6, J10 |

## courbes

| Leçon | On règle | On prédit |
| --- | --- | --- |
| D1 Une première simulation, de bout en bout | pas de temps, frottement | la portée quand le pas est divisé par deux |
| M1 Fonctions, exponentielle et échelles logarithmiques | exposant, type d’échelle | quelle loi devient une droite |
| M2 Du cercle à la sinusoïde | amplitude, période, phase | où passe la courbe à t = 0 |
| M3 Dériver et intégrer | largeur des rectangles, point de la tangente | l’aire quand la largeur diminue |
| M6 Nombres complexes et rotations | partie réelle et partie imaginaire de l’exposant | la spirale se ferme ou s’ouvre |
| M7 Approcher une fonction, Taylor et séries | degré, distance au point | où l’approximation décroche |
| P2 Mouvement, forces et énergie | masse, coefficient de traînée | la vitesse limite de chute |
| P3 Oscillations et ondes | amortissement, fréquence de la poussée | le pic de résonance |
| P4 Chaleur, échanges et diffusion | isolation, inertie, chauffage | la température au bout de dix heures |
| P6 Électricité et circuits | résistance, capacité | le temps de charge |
| I3 Les nombres de la machine | nombre de bits de la mantisse | les nombres que la machine peut écrire |
| I4 Algorithmes, structures et coût | taille du problème | l’algorithme le plus rapide |
| O2 Adimensionner et changer d’échelle | taille, vitesse, viscosité | les courbes qui se superposent |
| N2 Trouver une racine | point de départ | la racine atteinte |
| N3 Interpoler et approcher | nombre et place des points | où la courbe s’envole |
| L2 Moindres carrés et QR | position d’un point aberrant | la droite qui bascule |
| F1 Fourier et la convolution | nombre d’harmoniques | le dépassement près du saut |
| F2 Échantillonnage, TFD et FFT | fréquence d’échantillonnage | la fréquence fantôme |
| F3 Laplace, transformée en Z et systèmes linéaires | position des pôles | la réponse s’éteint, oscille ou explose |
| F4 Filtrer un signal et une image | fréquence de coupure, ordre | le signal après filtrage |
| S2 Systèmes raides et méthodes implicites | pas, rapport des deux vitesses, méthode | le pas où le calcul explose |
| S6 Commander un système | trois gains, retard | dépassement et écart final |
| A5 Équations différentielles stochastiques | intensité du bruit, pas | la moyenne et l’éventail des trajectoires |
| Q1 La chaîne de mesure | nombre de bits, bruit, fréquence | le détail qui disparaît |
| T2 Newton, quasi-Newton et ajustement non linéaire | départ, méthode | le nombre de tours |
| T7 Commande optimale et commande prédictive | horizon, prix de l’énergie | le moment où le chauffage démarre |
| K1 Estimer, de la vraisemblance à Bayes | nombre de mesures, connaissance de départ | où se place la courbe finale |
| K3 Observabilité et filtre de Kalman | bruit du modèle, bruit de la mesure | l’estimation colle au modèle ou à la mesure |
| K5 Identifier un système | type de signal, ordre du modèle | la prévision sur un nouvel essai |
| K6 Assimilation de données | nombre de membres, fréquence des mesures | le moment où la prévision décroche |
| R1 Problèmes inverses et régularisation | bruit, dose de régularisation | trop lisse, juste ou bruité |
| X1 Apprendre à partir de données scientifiques | taille du modèle, nombre de points | l’erreur sur des points nouveaux |
| V3 Modèles de substitution et processus gaussiens | points calculés, longueur du noyau | l’endroit du prochain essai |
| V5 Calibrer un modèle avec son défaut | défaut du modèle, a priori | le paramètre qui dérive |
| H4 Parallélisme sur processeur | part séquentielle, nombre de cœurs | l’accélération maximale |
| H5 Calcul sur GPU et précision mixte | taille du problème, coût du transfert | la taille où le GPU gagne |
| X7 Jumeaux numériques | fréquence des mesures, vieillissement | le jour où le jumeau se trompe |
| J1 Trajectoire avec frottements | angle, vitesse, vent | le tir qui passe |
| J2 Oscillateur mécanique amorti | amortissement, fréquence | l’amplitude maximale |
| J3 Thermique d’un bâtiment | isolation, inertie, chauffage | l’énergie d’une semaine froide |
| J9 Optimiser un système énergétique | taille de la batterie, prix, météo | l’heure de charge |
| J12 Construire un jumeau numérique | panne, bruit, fréquence des mesures | le délai de détection |

## champ-2d

| Leçon | On règle | On prédit |
| --- | --- | --- |
| M9 Dériver avec plusieurs variables | position sur le relief | la direction de plus forte pente |
| M10 Champs, divergence, rotationnel et laplacien | type de champ, petite boucle à déplacer | le signe de la divergence dans la boucle |
| P7 Électromagnétisme | position et signe des charges | la direction du champ en un point |
| P8 Optique, du rayon à l’onde | largeur de la fente, longueur d’onde | l’élargissement de la tache |
| E5 Éléments finis | finesse et forme du maillage | la zone où l’erreur se concentre |
| E6 Mécanique des solides | rayon du trou, force | l’endroit le plus chargé |
| E7 Mécanique des fluides | nombre de Reynolds | l’apparition des tourbillons |
| Q4 Plans d’expériences | essais choisis | l’optimum trouvé ou manqué |
| T1 Descendre une pente | pas, forme de la vallée, départ | descente, zigzag ou explosion |
| T3 Optimiser sous contraintes | position de la contrainte | le contact entre la courbe et le bord |
| T5 Programmes linéaires et quadratiques | position des contraintes, direction du coût | le coin gagnant |
| T6 Optimisation combinatoire, évolutionnaire et multiobjectif | température, taille de la population | le puits où la recherche s’arrête |
| H6 Calcul distribué et MPI | nombre de processus, découpage | la part de communication |
| J4 Écoulement autour d’un obstacle | nombre de Reynolds | la fréquence du détachement |
| J5 Propagation d’une onde acoustique | position de la source et du panneau | la zone silencieuse |

## tirages

| Leçon | On règle | On prédit |
| --- | --- | --- |
| M11 Hasard et lois de probabilité | loi, nombre de tirages | la forme de l’histogramme |
| M12 Du hasard aux données | nombre de mesures par moyenne | la largeur de la cloche quand n est multiplié par 4 |
| A1 Tirer au hasard, la méthode de Monte-Carlo | nombre de tirages | combien de tirages pour une décimale de plus |
| A2 Réduire la variance | technique, budget | la bande la plus étroite |
| A3 Marches aléatoires et chaînes de Markov | nombre de pas, biais | l’étalement quand le temps est multiplié par 4 |
| Q3 Valider un moyen de mesure, MSA et Gage R&R | dispersion des pièces et des opérateurs | le verdict de l’étude |
| K2 Explorer une loi avec MCMC | taille du pas proposé | la chaîne qui colle ou qui explore |
| K4 EKF, UKF et filtres particulaires | nombre de particules, bruit | le groupe qui survit |
| V2 Propager des incertitudes dans une simulation | incertitude des entrées, méthode | la largeur de la sortie |
| V4 Analyse de sensibilité | paramètres, interaction | le paramètre dominant |
| J6 Localiser un robot par fusion de capteurs | bruit de chaque capteur, balises perdues | la trajectoire estimée |

## champ-1d

| Leçon | On règle | On prédit |
| --- | --- | --- |
| P5 Des bilans aux équations locales | flux entrant, flux sortant, source | la case qui se réchauffe |
| E1 Comprendre une équation aux dérivées partielles | famille d’équation, forme de départ | la forme un instant plus tard |
| E2 Différences finies pour la diffusion | pas d’espace, pas de temps, schéma | l’instant où apparaissent les dents de scie |
| E3 Transporter et propager | nombre de Courant, schéma | le front étalé, ondulé ou explosé |
| E4 Volumes finis, lois de conservation et chocs | densité de voitures à gauche et à droite | le sens du choc |
| E9 Coupler plusieurs physiques et plusieurs échelles | intensité du couplage, ordre de résolution | la divergence du calcul à tour de rôle |
| X2 Réduire un modèle, POD et DMD | nombre de modes | l’erreur hors des clichés |
| X4 Réseaux informés par la physique | poids des pertes, fréquence de la solution | l’échec ou la réussite |
| X5 Opérateurs neuronaux, DeepONet et FNO | régularité et amplitude de l’entrée | l’entrée où l’opérateur se trompe |
| J13 Solveur physique contre modèle neuronal | erreur visée, nombre d’appels | la méthode la moins chère |

## matrice

| Leçon | On règle | On prédit |
| --- | --- | --- |
| M4 Vecteurs, matrices et systèmes | les quatre coefficients d’une matrice 2 × 2 | l’image du carré unité |
| M5 Bases, rang et projections | direction de projection | l’erreur restante |
| M8 Valeurs propres et directions privilégiées | coefficients de la matrice | les directions conservées |
| I2 Tableaux NumPy et figures scientifiques | formes de deux tableaux | la forme du résultat ou l’erreur |
| L1 Résoudre un système linéaire | angle entre deux droites, bruit | le déplacement de l’intersection |
| L5 Calculer des valeurs propres | écart entre les deux premières valeurs propres | la vitesse de convergence |
| T4 Différentiation automatique et méthode adjointe | nombre d’entrées et de sorties | le mode le moins cher |
| H1 Mesurer la performance et comprendre la mémoire | sens de parcours, taille de bloc | le nombre de défauts de cache |
| H2 C++ pour le calcul | ordre des boucles, disposition du tableau | la version la plus rapide |

## image

| Leçon | On règle | On prédit |
| --- | --- | --- |
| L3 SVD, ACP et pseudo-inverse | nombre de composantes gardées | à partir de combien l’image se lit |
| F5 Temps-fréquence et ondelettes | largeur de la fenêtre | la netteté en temps ou en fréquence |
| R2 Parcimonie et variation totale | dose, type de régularisation | bords gardés ou escaliers |
| R3 Déconvolution et restauration d’images | largeur du flou, bruit, dose | le détail retrouvé |
| R4 Transformée de Radon et tomographie | nombre d’angles, filtre | les traînées |
| R5 Reconstruction 3D et imagerie computationnelle | motif du masque, bruit | la qualité de la reconstruction |
| J7 Reconstruction tomographique | nombre d’angles, dose | le défaut visible |
| J8 Contrôle dimensionnel par vision | éclairage, distance, bruit | le diamètre mesuré |

## convergence

| Leçon | On règle | On prédit |
| --- | --- | --- |
| N1 Erreur, ordre et convergence | pas, méthode, précision des nombres | le pas où la courbe remonte |
| N4 Intégrer numériquement | nombre de points, méthode | l’erreur quand n double |
| L4 Grandes matrices creuses et méthodes itératives | taille, méthode, préconditionneur | le nombre d’itérations |
| S1 Simuler une équation différentielle | pas, méthode | l’erreur quand le pas est divisé par deux |
| E10 Multigrille et sous-domaines | nombre de grilles | l’erreur après un cycle |
| E11 Méthodes spectrales | nombre de modes, régularité de la solution | la pente de l’erreur |
| V1 Vérifier et valider une simulation | trois grilles, incertitude de la mesure | l’écart expliqué ou non |

## plan-de-phase

| Leçon | On règle | On prédit |
| --- | --- | --- |
| S3 Espace de phase, équilibres et stabilité | point de départ, amortissement | l’équilibre atteint |
| S4 Bifurcations et chaos | paramètre de contrôle, écart initial | le moment où les deux courbes se séparent |
| S5 Conserver l’énergie pendant un million de pas | méthode, pas, nombre de tours | l’énergie après cent tours |
| X3 Simulation différentiable et Neural ODE | durée d’apprentissage, part de physique | la trajectoire au-delà des données |
| X6 Découvrir des lois et construire des modèles hybrides | bruit, seuil | les termes gardés |
| J11 Système planétaire | méthode, pas | l’orbite après mille ans |

## comparateur

| Leçon | On règle | On prédit |
| --- | --- | --- |
| P1 Grandeurs, unités et ordres de grandeur | les exposants des unités | la formule homogène parmi trois |
| I1 Python pour calculer | la ligne modifiée | la valeur affichée |
| I5 Un code scientifique fiable | la tolérance | le test qui passe à tort |
| O1 Construire un modèle | hypothèses gardées ou retirées | celle qui change la réponse |
| Q2 Étalonner et exprimer une incertitude | incertitude de chaque source | la source à améliorer d’abord |
| H3 Code compilé, SIMD et Numba | langage, largeur SIMD | le gain réel |

## evenements

| Leçon | On règle | On prédit |
| --- | --- | --- |
| A6 Événements discrets et files d’attente | taux d’arrivée, nombre de guichets | l’attente quand la charge passe de 80 à 95 % |
| A7 Simuler une foule d’agents | densité, probabilité de ralentir | la densité où le bouchon se forme |
| J10 Trafic et files d’attente | débit, durée du feu | la longueur de la file |

## particules

| Leçon | On règle | On prédit |
| --- | --- | --- |
| E8 Simuler des particules | température, force | gaz, liquide ou solide |
