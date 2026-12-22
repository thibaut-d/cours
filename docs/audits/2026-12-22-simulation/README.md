# Audit du catalogue pour le parcours de simulation

22 décembre 2026. [Conception du parcours](../../superpowers/specs/2026-12-22-simulation/README.md).

## L’essentiel

- Le catalogue compte 149 leçons, dont 59 de science des données et 24 de robotique dans le supérieur.
- Il est **solide sur l’apprentissage automatique, la vision et la robotique**, et **presque vide sur le calcul
  scientifique** : ni équations aux dérivées partielles, ni Runge-Kutta, ni factorisations de matrices, ni Monte-Carlo
  enseigné.
- Les mathématiques sont souvent **employées sans être enseignées**. Loi normale, variance, valeurs propres et SVD
  servent dans plusieurs leçons, sans leçon qui les construise.
- Conséquence : aucune partie du parcours ne peut reposer entièrement sur l’existant. Les leçons du site servent
  d’**appuis** reliés, jamais de prérequis supposés acquis.

## Méthode et limites

1. Recherche de mots-clés dans toutes les leçons hors sixième, en séparant le mot-clé d’une carte, le texte visible et
   « en savoir plus ».
2. Lecture des cartes trouvées, pour distinguer une notion **citée** d’une notion **enseignée** : définie, illustrée, avec
   un exemple.
3. Comparaison avec un audit des notions de vision mené le même jour dans une autre session.

Une notion « absente » n’a été trouvée ni par mot-clé ni dans les titres de cartes : une formulation inattendue a pu
échapper. Les leçons n’ont pas été relues en entier. Les nombres datent du 22 décembre, pendant que d’autres sessions
écrivaient. Les 24 leçons de robotique et 38 des 59 leçons de science des données sont en brouillon.

## Ce qui existe et se réutilise

| Notion | Leçon | Ce qui manque pour ce parcours | Relié depuis |
| --- | --- | --- | --- |
| Rapports dans le triangle, angle retrouvé | [parcours de trigonométrie](../../../todo/2026-12-22-parcours-trigonometrie.md) | Radian, cercle et sinusoïde, prévus au lycée | M2 |
| Unités et conversions | [collège](../../../contenu/college/mathematiques/unites-et-conversions/lecon.yaml) | Dimensions d’une formule, ordres de grandeur | P1 |
| Gradient, règle de la chaîne, différence centrée, descente | [maths des réseaux](../../../contenu/superieur/data-sciences/maths-ia-reseaux-neurones/lecon.yaml) | Plusieurs variables, hessienne, ordre de l’erreur | M9, N1, T1, T4, X1 |
| Convolution | [convolutions](../../../contenu/superieur/data-sciences/vision-convolutions/lecon.yaml) | C’est la corrélation des réseaux, sans retournement du noyau : à dire | F1 |
| Rotations, composition, inverse rigide | [matrices de transformation](../../../contenu/superieur/robotique/matrices-de-transformation/lecon.yaml) | Système général, déterminant, rang | M4, P8 |
| Jacobienne, Newton, moindres carrés amortis | [pilotage articulaire ou cartésien](../../../contenu/superieur/robotique/pilotage-articulaire-ou-cartesien/lecon.yaml) | Cadre général, convergence | M9, N2, T2 |
| Repliement, bruit de photons | [formation de l’image](../../../contenu/superieur/data-sciences/vision-formation-image/lecon.yaml) | Explication par le spectre | F2, F4, P8, Q1 |
| Filtrage de Fourier, ajustement robuste d’un cercle | [vision sans réseau](../../../contenu/superieur/data-sciences/vision-sans-reseau/lecon.yaml) | La transformée elle-même, les moindres carrés construits | F1, F4, L2, J8 |
| Kalman à une variable, filtre à particules | [localisation](../../../contenu/superieur/robotique/localisation-et-navigation/lecon.yaml), [suivi vidéo](../../../contenu/superieur/data-sciences/vision-suivi-video/lecon.yaml) | Plusieurs états, observabilité, innovations | K3, K4, J6 |
| Équation dynamique, PID, identification | [dynamique et commande](../../../contenu/superieur/robotique/dynamique-et-commande-en-effort/lecon.yaml) | Cadre général de commande | P2, S6, K5 |
| Pas de temps et explosion numérique | [simulateurs de robots](../../../contenu/superieur/robotique/gazebo-et-alternatives/lecon.yaml) | Région de stabilité | S2 |
| Jumeau, fidélité, écart au réel | [jumeau numérique](../../../contenu/superieur/robotique/jumeau-numerique/lecon.yaml) | Mise à jour par les mesures, incertitude | V1, K5, X7 |
| Gage R&R | [contrôle visuel](../../../contenu/superieur/data-sciences/controle-visuel-incremental/lecon.yaml) | Étude déroulée, ANOVA | Q3, J8 |
| Loi de Little | [cellule en exploitation](../../../contenu/superieur/robotique/cellule-en-exploitation/lecon.yaml) | File M/M/1, simulation | A6 |
| Reproductibilité, comparaison appariée | [reproduire et comparer](../../../contenu/superieur/data-sciences/reproduire-comparer-entrainements/lecon.yaml) | Cas d’un code numérique | I5, M12 |
| PINN, Neural ODE, DeepONet, FNO | [atlas des réseaux](../../../contenu/superieur/data-sciences/atlas-reseaux-neurones/lecon.yaml) | Une carte par famille : construction, échecs et comparaison à un solveur manquent | X3, X4, X5 |

## Lacunes par domaine

| Domaine | Totalement absent | Seulement cité, souvent replié |
| --- | --- | --- |
| Mathématiques | Nombres complexes, espaces vectoriels, divergence et rotationnel, hessienne, séries | Taylor, laplacien, valeurs propres, multiplicateurs de Lagrange |
| Physique | Analyse dimensionnelle | Aucun cours général du supérieur : les notions viennent avec la robotique ou la vision |
| Programmation | Cache et SIMD | NumPy, SciPy, IEEE 754, précision mixte |
| Algèbre numérique | LU, QR, Cholesky | SVD, ACP, pseudo-inverse, conditionnement, matrices creuses |
| Équations différentielles | Runge-Kutta, systèmes raides, EDP, volumes finis, condition CFL | Euler, éléments finis |
| Hasard | MCMC, équations stochastiques, événements discrets | Monte-Carlo, chaînes de Markov |
| Signal | Filtres FIR et IIR, ondelettes | FFT, Laplace, transformée en Z |
| Optimisation | Bayésienne, évolutionnaire | Gauss-Newton, Levenberg-Marquardt |
| Problèmes inverses | Tikhonov, variation totale, Radon et tomographie | Déconvolution, MAP, problème inverse |
| Incertitudes | Sobol, plans d’expériences à plusieurs facteurs | Propagation d’incertitude, vérification et validation |
| Calcul intensif | MPI | CUDA |
| IA scientifique | Différentiation automatique comme sujet, processus gaussiens, POD, DMD | Voir l’atlas ci-dessus |

## Doublons à relier

- **Kalman** est expliqué en robotique et en suivi vidéo. K3 devient la référence ; les deux leçons gardent leur cas et
  renvoient.
- **Repliement** : la formation de l’image le montre, F2 l’expliquera.
- **Descente de gradient** : T1 ajoute le conditionnement et la convexité aux leçons d’IA.
- **Trigonométrie** : M2 recouvre des leçons de lycée prévues. Si elles paraissent d’abord, M2 se réduit à un pont.

## Leçons communes avec le parcours de vision

L’autre audit propose dix leçons de vision. Six touchent nos sujets. À écrire **une seule fois**, puis à relier.

| Proposé pour la vision | Ici | Proposition |
| --- | --- | --- |
| Algèbre linéaire pour mesurer | M4, M5, M8, L2, L3 | Référence générale ici ; la vision garde les coordonnées homogènes et ses cas |
| Probabilités et statistiques pour décider | M11, M12 | Référence générale ici ; la vision garde défauts rares et taille d’essai |
| Ajuster un modèle, propager l’incertitude | T2, Q2, V2 | Référence générale ici ; la vision garde la jacobienne de projection |
| Ondes et fréquences | M2, M6, F1, F2 | Remplacée par nos leçons, avec un exemple d’image dans F2 |
| Mesurer avec une caméra | Q2, Q3, J8 | La leçon de vision reste et s’appuie sur Q2 et Q3 ; J8 en est l’étude de cas |
| Optique d’un objectif réel | P8 | La base ici ; la vision garde aberrations et fonction de transfert |

Le parcours lancé en premier écrit la version commune.

## Ce que la plateforme sait déjà faire

- **Simulation à curseur** : un réglage, des barres, un calcul partagé entre la page et les tests
  ([simulations.ts](../../../src/lib/simulations.ts)).
- **Expériences de l’atlas** : plusieurs réglages, dessin refait dans le navigateur, lecture et pas à pas
  ([Experience.astro](../../../src/atlas/Experience.astro)). C’est le meilleur point de départ.
- **Formules**, « en savoir plus » avec images, exercices, archive à télécharger.
- **Page de parcours** : une liste simple, sans parties, itinéraires ni prérequis.
- **Aucun champ** pour un extrait de code avec sa sortie vérifiée.
- **Aucun sujet** « simulation » dans la liste fermée des sujets.
