# Rapport « vit » : leçons 47 à 50

L47 = vit-attention, L48 = vit-transformer-block, L49 = vit-vision-transformer, L50 = vit-after-vit.
Étude seule : rien n'a été modifié dans le dépôt.

## 1. Sources

**Ouvertes, avec les sections lues**
- The Illustrated Transformer, jalammar.github.io/illustrated-transformer/ : de « Self-Attention at a High Level » à « Positional Encoding ».
- 3Blue1Brown, 3blue1brown.com/lessons/attention : en entier.
- MIT, Foundations of Computer Vision, visionbook.mit.edu : `transformers.html` (ch. 26) en entier ; `representation_learning.html` (ch. 30), § 30.6 à 30.8 et 30.10 ; `VLMs.html` (ch. 51), presque en entier.
- D2L 11.5, d2l.ai/chapter_attention-mechanisms-and-transformers/vision-transformer.html.
- UvA (uvadlc-notebooks.readthedocs.io) : tutoriel 15 lu ; tutoriels 6 et 17 en partie (échelle et têtes ; augmentations, tête de projection, InfoNCE).
- CS231n 2026, cs231n.stanford.edu/slides/2026/ : `lecture_12.pdf` (auto-supervision) en entier ; `lecture_8.pdf` (attention) en bonne partie ; `lecture_16.pdf` (vision et langage), première moitié.
- Lilian Weng, lilianweng.github.io/posts/2021-05-31-contrastive/ : plan, négatifs difficiles, biais d'échantillonnage, température.
- Hugging Face, huggingface.co/learn/computer-vision-course : unité 3 (ViT pour la classification, Swin, CvT, DETR) et unité 4 (CLIP, pertes, introduction aux VLM), en survol.
- Pour vérifier des faits : SimSiam (arxiv.org/pdf/2011.10566, § 4.1 à 4.3) ; billet LLaVA-NeXT (llava-vl.github.io/blog/2024-01-30-llava-next/, passage AnyRes) ; résumés seuls de Tschannen et al. (arxiv.org/abs/1907.13625) et Wang et Isola (arxiv.org/abs/2005.10242).

**Non ouvertes ou non lues** : les autres pages du chapitre 11 de D2L (téléchargées, non lues) ; la fin de CS231n L16 ; le reste des unités 3 et 4 de Hugging Face ; les articles originaux de ViT, Swin, MAE, DINO, CLIP, DETR, SAM, VICReg, Jing et al. Les scores publiés que nous citons d'eux n'ont donc pas été contrôlés.

## 2. Erreurs ou imprécisions de fond

1. **L50, « apprentissage non contrastif », point visible : « l'arrêt du gradient suffit ».** Faux. Dans SimSiam (§ 4.2, tableau 1), retirer le prédicteur donne aussi 0,1 %, comme retirer l'arrêt du gradient. Notre question de fin de chapitre, elle, cite bien les deux. Correction : « les mêmes poids dans les deux branches ; il faut le prédicteur **et** l'arrêt du gradient ».
2. **L50, « éviter l'effondrement » (replié, exercices, question du chapitre).** Le texte dit que l'écart type par dimension révèle l'effondrement dimensionnel et que les valeurs propres de la covariance « disent la même chose ». Faux en général.
   - Contre-exemple : en dimension 2, tous les vecteurs valent (0,707 ; 0,707) ou (−0,707 ; −0,707), moitié-moitié. L'écart type vaut 0,707 = 1/√2 sur chaque dimension, donc « sain ». Pourtant tout tient sur une droite : une valeur propre est nulle.
   - SimSiam (§ 4.1) emploie cet écart type pour détecter une sortie **constante**, pas un effondrement dimensionnel.
   - Correction : écart type proche de 0 partout → effondrement complet ; spectre qui tombe à 0 → effondrement dimensionnel. Corriger la réponse à la question du chapitre. L'exercice « 200 dimensions sur 256 » reste juste, mais c'est un cas particulier : le préciser. Des dimensions copiées les unes sur les autres relèvent du terme de covariance de VICReg, pas du terme de variance.
3. **L50, « découpage en tuiles », point visible : « grilles de 2 × 2, 1 × 4 ou 4 × 1 ».** Liste incomplète. Le billet donne 2 × 2, 1 × {2, 3, 4} et {2, 3, 4} × 1. Notre propre exercice utilise une grille 1 × 3, absente de la liste. Correction : « 2 × 2, ou une bande de 2 à 4 tuiles ».
4. **L50, « apprentissage contrastif », replié « Pourquoi ça marche ».** La borne d'information mutuelle y est donnée comme l'explication. Tschannen et al. (ICLR 2020, résumé) concluent que le succès ne s'explique pas par l'information mutuelle seule. Correction : garder la borne, changer le titre (« Ce que mesure la perte ») et expliquer par rapprocher et répartir (§ 3, point 3).
5. **L50, renvois faux.** « RoPE (chapitre précédent) » au ch. 3 : RoPE est au ch. 5, donc après. « DINO … comme au chapitre précédent » au ch. 5 : DINO est au ch. 2.
6. **L47, « score », exercice 5** : il demande √d_k, expliqué à la carte suivante. Le déplacer dans « mise à l'échelle ».
7. **L49, « champ réceptif global »** : « champ réceptif » et « champ récepteur » dans la même carte, alors que L47 dit « champ récepteur ». Choisir un seul terme.
8. **L50, image du Perceiver** : 6 carrés dessinés pour « 64 latents », 5 barres pour « 64 tokens ». Dessiner le même nombre des deux côtés, puisque l'idée est « un latent donne un jeton ».

Calculs refaits et justes : nombres de patchs, de scores et de paramètres ; softmax 66,5 / 24,5 / 9 % ; InfoNCE 0,73 et 0,31 ; SigLIP 1,31 ; 2 880 jetons ; coûts 12ND² et 2N²D.

## 3. Explications à améliorer (de la plus utile à la moins utile)

### 1. L50 entière : trop longue et mal ordonnée → découper
**Constat.** 36 cartes et environ 20 200 mots, repliés et exercices compris. L47 a 12 cartes (6 800 mots), L48 en a 14 (7 700), L49 en a 16 (9 000). Chaque carte se lit bien, mais la leçon ne s'apprend pas d'un bloc.
- Le ch. 5, « la boîte à outils », range dix cartes qui appartiennent aux chapitres précédents.
- Le contrastif est expliqué au ch. 5, **après** CLIP (« pré-entraînement contrastif », ch. 3) et après l'effondrement (ch. 2).
- SigLIP est loin de CLIP ; DINOv2 et les registres sont loin de DINO.
- La carte bilan « le cours en une carte » est au ch. 4, suivie de deux chapitres.
- Le vocabulaire ouvert a deux cartes (ch. 5 et 6), avec les mêmes scores 0,94 et 0,62.
- DETR et l'appariement hongrois sont enseignés ici **et** en L52 (« appariement », avec son tableau de coûts). Ici, ils arrivent avant la NMS et l'AP, définies en L52.

**Les sources.** CS231n L12 suit l'ordre tâche prétexte → MAE → contrastif → SimCLR → MoCo → DINO. L16 passe ensuite de SimCLR à CLIP en remplaçant la seconde image par un texte, puis vient SigLIP. Le MIT place aussi le contrastif (ch. 30) avant CLIP (ch. 51).

**Proposition : quatre leçons, presque sans nouvelle carte.**

| Leçon | Cartes, dans l'ordre |
|---|---|
| A. Des ViT pour les grandes images (8) | coût quadratique, fenêtres, fenêtres décalées, fusion de patchs, réseau de base, positions modernes, registres, ConvNeXt |
| B. Apprendre sans étiquettes (9) | MAE, autoencodeur asymétrique, contrastif, non contrastif, éviter l'effondrement, DINO, cartes d'attention, DINOv2, MAE ou contrastif |
| C. Relier image et texte (9) | CLIP, classification sans exemple, SigLIP, modèle vision-langage, Perceiver, attention à porte, Q-Former, tuiles, budget de jetons |
| D. Détecter et segmenter à la demande (8), **après L52** | requêtes DETR, SAM, SAM 2, vocabulaire ouvert (une seule carte), DINOv3, segmentation par concept, hallucination, bilan ; la scène des cônes sert de fil |

- L'appariement hongrois part en L52, qui l'a déjà. L57 renvoie à « Après le ViT » pour DETR : corriger ce renvoi.
- Les registres citent DINOv2 : dans A, une phrase suffit (« des ViT très entraînés »), ou les placer dans B après DINOv2.
- Si l'on ne découpe pas : garder une leçon, mais suivre l'ordre A, B, C, D et supprimer le ch. 5.
- **Remplace** ; retire environ deux cartes en double.

### 2. L47, « vue globale » : le pourquoi de l'attention manque
- **Chez nous** : l'image montre la portée (8 voisins contre toute la grille), et l'accroche dit que l'oreille peut se comparer à l'autre oreille. On voit que l'attention regarde loin, pas à quoi cela sert.
- **Sources** : 3Blue1Brown part d'un même mot, « mole », dont le sens change selon la phrase. Le MIT (§ 26, fig. 26.11) montre un patch d'animal qui s'appuie sur les autres patchs du même animal.
- **Proposition** : un schéma avec deux patchs blancs identiques. L'un est la bande d'un cône (voisins orange), l'autre une bande peinte au sol (voisins gris). Avant : même vecteur. Après : deux vecteurs différents. Phrase : « Seul, ce patch blanc ne dit pas s'il est sur un cône ou sur la route. Ses voisins le disent. » Cela prépare la scène des cônes A, B et C de L50.
- **Remplace** l'accroche ; l'image actuelle passe en second.

### 3. L50, « apprentissage contrastif » et « éviter l'effondrement » : une seule image pour les deux
- **Chez nous** : l'image montre « pull » et « push » entre photos, puis l'effondrement est montré par des histogrammes. Rien ne relie les deux.
- **Source** : MIT § 30.10.1, d'après Wang et Isola : rapprocher les vues d'une même image et répartir l'ensemble sur la sphère.
- **Proposition** : deux cercles. À gauche, « attirer seulement » : tous les points au même endroit. À droite, « attirer et repousser » : les paires sont proches et les paires sont réparties. Phrase : « Si on ne fait qu'attirer, la réponse la plus simple est de tout mettre au même point. » BYOL et DINO deviennent alors d'autres façons d'éviter le cercle de gauche.
- **Remplace** l'image actuelle du contrastif, et le « Pourquoi ça marche » replié.

### 4. L50, « apprentissage contrastif » : pourquoi changer la couleur
- **Chez nous** : une ligne repliée, « le recadrage […] combiné à la distorsion de couleur compte le plus », sans raison. L'image montre deux cônes du même orange, donc le raccourci même que cette distorsion combat.
- **Sources** : UvA, tutoriel 17 : deux recadrages d'une photo se reconnaissent à leurs couleurs. MIT § 30.10.2, fig. 30.14 : la transformation choisie décide de ce que le vecteur ignore.
- **Proposition** : montrer le positif en gris ou en bleu. Phrases : « Sans changement de couleur, il suffit de comparer l'orange. Avec, il faut regarder la forme. » Puis le prix : « Le vecteur retient moins la couleur. Gênant si la couleur compte pour ta tâche. »
- **Remplace** le positif de l'image ; ajoute deux phrases visibles.

### 5. L47, « mise à l'échelle » : l'effet n'est pas visible
- **Chez nous** : « Diviser 4, 2 et 0 par √4 = 2 donne 2, 1 et 0. » On voit une division, pas son intérêt.
- **Sources** : UvA, tutoriel 6, et CS231n L8 : sans division, le softmax sature et le gradient devient presque nul.
- **Proposition** : deux séries de barres pour les mêmes scores. Sans division : 87 / 12 / 2 %. Avec : 67 / 24 / 9 %. Phrase : « Sans la division, un seul patch prend presque tout. » Comme le softmax vient à la carte suivante, placer ces barres dans la carte softmax, ou inverser les deux cartes.
- **Remplace** l'exemple.

### 6. L48, « pré-normalisation » : donner la raison par un calcul
- **Chez nous** : « la pré-normalisation s'entraîne plus sûrement dans les empilements profonds ». L'image compare bien les deux schémas, sans nombre.
- **Source** : CS231n L8 : avec la normalisation après l'addition, le bloc ne peut pas laisser passer son entrée telle quelle.
- **Proposition** : l'étape ne produit rien (0) et l'entrée vaut (2 ; 6). Normaliser avant : la sortie reste (2 ; 6). Normaliser après : elle devient (−1 ; 1). Inscrire ces nombres sur l'image actuelle.
- **Remplace** le deuxième point.

### 7. L47 vers L48 : l'attention corrige le vecteur, elle ne le remplace pas
- **Chez nous** : L47 finit sur un « nouveau vecteur » ; l'addition au vecteur de départ n'arrive qu'en L48.
- **Source** : 3Blue1Brown présente la sortie comme une modification à ajouter au vecteur du mot.
- **Proposition** : une phrase à la fin de L47 : « Dans la leçon suivante, ce résultat s'ajoutera au vecteur de départ : le patch garde ce qu'il savait. »
- **Ajoute** une phrase.

### 8. L49, chapitre « ViT contre CNN » : montrer d'où viennent les poids
- **Chez nous** : l'idée que les poids d'attention dépendent de l'image est surtout dans le replié.
- **Source** : MIT, fig. 26.6 et 26.21 : couches dense, convolutive et attention côte à côte.
- **Proposition** : deux photos passent dans les deux réseaux. Convolution : la même grille de poids pour les deux photos. Attention : deux grilles différentes. Phrase : « La convolution applique les mêmes poids à toutes les images. L'attention les recalcule pour chacune. »
- **Remplace** le passage replié par ce schéma visible.

## 4. Notions manquantes

**Forte : l'attention croisée, comme notion propre.**
- *Preuve* : `grep -i "attention croisée"` sur tout `lecons/` : aucune ligne en L47, L48 et L49 ; 12 en L50, 2 en L51, 1 en L52. Elle sert donc dans le Perceiver, l'attention à porte, le Q-Former, DETR, SAM et la diffusion guidée par texte, sans jamais avoir été enseignée.
- *Sources* : MIT § 26.6 et § 51.4.2 ; 3Blue1Brown ; CS231n L8, qui la présente **avant** l'auto-attention, comme le cas général.
- *Où* : L47, une carte juste après « couche d'auto-attention ». Même calcul : les requêtes viennent d'une source, les clés et les valeurs d'une autre. Schéma : 3 requêtes à gauche, 5 patchs à droite, un tableau de scores 3 × 5 au lieu de 5 × 5. L'image actuelle « self-attention » sert de pendant.

**Moyenne : la tâche prétexte, cadre de l'auto-supervision.**
- *Preuve* : 0 occurrence de « tâche prétexte » ; seul L60 dit qu'une tâche « sert de prétexte » (replié, CutPaste). L46 définit l'encodeur auto-supervisé par ses méthodes, pas par ce principe.
- *Sources* : CS231n L12 ; MIT § 30.6 à 30.8.
- *Où* : en tête du chapitre « Apprendre sans étiquettes » de L50, dans l'introduction ou la carte MAE : « On fabrique la question et la réponse à partir de l'image. Ensuite, on garde l'encodeur et on jette le reste. » Pas une carte par tâche historique.

Le choix des augmentations et la répartition des vecteurs sont traités au § 3 (points 3 et 4) : présents ou esquissés chez nous, mais repliés.

## 5. Déjà au niveau ou meilleur

- **L47** : le calcul requête, clé, valeur suivi à la main sur plusieurs cartes, plus lisible que les matrices des références ; la distinction score et valeur ; les deux têtes non moyennées ; la carte d'attention 14 × 14.
- **L48** : le raccourci qui ne garantit pas toujours le gradient ; la normalisation par jeton ; l'équivariance, bien nommée et bien dessinée (le MIT écrit parfois « invariant »).
- **L49** : le ViT compté jusqu'à 86,6 millions de poids ; le partage du coût entre 12ND² et 2N²D ; DeiT et la distillation.
- **L50** : Swin, le MAE détaillé, le budget de jetons visuels, les limites de CLIP, l'hallucination, et la scène des cônes, plus concrète que ce que proposent les pages lues.

## 6. Pistes écartées

- Attention causale ou masquée, histoire des RNN : relève d'un cours de langage.
- Rotation, puzzle, colorisation, une carte chacune : une phrase sur la tâche prétexte suffit.
- CPC, perte par triplet, CoCa : trop de noms pour peu de gain.
- SwiGLU, RMSNorm, mélange d'experts (0 occurrence ; CS231n L8) : au plus une ligne repliée en L48.
- CvT, SwinV2, SwinIR (Hugging Face) : catalogue de variantes.
- Expériences sur petits jeux de données d'UvA et de D2L : redondantes avec nos chiffres ImageNet.
- JEPA et ViTDet : absents chez nous, mais aucune des pages lues ne les traite ; pas de preuve de leur importance ici.
