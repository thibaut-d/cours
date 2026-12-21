# Rapport — lot « cnn » (leçons 41, 42, 44, 45, 46)

Verdict : couverture technique très large (au niveau de CS231n et de d2l, souvent plus chiffrée). Le trou principal est au
centre du parcours : **on annonce que le réseau apprend ses filtres, mais on ne le montre jamais**. La leçon 45 corrige un
seul poids de la tête, encodeur fixe. Viennent ensuite « ce que les couches ont appris », montré par un dessin et non par une preuve.

## 1. Sources

Ouvertes et lues (sections utiles, pas toujours la page entière) :
- CS231n, notes (raw.githubusercontent.com/cs231n/cs231n.github.io/master/) : `optimization-2.md` (Intuitive understanding of
  backpropagation, Patterns in backward flow, Gradients for vectorized operations) ; `neural-networks-3.md` (sanity checks,
  Babysitting the learning process, Hyperparameter optimization, Model Ensembles) ; `convolutional-networks.md` (Convolutional
  Layer, Pooling) ; `understanding-cnn.md` et `transfer-learning.md` (entières) ; `linear-classify.md` (Interpreting a linear classifier).
- CS231n, programme printemps 2026 : https://cs231n.stanford.edu/schedule.html (cours 1 à 15 environ).
- d2l.ai, **édition actuelle, renumérotée** : 6.1 why-conv, 6.2 conv-layer (dont 6.2.2.3 Learning a Kernel, 6.2.4.2 Effective
  Receptive Fields), 6.5 pooling, 6.6 lenet (6.6.4), 7.1 alexnet, 7.3 batch-norm, 7.4 resnet, 20.2 fine-tuning.
- Distill : computing-receptive-fields (Discussion) ; circuits/zoom-in (Claim 1, Circuits 1 et 3) ; feature-visualization (extraits).
- colah : Conv Nets, A Modular Perspective. Karpathy : A Recipe for Training Neural Networks (entière).
- MIT DCAI 2024 : label-errors ; dataset-creation-curation (entière) ; page d'accueil.

Téléchargées mais non exploitées (seulement plan ou recherche de mots) : CS231n `classification.md`, `optimization-1.md`,
`neural-networks-1.md`, `neural-networks-2.md` ; d2l channels et image-augmentation ; colah « Understanding Convolutions » et « Backprop » ;
DCAI data-centric-evaluation et data-centric-model-centric.
Non ouvertes : DCAI « class imbalance » (404 à l'adresse essayée), diapositives et vidéos de CS231n, articles originaux cités par ces cours.

## 2. Erreurs ou imprécisions de fond

**E1. Image fausse — 44, « carte de caractéristiques », exemple « À quoi ressemble une carte sur une vraie photo ? »** (`reponse-reelle.webp`, crédit « generee »)
- Passage : « Applique le noyau [−1, 0, 1] à toute une photo de chaussée. Là où l'asphalte est uniforme, la réponse reste proche de
  zéro […] La carte garde le bord et efface le reste. »
- Preuve : j'ai appliqué ce noyau 3 × 3 à la moitié gauche de l'image. Sur le bitume seul, la réponse a un écart-type de 73 et un
  99ᵉ centile de 230 en valeur absolue ; sur la fissure, le maximum médian par ligne est 235. **Le gravier répond presque aussi fort
  que la fissure.** L'image de droite affiche au contraire un gris parfait (écart-type 0,6) : elle n'a pas été calculée.
  Carte réelle : [filtre-calcule.png](filtre-calcule.png).
- Correction : afficher la carte calculée et en faire l'argument de la suite : « Le filtre voit la fissure. Il voit aussi chaque
  gravier. Un seul filtre ne suffit pas : il faut en combiner plusieurs. » C'est plus vrai et cela motive l'empilement.

**E2. Mauvaise cause — 44, « pas de convolution »**
- Passage : « avec un pas, un trait plus fin que le pas peut tomber entre deux positions évaluées » (repris dans l'exemple 2D et le replié).
- Preuve : sur [1, 1, 1, 0, 1, 1], la fenêtre partant de 3 lit [1, 0, 1]. Le trait est **dans** la fenêtre, au centre, face au
  poids 0 ; la réponse vaut 1 − 1 = 0. Avec K = 3 et S = 2, tout pixel intérieur est couvert.
- Correction : « Au pas 2, on a jeté les deux positions qui répondaient (2 et 4). Celle qu'on garde voit le trait en son centre,
  où ce filtre pèse 0. » Le schéma est juste ; seules les phrases changent.

**E3. Profondeur sous-estimée — 44, « couche de convolution », exemple « Que reconnaissent les couches successives ? »**
- Passage : « La troisième, qui voit une zone plus large, réagit à des motifs entiers de fissures ».
- Preuve : l'exercice de la carte « champ réceptif » donne 7 pixels pour trois couches 3 × 3 au pas 1. Sept pixels ne contiennent pas
  une fourche entière. Dans Distill (Zoom In, Circuit 3), le détecteur de voiture est dans mixed4c, une couche moyenne à tardive
  d'InceptionV1. Même défaut dans l'image repliée `champ-receptif-photo.webp` (« layer 3 » englobe toute la fourche).
- Correction : étiquettes « first layers / middle layers / last layers » au lieu de « layer 1 / 2 / 3 ».

**E4. Raccourci de raisonnement — 45, « bloc résiduel »**
- Passage : « Le gradient qui arrive au bloc repart donc au moins par le raccourci ». Le texte laisse croire que la dégradation
  vient de gradients évanouis.
- Preuve : d2l 7.4.2 met en garde contre cette conclusion : He et al. ont vérifié que les réseaux sans raccourci, avec BatchNorm,
  gardent des gradients de norme saine. De plus 1 + dF/du n'est pas minoré par 1 : si dF/du = −1, la somme est nulle.
- Correction, dans le replié : « Le raccourci ajoute un chemin direct. Ce n'est pas toute l'explication : avec BatchNorm, le réseau
  sans raccourci n'avait pas de gradients évanouis. Il était surtout difficile à optimiser. » (Conforme à notre phrase visible, qui est juste.)

**E5. Cause oubliée — 45, « repères d'architectures »** : AlexNet gagne « avec ReLU, un entraînement sur GPU et le dropout ». d2l 7.1
donne trois causes, dont **1,2 million d'images étiquetées**. L'ajouter ; donner le saut : erreur top-5 de 26,2 % à 15,3 %.

**E6. Image ambiguë — 46, « écart de domaine »** (`54-domaine.webp`) : la « pièce métallique rayée » ressemble à une horloge murale
(disque cerclé, deux aiguilles). Voir aussi le point 6 du § 3.

**E7. Cohérence**
- 46, « encodeur et tête », replié : « Tu retrouveras la fonction softmax dans la leçon suivante. » Elle a déjà été enseignée en 41 et en 45. Remplacer par « déjà vue ».
- « champ réceptif » (44, 49, 57) et « champ récepteur » (45, 47, 49) désignent la même notion, définie deux fois. Choisir un seul terme.

Vérifiés et justes, entre autres : tailles, poids et MACs des cinq couches, champ 63 puis 191, He √(2/288), fusion BatchNorm, softmax, perte focale, kappa, LoRA, FGSM ≈ 47.

## 3. Explications à améliorer (de la plus utile à la moins utile)

### 1. Le filtre fixé devient un filtre appris — 45, chapitre 2 (AJOUTE une carte, retire un paragraphe)
- **Chez nous** : 44 promet deux fois la suite (« ils sont appris à l'entraînement, comme le montrera la leçon suivante » ; « Reste à
  savoir comment le réseau trouve lui-même les bons poids : c'est la leçon suivante »). 45 répond : « On garde l'encodeur fixe ». Le filtre
  n'a que quelques phrases sans nombre dans la carte « gradient » : « Et si on laisse aussi un filtre apprendre ? […] on additionne les contributions ».
- **La source** : d2l 6.2.2.3 part du filtre de bord écrit à la main, cache ses poids, ne garde que l'entrée et la sortie voulue,
  et laisse la descente de gradient le retrouver. La perte passe d'environ 12 à 0,004 en dix pas.
- **Proposition** : carte « filtre appris (learned filter) », avec notre propre ligne. Calcul vérifié (perte ½ Σ erreur², taux 0,25, biais nul) :
  - Entrée [0, 0, 0, 1, 1, 1]. Carte voulue [0, 1, 1, 0]. Départ : filtre [0, 0, 0], donc sortie [0, 0, 0, 0].
  - Erreurs aux quatre positions : 0, −1, −1, 0. Le troisième poids a lu 0, 1, 1, 1. Sa pente : 0 − 1 − 1 + 0 = **−2**. Le deuxième : −1. Le premier : 0.
  - Un pas : [0 ; 0,25 ; 0,50]. Après 10 pas : [−0,76 ; −0,01 ; 0,90]. Après 50 : [−1,00 ; 0,00 ; 1,00].
  - Perte : 1 → 0,44 (1 pas) → 0,02 (10 pas) → 0.
- **Schéma** : quatre vignettes du filtre à trois cases colorées (pas 0, 1, 10, 50) et, dessous, la sortie qui rejoint la cible.
- **Phrase** : « Personne n'a écrit [−1, 0, 1]. Les erreurs l'ont fabriqué. » Une réserve : ici on donne la carte voulue ; dans un vrai
  réseau, seule l'étiquette est donnée, et l'erreur arrive par rétropropagation (point 2).
- Ce calcul **montre** aussi la somme sur les positions. Le paragraphe « Et si on laisse aussi un filtre apprendre ? » peut quitter la carte « gradient ».

### 2. La rétropropagation traverse les couches — 45, « gradient » (REMPLACE l'image, complète le texte)
- **Chez nous** : le schéma montre p − y puis × x, flèches vers le bas. On ne voit ni l'aller, ni le retour, ni une couche cachée. Dérivation repliée.
- **La source** : CS231n `optimization-2.md` dessine un circuit, valeurs de l'aller en vert au-dessus des fils, gradients du retour en
  rouge dessous. Chaque porte ne connaît que sa pente locale et la multiplie par le gradient reçu. Trois réflexes de lecture :
  + distribue, max aiguille, × échange les entrées.
- **Proposition** : une chaîne de gauche à droite, une seule case, avec les nombres de la leçon après la mise à jour :
  pixel 1 → × k (k = 2) → ReLU → x = 2 → × w (w = 0,10) → z = 0,20 → p = 0,55 → perte.
  Retour en orange : −0,45 → sur w : −0,45 × 2 = **−0,90** ; sur x : −0,45 × 0,10 = **−0,045** → ReLU active, × 1 → sur k : × pixel 1 = **−0,045**.
- **Phrase** : « Chaque étape multiplie le gradient reçu par sa propre pente. C'est la règle de la chaîne (chain rule). »
- Bénéfice : trois notions éloignées de la leçon se lisent sur ce dessin. ReLU morte : × 0. Gradient évanoui : beaucoup de facteurs
  inférieurs à 1. Raccourci résiduel : le + recopie le gradient. Et le départ w = 0 ne donne aucun gradient au filtre.

### 3. Ce que les couches apprennent : montrer des preuves — 44, `hierarchie.webp` (REMPLACE)
- **Chez nous** : vignettes dessinées, avec l'aveu « Le dessin en donne l'idée générale. »
- **Les sources** : CS231n (`understanding-cnn.md`) et d2l 7.1 montrent les 96 vrais filtres 11 × 11 d'AlexNet : bords orientés et
  taches de couleur. CS231n montre les images qui activent le plus un neurone. Distill (Zoom In) relie les étages : fenêtres en haut + roues en bas → voiture.
- **Proposition** : trois rangées tirées d'un réseau réellement entraîné : filtres de la première couche ; morceaux de photos qui activent
  le plus une carte du milieu ; idem pour une carte de la fin. Titre : « What makes this map light up? » À défaut de fissures, un ResNet ImageNet convient, en le disant.
- **Phrase** : « Pour savoir ce qu'une carte cherche, regarde les images qui l'allument le plus. » Garder la nuance de CS231n : un neurone n'a pas toujours un sens unique.
- Images réelles, donc calculées : ne pas les faire générer (voir E1).

### 4. Le paradoxe avant le remède — 45, « bloc résiduel » (REMPLACE le premier paragraphe)
- **Chez nous** : le constat visible (plus profond, erreur d'entraînement plus haute) est juste, mais sans ce qui le rend surprenant. Les nombres 20 et 56 sont repliés.
- **La source** : d2l 7.4 : le réseau de 56 couches pourrait recopier celui de 20 et ne rien faire dans les 36 autres. Il devrait donc faire au moins aussi bien. Il fait pire.
- **Proposition** : schéma en deux barres, « 20 layers » et « 20 layers copied + 36 do nothing », puis « expected: same error · observed: higher ».
  Phrase : « Ne rien faire est difficile à apprendre pour une pile de convolutions. Avec le raccourci, il suffit de F(u) = 0. »

### 5. Localité, puis partage — 44, « partage des poids » (REMPLACE l'image)
- **Chez nous** : on passe de 50 176 poids à 9 en une fois. Deux idées distinctes sont fondues, et la localité n'est nommée qu'en 49 et 57.
- **Les sources** : d2l 6.1.2 colorie la matrice des poids en trois états, 64 poids libres → 15 → 3. CS231n sépare aussi « Local Connectivity » et « Parameter Sharing ».
- **Proposition** : trois vignettes pour produire une carte de 224 × 224 :
  dense, 50 176 × 50 176 ≈ **2,5 milliards** ; local, 50 176 × 9 = **451 584** ; local et partagé, **9**.
  Phrase : « Regarder près, puis réutiliser. » Cela évite de comparer un seul neurone dense à toute une carte.

### 6. Combien dégeler ? — 46, « écart de domaine » (REMPLACE l'image)
- **Chez nous** : « Plus l'écart est grand, plus il faut en général dégeler de blocs, si le nombre d'images le permet. » Deux critères dans une phrase, aucun tableau.
- **La source** : CS231n `transfer-learning.md` croise taille du jeu et ressemblance, soit quatre cas.
- **Proposition** : grille 2 × 2, « few / many images » et « close / far domain ». Peu + proche : tête seule. Beaucoup + proche : tout affiner.
  Peu + loin : tête sur des caractéristiques d'un bloc **plus tôt**. Beaucoup + loin : tout affiner, départ préentraîné quand même.
  Placer les 37 races et les pièces métalliques dans la grille. Le cas « peu + loin » est absent chez nous ; c'est le plus fréquent en industrie.
  Préciser que ce sont des repères à valider, antérieurs aux encodeurs auto-supervisés.

### 7. Lire une courbe de perte — 45, « vérifications de départ » (REMPLACE l'image, une liste de texte)
- **La source** : CS231n `neural-networks-3.md`, « Babysitting » : quatre courbes selon le taux ; l'écart entraînement/validation distingue surapprentissage et capacité insuffisante.
- **Proposition** : quatre mini-courbes : descend trop lentement (taux trop faible) ; bloque haut (trop fort) ; explose ; bonne. Puis deux
  paires : écart qui s'ouvre (surapprentissage) ; deux courbes hautes et collées (**sous-apprentissage**, mot absent de tout le parcours). La liste reste en texte.

### 8. Pourquoi le centre compte plus — 44, « champ réceptif » (COMPLÈTE le schéma)
- **Chez nous** : la gaussienne est affirmée en 45, repliée. Le schéma `receptive.webp` n'a aucun nombre.
- **La source** : d2l 6.2.4.2 compte les chemins de chaque pixel vers la sortie (1, 3, 6, 7, 6, 3, 1 pour trois couches).
- **Proposition** : écrire sur notre schéma à deux couches **1, 2, 3, 2, 1** au-dessus des cinq cases. « Le pixel du centre a trois chemins vers la sortie. Celui du bord n'en a qu'un. »

## 4. Notions manquantes

Recherche faite dans les vingt leçons de `lecons/`, français, anglais et sigles.

| Notion | Importance | Preuve | Sources | Où la placer |
|---|---|---|---|---|
| **Règle de la chaîne à travers une couche cachée ; filtre appris** | forte | « règle de la chaîne », « chain rule », « graphe de calcul » : 0. « rétropropag » : 45, 51, 53, sans exemple chiffré de couche cachée. Traité hors parcours : `maths-ia-reseaux-neurones` (ordre 62, donc après) et `atlas-reseaux-neurones` | CS231n opt-2 ; d2l 6.2.2.3 | 45, ch. 2 (points 1 et 2) ; lien vers la leçon 62 |
| **Réglage des hyperparamètres** : échelle logarithmique, tirage aléatoire plutôt que grille, du grossier au fin | forte | « hyperparam », « random search », « recherche aléatoire », « optuna », « échelle log » : 0. Seul le test de plage du taux existe, replié en 45 | CS231n nn-3 ; Karpathy § 5 | 45, ch. 4, une carte. Schéma : 9 essais en grille testent 3 taux ; 9 essais au hasard en testent 9 |
| **Combien d'images annoter ?** Courbe d'apprentissage | forte | « combien d'images », « courbe d'apprentissage », « learning curve » : 0. 53 parle seulement du nombre d'images de test | DCAI, dataset-creation : log(erreur) linéaire en log(n) | 42, ch. 3. Exemple fictif : 500 images → 20 % d'erreur, 1 000 → 14 % ; chaque doublement × 0,7 ; 4 000 → environ 6,9 % |
| **Sonder un réseau** : images qui activent le plus, cache glissant (occlusion), carte 2D des vecteurs (t-SNE) | moyenne à forte | « activent le plus », « feature visualization », « t-sne », « umap » : 0. « occlusion » n'y a que le sens géométrique. Grad-CAM bien traité en 53 ; CAM replié en 45 | CS231n understanding-cnn ; programme 2026, cours 9 ; Distill | Point 3 du § 3 ; cache glissant en exemple de Grad-CAM (53) |
| **Biais de collecte et corrélation trompeuse** | moyenne à forte | « corrélation trompeuse », « spurious », « biais de sélection » : 0. Un raccourci évoqué en 53 ; biais de texture en 50 | DCAI : la vache reconnue dans l'herbe, manquée ailleurs | 42, ch. 2, un exemple : toutes les fissures filmées sur route mouillée. « Le modèle a-t-il appris la fissure, ou la pluie ? » |
| **Obtenir une étiquette à partir de plusieurs annotateurs** : vote, images de contrôle à réponse connue, fiabilité par personne | moyenne | « vote majoritaire », « Dawid », « images de contrôle » : 0 au sens annotation. 42 mesure l'accord et cite Fleiss, arbitre à la main | DCAI | 42 : exemple dans « arbitrage » (3 personnes, 2 contre 1) ; Dawid-Skene replié |
| **Sous-apprentissage** | moyenne | « sous-apprentissage », « underfitting » : 0 | CS231n nn-3 ; Karpathy § 3 | Point 7 du § 3 |

## 5. Déjà au niveau, ou meilleur : ne pas réécrire
- **41** : un même cliché et cinq sorties, puis pixels comptés à la main. Plus direct que l'entrée en matière de CS231n.
- **42** : fuite par séquence, trajets qui partagent un pont, kappa posé en trois phrases, formats COCO/YOLO/VOC. Plus concret que DCAI, qui ne traite pas ces formats dans les pages lues.
- **44** : calcul du noyau et de la carte sur une ligne ; ReLU justifiée avant d'être définie ; aliasing montré par un décalage d'un pixel.
- **45** : seuil non franchi malgré la baisse de perte (excellent) ; entropie croisée contre erreur quadratique ; coût en MACs ; BatchNorm
  chiffrée ; mémoire d'entraînement ; ln K et surapprentissage d'un lot, conformes à Karpathy.
- **46** : normalisation, moyennes glissantes qui bougent malgré le gel, exactitude équilibrée, intervalle de Wilson. Plus rigoureux que d2l 20.2 et que CS231n.

## 6. Pistes écartées
- **Classifieur linéaire vu comme gabarit** (le « cheval à deux têtes » de CS231n) : belle image, mais détour avant la convolution. À garder en réserve.
- **k plus proches voisins sur pixels bruts** : passage historique ; le k-NN utile est déjà en 46.
- **Dérivation complète de l'équivariance** (d2l) : trop formelle ; le point 5 suffit.
- **Pixels mélangés** (d2l 6.6.4.2) : bonne expérience, redondante avec le point 5.
- **GoogLeNet, DenseNet, ResNeXt, convolution groupée** : absents du parcours, mais peu pénalisants aujourd'hui.
- **Conversion couche dense → convolution** : les réseaux entièrement convolutifs sont en 52.
- **Table des champs de Distill** (VGG-16 : 212 ; ResNet-50 : 483) : une ligne de replié en 45 au plus, pour situer nos 63 pixels.
- **Ensembles de modèles, gradient numérique, rapport mise à jour/poids ≈ 10⁻³** : utiles, secondaires.
- **CROWDLAB, matrice de confiance par comptage** : trop spécialisé ; le tri par désaccord de 42 donne l'idée.

Allègement possible pour compenser les ajouts : BatchNorm en mode train/eval, dropout, surapprentissage et déséquilibre sont expliqués
en 45 **et** en 46 ; sigmoïde et softmax en 41, 45 et 46. Garder une explication complète et un rappel d'une phrase ailleurs.
