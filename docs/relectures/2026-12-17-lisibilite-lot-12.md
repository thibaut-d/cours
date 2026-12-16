# Seconde relecture de lisibilité — lot 12

Date : 2026-12-17. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur.
Leçon : [lecon.yaml](../../contenu/superieur/data-sciences/metriques-ia/lecon.yaml) et
[lecon.en.yaml](../../contenu/superieur/data-sciences/metriques-ia/lecon.en.yaml), chapitres 6 à 12 (de
« Régression · mesurer l'erreur de prévision » à « Vision 3D et trajectoires »). Rien n'a été modifié avant
le chapitre 6 ni à partir du chapitre 13 « Qualité et génération d'images ».

Toutes les corrections sont faites dans les deux langues. Les deux fichiers restent alignés ligne à ligne
(7 840 lignes chacun, douze de plus qu'avant : un paragraphe ajouté aux introductions des chapitres 6, 7, 9,
10 et 12, et un paragraphe au complément de la RMSE). La première passe ([lot J](2026-12-15-lot-j.md)) avait
déjà vérifié toutes les formules : elles ne sont pas reprises ici. Le travail suit le [lot 11](2026-12-17-lisibilite-lot-11.md) :
donner la situation de chaque fiche dans le texte visible de la carte, annoncer les changements de cas dans
l'introduction du chapitre, garder un seul nom par objet.

## Ce qui tient

- Les calculs, les exercices et les questions de fin de chapitre (refaits par le lot J, contrôlés de nouveau
  pour les chiffres ajoutés).
- Le chapitre 8 « Analyse de survie » suit un seul atelier et une seule notion de censure ; seules deux cartes
  manquaient de situation.
- Le chapitre 11 « Estimation de pose » garde le même bras (épaule, coude, poignet) d'une fiche à l'autre.
- Chiffres ajoutés, recalculés : marquages de 10, 20 et 30 m annoncés 11, 18 et 36 m (écarts 1, 2, 6 ; 9/3 = 3 m) ;
  colis 12 pour 10 et 110 pour 100 (2/10 et 10/100, puis 12/110) ; quantile 90 %, 0,10 × 4 = 0,4 ; fourchettes 8 à
  12 et 7 à 13 (largeurs 4 et 6) ; risques 0,9 et 0,4 contre 0,7 et 0,2 (3 duels gagnés sur 4) ; MAP avec un
  document utile au rang 1 puis au rang 2 (AP 1 et 0,5) ; MAR, cinq sources utiles, 4 et 2 retrouvées (80 % et
  40 %) ; MOTA sur 50 présences ; AssA, 6 images communes, 2 perdues, 2 sur une autre voiture (6/10) ; PCK, 8, 3 et
  1 px pour un rayon de 4 px ; MPJPE 15 + 10 + 20 = 45 mm ; cubes de 2 m (8 m³), 1 m trop haut, 4 m³ communs ;
  SILog, 1, 2, 4 m annoncés 2, 4, 8 m ; EPE (2, 1) contre (5, 5), écarts 3 et 4 px ; Fl-all 50 contre 55 px ; RPE 10
  contre 11 m. Tous concordent avec les textes alternatifs des images.

## Défauts corrigés, du plus gênant au moins gênant

### 1. Des fiches qui ne disent pas sur quoi elles portent

Comme aux chapitres 1 à 5, beaucoup de cartes donnent un résultat sans la situation ni les données. Le lecteur
doit ouvrir le complément ou deviner l'image.

- Chapitre 6 : MAE (« Les écarts de 1, 2 et 6 m » sans les marquages ; ajouté les longueurs réelles et
  annoncées), MedAE, MSE, RMSE (rappel des trois marquages), R² (« 1 − 25/100 » : ajouté S = 25 et T = 100),
  variance expliquée (« Le capteur » jamais présenté : « Un capteur mesure la hauteur de pièces usinées » ;
  Vₑ = 5 et Vᵧ = 20), D² (« si le coût d'une erreur change » sans cas ; ajouté le dépôt et D = 10, D₀ = 40),
  MAPE (volumes du lundi et du mardi), sMAPE (le modèle prévoit les passagers d'une ligne), WAPE (les deux jours
  du dépôt), MSLE (un kiosque), RMSLE (une agence de location), Poisson (un compteur de cyclistes), Gamma (un
  atelier), Tweedie (« Pour 4 et 2 » devient « Pour y = 4 et μ = 2 »).
- Chapitre 7 : MASE (« ce dépôt »), perte quantile (« Le loueur » et « son quantile » non présentés : « Un
  loueur de vélos » ; le quantile 90 % défini comme la valeur que la demande ne dépasse qu'un jour sur dix),
  couverture et largeur (fourchettes du dépôt, 8 à 12 et 7 à 13), Winkler, CRPS (« Le magasin » et le mot
  « tirage » non définis : « Un magasin de pièces détachées » ; « Un tirage est une quantité tirée au hasard
  selon cette prévision »).
- Chapitre 8 : IBS (ce que le modèle annonce, scores 0,10 en a et 0,20 en b), AUC dépendante du temps (« Ici,
  3/4 » sans les quatre risques).
- Chapitre 9 : rappel à k, taux de réussite (« Au rang 3 sur 5, la notice suffit » sans recherche), MAP (« (1 +
  0,50)/2 » sans dire d'où viennent les AP), MAR, DCG et NDCG (notes 1 et 3 des deux guides), Spearman et
  Kendall (les deux classements A, B, C et A, C, B).
- Chapitre 10 : MOTA (oubli et ajout définis, vidéo de 50 présences), MOTP et LocA (deux voitures appariées),
  HOTA (Dα et Aα nommés DetA et AssA et chiffrés), DetA (la séquence de neuf présences passait du complément à
  la carte), AssA (la piste qui garde le bon numéro six images), changements d'identité, J&F (« Le détourage »
  de quoi ? un cycliste ; J = 0,80 et F = 0,60), AP vidéo (le cycliste sur deux images, seuils de 0,50 à 0,95).
- Chapitre 11 : PCK (distances 8, 3 et 1 px), PCKh (le coefficient 0,5 et le poignet seul évalué), OKS
  (l'échelle effective), MPJPE (15, 10 et 20 mm), PA-MPJPE (pose de bonne forme tournée d'un quart de tour).
- Chapitre 12 : NDS (voiture autonome, nom des cinq qualités), AP 3D et BEV (les deux cubes), ADE, FDE, minADE,
  minFDE (trajets A, B, C), taux de scènes manquées (« scène » défini), Chamfer et F1 3D (le scanner), AbsRel,
  SILog et δ (la caméra et ses profondeurs), EPE et Fl-all (déplacements réels et prévus), ATE (la voiture
  d'inspection, extrait de trois instants), RPE (odométrie, 10 m contre 11 m).

### 2. Des introductions qui n'annoncent pas les changements de cas

Le chapitre 6 annonce trois marquages, puis passe sans prévenir à des pièces usinées, des colis, des
passagers, un kiosque, une agence, des cyclistes et des opérations d'atelier. Le chapitre 7 annonce un dépôt,
puis parle de vélos et de pièces détachées. Le chapitre 9 annonce un technicien, puis classe des trajets. Le
chapitre 10 annonce des voitures, puis détoure un cycliste. Le chapitre 12 annonce une palette, puis enchaîne
voiture autonome, trajets, scanner, profondeur, flot optique et voiture d'inspection.

**Correction** : un court paragraphe dans chacune de ces cinq introductions liste les cas. Exemple (chapitre
7) : « La plupart des fiches suivent ce dépôt. Deux changent de terrain : un loueur de vélos pour la perte
quantile et un magasin de pièces détachées pour le CRPS. »

### 3. Chapitre 9 : cinq personnages et trois noms pour la même recherche

L'introduction présente « un technicien » qui cherche une notice. Les compléments parlent ensuite d'un
« bibliothécaire » (P@k), du « service » et du « lecteur » (taux de réussite), d'« une technicienne » qui ouvre
des « procédures » (MRR), d'une « lectrice » (MRR, DCG). Les mêmes documents notés s'appellent « tutoriel » et
« guide » dans la même carte. La requête devient « demande » ou « question » (MAP, MAR). Deux classements
identiques sont dus à « deux experts » (Spearman) puis à « deux équipes » (Kendall).

**Correction** : « le technicien » partout, « notice » pour les résultats de recherche, « guide de réparation »
pour les documents notés (DCG, NDCG, question 3), « requête » partout, « deux experts » dans les deux fiches de
corrélation (texte alternatif de Kendall compris ; l'image ne nomme personne). En anglais : « the technician »
(« he », comme le masculin français), « manual », « repair guide », « query », « experts ».

### 4. Questions d'ouverture laissées sans réponse

- Chapitre 6 : « faut-il connaître la retouche moyenne ou repérer d'abord le plus grand écart ? » Aucune carte
  ne conclut. Ajouté au complément de la RMSE : « Pour le chantier, la MAE de 3 m donne la retouche moyenne.
  L'écart entre la RMSE de 3,70 m et la MAE signale une grande erreur à vérifier d'abord, ici celle de 6 m. »
- Chapitre 7 : « combien de place garder si la demande dépasse la prévision ? » Ajouté à la réponse de la
  question 2 : « Le dépôt garde alors de la place jusqu'à la borne haute de sa fourchette. »
- Chapitre 11 : « la position 3D prévue pour ce poignet est-elle aussi proche de sa position mesurée ? » Ajouté
  au complément de la MPJPE : le poignet est l'articulation la plus éloignée, alors qu'il peut paraître bien
  placé sur la photo ; un bon placement dans l'image ne garantit donc pas la position 3D.

### 5. Chapitre 6 : un objet qui change de nom et des mots d'un autre cas

- Biais moyen : « trois bandes » pour les marquages de l'introduction. Devient « trois marquages » (« markings »
  au lieu de « strips »).
- MSE : « Le service veut détecter… » sans service présenté. Devient « Le responsable du chantier ».
- WAPE : « dimensionner les retouches » parlait du chantier de marquage alors que la fiche porte sur des colis.
  Devient « mesurer ses erreurs sur tout le volume traité ». « Livrés » devient « expédiés », comme dans la MAPE
  et la question 2.
- D² : la situation du dépôt passe du complément à la carte ; le complément ne la répète plus.

### 6. Chapitre 7 : « commandes » et « colis »

La fiche de Winkler et la question 2 parlent de commandes, les autres fiches de colis. **Correction** :
l'introduction précise « ses colis, un par commande » ; la carte de Winkler dit « le dépôt prévoit de 8 à 12
commandes et en reçoit 14 ».

### 7. Retouches mineures

- Tweedie : « Sur un banc d'essai, commence par vérifier le réglage de la mesure » ne disait pas quoi
  vérifier. Devient « Pour vérifier ton calcul, commence par la puissance zéro. »
- MAP : « La première arrive en tête et la seconde après un lien inutile » (deux réponses ou deux requêtes ?).
  Devient « Pour A, elle arrive en tête. Pour B, elle arrive après un lien inutile. »
- MOTP : le complément parlait de « la première image » et de « la suivante » alors que l'image montre deux
  voitures côte à côte. Devient « la voiture de gauche », « celle de droite ».
- HOTA et ADE : « La caméra » attribue des trajets ou annonce des positions futures. Deviennent « Le logiciel
  de suivi » et « Le modèle ».
- AP en vue de dessus : « L'équipe dessine au sol » (équipe non présentée). Devient « Le plan de l'entrepôt
  montre au sol ».
- DetA : « Sur une autre séquence » dans le complément, alors que la séquence est désormais dans la carte.
  Devient « Les deux totaux de neuf coïncident. »

## Points pour l'auteur

1. **« Un colis par commande »** (chapitre 7) : je l'ai ajouté pour relier les deux mots. Si un même client peut
   recevoir plusieurs colis, il vaudrait mieux remplacer « commandes » par « colis » dans la carte de Winkler
   et la question 2, mais le schéma de Winkler porte « 14 orders ».
2. **CRPS, question 2 du lot J** : la carte présente maintenant « un magasin de pièces détachées », ce qui rend
   lisible « Le magasin vend une pièce » du complément. À changer en « une unité » si tu préfères un magasin
   quelconque.
3. **Taux de scènes manquées, question 1 du lot J** (comparaison ≥ dans le code de nuScenes) : non revérifié,
   rien changé.
4. **P@k** : le complément garde la recherche sur les marquages routiers et la peinture intérieure, désormais
   menée par le technicien. Un exemple plus proche des notices de réparation de l'introduction serait plus
   cohérent ; je ne l'ai pas inventé.
5. **Personnages en anglais** : le technicien devient « he », comme le masculin français ; l'ancienne fiche MRR
   disait « she ».

## Images à signaler

Aucune. Regardées : `motp.webp` (voiture de gauche à IoU 0,70, cadre décalé ; de droite à 0,90) et
`kendall.webp` (aucune mention d'équipe, le texte alternatif « Deux experts » convient). Les textes
alternatifs des autres images touchées concordent avec les chiffres ajoutés.

## Contrôle

`pnpm valider` : 158 leçons, 0 erreur. Pour `metriques-ia`, seulement l'avertissement déjà présent sur la
longueur du titre, comme avant les corrections. Les deux fichiers YAML se chargent et restent alignés ligne
à ligne (7 840 lignes).

## Vérification

Relecture indépendante du diff des chapitres 6 à 12, dans les deux langues.

**Confirmé.**

- Les modifications ne touchent que les chapitres 6 à 12. Aucune image, aucun statut, aucun slug changé. Les
  deux fichiers restent alignés ligne à ligne (7 840 lignes) et disent la même chose.
- Calculs refaits : 9/3 = 3 m ; erreurs +1, −2, +6 m et 41/3 m² ; 1 − 25/100, 1 − 5/20, 1 − 10/40 = 0,75 ;
  2/10, 10/100 et 12/110 ≈ 10,9 % ; 0,90 × 4 = 3,6 et 0,10 × 4 = 0,4 ; largeurs 4 et 6 ; Winkler 4 + 20 = 24 ;
  CRPS A = 1, B = 1, 0,50 ; duels 0,9 et 0,4 contre 0,7 et 0,2, 3/4 ; AP 1 et 1/2 ; rappels 4/5 et 2/5 ;
  DCG 2,893 et IDCG 3,631 ; Spearman 0,50 et Kendall 1/3 ; MOTA 1 − 10/50 ; DetA 8/10 ; AssA 6/10 ;
  √(0,81 × 0,49) = 0,63 ; PCK 2/3 au rayon 4 px ; MPJPE 45/3 ; NDS (3 + 4)/10 ; cubes 8 m³, 4 m³ communs,
  union 12 m³ ; F1 0,686 ; EPE (5 − 2, 5 − 1) = (3, 4), 5 px ; Fl-all 5 px = 10 % de 50 ; ATE √(25/3) ≈ 2,89 m ;
  RPE 1 m. Tous concordent avec les textes alternatifs et les compléments.
- Définitions : le quantile 90 % (valeur dépassée un jour sur dix), le tirage du CRPS, l’oubli et l’ajout du
  MOTA, le rayon du PCKh, l’échelle de l’OKS, la scène et l’odométrie sont exacts.
- Chapitre 7 : « un colis par commande » ne contredit aucune fiche ; les mots « commandes » (Winkler,
  couverture, question 1) et « colis » restent compatibles.
- Situations ajoutées : elles concordent avec l’image et le complément de chaque fiche (marquages, pièces,
  dépôt, kiosque, agence, compteur, atelier, loueur, magasin, machines, technicien, experts, voitures,
  cycliste, bras, palette, trajets A, B, C, scanner, caméra, voiture d’inspection).

**Corrigé.**

- Chapitre 9, MAR : le texte alternatif (« par demande », « per request ») et le complément (« Si une
  demande », « one request ») gardaient l’ancien mot. Remplacés par « requête » et « query ».
- Chapitre 9, taux de réussite (anglais) : « help the reader » restait dans le complément. Devient « help the
  technician ».
- Chapitre 6, WAPE : « Un jour sans livraison » (« no deliveries ») devient « Un jour sans colis expédié »
  (« no parcels shipped »), comme dans la carte.
- Chapitre 6, sMAPE, et chapitre 9, MAR : la situation était donnée après le calcul. Elle passe en tête de la
  carte (« N trajets » et « A, B » arrivaient avant d’être présentés).
- Chapitre 10, HOTA : « DetA, part des présences bien détectées » décrivait un rappel, alors que DetA compte
  aussi les ajouts. Devient « qualité de la détection, oublis et ajouts compris » (« detection quality counting
  misses and extras »).
- Chapitre 11, MPJPE : « C’est l’articulation la plus éloignée, alors qu’il peut paraître… » (pronom ambigu).
  Devient « la plus éloignée de sa position mesurée, alors que le poignet peut paraître… ».
- Chapitre 12, AbsRel : « la profondeur, c’est-à-dire sa distance à la caméra ». La profondeur se compte le
  long de l’axe de la caméra. Devient « la distance du point vu dans ce pixel, mesurée le long de l’axe de la
  caméra ».

`pnpm valider` après ces corrections : 158 leçons, 0 erreur ; pour `metriques-ia`, seul l’avertissement
ancien sur la longueur du titre.
