# Seconde relecture de lisibilité — lot 8, vision (bases)

Date : 2026-12-17. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md).
Plan : [relecture de lisibilité du supérieur](../superpowers/plans/2026-12-17-relecture-lisibilite-superieur.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur.

Leçons (dans `contenu/superieur/data-sciences/`) : `vision-predictions`, `vision-annotations`,
`vision-formation-image`, `vision-convolutions`, `vision-architecture-cnn`, `vision-transfert`. Chaque
correction est faite dans `lecon.yaml` et reportée dans `lecon.en.yaml`. Les corrections de la première passe
([lot G](2026-12-15-lot-g.md)) sont conservées.

`pnpm valider` : aucune erreur ni aucun nouvel avertissement pour ces six leçons (mêmes lignes qu'avant les
changements).

## Que peut-on prédire sur une image ? (`vision-predictions`)

### Ce qui tient

La question d'ouverture (« Combien de fiches faut-il ouvrir ? ») est tranchée par la carte de suivi : deux
fiches. Calculs refaits : boîte 4 × 3 = 12 cases dont 6 de fissure, masque prédit de 7 ; partage 7 = 4 + 3 ;
quatre boîtes pour deux pistes. Schémas `instance`, `tracking` et `cas-retour` ouverts et conformes au texte.

### Défauts corrigés, du plus gênant au moins gênant

1. **Caméra immobile sur un véhicule qui roule.** Exemple « Faut-il ouvrir une fiche 12 ? » : « une roue cache
   la fissure 7 » puis « La caméra est restée immobile ». L'introduction présente un véhicule qui filme en
   roulant. Le lecteur doit deviner de quelle roue il s'agit et comment la caméra peut rester immobile.
   **Correction** : « Dans cette simulation, le véhicule de voirie est à l'arrêt. La roue d'un autre véhicule
   passe et cache la fissure 7. » puis « La caméra n'a pas bougé. La même fourche revient au même endroit de
   l'image. »
2. **Sujet ambigu dans « segmentation d'instances ».** « Le modèle ajoute au masque la case saine marquée d'un
   +. Il compte sept pixels de fissure. » « Il » peut être le modèle ou le masque, et « carte 2 » oblige à
   compter les cartes. **Correction** : « Reprends la boîte de 12 cases de la carte « détection d'objets ». […]
   Le masque prédit inclut aussi la case saine marquée d'un +. Il compte donc sept pixels au lieu de six. La
   boîte qui entoure ces pixels reste la même. »
3. **Réponse de fin de chapitre sans le nom de la sortie.** « Un masque par défaut » : le lecteur doit faire le
   lien avec le mot-clé. **Correction** : « Un masque par défaut, celui de la segmentation d'instances. »
4. **« L'équipe » sans précision** dans l'introduction. **Correction** : « l'équipe de voirie » (le français
   seulement ; l'anglais disait déjà *crew*).

### Points pour l'auteur

- Aucun nouveau. Le point du lot G (roue ici, chaussure dans `vision-suivi-video`) reste ouvert ; la roue est
  désormais celle d'un autre véhicule.

### Images à signaler

Aucune.

## De l'image à une donnée annotée (`vision-annotations`)

### Ce qui tient

L'ouverture (« Lequel prendre comme référence ? ») est tranchée par la carte « arbitrage » : le masque A, selon
la consigne. IoU 4 ÷ 5 = 0,80 et 3 ÷ 5 = 0,60 refaits ; seuil 0,60 retenu sur la validation (0,81 et 0,65
au-dessus, 0,54 en dessous). Schémas `reference` et `cas-validation` ouverts et conformes.

### Défauts corrigés

1. **Le schéma des seuils ne dit pas ce qu'est la colonne de gauche.** Exemple « Quand choisir le seuil
   d'alerte ? » : la première case de chaque ligne (0,60, 0,70) est un seuil, mais le texte ne le dit pas. Le
   lecteur peut la prendre pour une quatrième photo de validation. **Correction** : « Chaque ligne essaie un
   seuil, écrit à gauche. »

### Points pour l'auteur

- Les lettres changent de sens dans le chapitre 2 : A est une séquence vidéo (« fuite de données »), un lieu
  (exemple du pont), puis une route (« partition par groupe »), après avoir désigné un masque au chapitre 1.
  Chaque carte le précise, mais un lecteur qui feuillette peut confondre. Les lettres figurent dans les
  schémas : je n'ai rien changé.

### Images à signaler

Aucune. Les masques de `reference.webp` sont vert sarcelle foncé alors que le texte dit « turquoise » ; l'écart
est faible et ne gêne pas la lecture.

## De la lumière aux pixels (`vision-formation-image`)

### Ce qui tient

L'ouverture (caméra ou préparation de l'image ?) est tranchée : « La réduction explique la perte de
contraste. » Calculs refaits : 40 × 7 = 280, 200 × 7 = 1 400, plafonnés à 255 ; 120 × 3 = 360 → 255 et
255 ÷ 3 = 85 ; moyennes 40 et ≈ 145 ; recadrage 5 − 2 = 3, boîte (5, 2)–(6, 6) devenue (3, 2)–(4, 6) ; blocs
480 ÷ 4 = 120 en (1, 1) et (1, 2), quatorze autres à 200 ; miroir 7 − 3 = 4 ; contrastes 160, 80 et 110.

### Défauts corrigés, du plus gênant au moins gênant

1. **« Si on multiplie le signal par 7 » sans cause.** Le lecteur ne sait pas quel geste multiplie le signal.
   La carte conclut ensuite « reprendre la photo avec une exposition plus courte », ce qui suppose qu'il a
   compris que le ×7 venait de l'exposition. **Correction** : « Si l'exposition dure sept fois plus longtemps,
   le signal est multiplié par 7. »
2. **Le chapitre 3 ne dit pas quel problème il traite.** « Avant l'entraînement, l'équipe vérifie
   l'alignement des annotations sur une copie en miroir… » : pourquoi un miroir, pourquoi le contraste ?
   **Correction** : « La miniature affaiblit le trait. Une copie retournée peut aussi décaler ses annotations. »
   en tête de l'introduction.
3. **« L'équipe garde les pixels de départ »** : on peut comprendre qu'elle garde une partie des pixels.
   **Correction** : « L'équipe garde la résolution de départ. »

### Points pour l'auteur

Aucun.

### Images à signaler

Aucune.

## Comment un réseau convolutif lit-il une image ? (`vision-convolutions`)

### Ce qui tient

Calculs refaits : tenseur 3 × 4 × 3 = 36 ; moyenne 288 ÷ 3 = 96 pour l'orange et le bleu ; réponse 3 ;
carte [0, 3, 3, 0] ; pas 2 avec [0, −3, 0, 3] → [0, 0] et [−3, 0, 3, 0] → [−3, 3] ; ReLU → [0, 3] ; champ
réceptif de 5.

### Défauts corrigés, du plus gênant au moins gênant

1. **La question d'ouverture n'est pas tranchée.** « Comment un réseau repère-t-il un bord quand la fissure se
   déplace dans l'image ? » La leçon fait glisser le filtre mais ne montre jamais une carte qui suit un bord
   déplacé. **Correction** (carte « carte de caractéristiques ») : « Si ce bord se décale d'une colonne vers la
   gauche, la carte devient [3, 3, 0, 0]. Le même noyau suit donc le bord à toutes les positions. » Calcul :
   [0, 0, 1, 1, 1, 1] donne 1, 1, 0, 0 par ligne, soit [3, 3, 0, 0].
2. **« Sur la photo retenue »** : retenue où, et pour quoi ? **Correction** : « Sur la photo gardée en pleine
   résolution à la leçon précédente ».

### Points pour l'auteur

Aucun.

### Images à signaler

Aucune.

## Comment un CNN apprend-il ? (`vision-architecture-cnn`)

### Ce qui tient

Calculs refaits : remplissage (3 positions pour L = 6, 4 pour L = 7) ; 27, 864, 288 et 18 432 poids ;
224 → 7 et 25 088 valeurs ; 14 × 14 = 196 au pas 1 ; ReLU(1,5 + 0,5) = 2 et ReLU(−0,2) = 0 ; x = 98 ÷ 49 = 2 ;
p = 0,50, pertes 0,693, 0,105 et 2,303 ; gradient −1 ; w = 0,10 ; p ≈ 0,550 et perte 0,598 ; erreur de signe
ou d'exponentielle donnant 0,45.

### Défauts corrigés

1. **La question d'ouverture reste implicite.** « Pourquoi le modèle laisse-t-il passer cette photo ? » La
   réponse (la tête initialisée à zéro donne 0,50, sous le seuil de 0,70) n'est jamais formulée. **Correction**
   (carte « sigmoïde ») : « Voilà pourquoi la photo passait. La tête n'a encore rien appris. »

### Points pour l'auteur

Aucun.

### Images à signaler

Aucune.

## Adapter un modèle préentraîné (`vision-transfert`)

### Ce qui tient

Calculs refaits : moyenne 8 ÷ 4 = 2 ; 37 × 512 + 37 = 18 981 ; scores 2 et 3, softmax 0,269 et 0,731, pertes
0,313 et 1,313 ; 255 ÷ 255 ÷ 255 ≈ 0,0039 ; 82 = 81 + 1 et 78 = 72 + 6 ; 90 %, 10 %, 80 %, 60 % ; exactitudes
équilibrées 50 % et 70 % ; 6/10 → 7/10 et 78 % → 79 %.

### Défauts corrigés, du plus gênant au moins gênant

1. **Le chapitre 2 compare « les deux modèles » sans les rappeler.** « Les courbes aident à choisir… Compare
   ensuite les deux modèles » : les courbes ne sont pas encore montrées et les deux variantes ont été vues
   sur deux cartes séparées. **Correction** : « Tu as maintenant deux variantes, la tête seule sur l'encodeur
   gelé et l'ajustement partiel. Leurs courbes de perte aident à choisir quand arrêter chaque entraînement. »
2. **« Avant de comparer les modèles »** dans « encodeur gelé » : à ce stade, un seul modèle est présenté.
   **Correction** : « Avant d'entraîner la tête ».

### Points pour l'auteur

Aucun.

### Images à signaler

Aucune.

## Vérification

Vérification indépendante des corrections ci-dessus, sur `git diff` des six leçons.

### Confirmé

- `vision-predictions` : les quatre corrections sont présentes en français et en anglais (sauf « l'équipe de
  voirie », français seulement, comme annoncé). La carte « détection d'objets » / « object detection » existe
  bien et contient la boîte de 4 × 3 = 12 cases ; 6 + 1 = 7 pixels prédits. La simulation du véhicule à
  l'arrêt est cohérente avec `cas-retour.webp` (vue masquée entre 7 et 12).
- `vision-annotations` : `cas-validation.webp` montre bien un seuil (0,60, 0,70) à gauche de chaque ligne ;
  alertes 2 et 1 conformes au texte.
- `vision-formation-image` : 40 × 7 = 280 et 200 × 7 = 1 400, plafonnés à 255 ; le lien avec « exposition
  plus courte » est désormais explicite. « Résolution de départ » est juste.
- `vision-convolutions` : calcul refait. La ligne [0, 0, 1, 1, 1, 1] donne les fenêtres [0, 0, 1], [0, 1, 1],
  [1, 1, 1], [1, 1, 1], soit 1, 1, 0, 0 par ligne et la carte [3, 3, 0, 0]. La leçon précédente (ordre 43)
  est bien `vision-formation-image`, qui garde la résolution de départ.
- `vision-architecture-cnn` : la réponse à l'ouverture (p = 0,50 < 0,70, tête initialisée à zéro) est juste et
  alignée avec l'introduction (photo du lot d'entraînement confirmée par une personne).
- `vision-transfert` : les deux variantes rappelées correspondent aux cartes « encodeur gelé » et « ajustement
  partiel » ; les courbes de perte sont bien celles de la carte « surapprentissage ». « Avant d'entraîner la
  tête » est juste à ce stade.
- Aucune image, aucun statut, aucun slug modifié. `pnpm valider` : 0 erreur ; pour ces six leçons, seuls les
  avertissements anciens (longueur des titres et des lignes de formule).

### Corrigé

- `vision-formation-image`, introduction du chapitre 3 : « Une copie retournée » / « A flipped copy »
  remplacé par « Une copie en miroir » / « A mirror copy », le nom employé dans tout le chapitre. Pour éviter
  la répétition, la phrase suivante dit « sur cette copie » / « on this copy ».
