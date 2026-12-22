<!-- Produit par scripts/parcours-simulation.mjs depuis programme.yaml : ne pas modifier à la main. -->

# Graphe des prérequis

[Conception](README.md). Une flèche va du prérequis vers la leçon. Un prérequis déjà entraîné par un autre n’est pas redessiné.

## Entre les parties

Le nombre compte les liens entre leçons. Les liens isolés sont omis ici et figurent dans le tableau.

```mermaid
flowchart TD
  D["Départ"]
  M["Mathématiques"]
  P["Physique"]
  I["Programmation scientifique"]
  O["Modélisation"]
  N["Analyse numérique"]
  L["Algèbre linéaire numérique"]
  F["Signal"]
  S["Systèmes dynamiques"]
  E["Équations aux dérivées partielles"]
  A["Simulation stochastique"]
  Q["Mesure et instrumentation"]
  T["Optimisation"]
  K["Estimation et fusion de données"]
  R["Problèmes inverses et reconstruction"]
  V["Incertitudes et validation"]
  H["Calcul haute performance"]
  X["Intelligence artificielle scientifique"]
  J["Projets"]
  M -->|3| P
  M -->|6| I
  P -->|3| I
  P -->|2| O
  I -->|5| N
  M -->|2| L
  I -->|2| L
  I -->|2| F
  N -->|3| S
  P -->|2| E
  F -->|2| E
  S -->|3| E
  P -->|2| A
  L -->|2| T
  S -->|2| T
  T -->|2| K
  A -->|3| K
  S -->|4| K
  L -->|3| R
  T -->|3| X
  R -->|2| X
  Q -->|3| V
  A -->|2| V
  K -->|2| V
  E -->|2| H
  E -->|3| X
  S -->|3| X
  K -->|2| X
  V -->|3| X
  V -->|7| J
  T -->|4| J
  Q -->|3| J
  S -->|3| J
  E -->|3| J
  H -->|2| J
  A -->|4| J
  X -->|4| J
```

## Dans le tronc commun

```mermaid
flowchart LR
  D1["D1 Une première simulation, de bout en bout"]
  M1["M1 Fonctions, exponentielle et échelles logarithmiques"]
  M2["M2 Du cercle à la sinusoïde"]
  M3["M3 Dériver et intégrer"]
  M4["M4 Vecteurs, matrices et systèmes"]
  M5["M5 Bases, rang et projections"]
  M6["M6 Nombres complexes et rotations"]
  M7["M7 Approcher une fonction, Taylor et séries"]
  M8["M8 Valeurs propres et directions privilégiées"]
  M9["M9 Dériver avec plusieurs variables"]
  M10["M10 Champs, divergence, rotationnel et laplacien"]
  M11["M11 Hasard et lois de probabilité"]
  M12["M12 Du hasard aux données"]
  P1["P1 Grandeurs, unités et ordres de grandeur"]
  P2["P2 Mouvement, forces et énergie"]
  P3["P3 Oscillations et ondes"]
  P4["P4 Chaleur, échanges et diffusion"]
  P5["P5 Des bilans aux équations locales"]
  P6["P6 Électricité et circuits"]
  I1["I1 Python pour calculer"]
  I2["I2 Tableaux NumPy et figures scientifiques"]
  I3["I3 Les nombres de la machine"]
  I4["I4 Algorithmes, structures et coût"]
  I5["I5 Un code scientifique fiable"]
  O1["O1 Construire un modèle"]
  O2["O2 Adimensionner et changer d’échelle"]
  N1["N1 Erreur, ordre et convergence"]
  N2["N2 Trouver une racine"]
  N3["N3 Interpoler et approcher"]
  N4["N4 Intégrer numériquement"]
  L1["L1 Résoudre un système linéaire"]
  L2["L2 Moindres carrés et QR"]
  L3["L3 SVD, ACP et pseudo-inverse"]
  L4["L4 Grandes matrices creuses et méthodes itératives"]
  F1["F1 Fourier et la convolution"]
  F2["F2 Échantillonnage, TFD et FFT"]
  S1["S1 Simuler une équation différentielle"]
  S2["S2 Systèmes raides et méthodes implicites"]
  S3["S3 Espace de phase, équilibres et stabilité"]
  E1["E1 Comprendre une équation aux dérivées partielles"]
  E2["E2 Différences finies pour la diffusion"]
  E3["E3 Transporter et propager"]
  A1["A1 Tirer au hasard, la méthode de Monte-Carlo"]
  A3["A3 Marches aléatoires et chaînes de Markov"]
  Q1["Q1 La chaîne de mesure"]
  Q2["Q2 Étalonner et exprimer une incertitude"]
  T1["T1 Descendre une pente"]
  T2["T2 Newton, quasi-Newton et ajustement non linéaire"]
  T3["T3 Optimiser sous contraintes"]
  T4["T4 Différentiation automatique et méthode adjointe"]
  K1["K1 Estimer, de la vraisemblance à Bayes"]
  R1["R1 Problèmes inverses et régularisation"]
  V1["V1 Vérifier et valider une simulation"]
  V2["V2 Propager des incertitudes dans une simulation"]
  H1["H1 Mesurer la performance et comprendre la mémoire"]
  M1 --> M2
  M2 --> M3
  M4 --> M5
  M3 --> M6
  M3 --> M7
  M5 --> M8
  M6 --> M8
  M7 --> M8
  M8 --> M9
  M9 --> M10
  M7 --> M11
  M11 --> M12
  M9 --> M12
  P1 --> P2
  M9 --> P2
  P2 --> P3
  P2 --> P4
  M10 --> P5
  P4 --> P5
  P4 --> P6
  P3 --> P6
  M1 --> I1
  D1 --> I1
  I1 --> I2
  M4 --> I2
  P1 --> I2
  I1 --> I3
  P1 --> I3
  M6 --> I3
  M7 --> I3
  M7 --> I4
  I2 --> I4
  I2 --> I5
  I3 --> I5
  P2 --> I5
  M11 --> I5
  D1 --> O1
  P4 --> O1
  M11 --> O1
  O1 --> O2
  P5 --> O2
  I3 --> N1
  I2 --> N1
  N1 --> N2
  I5 --> N2
  N1 --> N3
  M5 --> N3
  N3 --> N4
  I5 --> N4
  I4 --> N4
  M8 --> L1
  I3 --> L1
  I4 --> L1
  L1 --> L2
  M12 --> L2
  L2 --> L3
  L2 --> L4
  N2 --> L4
  P3 --> F1
  F1 --> F2
  I4 --> F2
  M11 --> F2
  O1 --> S1
  N4 --> S1
  S1 --> S2
  N2 --> S2
  L1 --> S2
  S1 --> S3
  N2 --> S3
  M10 --> S3
  P3 --> S3
  P5 --> E1
  F1 --> E1
  S1 --> E1
  E1 --> E2
  S2 --> E2
  L4 --> E2
  O2 --> E2
  E2 --> E3
  M12 --> A1
  N4 --> A1
  A1 --> A3
  P5 --> A3
  P6 --> Q1
  F2 --> Q1
  Q1 --> Q2
  L2 --> Q2
  L1 --> T1
  N2 --> T1
  T1 --> T2
  L2 --> T2
  Q1 --> T2
  T1 --> T3
  S1 --> T4
  T3 --> T4
  T2 --> K1
  N4 --> K1
  L3 --> R1
  E1 --> R1
  K1 --> R1
  E2 --> V1
  Q2 --> V1
  Q2 --> V2
  A1 --> V2
  S1 --> V2
  L4 --> H1
```

## Toutes les leçons

« Au total » compte tous les prérequis, récursivement.

| Leçon | Prérequis directs | Au total | Ouvre vers |
| --- | --- | ---: | --- |
| D1 Une première simulation, de bout en bout | — | 0 | I1, O1 |
| M1 Fonctions, exponentielle et échelles logarithmiques | — | 0 | M2, I1 |
| M2 Du cercle à la sinusoïde | M1 | 1 | M3 |
| M3 Dériver et intégrer | M2 | 2 | M6, M7 |
| M4 Vecteurs, matrices et systèmes | — | 0 | M5, I2 |
| M5 Bases, rang et projections | M4 | 1 | M8, N3 |
| M6 Nombres complexes et rotations | M3 | 3 | M8, I3 |
| M7 Approcher une fonction, Taylor et séries | M3 | 3 | M8, M11, I3, I4 |
| M8 Valeurs propres et directions privilégiées | M5, M6, M7 | 7 | M9, L1 |
| M9 Dériver avec plusieurs variables | M8 | 8 | M10, M12, P2 |
| M10 Champs, divergence, rotationnel et laplacien | M9 | 9 | P5, P7, S3 |
| M11 Hasard et lois de probabilité | M7 | 4 | M12, I5, O1, F2 |
| M12 Du hasard aux données | M11, M9 | 10 | L2, A1 |
| P1 Grandeurs, unités et ordres de grandeur | — | 0 | P2, I2, I3 |
| P2 Mouvement, forces et énergie | P1, M9 | 10 | P3, P4, I5 |
| P3 Oscillations et ondes | P2 | 11 | P6, P8, F1, S3 |
| P4 Chaleur, échanges et diffusion | P2 | 11 | P5, P6, O1 |
| P5 Des bilans aux équations locales | M10, P4 | 13 | O2, E1, E8, A3, A7 |
| P6 Électricité et circuits | P4, P3 | 13 | P7, Q1 |
| P7 Électromagnétisme | M10, P6 | 15 | — |
| P8 Optique, du rayon à l’onde | P3 | 12 | R5, J8 |
| I1 Python pour calculer | M1, D1 | 2 | I2, I3 |
| I2 Tableaux NumPy et figures scientifiques | I1, M4, P1 | 5 | I4, I5, N1 |
| I3 Les nombres de la machine | I1, P1, M6, M7 | 8 | I5, N1, L1, F4 |
| I4 Algorithmes, structures et coût | M7, I2 | 9 | N4, L1, F2 |
| I5 Un code scientifique fiable | I2, I3, P2, M11 | 16 | N2, N4 |
| O1 Construire un modèle | D1, P4, M11 | 14 | O2, F3, S1 |
| O2 Adimensionner et changer d’échelle | O1, P5 | 17 | E2, J11 |
| N1 Erreur, ordre et convergence | I3, I2 | 11 | N2, N3 |
| N2 Trouver une racine | N1, I5 | 18 | L4, S2, S3, T1 |
| N3 Interpoler et approcher | N1, M5 | 13 | N4, J8 |
| N4 Intégrer numériquement | N3, I5, I4 | 20 | S1, A1, K1 |
| L1 Résoudre un système linéaire | M8, I3, I4 | 14 | L2, S2, T1 |
| L2 Moindres carrés et QR | L1, M12 | 18 | L3, L4, A2, Q2, T2 |
| L3 SVD, ACP et pseudo-inverse | L2 | 19 | L5, K6, R1, X2 |
| L4 Grandes matrices creuses et méthodes itératives | L2, N2 | 23 | L5, E2, R4, R5, H1 |
| L5 Calculer des valeurs propres | L4, L3 | 25 | — |
| F1 Fourier et la convolution | P3 | 12 | F2, E1 |
| F2 Échantillonnage, TFD et FFT | F1, I4, M11 | 18 | F3, E11, Q1 |
| F3 Laplace, transformée en Z et systèmes linéaires | O1, F2 | 21 | F4, S6, K5 |
| F4 Filtrer un signal et une image | F3, I3 | 23 | F5, J8 |
| F5 Temps-fréquence et ondelettes | F4 | 24 | R2 |
| S1 Simuler une équation différentielle | O1, N4 | 23 | S2, S3, E1, A7, T4, K3, V2 |
| S2 Systèmes raides et méthodes implicites | S1, N2, L1 | 26 | E2, X3 |
| S3 Espace de phase, équilibres et stabilité | S1, N2, M10, P3 | 27 | S4, S5, S6, K4, J2 |
| S4 Bifurcations et chaos | S3 | 28 | K6, X3, J11 |
| S5 Conserver l’énergie pendant un million de pas | S3 | 28 | E8, K2, X6, J11 |
| S6 Commander un système | F3, S3 | 31 | T7 |
| E1 Comprendre une équation aux dérivées partielles | P5, F1, S1 | 28 | E2, A5, K6, R1 |
| E2 Différences finies pour la diffusion | E1, S2, L4, O2 | 36 | E3, E5, E10, E11, V1, H2, X2, X4, X5 |
| E3 Transporter et propager | E2 | 37 | E4, J5 |
| E4 Volumes finis, lois de conservation et chocs | E3 | 38 | E7, J10 |
| E5 Éléments finis | E2 | 37 | E6 |
| E6 Mécanique des solides | E5 | 38 | E9 |
| E7 Mécanique des fluides | E4 | 39 | E9, J4 |
| E8 Simuler des particules | S5, P5 | 30 | — |
| E9 Coupler plusieurs physiques et plusieurs échelles | E6, E7 | 42 | — |
| E10 Multigrille et sous-domaines | E2 | 37 | H6 |
| E11 Méthodes spectrales | F2, E2 | 38 | — |
| A1 Tirer au hasard, la méthode de Monte-Carlo | M12, N4 | 22 | A2, A3, A7, X1, V2, H4 |
| A2 Réduire la variance | A1, L2 | 25 | K4, V3, J10 |
| A3 Marches aléatoires et chaînes de Markov | A1, P5 | 26 | A5, A6, T6, K2, K3 |
| A5 Équations différentielles stochastiques | A3, E1 | 32 | — |
| A6 Événements discrets et files d’attente | A3 | 27 | J10 |
| A7 Simuler une foule d’agents | A1, S1, P5 | 28 | J6, J10 |
| Q1 La chaîne de mesure | P6, F2 | 21 | Q2, T2 |
| Q2 Étalonner et exprimer une incertitude | Q1, L2 | 26 | Q3, V1, V2, J2, J6 |
| Q3 Valider un moyen de mesure, MSA et Gage R&R | Q2 | 27 | Q4, J8 |
| Q4 Plans d’expériences | Q3 | 28 | V3 |
| T1 Descendre une pente | L1, N2 | 21 | T2, T3 |
| T2 Newton, quasi-Newton et ajustement non linéaire | T1, L2, Q1 | 30 | T5, K1, J2, J3, J8 |
| T3 Optimiser sous contraintes | T1 | 22 | T4, T5, R2 |
| T4 Différentiation automatique et méthode adjointe | S1, T3 | 28 | K6, X1, V4 |
| T5 Programmes linéaires et quadratiques | T3, T2 | 32 | T6 |
| T6 Optimisation combinatoire, évolutionnaire et multiobjectif | T5, A3 | 39 | T7, X6 |
| T7 Commande optimale et commande prédictive | S6, T6 | 45 | X7, J9 |
| K1 Estimer, de la vraisemblance à Bayes | T2, N4 | 33 | K2, K3, R1, V3 |
| K2 Explorer une loi avec MCMC | K1, A3, S5 | 42 | V5 |
| K3 Observabilité et filtre de Kalman | K1, A3, S1 | 40 | K4, K5, K6, X7 |
| K4 EKF, UKF et filtres particulaires | K3, S3, A2 | 43 | J6 |
| K5 Identifier un système | F3, K3 | 42 | X3 |
| K6 Assimilation de données | K3, T4, S4, E1, L3 | 47 | — |
| R1 Problèmes inverses et régularisation | L3, E1, K1 | 40 | R2, X1, V5 |
| R2 Parcimonie et variation totale | R1, F5, T3 | 45 | R3, R4, X6 |
| X1 Apprendre à partir de données scientifiques | T4, A1, R1 | 44 | R3, X3, X4, X5 |
| R3 Déconvolution et restauration d’images | R2, X1 | 49 | R5 |
| R4 Transformée de Radon et tomographie | R2, L4 | 47 | J7 |
| R5 Reconstruction 3D et imagerie computationnelle | L4, P8, R3 | 52 | — |
| V1 Vérifier et valider une simulation | E2, Q2 | 41 | V5, J1, J3, J4, J5, J10 |
| V2 Propager des incertitudes dans une simulation | Q2, A1, S1 | 34 | V4, X7, J3 |
| V3 Modèles de substitution et processus gaussiens | K1, A2, Q4 | 39 | V4, V5, X5 |
| V4 Analyse de sensibilité | V2, V3, T4 | 45 | J9 |
| V5 Calibrer un modèle avec son défaut | K2, V3, V1, R1 | 56 | X7 |
| H1 Mesurer la performance et comprendre la mémoire | L4 | 24 | H2, J13 |
| H2 C++ pour le calcul | H1, E2 | 38 | H3 |
| H3 Code compilé, SIMD et Numba | H2 | 39 | H4, J4 |
| H4 Parallélisme sur processeur | H3, A1 | 41 | H5, H6 |
| H5 Calcul sur GPU et précision mixte | H4 | 42 | — |
| H6 Calcul distribué et MPI | H4, E10 | 43 | — |
| X2 Réduire un modèle, POD et DMD | L3, E2 | 38 | X7, J13 |
| X3 Simulation différentiable et Neural ODE | X1, S2, S4, K5 | 52 | X6 |
| X4 Réseaux informés par la physique | X1, E2 | 49 | J13 |
| X5 Opérateurs neuronaux, DeepONet et FNO | X1, E2, V3 | 54 | J13 |
| X6 Découvrir des lois et construire des modèles hybrides | R2, T6, X3, S5 | 59 | — |
| X7 Jumeaux numériques | K3, X2, V5, T7, V2 | 66 | J12 |
| J1 Trajectoire avec frottements | V1 | 42 | — |
| J2 Oscillateur mécanique amorti | T2, Q2, S3 | 38 | — |
| J3 Thermique d’un bâtiment | T2, V2, V1 | 46 | — |
| J4 Écoulement autour d’un obstacle | E7, V1, H3 | 48 | — |
| J5 Propagation d’une onde acoustique | E3, V1 | 43 | — |
| J6 Localiser un robot par fusion de capteurs | K4, Q2, A7 | 46 | — |
| J7 Reconstruction tomographique | R4 | 48 | — |
| J8 Contrôle dimensionnel par vision | P8, Q3, N3, T2, F4 | 38 | — |
| J9 Optimiser un système énergétique | T7, V4 | 55 | — |
| J10 Trafic et files d’attente | A7, A6, E4, V1, A2 | 49 | — |
| J11 Système planétaire | S5, O2, S4 | 32 | — |
| J12 Construire un jumeau numérique | X7 | 67 | — |
| J13 Solveur physique contre modèle neuronal | X4, X5, X2, H1 | 58 | — |
