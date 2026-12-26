# Parcours « Robotique intelligente » — plan proposé

Proposition du 19 décembre 2026, validée le même jour par l’auteur (« lance la création des cours »), cours 20 compris. [Cahier des charges commun](../docs/superpowers/specs/2026-12-19-robotique-intelligente-design.md). [Retour au suivi](../TODO.md).

## Demande de l’auteur

Les idées de départ, notées en vrac : calculs de géométrie dans l’espace (matrices de transformation, quaternions,
angles d’Euler RPY et leurs dangers, vecteur de rotation), architectures de robots, bras robotisés (actionneurs,
moins ou plus de six degrés de liberté, pilotage de l’outil ou des articulations, limites angulaires),
évitement d’obstacles sans que le bras se heurte en se contorsionnant, sécurité des personnes, moyens d’acquisition
(caméra, caméra 3D, détection et segmentation par IA, SLAM, navigation inertielle, autres localisations),
ROS 2, Gazebo et ses alternatives, Isaac Sim, jumeau numérique (bonnes pratiques et limites).

## Cours étudiés pour bâtir le plan

- K. Lynch et F. Park, *Modern Robotics* (Cambridge, 2017) et le cours ME 449 de Northwestern : mouvements des
  solides, modèle direct, cinématique différentielle, modèle inverse, planification. [Livre et vidéos](https://hades.mech.northwestern.edu/index.php/Modern_Robotics),
  [ME 449](https://hades.mech.northwestern.edu/index.php/ME_449_Robotic_Manipulation).
- Programmes RBE 501 et RBE 3001 (WPI), ME 740 (Boston University) : même progression, de la pose à la commande.
- Siciliano et coll., *Robotics: Modelling, Planning and Control* ; P. Corke, *Robotics, Vision and Control* (à
  consulter pendant la rédaction pour les conventions et les exemples chiffrés).
- Normes de sécurité : ISO 10218-1 et -2 révisées en 2025, qui intègrent le contenu de l’ISO/TS 15066 sur les
  applications collaboratives et ajoutent les classes de robots et la cybersécurité
  ([ANSI](https://blog.ansi.org/iso-10218-1-2025-robots-and-robotic-devices-safety/),
  [The Robot Report](https://www.therobotreport.com/iso-10218-industrial-robot-safety-standard-receives-major-overhaul/)).
- Documentation ROS 2 (Jazzy, Kilted, Lyrical), [Gazebo Jetty](https://gazebosim.org/docs/all/release_notes/),
  [Isaac Sim 5 et Isaac Lab](https://developer.nvidia.com/blog/announcing-general-availability-for-nvidia-isaac-sim-5-0-and-nvidia-isaac-lab-2-2),
  MoveIt 2, Nav2.
- Écart simulation-réalité : Aljalbout et coll., *The Reality Gap in Robotics* (2025,
  [arXiv 2510.20808](https://arxiv.org/abs/2510.20808)) ; Muratore et coll., *Robot Learning from Randomized
  Simulations* ([arXiv 2111.00956](https://arxiv.org/abs/2111.00956)) ;
  [Isaac Lab, de la simulation au réel](https://docs.nvidia.com/learning/physical-ai/getting-started-with-isaac-lab/latest/robot-learning-fundamentals/08-simulation-to-reality.html).

Ce que ces cours ont en commun et que le plan reprend : on fixe d’abord les repères et les représentations des
rotations, puis on construit le modèle direct, la cinématique différentielle (jacobienne, singularités) et le
modèle inverse, avant la planification et la commande. Le plan y ajoute ce que les cours universitaires traitent
peu et que l’auteur demande : sécurité normative, perception, outils logiciels et jumeau numérique.

## Choix de forme

- Même format que les parcours vision et MLOps : cours du supérieur, bilingue, sans TP, cartes illustrées,
  schémas SVG dessinés par Claude, code et démonstrations seulement dans « En savoir plus ».
- Lecteur visé : il connaît les vecteurs, les matrices et un peu de programmation ; il découvre la robotique.
- Chaque cours part d’une question concrète posée par le fil rouge et se termine par une décision.
- Nouveau sujet `robotique` dans `src/lecon/sujets.ts` et page de parcours bilingue, comme pour la vision.
  Numéros `ordre` à la suite des leçons existantes (à vérifier au moment de créer les fiches).
- Liens vers le parcours vision : « De la caméra à la carte » (calibration, repères REP 105), « Profondeur et
  reconstruction 3D », « Détection et segmentation », « Contrôle visuel industriel ».

## Fil rouge proposé

Un atelier simulé. Un robot mobile porte un bras collaboratif à six axes. Il va chercher des bacs de rondelles,
saisit les pièces en vrac avec une caméra 3D et les charge dans la machine de contrôle visuel du dernier cours du
parcours vision. Des opérateurs travaillent à côté. Ce cas sert toutes les parties : poses de la pièce et de la
caméra, choix du bras, évitement du carter de la machine, vitesse près des personnes, localisation du robot
mobile, simulation puis jumeau de la cellule. Un bras à sept axes et un robot SCARA servent de contre-exemples.
Les données sont simulées et annoncées comme telles.

## Plan en 21 cours et 7 parties

### Partie A — Décrire une position et une orientation dans l’espace

| N° | Cours | Question de départ | Contenu | Ce que le lecteur doit savoir justifier |
| --- | --- | --- | --- | --- |
| 1 | Repères et poses | La caméra voit la pièce : où la pince doit-elle aller ? | Repère monde, base, bride, outil, caméra, pièce. Pose = position + orientation. Chaîne de repères. Main droite, unités, conventions ROS (REP 103). Transformation d’un point et d’un repère : deux lectures d’une même opération. | Écrire la chaîne monde → base → outil → pièce et repérer une transformation inversée. |
| 2 | Matrices de transformation homogènes | Comment composer les poses sans se tromper ? | Matrice de rotation (colonnes = axes du repère), propriétés de SO(3), matrice 4 × 4 de SE(3), composition, ordre de multiplication, inverse sans inversion générale. Dérive numérique et réorthonormalisation. | Refaire une composition de trois poses, expliquer pourquoi A·B ≠ B·A et calculer l’inverse à la main. |
| 3 | Angles d’Euler et RPY : lisibles mais dangereux | Pourquoi l’opérateur lit-il « 0, 90, 0 » et pourquoi le robot fait-il un tour sur lui-même ? | Les 12 conventions, rotations intrinsèques et extrinsèques, RPY (roulis, tangage, lacet) et ZYX. Blocage de cardan, sauts à ±180°, ordre implicite des logiciels et des constructeurs, interpolation qui part de travers, moyenne d’angles fausse. Quand les garder : affichage et saisie humaine. | Reconnaître une singularité, convertir sans perdre la convention, refuser d’interpoler en angles d’Euler. |
| 4 | Quaternions de rotation : la méthode économique | Comment stocker, composer et interpoler des milliers d’orientations ? | Quaternion unitaire, lien axe-angle, composition et coût de calcul comparé aux matrices, normalisation, q et −q pour la même rotation, SLERP. Pièges : ordre (x, y, z, w) dans ROS et (w, x, y, z) ailleurs, conventions de Hamilton et JPL. | Composer deux rotations, choisir le bon signe avant d’interpoler, détecter une inversion d’ordre des composantes. |
| 5 | Vecteur de rotation et autres représentations | Quelle représentation choisir pour un contrôleur, un filtre ou un réseau de neurones ? | Axe-angle et vecteur de rotation, formule de Rodrigues, exponentielle et logarithme (so(3), se(3)), torseurs et vis de Lynch et Park. Représentation continue à 6 nombres pour l’apprentissage. Tableau comparatif : coût, lisibilité, singularités, unicité, interpolation, usages. | Choisir la représentation selon l’usage et justifier les conversions aux frontières du système. |

### Partie B — Architectures et mécanique

| N° | Cours | Question de départ | Contenu | Ce que le lecteur doit savoir justifier |
| --- | --- | --- | --- | --- |
| 6 | Architectures de robots | Quel robot pour quelle tâche ? | Bras série anthropomorphe, SCARA, cartésien et portique, parallèle (delta), cobots. Robots mobiles : différentiel, omnidirectionnel et mecanum, Ackermann, à pattes, humanoïdes, drones. Manipulateurs mobiles. Espace de travail, charge, cadence, précision et répétabilité. | Choisir une architecture sur un cahier des charges et distinguer précision et répétabilité. |
| 7 | Actionneurs et transmission | Pourquoi le bras ne revient-il pas exactement au même point avec une charge ? | Moteurs sans balais, réducteurs (harmonique, cycloïdal, planétaire), jeu, rigidité, frottement, rendement et réversibilité. Codeurs absolus et incrémentaux, codeurs côté moteur et côté sortie, freins, capteurs de couple, actionneurs élastiques et à entraînement quasi direct. Boucles imbriquées courant, vitesse, position. Échauffement et limites de couple. Mention de l’hydraulique et du pneumatique. | Relier une erreur de position au réducteur ou à la flexion, et expliquer ce que permet la mesure du couple. |

### Partie C — Bras manipulateurs

| N° | Cours | Question de départ | Contenu | Ce que le lecteur doit savoir justifier |
| --- | --- | --- | --- | --- |
| 8 | Modèle géométrique direct | Connaissant les six angles, où est la pince ? | Chaîne de transformations, paramètres de Denavit-Hartenberg et formule des produits d’exponentielles, description URDF. Espace de travail atteignable et espace dextre. | Calculer la pose de l’outil d’un bras plan à trois axes et lire un fichier de description. |
| 9 | Moins, six ou plus de six degrés de liberté | Pourquoi six axes, et que gagne-t-on avec un septième ? | Une pose rigide = six grandeurs. Robots à quatre axes (palettiseur, SCARA) et cinq axes : orientations interdites. Six axes : nombre fini de solutions (jusqu’à huit pour un poignet sphérique). Sept axes : redondance, mouvement propre du coude, espace nul. | Dire si une tâche est faisable avec quatre, cinq ou six axes et montrer le mouvement propre d’un bras à sept axes. |
| 10 | Piloter les articulations ou piloter l’outil | Pourquoi le même déplacement prend-il deux chemins différents ? | Mouvement articulaire (point à point) et mouvement cartésien (ligne droite, arc). Modèle inverse analytique et numérique, jacobienne, cinématique différentielle. Singularités de poignet, d’épaule et de coude, vitesses articulaires qui explosent, manipulabilité. Changement de configuration (coude haut ou bas, poignet retourné). Profils de vitesse. | Prédire où un mouvement cartésien traverse une singularité et choisir le mode de pilotage. |
| 11 | Limites articulaires et atteignabilité | La pose est dans l’espace de travail : pourquoi le robot refuse-t-il ? | Butées, axes multitours, enroulement des câbles et du faisceau de l’outil, orientations atteignables selon la position, choix de la branche du modèle inverse, continuité d’une trajectoire, recentrage des axes. | Expliquer un refus de mouvement et choisir une solution inverse qui reste loin des butées. |
| 12 | Planifier et éviter les obstacles | Comment entrer dans la machine sans que le coude touche le carter ? | Espace des configurations, modèle de collision (maillages simplifiés, marges), autocollision et matrice des paires autorisées. Planificateurs par échantillonnage (RRT, PRM), par optimisation (CHOMP, STOMP, TrajOpt), sur GPU (cuRobo). Évitement par l’espace nul pour un bras à sept axes, volume balayé, paramétrage temporel, replanification en ligne. MoveIt 2. | Lire une scène de planification, expliquer pourquoi la pince passe et le coude non, choisir les marges. |

### Partie D — Sécurité des personnes

| N° | Cours | Question de départ | Contenu | Ce que le lecteur doit savoir justifier |
| --- | --- | --- | --- | --- |
| 13 | Sécurité humaine | Peut-on retirer la barrière autour du bras ? | Appréciation du risque (ISO 12100). ISO 10218-1 et -2 de 2025, qui intègrent les applications collaboratives : guidage manuel, surveillance de vitesse et de distance, limitation de puissance et de force (l’ancien arrêt contrôlé de sécurité devient la fonction « immobilisation surveillée »). Distances de sécurité (ISO 13855), fonctions de sécurité et niveaux de performance (ISO 13849), arrêts d’urgence. Robots mobiles (ISO 3691-4). Règlement européen « machines » 2023/1230. Pourquoi une détection par IA ne suffit pas comme fonction de sécurité. Cybersécurité. | Dire quel mode collaboratif convient à la cellule et ce qu’il faut prouver avant de retirer une protection. |

### Partie E — Percevoir et se localiser

| N° | Cours | Question de départ | Contenu | Ce que le lecteur doit savoir justifier |
| --- | --- | --- | --- | --- |
| 14 | Capteurs et perception | Où est chaque rondelle dans le bac ? | Caméra 2D et calibration, calibration main-œil (AX = XB). Caméras 3D : stéréo, lumière structurée, temps de vol, lidar. Nuages de points. Détection, segmentation et estimation de pose 6D par IA, détection de prises. Synchronisation, latence, reflets et pièces brillantes. | Choisir un capteur pour la scène, propager une erreur de calibration jusqu’à la pince. |
| 15 | Localisation et navigation | Comment le robot mobile sait-il où il est dans l’atelier ? | Odométrie des roues, centrale inertielle et dérive de la double intégration, fusion par filtre de Kalman étendu. SLAM lidar et visuel, fermeture de boucle. Autres moyens : GNSS RTK en extérieur, balises ultra-large bande, marqueurs visuels (AprilTag), repères au sol. Navigation (Nav2), cartes de coût, évitement d’obstacles mobiles. Accostage précis devant la machine. | Expliquer une dérive, choisir les capteurs à fusionner et la précision d’accostage atteignable. |

### Partie F — Logiciel, simulation et jumeau numérique

| N° | Cours | Question de départ | Contenu | Ce que le lecteur doit savoir justifier |
| --- | --- | --- | --- | --- |
| 16 | ROS 2 | Comment faire parler la caméra, le planificateur et le bras ? | Nœuds, topics, services, actions, paramètres, lancement. DDS et qualité de service. tf2 (retour aux repères du cours 1), URDF et xacro, ros2_control, MoveIt 2, Nav2. Nœuds à cycle de vie, temps réel, sécurité (SROS2). Distributions et durées de support. | Dessiner le graphe ROS 2 de la cellule et diagnostiquer un message perdu par une qualité de service incompatible. |
| 17 | Gazebo et ses alternatives | Quel simulateur pour tester avant d’allumer le robot ? | Ce que simule un simulateur : géométrie, dynamique, contacts, capteurs, temps. Moteurs physiques. Gazebo (versions et couplage avec ROS 2), MuJoCo, Webots, PyBullet, CoppeliaSim, Drake, Genesis, Newton, moteurs de jeu. Grille de choix : fidélité des contacts, rendu des capteurs, vitesse, parallélisme, intégration ROS 2, licence, communauté. | Choisir un simulateur pour un besoin donné et citer ce qu’il simule mal. |
| 18 | Isaac Sim et Isaac Lab | Quand le simulateur de NVIDIA vaut-il le matériel qu’il demande ? | Omniverse et OpenUSD, PhysX, capteurs rendus par lancer de rayons, génération de données synthétiques (Replicator), pont ROS 2, Isaac Lab pour l’apprentissage par renforcement massivement parallèle. Exigences matérielles, licence, part ouverte et part fermée. | Décider entre Gazebo et Isaac Sim pour la cellule selon l’objectif. |
| 19 | Faire un bon jumeau numérique | La simulation dit « ça passe » : peut-on la croire ? | Modèle, simulation, ombre et jumeau numérique : les différences. Fidélité choisie selon la question posée. Identification des paramètres (masses, frottements, latences, réponse des actionneurs), synchronisation avec la cellule réelle, versions du modèle, mesures de l’écart. Randomisation de domaine. Limites : contacts, câbles, objets déformables, usure, latences, coût d’entretien. Un jumeau ne prouve pas la sécurité. Bonnes pratiques : vérifier unités, repères et horloges avant d’accuser la physique, valider sur le robot réel. | Dresser la liste de ce que le jumeau de la cellule doit reproduire et de ce qu’il faut mesurer sur le robot réel. |

### Partie G — Intelligence et synthèse

| N° | Cours | Question de départ | Contenu | Ce que le lecteur doit savoir justifier |
| --- | --- | --- | --- | --- |
| 20 | Robots qui apprennent | Quand remplacer la programmation par l’apprentissage ? | Apprentissage par démonstration (téléopération, politiques à diffusion), apprentissage par renforcement en simulation, modèles vision-langage-action. Ce qu’ils apportent (vrac, objets variés) et ce qu’ils ne garantissent pas (trajectoire vérifiable, sécurité). Architecture mixte : politique apprise encadrée par planificateur, limites et fonctions de sécurité classiques. | Placer une politique apprise dans la cellule sans lui confier la sécurité. |
| 21 | Dynamique et commande en effort | Comment poser une pièce sans la cogner ni la lâcher ? | Voir « Complément du 21 décembre ». | Choisir entre commande en position, impédance et admittance, et dimensionner un serrage. |
| 22 | Manipuler des objets souples et collants | Pourquoi un bras qui porte 5 kg n’arrive-t-il pas à soulever un pain de 2 kg ? | Voir [le plan](../docs/superpowers/plans/2026-12-22-robotique-objets-souples.md). | Estimer la force d’extraction, choisir une prise et contrôler ce qui a été pris. |
| 23 | De la cellule à l’exploitation | La démonstration marche : que faut-il pour produire chaque jour ? | Voir « Complément du 21 décembre ». | Défendre une architecture, une disponibilité, une recette et un budget devant un chef de projet. |
| 24 | Étude de cas : mettre la cellule en service | Que faut-il vérifier avant la première journée de production ? | Reprise de tout le parcours sur une nouvelle pièce : repères et calibration, choix du bras, trajectoires, sécurité, localisation, simulation, jumeau, essais sur site. | Établir la liste des vérifications et décider de la mise en service. |

## Complément du 21 décembre 2026

Une revue a confronté le parcours à deux interlocuteurs d’un entretien : un spécialiste de la robotique et un
architecte de projet opérationnel. Il manquait la commande en effort d’un côté, l’exploitation de l’autre.
Décision de l’auteur, le même jour : « Lance toutes les corrections ». L’étude de cas passe du n° 21 au n° 23.

### Cours 21 — Dynamique et commande en effort (`dynamique-et-commande-en-effort`)

1. Le modèle dynamique : inertie, gravité, Coriolis ; calcul refait sur un axe ; dynamique inverse ; identification.
2. Suivre une trajectoire : PID, anticipation, couple calculé ; panne d’oscillation ou de saturation et diagnostic.
3. Toucher sans casser : raideur au contact, impédance, admittance, commande hybride, capteur d’effort, insertion.
4. Tenir la pièce : cône de frottement, force de serrage, accélération, fermeture de forme ou de force, pince ou ventouse.

### Cours 22 — De la cellule à l’exploitation (`cellule-en-exploitation`)

1. Raccorder la cellule : automate, MES, OPC UA, bus de terrain, poignée de main avec la machine, qui commande quoi.
2. Produire vraiment : disponibilité, MTBF et MTTR, TRS, modes dégradés, reprise après arrêt.
3. Livrer et faire évoluer : exigences, recette en usine puis sur site, versions, déploiement, retour arrière, supervision.
4. Décider : AMDEC, maintenance et pièces de rechange, coût complet et retour sur investissement, planning et lots, rôles.

### Corrections des cours existants

- Cours 14 : la pince saisit la rondelle par le bord (ouverture de 34 mm, tolérance inchangée de ±2 mm), comme dans
  tous les autres cours. Il était le seul à parler d’une prise par le trou.
- Étude de cas : la cadence de 5,86 s ignorait les arrêts. Avec 240 s perdues par heure, elle vaut 6,28 s ; la décision
  annonce 570 rondelles par heure au lieu de 600.
- Étude de cas : texte alternatif de la calibration corrigé (1,3 mm).

## Points à vérifier pendant la rédaction (fiche de faits)

- Durées de support : ROS 2 Jazzy, Kilted (jusqu’à novembre 2026), Lyrical (mai 2026) ; Gazebo Jetty (fin de
  support annoncée en 2030 ou 2031 selon les sources) et son couplage avec Lyrical.
- ISO 10218 : quelle partie porte l’ancien contenu de l’ISO/TS 15066 ; publication des adoptions nord-américaines.
- Date d’application du règlement européen 2023/1230 (janvier 2027 à confirmer) et ses exigences sur les
  systèmes à comportement évolutif.
- Isaac Sim : licence exacte, part ouverte d’Omniverse Kit, intégration de Newton dans Isaac Lab.
- Conventions de quaternions par bibliothèque (ROS, Eigen, SciPy, Unity, Isaac).
- Chiffres de coût de calcul (matrice contre quaternion) à recompter dans le cours 4.

## Réalisation

- [x] Validation du plan par l’auteur (ordre, découpage, fil rouge, présence du cours 20).
- [x] Conception commune : [cahier des charges](../docs/superpowers/specs/2026-12-19-robotique-intelligente-design.md) (fichiers, forme, fil rouge chiffré, notations).
- [x] Ajouter le sujet `robotique` et la page de parcours bilingue.
- [x] Rédiger les 21 cours en français et en anglais, avec schémas SVG et calculs vérifiés par script (19 décembre
      2026, tous en `statut: brouillon`).
- [x] Relecture de chaque cours par un agent distinct : faits vérifiés en ligne, calculs refaits, schémas regardés,
      « Relire pour comprendre », traduction contrôlée. Corrections notables : méthodes collaboratives de
      l’ISO 10218:2025 (cours 13), coût d’une rotation par quaternion (cours 4), panne d’échantillonnage (cours 12),
      cohérence du fil rouge entre cours (freinage, distance du plateau, entrée horizontale de la pince).
- [x] Contrôles du dépôt verts (check, test, valider, build, e2e) ; parcours et leçons regardés à 390 et 1 280 px
      en aperçu.
- [ ] Relecture de l’auteur, puis passage des cours en `statut: publie`.
- [x] Décision de l’auteur (20 décembre 2026, « je préfère que ce soit bien propre ») : le cours 21 reprend la pose
      d’observation commune des cours 1 et 2 (caméra à 0,36 m de la rondelle) ; chaîne de repères, erreur de
      calibration, exercice et schémas 04 et 05 recalculés.
- [x] Corrections de la revue du 21 décembre 2026 (cours 14 et étude de cas).
- [x] Rédiger les cours 21 et 22 du complément, en français et en anglais, puis relecture par un agent distinct
      (21 décembre 2026, en brouillon). Quatre cartes ajoutées après relecture : articulation souple, passivité,
      cybersécurité en exploitation, pourquoi un robot.
- [ ] Textes non lus en entier : normes payantes du cours 22 (IEC 62443, ISO 22400-2, NF E60-182…) ; articles de
      Colgate et Schenkel, Whitney, Nguyen et Ott du cours 21.
- [x] **Tranché par l’auteur** (21 décembre 2026, « Oui, pars sur la table de reprise ») : l’orientation de la rondelle à la dépose. L’outil saisit la rondelle avec z le long de
      son axe (cours 5, 9 et 14). Si la pince entre ensuite à l’horizontale, la rondelle arrive debout, pas à plat comme
      l’écrivent le cahier des charges, le cours 12 et l’étude de cas. La table de reprise corrige cela : carte et
      question au cours 11, cycle de 7,2 s et cible de 8 s reportés dans tout le parcours. La cible de 8 s est
      confirmée par l’auteur (21 décembre 2026). Lot relu par un
      agent distinct : calculs refaits, temps de pivot précisé (reprise de côté), scène de collision et sécurité complétées.
- [x] Références vérifiées et parcours comparé aux cours reconnus (22 décembre 2026) :
      [résultats et propositions](../docs/recherche/2026-12-22-robotique-comparaison-cours.md). Erreurs corrigées dans les
      cours 1, 8, 10, 16 et 18 ; annexes de l’ISO 10218-2 et cases inconnues d’Octomap confirmées.
- [ ] À vérifier dans les livres : Siciliano (convention classique) et Craig (« dextrous workspace »), non ouverts.
- [x] **Décidé par l’auteur** (22 décembre 2026, « Oui, lance les 14 cartes et les dix reprises ») : rédigées en français
      et en anglais, puis relues par des agents distincts ; calculs refaits, corrections appliquées.
- [x] Confirmé par l’auteur (22 décembre 2026, cours 22) : après la recharge du bac, un opérateur donne l’ordre de repartir.
- [x] Vérifié (22 décembre 2026, cours 14) : une caméra 3D distingue-t-elle une rondelle (2,5 mm) de deux empilées (5 mm) ?
      Oui sur le papier (Photoneo PhoXi S : bruit de 0,05 mm entre 384 et 520 mm), mais aucune source lue ne le mesure sur
      de l’acier brillant. Et 0,5 s d’acquisition dépasse les 0,34 s de marge du cycle. Le cours propose donc un capteur
      laser fixe à la table de reprise, qui mesure pendant le pivot de la pince (choix à essayer sur les vraies pièces).
- [x] Demande de l’auteur (22 décembre 2026, « Améliore la qualité pédagogique ») : les 23 cours relus comme par un étudiant
      débutant, puis repris en français et en anglais. Situation avant la méthode, symboles nommés, compléments raccourcis,
      questions de récitation changées en cas, schéma 10 du cours 10 redessiné. Relus ensuite par trois agents distincts.
      Les difficultés viennent d’une relecture, pas d’un essai avec un étudiant.
- [x] Erreur corrigée (cours 16) : tf2 ne refuse pas un repère à deux parents, il suit l’un ou l’autre selon la date.
- [x] Étude de cas : seuil de collision simulé de 1,5 N·m et accélération de 3 m/s², pour que la fausse alarme se calcule ;
      quatre essais annoncés comme supposés réussis, faute de mesures dans le cours.
- [ ] Encore longs : douze compléments du cours 21 et cinq du cours 13 dépassent 180 mots (calculs, sécurité).
- [x] Demande de l’auteur (22 décembre 2026) : « Est-ce que les schémas aident ? […] autant de schémas complémentaires dans la
      partie en savoir plus et qu’on ne s’en prive pas ». Le format accepte plusieurs schémas par complément. Les 435 cartes
      relues : 28 bloquaient, 38 schémas gênaient. Environ 490 schémas complémentaires ajoutés, 175 schémas principaux refaits,
      cartes bloquantes réécrites ou coupées. Chaque cours vérifié par un agent distinct, pas par un étudiant.
- [x] Bras à sept axes à l’entrée de la machine (cours 9 et 12) : tourner le coude vers le bas ne suffit pas, il faut l’écarter
      sur le côté. Il reste alors 33 mm au mieux entre l’axe de l’avant-bras et les arêtes, sans compter son épaisseur.
- [x] **Décidé par l’auteur** (22 décembre 2026, « Ok go », cours 13) : distance d’atteinte DDS = 1 200 mm pour un champ
      horizontal, au lieu de 1 120 mm (règle de 2010). Source : DGUV FBHM-072, janvier 2026, qui cite l’édition 2025-10.
      S passe de 1 860 à 1 940 mm ; textes, huit schémas et étude de cas repris.
- [ ] Article 9.3 de l’ISO 13855 (payante) non lu : y vérifier la valeur de 1 200 mm.
- [ ] Non recontrôlés à la source : fréquences annoncées d’ACT et OpenVLA, licences d’Isaac Sim, réglages par défaut de
      MoveIt, 50 ms de cuRobo, 17 500 N/m (Roberts 2024, cours 21).
- [x] Demande de l’auteur (22 décembre 2026) : cours 22 « Manipuler des objets souples et collants » et dix cartes aux cours 14, 15 et 23.
      L’exploitation devient le cours 23 et l’étude de cas le cours 24 (les entrées ci-dessus gardent les anciens numéros).
      [Plan](../docs/superpowers/plans/2026-12-22-robotique-objets-souples.md).
- [ ] Cours 22, sources à lire en entier : Kendall 1975, Zosel 1997, Nakamura 2012, Fantoni 2014, Monkman 2006 (notice ou
      résumé seulement). Prise d’un mastic par aiguilles : choix du cours, sans source directe.
- [ ] Cartes ajoutées aux cours 14 et 23 : articles d’Ester, Schnabel, Al-Sharadqah, Snell, Kartmann et Little non lus en entier.
- [x] Demande de l’auteur (22 décembre 2026) : « Revoit plutôt largement la qualité pédagogique du parcours ». Les 24 cours relus pour ce
      qu’un étudiant apprend d’un cours à l’autre : ordre des cartes, décisions cachées dans les compléments, exercices, fins de
      cours. Page du parcours découpée en sept parties et lien « Leçon suivante » ajouté. L’ordre des cours ne change pas.
- [x] Valeurs simulées gardées par l’auteur (23 décembre 2026) : ouverture à 0,275 m au-dessus de l’épaule, ralentissement à 2,4 m
      avec l’arrêt mesuré en 0,50 s, personne pouvant surgir à 0,5 m, cadence annoncée de 430 par heure. Détail dans le cahier
      des charges, « Fil rouge ».
- [ ] Avant de publier le cours 13 : relecture par un spécialiste de la sécurité des machines. Vérifier notamment qu’un seul lidar
      à l’avant voit les deux côtés du bras quand la base est garée.

## Partie avancée (demande de l’auteur, 23 décembre 2026)

Demande : la cinématique inverse doit avoir son cours, voire deux au-delà de six axes. Il manque la partie avancée : modéliser un
robot en simulation (limites, boîtes et sphères de collision, mouvements et zones interdits, exemples ROS et Isaac sur plusieurs
architectures), éviter les collisions en environnement contraint, simuler avant d’agir, apprentissage par renforcement, LLM (projet
RoboBench de l’auteur, annonces d’Anthropic), modèles du monde et JEPA. Découpage en huit cours accepté par l’auteur le 23 décembre 2026.
Le parcours passe à 32 cours en neuf parties ; la numérotation à jour est dans le cahier des charges. Les numéros cités plus haut dans ce plan
sont les anciens (24 cours). Rédigés, puis vérifiés par un agent distinct ; en ligne en brouillon :

- [x] Cinématique inverse à six axes, après « Piloter les articulations ou piloter l’outil ».
- [x] Cinématique inverse au-delà de six axes : bras à sept axes, base mobile avec bras.
- [x] Modéliser un robot pour la simulation, après « Limites articulaires ».
- [x] Éviter les collisions en milieu contraint, après « Planifier et éviter les obstacles ».
- [x] Simuler avant d’agir : commande prédictive, tirage de trajectoires, planification de tâches, filtre de sécurité.
- [x] Apprentissage par renforcement, après « Robots qui apprennent ».
- [x] Un LLM aux commandes d’un robot : outils, niveaux d’observation, juge, limites.
- [x] Modèles du monde et JEPA.

Sources du cours 28 et du cours 27 : Anthropic, « Project Fetch » (12 novembre 2025) et « Phase two » (18 juin 2026), « Claude plays robotics »
(9 juillet 2026), Model Hardware Standard (décembre 2026), V-JEPA 2 (arXiv 2506.09985) et ses critiques.

Reste à faire sur ces huit cours :

- [ ] Relecture de l’auteur, puis passage en `statut: publie`. Publié : cours 11 (23 décembre 2026).
- [ ] Sources non lues en entier : thèse de Pieper, articles de STOMP, du test du pont et d’EPA ; plusieurs articles lus en
  résumé seulement (voir l’en-tête de chaque cours). Licence des maillages UR10e fournis avec cuRobo non contrôlée.
- [ ] Cours 28 : chercher une spécification publique complète du standard annoncé en décembre 2026 pour relier agents et machines.
- [ ] Cours 14 et 16 : trois cartes à 87-88 mots et deux compléments proches de 190 mots. Les 14 cartes réécrites après la
  lecture de débutant n’ont pas eu de seconde lecture par un œil neuf.

## Revue de lisibilité (demande de l’auteur, 23 décembre 2026)

Lecture à froid des 693 cartes par des agents, au niveau bac + 2 technique : 617 comprises en une lecture, 66 à relire, 10 bloquantes. Le
défaut principal : l’étape ou la donnée qui explique un nombre était cachée dans « En savoir plus ». Les cartes gênantes des cours en
brouillon sont corrigées en français et en anglais, puis vérifiées par des agents qui ne les avaient pas écrites. Le bac de rondelles est
posé sur la base mobile, dans tout le parcours.

- [x] Cours 11 (publié) : trois cartes complétées avec l’accord de l’auteur (pose voulue, coude haut et bas, axe 5 pour le coude en haut).
- [x] Marge de 20 mm (cours 15, 16 et 26), décision de l’auteur : gardée. Elle dépasse les erreurs combinées par leurs carrés (14,9 mm, ou 16,7 avec
  celles du cours 26), pas le pire cas (20,3 ou 30,3 mm). Un dépassement rare est accepté ; elle protège le matériel, pas les personnes.
- [x] Cours 23, décision de l’auteur : le bras s’arrête pour la mesure, repart aussitôt, et l’image est datée à sa réception. L’horodatage suffit.
- [x] Cours 32, décision de l’auteur : seuil de prise, borne basse de Wilson d’au moins 90 % sur 300 prises ; mesuré 91,9 %, conforme.
- [x] Cartes longues éclatées le 26 décembre 2026 (voir la dernière partie).

## Trois cours complémentaires (demande de l’auteur, 23 décembre 2026)

Demande : « Ajoute les trois sujets peu traités ». Le parcours passe à 35 cours, toujours en neuf parties. L’exploitation devient le cours 33 et
l’étude de cas le cours 35 ; les objets souples passent au 31. Les numéros cités plus haut dans ce plan sont ceux d’avant (32 cours ou 24 cours).

- [x] Cours 30, « Choisir une prise et sentir le contact » (`choisir-une-prise`), 24 cartes.
- [x] Cours 32, « Coordonner deux bras, jusqu’aux humanoïdes » (`deux-bras-et-humanoides`), 25 cartes, variante facultative.
- [x] Cours 34, « Faire travailler plusieurs robots » (`plusieurs-robots`), 27 cartes, à passer si l’on n’a qu’un robot.

Chacun est rédigé en français et en anglais, puis vérifié par un agent distinct : 53 cartes sur 76 comprises en une lecture, 20 à relire et 3 bloquantes,
toutes réécrites. En ligne en brouillon. Reste à faire :

- [ ] Relecture de l’auteur, puis passage en `statut: publie`.
- [x] Cours 32 : ISO 25785-1 au stade 30.60 (projet de comité, commentaires clos), selon la fiche iso.org lue par un moteur de recherche et celle de
  l’institut serbe (8 juillet 2026). Le site iso.org bloque la lecture automatique. À revoir avant publication : ce stade peut changer.
- [x] Cours 34 : VDA 5050 comparé au PDF officiel 3.0.1 le 24 décembre 2026. Périmètre, base et horizon, perte réseau, état toutes les 30 s, FATAL et zones
  RELEASE : tout concorde.
- [ ] Cours 34 : ISO 3691-4:2023 est payante, seul son domaine d’application a été lu ; une révision est en enquête. Kuhn, Coffman et Sharon lus en résumé.
- [ ] Cours 32 : les chiffres sur les humanoïdes viennent surtout des fabricants, sans contrôle indépendant trouvé.
- [ ] Cours 30 : Ferrari et Canny (1992) lu en partie, Ayral (2026) en résumé.
- [x] Formules visibles des 35 cours relues : une lettre qui n’est pas expliquée dans la carte ou plus tôt dans le cours est remplacée par des mots (79 cartes
  dans 21 cours, en plus des cours 30, 32 et 34). Les formules dont chaque lettre est expliquée restent en symboles.

## Cartes longues et formules restantes (demande de l’auteur, 26 décembre 2026)

- [x] Règle de l’auteur : « Raccourcis les cartes uniquement si c’est pertinent pour comprendre plus vite, le plus souvent une carte longue est
  surtout à éclater en plusieurs cartes ». Inscrite dans AGENTS.md § 6.
- [x] 34 cours repris, de 772 à 988 cartes pour le parcours : une carte à deux idées, ou une règle suivie d’un long calcul, devient deux cartes ou plus.
  Les mots-clés d’origine et les réponses des exercices sont gardés. 98 schémas neufs ou refaits, les autres venaient des compléments. Le cours 11,
  déjà publié, garde ses cartes.
- [x] Formules des compléments et des exercices relues dans les 35 cours : chaque lettre est expliquée sur place, dans la carte ou plus tôt dans le cours.
- [ ] Une douzaine de cartes gardent de 86 à 94 mots : un seul raisonnement, ou les phrases de fin de cours.
- [x] Chapitre 3 du cours 29 (16 cartes) coupé en deux, à la demande de l’auteur : « Toucher sans casser » (9 cartes) et « Insérer sans
  forcer » (7 cartes). Aucune carte ni question changée.
- [ ] Textes anglais des cartes éclatées : structure et
  nombres contrôlés, pas de seconde lecture complète.
