# Seconde relecture de lisibilité — lot 11

Date : 2026-12-17. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur.
Leçon : [lecon.yaml](../../contenu/superieur/data-sciences/metriques-ia/lecon.yaml) et
[lecon.en.yaml](../../contenu/superieur/data-sciences/metriques-ia/lecon.en.yaml), introduction et
chapitres 1 à 5 (de « Classification binaire » à « Segmentation et anomalies »). Rien n'a été modifié à
partir du chapitre 6 « Régression ».

Toutes les corrections sont faites dans les deux langues. Les deux fichiers restent alignés ligne à ligne
(7 828 lignes chacun, six de plus qu'avant : un paragraphe ajouté aux introductions des chapitres 2, 3 et 5).
La première passe ([lot I](2026-12-15-lot-i.md)) avait déjà vérifié les calculs : ils n'ont pas été remis en
cause et ne sont pas repris ici.

## Ce qui tient

- La question d'ouverture de la leçon (« Peut-on se fier à la liste pour organiser la tournée ? ») est
  tranchée par la question 2 du chapitre 1 : relire les alertes écarte le joint 07, mais les fissures 08 et 09
  ne se trouvent qu'en contrôlant aussi des photos sans alerte.
- Le chapitre 1 suit une seule tournée de vingt photos, avec la même matrice (6, 2, 1, 11) sur toutes les
  fiches et des numéros de photo qui permettent de refaire chaque rapport. C'est le meilleur chapitre du lot.
- Calculs refaits pour les phrases ajoutées : AUROC sur les scores 0,9 et 0,4 contre 0,7 et 0,2 (3 victoires sur
  4) ; MCC avec 10 fissures, 10 alertes dont 8 justes (TP 8, FP 2, FN 2, TN 8, chaque total 10) ; D-ECE
  30/50 = 60 % contre 90 % annoncés, 45/50 = 90 % ; ECE avec 80 et 20 photos (poids 0,8 et 0,2) ; AJI avec
  I = 16 et U = 20 ; AUPRO 0,05625 + 0,13125 = 0,1875, divisé par la limite de 30 % ; ASSD, le sens qui
  fournit deux fois plus de points pèse deux fois plus.

## Défauts corrigés, du plus gênant au moins gênant

### 1. Les fiches des chapitres 3 et 5 ne disent pas sur quoi elles portent

La consigne du lot demande que chaque fiche se comprenne seule. Beaucoup de cartes posent une question sur
« la fissure », « les deux profils » ou « les surfaces » sans dire de quoi il s'agit. La situation n'arrive que
dans le complément replié, voire seulement dans l'image.

- AUROC : « Combien de fois la fissure obtient-elle le score le plus élevé face à une route intacte ? » On ne
  sait pas qu'il y a deux fissures et deux routes, ni leurs scores. Ajouté : « Deux photos de fissure
  reçoivent les scores 0,9 et 0,4, deux photos de route intacte 0,7 et 0,2. »
- PR AUC : « Pour les deux notices aux rangs 1 et 3… » renvoie à la fiche précédente. Ajouté : la technicienne
  cherche deux notices parmi quatre documents.
- ECE : « Dans chaque groupe i… » Les groupes ne sont pas définis. Ajouté : un classifieur de photos affiche
  sa confiance ; ses réponses sont rangées en groupes de confiance, 80 photos vers 75 % et 20 vers 90 %.
- D-ECE : « (30 + 0)/2 = 15 points » sans dire d'où vient 30. Ajouté : à 90 % annoncés, 30 petits cadres sur
  50 sont corrects (30 points d'écart) et 45 grands sur 50 (aucun écart).
- Chapitre 5 : IoU du masque (le relevé et le logiciel marquent six pixels), Dice (« les mêmes masques »
  renvoyait à la fiche précédente), FWIoU (« passe de 0,60 à 0,84 » sans dire d'où vient 0,60), F1 par objet
  (le masque couvre exactement deux marquages, IoU 0,50 avec chacun), Cellpose (le logiciel n'était pas
  présenté), AJI (noyaux au microscope, I = 16 et U = 20), IoU des bords (étiquette carrée de 5 × 5 pixels),
  F1 des contours (rive d'un cours d'eau), NSD (pièce numérisée et modèle), Hausdorff (profil mesuré et
  profil attendu ; « aller » et « retour » expliqués), HD95 (A le profil mesuré, B le profil attendu, pointe de
  9 mm), ASSD (pièce et modèle), clDice (carte de canalisations), AUPRO (score d'anomalie par pixel, seuil de
  score, limite f de 30 %).

### 2. Les introductions des chapitres 2, 3 et 5 n'annoncent pas les changements de cas

Le chapitre 2 annonce un mécanicien et une photothèque. La première fiche revient pourtant aux photos de route
du chapitre 1, et la deuxième parle de bornes et de balises sur des photos de rue. Le chapitre 3 annonce des
photos de route, puis passe sans prévenir aux notices d'une technicienne, à une prévision de pluie et à des
panneaux. Le chapitre 5 annonce une photo de route, puis passe aux cellules, aux étiquettes, aux rives, aux
pièces usinées et aux canalisations.

**Correction** : un court paragraphe dans chaque introduction liste les cas. Exemple (chapitre 5) : « Les
premières fiches suivent les fissures et les marquages d'une route. Les suivantes changent de terrain quand la
mesure l'exige. Tu verras des cellules au microscope, le contour d'une étiquette ou d'une rive, la surface
d'une pièce usinée, un réseau de canalisations et les défauts d'une pièce inspectée. »

### 3. Chapitre 1 : sept noms pour trois rôles, et des « dossiers » jamais présentés

Le même service s'appelle « la voirie », « la commune », « la ville » et « le service ». La personne qui relit
les alertes est « l'agente », « la responsable » ou « le chef d'équipe ». Ceux qui établissent la vérité sont
« le contrôle de terrain », « l'équipe de terrain » ou « les contrôleurs ». Le mot « dossier » (sept fiches,
indices compris) n'est jamais défini.

**Correction** : l'introduction du chapitre pose les trois rôles. « Les contrôleurs de terrain ont relevé, de
leur côté, si elle est fissurée. […] Chaque alerte ouvre un dossier, que l'agente de la voirie relit avant
d'envoyer une équipe sur place. » Les fiches emploient ensuite « la voirie », « l'agente » et « les
contrôleurs de terrain ». En anglais : « the roads department », « the inspector », « the field surveyors »
(au lieu de « town », « service », « crew », « supervisor », « crew leader », « reviewers »).

### 4. Chapitre 3 : « défauts » et « photos saines » à côté de « fissures » et « routes intactes »

Les fiches R@P, P@R et TPR@FPR étudient les mêmes réglages sur des photos de route. La première parle de
fissures, les deux suivantes de « défauts » et de « photos saines ». Le lecteur peut croire à une autre
situation. **Correction** : « fissures » et « photos intactes » ou « routes intactes » partout, questions de
fin de chapitre comprises (« defects » devient « cracks » en anglais).

### 5. Réglages A, B et C sans présentation dans la fiche

R@P, P@R et TPR@FPR écrivaient « Garde les réglages dont… ». Seule l'introduction du chapitre disait qu'il
s'agit de seuils. **Correction** : « Parmi les trois réglages du seuil, A, B et C, garde ceux dont… ». Dans
l'introduction : « les trois réglages du seuil, A, B et C ».

### 6. Kappa, MCC, top 3 et Hamming : la situation manque à la carte

- Kappa : « Deux personnes s'accordent sur 80 photos sur 100. » Le dessin appelle les avis A et B. Ajouté :
  « Deux personnes, A et B, classent les mêmes 100 photos de route comme fissurées ou intactes. »
- MCC : la carte commençait par une propriété (« vaut 1… et −1… ») sans question, puis « Chaque total vaut
  10 » sans le lot. Ajouté : « Comment résumer les quatre cases de la matrice en un seul nombre ? » et « Sur
  20 photos, dont 10 fissures, le détecteur émet 10 alertes, dont 8 justes. »
- Top 3 : « Compte les photos H₃… » alors qu'aucune photo n'a été mentionnée. Ajouté : « Un mécanicien
  photographie une pièce usée. » « bonne classe » devient « bonne pièce ».
- Hamming : « Sur quatre cases… » Ajouté : « une par étiquette possible (chat, vélo, voiture, arbre) ».

### 7. Macro-F₁ : « la catégorie rare » sans dire laquelle

L'effectif (90 bornes, 10 balises) n'arrive qu'à la fiche suivante. **Correction** : « le service recense les
bornes A et les balises B, bien plus rares. Comment donner autant de poids aux balises ? » « la moyenne des C
scores » devient « Calcule un F₁ pour chacune des C catégories ».

### 8. SQ : la segmentation panoptique employée avant d'être définie

La carte disait « les régions ne se chevauchent pas dans une même carte […] entre les deux cartes ». La
définition (chaque pixel reçoit une classe, chaque marquage est distingué) n'était que dans le complément.
**Correction** : définition déplacée dans la carte ; « les deux cartes » devient « la carte de référence et la
carte prédite ». Dans le complément, « la moyenne des contours appariés » devient « la moyenne des IoU ».

### 9. Exercices ambigus

- VPN : « Une fissure oubliée quitte la file sans alerte. » Le mot « file » désigne ailleurs les alertes.
  Devient : « Une fissure oubliée déclenche finalement une alerte. »
- ASSD : « si l'aller fournit deux fois plus de points », alors que « aller » n'est pas défini dans cette
  fiche. Devient : « La pièce fournit deux fois plus de points que le modèle. Quel sens pèse le plus ? »,
  choix « De la pièce vers le modèle » et « Du modèle vers la pièce ».

### 10. AP sur 101 points : « Sinon, compte 0 »

« Sinon » ne dit pas dans quel cas. Devient : « Si ce rappel n'est jamais atteint, compte 0. »

### 11. Retouches mineures

- Précision, FDR : « La file » devient « La file des alertes » ; « Une file vide exige… » devient « Sans
  aucune alerte, il faut préciser la convention retenue » ; « referme seulement celui de la photo 07 » devient
  « classe sans suite » (« dismisses »).
- TPR@FPR : « répondrait à une autre question » précise laquelle, « celle de la part de fausses alertes ».
- Exactitude équilibrée : « L'équipe manquerait toujours chaque fissure » parlait de la règle. Devient « La
  règle ».
- MCE : « L'erreur moyenne de 8 points sur toute la collection » devient « L'écart moyen de 8 points sur les
  100 photos ».
- Chapitre 4 : « Le service » et « une équipe » deviennent « l'équipe d'inventaire », comme dans
  l'introduction (« The inventory team » en anglais).

## Points pour l'auteur

1. **Flouter des panneaux** (chapitre 4, AP des masques et question 3) : la raison de flouter un panneau de
   signalisation n'est pas dite. Le lecteur peut s'en étonner, car on floute d'habitude des visages ou des
   plaques. Faut-il garder ce cas, le justifier (panneau privé, publicité) ou choisir un autre objet à
   détourer ? Je n'ai rien changé.
2. **Questions laissées ouvertes par le lot I** : synonymes français dans les listes `synonymes` de la version
   anglaise ; lettre C pour les pixels bien classés puis pour le nombre de classes au chapitre 5. Pas
   tranchées ici.
3. **Le mot « équipe » au chapitre 5** : « L'équipe reçoit deux rapports » (Dice) et « Une équipe facture la
   remise en peinture » (F1 par objet) désignent deux groupes différents, chacun dans sa fiche. Je les ai
   laissés, car chaque fiche les présente.

## Images à signaler

Aucune. Les textes alternatifs des images touchées par les corrections (kappa, MCC, top 3, Hamming, AUROC,
ECE, D-ECE, HD95, AUPRO) concordent avec les phrases ajoutées : avis A et B, matrice 8, 2, 2, 8, rangs 3, 1,
4, 2, quatre étiquettes, scores 0,9, 0,7, 0,4 et 0,2, groupes de 80 et 20 photos, 30 et 45 cadres sur 50,
A profil mesuré et B profil attendu, points (0,15 ; 0,75) et (0,30 ; 1).

## Contrôle

`pnpm valider` : 158 leçons, 0 erreur. Pour `metriques-ia`, seulement l'avertissement déjà présent sur la
longueur du titre, comme avant les corrections. Les deux fichiers YAML se chargent et restent alignés ligne
à ligne.

## Vérification

Vérification indépendante du diff des deux fichiers, introduction et chapitres 1 à 5.

### Confirmé

- Calculs des phrases ajoutées refaits : AUROC 3 victoires sur 4 (0,9 > 0,7 et 0,2 ; 0,4 > 0,2 seulement) ;
  MCC (8 × 8 − 2 × 2)/√(10⁴) = 0,60 avec 10 fissures et 10 alertes dont 8 justes ; ECE 0,8 × 5 + 0,2 × 20 = 8,
  cohérent avec 56/80 et 14/20 du complément ; D-ECE 30/50 = 60 % (30 points sous 90 %), 45/50 = 90 %, moyenne
  15 ; mIoU (0,90 + 0,30)/2 = 0,60 ; F1 par objet, masque double de deux marquages égaux, IoU 0,50 avec chacun ;
  AJI 16/(20 + 5) = 0,64 ; AUPRO 0,15 × 0,75/2 + 0,15 × 1,75/2 = 0,1875, divisé par 0,30 = 0,625 ; PR AUC
  ½ + 7/24 avec les notices aux rangs 1 et 3 sur quatre documents.
- Les situations ajoutées aux cartes concordent avec les images et les compléments (kappa, MCC, top 3, Hamming,
  AUROC, ECE, D-ECE, IoU, Hausdorff et HD95 avec A profil mesuré et B profil attendu, ASSD pièce et modèle,
  AUPRO avec les points (0,15 ; 0,75) et (0,30 ; 1)).
- « Fissures » et « photos intactes » ou « routes intactes » au chapitre 3, questions comprises, dans les
  deux langues. Plus aucun « défaut » ni « photo saine » dans ce chapitre.
- Fichiers alignés ligne à ligne (7 828 lignes chacun). Aucune image, aucun statut, aucun slug touché ; rien
  modifié à partir du chapitre 6.

### Corrigé

- Chapitre 1, rôles encore mélangés : FPR, « confirmées par le contrôle de terrain » devient « par les
  contrôleurs de terrain » (« field surveyors ») ; F₀,₅, « un spécialiste » devient « l’agente »
  (« the inspector ») ; en anglais, rappel « The team would have to check » devient « The inspector » et VPN
  « Can the team trust » devient « Can the roads department trust ».
- Chapitre 2, anglais : macro-F₁, « The team wants a better inventory of markers » devient « The service »,
  comme dans la carte et le français.
- Chapitre 3, anglais : l’introduction parle désormais du département, mais R@P, P@R et TPR@FPR gardaient
  « the crew » pour celui qui fixe les limites. Devient « the department ». « Inspectors check 100… »
  devient « The check covers 100… », pour ne pas confondre avec l’agente du chapitre 1 (« the inspector »).
- Chapitre 4 : « Un agent » (IoU des cadres) et « Les agents » (AP75) deviennent « Un membre de l’équipe
  d’inventaire » et « Les membres de l’équipe », pour éviter la confusion avec l’agente du chapitre 1 ;
  question 3, « L’équipe » devient « L’équipe d’inventaire ». En anglais, « An inspector », « Inspectors »
  et « the crew » (IoU des cadres, AP50, question 3) suivent la même règle (« inventory team »).

`pnpm valider` après vérification : 158 leçons, 0 erreur ; pour `metriques-ia`, seulement l’avertissement
ancien sur la longueur du titre.
