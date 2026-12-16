# Seconde relecture de lisibilité — lot 2 (MLOps)

Date : 2026-12-17. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md).
Plan : [relecture de lisibilité du supérieur](../superpowers/plans/2026-12-17-relecture-lisibilite-superieur.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur.

Leçons relues comme un étudiant qui les découvre :

1. [Automatiser la fabrication d’un modèle](../../contenu/superieur/data-sciences/automatiser-fabrication-modele/lecon.yaml) (ordre 37)
2. [Livrer un modèle avec la CI/CD](../../contenu/superieur/data-sciences/livrer-modele-ci-cd/lecon.yaml) (ordre 38)
3. [Architecture et gouvernance d’une plateforme MLOps](../../contenu/superieur/data-sciences/architecture-gouvernance-mlops/lecon.yaml) (ordre 44)

Chaque correction est faite dans `lecon.yaml` et reportée dans `lecon.en.yaml`. Les corrections de la première
passe ([lot A](2026-12-15-lot-a.md), [lot B](2026-12-15-lot-b.md)) ne sont pas refaites. Aucune image, aucun
statut, aucun slug n’a été modifié.

---

## 1. Automatiser la fabrication d’un modèle

### Ce qui tient

- Le fil est clair : une coupure pendant l’évaluation, le diagnostic, la reprise, puis l’inscription unique.
- Calculs refaits : instantané (matin du 8 à 8 h, vérifié le 9 à 10 h, après la clôture du 9 à 7 h) ; T fermé
  le 16 à 10 h ; (6 + 9) ÷ 2 = 7,5 et (6 + 9 + 0) ÷ 3 = 5 ; 2 + 3 + 40 = 45, 45 + 4 + 1 = 50, 45 ÷ 50 = 90 % ;
  40 + 4 + 1 = 45 ; 17 + 3 + 8 + 172 = 200, rappel 85 %, précision 17 ÷ 25 = 68 % ; 18 ÷ 20 = 90 % avec onze
  fausses alertes refusé. Tout est juste.

### Défauts corrigés, du plus gênant au moins gênant

1. **L’heure de décision et le sens de « résultat » n’étaient jamais posés.** Carte « instantané des
   données » : « Chaque ligne associe une pompe à un matin et à son résultat vérifié. Il faut 24 heures de
   suivi… Le 8 septembre à 8 h donne un résultat le 9 à 10 h. » Le lecteur devait deviner que le modèle décide
   chaque matin à 8 h et que le résultat est « panne ou non dans les 24 heures ». Le repère de 8 h n’apparaît
   qu’à la carte suivante. Correction : « Chaque ligne associe une pompe, un matin à 8 h, l’heure de la
   décision, et son résultat vérifié, panne ou non dans les 24 heures. Il faut donc 24 heures de suivi… »
2. **V1 et P17 sans présentation.** Carte « contrat de tâche » : « Le calcul V1 reçoit les relevés d’une
   pompe… Pour P17, 6 et 9 mm/s avec une mesure absente… » Le lecteur ne sait pas que V1 fait une moyenne de
   vibrations, ni pourquoi une mesure peut manquer sur trois. Correction : « Le calcul V1 fait la moyenne des
   vibrations d’une pompe sur les trente minutes avant 8 h. Trois relevés sont attendus, un toutes les dix
   minutes. Il en faut au moins deux valides. Pour la pompe P17… »
3. **« L’atelier rectifie une panne » se lit comme « répare une panne ».** Carte « correction du test ». Le
   lecteur peut croire qu’une pompe a été réparée. Correction : « l’atelier corrige dans T le résultat
   enregistré pour une pompe le 12 septembre ».
4. **La question d’ouverture n’était pas tranchée en toutes lettres.** L’introduction oppose l’ingénieure
   (50 minutes) et son collègue (5 minutes). La carte « temps de calcul » donne les deux durées sans revenir
   au désaccord. Ajout : « Le collègue avait raison. »
5. **On ne savait pas pourquoi parler du cache à ce moment.** Carte « clé de cache » : « Le cache permet de
   retrouver un résultat antérieur. » Correction : « Avant de relancer une tâche, l’orchestrateur consulte le
   cache, qui garde les résultats antérieurs. »
6. **Une règle « rappelée » qui n’avait jamais été donnée.** Introduction du chapitre 4 : « rappelle la règle
   fixée le 9 septembre ». Le chapitre 1 parlait seulement d’un « résultat suffisant ». Correction : « lis la
   règle fixée dès le 9 septembre, avant toute prédiction ». La précision souligne aussi que la règle précède
   les résultats.
7. **Le modèle de l’introduction n’était pas situé.** « Le fichier du modèle est bien là » devient « Le
   fichier du modèle qui prévoit les pannes de pompes est bien là ». En français, « tournées » devient
   « tournées de maintenance », comme en anglais.

### Points pour l’auteur

- Toujours ouverts depuis la première passe, sans changement : le nombre de pompes par matin (200 décisions
  sur sept matins, soit environ 28,6 par matin) et le sens de « journal de confiance ».

### Images à signaler

Aucune. Les `alt` et libellés des schémas concordent avec le texte corrigé.

---

## 2. Livrer un modèle avec la CI/CD

### Ce qui tient

- Le diagnostic progresse bien : référence, préproduction, tests de CI, trace, configuration effective,
  contre-épreuve, image et promotion par empreinte. La question d’ouverture (la même version peut-elle
  traiter les relevés réels sans modifier la tournée ?) est tranchée par le mode miroir.
- Calculs refaits : (6 + 9) ÷ 2 = 7,5 ; 15 ÷ 3 = 5 ; (6 + 9 + 0) ÷ 3 = 5 ; 0,63 ≥ 0,60 ; tests à 0,59,
  0,60 et 0,61 ; 0,596 < 0,60 ; 17 ÷ 20 = 85 %. Empreintes cohérentes (b91a, 1fa7, 0cca, d572).

### Défauts corrigés, du plus gênant au moins gênant

1. **V0 employée avant d’être annoncée.** La carte « configuration effective » révèle « 0cca, l’empreinte de
   V0 » ; ce que fait V0 n’est dit qu’à la carte suivante. L’introduction du chapitre 3 parle seulement de
   « deux fichiers de prétraitement ». Correction dans cette introduction : « deux fichiers de prétraitement,
   V1 et l’ancienne règle V0. V0 remplace une absence par zéro. » Le lecteur peut alors relier tout de suite
   la moyenne de 5 à V0.
2. **« Faire reproduire la panne au service ».** Dans cette leçon, une panne est celle d’une pompe.
   Correction : « faire reproduire l’erreur au service » (anglais : « make the service reproduce the
   error »).
3. **Le test d’intégration pouvait passer pour un quatrième contrôle de CI.** L’introduction du chapitre 2
   annonce trois contrôles au vert ; la quatrième carte décrit un test d’intégration sans dire qu’il manquait.
   Ajout : « La CI n’en contenait aucun. » C’est la réponse à la question du chapitre.
4. **Deux groupes pour la même vérification.** Introduction du chapitre 1 : « les mécaniciens veulent
   retrouver une décision connue », puis « L’équipe charge directement la forêt B9 ». Correction : « l’équipe
   veut retrouver une décision connue ». Les mécaniciens restent ceux de la tournée.

### Points pour l’auteur

Aucun nouveau.

### Images à signaler

Aucune.

---

## 3. Architecture et gouvernance d’une plateforme MLOps

### Ce qui tient

- La question d’ouverture (pourquoi le tri a-t-il pu ouvrir un ordre ?) est tranchée au chapitre 2 : compte
  partagé et appel accidentel, deux défauts distincts.
- Calculs refaits : 400 + 240 + 380 = 1 020 ; 1 620 − 1 020 = 600 ; 600 ÷ 1 000 = 0,60 €/h ; parts de 300, 180
  et 120 € ; coûts de 700, 420 et 500 € pour 720, 450 et 480 € ; dépassement de 20 €, marges de 20 et 30 € ;
  parts égales : 380 + 200 = 580 €, dépassement de 100 € ; 10 − 4 − 3 = 3 places ; 10 ÷ 500 = 2 %,
  12 ÷ 500 = 2,4 %, 15 ÷ 500 = 3 % ; 0,62 ≥ 0,55 et 7,5 ≥ 7 ; test de refus 0, 0, 1. Tout est juste.

### Défauts corrigés, du plus gênant au moins gênant

1. **« Équipe » avait deux sens.** Les trois équipes propriétaires (Qualité, Fiabilité, Maintenance)
   partagent la plateforme. Mais « l’équipe bleue » désigne les techniciens qui reçoivent l’ordre, et le
   chapitre 5 attend « le verdict du lendemain sur les équipes choisies » et « la confirmation des équipes ».
   Le lecteur ne sait pas si Qualité ou Fiabilité doivent confirmer quelque chose. Correction : « équipe
   d’intervention bleue », « équipes d’intervention » (anglais : « blue repair crew », « repair crews »).
   Au même endroit, « L’équipe garderait une surveillance » devient « Maintenance garderait… ».
2. **L’assistant n’était pas présenté.** Carte « plateforme MLOps » : « Seul l’assistant de maintenance peut
   demander la création d’un ordre. » Le lecteur ne sait pas qu’il s’agit d’un modèle de langue qui lit le
   manuel, alors que tout le chapitre suivant (passages, index, consigne) en dépend. Ajout : « Maintenance
   utilise un assistant, un modèle de langue qui consulte le manuel de maintenance. Seul cet assistant… »
3. **L’indexation du manuel tombait du ciel, et le « donc » était illogique.** Carte « écart au budget » :
   « La facture reste sous la limite totale… Avant de relancer une indexation facultative du manuel,
   Maintenance doit donc obtenir un transfert. » Le « donc » suit une phrase rassurante, et l’indexation n’est
   définie nulle part. Correction : « Maintenance dépasse pourtant son propre budget. Elle veut relancer
   l’indexation du manuel, un calcul facultatif qui prépare la recherche de l’assistant. Avant, elle doit
   obtenir un transfert de budget ou revoir sa charge. »
4. **Le registre des ordres avait deux noms.** « Registre métier » (chapitre 1, question) et « registre des
   ordres » (chapitres 2 et 5). Correction : « registre des ordres » partout ; en anglais, « work order
   register » partout.
5. **La même personne avait deux noms.** « L’agent de permanence » (carte « isolation des données »), puis
   « l’astreinte » et « responsable d’astreinte » (chapitre 4). Correction : « La personne d’astreinte, qui
   surveille les services » (anglais : « on-call lead », comme dans la carte du chapitre 4).
6. **La version proposée et son auteur étaient flous.** Introduction du chapitre 4 : « L’équipe propose
   maintenant une version A2… pour remplacer A1. Le développeur qui l’a préparée… » A1 n’avait jamais été
   nommée, et on ne sait pas quelle équipe propose. Correction : « Un développeur de Maintenance propose
   maintenant une version A2 de l’assistant pour remplacer A1, la version en service. »
7. **« La règle à 7 mm/s » et « L2 » sans explication.** Carte « chemin de prédiction ». Corrections : « La
   règle d’alerte se déclenche dès 7 mm/s. Elle propose donc une visite. » et « la livraison L2 du service de
   tri ».
8. **Contrôle, visite ou inspection.** La carte « plateforme MLOps » disait qu’une alerte de pompe « propose
   un contrôle », la suite dit « visite ». En anglais, l’introduction du chapitre 1 disait « plans pump
   inspections », alors que l’inspection est réservée aux rondelles. Corrections : « une visite » ; « plans
   pump rounds ».
9. **« La consigne 6 »** devient « la révision 6 de la consigne », comme le schéma (« revision 6 ») et
   l’anglais.

### Points pour l’auteur

- Toujours ouverts depuis la première passe : le test de A1 (deux appels simultanés) prouve-t-il ce qu’on
  lui demande, si la course se produit dans l’outil et le registre ? Et faut-il garder L1/L2 plutôt que V1/V2
  dans la carte « plan de contrôle » ? La seconde question gêne vraiment la lecture : la carte précédente vient
  d’appeler L2 la livraison du tri.

### Images à signaler

Aucune. Les `alt` et libellés concordent avec le texte corrigé (`outil.webp` dit « blue », sans « team »).

---

## Contrôle

`pnpm valider` : 158 leçons, 0 erreur. Pour ces trois cours, les seuls avertissements sont les titres de plus
de six mots déjà signalés avant la relecture.

---

## Vérification

Vérification indépendante le 2026-12-17, sur le diff des six fichiers et ce compte rendu.

### Confirmé

- Toutes les corrections décrites sont présentes dans `lecon.yaml` et `lecon.en.yaml`, avec le même sens.
  Aucune image, aucun statut, aucun slug modifié.
- Automatiser : trois relevés attendus sur trente minutes, un toutes les dix minutes, cohérent avec
  (6 + 9 + 0) ÷ 3 = 5 ; « l’orchestrateur » est défini plus tôt (carte « orchestrateur ») ; « Le collègue
  avait raison » répond bien aux cinq minutes de l’introduction.
- Livrer : « l’équipe » désigne partout l’équipe qui a validé B9 (introduction, chapitres 1 à 5) ; les
  mécaniciens n’apparaissent plus que comme ceux qui reçoivent la tournée. Pas de double sens recréé.
  L’annonce de V0 au chapitre 3 n’enlève rien au diagnostic : la carte « configuration effective » prouve
  toujours que V0 a été chargée.
- Architecture : « bleue » est justifié, la leçon parle de « file bleue » et d’« ordre bleu », et le schéma
  `outil.webp` dit « P2 says blue ». « Registre des ordres » et « work order register » sont uniformes.
- Calculs relus : aucun chiffre n’a été modifié par la relecture.

### Corrigé

1. Automatiser, carte « correction du test » : « le résultat enregistré pour une pompe le 12 septembre »
   pouvait se lire comme une correction faite le 12. Devient « le résultat d’une pompe pour le matin du
   12 septembre » (anglais : « one pump’s outcome for the morning of 12 September »).
2. Automatiser, introduction du chapitre 4 : « avant toute prédiction » affirmait un horaire que la leçon ne
   donne pas (les premières décisions de B9 sont à 8 h le 9). Remplacé par « avant de connaître les
   résultats » (anglais : « before any results were known »), conforme à la carte qui fixe le protocole
   « avant toute consultation des résultats de T ».
3. Automatiser, anglais de l’introduction : « The file of the model that predicts pump failures » devient
   « The model file for predicting pump failures ».
4. Architecture, carte « isolation des données » : « La personne d’astreinte » introduisait un troisième
   nom ; le chapitre 4 dit « responsable d’astreinte » (mot-clé). Devient « Le responsable d’astreinte »,
   ce qui aligne le français sur l’anglais « on-call lead ». Le défaut 5 ci-dessus est donc réglé ainsi, et
   non par « personne d’astreinte ».

`pnpm valider` après vérification : 158 leçons, 0 erreur ; pour ces trois cours, seulement les avertissements
anciens sur les titres longs.
