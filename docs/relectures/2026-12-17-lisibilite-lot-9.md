# Seconde relecture de lisibilité — lot 9, vision (fin du parcours)

Date : 2026-12-17. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md),
selon le [plan de la seconde passe](../superpowers/plans/2026-12-17-relecture-lisibilite-superieur.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur.

Leçons : `vision-generation-restauration`, `vision-detection-segmentation`, `vision-evaluation`,
`vision-suivi-video`, `vision-camera-carte`, `vision-profondeur-3d` et `controle-visuel-incremental` (publiée,
statut et TP inchangés). Chaque correction est faite dans `lecon.yaml` et reportée dans `lecon.en.yaml`, sans
changement de chapitre, de carte, d’image ni de statut. Les corrections de la première passe
([lot G](2026-12-15-lot-g.md)) n’ont pas été refaites.

`pnpm valider` : 0 erreur, 617 avertissements, comme avant. Les avertissements de ces leçons (longueur de titres)
sont identiques à l’état de départ.

## Générer et restaurer une image (`vision-generation-restauration`)

**Ce qui tient** : calculs refaits. Moyennes 480 ÷ 4 = 120 ; 0,8 × 0,2 + 0,6 × 0,5 = 0,46 ; (0,5 − 0,4)² = 0,01 ;
(0,46 − 0,24) ÷ 0,8 × 200 = 55, puis 40 et 25 ; pas DDIM 0,264 + 0,112 = 0,376 et 0,96² + 0,28² = 1 ;
erreurs moyennes 6,4 et 160.

**Défauts corrigés, du plus gênant au moins gênant** :

1. Introduction du chapitre 2 : « Pour entraîner le réseau, on dispose de photos nettes. On les dégrade
   volontairement. » La leçon s’ouvre sur une miniature à agrandir. Le lecteur ne sait pas pourquoi on se met à
   ajouter du bruit, ni de quel réseau il s’agit. Le mot « diffusion » n’apparaît qu’au mot-clé suivant.
   **Correction** : « Les modèles génératifs étudiés ici sont des modèles de diffusion. Leur réseau apprend à
   retirer d’une image un bruit qu’on y a ajouté. Pour l’entraîner… »
2. Carte « échantillonnage » : « Reprenons la valeur 0,46 de notre exemple. On a estimé le signal propre à
   0,275… » L’introduction du chapitre vient de dire qu’on génère à partir d’un bruit pur, sans pixel propre.
   Le lecteur doit deviner pourquoi l’exemple d’entraînement sert ici. **Correction** : « Supposons que la
   génération arrive à 0,46 sur ce pixel, à l’étape où le signal pèse 0,8. Le réseau estime le bruit à 0,4, comme
   dans notre exemple. Le signal propre estimé vaut donc 0,275. »
3. Carte « fidélité de la restauration » : la question d’ouverture (« Peut-elle se fier à un agrandissement… ? »)
   n’était tranchée qu’implicitement. **Correction** : ajout de « L’agrandissement ne lui sert pas à tracer le
   contour. »

**Points pour l’auteur** : aucun.

**Images à signaler** : aucune.

## Détecter et segmenter plusieurs objets (`vision-detection-segmentation`)

**Ce qui tient** : 42 − 12 = 30, 28 − 8 = 20, 600 pixels ; IoU 12 ÷ 20 = 0,60 ; appariements 3, 13, au moins 9
(8 + 1), puis 10 contre 4 ; logits ±2 et scores 0,88 et 0,12 ; IoU de masque 4 ÷ 16 = 0,25 ; Dice 8,04 ÷ 9,96 ≈
0,81 ; pertes 0,27 et 0,07 ; réponse de Dice nulle pour une prédiction parfaite.

**Défauts corrigés** :

1. Carte « score par pixel » : « Comparons son vecteur (1, −1) aux vecteurs de deux pixels ». Le texte visible
   n’a jamais dit que chaque pixel reçoit un vecteur. Seul le complément replié l’expliquait. **Correction** :
   « Le réseau calcule aussi un vecteur pour chaque pixel de l’image. Comparons le vecteur de la requête… »
2. Carte « boîte englobante » : « une classe, un score et quatre coordonnées ». Le score sert plus loin de seuil
   (0,50) sans avoir été décrit. **Correction** : « un score de confiance entre 0 et 1 ».

**Points pour l’auteur** : aucun.

**Images à signaler** : aucune.

## Mesurer la qualité d’une prédiction visuelle (`vision-evaluation`)

**Ce qui tient** : IoU 2 ÷ 6 ; 70 ÷ 100 = 0,70 ; appariement glouton ; précision 2/4 puis 2/3 ; rappel 2/3 ;
AP (34 + 22) ÷ 101 = 56/101 et 67/101 après réordonnancement ; calibration 4 au lieu de 2 et 6 au lieu de 8 ;
écart 0,20 ; rappels 86 %, 90 %, 50 % et projection 70 %.

**Défauts corrigés** :

1. Exemple « Pourquoi modifier l’ordre des alertes ? » : « La précision interpolée vaut alors 1… ». Ce nom
   n’apparaissait que dans le complément replié de la carte AP. **Correction** : la carte AP nomme la valeur lue
   (« C’est la précision interpolée. »).
2. Introduction du chapitre 2 : « L’équipe peut vérifier au maximum trois alertes. » Par image, par jour ? Le
   lecteur doit deviner l’unité. **Correction** : « Sur cette image, l’équipe peut vérifier… »

**Points pour l’auteur** : aucun.

**Images à signaler** : aucune.

## Suivre un défaut dans une vidéo (`vision-suivi-video`)

**Ce qui tient** : erreurs du flux 7, 0, 7 ; prévisions 18 et 38, puis 24, 44, 29 et 49 ; coûts 2 contre 40 ;
cas glouton 1 et 5 contre 2 et 2 ; 3 + 4 = 7 liens. La question de la première passe sur le pas de 4 à 5 pixels
est déjà réglée par la carte « occultation » (« Depuis t1, chaque centre a avancé de 5 pixels »).

**Défauts corrigés** :

1. « Équipe » désignait deux groupes. Dans l’introduction et la carte « changement d’identité », c’est l’équipe
   qui se rend sur la route (« l’équipe reviendra plusieurs fois au même endroit »). Ailleurs, c’est l’équipe qui
   règle le suivi (« L’équipe retient ce réglage »). L’exemple « Deux fiches » mêlait les deux (« l’équipe voit
   une fissure puis un trou. Elle doit corriger les liens avant de partir »). **Correction** : « l’équipe de
   terrain » pour les personnes qui se déplacent (résumé, introduction, carte, exemple), « l’équipe » pour les
   autres. L’anglais distinguait déjà « crew » et « team », sauf dans deux phrases, harmonisées en « field crew ».
2. Trois noms pour le même objet : « fiche », « piste » et « dossier ». Le lecteur ne savait pas que la piste 7
   alimente la fiche 7, et l’introduction du chapitre 3 parlait de « dossiers ». **Correction** : « fiche
   d’intervention » au premier emploi ; carte « piste » : « Chaque piste porte le numéro de la fiche de son
   défaut. » ; « Quelles fiches recevra l’équipe de terrain ? ».
3. Exemple « Deux fiches, mais pour quels défauts ? » : le nid-de-poule 9 devenait « le trou 9 ».
   **Correction** : « nid-de-poule » dans les phrases et dans l’`alt` français.

**Points pour l’auteur** : la question de la première passe (une roue dans `vision-predictions`, une chaussure
ici) reste ouverte.

**Images à signaler** : aucune (`cas-fiches-inversees` regardée : pictogrammes et numéros conformes au texte).

## De la caméra à la carte (`vision-camera-carte`)

**Ce qui tient** : arctan(70 ÷ 800) ≈ 5° ; 1,50 ÷ tan 10° ≈ 8,51 m, ÷ tan 5° ≈ 17,15 m, ÷ tan 8° ≈ 10,67 m ;
balise à 8 m ; arctan(1,50 ÷ 5,60) ≈ 15° ; retard 1 ÷ 5 = 2 ÷ 10 = 0,20 s ; écarts 2,12 m et 0,04 m.

**Défauts corrigés** :

1. « Repère » avait deux sens. Au chapitre 1, c’est un système d’axes (« repère de la caméra », « changement de
   repère »). Au chapitre 2, c’est un objet posé sur la route (« un repère dont elle connaît la position »,
   « le repère au sol se trouve à 5,60 m »). L’exemple « Quel repère est le plus loin ? » mêlait déjà les deux
   au milieu du chapitre 1. **Correction** : « marque au sol » pour l’objet (exemple, introduction du chapitre 2,
   cartes « biais de tangage » et « contrôle de bout en bout », réponse finale, `alt` de `camera-map`) ;
   « repère » reste réservé aux axes. Le complément de « point d’ancrage » disait aussi « ce repère » pour le
   point choisi : remplacé par « ce point d’ancrage ». En anglais, la même marque s’appelait « landmark »,
   « marker », « calibration marker » et « ground marker » : unifiée en « ground mark » (« marker » reste la
   balise de 75 cm).
2. Carte « contrôle de bout en bout » : « Le logiciel indique 13° pour ce même repère. » Le lecteur doit
   retrouver seul d’où vient 13°, et l’introduction du chapitre (« La carte le place trop loin ») ne chiffrait
   jamais l’écart. **Correction** : « …car il part du tangage enregistré de 3°. Il la place donc à 1,50 ÷
   tan(13°) ≈ 6,50 m. » Calcul refait : 1,50 ÷ 0,2309 ≈ 6,50 m, au lieu de 5,60 m.

**Points pour l’auteur** : aucun.

**Images à signaler** : aucune.

## Mesurer un creux avec deux caméras (`vision-profondeur-3d`)

**Ce qui tient** : SAD 1 et 9, puis 0 et 14 ; disparités 160 et 150 ; Z = 1,50 m et 1,60 m ; décalages +60 et
−90 ; X = Y = 0,08 m ; base de 10 cm et disparité 75 ; intervalle de 8 à 12 cm (240/151 − 240/159 et
240/149 − 240/161) ; sensibilité 0,0107 m par pixel, 1,1 cm et 4,2 cm ; largeur projetée de 160 px ; jauge
9,3 cm.

**Défaut corrigé** :

1. Introduction du chapitre 3 : « une petite erreur de lecture peut changer la décision ». Plus loin, la
   « lecture » est celle de la jauge (« la lecture est de 9,5 cm »). Le lecteur peut croire qu’on parle déjà de
   la mesure sur place. **Correction** : « une erreur d’un pixel sur les disparités ».

**Points pour l’auteur** : aucun.

**Images à signaler** : aucune.

## Apprendre les défauts visuels avec l’équipe qualité (`controle-visuel-incremental`, publiée)

**Ce qui tient** : 24 vues ; distances 2 et 1 ; 0,10 ; 3 et √(0,1² + 3²) ≈ 3,00 ; 0,2 ; tableau de P5 (5,00,
4,24, 3,61, 3,55, 4,00 et 3,90) ; 3 − 2,6 = 0,4 < 0,60 ; rappel 7/8 et précision 7/10 ; délais 110 et 95 ms.

**Défauts corrigés** (corrections minimales, statut inchangé) :

1. Carte « révision de pièce » et son exemple : la même mémoire s’appelait « mémoire d’origine », « première
   version » et, sur le schéma, « v1 » ; l’autre « copie », « nouvelle mémoire » et « v2 ». **Correction** : les
   noms v1 et v2 sont donnés dès la première phrase (« Le responsable garde la mémoire d’origine, v1. Il en fait
   une copie, v2… ») puis repris dans la carte et l’exemple.
2. Carte « sous-ensemble représentatif » : A et B apparaissent sans avoir été présentés. **Correction** : « Ici,
   il garde deux vecteurs conformes, A et B. »
3. Carte « décision du responsable qualité » : « Le poste en signale 7 et en manque 1 », puis « Parmi les 10
   pièces signalées ». Le lecteur doit déduire d’où viennent les 3 autres. **Correction** : « Il signale aussi
   3 pièces conformes. »
4. Même carte : « 95 % des ordres de tri » alors que l’ordre de tri n’a jamais été présenté. **Correction** :
   « Pour écarter une pièce signalée, le poste envoie un ordre de tri. »

**Points pour l’auteur** (repris de la première passe, non tranchés) : le mot-clé « révision de pièce » ; les
crédits `licence: Schéma du cours` ; le chiffre de 99,6 % du tableau 4 de PatchCore. À noter aussi : dans
l’exemple du chapitre 2, A et B sont des rondelles, alors qu’au chapitre 3 ce sont des vecteurs conformes. Les
deux usages sont séparés par un chapitre et n’ont pas été modifiés.

**Images à signaler** : aucune.

## Vérification

Relecture indépendante du diff des sept leçons, français et anglais.

**Confirmé** :

- `vision-camera-carte` : calculs refaits. tan 13° ≈ 0,2309, donc 1,50 ÷ tan 13° ≈ 6,50 m ; arctan(1,50 ÷ 5,60)
  ≈ 14,99°, soit 15° ; 13° = 3° + 10° (tangage enregistré plus angle du pixel), cohérent avec la carte
  « biais de tangage » (8° au lieu de 10°). 6,50 m > 5,60 m : la carte place bien la marque « trop loin ».
  « Marque au sol » / « ground mark » est appliqué à chaque emploi de l’objet (exemple, introduction du
  chapitre 2, deux cartes, réponse finale, `alt`) ; « repère » ne désigne plus que des axes ; « marker » ne
  désigne plus que la balise de 75 cm. Les schémas `camera-map` et `cas-deux-reperes` ne portent aucun nom pour
  cet objet : rien à reprendre.
- `vision-suivi-video` : « équipe de terrain » / « field crew » pour les personnes qui se déplacent, comme dans
  `vision-camera-carte` ; « team » / « l’équipe » pour celle qui règle le suivi. Les autres leçons de vision
  emploient « crew » sans distinction de deux équipes : pas de conflit. Plus aucun « dossier » ni « trou ».
- `vision-generation-restauration` : (0,46 − 0,6 × 0,4) ÷ 0,8 = 0,275 ; 0,96 × 0,275 + 0,28 × 0,4 = 0,376.
- `vision-detection-segmentation`, `vision-evaluation`, `vision-profondeur-3d` : ajouts exacts, alignés entre
  les deux langues.
- `controle-visuel-incremental` : v1 et v2 concordent avec `figure-7` et `cas-rayure-masquee` ; 7 + 3 = 10
  pièces signalées ; corrections minimales, statut et TP inchangés.
- Aucune image, aucun statut ni slug modifié. `pnpm valider` : 0 erreur, 617 avertissements, comme avant.

**Corrigé** :

- `vision-generation-restauration`, carte « échantillonnage » : le poids du bruit manquait pour retrouver 0,275.
  « à l’étape où le signal pèse 0,8 et le bruit 0,6 » ; en anglais « and the noise weight 0.6 ».
