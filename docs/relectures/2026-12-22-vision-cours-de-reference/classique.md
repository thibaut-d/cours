# Rapport « classique » : leçons 43, 58, 59 et 55

Rien n'a été modifié dans le dépôt. Les calculs signalés « refait » l'ont été à la main.

## 1. Sources

### Ouvertes

| Source | Ce qui a été lu |
|---|---|
| Columbia, *First Principles of Computer Vision*, monographies PDF (index : https://fpcv.cs.columbia.edu/Monographs) | **Image Formation 1-1** : sténopé, lentille, cercle de flou, profondeur de champ, vignettage, aberrations. Par extraits : **Image Sensing 1-2** (bruits, Bayer, HDR), **Image Processing I 1-4** (séparabilité, réponse impulsionnelle), **Image Processing II 1-5** (flou de bougé, déconvolution), **Edge Detection 2-1**, **SIFT Detector 2-3**, **Image Stitching 2-4** (transformations, homographie, RANSAC, fusion), **Camera Calibration 4-1** (échelle et décomposition de P) |
| MIT, *Foundations of Computer Vision* (https://visionbook.mit.edu) | `imaging.html` en entier ; `homography.html` § 41.2 ; `sampling_and_aliasing.html` § 20.3 à 20.5. Par extraits : `blurring_2.html` § 17.2 à 17.4, `linear_image_filtering.html` (convolution et corrélation croisée) |
| Stanford CS231A, notes 1 (https://web.stanford.edu/class/cs231a/course_notes/01-camera-models.pdf) | sections 1 à 5 |
| HIPR2, Édimbourg | `unsharp.htm`, début de `log.htm` |
| OpenCV, **fichiers source** des tutoriels sur GitHub (https://github.com/opencv/opencv/tree/4.x/doc) | `homography.markdown` (théorie, démo 5), `py_filtering.markdown`, `py_calibration.markdown` (extraits) |

### Non ouvertes ou non lues

- Pages `docs.opencv.org` : non ouvertes, le site bloque les requêtes automatiques. J'ai lu les sources publiques du même texte sur GitHub, quand je les ai trouvées. Les tutoriels Harris et SIFT n'ont pas été trouvés.
- Szeliski (szeliski.org/Book) : non ouvert, erreur 406.
- Téléchargées mais non lues : CS231A notes 2, Columbia 2-2 et 3-1, MIT couleur, lentilles et pyramides, HIPR2 Canny, Fourier et médian.

## 2. Erreurs et imprécisions de fond

### 2.1 Flou de bougé : l'image et le texte se contredisent (43, « flou de bougé »)

- **Texte replié :** « Une fissure de 1 pixel étalée sur 2 pixels donne deux pixels à (40 + 200) ÷ 2 = 120 ».
- **Image `52-flou-bouge.webp` :** trois cases touchées, une case restée très sombre (« crack ») puis deux cases grises.
- **Preuve (refait) :** le trait fait 1 pixel de large et glisse de 2 pixels pendant la pose. S'il part aligné sur la grille, il assombrit **3 pixels** : 160, 120, 160. Le déficit total reste 160 (40 + 80 + 40).
  - L'image est fausse : aucun pixel ne garde le noir complet, puisque le trait le quitte pendant la pose.
  - Le texte garde le bon déficit total (80 + 80) et le bon écart maximal, 80. Mais la répartition sur 2 pixels ne correspond pas à un glissement de 2 pixels.
- **Correction :** redessiner la rangée 200, 160, 120, 160, 200 et écrire « le trait touche 3 pixels ; au plus sombre, l'écart passe de 160 à 80 ». Dans la phrase visible, « s'étale sur 2 pixels » devient « glisse de 2 pixels ».

### 2.2 Calibration main-œil : impossible telle quelle avec un véhicule (55, « changement de repère », replié)

- **Passage :** « Pour estimer X, on déplace le véhicule, ou le bras du robot, entre plusieurs poses. […] Il faut au moins deux mouvements dont les axes de rotation ne sont pas parallèles. »
- **Preuve :** sur une chaussée plane, un véhicule ne tourne qu'autour de la verticale. Tous ses axes de rotation sont parallèles, donc la condition énoncée n'est jamais remplie. En particulier, la hauteur de la caméra reste inconnue.
- **Correction :** garder AX = XB pour le bras de robot. Pour le véhicule, dire : « sur sol plat, ces mouvements ne suffisent pas ; on mesure la hauteur, ou on vise des marques au sol de position connue ».

### 2.3 Théorème de convolution écrit avec le mauvais symbole (43, « repliement de spectre », replié)

- **Passage :** « f ⋆ g ⟷ F × G ».
- **Preuve :** la carte Sobel de la même leçon définit ⋆ comme un glissement **sans retournement**, et la leçon 44 l'appelle « corrélation croisée ». Pour cette opération, la transformée est F × conjugué(G). MIT (`linear_image_filtering.html`) réserve aussi ⋆ à la corrélation croisée.
- **Correction :** écrire f ∗ g, et ajouter « ∗ retourne d'abord le noyau ; pour un noyau symétrique comme la gaussienne, cela ne change rien ».

### 2.4 Transition périmée (56, hors lot, vue au passage)

- **Passage (fin de la partie stéréo) :** « Dans la leçon suivante, une contrôleuse devra aussi choisir… »
- **Preuve :** cette contrôleuse est dans la leçon 60. La leçon qui suit la 56 est la 57, « Choisir une méthode de vision ».
- **Correction :** voir l'ordre proposé au § 4.

### 2.5 Nuance mineure (43, « espaces de couleur »)

Le même jaune au soleil et à l'ombre garde H = 49°. C'est vrai si l'ombre reçoit une lumière de même couleur. Dehors, elle est surtout éclairée par le ciel, plus bleu. Ajouter « si l'éclairage garde la même couleur ». Ce point n'a pas été vérifié dans une source.

## 3. Explications à améliorer, de la plus utile à la moins utile

### 3.1 Pourquoi faut-il un trou ou une lentille ? (43, début du chapitre 1)

- **Notre passage :** « L'objectif concentre la lumière sur le capteur. » La leçon 55 passe ensuite directement à « [R | t] fait passer X du repère du monde au repère de la caméra ». Son image `50-stenope.webp` ne montre que trois boîtes de nombres : aucun rayon, aucun trou.
- **Sources :** Columbia 1-1, MIT `imaging.html` § 5.3 et CS231A notes 1 (§ 2-3) partent de la même question : pourquoi un mur nu ne montre-t-il pas d'image ? Chaque point du mur reçoit la lumière de toute la scène. Un petit trou trie les rayons. La lentille en laisse passer davantage.
- **Proposition :** un schéma en trois cases, avec la même fissure et deux points colorés.
  1. Capteur nu : les rayons des deux points arrivent partout. Gris uniforme.
  2. Petit trou : un rayon par point. Image nette, renversée, mais sombre.
  3. Lentille : un faisceau par point, réuni en un point. Image claire, nette à une seule distance.
  - Phrase : « Sans trou ni lentille, chaque pixel reçoit toute la scène. L'objectif trie la lumière : un point de la route, un point du capteur. »
- **Remplace ou ajoute :** ajoute une carte courte et remplace la première phrase d'« exposition ». Elle prépare aussi la carte sténopé et la profondeur de champ.

### 3.2 RANSAC : montrer l'idée avant le nombre de tirages (55, « RANSAC »)

- **Notre passage :** le principe tient en une phrase, puis « Combien de tirages ? […] il en faut 72 ». L'image `56-ransac.webp` ne montre que la formule et deux barres, 72 et 9.
- **Source :** Columbia 2-4, diapositives 38 à 42, prend l'ajustement d'une droite. Les moindres carrés sont tirés par les points faux. Puis viennent les essais : 4 points d'accord, 3, puis 20.
- **Proposition :** un schéma en trois cases sur le même nuage.
  1. Moindres carrés : droite déviée par les points aberrants.
  2. Mauvais tirage de 2 points : 4 points dans la bande.
  3. Bon tirage : 20 points dans la bande. On garde celui-ci.
  - Phrase : « Pour H, même jeu : on tire 4 correspondances au lieu de 2 points. »
- **Remplace ou ajoute :** remplace l'image principale. Les barres 72 et 9 passent dans le replié, avec la formule.

### 3.3 Contour : partir du profil de luminosité (43, « Sobel » et « Canny »)

- **Notre passage :** « Le noyau de Sobel horizontal soustrait la colonne de gauche de celle de droite ». Canny est présenté comme quatre étapes. La raison du premier lissage n'est que dans le replié (« un grand σ enlève du bruit »).
- **Source :** Columbia 2-1 suit une ligne de l'image. Un bord est une marche, sa dérivée est un pic. Avec du bruit, le pic se noie ; après lissage, il réapparaît. La source montre aussi le compromis : un petit opérateur localise bien mais craint le bruit, un grand fait l'inverse.
- **Proposition :** un schéma de trois courbes alignées, le long d'une ligne qui traverse le bord 200 | 40.
  1. Profil bruité.
  2. Sa différence : des pics partout.
  3. Profil lissé, puis sa différence : un seul pic, sur le bord.
  - Phrase : « Dériver amplifie le bruit. On lisse donc avant de chercher le pic. »
- **Remplace ou ajoute :** remplace la première phrase de Canny ; le schéma sert d'exemple à la carte Sobel. Le calcul −640 reste.

### 3.4 Profondeur de champ : quatre idées dans une carte (43)

- **Notre passage :** la même carte traite le choix de la focale, la profondeur de champ, la diffraction et la limite de Nyquist, avec quatre formules.
- **Source :** Columbia 1-1, diapositives 31 et suivantes, dessine d'abord le **cercle de flou** par triangles semblables. La profondeur de champ est ensuite la zone où ce cercle reste plus petit qu'un pixel.
- **Proposition :** couper en deux cartes.
  - Carte A, « profondeur de champ » : un point hors du plan net devient un disque. Avec notre objectif (f = 25 mm, réglé à 300 mm), une pièce 20 mm trop proche donne un disque d'environ 12 pixels à f/4, 6 à f/8 et 3 à f/16 (refait, pixels de 3,45 µm).
  - Carte B, « finesse : diffraction et Nyquist » : la tache d'Airy de 3 pixels et les 145 pl/mm.
  - Le choix de la focale va en exemple de la carte A.
- **Remplace ou ajoute :** remplace la carte actuelle. Aucun contenu nouveau, sauf le disque de flou.

### 3.5 Homographie : dire les deux cas (55, « homographie »)

- **Notre passage :** « Une homographie relie deux vues d'un même plan ». L'autre cas, la caméra qui tourne sur place, n'apparaît que dans le replié de 56 et de 59.
- **Sources :** MIT § 41.2 traite les deux cas à part (rotation, puis plan). Le tutoriel OpenCV aussi, avec H = K R K⁻¹ (démo 5). Columbia 2-4 en fait le panorama.
- **Proposition :** un exemple visible, « Et si la caméra tourne sans avancer ? ». Deux points sont vus au même pixel, colonne 740, à 2 m et à 20 m.
  - La caméra pivote de 5° : les deux passent ensemble en colonne 670. Une seule H suffit, même sans plan.
  - Elle se décale de 20 cm : l'un bouge de 80 pixels, l'autre de 8. Aucune H ne convient aux deux. (Refait avec f = 800.)
- **Remplace ou ajoute :** ajoute un exemple. Il prépare aussi la parallaxe de 56.

### 3.6 Points d'intérêt : montrer l'échelle (55, « point d'intérêt » et « descripteur »)

- **Notre passage :** « Harris n'est pas invariant à l'échelle » et « extrema d'une différence de gaussiennes, à plusieurs échelles », les deux dans le replié. La phrase visible sur SIFT ne donne que « 128 valeurs ».
- **Source :** Columbia 2-3 cherche d'abord la taille propre d'une tache. On la filtre avec des largeurs croissantes ; la réponse passe par un maximum, qui donne la taille.
- **Proposition :** un schéma avec le même gravillon vu de près et de loin, un cercle ajusté sur chacun et une flèche d'orientation. Phrase : « SIFT mesure d'abord la taille et l'orientation du motif. Il décrit ensuite le même morceau, vu de près ou de loin. »
- **Remplace ou ajoute :** remplace la phrase « donne 128 valeurs, tirées d'histogrammes… », qui passe dans le replié.

### 3.7 Repliement : dessiner les copies du spectre (43, replié)

- **Notre passage :** « Échantillonner recopie le spectre […] les copies se recouvrent », sans figure. L'image de la carte (période 3 → 6) est bonne et reste.
- **Source :** MIT § 20.3 à 20.5 montre les copies qui se rapprochent quand on échantillonne moins, jusqu'à se toucher.
- **Proposition :** une petite figure dans le replié. Trois lignes : copies séparées, copies qui se recouvrent, puis spectre coupé avant réduction, donc copies à nouveau séparées.
- **Remplace ou ajoute :** remplace deux phrases du replié.

## 4. Notions manquantes et ordre des leçons

### Ordre des leçons : oui, il gêne

**Constats**

- La 57 est une synthèse. Elle « suppose connu le parcours », dont « contrôle visuel », et renvoie à la 58. Or 58, 59 et 60 viennent après elle.
- La 55 enchaîne en un chapitre sténopé, distorsion, Zhang, Harris, descripteurs, homographie et RANSAC. La 59 annonce ensuite qu'elle « prend le temps de les démonter ». La version dense arrive donc avant la version lente.
- La 56 se sert de K, R, t et de la rectification, que la 59 explique trois leçons plus tard.
- CS231A place aussi le modèle de caméra et la calibration avant les vues multiples.

**Proposition en deux temps**

1. **Sans réécriture lourde** : 54 → 55 → **59** → 56 → **58** → **60** → **57**. Les deux leçons sur les rondelles (58, 60) se suivent, et la synthèse finit le parcours. Trois phrases à reprendre, toutes dans la 56 ou autour : « Dans la leçon précédente, d désignait une distance au sol », « Dans la leçon suivante, une contrôleuse… », et l'ouverture de la 56, qui enchaîne sur la carte.
2. **Ensuite, si l'auteur le veut** : déplacer les cartes sténopé, distorsion et Zhang de 55 vers le début de 59. La 55 garde ses deux premiers chapitres, qui se comprennent avec la seule focale de 800 pixels.

Je ne conseille pas de mettre 59 avant 55 sans ce déplacement : elle s'appuie sur la distorsion, Zhang, l'erreur de reprojection et PnP vus en 55. Ni 58 entre 43 et 44 : la 43 annonce « la leçon suivante détaille ce calcul ».

À noter : `lecon.yaml` porte `statut: brouillon` pour 58 et 59, alors que la 57, publiée, renvoie à la 58.

### Notions

| Notion | Importance | Preuve (grep dans tout `lecons/`) | Sources | Où la placer |
|---|---|---|---|---|
| **Passe-bas, passe-haut et accentuation** (image − flou = détails) | moyenne | « passe-bas » : une seule fois, dans un titre de source en 49. « passe-haut », « unsharp », « accentu » : 0. Le « sharpening » de 50 est un autre sujet | HIPR2 `unsharp` (k de 0,2 à 0,7), OpenCV `py_filtering`, MIT ch. 17 | 43, exemple de la carte « filtre gaussien ». Fissure pâle : ligne 200, 200, 160, 200, 200 lissée par [1 2 1] ÷ 4 : centre 180, détail −20. Avec k = 0,5, le centre passe à 150 et ses voisins à 205 : le trait ressort, avec un liseré clair (refait) |
| **Noyau gaussien séparable** (k² → 2k multiplications) | moyenne | « séparable » : seulement la convolution en profondeur (45) et la séparabilité linéaire (50) | Columbia 1-4, MIT § 17.3 | 43, une ligne dans le replié du filtre gaussien : noyau 9 × 9, 81 multiplications ou 18. Prépare la carte de 45 |
| **Caméra qui pivote, panorama** | moyenne | « panorama » au sens photo : 0. Rotation pure : repliée en 56 et 59 | MIT § 41.2, OpenCV démo 5, Columbia 2-4 | voir 3.5 |
| **Flou = convolution par la tache d'un point (PSF)** | moyenne, faible coût | « PSF », « réponse impulsionnelle » : 0. Wiener : une phrase repliée en 43 | Columbia 1-4 et 1-5 | 43, une phrase dans le replié du flou de bougé : le bougé, le défaut de mise au point et la diffraction étalent chaque point selon un motif |

Aucune notion d'importance **forte** ne manque dans ces quatre leçons. Le vrai manque est l'entrée en matière de l'image (3.1).

## 5. Déjà au niveau ou meilleur

- **43** : bruit et rapport signal sur bruit chiffrés, matrice de Bayer, obturateur déroulant. Éclairage (fond noir, dôme, polariseurs) et objectif télécentrique : non rencontrés dans les pages lues. L'exemple de repliement 3 → 6 pixels est plus vérifiable à la main que ceux des sources.
- **55** : chapitres 1 et 2, du pixel au point au sol, puis diagnostic d'une erreur. Je n'ai pas vu d'équivalent. Les trois fenêtres de Harris et le test de Lowe sont clairs.
- **59** : position de la caméra et t, coordonnées homogènes, recadrage au demi-pixel, focale et distance confondues, bilan d'erreur. Plus concret que Columbia 4-1 et CS231A notes 1.
- **58** : chaîne complète avec réglage et validation. Rien d'important à reprendre après la relecture du 21 décembre.
- Les autres calculs refaits des quatre leçons sont justes.

## 6. Pistes écartées

- **Vignettage et cos⁴, aberration chromatique** : absents par leur nom. L'effet utile, moins de lumière au bord, est déjà corrigé en 58 (champ plat).
- **Hiérarchie complète des transformations** (similitude, affine, projective) : déjà repliée en 59, peu utile au fil rouge.
- **Fusion des coutures d'un panorama** : application à part, sans lien avec la fissure.
- **Laplacien et passages par zéro** : une phrase en 43 suffit.
- **Décomposition de P en K et R** : la mire plane couvre le besoin pratique.
- **Bruit à motif fixe** : absent par son nom, traité en pratique par l'image noire de 58.
- **Œil animal, histoire de la photographie, grille hexagonale, reconstruction par sinus cardinal, BRDF détaillée** : culture ou théorie sans gain ici.
