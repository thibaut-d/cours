# Parcours « Modélisation, simulation et calcul scientifique » : conception

22 décembre 2026. **Architecture validée par l’auteur le 22 décembre 2026. Pilote de deux leçons en brouillon.**
[Suivi](../../../../todo/2026-12-22-parcours-simulation.md).

## L’essentiel

- **118 leçons, environ 571 heures d’étude**, de la terminale scientifique au master.
- Un **tronc commun** de 59 leçons et 236 heures, mise à niveau comprise. Il suffit pour mener une simulation complète.
- Sept **spécialisations** au choix, de 53 à 143 heures en plus du tronc.
- Treize **études de cas** : les projets demandés.
- Quatre **cas suivis** reviennent d’une leçon à l’autre : une pièce chauffée, un oscillateur, un ballon, un guichet.
- Un script vérifie qu’aucune notion déclarée n’est utilisée avant d’être enseignée.

## Où trouver chaque livrable

| Demandé | Document |
| --- | --- |
| Audit du catalogue | [Audit](../../../audits/2026-12-22-simulation/README.md) |
| Cursus universitaires | [Recherche](../../../recherche/2026-12-22-simulation-cursus-de-reference.md) |
| Référentiel de compétences | [competences.md](competences.md) |
| Syllabus, objectifs de chaque chapitre, durées, itinéraires | [syllabus.md](syllabus.md) |
| Graphe des prérequis | [graphe.md](graphe.md) |
| Inventaire des simulations et composants | [simulations.md](simulations.md) et [composants à développer](#composants-à-développer) |
| Feuille de route | [Plan de production](../../plans/2026-12-22-simulation-production.md) |
| Suivi entre sessions | [Suivi](../../../../todo/2026-12-22-parcours-simulation.md) |

La source unique est [programme.yaml](programme.yaml), avec [objectifs.yaml](objectifs.yaml). Le script
[parcours-simulation.mjs](../../../../scripts/parcours-simulation.mjs) la contrôle et produit le syllabus, le graphe, les
compétences et l’inventaire.

## Architecture

```mermaid
flowchart LR
  A["Mise à niveau<br>5 leçons, 12 h"] --> B["Tronc commun<br>54 leçons, 224 h"]
  B --> C["Spécialisations<br>45 leçons, 247 h"]
  C --> D["Modules avancés<br>14 leçons, 88 h"]
```

- **Mise à niveau** : première simulation, fonctions, sinusoïdes, unités, Python.
- **Tronc commun** : modéliser, calculer, ajuster à des mesures et valider.
- **Spécialisations** : le niveau d’un cours de master dans un domaine.
- **Modules avancés** : ouvertures vers la recherche.

Une leçon ne dépend jamais d’un niveau plus élevé que le sien. À l’entrée, on suppose le calcul littéral, les équations
simples, les puissances, les proportions et pourcentages, la lecture d’un graphique, Pythagore, les vecteurs du plan et la
trigonométrie du triangle.

### Ce qui change par rapport au programme indicatif

| Choix | Raison |
| --- | --- |
| Une simulation complète dès la première leçon | Montrer le but avant les outils |
| Nombres de la machine avant l’algèbre numérique | Sans arrondi, le conditionnement perd son enjeu |
| Fourier avant les EDP | Nécessaire à l’analyse de stabilité |
| Mesure avant estimation et problèmes inverses | Il faut un modèle de bruit |
| MCMC dans l’estimation | Demande Bayes et les chaînes de Markov |
| Processus gaussiens et optimisation bayésienne dans les incertitudes | La calibration s’en sert |
| Différentiation automatique et adjoint dans le tronc | Utiles bien au-delà de l’IA |
| Vérification et validation dans le tronc | C’est un objectif central, pas une option |

**Ajouts** : intégrateurs qui conservent l’énergie, méthodes spectrales, multigrille, commande prédictive, C++ pour le
calcul.

### Approches comparées

| Approche | Avantage | Limite |
| --- | --- | --- |
| Suivre les 18 parties dans l’ordre | Simple | Une longue suite de maths avant la première simulation |
| N’écrire que des projets | Motivant | Trous dans les prérequis, difficiles à vérifier |
| **Tronc, itinéraires et cas suivis** | Utile tôt, vérifiable, plusieurs sorties | Demande un ordre strict : **retenue** |

## Les quatre cas suivis

Ces nombres sont vérifiés par un test. Les leçons les reprennent à l’identique. Les cas sont synthétiques : ils ne
décrivent aucun lieu réel.

**La pièce chauffée.** Pertes 40 W/K, capacité thermique 1,44 MJ/K, chauffage 600 W, dehors 5 °C, départ 20 °C.

- Constante de temps : 10 h. Chauffage coupé, il fait 10,52 °C après 10 h.
- Euler avec un pas d’une heure annonce 10,23 °C. Le calcul explose si le pas dépasse 20 h.
- Mur de 20 cm, diffusivité 8·10⁻⁷ m²/s : temps de diffusion de 13,9 h. Avec des cases de 1 cm, le schéma explicite
  impose un pas d’au plus 62,5 s.

**L’oscillateur.** Masse 1 kg, raideur 100 N/m, frottement 2 kg/s.

- Pulsation propre 10 rad/s, amortissement réduit 0,1, amplification maximale 5,03, pseudo-période 0,632 s.

**Le ballon.** 0,43 kg, 22 cm de diamètre, 25 m/s sous 40°, air à 1,2 kg/m³. Coefficient de traînée constant, supposé
égal à 0,25.

- Portée : 62,7 m sans air, 40,1 m avec air. Sans air, Euler au pas de 0,1 s annonce 64,7 m.

**Le guichet.** Un service dure une minute en moyenne ; arrivées de Poisson, durées de service exponentielles.

- Temps passé sur place : 5 min à 80 % de charge, 20 min à 95 %.

## Forme d’une leçon

Les règles du dépôt s’appliquent : très visuel, une idée par carte, phrases courtes, français et anglais. Repère de
taille : 25 à 35 cartes pour une leçon de 4 heures, sans limite imposée.

| Étape demandée | Où elle se trouve |
| --- | --- |
| 1. Problème concret | Introduction, avec contexte, objectifs et prérequis reliés |
| 2. Intuition | Premières cartes du chapitre |
| 3. Représentation visuelle | L’image de chaque carte |
| 4. Construction du modèle | Une carte par terme ajouté |
| 5. Formalisation et démonstration | Formule sur la carte, démonstration dans « en savoir plus » |
| 6. Exemple numérique | Carte avec un calcul à refaire à la main |
| 7. Implémentation | Extrait de Python testé, avec sa sortie |
| 8. Expérimentation | Simulation, après une prédiction |
| 9. Erreurs et limites | Fin du chapitre, avec un tableau de comparaison des méthodes |
| 10. Exercices corrigés | Questions de fin de chapitre, de la lecture au calcul puis au choix |

Les dix étapes couvrent la leçon, chapitre après chapitre. Une étape sans objet pour une notion est sautée.

- **Notations** : chaque symbole est défini dans chaque leçon. Unités SI. Vecteurs et matrices en gras.
- **Comparer des méthodes** : toujours précision, stabilité, coût et domaine de validité.
- **Théorème** : ses hypothèses sont sur la carte, avec un cas où l’une d’elles manque.

## Code et résultats

- Python avec NumPy et SciPy. Numba, C++, CUDA et MPI seulement là où la leçon les enseigne.
- Le code vit dans des fichiers à côté de la leçon. Un test l’exécute et compare la sortie affichée.
- Une simulation du navigateur est une fonction TypeScript pure. Un test la compare au résultat de Python.
- Toute valeur affichée vient d’un calcul rejouable, avec une graine fixée s’il y a du hasard.
- Un résultat CUDA ou MPI jamais exécuté est signalé comme tel, ou retiré.

## Composants à développer

| Composant | Base existante | Première utilisation |
| --- | --- | --- |
| Moteur de simulation : réglages, prédiction, lecture, pause, pas à pas, retour | Expériences de l’atlas | Pilote |
| Onze gabarits de dessin, [détaillés ici](simulations.md) | Figures de l’atlas | Au fil des vagues |
| Extrait de code avec sortie vérifiée | Bloc de code de l’atlas | Pilote |
| Sujet « Simulation et calcul scientifique » | Liste fermée des sujets | Pilote |
| Figures calculées par script | Figures de trigonométrie | Pilote |
| Page de parcours : parties, itinéraires, prérequis, durées | Liste actuelle | Vague 1 |
| Encadré « avant de commencer » : prérequis avec liens | Aucun | Vague 1 |

**Accessibilité** : tout au clavier, résultat donné aussi en texte, aucune information par la couleur seule, respect du
réglage « réduire les animations », image fixe lisible sans JavaScript, vérification sur téléphone et ordinateur.

**Python dans le navigateur** (Pyodide) : non retenu au départ. Son poids et sa tenue sur téléphone ne sont pas mesurés.
À réexaminer après la vague 1.

## Sources et licences

Sources primaires ou universitaires, ouvertes leçon par leçon. Données synthétiques ou publiques, avec leur licence notée.
Aucune figure copiée. Une norme payante est citée, jamais recopiée.

## Ce qui touche aux règles du site

La validation de l’architecture vaut accord sur ces quatre points, sauf avis contraire.

1. **Projets** : écrits comme des études de cas, sans note ni examen, avec code et données téléchargeables.
2. **Schémas** : SVG dessinés par Claude ou calculés par script, comme en trigonométrie. Photos toujours faites par
   Codex. AGENTS.md § 7 sera complété après validation.
3. **Code** : extraits courts visibles sur certaines cartes, et plus seulement dans « en savoir plus ».
4. **Leçons communes** avec la vision et la trigonométrie : écrites une seule fois, selon la
   [table de l’audit](../../../audits/2026-12-22-simulation/README.md#leçons-communes-avec-le-parcours-de-vision).

## Contrôles faits et limites

- Le script vérifie : une notion enseignée une seule fois et avant son usage, les niveaux, l’absence de cycle, les leçons
  reliées, un objectif par chapitre, la couverture de chaque point du programme demandé, l’ordre de production.
- Un agent distinct a relu le programme. Il a trouvé des prérequis oubliés, des dépendances inutiles et des leçons trop
  chargées. Ses points certains sont corrigés, ainsi que la plupart de ses points discutables.
- **Limite** : le script ne voit que les notions déclarées. Chaque leçon revérifie donc ses prérequis à l’écriture.
- **Limite** : les durées sont des estimations, sans mesure auprès de lecteurs.
