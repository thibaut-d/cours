# Seconde relecture de lisibilité — lot 1 (MLOps)

Date : 2026-12-17. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md).
Plan : [relecture de lisibilité du supérieur](../superpowers/plans/2026-12-17-relecture-lisibilite-superieur.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur.

Leçons relues comme un étudiant qui les découvre, dans `contenu/superieur/data-sciences/` :

1. `deployer-un-classifieur` (ordre 30)
2. `pourquoi-mon-modele-connait-il-l-avenir` (ordre 34)
3. `variables-entrainement-production` (ordre 35)
4. `reproduire-comparer-entrainements` (ordre 36)

Cette passe complète celle du 15 décembre ([lot A](2026-12-15-lot-a.md), [lot B](2026-12-15-lot-b.md)) sans
reprendre ce qui y était déjà corrigé. Chaque correction est faite dans `lecon.yaml` et reportée dans
`lecon.en.yaml`. Les chapitres et les cartes restent alignés. Aucune image, aucun `statut` ni aucun slug n'a
changé.

---

## 1. Décider si on déploie un classifieur

### Ce qui tient

- Le fil de la rondelle 17 fonctionne, du score de 0,45 à la vérité terrain.
- Calculs refaits : matrices de A (90, 10, 90, 810) et de B (80, 20, 35, 865) ; exactitude 90 % et 94,5 % ;
  rappel 90 % et 80 % ; précision 50 % et 80 ÷ 115 ≈ 69,6 % ; coûts 190 et 235 ; bascule 55 ÷ 10 = 5,5 ;
  projection 385 + 200 = 585 et 990 + 100 = 1 090 ; désaccord 76 + 14 + 4 + 6 = 100 ; tirage 20 + 20 − 10 = 30 ;
  validation 17 sur 20 au minimum, coûts 40, 49 et 63 ; C : 8 × 10 + 60 = 140 ; p95 : six délais au-delà de
  80 ms pour cinq permis ; dernière question 9 × 10 + 120 = 210.

### Défauts corrigés, du plus gênant au moins gênant

1. **L'exigence de 85 % arrive après qu'on en a besoin.** Au chapitre 3, le lecteur calcule un rappel de 80 %
   pour B sans savoir s'il est suffisant. La règle n'apparaît qu'au chapitre 4, introduite par « Avant le test,
   l'équipe fixe deux règles ». **Correction** : la carte « jeu de test réservé » annonce la règle de
   remplacement (au moins 85 fissures sur 100, coût au plus égal à celui de A). La carte « rappel des défauts »
   conclut « B reste donc sous les 85 % exigés ». L'introduction du chapitre 4 passe au passé (« a fixé »).
2. **« Équipe » désigne l'horaire et les personnes dans la même carte.** « 80 défauts viennent de l'équipe de
   jour et 20 de nuit », puis « C'est là que l'équipe doit examiner les images manquées ». **Correction** :
   « la production de jour », « celle de nuit » ; le complément dit « un écart entre le jour et la nuit ».
   L'anglais distinguait déjà *shift* et *team*.
3. **On ne sait pas pourquoi l'équipe essaie d'autres seuils.** La carte « réglage sur validation » commence par
   « L'équipe teste trois seuils de B ». **Correction** : « Au seuil de 0,50, B manque le minimum de 85 %. Un
   seuil plus bas pourrait-il le rattraper ? »
4. **L'aiguillage n'est jamais présenté.** « La décision doit précéder le passage de la pièce à
   l'aiguillage. » **Correction** : « l'aiguillage, le volet qui l'envoie au contrôle ou la laisse passer ».
5. **« B a gagné 4,5 points » : points de quoi ?** L'introduction du chapitre 3 donne un écart avant toute
   mesure. **Correction** : « B trie correctement 94,5 % des pièces, contre 90 % pour A ».
6. **Deux noms pour la même personne.** « Le contrôleur reçoit 80 pièces » et « les contrôleurs verraient
   moins de pièces », alors que la leçon dit « inspecteur » ailleurs. **Correction** : « inspecteur » partout.
7. **Un éclairage surgit dans le complément.** « Il ne prouve pas qu'un changement d'éclairage en est la
   cause » : aucun changement d'éclairage n'a été évoqué. **Correction** : « qu'un éclairage différent la nuit
   en est la cause ».

### Points pour l'auteur

- Toujours ouvert depuis le 15 décembre : sur le nouveau lot du canari, A coûte de nouveau exactement 190
  unités. Est-ce voulu ?

### Images à signaler

- `validation.webp` : la ligne colorée reste celle du seuil 0,50, alors que C utilise 0,40 (déjà signalé le
  15 décembre, image inchangée depuis).

---

## 2. Pourquoi mon modèle connaît-il l'avenir ?

### Ce qui tient

- La question d'ouverture (pourquoi 90 % au rejeu et 60 % en service) est tranchée par le rejeu apparié : six
  cas sur vingt, tous dus à une mesure arrivée après 8 h. La seconde (l'atelier peut-il tester la règle ?)
  l'est par le test de juin.
- Calculs refaits : 12 ÷ 20 = 60 %, 18 ÷ 20 = 90 % ; 7 h 55 → 8 h 07 = 12 min ; jointure (4 mm/s) ; 14 h
  restantes à 18 h ; 80 min pour P31 ; dernier matin utilisable le 29 avril ; (2 + 4) ÷ 2 = 3 et
  (2 + 4 + 12) ÷ 3 = 6 ; 12 + 6 + 0 + 2 = 20 ; 20 × 0,80 = 16 ; 16 + 8 = 24 inspections ; 15 ÷ 20 = 75 %.

### Défauts corrigés, du plus gênant au moins gênant

1. **« L'équipe » désigne tantôt l'atelier qui fait la tournée, tantôt ceux qui construisent le modèle.**
   « L'équipe garde sa tournée habituelle » (carte « instant de décision ») puis « L'équipe a fixé cette
   règle » et « L'équipe apprend sa règle sur avril ». **Correction** : la tournée et les inspections reviennent
   à « l'atelier » (instant de décision, `alt` du schéma, 24 inspections, test final). En anglais, *workshop*
   remplace *team* aux mêmes endroits, dont « the maintenance team plans its rounds ».
2. **« Coupure » a deux sens.** La question sur P23 parle des « événements de la coupure » (interruption de la
   collecte), et le chapitre 4 de « date de coupure » (séparation des données). **Correction** : « les
   événements de cette interruption », le mot du complément voisin.
3. **Qui demande un contrôle manuel ?** « L'équipe demande un contrôle manuel » pour P31, alors que la suite
   explique que c'est le service qui oriente ces cas. **Correction** : « Le service demande un contrôle
   manuel. »
4. **Un pronom flou dans l'introduction du chapitre 1.** « Le service n'a émis aucune alerte. Quand tu lui fais
   rejouer la matinée… » : le service ne rejoue rien, c'est le programme de rejeu. **Correction** : « Le modèle
   en service n'a émis aucune alerte. Quand tu rejoues la matinée à partir des archives, la même version du
   modèle donne l'alerte. »
5. **« Le réglage de juin »** dans une question du chapitre 4 peut se lire comme un réglage fait en juin.
   **Correction** : « le seuil testé en juin ».
6. **« Le registre »** apparaît sans complément. **Correction** : « le registre des pannes ». Dans le complément
   sur les corrections, « l'estimation que l'équipe avait » devient « la valeur que le service connaissait ».

### Points pour l'auteur

- 200 décisions du 1er au 30 mai, « une par pompe et par matin » : cela fait environ 6,7 pompes par matin. Un
  lecteur attentif se demandera combien de pompes l'atelier suit. Préciser le parc, ou dire que les 200 lignes
  sont un échantillon ?

### Images à signaler

Aucune. `decision.webp` porte « crew · usual rounds », cohérent avec « l'atelier » du texte corrigé.

---

## 3. Produire les mêmes variables à l'entraînement et en production

### Ce qui tient

- La question d'ouverture (faut-il inspecter P17 ?) est tranchée : la moyenne de 7,5 atteint le seuil de 7.
- Calculs refaits : (6 + 9 + 6) ÷ 3 = 7 ; 15 ÷ 2 = 7,5 ; 15 ÷ 3 = 5 ; (6 + 9 + 9) ÷ 3 = 8 ; lecture à 8 h 00 min
  01 s, publication à 02 s, échéance à 03 s ; 2 ÷ 100 = 2 % ; 192 + 8 = 200 ; P42 : 14 ÷ 3 ≈ 4,67 et
  14 ÷ 2 = 7.

### Défauts corrigés, du plus gênant au moins gênant

1. **« Les deux programmes annoncent la même somme, 15 »** (introduction du chapitre 2) : aucun programme n'a
   annoncé de somme ; le lecteur ne connaît que 7,5 et 5. **Correction** : « Les deux programmes partent des
   mêmes relevés, 6 et 9, dont la somme vaut 15. Pourtant l'un obtient 7,5 et l'autre 5. »
2. **Le lot de 200 lignes surgit sans lien avec la correction.** La carte « critère de reprise » enchaîne sur
   « Les 200 nouvelles lignes concordent » juste après une erreur d'association non corrigée. **Correction** :
   « Le service associe désormais chaque réponse par l'identifiant de la pompe. […] Sur un nouveau lot, les 200
   lignes concordent champ par champ. »
3. **L'introduction fait tester la règle par les mécaniciens.** « Les mécaniciens gardent leur tournée
   habituelle et testent une nouvelle règle. » **Correction** : deux phrases, les mécaniciens gardent la
   tournée, « l'équipe » teste la règle.
4. **La même panne a deux noms.** La carte dit « perte de liaison », les cas de référence et une question
   disent « coupure ». **Correction** : « perte de liaison » partout, `alt` compris.
5. **« La charge reportée sur l'équipe »** désigne en fait les mécaniciens. **Correction** : « sur les
   mécaniciens ».

### Points pour l'auteur

- Toujours ouvert : les messages A et B portent les mêmes lettres que les deux méthodes de la leçon suivante
  (renommer imposerait de refaire `doublon.webp`).

### Images à signaler

Aucune.

---

## 4. Reproduire et comparer des entraînements

### Ce qui tient

- Le diagnostic de T52 et T53 (D4 contre D5, même graine) est clair et vérifiable.
- Calculs refaits : 12 ÷ 20 = 60 %, 18 ÷ 20 = 90 % ; 14 × 100 = 1 400 décisions ; 25 + 5 = 30 points ;
  28 + 8 + 3 + 1 = 40, A = 29, B = 31 ; gains de 5, 0 et 10 points, moyenne 5, écart-type √(50 ÷ 2) = 5 ;
  46, 48 et 50 inspections ; 32 + 19 = 51 ; (10 + 7,5 − 2,5) ÷ 3 = 5 ; test final 75 % et 80 %, 16 + 7 = 23.

### Défauts corrigés, du plus gênant au moins gênant

1. **La question d'ouverture n'était pas tranchée.** « Peut-on retrouver ces six pompes ? » Le chapitre 3
   décompose les 30 points sans revenir aux six pannes. **Correction** (carte « écart à période constante ») :
   « Des six pannes de plus annoncées, une seule tient au changement de méthode. » (17 contre 18 la seconde
   semaine.)
2. **A et B ne sont pas décrits dans l'introduction.** Le lecteur lit « Avec B » et « A aurait manquées » sans
   savoir ce qui les distingue. **Correction** : « B prépare le modèle avec la moyenne des vibrations sur trente
   minutes. A, avec le dernier relevé. »
3. **« L'équipe peut réaliser au plus 50 inspections »** : ce sont les mécaniciens qui inspectent, alors que
   « l'équipe » désigne partout ailleurs ceux qui entraînent les modèles. **Correction** : « Les mécaniciens
   peuvent réaliser… »
4. **« Recette » remplace « méthode ».** Le chapitre 1 parle de « deux méthodes », le chapitre 4 de « cette
   recette ». **Correction** : « méthode » partout (quatre occurrences, et *method* en anglais).
5. **« Dont les 17 de la seconde semaine »** suppose que le lecteur relie seul ce 17 à T53. **Correction** :
   « dont 17 la seconde semaine, comme lors de T53 ».

### Points pour l'auteur

- Toujours ouvert : six matins sans usage entre la fin de la validation (18 août) et le début du test
  (26 août).
- Le candidat retenu utilise « la graine 11, choisie à l'avance ». Ce choix préalable n'est dit nulle part
  avant. Faut-il l'annoncer dans la carte « critère de sélection » ?

### Images à signaler

Aucune.

---

## Contrôle

`pnpm valider` : 0 erreur. Pour ces quatre leçons, seuls restent les avertissements de longueur de titre, déjà
présents avant la relecture. Aucun avertissement nouveau.

---

## Vérification

Relecture indépendante des corrections ci-dessus (diff de chaque leçon, français et anglais).

### Confirmé

- **Décider si on déploie un classifieur.** Les sept corrections sont justes et alignées. « La production de
  jour », « celle de nuit » se lit naturellement ; aucune occurrence d’« équipe » ne désigne plus un horaire
  (cartes, `alt` de `sous-groupe.webp` et questions disent « de jour », « de nuit », « nocturne »).
  « L’équipe » ne désigne plus que ceux qui construisent et livrent le modèle. La règle des 85 % est bien
  annoncée au chapitre 2, avant le calcul du rappel de B.
- **Pourquoi mon modèle connaît-il l’avenir ?** « L’atelier » pour la tournée, les inspections et la
  validation des étiquettes, « l’équipe » pour l’apprentissage et les coupures : le partage tient dans les deux
  langues. L’anglais aligne aussi trois passages (*workshop checks*, *workshop made 200 decisions*,
  *workshop sets two conditions*) que le français disait déjà « l’atelier ».
- **Produire les mêmes variables.** Calculs inchangés et justes ; « perte de liaison » est désormais le seul
  nom de la panne en français (*lost connection* en anglais).
- **Reproduire et comparer.** Décompte refait : B (T52, D4) trouve 18 pannes, A 12, soit 6 de plus. À semaine
  constante, A trouve 17 et B 18 la seconde semaine : une seule panne tient à la méthode, cinq au changement
  de semaine (25 + 5 = 30 points). La conclusion ajoutée est exacte. « 17 la seconde semaine, comme lors de
  T53 » est juste (T53, sur D5 avec la graine 11, retrouve 17). Plus aucune « recette ».

### Corrigé

- `deployer-un-classifieur` (anglais) : *against 90% for A* devient *compared with 90% for A* ; trois
  paragraphes ré-enveloppés (une ligne de la carte *threshold selection* dépassait 150 caractères).
- `pourquoi-mon-modele-connait-il-l-avenir` : deux lignes trop longues ré-enveloppées, sans changement de texte.
- `variables-entrainement-production` : « Le service associe désormais chaque réponse par l’identifiant »
  devient « rattache désormais chaque réponse à sa demande par l’identifiant » (comme la carte précédente),
  *matches each response to its request* en anglais ; la question P42 « fournit 5, une perte de liaison, puis
  9 » devient « envoie 5, perd la liaison, puis envoie 9 », comme l’anglais ; *a lost signal* devient
  *a lost connection* dans l’`alt` de `zero.webp` (le libellé du schéma reste *lost signal*) ; lignes trop
  longues ré-enveloppées.
- `reproduire-comparer-entrainements` : « B prépare le modèle avec la moyenne des vibrations… A, avec le
  dernier relevé » laissait croire que B prépare le modèle lui-même. Nouvelle phrase, fidèle à la carte
  « forêt aléatoire » : « Les méthodes A et B diffèrent par la vibration qu’elles donnent au modèle : le
  dernier relevé pour A, la moyenne sur trente minutes pour B. » Même correction en anglais.

### Point pour l’auteur : cohérence avec l’atelier des rondelles

Les leçons voisines `detecter-comprendre-derives` et `decider-quand-reentrainer` (non modifiées) emploient
encore « équipe » pour un horaire : « écarterait toute l’équipe de nuit » et « auditer séparément chaque équipe »
(`detecter-comprendre-derives`, enSavoirPlus de l’échantillonnage) et « dont 100 fissurées par équipe » (`decider-quand-reentrainer`,
introduction du chapitre sur le test). Elles nomment par ailleurs « l’équipe données » ceux que
`deployer-un-classifieur` appelle simplement « l’équipe ». Pas de contradiction, mais un étudiant qui suit
l’atelier d’une leçon à l’autre trouvera deux usages. Aligner ces deux passages sur « production de nuit » /
« par horaire » ?

### Contrôle

`pnpm valider` : 158 leçons, 0 erreur. Pour les quatre leçons, seuls les avertissements de longueur de titre,
anciens.
