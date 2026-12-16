# Seconde relecture de lisibilité — lot 10 : Vision Transformers

Date : 2026-12-17. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur.
Leçons : `vit-attention`, `vit-transformer-block`, `vit-vision-transformer`, `vit-after-vit` (ordre 47 à 50).
La version principale est en anglais (`lecon.yaml`), la traduction en français (`lecon.fr.yaml`) ; chaque
correction est faite dans les deux langues. Les corrections de la première passe
([lot H](2026-12-15-lot-h.md)) ne sont pas reprises.

## 1. Attention, on images (`vit-attention`)

### Ce qui tient

- Les calculs refaits sont justes : 224 / 16 = 14, 196 patchs, 14 + 6 = 20, 28² = 784, E de 589 824 poids,
  (2L + 1) = 21 après 10 couches, 196² = 38 416 ; scores 4, 2, 0 ; mise à l'échelle 2, 1, 0 ; softmax
  7,39 / 11,11 = 0,665, 0,245, 0,090 ; somme pondérée 6,65 − 0,90 = 5,75 et 2,45 ; 73 % puis 50 % dans
  l'exemple à deux régions ; 4 × (768² + 768) = 2 362 368.
- L'exemple suivi (l'oreille qui interroge l'autre oreille, l'œil et le ciel) est tenu du score à la somme
  pondérée, et la question du chapitre 2 est tranchée par le softmax (66,5 % pour l'autre oreille).

### Défauts corrigés, du plus gênant au moins gênant

1. **La question d'ouverture n'était jamais tranchée.** L'introduction demande comment garder chaque
   région séparée tout en comparant une oreille à l'autre ; la leçon se termine sur la forme de la sortie
   sans y revenir. **Correction** (carte « self-attention layer ») : « This answers the opening question.
   Each region keeps its own vector instead of being averaged with the others. Through the weights, the ear
   patch can still compare itself with the other ear. Telling the model where each patch lies comes in the
   next lesson. » (La dernière phrase évite de contredire le complément, qui rappelle que l'attention seule
   ignore la position.)
2. **« Here the sequence contains only these patches »** (carte « attention map ») : le lecteur ne connaît
   encore aucun autre élément de séquence et ne sait pas ce que la phrase exclut. Puis « each matrix row » :
   quelle matrice ? **Correction** : « only these 196 patches; the full ViT adds one more token, seen in
   the lesson “The Vision Transformer (ViT)” », et « After softmax, the weights form a 196 × 196 matrix. Each row… ».
3. **Les poids de la carte simulée semblaient être ceux de l'oreille.** La carte suit « the ear query » puis
   affiche 6 %, 2 % et 12 % sur les patchs 1, 14 et 15, loin de l'autre oreille : le lecteur cherche
   pourquoi. **Correction** : « …only three weights, invented to show where each one goes. »
4. **Un même objet changeait de nom.** Le complément de « multi-head attention » écrivait « headₕ »
   (« têteₕ » en français), la carte suivante « H₁ à H₁₂ ». **Correction** : « Hₕ = Attention(…) » et une
   ligne « Hₕ: the output of head h, used again in the next card ».
5. **« in the next step »** (carte « scaling ») : l'étape suivante, le softmax, n'est pas encore nommée.
   **Correction** : « …in the next step, softmax. »

### Points pour l'auteur

- Aucun nouveau.

### Images à signaler

- Aucune. `11-attention-map.webp` regardée : elle ne montre que l'ordre de lecture (cases 1, 14, 15), ce que
  dit maintenant le texte.

## 2. The transformer block (`vit-transformer-block`)

### Ce qui tient

- Calculs refaits : MLP 2 362 368 + 2 360 064 = 4 722 432 ; bloc 7 087 872 ; × 12 = 85 054 464 ; LayerNorm
  de (2, 4, 6, 8) puis γ = 2, β = 1 : (−1,68 ; 0,11 ; 1,89 ; 3,68) ; exemple [2, 6] et [5, 9] → [−1, 3] ;
  0,50 − 0,05 = 0,45 puis 0,55 ; 1 − 0,4 = 0,6 ; 196 × 768 = 150 528 ; 197 × 768 = 151 296.
- Les quatre chapitres posent chacun une question tranchée dans le chapitre (garder et compléter le vecteur,
  distinguer deux places).

### Défauts corrigés, du plus gênant au moins gênant

1. **La question du chapitre 3 n'était pas tranchée.** « At which step can other patches still change its
   value? » La carte montre les deux additions sans conclure. **Correction** (fin du second point de
   « transformer block ») : « So other patches can change this value only at the first +. »
2. **« Component by component: 0.5 + (−0.05) = 0.45. »** (carte « residual connection ») : les nombres
   viennent du complément replié ; sur la carte, on ne sait pas lequel est l'entrée et lequel la branche.
   **Correction** : « an input of 0.5 plus a branch output of −0.05 gives 0.45 ».
3. **Un vecteur de position employé avant d'être présenté.** Carte « permutation equivariance » : « Now keep
   a position vector at each slot » arrive avant la carte « position embedding ». **Correction** : « Now
   suppose each slot has its own position vector (next card). »
4. **« (of the classification vector) »** (complément de « pre-norm ») : le vecteur de classification
   n'existe pas encore dans cette leçon et la parenthèse coupe la phrase. **Correction** : « ViT applies one
   more LayerNorm after the last block, before the classification head (lesson…). » Le détail reste dans le
   complément de « stacking ».
5. **Connaissances supposées non dites** (règle du supérieur). **Correction** (introduction) : « This lesson
   assumes the previous one, “Attention, on images”. »

### Points pour l'auteur

- Aucun nouveau.

### Images à signaler

- `14-position-variants-detail.webp` : toujours à refaire (barres non proportionnelles, signalé au lot H).

## 3. The Vision Transformer (`vit-vision-transformer`)

### Ce qui tient

- Calculs refaits : 3 × 14 + 7 = 49 ; ½ × 0 + ¼ × 8 + ¼ × 4 = 3 et 1 ; 2 × 3 + 1 = 7 contre 5 ;
  742 656 ; 86 567 656 ; règle 12·L·D² (84,9 / 302,0 / 629,1 M) ; 197 / 50 ≈ 3,9 ; 84,15 − 80,73 = 3,42 ;
  577² = 332 929, × 8,6 ; 1,39 G contre 0,06 G et 4,08 G contre 0,51 G ; 18 / 8 = 2,25 ; 1,38 et
  2,97 points.
- La question d'ouverture (quel vecteur lit la tête ?) est tranchée par les cartes « class token » et
  « classification head » ; celle du chapitre 3 renvoie bien à DeiT, traité au chapitre 4.

### Défauts corrigés, du plus gênant au moins gênant

1. **« hard distillation »** (exemple « What if the teacher is wrong? ») : le terme n'est défini que dans
   le complément replié. **Correction** : « In hard distillation, the target is the teacher’s top class. »
2. **« to resize the positions »** (carte « inductive bias ») : le redimensionnement n'est expliqué qu'au
   chapitre 4. **Correction** : « …and, when the image size changes, to resize the position embeddings
   (chapter 4) ».

### Points pour l'auteur

- Aucun nouveau.

### Images à signaler

- Aucune.

## 4. After ViT (`vit-after-vit`)

### Ce qui tient

- Calculs refaits : 56² = 3 136 ; 3 136² = 9 834 496 contre 153 664 ; fusion [1, 0, 0, 0] → [1, 1] puis
  [1, −1] ; 12 / 16 = 75 % ; (1 + 4) / 2 = 2,5 ; 49 + 147 + 1 = 197 ; 0,9 × 8 + 0,1 × 10 = 8,2 ;
  2 + 3 = 5 contre 1 + 9 = 10 ; masques 17 et 5 pixels, boîtes 25 et 9.
- La question d'ouverture (où est chaque cône ?) est tranchée au dernier chapitre : le masque d'instance.

### Défauts corrigés, du plus gênant au moins gênant

1. **« Before returning to the crack in record 7… The team needs to count the cones »** (dernier
   chapitre) : rien dans la leçon ne présente la fiche 7 ni « l'équipe ». Elles viennent des leçons de
   vision (41 à 46) et reviennent à la leçon suivante ; le lecteur pouvait croire avoir manqué une carte.
   **Correction** : l'introduction de la leçon dit « On a road photographed by the road crew of the
   earlier vision lessons » (« l’équipe de voirie » en français) ; le chapitre commence par « The next
   lesson returns to the crack in record 7. First, look again… The road crew needs… ».
2. **Un objet changeait de nom (anglais).** Les leçons de vision présentent l’équipe comme « road crew » ou « field crew »
   (puis l’appellent souvent « the team ») ; ce chapitre disait « the team » sans l’avoir présentée. Remplacé par « crew » partout, titre du chapitre compris (« How many cones should the crew
   record? », même nombre de mots). Le français garde « l’équipe », comme les leçons de vision.
3. **La scène des cônes surgissait dans la carte DINO.** « Find the large cone A, the small cone B and the
   painted stripe C » : la carte précédente montrait un chien, et l'introduction ne parlait que de cônes
   en général. **Correction** : « Take the road scene from the introduction. »
4. **« In the cat example, a query came from a patch »** (carte DETR) : cette leçon a plusieurs exemples
   de chat (MAE) ; il s'agit de la leçon 1. **Correction** : « In the lesson “Attention, on images”, each
   query came from a patch. »
5. **« nearby stripes »** (carte MAE) : à côté des bandes peintes des cônes, on pouvait hésiter.
   **Correction** : « nearby fur stripes » (« rayures voisines du pelage »).

### Points pour l'auteur

- Toujours ouverts depuis le lot H, non tranchés ici : la comparaison Swin-S 49,3 (multi-échelle) contre
  DeiT-S 44,0 sur ADE20K.

### Images à signaler

- Aucune nouvelle.

## Vérification

`pnpm valider` avant et après : pour ces quatre leçons, aucune erreur ; seuls les deux avertissements de
longueur de titre déjà présents (dernier chapitre de `vit-after-vit`, dont le titre anglais dit maintenant
« crew »). L'unique erreur du validateur après la relecture concerne `automatiser-fabrication-modele`, une
leçon d'un autre lot, modifiée en parallèle.

## Vérification indépendante

Relecture des diffs des quatre leçons, calculs refaits, renvois contrôlés dans les leçons de vision.

Confirmé :

- Les corrections décrites existent dans `lecon.yaml` et `lecon.fr.yaml`, avec le même sens ; aucune image,
  aucun statut, aucun slug modifié.
- `vit-attention` : la carte suivant « multi-head attention » (« output projection ») emploie bien H₁ à H₁₂ ;
  la position est bien traitée à la leçon suivante (`vit-transformer-block`, chapitre « Where is each patch? »).
- `vit-transformer-block` : la carte qui suit « permutation equivariance » est bien « position embedding » ;
  la leçon précédente (ordre 47) est bien « Attention, on images » ; la conclusion « only at the first + » est
  juste (LayerNorm et MLP agissent jeton par jeton).
- `vit-vision-transformer` : « hard distillation » est correctement défini (cible = classe préférée du
  professeur) ; le redimensionnement des plongements de position est bien au chapitre 4.
- `vit-after-vit` : la fiche 7 (« record 7 ») et « l’équipe de voirie » / « road crew » viennent bien des leçons
  de vision (`vision-predictions`, ordre 41, et `vision-annotations`, ordre 42) ; la leçon suivante
  (`vision-generation-restauration`, ordre 51) revient bien à la fissure 7 (« trace crack 7 »). En anglais, les
  leçons de vision disent « road crew » ou « field crew » quand elles présentent l’équipe, puis souvent « the
  team » ; « crew » dans `vit-after-vit` est donc cohérent avec sa propre introduction et avec ces
  présentations. Le compte rendu a été précisé sur ce point.
- `pnpm valider` : 0 erreur ; pour ces leçons, seuls les deux avertissements anciens de longueur de titre
  (dernier chapitre de `vit-after-vit`).

Corrigé :

- `vit-attention` (carte « attention map », deux langues) : « seen in lesson 3 » / « vu à la leçon 3 »
  remplacé par le titre de la leçon (« The Vision Transformer (ViT) » / « Le Vision Transformer (ViT) ») :
  l’étudiant ne voit nulle part de numérotation 1 à 4 de ces leçons, et les autres renvois du cours citent
  le titre.
- `vit-after-vit/lecon.fr.yaml` (carte DETR) : « L’attention sur des images » écrit avec l’apostrophe droite,
  comme le titre de la leçon et les autres renvois du fichier.
