# TODO

## Portail · 1er janvier 2027

RoboOnTask précède Brindilo sur l’accueil. Sa carte renvoie aux missions et au dépôt public.

Le pèse-mots suit Brindilo. Sa carte renvoie à l’application et au dépôt public.

## Accès aux dossiers de travail

| Sujet | Fiche à rouvrir |
| --- | --- |
| Mathématiques | [Collège](todo/2026-12-26-maths-college.md) · [Sixième](todo/2026-12-22-maths-sixieme.md) · [Trigonométrie](todo/2026-12-22-parcours-trigonometrie.md) |
| Sciences | [Lumière et image](todo/2026-12-22-lumiere-et-image-college-lycee.md) · [Simulation](todo/2026-12-22-parcours-simulation.md) · [Robotique](todo/2026-12-19-parcours-robotique-intelligente.md) |
| Pédagogie | [Lecture et mémorisation](todo/2026-12-14-lecture-et-memorisation.md) · [Relecture](.agents/skills/relire-pour-comprendre/SKILL.md) |
| Billets, portail et exports | [Sources et contrôles](docs/reprise.md) |

Chercher aussi le titre ou le chemin de la leçon dans ce fichier pour retrouver les décisions datées.
Pour un nouveau parcours, garder ici le lien, le point de reprise et la décision attendue.
Détailler les étapes dans une seule fiche de `todo/`. Lorsqu’il est terminé, conserver le bilan
dans la fiche et retirer le rappel actif. Une fiche de planification ne vaut pas accord de publication.

## Premiers États, premières écritures, 6e (2026-12-30)

- Fait, à la demande de l'auteur (plus de cartes, surtout sur l'écriture) :
  [la leçon](contenu/6e/histoire/premiers-etats/lecon.yaml) passe de 27 à 44 cartes et de 3 à 5 chapitres. Trois chapitres
  portent sur l'écriture : son invention, ses usages, les hiéroglyphes et les autres écritures. Toujours en brouillon.
- Reste : relecture de l'auteur sur le site.

## Mathématiques du supérieur et applications en vision et robotique (2026-12-23)

- Fait le 23 décembre : [Softmax, entropie et vraisemblance](contenu/superieur/mathematiques/softmax-entropie-vraisemblance/lecon.yaml),
  en brouillon, en français et en anglais, pour les cours de NLP, de LLM et de vision. Quatre chapitres, 25 cartes,
  [figures calculées](scripts/figures-softmax.mjs), relue par un agent distinct. Relecture de l’auteur à faire.
- Fait le 23 décembre : [Décider étape par étape](contenu/superieur/mathematiques/decider-etape-par-etape/lecon.yaml), en
  brouillon, en français et en anglais, avant le cours de robotique « Apprentissage par renforcement ». Quatre chapitres,
  21 cartes, de l’équation de Bellman au Q-learning, [figures calculées](scripts/figures-decision.mjs), relue par un agent
  distinct. Relecture de l’auteur à faire.
- Fait le 23 décembre, à la demande de l’auteur : bloc « Avant de commencer » en tête de 46 cours appliqués, avec une à trois
  leçons de maths à revoir. Liste unique dans [bases-maths.ts](src/lecon/bases-maths.ts), à compléter avec les prochains cours.
- [x] Kit `Seedwy_Maths_repartition.zip` intégré à la main : ses correctifs ne s’appliquaient plus au `main` courant.
  Relu par une session distincte : aucun résultat numérique faux, 21 remarques, toutes traitées.
- [x] Trois cours bilingues en brouillon : « Géométrie affine et repères », « Géométrie projective » et « Moindres carrés et
  rang », avec 17 schémas SVG tracés par script.
- [x] Pas de cours « Dérivées partielles et jacobiennes » : « Dériver avec plusieurs variables » traite déjà le sujet. Elle est
  rattachée à Mathématiques, avec les cinq autres leçons de simulation prévues.
- [x] Vision : calcul du rayon jusqu’au sol, carte « triangles du sténopé », ambiguïté focale–distance et bilan d’erreur.
- [x] Robotique : lecture des colonnes d’une rotation, 0 d’une direction, calcul de l’inverse d’une pose.
- [x] À l’écriture de « Moindres carrés et QR » (parcours de simulation), revoir le partage avec « Moindres carrés et rang ».
- [x] 23 décembre, à la demande de l’auteur : les trois cours ci-dessus et « Arcsinus, arccosinus, arctangente » relus par deux lecteurs
  débutants simulés et comparés à une trentaine de cours externes (Georgia Tech, MIT, OpenStax, Exo7, 3Blue1Brown, etc.).
  Réécrits : l’étape qui justifie un résultat est maintenant sur la carte, plus seulement dans le volet. Trois cartes et
  trois schémas ajoutés, une phrase fausse corrigée sur la dérivée d’arctan. Corrections vérifiées par des agents distincts.
- [x] 23 décembre, accord de l’auteur : formules de tout le site en STIX Two Math (82 Ko, chargée seulement sur les pages à
  formules). Les parenthèses entourent toute la matrice et les signes « = » d’un calcul sur plusieurs lignes sont alignés.
- [x] 23 décembre, demande de l’auteur : sur téléphone, une formule trop large est réduite pour rester sur une ligne, jamais sous
  80 % de sa taille ([script](src/lib/ajuster-formules.ts)). Au-delà, elle est coupée en deux dans la leçon (trois cas).
- [ ] Relecture des quatre cours par l’auteur, puis passage en publié.
- [x] Schémas SVG par script autorisés pour les mathématiques du supérieur (décision de l’auteur, 23 décembre, AGENTS.md § 7).

## Parcours « Modélisation, simulation et calcul scientifique » (2026-12-22)

- Fait : audit, conception validée (118 leçons, tronc commun de 59) et pilote de deux leçons en brouillon,
  [Une première simulation](contenu/superieur/simulation/premiere-simulation/lecon.yaml) et
  [Différences finies pour la diffusion](contenu/superieur/simulation/differences-finies-et-diffusion/lecon.yaml).
  [Suivi](todo/2026-12-22-parcours-simulation.md), [conception](docs/superpowers/specs/2026-12-22-simulation/README.md).
- Vague 1 faite le 23 décembre : 16 leçons de bases (maths, physique, Python) en brouillon, relues par un agent distinct.
- Vague 1 validée par l’auteur le 23 décembre.
- [ ] Vague 2 faite le 23 décembre : 14 leçons, modéliser et calculer, en brouillon, relues par un agent distinct. À valider par l’auteur.
- [ ] Vague 3 faite le 23 décembre : 14 leçons, simuler, en brouillon, relues par un agent distinct. À valider par l’auteur.
- [ ] Vague 4 faite le 23 décembre : 13 leçons, ajuster et valider, en brouillon, relues par un agent distinct. Le tronc commun est complet. À valider par l’auteur.
- Vague 5 faite (mesure et incertitude, 12 leçons), vague 6 faite (observer et reconstruire, 14 leçons), vague 7 faite (simulation physique, 14 leçons), vague 8 faite (commande, énergie et hasard, 8 leçons), vague 9 faite (simulation et apprentissage, 8 leçons), vague 10 faite (calcul parallèle, 3 leçons) : les 118 leçons sont écrites et relues, en brouillon, à lire par l’auteur.

## Lumière, optique et image, collège et lycée (2026-12-22)

- [Conception et plan en 16 leçons](todo/2026-12-22-lumiere-et-image-college-lycee.md), validés par l’auteur. Chaque leçon va dans sa
  classe et sa matière. Ce n’est pas un parcours.
- [x] Les 16 leçons sont écrites et relues par un agent distinct.
- [x] Passées en publié à la demande de l’auteur (2026-12-23).

## Mathématiques du collège au lycée (2026-12-22)

**Priorité de l’auteur : le parcours complet de trigonométrie, du collège au lycée.**

- Fait : [étude des programmes et plan en 11 leçons](todo/2026-12-22-parcours-trigonometrie.md), validés par
  l’auteur avec les figures SVG calculées par script.
- Fait le 22 décembre 2026, en brouillon : « Cosinus, sinus, tangente » (4e et 3e) et « Retrouver un angle » (3e), relues par un
  agent distinct.
- Fait le 22 décembre 2026, en brouillon : les prérequis « Le théorème de Pythagore » (4e) et « Le théorème de Thalès » (3e),
  relus par un agent distinct.
- Fait le 22 décembre 2026, en brouillon : « La trigonométrie pour résoudre » (2de) et « Le cercle trigonométrique » (1re),
  relues par un agent distinct.
- [ ] Relecture des onze leçons par l’auteur.
- Fait le 22 décembre 2026, en brouillon : « Les fonctions sinus et cosinus » et « Additionner des angles » (terminale), relues par
  un agent distinct.
- [x] Programmes officiels de terminale (2019) et de STI2D lus et comparés aux leçons le 26 décembre 2026 : petits ajouts dans cinq
  leçons, [bilan et notions sans leçon](todo/2026-12-22-parcours-trigonometrie.md#programmes-officiels-vérifiés).
- Fait le 22 décembre 2026, en brouillon : « Produit scalaire et Al-Kashi » (1re), relue par un agent distinct. Les leçons de lycée
  du parcours sont toutes écrites.
- Fait le 22 décembre 2026, en brouillon : « Angles et triangles » et « Proportionnalité et échelles » (6e), relues par un agent
  distinct. Les onze leçons du parcours sont écrites.
- Fait le 23 décembre 2026, en brouillon : « Arcsinus, arccosinus, arctangente » (supérieur, français et anglais), relue par un
  agent distinct. Pas de page de parcours (décision de l’auteur, 22 décembre).
- [ ] Relecture d’« Arcsinus, arccosinus, arctangente » par l’auteur.

**Les maths du lycée utiles aux cours du supérieur.** Six leçons, le 23 décembre 2026, en brouillon, relues par deux agents distincts :

- [x] « Les vecteurs » (2de) ; « La dérivation », « La fonction exponentielle » et « Probabilités conditionnelles et
  indépendance » (1re) ; « La fonction logarithme » et « La loi binomiale » (terminale).
- [ ] Relecture des six leçons par l’auteur.

**Les maths de la 5e à la 3e.** [Plan en 36 leçons, en quatre vagues](todo/2026-12-26-maths-college.md), le 26 décembre 2026,
d’après le programme du cycle 4 de 2026. Aucune leçon commencée.

- [ ] **En attente de crédits** (décision de l’auteur, 26 décembre 2026). À la reprise, sur demande de l’auteur :
  commencer par la vague 1, « Calculer », neuf leçons.

**Ensuite, le reste des maths de sixième.** [Plan en douze leçons](todo/2026-12-22-maths-sixieme.md), d’après le
[programme de 2025](https://www.education.gouv.fr/sites/default/files/ensel620_annexe2-v2.pdf) :

- [x] Nombres, le 23 décembre 2026, en brouillon : « Les nombres décimaux », « Calculer avec des décimaux », « Les fractions » et
  « Les pourcentages », relues par un agent distinct.
- [x] Algèbre, grandeurs, géométrie, données et pensée informatique, le 23 décembre 2026, en brouillon : « Schémas et motifs »,
  « Périmètres, aires et durées », « Cercle, médiatrice et symétrie », « Solides et volumes », « Enquêtes et probabilités » et
  « Suites d’instructions », relues par deux agents distincts. Les douze leçons du plan sont écrites.
- [x] « Enquêtes et probabilités » : deux cartes ajoutées le 23 décembre 2026, « diagramme circulaire » et « lire une courbe »,
  relues par un agent distinct.
- [ ] Relecture des dix dernières leçons par l’auteur (les deux premières sont dans la liste de trigonométrie).

## Retours des lecteurs (2026-12-22)

- Un bouton « Signaler » sous chaque carte envoie un retour privé dans une base SQLite, sur le serveur.
  `pnpm retours` les liste. [Conception](docs/superpowers/specs/2026-12-22-retours-cartes-design.md).
- À vérifier le 23 décembre : la première sauvegarde lancée par cron est bien là.
- Réglé : Caddy a un second réseau Docker, compatible IPv6, et reçoit la vraie adresse des visiteurs IPv6.
  Ils ne partagent plus les limites d’envois des retours et du formulaire de contact.

## Développement et espace disque (2026-12-21)

- [Entretien des images et des copies](docs/superpowers/plans/2026-12-21-cache-images.md).
  Quatre copies abandonnées retirées et 7 915 anciennes variantes éliminées, soit 4,92 Go
  récupérés après sauvegardes. Les 14 copies restantes ont des éléments à préserver.
  `pnpm copies --tailles` et `pnpm cache:images` permettent de refaire les mesures.
  La publication complète peut reprendre les variantes compatibles de l’archive des cours.
  Le circuit rapide du blog exige toujours une correspondance exacte.
- Astro dev évite le parcours des images du build lors de la recherche des styles.
  La construction locale limite les imports aux leçons visibles et à leurs traductions.
  La publication avec brouillons conserve le regroupement complet des images.
- `pnpm copies` signale les copies de travail à examiner, sans rien supprimer.
  La procédure de vérification figure dans [AGENTS.md](AGENTS.md#copies-de-travail-git).
- [Mesures avant et après](docs/superpowers/plans/2026-12-21-images-et-copies.md).

## Mémoire et serveurs Astro (2026-12-20)

- Les relectures disposent de `pnpm capture` pour faire les deux captures puis fermer le serveur et Chromium.
  Les commandes interactives gardent le verrou d’Astro et limitent la durée des serveurs lancés par les agents.
- Les tests construisent les seules fiches d’essai, séparément des cours. Le site réel reste dans `dist/`.
  Les images se chargent à la demande en développement et le rendu statique regroupe leur import.
- [Mesures, contrôles et limites](docs/superpowers/plans/2026-12-20-memoire-astro.md).
  Sur trois heures de lecture et d’édition, le tas JavaScript au repos est resté proche de 493 Mo
  après la première heure. Aucune croissance importante n’a été observée sur ce parcours.

## Approfondissement du parcours de vision (2026-12-19)

**Fait le 19 décembre.** Quatre relectures expertes ont refait tous les calculs des 17 leçons : aucune erreur.
Les imprécisions ont été corrigées : raison d’être des blocs résiduels, conditions de l’équivariance,
intrinsèques et extrinsèques, mise en correspondance par blocs et Lucas-Kanade, professeur de DINO, intervalles
de confiance. Les 17 leçons ont reçu 122 cartes nouvelles, chacune avec son schéma, dans les deux langues :
dimensionnement et entraînement d’un CNN, acquisition et traitements classiques, auto-supervision après DINO,
familles génératives et détecteurs, évaluation des défauts rares, Kalman et RANSAC, 3D active, détection
d’anomalies et mise en production. Les 102 identifiants arXiv et les 13 DOI ont été vérifiés en ligne.

**Plan d’amélioration, lancé le 19 décembre** (cocher au fil de l’eau) :

**Étapes 1 à 6 faites les 19 et 20 décembre** et publiées leçon par leçon. Relecture des deux langues, termes
définis au premier emploi, exercices interactifs dans chaque leçon, chapitres sur les modèles vision-langage et
SAM 2, les modèles vidéo et la 3D apprise, leçon de synthèse en 14 situations, anciens schémas redessinés. Le 20
décembre, **Convolutions** a reçu ses exercices et les définitions de « pooling », « tête » et « dilatation »,
et ses crédits anglais ont été traduits ; le gain de l’INT8, dans la leçon de synthèse, ne repose plus sur un
chiffre sans source.

1. [x] **Relire pour comprendre** les chapitres ajoutés le 19 décembre, leçon par leçon, dans les deux langues
   ([skill](.agents/skills/relire-pour-comprendre/SKILL.md)) : chaque carte suffit, approfondissements fermés ;
   les termes sont définis au premier emploi ; les chapitres situent leur problème ; les questions se résolvent
   avec la fiche.
2. [x] **Exercices interactifs** (`choisir`, `ecrire`) sur les cartes de calcul et de choix de méthode ajoutées,
   3 à 6 items, avec un indice de méthode : champ récepteur, coût, Wilson, ECE, seuil par coût, RANSAC, Kalman,
   PRO, choix entre méthodes d’anomalie.
3. [x] **Compléments de contenu** encore absents :
   - après le ViT : architectures vision-langage (Flamingo, BLIP-2, découpage en tuiles à résolution
     dynamique), SAM 2 ;
   - suivi vidéo : modèles vidéo (convolution 3D, TimeSformer, VideoMAE) ;
   - profondeur et 3D : nuages de points (PointNet), champs de radiance (NeRF) et 3D Gaussian Splatting.
4. [x] **Nouvelle leçon de synthèse** `vision-choisir-une-methode` (ordre 60, bilingue) : à partir de
   situations décrites, choisir la sortie, la méthode, la métrique et le protocole de validation, puis
   justifier ce choix. Dix situations au moins, des questions de comparaison (supervisé ou anomalie,
   CNN ou ViT, YOLO ou DETR, stéréo passive ou active), et chaque réponse renvoie à la leçon qui la traite.
5. [x] **Schémas anciens** des leçons de vision (480 × 360, petites polices, fond crème) : les redessiner aux
   règles actuelles (`scripts/svg-en-webp.mjs` sans défaut sur chaque dossier), en gardant leur contenu.
6. [x] **Mettre à jour** le [plan en 17 leçons](docs/superpowers/plans/2026-12-12-vision-master-17.md) :
   nouveaux chapitres, nombre de cartes, leçon de synthèse. Vérifier à 390 et 1 280 px une carte de chaque
   nouveau chapitre.
7. [x] Faire valider les brouillons par l’auteur avant de changer leur statut : les 18 leçons sont publiées le 21 décembre.

**Audit de couverture du 21 décembre** : quatre relectures ont confronté le parcours à une soixantaine de questions
difficiles (pourquoi, ordres de grandeur, pièges). Onze leçons ont été complétées : entropie croisée et vraisemblance,
fusion de la BatchNorm, mémoire d’entraînement, exemples adverses ; convolution transposée, DETR, Hausdorff ;
incertitude et prédiction conforme ; limites de CLIP et hallucinations ; FID ; profondeur de champ, télécentrique,
Hough, Fourier ; temps de vol, ICP, PnP ; recalage, analyse de la mesure, mesure de latence.

**Vision classique et caméra (21 décembre)**, à la demande de l’auteur : deux leçons bilingues ajoutées en brouillon.
« La vision sans réseau de neurones » (24 cartes : préparer, isoler, mesurer, reconnaître, détecter un changement) et
« Projeter et calibrer une caméra » (26 cartes : repères, projection, objectifs réels, calibration, bilan d’erreur).

Relecture de compréhension du 21 décembre, par un lecteur qui n’avait pas écrit la leçon et d’après des cours en ligne
(Columbia, MIT, Stanford, Édimbourg, calib.io) : étapes sautées et nombres sans origine expliqués, trois erreurs de fond
corrigées, 50 schémas ajoutés dans les « en savoir plus ».

- [x] Faire valider ces deux leçons par l’auteur : publiées le 22 décembre.

**Schémas des volets et sujets absents (22 et 23 décembre)** : chaque « en savoir plus » des treize autres leçons du
parcours a son schéma. Deux leçons bilingues ajoutées en brouillon, relues par un agent distinct :
« Lire un code, retrouver une image » (Data Matrix, OCR, similarité, recherche dans un catalogue) et
« Points clés, pose et trajet de la caméra » (cartes de chaleur, posture, pose d’un objet, SLAM visuel).

- [x] Faire valider ces deux leçons par l’auteur : publiées le 23 décembre.
- [x] Priorité 2, faite le 23 décembre : 20 cartes, chacune avec un schéma de carte et un schéma de volet, relues par un
  agent distinct. « Assembler plusieurs images » dans « De la caméra à la carte » ; « Combiner plusieurs photos » et
  « Voir autre chose que les couleurs » dans « De la lumière aux pixels » ; « Reconnaître dans un nuage de points »
  dans « Mesurer un creux avec deux caméras ».
- [x] Rangs sans doublon (23 décembre) : la vision occupe 41 à 70, dans l’ordre image, réseaux, tâches, caméra et 3D,
  mesure, poste. Le rang 68 est réservé à la leçon sur la vie privée et la sécurité. Les anciens rangs 61 à 77 passent à
  71 à 87. Les cinq leçons citées nulle part ont chacune un renvoi.
- [x] Leçon « Protéger les personnes et le modèle » (68, 13 cartes), relue par un agent distinct et publiée le 23 décembre. Droit au
  23 décembre 2026 : à revérifier quand le calendrier du règlement sur l’IA change.
- [x] Chapitre « action dans une vidéo » et suivi d’un seul objet dans « Suivre un défaut dans une vidéo ».
- [x] Schémas de volet : quatre leçons sur les transformers, « Choisir une méthode de vision », puis les sept brouillons.
- [x] Images aériennes et satellite : chapitre « Voir la route depuis le ciel » (4 cartes) dans « Détecter et segmenter plusieurs objets ».

**Comparaison aux cours de référence (22 décembre)**, à la demande de l’auteur : les 20 leçons face à CS231n, CS231A, MIT,
Columbia, d2l et d’autres. [Synthèse](docs/relectures/2026-12-22-vision-cours-de-reference.md). Onze erreurs de fond corrigées le jour même (FR et EN).

- [x] Ordre du parcours, décidé par l’auteur (22 décembre) : après « De la caméra à la carte » (55) viennent la géométrie de la caméra (56), la profondeur et la 3D (57), la vision sans réseau (58), le contrôle visuel (59), puis la synthèse (60). Tout le § 6 est fait. Les points mineurs du § 1 sont corrigés.
- [x] Décision de l’auteur (22 décembre) : la leçon « Après le ViT » reste entière, rangée en quatre blocs (grandes images, sans étiquettes, image et texte, détecter à la demande). Fait en FR et EN.

**Relecture pédagogique et publication (23 décembre)** : 27 leçons relues en français et en anglais. Mots expliqués avant
leur emploi, étapes de calcul ajoutées, schémas peu lisibles refaits, exercices placés après la notion. Les huit leçons
de vision encore en brouillon sont publiées : tout le parcours l’est.

**Chiffres et date vérifiés à la source (26 décembre)** :

- Règlement machines : application au 20 janvier 2027, confirmée par le rectificatif du 4 juillet 2023 et par la
  version consolidée du 27 juillet 2026. Le texte d’origine disait le 14 janvier.
- Les principaux scores et réglages tirés d’articles ont été comparés aux articles. Une erreur corrigée, dans
  « Contrôle visuel incrémental » : les 98,8 % de PaDiM viennent de sa grande version, pas de la petite.
- Reste possible, sans urgence : raccourcir les « en savoir plus » les plus longs, proches de 300 mots.

## Parcours « Robotique intelligente » (2026-12-19)

- Demande de l’auteur : un parcours du supérieur sur la robotique intelligente, d’après une liste d’idées (géométrie dans l’espace, architectures, bras, évitement d’obstacles, sécurité, perception, ROS 2, simulateurs, jumeau numérique).
- [Plan en 35 cours et 9 parties](todo/2026-12-19-parcours-robotique-intelligente.md), bâti sur *Modern Robotics* (Lynch et Park), les normes ISO 10218 de 2025 et les documentations ROS 2, Gazebo et Isaac. Fil rouge : un robot mobile équipé d’un bras collaboratif charge des rondelles dans la machine du dernier cours de vision.
- Fait le 19 décembre 2026 : plan validé, 21 cours rédigés en français et en anglais, chacun relu par un agent distinct, contrôles verts ; tous en brouillon.
- Revue du 21 décembre 2026 (questions d’un spécialiste et d’un architecte de projet) : trois corrections faites, deux cours ajoutés et relus par un agent distinct, « Dynamique et commande en effort » et « De la cellule à l’exploitation ». L’étude de cas devient le n° 23.
- Reste : relecture de l’auteur et publication des 32 cours ; quelques références à vérifier dans les livres, listées dans le plan.

## Reprise des explications des cours du supérieur (2026-12-19)

- Demande de l’auteur : dans les cours du supérieur écrits avec Astra, la situation est souvent mal posée, on change de sujet sans dire pourquoi et des explications importantes manquent. Claude relit et complète (schémas, explications, cartes intermédiaires).
- Pilote fait : [Comment un réseau convolutif lit-il une image ?](contenu/superieur/data-sciences/vision-convolutions/lecon.yaml), français et anglais. Situation rappelée, carte « partage des poids » et carte de synthèse « couche de convolution » ajoutées avec deux schémas SVG (`schemas/`), raison d’être du pas et de ReLU rendue visible, trois questions. [Compte rendu](docs/relectures/2026-12-19-vision-convolutions.md).
- Le 19 décembre, à la demande de l’auteur, huit illustrations de plus dans le pilote, dont une en tête de leçon : six générées par Codex, deux SVG aux valeurs exactes (remplissage, ReLU). Les visuels qui fixent une idée sont dans des exemples visibles.
- Lot 1 fait le 19 décembre (parcours LLM) : [intégrer un LLM](contenu/superieur/data-sciences/integrer-un-llm/lecon.yaml), [diagnostiquer un assistant RAG](contenu/superieur/data-sciences/diagnostiquer-un-assistant-rag/lecon.yaml), [évaluer un assistant aux réponses variables](contenu/superieur/data-sciences/evaluer-un-assistant-aux-reponses-variables/lecon.yaml) et [maintenir un système LLM](contenu/superieur/data-sciences/maintenir-systeme-llm/lecon.yaml). Introductions et chapitres situés, cartes manquantes ajoutées, 9 à 11 visuels nouveaux par leçon dont une illustration de tête, relecture par un agent distinct. Comptes rendus dans `docs/relectures/2026-12-19-*.md`.
- À trancher par l’auteur (détail dans les comptes rendus) : scores de similarité fictifs (RAG), répartition des rôles opérateur et coordinateur (intégrer un LLM), règle des 36 sur 40 et pilote à 10 % (maintenir), doublon du scénario C (évaluer), 19 schémas génériques d’origine d’intégrer un LLM à redessiner ou non.
- Lot 2 fait le 19 décembre (parcours MLOps) : [pourquoi mon modèle connaît-il l’avenir](contenu/superieur/data-sciences/pourquoi-mon-modele-connait-il-l-avenir/lecon.yaml), [variables d’entraînement et de production](contenu/superieur/data-sciences/variables-entrainement-production/lecon.yaml), [reproduire et comparer des entraînements](contenu/superieur/data-sciences/reproduire-comparer-entrainements/lecon.yaml) et [détecter et comprendre les dérives](contenu/superieur/data-sciences/detecter-comprendre-derives/lecon.yaml). Même méthode, 7 à 9 visuels nouveaux par leçon. À trancher : arbre d’exemple inventé (reproduire), limite de dix inspections inutiles (avenir), termes anglais manquants (variables).
- Lot 3 fait le 19 décembre (fin du parcours MLOps) : [déployer un classifieur](contenu/superieur/data-sciences/deployer-un-classifieur/lecon.yaml), [automatiser la fabrication d’un modèle](contenu/superieur/data-sciences/automatiser-fabrication-modele/lecon.yaml), [livrer un modèle par CI/CD](contenu/superieur/data-sciences/livrer-modele-ci-cd/lecon.yaml) et [décider quand réentraîner](contenu/superieur/data-sciences/decider-quand-reentrainer/lecon.yaml). 8 à 10 visuels nouveaux par leçon ; faits tirés de Kubeflow, Airflow, GitHub et Google Cloud vérifiés sur leur documentation. À trancher : motif du seuil 0,50 (déployer), coût 10 contre 1 et baisse du rappel de jour de R (réentraîner), valeurs fictives commit 3f2c et image 7d1e (automatiser).
- Lot 4 fait le 19 décembre (dernières leçons MLOps) : [architecture et gouvernance MLOps](contenu/superieur/data-sciences/architecture-gouvernance-mlops/lecon.yaml), [déployer, observer et revenir en arrière](contenu/superieur/data-sciences/deployer-observer-et-revenir-en-arriere/lecon.yaml), [retrouver la version d’une décision](contenu/superieur/data-sciences/retrouver-la-version-d-une-decision/lecon.yaml) et [servir et dimensionner avec Hugging Face](contenu/superieur/data-sciences/servir-et-dimensionner-avec-hugging-face/lecon.yaml). 8 à 10 visuels par leçon ; faits Kubernetes, MLflow, AWS, Google SRE et Hugging Face vérifiés sur leur documentation. Les montants de la leçon Hugging Face étaient environ cent fois trop élevés : divisés par 100, conclusions inchangées. À trancher : lecture de A2 et du client 2 (architecture), détails ajoutés au cas fictif (retrouver la version).
- Lot 5 fait le 19 décembre (agents) : [intégrer des outils](contenu/superieur/data-sciences/integrer-des-outils/lecon.yaml), [retrouver la preuve](contenu/superieur/data-sciences/retrouver-la-preuve/lecon.yaml), [engager deux équipes sur un service](contenu/superieur/data-sciences/engager-deux-equipes-sur-un-service/lecon.yaml) et [prouver le rétablissement du service](contenu/superieur/data-sciences/prouver-le-retablissement-du-service/lecon.yaml). 9 à 10 visuels par leçon ; chiffres refaits par simulation indépendante ; RRF (k = 60) et MCP vérifiés sur leurs sources. À trancher : bascule à 14,5 s présentée comme une marge et non une obligation (engager) ; « mesurée par la simulation » pour les 2 980 ms (outils) ; contenu exact des pièces A, C et F du dossier (preuve) ; crédit `generee` des anciens tableaux 01 à 12.
- Lot 6 fait le 20 décembre : [évaluer la fiabilité des écritures d’un agent](contenu/superieur/data-sciences/evaluer-la-fiabilite-des-ecritures-d-un-agent/lecon.yaml), [évaluer un agent avant déploiement](contenu/superieur/data-sciences/evaluer-un-agent-avant-deploiement/lecon.yaml), [NLP : analyse de texte](contenu/superieur/data-sciences/nlp-text-analysis/lecon.yaml) et [NLP : des mots aux nombres](contenu/superieur/data-sciences/nlp-words-to-numbers/lecon.yaml). 9 à 10 visuels par leçon ; lemmes et racines passés dans spaCy et NLTK, pass@k et pass^k, article d’Anthropic et modèles spaCy vérifiés ; traductions françaises des leçons NLP passées au tutoiement. À trancher : fils rouges inventés et signalés comme tels (pharmacovigilance, boutique en ligne) ; ce qui distingue A et B (écritures d’un agent) ; exemple fictif des répétitions (agent avant déploiement).
- Lot 7 fait le 20 décembre (NLP) : [domaines](contenu/superieur/data-sciences/nlp-domains/lecon.yaml), [architectures](contenu/superieur/data-sciences/nlp-architectures/lecon.yaml), [RAG](contenu/superieur/data-sciences/nlp-rag/lecon.yaml) et [projet réel](contenu/superieur/data-sciences/nlp-real-project/lecon.yaml). La boutique en ligne sert de fil rouge de la leçon 1 à la RAG ; LSTM corrigé (porte d’oubli), seuil de 200 000 jetons daté de 2024 et fenêtre de 1 million de jetons en 2026, chiffres attribués au billet « analyser une phrase » vérifiés. À trancher : lecture « 7 % = écart moyen ÷ 5 » et unité des 25 % (projet réel) ; 500 jetons par page d’aide supposés (RAG) ; mention de la fenêtre de 1 million de jetons à revoir à chaque mise à jour.
- Lot 8 fait le 22 décembre : [NLP agents LLM](contenu/superieur/data-sciences/nlp-llm-agents/lecon.yaml), [LangGraph](contenu/superieur/data-sciences/construire-des-agents-avec-langgraph/lecon.yaml), [Agent SDK](contenu/superieur/data-sciences/automatiser-des-taches-avec-claude-agent-sdk/lecon.yaml) et [outils MCP](contenu/superieur/data-sciences/concevoir-des-outils-mcp/lecon.yaml). À trancher : NLP agents LLM passe de deux à trois chapitres ; fenêtre de 1,05 million de jetons chez OpenAI, million de jetons de Gemini 4 et rang OWASP 2026 de l’autonomie excessive à revérifier ; scénario « l’astreinte enquête à la main » ajouté (LangGraph, Agent SDK) ; serveur de tickets qui exposerait aussi `chercher_logs` (MCP) ; colonne « où tournent les outils » simplifiée pour Claude Code.
- Lot 9 fait le 22 décembre : [multi-agents](contenu/superieur/data-sciences/concevoir-des-systemes-multi-agents/lecon.yaml), [agents spécialisés dans la connaissance](contenu/superieur/data-sciences/agents-specialises-dans-la-connaissance/lecon.yaml), [évaluer et superviser](contenu/superieur/data-sciences/evaluer-et-superviser-des-agents-ia/lecon.yaml) et [industrialiser](contenu/superieur/data-sciences/industrialiser-des-systemes-agentiques/lecon.yaml). Les exercices des chapitres 2, 3 et 7 de la leçon multi-agents ne s’affichaient pas (posés sur le chapitre, que le schéma ignore sans erreur) : ils sont sur des cartes. À trancher : le collègue qui propose d’ajouter des agents (multi-agents) et l’astreinte qui lançait le script à la main (industrialiser) sont des mises en scène ; références R1 à R3 ici et R-1042 à R-1044 dans la leçon MCP ; premières 504 à 14 h 07 contre première trace à 14 h 08 min 06 s.
- Lot 10 fait le 22 décembre : [maths des réseaux de neurones](contenu/superieur/data-sciences/maths-ia-reseaux-neurones/lecon.yaml) (reprise complète) et [métriques de l’IA](contenu/superieur/data-sciences/metriques-ia/lecon.yaml) (passe ciblée : introduction, chapitre d’orientation « Choisir une métrique » en tête, une introduction par chapitre, 13 visuels). À trancher : métriques passe à 22 chapitres ; moteur B et ses crêtes fictifs, deux généralités prudentes sans source (maths).
- Toutes les leçons du supérieur hors vision, ViT et robotique (reprises par une autre session) sont passées. Le validateur refuse maintenant un champ inconnu sur un chapitre (les exercices de la leçon multi-agents y étaient ignorés sans erreur).

## Les maths des réseaux de neurones (2026-12-20)

- [Cours du supérieur en français](contenu/superieur/data-sciences/maths-ia-reseaux-neurones/lecon.yaml) et [en anglais](contenu/superieur/data-sciences/maths-ia-reseaux-neurones/lecon.en.yaml), en brouillon, ordre 62. Sept chapitres, 20 cartes illustrées et 14 questions corrigées. À la demande de l’auteur, chaque formule est replacée dans le calcul qui permet de décider quels moteurs inspecter.
- [Générateur des 20 figures](scripts/figures-maths-reseaux.mjs) et [relecture indépendante](docs/relectures/2026-12-18-maths-ia-reseaux-neurones.md). Le schéma d’ouverture distingue les mesures du diagnostic. La fin reprend les neuf paramètres après le pas et compare les prédictions au seuil de 60 %. Les neuf dérivées ont été vérifiées par différences finies.
- Le 19 décembre, à la demande de l’auteur, les 20 volets « En savoir plus » des deux langues expliquent le contexte de chaque calcul. Une photo générée montre les deux capteurs et [19 schémas complémentaires](scripts/figures-maths-details.mjs) illustrent les exemples. Les mesures sont simulées.
- À la demande de l’auteur, le [schéma du moteur A](contenu/superieur/data-sciences/maths-ia-reseaux-neurones/moteur-a.webp) présente deux courbes simulées à la même échelle. Le temps est en ms et la vitesse verticale en mm/s. Les valeurs de 4 et 2 mm/s sont les vitesses de crête sur 40 ms. La conversion arrive au moment de remplir la matrice. La fiche compte 41 visuels. Pour retracer les courbes, lancer `node scripts/figures-maths-reseaux.mjs --moteur`.
- Relecture scientifique des deux langues à la demande de l’auteur, du relevé à la décision. Les 20 formules, les 20 approfondissements, les 14 questions corrigées et les 41 visuels ont été vérifiés. Les 21 schémas repris précisent les unités, les indices et les échelles. Les [tests du calcul](scripts/calculs-maths-reseaux.test.mjs) contrôlent notamment les neuf dérivées et les prédictions après ajustement.
- À la demande de l’auteur, les cartes 2 et 3 expliquent les choix de départ dans les deux langues. La référence de 2 mm/s simplifie les calculs à la main. Le premier neurone calcule exactement la différence gauche moins droite grâce aux poids +1 et −1 et au biais nul. Le volet montre ce que deviennent ces paramètres après le premier pas.
- La fiche attend la relecture en ligne de l’auteur avant de passer au statut publié.

## Atlas interactif des réseaux de neurones (2026-12-18)

- Le 20 décembre, [relecture des situations 21 à 30](docs/relectures/2026-12-20-atlas-trente-chapitres.md#relecture-ciblée-des-scènes-21-à-30). Dans les deux langues, la photo précède les calculs. Trois scènes gagnent des vues interactives et six autres un repère de lecture. Le chapitre 21 conserve sa table de simulation.
- Le 20 décembre, [relecture des chapitres 1 à 20 et neuf compléments](docs/relectures/2026-12-20-atlas-trente-chapitres.md). Les 30 chapitres comptent 156 cartes illustrées et 40 situations par langue, 144 profils de calcul, les dix expériences initiales, le palet et la comparaison de mémoires. Chaque chapitre offre un exemple PyTorch autonome. Vérifier la compréhension avec des lecteurs puis recueillir la validation de l’auteur.
- Le 19 décembre, le [chapitre 21 sur les modèles du monde](docs/relectures/2026-12-19-atlas-monde.md) ajoute une scène avec un bras robotisé et un palet, un simulateur de planification et neuf fiches. Les liens des chapitres précédents sont conservés. Le parcours compte désormais 31 situations et 124 expériences locales, dont 113 calculs à deux paramètres. La lecture par l’auteur reste à faire dans les deux langues.
- Les vingt premiers chapitres partent de [30 situations illustrées](docs/relectures/2026-12-19-atlas-situations.md) en français et en anglais, dont les six décisions du chapitre 20. Quatorze situations offrent des vues interactives avant les calculs. La version imprimable conserve la photo et la question.

- Le 19 décembre, après le retour de l’auteur, l’ouverture montre le poste de mesure. Les deux faisceaux visent un même point de la feuille. Le lecteur peut intervertir les valeurs sur les capteurs, puis ouvrir la règle graduée pour vérifier l’écart. Les vingt introductions de chapitre et vingt et une cartes ont été reprises dans les deux langues. [Relecture de l’ouverture et des exemples](docs/relectures/2026-12-19-atlas-ouverture.md).
- [Atlas en français](contenu/superieur/data-sciences/atlas-reseaux-neurones/lecon.yaml) et [en anglais](contenu/superieur/data-sciences/atlas-reseaux-neurones/lecon.en.yaml) en brouillon, ordre 61. Les deux versions comprennent 39 questions interactives, 35 questions de révision et 156 références chacune.
- Carte de 141 repères et 155 relations nommées, frise des publications, comparateur avec coûts par famille, choix selon les contraintes, glossaire et liens vers cinq cours. Progression par chapitre conservée sur l’appareil, sans score. Les simulations utilisent des modèles réduits, sans entraînement distant.
- [Cahier des charges](docs/superpowers/specs/2026-12-18-atlas-reseaux-design.md), [plan de production](docs/superpowers/plans/2026-12-18-atlas-reseaux.md), [recherche](docs/recherche/2026-12-18-atlas-reseaux.md), [relecture](docs/relectures/2026-12-18-atlas-reseaux.md) et [reprise](docs/recettes/reprendre-atlas-reseaux.md). Vérification indépendante des textes français et anglais, figures, exemples et interactions mathématiques.
- Les 14 lots prévus après le premier jalon ont rejoint la même fiche. Depuis le 19 décembre, les 104 exemples à cinq réglages sont devenus des calculs locaux à deux paramètres. Les cinq points restent sur les supports fixes.

## Billet sur la SLN (2026-12-17)

- La couverture ouvre aussi le billet. Quatre figures accompagnent les exemples et la conclusion. Le dernier exercice demande de spécifier une règle générale et de repérer les arbitrages manquants.

## Partage des billets (2026-12-17)

- Chaque billet illustré expose une vignette JPEG Open Graph, même si son image est masquée en tête. Le contrôle du blog vérifie le fichier généré.

## En-tête commun (2026-12-17)

- Le portail, le blog et les cours partagent le même alignement du logo et du menu, le même fond et la même taille de base sur grand écran. La rubrique courante reste signalée dans ses sous-pages.
- Dans les cours, la langue et les réglages de lecture restent accessibles dans le bandeau. Sur les écrans étroits où ils passent sous le logo, le menu ouvert s’ajuste à leur hauteur.

## Cours Claude Agent SDK (2026-12-17)

- [Leçon publiée le 2026-12-18 par l’auteur](contenu/superieur/data-sciences/automatiser-des-taches-avec-claude-agent-sdk/lecon.yaml), en français et en anglais, d’après le brouillon PDF de l’auteur (20 fiches). [Conception](docs/superpowers/specs/2026-12-17-claude-agent-sdk-design.md), [plan](docs/superpowers/plans/2026-12-17-claude-agent-sdk.md), [fiche de faits](docs/recherche/2026-12-17-claude-agent-sdk-faits.md). Six chapitres, 64 cartes, un schéma SVG dessiné par Claude par carte (`schemas/`, converti en WebP par `scripts/svg-en-webp.mjs`), le code seulement dans le « en savoir plus ». Le but : spécifier un agent, pas l’écrire.
- Fil rouge : l’incident 504 commun (v2.14, pool de paiement de 40 à 10 connexions) ; agent en lecture seule (Read, Grep, Glob et l’outil MCP `latence_p99`), exercice final sur un disque presque plein. La règle du cours : l’agent lit et propose, une personne décide, un outil hors de l’agent agit.
- Chaque chapitre relu par un agent distinct, puis le cours entier vérifié par un autre agent et relu avec « Relire pour comprendre » ([compte rendu](docs/relectures/2026-12-17-claude-agent-sdk.md)) ; traduction vérifiée par un autre agent.
- `ordre: 24`, après LangGraph (23).

## Cours LangGraph (2026-12-17)

- [Leçon en brouillon](contenu/superieur/data-sciences/construire-des-agents-avec-langgraph/lecon.yaml), en français et en anglais, d’après le brouillon de l’auteur (9 fiches). [Conception](docs/superpowers/specs/2026-12-17-langgraph-design.md), [plan](docs/superpowers/plans/2026-12-17-langgraph.md), [fiche de faits](docs/recherche/2026-12-17-langgraph-faits.md). Six chapitres, 55 cartes et schémas générés par Codex, fil rouge de l’erreur 504 (pool de paiement 40 → 10), code seulement dans le « en savoir plus ».
- Vérifié par un agent distinct (19 points corrigés), traduction vérifiée par un autre agent.
- Arbitrages à relire par l’auteur : la panne « action avant validation » se produit au rejeu de test avec un retour arrière simulé (anti-objectif : aucune action sans accord dans un exemple) ; la panne « preuve dupliquée » vient d’une relance avec le ticket en entrée sur le même fil.
- [Relecture « Relire pour comprendre »](docs/relectures/2026-12-17-langgraph.md) faite et appliquée dans les deux langues. Décision de l’auteur : l’agent final fait une collecte en parallèle puis une boucle ciblée ; le graphe complet est montré au chapitre 6 avant l’exercice final.
- Reste à faire : relecture de l’auteur sur le site ; `ordre: 23`, suivi de Claude Agent SDK (24), MCP (25) et multi-agents (26).

## Industrialiser des systèmes agentiques (2026-12-17)

- [Leçon en brouillon](contenu/superieur/data-sciences/industrialiser-des-systemes-agentiques/lecon.yaml), en français et en anglais, d’après le brouillon de l’auteur (24 fiches). [Conception](docs/superpowers/specs/2026-12-17-industrialiser-des-systemes-agentiques-design.md), [plan](docs/superpowers/plans/2026-12-17-industrialiser-des-systemes-agentiques.md), [fiche de faits](docs/recherche/2026-12-17-industrialisation-faits.md). Neuf chapitres, 58 cartes, un schéma SVG dessiné par Claude par carte (`schemas/`, générateur `scripts/schemas/industrialiser-des-systemes-agentiques.mjs`), le code seulement dans le « en savoir plus ».
- Fil rouge : l’incident 504 commun (v2.14, pool de paiement de 40 à 10 connexions) ; le service industrialisé est l’agent qui diagnostique le ticket. L’atelier du brouillon n’est pas repris comme TP : ses étapes deviennent la maquette (SQLite, horloge simulée) dont le chapitre 9 lit les résultats.
- Relu par un agent distinct (attente en file, dénominateur de l’objectif de service corrigés) ; traduction vérifiée par un second agent.
- Reste à faire : relecture de l’auteur sur le site ; rapport « Relire pour comprendre » (docs/relectures/) non écrit ; `ordre: 33`, après « Évaluer et superviser des agents IA » (32), depuis la renumérotation sans doublon du parcours LLM.

## Évaluer et superviser des agents IA (2026-12-17)

- [Leçon en brouillon](contenu/superieur/data-sciences/evaluer-et-superviser-des-agents-ia/lecon.yaml), en français et en anglais, d’après le brouillon de l’auteur (23 fiches). [Conception](docs/superpowers/specs/2026-12-17-superviser-des-agents-design.md), [fiche de faits](docs/recherche/2026-12-17-superviser-des-agents-faits.md). Sept chapitres, 40 cartes, un schéma SVG dessiné par Claude par carte (`schemas/`), le code seulement dans le « en savoir plus ».
- Décision de l’auteur du 17 décembre : garder à côté le cours [Évaluer un agent LLM avant son déploiement](contenu/superieur/data-sciences/evaluer-un-agent-avant-deploiement/lecon.yaml) ; le nouveau cours porte sur la supervision et ne rappelle que l’évaluation dont il a besoin. Fil rouge : l’incident du pool de paiement (40 → 10 connexions) des cours voisins, trois lecteurs A, B et C sur six cas. Pas de TP.
- Relu par un agent distinct (français), traduction vérifiée par un autre agent.
- Reste à faire : relecture de l’auteur sur le site ; `ordre: 32`, juste après les agents de connaissance (31).
- Fait le 17 décembre : [Évaluer un agent LLM avant son déploiement](contenu/superieur/data-sciences/evaluer-un-agent-avant-deploiement/lecon.yaml) reçoit, en français et en anglais, six cartes tirées des fiches 2, 6, 14, 16, 21 et 22 du brouillon, transposées dans la serre : critère vérifiable, deux dénominateurs, jeu réservé, grille de notation, modèle juge calibré (nouveau chapitre « Noter le message de relève ») et contrôle automatique. Schémas SVG dessinés par Claude (`schemas/10-…` à `15-…`). [Conception](docs/superpowers/specs/2026-12-17-enrichir-evaluer-un-agent-design.md), [plan](docs/superpowers/plans/2026-12-17-enrichir-evaluer-un-agent.md). Reste : relecture de l’auteur sur le site.

## Concevoir et intégrer des outils avec MCP (2026-12-17)

- [Leçon publiée](contenu/superieur/data-sciences/concevoir-des-outils-mcp/lecon.yaml), en français et en anglais, d’après le brouillon de l’auteur (21 pages). [Conception](docs/superpowers/specs/2026-12-17-mcp-design.md), [plan](docs/superpowers/plans/2026-12-17-mcp.md), [fiche de faits](docs/recherche/2026-12-17-mcp-faits.md). Sept chapitres, 50 cartes, un schéma SVG dessiné par Claude par carte, généré par `scripts/schemas/concevoir-des-outils-mcp.mjs`. Le code n’apparaît que dans le « en savoir plus ».
- Fil rouge : l’incident 504 commun aux cours LangGraph, Agent SDK et multi-agents, avec les requêtes R-1042, R-1043 et R-1044. Le cours enseigne la révision du 2026-07-28 de la spécification, la v2 du SDK Python et `MCPAdapter` de LangChain.
- Relu par un agent distinct, traduction vérifiée par un autre agent.
- Ordre du parcours LLM, sans doublon depuis le 17 décembre : LangGraph 23, Agent SDK 24, MCP 25, multi-agents 26, puis les leçons de 27 à 33 ; la piste MLOps occupe 63 à 77 depuis le 19 décembre, après la vision (41 à 57), le contrôle visuel, l’atlas et les maths (60 à 62), pour supprimer les doublons avec la vision.
- Publié le 18 décembre à la demande de l’auteur (`statut: publie`, français et anglais), après une relecture en ligne.

## Concevoir des systèmes multi-agents (2026-12-17)

- [Leçon en brouillon](contenu/superieur/data-sciences/concevoir-des-systemes-multi-agents/lecon.yaml), en français et en anglais, d’après le brouillon de l’auteur (21 fiches). [Conception](docs/superpowers/specs/2026-12-17-systemes-multi-agents-design.md), [fiche de faits](docs/recherche/2026-12-17-systemes-multi-agents-faits.md). Sept chapitres, 48 cartes, un schéma SVG dessiné par Claude par carte (`schemas/`), le code seulement dans le « en savoir plus ».
- Fil rouge : l’incident 504 commun aux cours LangGraph, Agent SDK et MCP (décision de l’auteur du 17 décembre), avec les requêtes R-1042, R-1043 et R-1044 du cours MCP. L’atelier `enquete.py` du brouillon n’est pas repris comme TP.
- Relu par un agent distinct : quatre erreurs corrigées (dont l’écart au délai, qui dépend de la durée et du délai, pas de la taille du pool).
- Reste à faire : relecture de l’auteur sur le site ; `ordre: 26`, après LangGraph (23), Agent SDK (24) et MCP (25) ; deux cartes renvoient au cours Claude Agent SDK, à publier avant ou avec celui-ci.

## Relecture des cours du supérieur avec « Relire pour comprendre » (2026-12-15)

- Pilote : [Détecter et comprendre les dérives](contenu/superieur/data-sciences/detecter-comprendre-derives/lecon.yaml), corrigé en français et en anglais d’après le [compte rendu](docs/relectures/2026-12-14-detecter-comprendre-derives.md). L’étalon de 90 % et l’exigence de 85 % sont posés dès l’ouverture. La question de départ est tranchée et l’éclairage de nuit est annoncé au chapitre 2. La carte sur le délai de retour passe au chapitre 3.
- Défauts à chercher dans les 46 autres leçons : un repère donné trop tard, une question d’ouverture jamais tranchée, une cause qui surgit en fin de cours, une carte placée avant sa question, des noms qui changent.
- **Fait le 15 décembre** pour les 46 autres leçons ([plan](docs/superpowers/plans/2026-12-15-relecture-superieur.md), onze comptes rendus `docs/relectures/2026-12-15-lot-*.md`). Chaque lot a été relu puis vérifié par un agent distinct. Aucun calcul n’était faux. Les corrections portent sur des objets nommés avant d’être présentés, des noms qui changent, des faits à préciser (lemmatisation, DeepSeek-R1-Zero, pondération de censure de l’IBS) et l’alignement des deux langues. Les cours NLP ont reçu leurs introductions de leçon et de chapitre.
- **Seconde passe de lisibilité le 17 décembre** pour les 45 leçons restantes ([plan](docs/superpowers/plans/2026-12-17-relecture-lisibilite-superieur.md), treize comptes rendus `docs/relectures/2026-12-17-lisibilite-lot-*.md`), chaque lot relu puis vérifié par un agent distinct. Lecture « comme un étudiant qui découvre » : questions d’ouverture tranchées, objets annoncés avant leur emploi, un seul sens par mot (équipe, essai, renvoi, repère…), situation de chaque fiche de métrique donnée dans la carte et non plus seulement dans le complément. Aucun calcul faux.
- **Le 18 décembre**, même méthode pour les cinq leçons sur les agents créées le 17 (MCP, multi-agents, agents de connaissance, évaluer et superviser, industrialiser ; comptes rendus `docs/relectures/2026-12-18-lisibilite-lot-14.md` à `lot-18.md`). Corrigé notamment : la panne `allowed_tools` du cours MCP (outil visible, appels refusés en mode `dontAsk`), la réponse à la question d’ouverture des agents de connaissance, le chapitre 1 d’« Industrialiser » réordonné. Questions pour l’auteur dans chaque compte rendu, dont le fil rouge commun : vers quoi vont les connexions du pool (base du paiement ou service de paiement selon les cours), les deux contrats de `latence_p99` (texte dans Agent SDK, champ `p99_ms` dans MCP), les noms d’outils différents de LangGraph, et la cause du fichier de traces vide dans « Évaluer et superviser ».
- Reste à faire :
  - Questions nouvelles pour l’auteur, détaillées dans les comptes rendus du 17 décembre : par exemple le sens de l’échelle 0 à 5 dans `nlp-real-project`, ce qui distingue V1 de V2 dans `integrer-un-llm`, un seul nom pour « workflow » / « parcours » entre les leçons 22 et 25, le classement OWASP 2026 de l’autonomie excessive dans `nlp-llm-agents`, l’usage de « équipe » pour l’horaire dans les leçons 41 et 42 face à « production de jour/de nuit » dans `deployer-un-classifieur`, et le panneau retiré de la fiche CER dans `metriques-ia`.
  - Fait le 17 décembre : les quatre schémas signalés sont redessinés par Codex (ligne du seuil 0,40 dans `deployer-un-classifieur/validation.webp`, barres proportionnelles dans `vit-transformer-block/14-position-variants-detail.webp`, un client MCP par serveur dans l’image 16 de `nlp-llm-agents`, « interpretation » dans l’image 10 de `nlp-real-project`).
  - Question pour l’auteur sur [Décider quand réentraîner](docs/relectures/2026-12-15-decider-quand-reentrainer.md) : pourquoi T passe de 106 fausses alertes en juillet à 190 en août au même seuil. En français, « l’équipe données » désigne désormais les personnes et « équipe » seul l’horaire (leçons 41 et 42) : règle à étendre aux autres cours de l’atelier si besoin.
  - Questions pour l’auteur, détaillées dans chaque compte rendu : par exemple la consigne de A et B dans le cours RAG, la taille de BERT dans `nlp-real-project`, le choix entre « jeton » et « token », la comparaison Swin à échelle égale et l’introduction de `nlp-domains`, déjà publiée.

## Physique-chimie de 6e (2026-12-14)

- [Mesurer la matière](contenu/6e/physique-chimie/mesurer-la-matiere/lecon.yaml) reprend le chapitre 2 sur la masse, le volume et leur lien. La carte « litre » montre les deux sens de conversion entre L et mL avec les flèches × 1 000 et ÷ 1 000. La carte « masse d’un litre » montre comment lire directement la densité approchée d’un liquide à partir de la masse en kilogrammes. Les 23 cartes illustrées et les 12 questions sont en brouillon pour relecture par l’auteur.

## CV bilingue (2026-12-14)

- Onglet CV entre Blog et Contact. Parcours, enseignement et initiatives sur /cv/ et /en/cv/. Titre retenu « Responsable IA & ingénieur senior » / « AI Lead & Senior Engineer ».
- Les deux langues présentent les applications en vision, robotique, contrôle qualité, NLP et analyse de publications médicales. Les détails du choix de modèle pour Sereniiti restent sur la page.
- Après modification de src/portail/cv.ts ou de la mise en page, lancer pnpm build puis node scripts/cv-pdf.mjs et vérifier les deux PDF A4 dans public/cv/ avant publication.

## Accueil du portail (2026-12-14)

- La section « Derniers articles » affiche jusqu’à six billets publiés et propose un bouton « Tous les articles » sous la grille.

## Unités et conversions au collège (2026-12-14)

- [Leçon illustrée en brouillon](contenu/college/mathematiques/unites-et-conversions/lecon.yaml). Neuf visuels ont été précisés pour montrer la graduation, le niveau de remplissage ou les deux extrémités d’une mesure. La carte « micromètre » montre le globule en volume et sa cote sous le dessin. La carte « gramme » montre le trombone posé sur le plateau d’une balance numérique. Le support fourni est adapté en 57 cartes, avec une illustration transparente et un approfondissement par carte. Les cartes « kilomètre », « micromètre », « masse », « centilitre » et « millilitre » montrent la mesure directement sur la piste, le globule rouge, la balance, les cuillères doseuses et la seringue. Les notions avancées comptent 34 schémas supplémentaires. Les 18 exercices et les 14 questions corrigées restent disponibles. La leçon attend la relecture de l’auteur.

## Lecture et mémorisation dans les cours (2026-12-14)

[Plan de travail pour les cours](todo/2026-12-14-lecture-et-memorisation.md). Périmètre limité à la rubrique Cours. Le contenu scientifique reste prioritaire dans le supérieur.

- Présentation des trois pilotes validée puis étendue aux 62 fiches de sixième. Les 1 695 mots-clés des quatre matières et les 281 paires du vocabulaire bilingue partagent le réglage de coloration avec leur mosaïque. Les frises restent chronologiques.
- Les 31 fiches de français regroupent les 649 séries dans un volet fermé en fin de fiche. Aucun exercice ajouté ni supprimé. L’intérêt pédagogique des séries reste à examiner. La lecture vocale suit son propre chantier.
- À poursuivre après retour de lecture sur les fiches généralisées, notamment les mots techniques et les noms propres. Vérifier les supports imprimés avant d’étendre le dispositif aux autres niveaux.

## Lecteur immersif Microsoft (2026-12-14)

- Accès public activé avec limites par IP. Pour la synthèse, séparer les passages, normaliser les espaces et développer les dates abrégées qui bloquaient la première carte du Néolithique.

- Décision du 14 décembre. Aucun code ni compte pour les lecteurs. Bascule automatique vérifiée pour les refus du serveur et les erreurs de lancement.

- Intégration Azure choisie pour les cartes, les chapitres et le texte libre en français et anglais. Un seul bouton « Écouter » par carte. La carte et le chapitre incluent toujours « En savoir plus » et son texte. La voix du navigateur affiche et met en évidence le passage lu dans une fenêtre, sans déplier la fiche.
- [Accès et déploiement](docs/recettes/lecteur-microsoft.md). Fonctions et compteur déployés en France centrale, adresse configurée pour la publication. Limites partagées par IP de 20 ouvertures par minute et 40 000 caractères par jour UTC. Au-delà, lecture par le navigateur.
- Bascule vers la voix du navigateur si la lecture dépasserait 2 500 000 caractères par mois UTC ou si le service échoue. Compteur partagé avec empreintes journalières des adresses. Utiliser uniquement un abonnement personnel isolé de tout accès professionnel.
- Surveiller les alertes de coût et de rythme et la fin de l’essai gratuit. Conserver la protection contre les dépenses. Si le service est suspendu, retirer la variable de publication et republier pour masquer les commandes Microsoft.

## Accueil de Seedwy (2026-12-13)

- L’accroche présente les trois domaines du site, les données, le langage et l’image.

## Blog Seedwy (2026-12-17)

- Publication rapide des billets avec `pnpm blog`. GitHub Actions reconstruit le portail et réutilise les cours vérifiés si leurs sources et leur configuration correspondent. Retour au circuit complet en cas de cache absent ou de changement partagé.

- L’auteur a validé le 17 décembre 2026 le billet [Quand l’IA écrit le code, qu’évalue-t-on dans un projet étudiant ?](contenu/blog/evaluer-un-projet-etudiant-avec-l-ia.md) et sa vignette. Les contrôles et les captures en clair et en sombre ont été vérifiés avant publication.

- Une ouverture sur la dette d’intention relie l’apprentissage de la SLN à la maintenance d’un service en entreprise. La conclusion se concentre sur les choix de l’équipe en entreprise.

## Blog Seedwy (2026-12-13)

- Les billets sur la vision par ordinateur, le tri de rondelles et les contrôles qualité dans NetLogo prennent les trois premières places du blog, dans cet ordre.

- [Article sur les hypergraphes et HyphaGraph](contenu/blog/hyphagraph.md) publié avec une vignette illustrée où trois hyperarêtes lumineuses se croisent au-dessus des études ouvertes. La couverture et les douze schémas restent dans le billet.

## Métriques des systèmes ML et IA (2026-12-12)

- Relecture visuelle des 392 schémas. Sur 54 fiches, 56 dessins ont été refaits pour montrer les objets, les écarts et les décisions. Les descriptions accessibles suivent les dessins dans les deux langues.

- [Conception](docs/superpowers/specs/2026-12-12-metriques-ia.md) et [plan de réalisation](docs/superpowers/plans/2026-12-12-metriques-ia.md). Un cours bilingue de 196 fiches en 21 chapitres, avec formules visibles et cas illustrés.
- Retour en haut, sommaire bilingue et recherche par synonyme. Les cartes acceptent une formule TeX avec équivalent en texte et le cours peut replier ses approfondissements. Essai sur 196 cartes simulées à 320, 390 et 1280 px.
- [Cours complet en brouillon](contenu/superieur/data-sciences/metriques-ia/lecon.yaml) en français et en anglais. Les 21 chapitres rassemblent 196 métriques, 392 schémas, 403 exercices et 63 questions corrigées par langue. La [relecture éditoriale](docs/superpowers/plans/2026-12-12-metriques-ia.md) a conduit à corriger 123 fiches en français et 115 en anglais. Le sommaire cherche aussi dans les titres des chapitres. Les cinq simulations expliquent le résultat sur six fiches. Il reste à relire l’aperçu avec l’auteur avant de passer au statut publié.

## Vocabulaire français–anglais en sixième (2026-12-13)

- Le cours est accessible sous Vocabulaire et sous Anglais dans le catalogue. Sa fiche garde son adresse sous Vocabulaire.

- Le français et l’anglais sont séparés par un point. La relecture des 74 mots a précisé les découpages de **casserole**, **saucepan** et **bouilloire**. Pour la suite, privilégier les mots courants à l’école et dans la vie quotidienne qui présentent une difficulté dans au moins une langue.

- [Mots difficiles en français et anglais](contenu/6e/vocabulaire/mots-difficiles-francais-anglais/lecon.yaml) compte 281 cartes illustrées à relire par l’auteur. Le déjeuner, les objets de la table, les oiseaux et les jeux ajoutent 24 paires usuelles et douze questions de rappel.
- Deux couleurs indiquent les syllabes dans chaque mot. Le lecteur peut les désactiver. La fiche de chaque cours propose de reprendre la lecture à la dernière carte mémorisée dans le navigateur.
- La relecture indépendante a vérifié les dessins et les questions, puis corrigé les découpages et les étymologies signalés. [Conception du cours et de la reprise](docs/superpowers/specs/2026-12-12-vocabulaire-francais-anglais.md).

## Accueil et blog (2026-12-12)

- Le 13 décembre 2026, la vignette du blog montre une lectrice en veste jaune à capuche, les cheveux en chignon, dans un bateau de papier entre des îles en forme de livres. Celle des cours montre la montée de l’escalier de pages.
- Le bloc Blog précède les Cours. La liste du blog affiche jusqu’à 20 articles à l’ouverture, puis charge la suite au défilement ou avec « En charger plus ».

- **Contact** : le sujet est libre et facultatif. Depuis les billets, la proposition de sujet est modifiable.

- **Contact (2026-12-12)** : relais SMTP privé en service. Le test du formulaire public est arrivé en boîte
  de réception Gmail avec SPF, DKIM et DMARC validés. [Configuration et retour arrière](docs/superpowers/specs/2026-12-10-seedwy-contact-design.md).

Le premier fichier à lire pour reprendre le travail (Claude ou Codex). Le tenir à jour en fin de session.

## Catalogue des cours (2026-12-12)

- Depuis l’accueil, chaque parcours ouvre une page bilingue de navigation (NLP, LLM ou vision), avec les leçons numérotées selon leur champ `ordre`. Les anciens liens vers un sujet unique ouvrent son parcours.

## Blog — vision par ordinateur (2026-12-13)

- [Vision par ordinateur à plusieurs étages : de la segmentation au diagnostic](https://seedwy.com/blog/lire-une-tache/) suit les étapes de l’analyse d’image et montre comment croiser ses résultats avec les mesures d’humidité du terreau. Depuis le 14 décembre 2026, la vignette 16:9 montre deux piments orange suspendus, dont un taché à la pointe. Les illustrations du billet restent inchangées.

## Blog — graphes et RAG en médecine (2026-12-12)

- [Revue de huit familles d’usages](https://seedwy.com/blog/graphes-rag-medecine/) actualisée dans les huit parties. Elle suit notamment le parcours d’un message à Vanderbilt, l’éducation au diabète et la surveillance de jAImes, avec des exemples pour les proches aidants. Chaque famille a son illustration et ses sources.

## Blog — enquête sur un tri de rondelles (2026-12-12)

- [Pourquoi cette pièce a-t-elle fini dans le mauvais bac ?](https://seedwy.com/blog/mauvais-bac/) est publié avec une image d’en-tête et quatre illustrations pour suivre le tri des deux rondelles.
- L’ouverture part de l’appel à la maintenance pour introduire l’expérience utilisateur et le design de service. La seconde maquette illustre comment vérifier une hypothèse de conception avec l’opératrice.

## Contrôle visuel incrémental (2026-12-12)

- Le cas s’ouvre sur une rayure visible sur la face de contact. La n° 17 devient le premier exemple nommé au passage P3. L’expertise dimensionnelle intervient seulement sur P5.
- Étude de cas autonome en français et en anglais, centrée sur les cinq décisions de contrôle et le choix final du responsable qualité. [Apprendre les défauts visuels avec l’équipe qualité](https://seedwy.com/cours/superieur/data-sciences/controle-visuel-incremental/).

## Blog — 12 décembre 2026

- Billet publié : [Construire une petite usine dans NetLogo](contenu/blog/usine-netlogo.md). L’introduction explique le coût de l’inspection et sa rentabilité selon la fréquence des défauts.

## Blog — analyser une phrase (2026-12-12)

- [Faut-il vraiment un LLM pour analyser cette phrase ?](contenu/blog/analyser-une-phrase.md) validé par l’auteur pour publication.

## Vision par ordinateur en master (2026-12-12)

- [Plan de référence en 17 leçons](docs/superpowers/plans/2026-12-12-vision-master-17.md). Un parcours bilingue sans TP, de la première image à la décision industrielle. Les quatre leçons ViT passent aux positions 7 à 10.
- Les 17 leçons sont rédigées en français et en anglais. Le parcours compte 170 cartes et 119 questions dans chaque langue. Les schémas sont communs aux deux versions.
- [x] Demande de l’auteur (22 décembre) : traiter les défauts sur une surface texturée. Un chapitre dans « La vision sans réseau de neurones », une carte dans « Apprendre les défauts visuels avec l’équipe qualité » et une dans « Choisir une méthode de vision ».
- La relecture des 17 leçons a conduit à préciser 16 leçons et à redessiner 28 schémas. La leçon 3 garde son contrôle du contraste. Les calculs de l’attention, du débruitage et de la précision moyenne sont visibles sur les fiches. Le cas final distingue une rayure manquée des fausses alertes qui restent à mesurer.
- Les 17 leçons proposent désormais 69 exemples résolus illustrés. Chaque exemple est visible avant « En savoir plus » et accessible depuis le sommaire de la leçon. Vérifier en priorité si le lecteur sait expliquer la fissure effacée malgré une faible erreur moyenne (leçon 11) et placer le pied de la balise sur la carte (leçon 15).
- La relecture des 69 exemples a conduit à corriger les 17 leçons dans les deux langues et à reprendre 26 schémas. Pour vérifier la progression, suivre le patch 20 de la leçon 7 à la leçon 9, expliquer pourquoi un pixel à 120 ne prouve pas la présence d’une fissure, puis distinguer le repère de réglage du point contrôlé sur la carte. La leçon 17 distingue le délai d’une pièce et celui observé sur le lot.
- À relire par l’auteur avant validation des brouillons, [parcours français](https://seedwy.com/cours/parcours/computer-vision/) et [parcours anglais](https://seedwy.com/cours/en/parcours/computer-vision/).

### Première version du 11 décembre

- Relecture avec les approfondissements fermés en français et en anglais. Les fiches expliquent les quatre positions du filtre, la lecture de la carte d’attention et le taux de masquage de MAE. Les tableaux donnent les recouvrements des alertes et les coordonnées des rondelles pour refaire les calculs.
- Les approfondissements du parcours de vision sont repliés à la première lecture. Les exemples déroulent sur les cartes le passage des pixels aux scores, le choix du seuil et le diagnostic de la position sur la carte.
- La page du parcours présente brièvement ce qu’on apprend, puis affiche directement les cours dans leur ordre de lecture. Les cas concrets figurent dans les leçons.
- Onze leçons bilingues suivent une prédiction depuis les pixels jusqu’au contrôle sur une carte. Les leçons ViT occupaient alors les positions 5 à 8. Les exemples sont résolus dans les fiches.
- Décision de l’auteur : dimensionner les fiches et les schémas selon le raisonnement. Aucun TP pour cette première version.
- La leçon sur l’attention suit la même oreille de chat depuis la comparaison des régions jusqu’au calcul d’une composante.
- Les 91 cartes des dix autres leçons ont été relues à partir des exemples et des schémas. Les étapes de calcul et les repères visuels ont été précisés dans les deux langues.
- Les dix transitions explicitent les acquis repris et les nouvelles notions au moment où elles servent, dans les deux langues.
- Les cas résolus identifient la scène, l’objet suivi et la décision à prendre, du comptage des défauts au contrôle d’un point sur la carte.
- La fissure 7 est suivie depuis la vidéo jusqu’au point contrôlé sur la carte. Les scènes de validation et leurs identifiants sont distingués du relevé de terrain.
- Le dernier schéma identifie les défauts 7 et 9 et compare la projection de la fissure 7 au point mesuré au sol.
- Le [premier plan](docs/superpowers/plans/2026-12-11-vision-master.md) conserve les vérifications de cette version.

## Parcours MLOps et LLMOps (2026-12-13)

- Le 13 décembre, relecture éditoriale des quinze cours dans les deux langues avec « Relire pour comprendre ». Les cartes précisent notamment quand conserver le registre pendant un renvoi, quelles demandes entrent dans le calcul du délai et pourquoi deux appels simultanés peuvent créer un doublon. La validation par l’auteur et un essai avec des étudiants restent à faire.

- Décision du 12 décembre. Le [plan de master](docs/superpowers/plans/2026-12-11-mlops-llmops.md) passe à quinze cours en quatre blocs. Astra doit obtenir l’autorisation explicite de l’auteur avant de créer un TP. Privilégier les supports existants ou s’abstenir ([règle commune](AGENTS.md#6-écrire-une-leçon)).
- Les 15 cours sont rédigés en [français](https://seedwy.com/cours/parcours/mlops/) et en [anglais](https://seedwy.com/cours/en/parcours/mlops/). Chaque parcours propose 245 cartes illustrées et 147 questions corrigées. Les brouillons attendent la validation de l’auteur.
- Le cours 5, [Pourquoi mon modèle connaît-il l’avenir ?](contenu/superieur/data-sciences/pourquoi-mon-modele-connait-il-l-avenir/lecon.yaml), ouvre le bloc sur les données. Les 18 cartes et 11 questions suivent la pompe P17, de la mesure de 7 h 55 à la décision sur les résultats de juin. Les versions française et anglaise distinguent la disponibilité des mesures de la validation des étiquettes.
- Le cours 6, [Produire les mêmes variables à l’entraînement et en production](contenu/superieur/data-sciences/variables-entrainement-production/lecon.yaml), suit P17 en juillet. Ses 18 cartes et 11 questions montrent pourquoi le même signal donne 7,5 ou 5 mm/s. La reprise des propositions dépend aussi de la date des données et de l’identité de chaque pompe. La tournée réelle reste inchangée.
- Les cours 7 à 9 comparent les entraînements sur les mêmes pannes, reprennent une fabrication interrompue et vérifient le modèle B9 livré. Les cours 10 et 11 sur Hugging Face et le déploiement retrouvent leur place dans le parcours complet.
- Les cours 12 et 13 reprennent les rondelles. Le contrôle par sondage précède la décision de réentraîner. Les cours 14 et 15 suivent une migration de recherche, puis la gestion des droits, des coûts et des incidents sur la plateforme partagée.

## Ingénierie LLM en entreprise (2026-12-11)

- Relecture du 13 décembre 2026. Les six leçons et le complément en français et anglais présentent les données des cas sur la page. L’évaluation en serre distingue les sept nuits du bilan sur quarante demandes. Les 100 cartes par langue restent en brouillon pour la relecture de l’auteur. Aucun TP distribué.

- Retrait des sept TP et des consignes associées dans les deux langues. Les études de cas restent accessibles. Voir les [restrictions de création par modèle et de reprise des sources](AGENTS.md#6-écrire-une-leçon).

- Prolongement facultatif de la leçon 3, bilingue et en brouillon : [Évaluer la fiabilité d’un agent qui peut modifier un registre](contenu/superieur/data-sciences/evaluer-la-fiabilite-des-ecritures-d-un-agent/lecon.yaml). Le cas du quai illustre la régularité des écritures et la preuve de réservation.

- Réalisation 6 bilingue en brouillon à relire : [Évaluer un agent LLM avant son déploiement](contenu/superieur/data-sciences/evaluer-un-agent-avant-deploiement/lecon.yaml). Le cas de la serre compare trois parcours sur sept nuits et applique les critères du pilote à quarante demandes. Les six réalisations du parcours sont disponibles en français et en anglais.

- Réalisation 5 bilingue en brouillon à relire : [Répartir la capacité d’un LLM entre requêtes interactives et traitement par lots](contenu/superieur/data-sciences/engager-deux-equipes-sur-un-service/lecon.yaml). Le cas de la coopérative met en concurrence accueil et archives sur deux places, compare les horaires de réservation et explique quand reporter des bons. La réalisation 6 est le projet de synthèse en serre.

- Réalisation 4 bilingue en brouillon à relire : [Prouver le rétablissement du service](contenu/superieur/data-sciences/prouver-le-retablissement-du-service/lecon.yaml). Le cas de la contrôleuse retrace la citation périmée de M16 après un retour vers S0, puis vérifie le cache froid et chaud, la révocation et une nouvelle fenêtre de vingt demandes. La réalisation 5 du carnet porte sur les engagements d’un service partagé.

- Leçon 2 bilingue en brouillon à relire : [Retrouver la preuve utile](contenu/superieur/data-sciences/retrouver-la-preuve/lecon.yaml). Le cas logistique compare recherche lexicale et catalogue sur six demandes, puis vérifie la citation jusqu’à la réponse affichée.

- Priorité de l’auteur : intégrer et exploiter les LLM et les agents en entreprise, au niveau ingénieur IA.
- Décision pour le master : dimensionner les chapitres selon le sujet. Présenter le contexte et les prérequis
  avant les cartes, développer les mécanismes techniques dans le texte visible et les mettre en pratique.
- Deux leçons bilingues en brouillon à relire : [Intégrer un LLM à une application](contenu/superieur/data-sciences/integrer-un-llm/lecon.yaml) (extraction de tickets de maintenance) et [Brancher des outils métier à un agent](contenu/superieur/data-sciences/integrer-des-outils/lecon.yaml) (décision de départ en visite). Chaque leçon compte trois chapitres. Les cas et exercices s’appuient sur le manuel et le carnet de TP « Des LLM aux agents en production ».

## Où on en est (2026-11-12)

- **Navigation faite** : page d'accueil unique avec toutes les leçons, filtres par public et par matière
  (retenus dans le navigateur et dans l'adresse), champ `public` à la place de `niveau`
  (`docs/superpowers/specs/2026-11-12-navigation-publics-design.md`).
- **Fait** : socle du site et fiche défilante (plan `docs/superpowers/plans/2026-11-10-socle-et-fiche.md`),
  publication automatique sur GitHub Pages, icône du site.
- **Hébergement (2026-12-06)** : tout seedwy.com (portail, blog, cours sous /cours/) est servi par le VPS
  OVH depuis `/srv/seedwy/site/current` (même montage que Brindilo : `deploy/seedwy.caddy`,
  `scripts/deployer-vps.sh`, secrets `SEEDWY_*` ; versions dans `site/releases/<horodatage>/`). GitHub Pages
  ne sert plus qu'une redirection vers seedwy.com (la CI ne le publie plus). Fait le 2026-12-06 sur le
  serveur : dossier `site/releases/`, cron d'élagage sur `site/releases/`, nouveau `seedwy.caddy` installé
  (ancien gardé en `seedwy.caddy.bak`). **Reste à l'auteur** : supprimer, quand il veut, l'ancien dossier
  `/srv/seedwy/cours/` et le `.bak` (plus de retour arrière du Caddy ensuite). **À décider par l'auteur** : pousser le commit local « Edge Caddy: mount
  /srv/seedwy » du dépôt hyphagraph sur le serveur (sinon un redéploiement de l'edge depuis `main` de
  hyphagraph retirerait le montage).
- **Leçons** : tout le programme d'histoire (10 leçons) et de géographie (8 leçons) de 6e est écrit en
  brouillon, faits et chiffres vérifiés par un agent distinct. Les rapports de vérification des textes
  sont résumés dans le message de fin de session du 2026-11-12. « Rome, du mythe à l'histoire » (34 cartes)
  pourrait être allégée à environ 26 cartes.
- **Génération d'images par Codex** depuis Claude (`codex exec`) : essai concluant le 2026-11-11.

## Notions du classeur de 6e : leçons complétées (2026-12-07)

- **Fait** : « Où vivent les humains ? » complétée (densité et son calcul, Brésil / Australie, contrainte
  naturelle, natalité, mortalité, fécondité, croissance démographique, front pionnier, pays émergents),
  vérifiée par un agent distinct. [Plan](docs/superpowers/plans/2026-12-07-6e-notions-du-classeur.md).
  **Reste** : relecture de l'auteur du nouveau chapitre « Naissances, décès et croissance » (4 cartes seulement,
  volontairement court) ; commits locaux non poussés.

## SVT de 6e (2026-12-07)

- **Fait (2026-12-13)** : le brouillon [La biodiversité d'hier et d'aujourd'hui](contenu/6e/svt/biodiversite/lecon.yaml)
  explicite le critère de fertilité, la lecture d'une clé de détermination et les indices fossiles utilisés
  à Autun et pour reconnaître la crise Crétacé-Paléogène. Cartes relues par un agent distinct.
- **Complément du 2026-12-13** sur la biodiversité en 6e. La clé des six mésanges se lit étape par étape.
  Une photo de spécimens et une carte permettent de reconnaître la nummulite.
- **Fait** : tout le programme de SVT de 6e en vigueur en 2026-2027 (BO n° 25 du 22 juin 2023 ; le programme
  du 11 juin 2026 ne s'applique en 6e qu'à la rentrée 2027) : 10 leçons en brouillon dans `contenu/6e/svt/`
  (417 cartes, toutes illustrées), avec toutes les notions du classeur de l'élève (transcription dans `prive/`).
- **Fait (2026-12-07, demande de l'auteur)** : chaque mot à retenir a sa carte et son image (règle ajoutée à
  AGENTS.md § 6). Pour chaque leçon, liste des mots attendus (classeur, programme, manuels de 6e), cartes ajoutées
  (environ 95), cartes sans image illustrées (44), puis vérification par un agent distinct et corrections.
- **À regarder (site, pas SVT)** : le test e2e « réglage « aéré » » (`e2e/langue.spec.ts:186`) échoue une fois
  sur deux : l'espacement des lettres n'est pas nul sur `.fiche-exports .bouton` (2,52 px). Constaté le 2026-12-07
  pendant qu'une autre session modifiait les fiches ; non corrigé.
  Chaque leçon : rédaction, images par Codex regardées une à une, vérification par un agent distinct,
  corrections, contrôles. [Conception](docs/superpowers/specs/2026-12-07-svt-6e-design.md),
  [plan](docs/superpowers/plans/2026-12-07-svt-6e.md).
- **Images qui ne sont pas de Codex** : deux planches anatomiques (appareils masculin et féminin) reprises de
  Wikimedia Commons (université de Genève, CC BY-SA 4.0, libellés français ajoutés), car Codex refuse de les
  dessiner ; les « bandes du réchauffement » d'Ed Hawkins (CC BY 4.0) ; deux schémas d'« outils du scientifique »
  (21, 24) retouchés en Python après génération (rapport ×10 exact, traits de légende).
- **À relire par l'auteur** : le ton de « Puberté et reproduction » (carte « respect et consentement ») ;
  « terre-et-climat » à mettre à jour début 2027 (bilan annuel Copernicus : le record d'année la plus chaude
  peut changer ; la leçon ne cite de rang que dans un « en savoir plus » daté) ; les chapitres courts (5 cartes)
  laissés pour le micro-apprentissage ; passer les leçons en `statut: publie`.
- **Pour les sessions parallèles** : `pnpm e2e` construit et sert `dist/` sur le port 4321 ; quand une autre
  session construit en même temps, les tests échouent en masse. Lancer alors Playwright avec une configuration
  qui construit dans un dossier à part (modèle : `playwright.t4.config.ts`, `--outDir` et port distincts).

## Français de 6e, repris depuis la base (2026-12-07)

[Conception](docs/superpowers/specs/2026-12-07-francais-6e-design.md),
[plan](docs/superpowers/plans/2026-12-07-francais-6e.md). Parcours de 31 leçons (`contenu/6e/francais/`),
grammaire, orthographe, conjugaison, vocabulaire, puis outils de lecture ; exercices interactifs repliés
(« S'entraîner ») et phrases analysées dessinées par le site.

- **Fait** : le site (analyseur `src/lib/grammaire.ts`, champs `exercices` et `analyse`, contrôles de
  `pnpm valider`, composants `PhraseAnalysee` et `Exercices`, script `src/scripts/exercices.ts`, règles dans
  AGENTS.md § 6 et la recette). **Les 31 leçons** écrites (environ 700 cartes, une image par carte, environ
  3 000 items d'exercice), chacune vérifiée par un agent distinct puis corrigée, et une revue de cohérence du
  parcours entier (21 points corrigés). Publiées en brouillon. Consignes des agents et rapports dans
  `.superpowers/sdd/2026-12-07-francais-6e/` (ignoré par Git), journal `progress.md`.
- **Reste** : relecture par l'auteur (commencer par la leçon pilote « Le mot et la phrase »), puis
  `statut: publie`. **Seconde vérification faite le 2026-12-08** (demande de l'auteur) : les leçons 6 à 31
  relues par le modèle le plus puissant (rapports `verif2-NN.md`, 11 à 20 points par leçon), toutes corrigées,
  puis une vague d'alignement entre leçons. Arbitrages : radical du 2e groupe « fini- / finiss- » (Eduscol) ;
  futur = radical + r + marque de personne, conditionnel = « début du futur » + -ais… ; un mot n'a qu'une classe
  dans une phrase mais peut en changer d'une phrase à l'autre ; discours défini par la situation, non par
  « je » ; prénom suivi d'une virgule = on appelle quelqu'un, pas le sujet. Outil : une étoile après une
  apostrophe (`d'*Ali`) est reconnue et une étoile mal placée est signalée par `pnpm valider`.
- **À dire à l'auteur** : l'épithète et le complément du nom sont des rôles dessinés en violet (famille des
  classes de mots), comme le prévoyait la conception ; à changer si cela gêne.
- **Mineurs laissés** (site) : « Voir la réponse » ne marque pas les bons boutons ; pas de règle d'impression qui
  cache les exercices ; hauteur d'une phrase analysée dans une diapositive de réponse non mesurée ; annonce au
  lecteur d'écran d'une réponse partielle juste. Images : leçon 26 carte 20 (geste vers le sol), leçon 5 carte
  « professeure » devenue « maîtresse » sans nouvelle image.
- **À dire à l'auteur** : la couleur des classes de mots est un violet foncé (`#6d28d9`) plutôt que clair, pour
  le contraste des étiquettes ; les homophones sont gardés bien qu'absents du programme de 2025 (exigés en
  classe) ; « Voir la réponse » d'un exercice à toucher montre la réponse en texte sans marquer les boutons
  (amélioration possible).

## Seedwy, étape 2 : design commun (2026-12-06)

- **Fait (2026-12-11)** : « Contact » dans le menu et le pied de page ouvre le formulaire général.
  Les liens depuis les trois billets expérimentaux présélectionnent toujours leur cours.
- **Fait (2026-12-10)** : page `/contact/` pour les retours sur les trois cours expérimentaux, service séparé
  sur le VPS et réception dans la boîte Gmail vérifiée. Voir
  le [plan du formulaire de contact](docs/superpowers/plans/2026-12-10-seedwy-contact.md).
- **Publié (2026-12-11)** après relecture de l’auteur : « Comprendre et agir », « Dessiner à dessein », puis
  « Comprendre les relations humaines ». Chaque billet renvoie au manifeste, au PDF et au formulaire de retour.
  Les trois billets ont une couverture illustrée dans le style du manifeste, visible aussi dans les listes du blog.
  L'anatomie a été revérifiée sur les trois couvertures et l'illustration de l'exposé sur les volcans a été corrigée.
- **Fait (2026-12-09)** : billet « À l’heure de l’IA, à quel monde préparons-nous nos enfants ? » publié avec son
  diaporama intégré et les téléchargements PPTX et PDF en tête d’article. Depuis le 2026-12-11, les liens vers
  les trois cours figurent dans l’ordre à la fin du manifeste.
- **Publié (2026-12-09)** après validation de l’auteur : billet « 2026, l’année où l’IA a dépassé des spécialistes sur certaines tâches »,
  avec une couverture qui reprend les profils 2025 et 2026 de METR au même agrandissement dans les deux
  panneaux, et la comparaison recadrée dans le billet
  (`contenu/blog/ia-annee-charniere-2026.md`).
- **Décidé (2026-12-09)** : les articles signés par l'auteur peuvent mentionner sa famille en termes généraux
  (par exemple un lien de parenté). Les informations sensibles et les détails identifiants restent exclus. Règle dans
  AGENTS.md § 4 et dans la conception du portail.
- **Fait (2026-12-09)** : le filtre Git applique l'exception de parenté aux billets du blog. Le contrôle avant
  push s'exécute avec `node scripts/verifier-prive.mjs --commits origin/main..HEAD`.
- **Fait** : cours et portail sur les mêmes composants AstroWind (en-tête, pied de page, tuiles, boutons,
  thème sombre) ; leçons toujours en Luciole. Règles dans AGENTS.md § 8. Diaporama, PDF et PowerPoint inchangés.
- **Reste (seedwy)** : le CV, l'import des articles Medium, les autres domaines.
- **Décidé (2026-12-06)** : espacement normal pour tuiles, pastilles, boutons et filtres ; l'espacement de lecture
  reste au texte des leçons ; titre et titres de chapitre des leçons gardés en Luciole.

## Diaporama, PDF et PowerPoint (2026-12-04)

- **Fait** : chaque leçon, dans chaque langue, a un diaporama (`<fiche>diaporama/` : clavier, vue présentateur
  avec notes sur la touche P, impression d'une diapositive par page). Aucun PDF ni PowerPoint n'est stocké :
  le bouton « PDF » ouvre `diaporama/?imprimer`, qui lance l'impression (choisir « Enregistrer au format
  PDF ») ; le bouton « PowerPoint » fabrique le fichier dans le navigateur au clic (il charge alors
  `pptxgenjs` et `diaporama/diapositives.json` de la leçon ; caché sans JavaScript). À chaque publication,
  `pnpm verifier-diaporamas` (après le build avec `APERCU=1`) contrôle la mise en page, n'écrit aucun fichier
  et échoue s'il trouve un `.pdf` ou un `.pptx` dans `dist/`. Un « en savoir plus » ou une carte trop longue
  est coupé automatiquement en diapositives « suite ». Les `notes` d'une carte vont dans la vue présentateur
  et les notes du PowerPoint, jamais dans le PDF.
  [Conception](docs/superpowers/specs/2026-12-04-exports-diaporama-pdf-pptx-design.md),
  [plan](docs/superpowers/plans/2026-12-04-exports-diaporama-pdf-pptx.md),
  [exports dans le navigateur](docs/superpowers/plans/2026-12-04-exports-dans-le-navigateur.md).
- **À surveiller : la taille du site publié.** Environ 408 Mo (build `APERCU=1`, le 2026-12-04) ; GitHub
  Pages limite le site publié à 1 Go. Les exports ne pèsent plus rien, puisqu'ils sont produits dans le
  navigateur. Contrôler la taille de l'artefact à chaque nouvelle leçon : l'essentiel vient des images.
  Le PDF ajoute une copie JPEG de chaque image de diapositive (846 px de large, et 224 px pour les vignettes
  de la mosaïque ; 37 Mo pour tout le site), que le diaporama imprime à la place du WebP : Chromium stocke
  un WebP décompressé dans le PDF, qui pesait alors 8 à 9 fois plus (Rome : 37 Mo, 4,9 Mo en JPEG). Une
  image avec transparence y aurait un fond blanc. Les originaux ne sont plus publiés (le PowerPoint lit la
  variante de 1200 px de la fiche) : 512 Mo avant ces deux changements.
- **Fait (2026-12-04, revue finale)** : colonnes de la vue d'ensemble (frise et mosaïque) décidées par le plan ;
  liens des sources et crédits soulignés dans la couleur du texte, au diaporama, au PDF et au PowerPoint
  (PowerPoint souligne toujours un lien posé sur du texte) ; même choix JPEG ou PNG sous Node et dans le
  navigateur (opacité réelle des pixels). Pastilles de la frise : le PowerPoint les place déjà comme le
  diaporama (alignées sous les dates de la période la plus haute de la rangée) ; un écart sous les dates
  n'apparaît que si Luciole n'est pas installée (police de repli plus étroite, texte sur moins de lignes).
  PowerPoint de Rome préparé en émulation de téléphone (Pixel 7, processeur ralenti 4 ×) : 9 à 11 s, pic du
  tas JavaScript 12 Mo, fichier de 7,9 Mo.
- **À faire une fois** : préparer le PowerPoint de Rome sur un téléphone réel, de préférence un iPhone
  (Safari limite la mémoire des toiles, que l'émulation ne mesure pas).
- **Avertissements** : un débordement mesuré à la publication (texte trop long pour sa diapositive) n'est
  qu'un avertissement, pas une erreur : y revenir en raccourcissant la carte.

## Langues FR et EN (2026-12-03)

- **Fait** : sélecteur « FR | EN » sur tout le site, accueils `/cours/` et `/cours/en/`, fiches par langue,
  mémoire du choix, mention « en anglais » / « in French » pour une leçon d'une seule langue, redirection des
  anciennes adresses des leçons NLP, `hreflang`, libellés d'interface bilingues, typographie française au
  rendu des versions françaises, alignement des traductions contrôlé par `pnpm valider`, tests e2e. Règles
  dans AGENTS.md § 6 bis, geste dans la recette.
  [Conception](docs/superpowers/specs/2026-12-03-langues-fr-en-design.md).
- **Terminé** : les versions françaises des 5 leçons NLP (`contenu/superieur/data-sciences/*/lecon.fr.yaml`),
  vérifiées par un agent distinct et publiées. Les anciennes adresses `/cours/superieur/data-sciences/<slug>/`
  affichent désormais la version française : la redirection provisoire ne s'applique plus à ces leçons ; elle
  reste le mécanisme pour toute future leçon d'une seule langue.
- **À valider par l'auteur** : la conception (cas tranchés par Claude : leçon d'une seule langue, mémoire du
  choix, redirection).
- **Fait** : sur le site anglais, les cycles sont traduits (« Middle school »…), jamais « Collège » (faux ami).

## Revue complète « chaque carte se suffit » (2026-12-03)

- **Fait** : les 23 leçons (18 de 6e, 5 NLP) revues selon AGENTS.md § 6 : image qui porte le sens (schémas
  quand c'est utile), texte de la carte suffisant, « en savoir plus » qui approfondit (intertitres, listes
  `terme : sens`, formules, image de détail `enSavoirPlusImage`). Chaque leçon : revue, images par Codex
  regardées une à une, vérificateur indépendant, corrections. Puis revue finale indépendante du site.
  [Conception](docs/superpowers/specs/2026-12-03-revue-complete-cartes-design.md),
  [plan](docs/superpowers/plans/2026-12-03-revue-complete-cartes.md).
- **Site** : étiquettes d'image qui passent en repères numérotés et légende quand elles se chevauchent ;
  typographie française au rendu (`src/lib/typographie.ts`, espaces insécables) ; avertissement de
  `pnpm valider` pour une ligne de formule de plus de 28 caractères.
- **Fait (2026-12-05) : cartes redessinées par code** (Python et Pillow, par Codex, d'après des données réelles ;
  consignes et scripts dans `sources/_travail/<leçon>/cartes-code/`, rapport `.superpowers/cartes-rapport.md`) :
  empire-romain 02 (trois étapes, AWMC), 03 détail (Gaule, peuples en limites approximatives), 15 (frontière sur
  terre seulement), détail des provinces vers 200 rétabli (`10-provinces-detail`) ; premiers-humains 05 détail
  (Europe il y a 21 000 ans : glaciers DATED-1, mer à −120 m d'après ETOPO1), 11, 15 (passage de Béring) ;
  monotheisme-juif 10 détail ; sud du Mali (Bamako et Sikasso à leur place, plus d'océan) ; monde habité
  (densité réelle Kontur 2023 : deltas du Mékong et du fleuve Rouge en rouge). Avec les cartes du monde grec et du
  Nunavut, toutes les cartes de géographie historique des leçons de 6e sont tirées de données.
- **Reste (cartes)** : empire-romain 26 (détail de l'aqueduc, un schéma, pas une carte) gardé ; dans la carte des
  provinces, les petites provinces alpines sont fondues dans l'Italie.
- **À vérifier à la main** (pages refusées aux outils) : Eduscol 4791 et le BO, CIFOR-ICRAF, Britannica,
  bibliothèque numérique de l'ONU, Statistique Canada. Chiffre de l'Égypte (population-mondiale) : source
  plus faible depuis que la page de la CIA est morte.
- **Mineurs laissés** (revue finale) : vue d'ensemble « mosaïque » peu dense sur téléphone ; mot-clé long
  qui passe sous la pastille ; fil d'Ariane sur deux lignes ; tuiles d'accueil hautes sur téléphone ;
  siècles sans exposant ; guillemets droits dans les leçons anglaises ; marge après une image de détail ;
  quelques photos qui gagneraient à devenir des schémas (liste dans la revue finale).
- **À décider par l'auteur** : style « dessin » des schémas ; image de la sépulture ;
  libellés français sur les leçons anglaises ; passer les 22 leçons en
  brouillon à `statut: publie`.

## Illustrations des leçons de 6e (2026-12-02)

- **Fait** : 512 visuels WebP dans les 18 leçons, dont 4 fonds dessinés à partir de Natural Earth.
  Les étiquettes sont recalées dans le YAML et chaque leçon conserve son manifeste `images.json`.
  [Conception](docs/superpowers/specs/2026-12-02-images-histoire-geographie-6e.md) et
  [plan](docs/superpowers/plans/2026-12-02-images-histoire-geographie-6e.md).
- **À relire par l'auteur** : les 18 leçons illustrées, disponibles en aperçu. Passer une leçon à
  `statut: publie` après validation de l'auteur.

## Sujets et cours « Vision transformers » (2026-12-06)

- **Fait** : sujets en étiquettes filtrables sur l'accueil (rangée « Sujet » : NLP, LLM, vision par
  ordinateur ; champ `sujets`, liste fermée dans `src/lecon/sujets.ts`, adresse `?sujet=`). Cours
  « Vision transformers » écrit en brouillon, 4 leçons en anglais et en français
  (`contenu/superieur/data-sciences/vit-attention`, `vit-transformer-block`, `vit-vision-transformer`,
  `vit-after-vit`), schémas Codex relus image par image, chiffres vérifiés par un agent distinct.
  [Conception](docs/superpowers/specs/2026-12-06-sujets-et-cours-vit-design.md),
  [plan](docs/superpowers/plans/2026-12-06-sujets-et-cours-vit.md).
- **Reste** : relecture des 4 leçons par l'auteur, puis `statut: publie`.

## Cours de NLP à jour (2026-12-05)

- **Fait (2026-12-08, demande de l'auteur)** : 18 cartes (architectures, LLM et agents, projet réel) ont un
  schéma dessiné par code à la place d'une photo ou d'un schéma « enfantin » de Codex, et une phrase plus
  précise, en anglais et en français ; vérifiées deux fois par un agent distinct. Source des schémas (non
  versionnée) : `sources/_travail/nlp-schemas/schemas.html` (SVG rendu par Playwright, cadrage centré
  calculé). Les mêmes schémas illustrent les 19 diapositives ajoutées au diaporama de l'auteur
  (`sources/cours/introduction-au-nlp-fac-16x9/complet/Introduction to NLP (2026).pptx`, section
  « LLMs & Agents » et trois diapositives « The same project in 2026 »), à téléverser sur le Drive par
  l'auteur. **Reste** : les autres schémas Codex du cours (dont les images des « en savoir plus ») sont
  encore dans l'ancien style.
- **Décidé par l'auteur (2026-12-08)** : les schémas des cours du supérieur suivent la charte du diaporama
  du cours, pas un style de dessin pour enfants : fond blanc, aplats, traits fins, police Montserrat, bleu,
  violet, rose, rouge, orange, gris ; centrés avec des marges égales ; chaque schéma montre un cas
  concret ou le mécanisme. Les diapositives ajoutées gardent la mise en page de l'auteur : titre, phrase
  au-dessus, schéma centré dessous.
- **Fait (2026-12-06)** : 113 « en savoir plus » relus dans les 7 leçons. Huit schémas de détail
  dessinés par code, communs aux versions française et anglaise, avec descriptions dans les deux
  langues : sentiment par aspect, matrice documents-termes, moyenne des vecteurs de tokens,
  convolution et max pooling, étiquettes BIO, boucle d'entraînement RLHF, fusion par rang réciproque
  et répartition entraînement / validation / test.
- **Fait** : le cours passe à 7 leçons (nouvelles : « LLMs and agents today » et « Retrieval-augmented
  generation », anglais et français, schémas dans les « en savoir plus »), leçons anciennes mises à jour
  (faits datés, renvois, ordre du parcours). [Conception](docs/superpowers/specs/2026-12-05-nlp-a-jour-design.md),
  [plan](docs/superpowers/plans/2026-12-05-nlp-a-jour.md). Revue finale
  (`.superpowers/sdd/2026-12-05-nlp-a-jour/revue-finale.md`) : constats de contenu corrigés dans les deux
  langues (I1 doublons recherche vectorielle et formule cosinus, gardée dans « Text analysis » avec renvois
  ailleurs, filtrage par métadonnées ajouté au RAG ; m1 à m8, m11 à m13 ; m14 : les sept « en savoir
  plus » trop longs raccourcis).
- **Reste** : (1) régénérer par Codex deux schémas dont le prompt est en commentaire dans `lecon.yaml`,
  puis mettre à jour `fichier`, `alt` des deux langues et `images.json` : `nlp-rag/01-retrieval-augmented-gene-detail.webp`
  (disposition en colonnes lisible sur téléphone) et `nlp-llm-agents/06-reasoning-models-detail.webp`
  (courbe qui ne part pas de zéro) ; (2) côté site (I2) : image cliquable pour l'agrandir, diaporama en
  portrait sur téléphone ; (3) en option (m8), une image propre pour la première carte de `nlp-rag`, qui
  partage encore celle de la carte RAG de « Text analysis » ; (4) m10 laissé tel quel (le schéma montre ce
  qui se passerait sans l'arrêt) ; (5) relecture par l'auteur, puis publication des leçons 2 à 7.

## Cours Introduction to NLP et recette (2026-12-03)

- **Fait** : la [recette « créer une leçon »](docs/recettes/creer-une-lecon.md) (avec la consigne type du
  vérificateur et `scripts/livrer-images.mjs`), et le cours *Introduction to NLP* converti et mis à jour en
  5 leçons du supérieur, en anglais (`contenu/superieur/data-sciences/`), 75 images, chacune vérifiée par un
  agent distinct. La leçon 1 est publiée (validée par l'auteur) ; les leçons 2 à 5 sont en brouillon.
  [Conception](docs/superpowers/specs/2026-12-03-recette-et-cours-nlp-design.md),
  [plan](docs/superpowers/plans/2026-12-03-recette-et-cours-nlp.md).
- **À relire par l'auteur** : les leçons 2 à 5 ; les deux dessins CC BY-SA du cours
  d'origine, remplacés par des images générées ; libellés « Supérieur » et « Cours » restés en français sur
  une leçon en anglais.

## Base de sources (2026-12-01)

- **Fait (2026-12-02)** : 3 114 fiches et illustrations rangées par cours dans `sources/cours/<cours>/`
  (17 cours, chacun avec son `INDEX.md`, ses séries, ses versions datées et une version retenue avec sa
  raison), notes Markdown des Téléchargements dans `cours/<cours>/notes/`, contrôle final vert
  ([conception](docs/superpowers/specs/2026-12-01-base-de-sources-design.md),
  [plan](docs/superpowers/plans/2026-12-02-base-de-sources.md)). Suivi et descriptions : `sources/_suivi/`.
- **À relire par l'auteur** : les raisons des versions retenues de Monde de demain (collège), Relations
  humaines et Comprendre et agir, en partie tirées des notes de qualité ; quelques regroupements larges
  (Comprendre et agir `demande-pas-besoin`, 8 fiches). Trois PNG tronqués (téléchargements incomplets) dans
  `sources/_a-classer/` : à retélécharger ou jeter.
- **Cours complets** : rangés dans `cours/<cours>/complet/`. Seul *Introduction to NLP* (75 diapos,
  anglais, PDF et PowerPoint) y est déjà, cours `introduction-au-nlp-fac-16x9`.
- **Pas encore dans la base** : le cours « Les métriques de l'IA » (présent sur le Drive), les autres PDF
  et PowerPoint complets (l'auteur fournira les dernières versions).
- **Ensuite** : cours papier assemblés depuis cette base (l'auteur fournira les dernières versions des PDF
  et PowerPoint complets), puis reconstruction des cours pour le site, téléphone d'abord.
- **Cours sur la douleur** : une initiation aux concepts biologiques et médicaux derrière la douleur
  chronique, pour des scientifiques déjà bien informés, pas un cours académique. Ne pas l'annoncer comme
  utile aux étudiants en médecine tant qu'un médecin ne l'a pas vérifié.
- **Sauvegarde** : `sources/` est copié sur le Google Drive de l'auteur (Bibliotheque › Cours › _sauvegarde-sources), vérifié par empreinte le 2026-12-02 (originaux de `a_trier`), puis l'arborescence rangée et `_suivi`
  après le rangement. Structure décidée par l'auteur le 2026-12-02 : Cours › Collège / Université /
  Adultes › un dossier par cours (PDF et PowerPoint finaux), `_sauvegarde-sources` à part.
- **Téléchargements** : ménage fait le 2026-12-02 (copies prouvées par empreinte dans la base ou dans
  Capsicum, doublons exacts, téléchargements inachevés ; 50 Go). Restent les PDF et PowerPoint complets
  des cours, à trier quand l'auteur fournira les dernières versions.

## Feuille de route

1. **Images** : relecture des leçons de 6e illustrées par l'auteur.
2. ~~Diaporama, PDF et PowerPoint générés depuis la même leçon (avec notes de l'orateur)~~ : faits le
   2026-12-04.
3. ~~Recette « créer une leçon » et conversion du cours d'introduction au NLP~~ : faites le 2026-12-03.
4. **Charte graphique** (ci-dessous).
5. **Infographies** : un type de contenu à part entière (pour les dossiers destinés aux professeurs
   notamment), en HTML ou en image générée par Codex.

## Petits défauts repérés

- Accueil : une adresse aux filtres inconnus (`?public=xyz`) efface les filtres retenus au chargement
  (`src/scripts/filtres-accueil.ts`, n'enregistrer qu'après un clic ou si l'adresse avait une valeur connue).
- Accueil : le message « aucune leçon » bascule `hidden` dans une zone `role="status"` ; changer plutôt son
  texte, mieux annoncé par les lecteurs d'écran.
- Tuile : l'attribut `data-publics` est écrit mais jamais lu (`src/components/TuileLecon.astro`).
- Fil d'Ariane d'une leçon : le lien de la matière remplace le filtre de public retenu (la 6e est perdue au
  retour) ; conforme à la conception, à revoir si c'est gênant à l'usage.
- Fil d'Ariane : espaces irréguliers (« Cours /   6e   / ») dus à la largeur minimale de 48 px des liens.
- Le bouton « Cacher les réponses » semble ne pas utiliser la police Luciole : à vérifier.
- La publication GitHub Actions est passée de 2 min 30 à 8 min, bloquée sur l'installation du navigateur
  de test : mettre ce navigateur en cache et fixer un `timeout-minutes`.

## Charte graphique : codes couleurs et codes visuels communs

Demandé par le propriétaire le 2026-11-10 ; laissé ouvert dans le [document de conception](docs/superpowers/specs/2026-11-10-cours-design.md).

Réfléchir en profondeur, puis écrire la charte dans `docs/design/` :

- **Codes couleurs** : ce qu'une couleur veut dire sur le site (position de la carte, type de contenu,
  matière, autre chose ?).
- **Codes visuels communs** : pictogrammes, formes, flèches, repères qui gardent le même sens d'une leçon à
  l'autre.
- **Ce qui aide un enfant ou un étudiant dys** : partir de la recherche
  [docs/recherche/2026-11-10-mise-en-page-dyslexie.md](docs/recherche/2026-11-10-mise-en-page-dyslexie.md)
  (couleur jamais seule porteuse de sens, contraste, constance du gabarit).
- **Symbolique culturelle des couleurs** : ce que les couleurs évoquent déjà (rouge = danger ou erreur,
  vert = juste…), pour s'appuyer dessus au lieu de la contredire.
- **Ne pas s'enfermer** : la charte reste flexible et adaptable au sujet. Une leçon peut s'en écarter quand
  son contenu l'exige (couleurs propres à une carte de géographie, à un drapeau, à un domaine scientifique).

## Relecture des TP et des articles (2026-12-12)

- Le [skill commun](.agents/skills/relire-pour-comprendre/SKILL.md) vérifie que le TP distribué permet de comprendre et de justifier une décision. Pour un billet, il confronte la question de l’auteur, les faits disponibles et la conclusion. À appliquer lors des prochaines relectures.
