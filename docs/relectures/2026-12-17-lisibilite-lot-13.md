# Seconde relecture de lisibilité — lot 13

Date : 2026-12-17. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur.
Leçon : [lecon.yaml](../../contenu/superieur/data-sciences/metriques-ia/lecon.yaml) et
[lecon.en.yaml](../../contenu/superieur/data-sciences/metriques-ia/lecon.en.yaml), chapitres 13 à 21 (de
« Qualité et génération d'images » à « Performances des systèmes en production »). Rien n'a été modifié avant
le chapitre 13.

Toutes les corrections sont faites dans les deux langues. Les deux fichiers restent alignés ligne à ligne
(7 838 lignes chacun, deux de moins qu'avant : le premier paragraphe du complément du PSNR, qui répétait la
situation désormais donnée dans la carte, est retiré). La première passe ([lot K](2026-12-15-lot-k.md)) avait
vérifié toutes les formules et tous les exemples : ils ne sont pas repris ici. Le travail suit les
[lot 11](2026-12-17-lisibilite-lot-11.md) et [lot 12](2026-12-17-lisibilite-lot-12.md) : situation de chaque
fiche dans le texte visible de la carte, changements de cas annoncés dans l'introduction du chapitre, un seul
nom par rôle, situation avant le calcul.

## Ce qui tient

- Les calculs, exercices et questions de fin de chapitre (lot K). Aucun chiffre n'a été changé ; les chiffres
  repris dans les cartes viennent des compléments ou des textes alternatifs et concordent : PSNR 255 et 65,025 ;
  SSIM 0,90 × 1 × 0,80 ; MS-SSIM 0,64 et 1 ; KID 1,20 + 1,10 − 2 × 1 ; rappel du contexte 4/5 (tout sauf la
  réservation) ; précision du contexte, passages utiles aux rangs 1 et 3 ; pass@k n = 4, c = 2 ; tests 9/10 sur la
  liste vide ; WER 1/3 sur « le train arrive » ; ARI, chats A et B, chiens C et D, A avec C et B avec D ; IQM
  0, 2, 4, 100 ; performance normalisée 10, 70, 90 ; parité 60/100 et 40/100 ; égalité des chances 18/20 et
  15/20 ; equalized odds 90/75 % et 10/5 % ; p95 sur 100 requêtes ; TTFT 320 et 2 000 ms ; énergie 600 J pour 300
  prédictions ; coût 12 € pour huit réussites ; 15 fausses alertes sur 50 km.
- Le chapitre 15 suit bien son fil (concert, visite, fonctions de tri, réservations) ; il manquait surtout la
  situation dans les cartes.
- Le chapitre 18 (génération moléculaire) est le plus lisible : un seul générateur, des structures A, B, C
  annoncées dans l'introduction. Seules deux cartes manquaient de situation.

## Défauts corrigés, du plus gênant au moins gênant

### 1. Des fiches qui ne disent pas sur quoi elles portent (59 cartes)

Comme aux chapitres 1 à 12, la plupart des cartes donnent la formule et le résultat, mais la situation n'arrive
que dans le complément replié, dans l'image, voire nulle part. Correction : une ou deux phrases en tête de la
seconde phrase de la carte, avant le calcul.

- Chapitre 13 : PSNR (« Que coûte la compression » sans photo ; ajouté l'archiviste, la photo en gris sur huit
  bits, niveaux 0 à 255), SSIM (la plaque « RUE », un trait du E manque), MS-SSIM (la façade de l'introduction),
  LPIPS (« de ses couches », de quel réseau ? ; le réseau compare la façade restaurée à l'original), FID (un
  générateur de façades, chaque photo résumée par un nombre, d'où « sur cet axe »), KID (les deux lots ; A, B et
  C rattachés aux paires réelles, générées et mixtes), score Inception (un lot d'images d'animaux et un
  classifieur), précision et rappel génératifs (dix façades générées, dix photos réelles de référence),
  CLIPScore (le vélo devant la gare et la légende « un vélo »).
- Chapitre 14 : perplexité (un texte réel de deux tokens), BLEU (la traduction rend A B C D dans l'ordre
  C D A B ; BP nommé « facteur de brièveté »), chrF (« chats » contre « chat »), METEOR (un résumé identique à
  « le chat dort »), BERTScore (une reformulation de deux tokens ; aucun texte n'était dit), COMET (un texte de
  deux segments, définis comme deux phrases), EM (la question sur la capitale, « paris » contre « Paris »), F1
  des tokens (réponse et référence nommées), F1 des entités (le compte rendu passe du complément à la carte).
- Chapitre 15 : fidélité (la question sur le concert et les quatre affirmations), rappel du contexte (le
  visiteur et les cinq faits de référence), précision du contexte (les trois passages), pass@k (quatre
  fonctions de tri, deux réussissent), compilation (un modèle écrit dix fonctions), tests réussis (la fonction
  de tri et la liste vide), agent (dix réservations ; « budget d'actions » défini).
- Chapitre 16 : WER (l'annonce de gare), CER, SNR (le micro près du ventilateur), SI-SDR (le séparateur, sortie
  moins forte), SDR (« Le filtre autorisé » sans protocole ; le banc d'essai et le filtre passent dans la carte),
  STOI (le débruiteur et les deux extraits), PESQ (la phrase téléphonique et les deux perturbations), MOS (les
  trois auditeurs).
- Chapitre 17 : ARI (« Chaque partition réunit deux paires » sans les photos ; ajouté les chats A, B, les chiens
  C, D et le tri du logiciel), NMI, AMI, homogénéité, mesure V, Fowlkes–Mallows (« paire attendue » définie),
  silhouette (« Ce relevé » sans relevé ; la question devient « Un relevé de capteur… »), Calinski–Harabasz et
  Davies–Bouldin (l'atelier et ses pièces).
- Chapitre 18 : validité (le vérificateur défini), diversité interne (l'empreinte binaire passe du complément
  à la carte).
- Chapitre 19 : retour (les trois récompenses du robot), IQM (quatre entraînements du robot), performance
  normalisée (le jeu vidéo, le joueur au hasard et l'expert), efficacité en interactions (deux agents,
  « interaction » et « cible » définies).
- Chapitre 20 : parité (cent dossiers par groupe), égalité des chances (vingt éligibles par groupe), equalized
  odds (les rappels et les 10 % et 5 % de non-éligibles retenus), pire groupe (trois caméras, une par groupe).
- Chapitre 21 : p95 (cent requêtes du service), TTFT (une question, réponse affichée au fur et à mesure),
  mémoire de pointe, énergie (le compteur et les 600 J), coût par tâche (l'agent, 12 € et huit résultats),
  fausses alertes (la voiture d'inspection, le détecteur, l'inspecteur).

Quand la situation passait du complément à la carte, la phrase devenue redondante du complément est retirée
(PSNR, CLIPScore, COMET, F1 des entités, compilation, SDR, parité, coût par tâche).

### 2. Des introductions qui n'annoncent pas les changements de cas (8 chapitres)

Le chapitre 13 annonce une façade, puis passe sans prévenir à une photo d'archive, une plaque « RUE », des chats
et des chiens, un vélo. Le chapitre 14 annonce un résumé, puis évalue des traductions, des réponses à des
questions et un compte rendu. Le chapitre 15 annonce un tarif inventé, puis passe au code et à un agent. Le
chapitre 16 enchaîne annonce, ventilateur, séparateur, appareil, téléphone et auditeurs. Le chapitre 17 annonce
des photos, puis passe à des relevés de capteurs, des pièces et un graphe. Le chapitre 19 annonce un robot,
puis compare des agents sur un jeu. Le chapitre 20 ne dit ni ce qu'est un dossier éligible ni qui sont les
groupes, puis passe à des caméras. Le chapitre 21 finit sur un détecteur de fissures.

**Correction** : quelques phrases à la fin de chaque introduction listent les cas. Exemple (chapitre 20) :
« Un système propose une décision positive ou négative pour chaque dossier. Les dossiers viennent de deux
groupes de personnes, A et B. Une évaluation indépendante dit quels dossiers sont éligibles, c'est-à-dire
auraient dû recevoir une décision positive. […] La dernière fiche change de terrain. Ses groupes sont trois
caméras qui détectent des défauts routiers. » Au chapitre 17, l'introduction précise aussi que les dossiers
sont les groupes du logiciel et que l'espèce est la classe de référence.

### 3. Questions d'ouverture laissées sans réponse (3 chapitres)

- Chapitre 13 : « Comment déceler cette perte avant de publier la photo ? » Ajouté au complément du MS-SSIM :
  le score du détail fin, 0,64, signale la perte des joints ; la vue d'ensemble seule l'aurait manquée.
- Chapitre 14 : « Comment repérer ce changement ? » (« dort » remplacé par « joue »). Ajouté au complément de
  ROUGE-2 : ROUGE-2 tombe à 1/2 quand ROUGE-1 reste à 2/3 ; la baisse signale un changement, mais aucun score
  ne dit quel verbe est juste ; relire le verbe.
- Chapitre 16 : « Les mots sont-ils justes ? » Ajouté au complément du WER : seul ce taux le dit, un son plus
  clair ne le garantit pas.

### 4. Un même rôle sous plusieurs noms

- Chapitre 14 : le résumé de « le chat dort » devenait « la légende » dans les compléments de ROUGE-1 et
  ROUGE-2. Devient « le résumé » (« summary »).
- Chapitre 15 : « Le moteur » (rappel du contexte) devient « La recherche », comme en anglais (« retrieval »).
  pass@k parlait de « candidats » et de « programmes » dans la carte, de « fonctions » dans le complément ; la
  carte dit maintenant « fonctions candidates ». La compilation parlait du « générateur » ; c'est « un modèle »,
  comme dans l'introduction.
- Chapitre 13 : « Une équipe résume chaque façade » (FID) et « une traductrice » (COMET, chapitre 14) : personnes
  jamais présentées, retirées.
- Chapitre 16 : CER, « Un lecteur automatique transcrit un panneau » dans un chapitre sur la parole ; le
  panneau est retiré, la carte parle d'une autre annonce (voir points pour l'auteur). SDR, « Une équipe » devient
  « Un banc d'essai ».
- Chapitre 17 : la carte AMI disait « Des dossiers sont regroupés… comparés à des catégories ». Partout ailleurs
  les dossiers sont les groupes et l'espèce la classe. Devient « Les dossiers du logiciel sont comparés aux
  espèces connues ». Dans l'homogénéité et la mesure V, les dossiers ne sont plus nommés A, B, C dans la carte,
  pour ne pas croiser la classe C et la complétude c.
- Chapitre 18 : « Le logiciel en lit huit » devient « Le vérificateur en lit huit », comme dans la carte.
- Chapitre 19 : la question « Combien d'actions faut-il… » alors que la fiche compte des interactions ; devient
  « Combien d'interactions faut-il… ».
- Chapitre 20 : « le service examine » (service jamais présenté) devient « le système », comme dans les autres
  fiches.

### 5. Retouches mineures

- NMI : la référence nomme ses dossiers I et II sur l'image, et I désigne aussi l'information mutuelle. La
  carte ne nomme plus les dossiers de la référence (« La référence réunit les chats A et B, puis les chiens C et
  D »).
- KID : « moyennes internes A et B » sans dire lesquelles ; précisé.
- BLEU : « BP = 1 » dans la carte, BP défini seulement dans le complément ; la carte le nomme.

## Points pour l'auteur

1. **CER (chapitre 16)** : le complément parlait d'« un lecteur automatique » qui « transcrit un panneau »,
   c'est-à-dire d'une lecture de texte dans une image, alors que le chapitre porte sur la parole. J'ai retiré le
   panneau et écrit « Dans une autre annonce, la transcription écrit « roue »… ». Si le panneau était voulu
   (le CER sert aussi en reconnaissance de texte), il faut l'annoncer dans l'introduction et le remettre.
2. **Chapitre 20, nature des décisions** : aucune fiche ne dit sur quoi porte la décision (aide, crédit,
   embauche…). J'ai défini seulement « dossier », « groupe » et « éligible » sans inventer de domaine. Un cas
   concret rendrait l'enjeu plus visible.
3. **Chapitre 19, IQM** : j'ai présenté les quatre scores 0, 2, 4 et 100 comme quatre entraînements du robot
   dans les mêmes conditions (sens habituel des essais dans rliable). À corriger si les quatre essais
   désignaient autre chose.
4. **Mesure V (chapitre 17)** : h = 1 et c = 0,50 restent des valeurs fournies, comme le dit le complément. Le
   tri en trois dossiers ne permet pas de recalculer c sans effectifs ; des effectifs rendraient la fiche
   vérifiable.
5. **Questions maintenues du lot K** : chapitre 21, question 2 (« si le premier fragment est un token ») ;
   lettres A et C réutilisées d'une carte à l'autre. Non tranchées.
6. **Images homogénéité et NMI** : les étiquettes « C · dogs » (dossier C) et « I · II » (dossiers de la
   référence) croisent la classe C et l'information mutuelle I des formules. Le texte les évite désormais ; les
   images n'ont pas été modifiées.

## Images à signaler

Aucune image fausse. Les textes alternatifs des images touchées concordent avec les situations ajoutées
(`ari.webp`, `nmi.webp`, `kid.webp`, `faithfulness.webp`, `context-precision.webp`, `wer.webp`, `cer.webp`,
`pire-groupe.webp`, `ttft.webp`, `fausses-alertes-km.webp`). Voir le point 6 pour les lettres des images
d'homogénéité et de NMI.

## Contrôle

`pnpm valider` : 158 leçons, 0 erreur ; sortie identique à celle d'avant les corrections (pour `metriques-ia`,
seulement l'avertissement ancien sur la longueur du titre). Les deux fichiers YAML se chargent et restent
alignés ligne à ligne (7 838 lignes chacun).

## Vérification

Vérification indépendante du diff des chapitres 13 à 21 (aucun changement hors de ces chapitres ; fichiers
toujours alignés, 7 838 lignes chacun).

**Confirmé.** Tous les chiffres repris ou ajoutés ont été recalculés : PSNR 255² / 65,025 = 1 000, soit 30 dB ;
SSIM 0,72 ; MS-SSIM √0,64 = 0,80 ; KID 0,30 ; METEOR 1 − 0,5 × (1/3)³ ≈ 0,981 ; ROUGE-1 2/3 et ROUGE-2 1/2 pour
« le chat joue » ; pass@2 = 1 − 1/6 = 5/6 ; WER 1/3 ; CER 1/5 ; PESQ 4,5 − 0,2 − 0,0309 = 4,2691 ; ARI −0,50 ;
Fowlkes–Mallows √0,36 = 0,60 ; diversité 1 − 6,6/9 ≈ 0,267 ; IQM 3 ; performance normalisée 60/80 ; écarts
d'équité 20, 15 et max(15, 5) points ; 600 J / 300 = 2 J ; 12 € / 8 = 1,50 € ; 15 / 50 = 0,30 par km. Les
situations ajoutées en tête de carte concordent avec les images et les compléments (façade de MS-SSIM et LPIPS,
plaque « RUE », chats A, B et chiens C, D de l'ARI, dossiers X et Y de la NMI, rangs 1 et 3 de la précision du
contexte, réservation manquante du rappel du contexte, 2 000 ms du TTFT, caméras du pire groupe). Les phrases
retirées des compléments (PSNR, FID, CLIPScore, COMET, F1 des entités, compilation, SDR, CER, parité, coût par
tâche, validité) sont reprises dans la carte, sans perte d'information. La réponse MS-SSIM (0,64 signale la
perte des joints) est juste. Le CER reste juste pour « une autre annonce » : le taux porte sur les caractères de
la transcription, quelle que soit la source ; l'image ne montre aucun panneau. L'ajout PESQ (la perturbation
asymétrique pèse surtout les sons ajoutés) est exact.

**Corrigé (dans les deux langues).**

- ROUGE-2 : « ROUGE-2 tombe à 1/2 quand ROUGE-1 reste à 2/3 » laissait croire que ROUGE-1 ne bougeait pas ; il
  passe aussi de 1 à 2/3. Devient « ROUGE-1 vaut 2/3 et ROUGE-2 tombe à 1/2 ».
- WER : « seul ce taux dit si les mots sont justes » était trop absolu (le CER de la fiche suivante le dit
  aussi). Devient « c'est ce taux qui dit si les mots sont justes ».
- IQM : « entraîné quatre fois de suite » pouvait se lire comme un seul entraînement prolongé. Devient « Quatre
  essais indépendants du robot, entraîné chaque fois dans les mêmes conditions », ce qui correspond à l'IQM de
  rliable sur plusieurs exécutions indépendantes (point 3 pour l'auteur réglé dans ce sens).
- SNR : la carte disait « Un micro enregistre une voix près d'un ventilateur » alors que le complément décrit un
  banc qui mélange deux pistes connues séparément (sans quoi les deux puissances ne seraient pas mesurables).
  La carte dit maintenant « Un banc audio mélange une voix et le bruit d'un ventilateur, comme les capterait un
  micro proche » ; la première phrase du complément, devenue redondante, devient « La voix propre et le bruit
  de ventilation sont connus ».
- Introduction du chapitre 21 : elle annonçait que toutes les fiches sauf la dernière suivaient le service de
  questions-réponses, alors que le coût par tâche suit un agent. Ajouté « La fiche du coût par tâche suit un
  agent qui traite des demandes ».
- Introduction du chapitre 16 : « la transcription d'une annonce de gare » devient « des transcriptions
  d'annonces de gare », puisque le CER porte sur « une autre annonce ».

`pnpm valider` après vérification : 158 leçons, 0 erreur ; pour `metriques-ia`, seulement l'avertissement
ancien sur la longueur du titre.
