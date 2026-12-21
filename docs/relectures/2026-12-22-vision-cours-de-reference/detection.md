# Rapport — lot « detection » (leçons 52, 53, 57, 60)

## 1. Sources

**Ouvertes**
- CS231n 2026, leçon 9 (https://cs231n.stanford.edu/slides/2026/lecture_9.pdf) : pages 30 à 136, segmentation, détection, Mask R-CNN, cartes d’activation. Texte extrait ; figures non regardées.
- Lazebnik, Illinois, printemps 2024 (https://slazebni.cs.illinois.edu/spring24/lec09_detection.pdf) : tâche, évaluation, R-CNN → Faster R-CNN, FPN, RetinaNet. **Reprend, avec attribution, les diapositives IoU, NMS et AP de Justin Johnson (Michigan).** Texte extrait.
- Minnesota DeepRob 2024 (https://rpm-lab.github.io/CSCI5980-F24-DeepRob/slides/minn_deeprob_f24_11_object_detection.pdf) : seulement une recherche par mots (IoU, NMS, exemples positifs).
- Dive into Deep Learning (d2l.ai, chapitre computer vision) : pages « anchor » (affectation des ancres) et « transposed-conv » (opération de base). Les autres pages sont téléchargées, non lues.
- Foundations of Computer Vision, MIT : https://visionbook.mit.edu/object_recognition_v3.html (§ 50.4.2 à 50.4.4 lus), https://visionbook.mit.edu/bias_and_shift.html et https://visionbook.mit.edu/fairness.html (plan, légendes et extraits).
- Distill (https://distill.pub/2016/deconv-checkerboard/) : « Deconvolution & Overlap », « Overlap & Learning ».
- COCO : https://cocodataset.org/dataset/detection-eval.htm, page entière.
- scikit-learn : model_evaluation (partie AP), classification_threshold (introduction de 3.3), calibration (extraits).
- Metrics Reloaded (https://ar5iv.labs.arxiv.org/html/2206.01653) : résumé et choix AP / FROC ; article compagnon sur les pièges (2302.01790) : légendes des figures 1 à 6.
- TIDE (https://ar5iv.labs.arxiv.org/html/2008.08115) : § 1 et 2, types d’erreurs.
- MVTec AD (PDF CVPR 2019, openaccess.thecvf.com) : protocole d’évaluation et seuil. Anomalib : page des métriques.
- Hugging Face, unité 6, « Object Detection » : survolée. Rien à reprendre.

**Non ouvertes** : diapositives EECS 498/598 de Michigan (toutes les adresses essayées répondent 404, copie d’archive en erreur 503), remplacées par la reprise de Lazebnik ; site interactif Metrics Reloaded (page dynamique, vide) ; article IJCV 2021 de MVTec AD.

## 2. Erreurs ou imprécisions de fond

**2.1 Température et softmax : affirmation fausse au-delà de deux classes (à corriger).**
53, « mise à l’échelle par température » : « on applique à nouveau la sigmoïde (ou le softmax) », puis « leur ordre ne change pas » et « L’AP et la courbe précision–rappel restent identiques ». C’est vrai pour la sigmoïde. Avec un softmax à trois classes ou plus, l’ordre des classes **dans une image** est conservé, mais pas l’ordre des scores **entre images**, dont dépend l’AP.

| Image | p à T = 1 | score « fissure » à T = 2 |
|---|---|---|
| 1 | (**0,50** ; 0,25 ; 0,25) | 0,414 |
| 2 | (**0,48** ; 0,50 ; 0,02) | 0,449 |

L’image 1 passait devant ; elle passe derrière. Correction : retirer « (ou le softmax) » de la phrase visible, écrire « Avec une sigmoïde, l’ordre ne change pas », et placer dans le replié : « Avec un softmax à trois classes ou plus, la classe gagnante de chaque image reste la même, mais le classement entre images peut changer : recalcule l’AP. » La question « l’AP change-t-elle ? » doit préciser « avec une sigmoïde ». Reporter dans `lecon.en.yaml`.

**2.2 DETR et doublons : deux leçons se contredisent.**
57, exercice « Quelle étape DETR supprime-t-il ? » : « donc il n’y a plus de doublons à supprimer ». 52, carte « appariement » : « Un doublon reste possible : compte-le à l’évaluation ». La leçon 52 a raison : l’appariement contraint l’entraînement, pas la sortie. Écrire en 57 : « donc il apprend à ne donner qu’une boîte par objet, sans NMS ».

**2.3 Surface au sol : hypothèse absente.**
57, « choisir la sortie » : « La surface vaut le nombre de pixels « fissure » multiplié par l’aire au sol d’un pixel ». Cette aire n’est constante que vue de dessus. La leçon 41 le dit (replié : « En perspective, deux régions… »), et la 59 traite la vue de dessus. Ajouter « après redressement de l’image en vue de dessus ».

**2.4 « AP » sans suffixe.**
53, AP, replié : « « AP » sans suffixe désigne toujours cette moyenne ». C’est la convention de COCO seulement. La carte elle-même appelle AP une valeur à IoU 0,50, et PASCAL VOC aussi. Remplacer « toujours » par « dans les tableaux COCO ».

Calculs refaits sans écart : AP 56/101 et 67/101, perte focale, IoU 0,15 et 0,35, GIoU, PQ, tuiles, McNemar 0,73, précision 0,16 / 0,37 / 0,68, seuil d’égalité 247,5, ligne de base de l’AUPRC, 5 354 images de MVTec AD.

## 3. Explications à améliorer

### 3.1 AP : tracer la courbe point par point avant de l’intégrer (priorité 1)
- **Nous** : 53, « précision moyenne ». La carte commence par « fixe le rappel R à atteindre… lis la meilleure précision P obtenue pour un rappel au moins égal à R… 101 positions ». Le dessin montre directement les trois paliers déjà interpolés. Le lecteur ne voit jamais la courbe réelle ni d’où viennent les paliers.
- **Johnson, repris par Lazebnik (« Evaluating object detectors »)** : cinq détections triées, trois objets. À chaque diapositive, on traite une détection et on pose **un** point (P, R). L’aire n’arrive qu’à la fin, suivie de : comment obtenir AP = 1 ? Tous les objets trouvés, et aucun faux positif classé avant un vrai.
- **Proposition, remplace la carte par deux cartes, mêmes quatre alertes :**
  1. « courbe précision–rappel ». À gauche, la liste A ✓, A ✗, B ✓, ∅ ✗. À droite, quatre points numérotés : ① (1/3 ; 1), ② (1/3 ; 1/2), ③ (2/3 ; 2/3), ④ (2/3 ; 1/2). Règle visible : « Une bonne alerte pousse à droite. Une fausse alerte fait tomber. »
  2. « précision moyenne (AP) ». La même courbe en gris, l’escalier par-dessus. Deux rectangles : 1/3 × 1 + 1/3 × 2/3 = 5/9 ≈ 0,56. C manque : rien après 2/3. Phrase finale : « AP = 1 si tous les défauts sont trouvés et qu’aucune fausse alerte ne les précède. »
  - Les 101 niveaux et 56/101 ≈ 0,554 passent dans le replié : c’est la version échantillonnée de la même aire.

### 3.2 La courbe précision–rappel est présentée après l’AP, et son dessin n’a pas de courbe (priorité 1)
- **Nous** : 53, chapitre 2, l’AP est « l’aire sous la courbe précision–rappel interpolée ». La carte « courbe précision–rappel » n’arrive qu’au chapitre 3, onze cartes plus loin. Son image (`56-precision-rappel.webp`) ne montre que deux points et deux lignes de base.
- **MIT § 50.4.3 et Johnson** : appariement → précision et rappel → courbe → AP, sans interruption.
- **Proposition, déplace** : la courbe va avant l’AP (3.1). La carte du chapitre 3 devient « AUPRC et défauts rares » : garder la chute 0,95 → 0,16, mais tracer deux vraies courbes, à 50 % et à 1 % de défauts, avec leurs lignes de base.

### 3.3 Le mAP est caché dans le replié (priorité 1)
- **Nous** : 53, AP, « Ce que COCO calcule », entièrement replié. C’est pourtant le chiffre que citent presque tous les articles de détection.
- **COCO** : AP moyenné sur 10 seuils d’IoU et sur les catégories, désigné comme la mesure principale ; AP50 et AP75 à côté.
- **Proposition, ajoute une carte courte** : « mAP ». Dessin : un tableau, lignes = classes (fissure, nid-de-poule), colonnes = seuils 0,50, 0,55 … 0,95 ; une AP par case ; une flèche « moyenne » vers le mAP. Deux colonnes entourées : AP50 (« trouvé ? ») et AP75 (« bien placé ? »). Valeurs à annoncer comme fictives. Le replié garde maxDets, iscrowd et VOC.

### 3.4 ROC : montrer le seuil qui glisse
- **Nous** : 53, « courbe ROC ». Le dessin donne la courbe finie et un point ; on ne voit pas comment le seuil la trace. La leçon 60 (« AUROC ») a un bien meilleur point de départ : sept scores sur un axe et 11 paires sur 12, mais sept leçons plus loin.
- **scikit-learn § 3.3** sépare clairement deux questions : quel score ? puis quelle décision ?
- **Proposition, remplace le dessin** : en haut, les sept scores de la leçon 60 sur un axe avec trois positions du seuil ; en bas, les trois points correspondants sur la ROC. Avec « score ≥ seuil » : 0,7 → (0 ; 2/3), 0,4 → (1/4 ; 1), 0,3 → (2/4 ; 1). Garder l’encadré 0,95 / 0,16. La leçon 60 peut alors rappeler au lieu de redéfinir.

### 3.5 Convolution transposée : « chaque case dépose un tampon »
- **Nous** : 52, U-Net, replié seulement : « Elle insère des zéros entre les cases d’entrée, puis convolue. C’est l’opération adjointe… ». Aucune image, alors que quatre exercices et une question en dépendent.
- **CS231n p. 52 à 57** : chaque entrée est un poids qui multiplie une copie du filtre ; on additionne là où les copies se recouvrent ; exemple à une dimension. **Distill** : chaque point « peint » un carré, avec trop de peinture à certains endroits. **D2L** : même construction, avec une petite grille chiffrée.
- **Proposition, sort du replié en une carte illustrée** : entrée [1, 1, 1], noyau [1, 1, 1], pas 2. Trois tampons décalés de deux cases, puis leur somme : **[1, 1, 2, 1, 2, 1, 1]**. L’entrée est uniforme, la sortie ne l’est pas : on voit le damier naître. À droite, noyau 2 : [1, 1, 1, 1, 1, 1]. La formule de taille et l’adjoint restent repliés.

### 3.6 Deux étages : raconter pourquoi, par le calcul partagé
- **Nous** : 52, « détecteur à deux étages ou à un étage ». La carte part de Faster R-CNN déjà complet : RPN, RoI Align, tête, masque, puis la liste des un-étage. Trois sigles arrivent sans le problème qu’ils résolvent.
- **CS231n p. 72 à 97 et Lazebnik** : classer chaque découpe est trop coûteux ; R-CNN fait environ 2 000 passages du CNN par image ; Fast R-CNN passe l’image une fois et découpe la **carte** ; Faster R-CNN fait aussi proposer les régions par le réseau. Lazebnik donne 47 s → 0,32 s par image, hors temps de proposition.
- **Proposition, ajoute une carte avant l’actuelle** : trois lignes. « R-CNN : 2 000 découpes → 2 000 CNN ». « Fast R-CNN : 1 CNN → 2 000 découpes de la carte ». « Faster R-CNN : 1 CNN → le réseau propose (RPN) ». Phrase : « Calculer une fois, découper ensuite. » La carte actuelle peut alors raccourcir son premier paragraphe.

### 3.7 Leçon 53, chapitre 2 : trop de sujets entre l’AP et la robustesse
- **Nous** : « Passer d’un score à une décision » enchaîne seuil, AP, calibration, ECE, température, incertitudes, prédiction conforme, robustesse, intervalle de confiance. L’introduction du chapitre ne promet que le choix d’un seuil pour trois vérifications.
- **scikit-learn** consacre une page distincte à la calibration et une autre au seuil.
- **Proposition, découpe sans rien réécrire** : (a) « Du seuil à l’AP » : seuil, courbe, AP, mAP ; (b) « Peut-on croire le score ? » : calibration, ECE, température, incertitude, conforme ; (c) « Peut-on croire la mesure ? » : robustesse, intervalle de confiance, découpage des données (aujourd’hui au chapitre 3).

### 3.8 Tversky, clDice et PQ utilisent des mots définis plus tard
- **Nous** : 52, « perte de Tversky » : « pondère séparément les faux positifs (FP) et les faux négatifs (FN) », sans les définir. Les définitions sont en 53, ou en 41 mais repliées. Le rapport Dice / IoU est aussi en 53.
- **Proposition, une incise** : « pixels signalés à tort (faux positifs, FP) » et « pixels de fissure manqués (faux négatifs, FN) ». Rien à déplacer.

### Réponses aux deux questions posées
- **Ordre 52 puis 53 : à garder.** Lazebnik place l’évaluation avant les familles de détecteurs, le MIT après la perte ; les deux marchent. Notre IoU est posée dès la leçon 42, avec image et cas chiffré : la NMS de la leçon 52 ne la découvre donc pas.
- **IoU → appariement → précision / rappel : très facile à suivre.** Mêmes quatre alertes partout, doublon et objet manqué compris. **La chaîne casse à l’AP** : il manque la courbe (3.1, 3.2), et le mAP est caché (3.3).

## 4. Notions manquantes

**4.1 La perte totale d’un détecteur — importance forte.**
Grep `perte totale|somme des pertes|multi-t|λ` : en 52, λ n’apparaît que dans le coût d’appariement replié. La perte focale et la GIoU ont chacune leur carte, mais rien ne dit qu’elles s’additionnent, ni que la perte de boîte ne compte **que pour les exemples positifs**. Sources : MIT § 50.4.2 (indicatrice y ≠ 0), CS231n p. 69, Lazebnik (Fast R-CNN).
Placement : 52, chapitre 3, juste après « perte de boîte GIoU ». Dessin : une prédiction positive reçoit « classe + λ × boîte » ; une prédiction de fond reçoit « classe » seule, la case boîte étant barrée.

**4.2 Diagnostiquer les erreurs d’un détecteur — importance forte pour un projet, moyenne pour un examen.**
Grep `TIDE|types d.erreurs|erreur de localisation` : aucun résultat. Seule trace : l’écart AP50 / AP75, replié. Sources : TIDE § 2.2 (classe, localisation, les deux, doublon, fond, objet manqué) ; COCO § 4 (courbes d’analyse).
Placement : 53, après le mAP. Dessin : une fissure de référence, cinq vignettes, un remède par vignette. Mal placée → perte de boîte, résolution. Mauvaise classe → données, étiquettes. Doublon → NMS. Fond → images saines difficiles. Manquée → seuil, petits objets. Nos alertes 2 et 4 et l’objet C fournissent déjà trois cas.

**4.3 Fausses alertes par image (FPPI, courbe FROC) — importance moyenne.**
Grep `FROC|FPPI|faux positifs par` : aucun résultat. La leçon 53 calcule un taux par image, mais jamais « combien de fausses boîtes par image ou par kilomètre », la question du service de voirie. Metrics Reloaded (DG4.2) oppose l’AP, plus standardisée, à la FROC, plus facile à interpréter mais peu standardisée.
Placement : une phrase et une formule dans le replié de « rappel imposé » (53). Pas de carte.

**4.4 Réseau entièrement convolutif (FCN) — importance moyenne.**
Grep `fully conv|FCN|pleinement convolut` : aucune explication ; le seul résultat est le titre de la source FCOS en 52. CS231n p. 34 à 43 part de la bonne question : classer chaque pixel avec une fenêtre recalcule tout ; garder la pleine résolution coûte trop cher ; d’où descendre puis remonter.
Placement : une phrase d’ouverture dans la carte U-Net de 52 (« Pourquoi descendre pour remonter ? »).

**4.5 Biais de collecte — importance moyenne.**
Grep `biais|bias` et `provenance|représentati|collecte` : aucun traitement du biais de jeu de données. Les sous-groupes sont évalués (53, « robustesse » ; 57, « comparer deux modèles »), et la leçon 46 a une carte « écart de domaine » ; il manque la cause, la façon dont les images ont été réunies. MIT chap. 35 donne un cas parlant : un réseau de colorisation entraîné sur ImageNet échoue sur de vieilles photos envoyées par des internautes, parce qu’elles ne ressemblent pas à ses images d’entraînement.
Placement : 42, à voir avec le lot qui couvre les annotations. L’équité envers les personnes (MIT chap. 4) sort du fil de la voirie : une phrase suffirait.

## 5. Déjà au niveau ou meilleur
- **Appariement d’évaluation** (53) : le cas « la mieux notée ne gagne pas toujours » à IoU 0,75 va plus loin que Johnson, dont l’exemple n’a pas de doublon.
- **NMS** (52) : même recouvrement, une ou deux fissures. Plus net que la simple mise en garde de Johnson ; la Soft-NMS chiffrée est un plus.
- **GIoU** (52) : le MIT s’arrête à « plus de gradient sans recouvrement » ; nous montrons le remède.
- **Connexion de saut** (52) : deux grilles fines, un même résumé. Meilleure justification que les diapositives U-Net de CS231n.
- **Ancre et fissure mince** (52, IoU 0,15) : exemple original, directement utile au projet.
- **Rareté, coût, rappel imposé** (53) : plus complet et mieux chiffré que scikit-learn sur les points comparés.
- **Leçon 57** : le format demande → décision → justification → piège joue le rôle de l’empreinte du problème de Metrics Reloaded, en plus lisible.
- **Leçon 60** : le récit PatchCore à deux nombres, le reflet et la rayure, puis la mémoire v2 qui masque une rayure n’ont pas d’équivalent dans les sources lues. PRO 88 % contre 50 % est excellent. MVTec AD fait le même constat : une bonne AUROC peut coexister avec un mauvais recouvrement si le seuil est mal estimé.

## 6. Pistes écartées
- **Unpooling, « lit de clous »** (CS231n) : peu utile aujourd’hui ; alourdirait U-Net.
- **Recherche sélective et cascades** (MIT) : histoire. Une étiquette « propositions externes » en 3.6 suffit.
- **Inverser 52 et 53** : aucun gain, l’IoU étant déjà acquise en 42.
- **AR de COCO** : absent chez nous, mais rarement décisif ; au plus une ligne dans le replié du mAP.
- **Seuil F1 adaptatif d’Anomalib** : il maximise le F1, donc suppose des défauts étiquetés. Le piège du F1-max est déjà signalé en 60.
- **Vocabulaire ouvert, SAM, points clés, attaques adverses** : déjà traités ou évoqués dans les leçons 41, 45 et 50.
- **Score de Brier** : absent, mais ECE, température et prédiction conforme suffisent à ce niveau.
