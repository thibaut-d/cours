# Cursus de référence en calcul scientifique

Recherche du 22 décembre 2026 pour le [parcours de simulation](../superpowers/specs/2026-12-22-simulation/README.md).
« Lu » : la page ou le document a été ouvert. « Extrait » : seul un résumé de recherche a été vu ; à reconfirmer avant
de le citer dans une leçon.

## Ce que les cursus ont changé dans le programme

| Constat | Source | Conséquence ici |
| --- | --- | --- |
| Les nombres flottants viennent **avant** les systèmes linéaires | MIT 18.335 | I3 précède N1 et L1 |
| Le projet compte pour 40 à 50 % de la note | MIT 18.335, 18.336, 18.337 | Treize études de cas complètes, dont quatre dans le tronc |
| Fourier fait partie du socle, avec l’algèbre et les équations différentielles | MIT 18.085 | F1 et F2 dans le tronc, avant les EDP |
| Différentiation automatique et adjoint sont enseignés avec la simulation | MIT 18.337 | T4 dans le tronc, avant toute IA |
| Optimisation continue et simulation stochastique au cœur du master | EPFL | T1 à T3, A1 et A3 dans le tronc |
| Des domaines d’application complètent les maths et l’informatique | EPFL, TUM, ETH | Itinéraires séparés après un tronc commun |
| Savoir séparer erreur de modèle, de discrétisation et d’arrondi | Rüde et coll. | V1 dans le tronc |
| Une référence faible fausse beaucoup de résultats d’IA | McGreivy et Hakim | X1, X4, X5 et J13 comparent à un solveur bien réglé |

## Cursus et cours

| Source | Contenu utile | Vu |
| --- | --- | --- |
| MIT 18.085, Computational Science and Engineering I | Algèbre appliquée, équations différentielles, Fourier, algorithmes | Lu, programme |
| MIT 18.335, Introduction to Numerical Methods, automne 2025 | Flottants, conditionnement, LU, QR, SVD, Krylov, quasi-Newton, MCMC, mémoire ; projet 40 % | Lu |
| MIT 18.336, méthodes numériques pour les EDP | EDP ; projet 50 % | Lu |
| MIT 18.337, 2026 | Différentiation automatique, adjoints, équations différentielles neuronales, calcul parallèle, GPU ; projet 40 % | Lu |
| [EPFL, master CSE](https://www.epfl.ch/education/master/wp-content/uploads/2022/02/SB_CSE_MA-1.pdf), plaquette de juillet 2026 | 120 ECTS ; analyse numérique, optimisation, calcul parallèle, apprentissage, simulation stochastique ; stage et projets | Lu |
| [TUM, master CSE](https://www.cit.tum.de/en/cit/studies/degree-programs/master-computational-science-engineering/) | 120 ECTS ; programmation avancée et parallèle, calcul scientifique, un domaine d’application | Lu en partie |
| Waterloo, Computational Mathematics | Cinq domaines, quatre cours obligatoires, projet de quatre mois | Lu |
| [ETH Zurich, master CSE](https://ethz.ch/en/studies/master/degree-programmes/engineering-sciences/computational-science-and-engineering.html) | Maths, informatique et domaines d’application | Extrait |
| [Sorbonne Université, brochure de master](https://sciences.sorbonne-universite.fr/sites/default/files/media/2025-12/Brochuremaster2526.pdf) | Éléments finis, différences finies, méthodes spectrales et particulaires, calcul intensif | Extrait, brochure non ouverte |
| [Rüde, Willcox, McInnes, De Sterck, Research and Education in CSE](https://arxiv.org/abs/1610.02608) | Compétences attendues en licence et en master | Lu en partie |

## Références de méthode

| Sujet | Source | Vu |
| --- | --- | --- |
| Incertitude de mesure | [JCGM, publications](https://www.bipm.org/en/committees/jc/jcgm/publications) : GUM (JCGM 100:2008 et amendement de 2026), suppléments 101 et 102, 106 sur la conformité, vocabulaire VIM 200:2012 | Page lue ; guides à ouvrir pour Q2 |
| Convergence de grille | [NASA, tutoriel](https://www.grc.nasa.gov/www/wind/valid/tutorial/spatconv.html) : ordre observé 1,786 pour 2 attendu ; facteur de sécurité 3,0 avec deux grilles, 1,25 avec trois ; rapport de raffinement d’au moins 1,1 | Lu |
| Vérification et validation | ASME V&V 20-2009 et VVUQ 1-2022 | Extrait |
| IA et équations | [McGreivy et Hakim, Nature Machine Intelligence, 2024](https://doi.org/10.1038/s42256-024-00897-5) ([prépublication](https://arxiv.org/abs/2407.07218)) : parmi les articles qui annoncent battre une méthode classique, 79 % (60 sur 76) la comparent à une référence faible | Extrait |
| Python dans le navigateur | Pyodide, licence MPL-2.0, avec NumPy et SciPy | Lu en partie ; poids et tenue sur téléphone non mesurés |

## À faire avant d’écrire une leçon

Ce document justifie la structure du parcours, pas le contenu des cartes. Chaque leçon ouvre ses propres sources
primaires.
