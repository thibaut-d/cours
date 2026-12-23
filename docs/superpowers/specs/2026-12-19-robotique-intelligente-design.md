# Parcours « Robotique intelligente » — cahier des charges commun

Décision de l’auteur du 19 décembre 2026 : le [plan en 21 cours](../../../todo/2026-12-19-parcours-robotique-intelligente.md)
est validé tel quel (cours 24 « Robots qui apprennent » compris) et la rédaction est lancée. Ce document fixe
ce que tous les rédacteurs partagent. En cas de doute, il l’emporte sur les habitudes d’un rédacteur ; AGENTS.md
l’emporte sur lui.

## Où vont les fichiers

- Matière nouvelle : `matiere: robotique`, `matiereLibelle: Robotique` (anglais : `Robotics`), public `superieur`,
  `sujets: [robotique]`. Dossier `contenu/superieur/robotique/<slug>/`.
- Chaque leçon : `lecon.yaml` (français, version principale), `lecon.en.yaml` (traduction complète),
  `schemas/NN-mot.svg` (un schéma par carte, dessiné à la main), `NN-mot.webp` produits par
  `node scripts/svg-en-webp.mjs contenu/superieur/robotique/<slug>`.
- `statut: brouillon` pour tout le parcours, jusqu’à la relecture de l’auteur.

| ordre | slug | titre français |
| --- | --- | --- |
| 1 | `reperes-et-poses` | Repères et poses |
| 2 | `matrices-de-transformation` | Matrices de transformation homogènes |
| 3 | `angles-euler-rpy` | Angles d’Euler : lisibles mais dangereux |
| 4 | `quaternions` | Quaternions de rotation |
| 5 | `vecteur-de-rotation` | Vecteur de rotation et autres représentations |
| 6 | `architectures-de-robots` | Architectures de robots |
| 7 | `actionneurs-et-transmissions` | Actionneurs et transmissions |
| 8 | `modele-geometrique-direct` | Modèle géométrique direct |
| 9 | `degres-de-liberte` | Combien de degrés de liberté ? |
| 10 | `pilotage-articulaire-ou-cartesien` | Piloter les articulations ou piloter l’outil |
| 11 | `cinematique-inverse-six-axes` | Cinématique inverse à six axes |
| 12 | `cinematique-inverse-redondante` | Cinématique inverse au-delà de six axes |
| 13 | `limites-articulaires` | Limites articulaires et atteignabilité |
| 14 | `modeliser-un-robot` | Modéliser un robot pour la simulation |
| 15 | `planification-evitement-obstacles` | Planifier et éviter les obstacles |
| 16 | `collisions-milieu-contraint` | Éviter les collisions en milieu contraint |
| 17 | `securite-humaine` | Sécurité des personnes |
| 18 | `capteurs-et-perception` | Capteurs et perception |
| 19 | `localisation-et-navigation` | Localisation et navigation |
| 20 | `ros-2` | ROS 2 |
| 21 | `gazebo-et-alternatives` | Gazebo et ses alternatives |
| 22 | `isaac-sim` | Isaac Sim et Isaac Lab |
| 23 | `jumeau-numerique` | Faire un bon jumeau numérique |
| 24 | `robots-qui-apprennent` | Robots qui apprennent |
| 25 | `apprentissage-par-renforcement` | Apprentissage par renforcement |
| 26 | `simuler-avant-d-agir` | Simuler avant d’agir |
| 27 | `modeles-du-monde` | Modèles du monde et JEPA |
| 28 | `llm-aux-commandes` | Un LLM aux commandes d’un robot |
| 29 | `dynamique-et-commande-en-effort` | Dynamique et commande en effort |
| 30 | `choisir-une-prise` | Choisir une prise et sentir le contact |
| 31 | `objets-souples-et-collants` | Manipuler des objets souples et collants |
| 32 | `deux-bras-et-humanoides` | Coordonner deux bras, jusqu’aux humanoïdes |
| 33 | `cellule-en-exploitation` | De la cellule à l’exploitation |
| 34 | `plusieurs-robots` | Faire travailler plusieurs robots |
| 35 | `mise-en-service-cellule` | Mettre la cellule en service |

Le titre peut être une question, comme dans les autres parcours, s’il reste reconnaissable. Le contenu attendu
de chaque cours est dans le plan (colonnes « Question de départ », « Contenu », « Ce que le lecteur doit savoir
justifier ») : tout ce qui y figure doit être traité.

## Forme d’une leçon

Modèles à lire avant d’écrire : `contenu/superieur/data-sciences/automatiser-des-taches-avec-claude-agent-sdk/`
(schémas SVG à la main, introduction, questions) et `contenu/superieur/data-sciences/vision-camera-carte/`
(géométrie, calculs dans les cartes). Règles : AGENTS.md § 6, 6 bis et 7 ; schéma : `src/lecon/schema.ts`.

- Lecteur : étudiant de master ou d’école d’ingénieurs. Il connaît vecteurs, matrices, trigonométrie, un peu de
  programmation. Il découvre la robotique. Lecteur de référence : dyslexique, donc **très visuel, phrases
  courtes, une idée par carte**, tutoiement.
- Introduction visible de la leçon : la situation du fil rouge, ce qui est supposé connu, ce que le lecteur
  saura faire. Chaque chapitre a une `introduction` qui pose le problème avant la première carte.
- 3 à 5 chapitres, 12 à 20 cartes par leçon. Chaque carte : `motCle` en minuscules (terme français puis
  anglais entre parenthèses la première fois quand l’usage anglais existe), 2 ou 3 `phrases` courtes qui
  suffisent à comprendre, une `image` (schéma SVG), un `enSavoirPlus` de 60 à 150 mots (mécanisme, exemple
  chiffré, formule en lignes `= …`, références). Code ou commandes seulement dans `enSavoirPlus`.
- Formules : `formule` (texte) et, si utile, `formuleTex` sur la carte. Dans `enSavoirPlus`, lignes `= …`.
- Au moins un calcul que le lecteur peut refaire par leçon, avec le résultat visible. Au moins une panne et son
  diagnostic. Un exercice final à résultat vérifiable (carte avec `exercices` ou question de fin de chapitre).
- Questions de fin de chapitre : 2 à 4 par chapitre, réponse courte et exacte.
- `sources` : références réelles et vérifiables (livres, normes, documentations officielles, articles), URL
  quand elle existe. Ne jamais inventer une référence, un numéro de norme, une version ou une date. Un fait
  daté incertain s’écrit prudemment ou se retire.
- Commentaire YAML en tête : source, public, frontières avec les cours voisins, leçon précédente et suivante.
- Aucun emoji, pas d’italique, pas de souligné.

## Schémas SVG

- Un fichier `schemas/NN-mot.svg` par carte (`NN` = rang de la carte dans la leçon, sur deux chiffres).
- Contraintes contrôlées par le script : `viewBox="0 0 800 600"`, premier élément `<rect x="0" y="0"
  width="800" height="600" fill="#ffffff"/>`, `font-size` au moins 28, au plus 10 éléments `<text>`, aucune
  `<image>`. Police `Arial, Helvetica, sans-serif`, gras pour les libellés.
- Palette commune : encre `#1b2b36`, bleu `#17475f`, sarcelle `#0f6e64`, ocre `#9a5a12`, rouge `#b3261e`,
  gris clair `#edf2f4`, bordure `#b9c9d0`. Axes de repère : x rouge `#b3261e`, y sarcelle `#0f6e64`,
  z bleu `#17475f` (convention RVB des visualiseurs, à garder dans tout le parcours).
- Le texte dessiné est **en anglais**, minuscules sauf sigles et noms propres, peu de mots. Il est repris en
  entier dans l’`alt`, qui décrit aussi le dessin (l’`alt` est traduit dans `lecon.en.yaml`).
- Le schéma montre l’idée de la carte (géométrie exacte quand c’est un calcul : angles et longueurs
  cohérents avec le texte). Lisible sur téléphone : peu d’éléments, gros traits.

## Fil rouge : la cellule de chargement des rondelles

Toutes les données sont **simulées** et annoncées comme telles. Les chiffres ci-dessous sont communs : ne pas
les changer d’une leçon à l’autre. Un rédacteur peut ajouter un chiffre propre à sa leçon s’il ne contredit rien.

- L’atelier fabrique des rondelles d’acier : diamètre extérieur 30 mm, trou 13 mm, épaisseur 2,5 mm, masse 11 g.
  Elles arrivent en vrac dans des bacs de 400 × 300 × 150 mm (environ 500 pièces).
  Le bac de rondelles est posé sur la base mobile.
- La **machine de contrôle visuel** du cours « Apprendre les défauts visuels avec l’équipe qualité » (parcours
  vision) inspecte chaque rondelle. On la charge par une ouverture de 300 mm de large et 250 mm de haut dans
  son carter ; le plateau de dépose est 350 mm derrière l’ouverture. Cadence visée : une rondelle toutes les 8 s
  (6 s avant la table de reprise, décision du 21 décembre 2026).
- Le **manipulateur mobile** :
  - base mobile **à entraînement différentiel** (deux roues motrices de 200 mm de diamètre, entraxe 500 mm,
    roulettes folles), vitesse maximale 1,2 m/s, 0,3 m/s près des personnes ; lidar de sécurité 2D à l’avant,
    centrale inertielle, codeurs de roues ; une caméra lit un marqueur AprilTag collé sur la machine pour
    l’accostage final (précision visée ±5 mm et ±0,5° après correction) ;
  - **bras collaboratif B6** à six articulations rotatives, poignet sphérique (axes 4, 5 et 6 concourants),
    portée 850 mm, charge 5 kg, répétabilité ±0,03 mm, réducteurs harmoniques, codeurs absolus, capteurs de
    couple dans chaque articulation, vitesse articulaire maximale 180°/s ; butées : axes 1, 4, 5 et 6 à ±360°,
    axe 2 à ±180°, axe 3 à ±160° ;
  - géométrie du B6 (fixée par le cours 8, sans décalage) : axe 2 à 0,15 m au-dessus de A sur l’axe 1, bras
    0,40 m (axe 2 → axe 3), avant-bras 0,35 m (axe 3 → centre du poignet), centre du poignet → bride 0,10 m ;
    zéro du contrôleur = bras tendu à l’horizontale selon +x de A, TCP en (1,00 ; 0 ; 0,15) m ; angles positifs
    des axes 2, 3 et 5 = le segment monte. Configuration de référence q = (0, 60, −90, 0, −60, 0)° : TCP en
    (0,503 ; 0 ; 0,071) m dans A, outil vers le bas. Le B7 a les mêmes longueurs de bras et d’avant-bras.
  - pince électrique à deux doigts parallèles, qui saisit la rondelle **par le bord** : ouverte à 34 mm pour 30 mm,
    soit ±2 mm de tolérance (décision du 21 décembre 2026) ; point outil (TCP) 150 mm sous la bride, sur l’axe de la bride ;
  - **caméra 3D à lumière structurée** fixée sur le poignet (montage œil dans la main), plus une caméra 2D
    fixe au-dessus de la table de la machine.
- Contre-exemples quand une leçon en a besoin : bras **B7** à sept axes (même famille, un axe de plus au
  coude), robot **SCARA S4** à quatre axes, palettiseur à quatre axes.
- Deux opérateurs travaillent dans l’allée voisine. Allée de 1,5 m de large entre le stock et la machine.
  Distance minimale de sécurité (cours 17) : DDS = 1 200 mm, S = 1 940 mm (décision de l’auteur, 22 décembre 2026).
  Ralentir le bras de 1,0 à 0,25 m/s demande aussi de la place : 1 820 mm, et 2,06 m avec l’avance du bras. Le
  ralentissement commence donc dès qu’une personne est à moins de 2,1 m le long de l’allée, si le bras s’arrête bien en
  0,30 s. Avec les 0,50 s mesurés au cours 17, il faut environ 2,4 m : la distance se recalcule avec le temps d’arrêt mesuré.
  Là où une personne peut surgir de plus près, une protection fixe reste. Ralentir ne suffit pas : forces et pressions se mesurent
  (révision du 22 décembre 2026, confirmée par l’auteur le 23 décembre 2026).
- Noms des repères, partout identiques (noms ROS entre parenthèses) : monde W (`map`), odométrie
  (`odom`), base mobile B (`base_link`), base du bras A (`arm_base`), bride F (`flange`), outil T (`tcp` ;
  jamais `tool0`, qui est en général sur la bride, sans outil), caméra C (`camera`), pièce P (`part`), machine M (`machine`). Repères à main droite, z vers le
  haut pour W, B et A ; x vers l’avant de la base mobile (REP 103). Unités SI : mètres et radians dans les
  calculs, millimètres et degrés autorisés à l’affichage en le disant.
- Dépose dans la machine : une fois la base accostée, l’axe 1 du bras est à 400 mm du carter, donc le plateau
  est à 750 mm de l’axe 1 (et à 0,95 m du centre de la base). Une dépose outil vertical y mettrait le centre du
  poignet à 750 mm, bras tendu (singularité du coude) : la pince **entre à l’horizontale** par l’ouverture,
  rondelle tenue à plat, centre du poignet vers 500 mm. Tous les cours suivent ce choix.
- **Posture d’entrée du B6** (valeur simulée, fixée à la révision du 22 décembre 2026, confirmée par l’auteur le 23 décembre 2026) : milieu de
  l’ouverture à 0,275 m au-dessus de l’épaule, centre du poignet à cette hauteur et à 0,50 m de l’axe 1, coude haut.
  L’avant-bras descend de 15° vers la pince, donc l’axe 5 est à 15°, loin de la singularité de poignet ; coude plié de 81,1°.
  Le coude bas ne concerne que le bras jouet du cours 15.
- **Table de reprise** (décision de l’auteur, 21 décembre 2026) : la pince verticale saisit la rondelle au bac, la pose
  à plat sur un plot de 20 mm de diamètre fixé sur la base mobile, à portée du bras, pivote de 90°, puis la ressaisit
  par le bord, pince à l’horizontale. Expliquée au cours 13. Elle coûte 1,8 s : le cycle sans prise ratée passe de
  5,4 à **7,2 s**, 3 s par nouvelle tentative au bac, soit 7,39 s à 94 % de réussite. La cible passe de 6 à **8 s**
  (450 par heure), ce qui garde un TRS visé de 90 % ; cible confirmée par l’auteur. La pince serre donc deux fois chaque rondelle.
- Contrôle de double prise : capteur laser de distance fixe, pointé sur l’anneau à la table de reprise, pendant le pivot de la
  pince. Pas la caméra du poignet, trop lente pour la marge du cycle (cours 18).
- **Reprise après la recharge du bac** (décision de l’auteur, 22 décembre 2026) : la cellule attend que la zone soit libre,
  puis l’ordre d’un opérateur. Elle ne repart pas seule (cours 33).
- Freinage de la base : 1,0 m/s² après 0,1 s de réaction, soit 0,84 m d’arrêt à 1,2 m/s et 0,075 m à 0,3 m/s.
- Arrêt du bras B6 (simulé) : 0,30 s à 1,0 m/s au point outil, avec un freinage constant, donc 0,075 s à 0,25 m/s
  (cours 17, surveillance de vitesse et de séparation).
  Dossier du cours 35 (simulé, confirmé par l’auteur le 23 décembre 2026) : arrêt mesuré en 0,50 s, zone de ralentissement de 2,4 m essayée,
  personne pouvant surgir à 0,5 m, cadence annoncée de 430 par heure.
- Poses de référence fixées par les cours 1 et 2 (simulées) : T_W_B = (4,0 ; 2,0 ; 0) m, cap 90° ; B au sol au
  milieu de l’essieu ; T_B_A = (0,20 ; 0 ; 0,45) m sans rotation ; machine M en (6, 5) m dans W ; pose
  d’observation T_A_F = (0,40 ; 0 ; 0,30) m, Rx(180°) ; caméra T_F_C = (0,06 ; 0 ; 0,04) m, Rz(90°) ;
  rondelle vue T_C_P = (0,02 ; −0,01 ; 0,36) m, Rx(180°) ; z_F sort de la bride ; T_F_T = translation
  (0 ; 0 ; 0,150) m.
- Notation des transformations : `T_A_B` (ou ᴬT_B dans les formules TeX) = pose du repère B exprimée dans le
  repère A ; elle transforme les coordonnées d’un point de B vers A : p_A = T_A_B · p_B. Composition :
  T_W_P = T_W_B · T_B_A · T_A_F · T_F_C · T_C_P. Garder cette notation dans tout le parcours.
- Quaternions : notation q = (w, x, y, z) dans les formules, convention de Hamilton ; signaler que ROS stocke
  (x, y, z, w).
- RPY : roulis autour de x, tangage autour de y, lacet autour de z, axes fixes, soit R = Rz(lacet) · Ry(tangage)
  · Rx(roulis) (convention de ROS et de l’URDF).

## Calculs

- Tout calcul affiché est vérifié par un petit script Node lancé à part (dans le dossier temporaire de session,
  jamais versionné) : compositions, inverses, conversions, jacobiennes, distances. Le rédacteur garde les
  valeurs exactes, arrondies de façon cohérente (même nombre de décimales dans une carte).
- Les schémas d’un calcul doivent correspondre aux valeurs du texte.

## Contrôles avant de rendre la main

```
export PATH="/c/Users/thiba/AppData/Roaming/fnm/node-versions/v24.21.0/installation:$PATH"
node scripts/svg-en-webp.mjs contenu/superieur/robotique/<slug>
pnpm valider
```

Regarder au moins quelques WebP produits (outil Read). Ne pas commiter : la session principale commite.

## Circuit

Rédaction (français puis anglais) par un agent → vérification par un agent distinct (faits, calculs, schémas,
traduction) → corrections → commit par la session principale → relecture de l’auteur sur le site.
