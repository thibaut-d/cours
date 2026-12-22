# Le parcours de vision face aux cours de référence

Date : 2026-12-22. Étude demandée par l’auteur : nos 20 leçons de vision (ordres 41 à 60) comparées aux cours qui font
référence. Trois questions : expliquent-ils mieux que nous, que peut-on améliorer, qu’a-t-on oublié ?
Les onze erreurs du § 1 ont été corrigées le même jour, à la demande de l’auteur, en français et en anglais. Le reste est
à faire. Les constats viennent d’une relecture éditoriale, pas d’un essai avec des lecteurs.

## Verdict

- **Couverture** : au niveau d’un cours de master, souvent mieux chiffrée. Huit manques comptent vraiment.
- **Explications** : nous calculons très bien. Les cours de référence font parfois mieux **voir pourquoi** avant de
  calculer. C’est là que nous pouvons progresser.
- **Le trou principal** : la leçon 44 promet deux fois de montrer comment un filtre s’apprend. La leçon 45 garde
  l’encodeur fixe et ne corrige qu’un poids de la tête. La promesse n’est jamais tenue dans le parcours.
- **Ordre** : la synthèse (57) arrive avant trois leçons qu’elle résume (58, 59, 60).

## Cours consultés

CS231n (Stanford), CS231A (Stanford), Foundations of Computer Vision (MIT), First Principles of Computer Vision (Columbia),
Dive into Deep Learning, tutoriels UvA, Distill, The Illustrated Transformer, 3Blue1Brown, Understanding Deep Learning,
MIT 6.S184 (diffusion), Step-by-Step Diffusion, Data-Centric AI (MIT), COCO, scikit-learn.

Lus par sections utiles, pas de bout en bout. **Non lus** : Szeliski (accès refusé), les diapositives du Michigan
(introuvables ; remplacées par celles d’Illinois, qui en reprennent une partie) et les vidéos. Détail des sections dans les
cinq rapports : [CNN et données](2026-12-22-vision-cours-de-reference/cnn.md) ·
[ViT](2026-12-22-vision-cours-de-reference/vit.md) ·
[détection et évaluation](2026-12-22-vision-cours-de-reference/detection.md) ·
[vision classique et caméra](2026-12-22-vision-cours-de-reference/classique.md) ·
[génération, vidéo, 3D](2026-12-22-vision-cours-de-reference/gen3d.md).

## 1. Corrigé : ce qui était faux

« Revérifié » : contrôlé une seconde fois pour cette synthèse (calcul, source ou image).

| Leçon, carte | Ce qui ne va pas | Correction | Revérifié |
|---|---|---|---|
| 44, carte de caractéristiques | L’image « vraie photo » est inventée : fond gris parfait. Le vrai calcul fait ressortir le gravier presque autant que la fissure ([résultat calculé](2026-12-22-vision-cours-de-reference/filtre-calcule.png)) | Montrer la carte calculée. En tirer la suite : un seul filtre ne suffit pas | oui |
| 53, température | « L’AP reste identique » : vrai avec une sigmoïde, faux avec un softmax à trois classes ou plus | Limiter la phrase à la sigmoïde, corriger la question | oui |
| 50, non contrastif | SimSiam : « l’arrêt du gradient suffit ». Sans prédicteur, il tombe aussi à 0,1 % | « Il faut les deux » | oui |
| 50, effondrement | L’écart type par dimension ne révèle pas tout effondrement dimensionnel | Regarder le spectre de la covariance | oui |
| 43, flou de bougé | Texte et image se contredisent. Un trait de 1 pixel qui glisse de 2 donne 160, 120, 160 | Redessiner, corriger le texte | oui |
| 55, calibration main-œil (replié) | La condition demandée est impossible pour un véhicule sur sol plat | La réserver au bras de robot | oui |
| 57, DETR | « Il n’y a plus de doublons ». La leçon 52 dit, à raison, qu’il peut en rester | Aligner sur la 52 | oui |
| 57, surface | Pixels × aire au sol : vrai seulement vu de dessus | Ajouter le redressement | oui |
| 44, pas | Le trait ne tombe pas « entre deux positions » : il est au centre de la fenêtre, face au poids 0 | Corriger la phrase | oui |
| 44, couches successives | Trois couches 3 × 3 voient 7 pixels, pas « des motifs entiers de fissures » | « Premières, moyennes, dernières couches » | oui |
| 45, bloc résiduel (replié) | Laisse croire que tout vient du gradient évanoui | Nuancer, d’après l’article de He et al. | oui |

Mineurs, corrigés aussi : « flux » et « flot » optique, « réceptif » et « récepteur », deux sens de « vitesse » en 51, notation de la
convolution en 43, grilles LLaVA-NeXT, renvois faux en 46, 50 et 56.

## 2. Là où ils expliquent mieux, par priorité

| | Leçon | Leur idée | Ce que je propose |
|---|---|---|---|
| 1 | 45 | d2l cache un filtre de bord et laisse la descente de gradient le retrouver | Carte « filtre appris », sur notre ligne 0, 0, 0, 1, 1, 1 : [0 ; 0 ; 0] → [−0,76 ; −0,01 ; 0,90] après 10 pas → [−1 ; 0 ; 1] après 50 (calcul refait). « Personne n’a écrit ce filtre. Les erreurs l’ont fabriqué. » |
| 2 | 45 | CS231n dessine un circuit : valeurs à l’aller, gradients au retour | Même dessin avec nos nombres, à travers une couche cachée. « Chaque étape multiplie par sa propre pente. » |
| 3 | 53 | Michigan pose un point précision–rappel par alerte, puis mesure l’aire | Tracer nos quatre alertes, puis 1/3 × 1 + 1/3 × 2/3 = 5/9. Placer la courbe avant l’AP : elle arrive aujourd’hui 11 cartes après, et son dessin n’a pas de courbe |
| 4 | 47 | 3Blue1Brown et le MIT montrent d’abord à quoi sert l’attention | Deux patchs blancs identiques, l’un sur un cône, l’autre sur une ligne peinte. Seuls les voisins les distinguent. **Fait** |
| 5 | 56 | Le MIT pose plusieurs profondeurs sur un rayon et les projette dans l’autre vue | Colonnes 500, 550, 580, 625 : on voit pourquoi c’est une droite. **Fait** |
| 6 | 55 | Columbia montre RANSAC sur une droite et des points faux | Trois essais dessinés ; le nombre de tirages passe dans le replié. **Fait** |
| 7 | 43 | Columbia, MIT et Stanford demandent pourquoi un capteur nu ne voit rien | Trois cases : capteur nu, petit trou, lentille. **Fait** |
| 8 | 54 | Le MIT regarde un bord droit par une petite fenêtre | Fissure droite : trois mouvements possibles. Fourche : un seul. Aujourd’hui replié. **Fait** |
| 9 | 50 | Le MIT oppose « attirer » et « répartir » | Deux cercles : tout au même point, ou bien réparti. L’effondrement se voit. **Fait** |
| 10 | 51 | Prédire en une fois donne la moyenne des images possibles | Un pas : gris 120. Pas à pas : 40 ou 200. Puis une bande de cinq vignettes, de la photo au bruit. **Fait** |
| 11 | 54 | Kalman en images : une ellipse position–vitesse qui s’incline | « Plus loin que prévu, donc sans doute plus vite. » La vitesse passe de 5 à 5,25. **Fait** |
| 12 | 52 | CS231n : chaque case dépose un tampon | [1, 1, 1] → [1, 1, 2, 1, 2, 1, 1] : le damier apparaît. **Fait** |

La plupart remplacent une image ou une phrase ; elles n’allongent guère les leçons. Une quinzaine d’autres idées, plus
fines, sont dans les cinq rapports.

## 3. Ce qui manque vraiment

Recherché en français et en anglais dans les 20 leçons.

| Notion | Où | Pourquoi |
|---|---|---|
| Rétropropagation à travers une couche cachée | 45 | Traitée seulement dans l’atlas et les maths (61, 62), hors du parcours. **Ajoutée** : cartes « règle de la chaîne » et « filtre appris » |
| Attention croisée | 47 | Utilisée en 50, 51 et 52, sans avoir sa carte. **Ajoutée** à la fin de la leçon |
| Perte totale d’un détecteur | 52 | Classe + λ × boîte, la boîte pour les seuls positifs. Chaque terme est là, jamais la somme. **Ajoutée** au chapitre 3 |
| mAP | 53 | Présent, mais replié. C’est le chiffre que citent les articles. **Ajouté** : carte « mAP » |
| Réglage des hyperparamètres | 45 | Échelle logarithmique, tirage au hasard plutôt que grille. **Ajouté** au chapitre 4 |
| Combien d’images annoter ? | 42 | Courbe d’apprentissage : première question d’un vrai projet. **Ajoutée** au chapitre 3 |
| Biais de collecte | 42 | Toutes les fissures filmées sous la pluie : le modèle a-t-il appris la fissure ou la pluie ? **Ajouté** au chapitre 2 |
| Caméra qui avance | 54 | Notre véhicule avance, mais on ne montre qu’un glissement latéral. Le pas grandit : 167, 200, 250 pixels. **Ajoutée** : exemple de « vitesse constante » |

Utiles, moins urgents : diagnostiquer les erreurs d’un détecteur, regarder ce qui active un filtre, sous-apprentissage,
vote entre annotateurs, accentuation (passe-haut), caméra qui pivote, compensation du mouvement de la caméra dans le suivi.

Absents, écartés volontairement : réseaux récurrents, histoire des méthodes, démonstrations complètes de la diffusion,
SLAM (demanderait sa propre leçon).

## 4. Ordre et longueur

- **Ordre proposé** : … 54, 55, **59**, 56, **58**, **60**, **57**. La géométrie détaillée passe avant la 3D, les deux leçons
  sur les rondelles se suivent, la synthèse ferme le parcours. Quelques transitions sont à reprendre autour de la 56.
- **Leçon 50** (« Après le ViT ») : 36 cartes. Le contrastif y est expliqué après CLIP, qui en dépend ; la carte bilan est au
  chapitre 4 sur 6 ; le vocabulaire ouvert est traité deux fois. Au minimum, réordonner en quatre blocs : grandes images,
  sans étiquettes, image et texte, détecter à la demande. Le découpage en quatre leçons est possible, mais il s’écarte de la
  décision du 17 décembre (un sujet = une seule grande leçon) : à l’auteur de trancher.
- **Doublons à alléger** : BatchNorm, dropout, surapprentissage et déséquilibre sont expliqués en 45 et en 46.

## 5. À ne pas toucher

Nous sommes au moins aussi clairs sur : les cinq sorties d’une même image (41), les fuites de données (42), le bruit et
l’éclairage (43), le calcul d’un filtre à la main (44), le seuil non franchi malgré la baisse de perte (45), requête, clé et
valeur (47), le coût du ViT (49), perception ou fidélité (51), la NMS et la GIoU (52), l’appariement et la rareté (53), du
pixel au sol (55), l’incertitude de profondeur (56), le format de la synthèse (57), la chaîne complète sans réseau (58), le
bilan d’erreur (59), le récit de l’atelier (60).

## 6. Ordre de travail proposé

1. Fait : corriger les erreurs du § 1, en français et en anglais.
2. Leçon 45 (filtre appris, rétropropagation) : fait, deux cartes à la fin du chapitre 2. Leçon 53 (courbe, AP, mAP) : fait, au chapitre 2.
3. Les autres manques du § 3 : fait, sauf la liste « utiles, moins urgents ».
4. Les images 4 à 12 du § 2 : fait.
5. La leçon 50 : fait, une seule leçon rangée en quatre blocs, les deux cartes sur le vocabulaire ouvert réunies (35 cartes).
   L’ordre du parcours : fait. Nouveaux numéros : géométrie de la caméra 56 (avant 59), profondeur et 3D 57 (avant 56),
   contrôle visuel 59 (avant 60), choisir une méthode 60 (avant 57). Le reste de ce document garde les anciens numéros.
