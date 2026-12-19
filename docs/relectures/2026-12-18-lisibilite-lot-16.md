# Seconde relecture de lisibilité — lot 16

Date : 2026-12-18. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md),
dans le cadre du [plan de seconde passe](../superpowers/plans/2026-12-17-relecture-lisibilite-superieur.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur.

Leçon : [Construire des agents spécialisés dans la connaissance](../../contenu/superieur/data-sciences/agents-specialises-dans-la-connaissance/lecon.yaml)
(7 chapitres, 53 cartes). Pas de compte rendu de première passe : contexte pris dans la
[conception](../superpowers/specs/2026-12-17-agents-connaissance-design.md) et la
[fiche de faits](../recherche/2026-12-17-agents-connaissance-faits.md). Chaque correction est faite en français
et en anglais (`lecon.en.yaml`).

## Ce qui tient

- Le fil est clair : une question précise (taille du pool au moment des 504), un dossier de huit pièces
  décrit avec son texte exact, et chaque chapitre ajoute une pièce de l’agent en montrant une panne.
- Calculs refaits : idf lissé de « pool » (1 + ln 7/4 ≈ 1,56), « connexions » (1 + ln 7/2 ≈ 2,25),
  « paiement » (1 + ln 7/5 ≈ 1,34) ; cosinus de « pool connexions » recalculé sur les six textes exacts
  (N14 ≈ 0,59, R1 et R3 ≈ 0,10 à 0,11 selon la liste de mots vides, autres 0 ; angles ≈ 54° et 84°) ;
  RRF 2/61 ≈ 0,0328, 2/62 ≈ 0,0323, 2/63 ≈ 0,0317 ; RRF(PAS) = 1/64 ; MRR (1+1/2+0+1)/4 = 0,625 et
  5/6 ≈ 0,833 ; écarts au délai +2 et +6 ms ; fenêtres de 50 et 40 minutes ; 2/10 et 1/5 = 20 %.
- Classements rejoués : avec le comptage et TF-IDF, Q1 à Q5 mettent la source attendue au premier rang, Q6
  ne trouve rien ; la reformulation de l’essai B ramène bien [N14, R1, R3, PAS] ; « Quel réglage explique
  l’attente du pool de paiement ? » classe bien R1 et R3 devant N14.
- La séparation erreur de recherche / erreur de lecture, la règle de preuve et le refus de l’affirmation
  « le paiement a ralenti » sont bien amenés.

## Défauts corrigés, du plus gênant au moins gênant

### 1. La question d’ouverture n’est tranchée que dans un « en savoir plus »

L’introduction demande « Quelle réponse peux-tu défendre devant l’équipe, et avec quelles pièces ? ». La
réponse n’apparaît en entier que dans le complément replié de la carte « niveau de preuve » ; la carte visible
s’arrêtait à « La réponse doit le dire. ». Un lecteur qui ne déplie rien doit la reconstituer à partir de deux
cartes du chapitre 5.

**Correction** (carte « niveau de preuve ») : « La réponse défendable le dit. La note v2.14 annonce
10 connexions [N14] et la v2.14 est déployée depuis 14 h 02 [DEP], mais la taille active n’a pas été
mesurée. » Le complément ne répète plus la phrase : il explique que chaque fait porte sa pièce entre
crochets et renvoie au chapitre 5.

### 2. Rangs fusionnés juste après la carte sur la recherche hybride

La carte « voie lexicale » vient de dire qu’on garde une recherche par les mots à côté de la recherche dense.
La carte suivante commence par « Deux méthodes donnent deux listes » : le lecteur comprend la liste lexicale et
la liste dense. Or la fusion calculée réunit le comptage et TF-IDF, deux listes lexicales ; on ne le comprend
qu’au « en savoir plus » (« la fusion du comptage et de TF-IDF »).

**Correction** : « Ici, ce sont les deux listes lexicales calculées plus haut, celle du comptage et celle de
TF-IDF. En recherche hybride, on fusionnerait de la même façon la liste lexicale et la liste dense. »

### 3. N13 et N14 employés avant d’être présentés

Les cartes « erreur de recherche », « erreur de lecture » et « passages fournis » parlent de N13 et N14 ; le
dossier qui les nomme n’arrive qu’en cinquième carte. Le lecteur doit deviner que N14 est « la note v2.14 ».

**Correction** (carte « erreur de recherche ») : « La note de version v2.14, appelée N14 dans le dossier,
n’est pas dans les passages retenus. Le modèle répond « 40 connexions », lu dans N13, la note de la v2.13, ou
tiré de sa mémoire générale. »

### 4. La panne d’invalidation contredit la clé de mémoire

La carte « clé de mémoire » vient de poser que l’agent garde la référence N14, « pas le nombre 10 », et la
relit à chaque fois. Le complément de « invalidation » décrit ensuite un agent qui « relit sa mémoire, y trouve
10 ». Avec la conception de la carte précédente, cette panne ne peut pas arriver ; le lecteur ne sait plus ce
que la mémoire contient.

**Correction** : « Exemple de panne : la mémoire a gardé la valeur 10 au lieu de la référence, et rien ne
l’invalide. L’agent relit sa mémoire… »

### 5. D’où vient la recherche « pool connexions » ?

La question du cours est « Combien de connexions le pool de paiement autorisait-il… ». La carte « termes
communs » calcule sur « pool connexions » sans dire pourquoi deux mots seulement.

**Correction** : « Prenons une recherche courte, réduite à deux mots clés de la question du pool, « pool
connexions ». »

### 6. Pourquoi R1 et R3 passent devant N14 avant le reclassement

« Les traces R1 et R3 arrivent devant N14 » : rien ne l’explique, alors que N14 est première partout
ailleurs. Le calcul montre que c’est le mot « attente », absent de N14.

**Correction** : « …devant N14, car elles contiennent aussi le mot « attente », absent de N14. »

### 7. « Communauté » non définie dans le texte visible

La carte « recherche globale » s’appuie sur « des rapports écrits pour chaque communauté du graphe ». Le mot
n’est expliqué que dans le complément replié de la carte précédente.

**Correction** : « …chaque communauté du graphe, c’est-à-dire chaque groupe d’entités très reliées entre
elles. »

### 8. Accès « équipe » ambigu dans le texte des documents

Dans la liste des documents, PRIVE a l’accès « équipe », alors que l’introduction parle de « ton équipe » qui
pose la question. Le lecteur peut croire que son équipe a accès à PRIVE.

**Correction** : « PRIVE (v2.14, équipe d’exploitation) », comme dans le texte visible des cartes. En
anglais, *operations team*. Le libellé du schéma (*team only*) n’est pas modifié.

### 9. « La fonction de chemin »

Le complément de « graphe de preuves » parle d’une « fonction de chemin » jamais présentée (reste de l’atelier
du brouillon). Remplacé par « la recherche de chemin ».

## Points pour l’auteur

1. **Deux cas de test identiques ?** La carte « question sans réponse » distingue « N14 retirée → inconnu,
   aucune source » et « N13 seule en v2.14 → inconnu, aucune source de la bonne version ». Mais dans le dossier
   du cours, N13 est toujours présente quand N14 est retirée : le deuxième cas teste donc déjà le filtre de
   version, et on ne voit pas ce que le troisième ajoute. Le brouillon (fiche 20) a la même ambiguïté
   (« N18 retirée » / « N17 seule en 1.8 »). Faut-il un deuxième cas sans aucune note de version (N13 et N14
   retirées), ou un troisième où N13 est mal étiquetée v2.14 ? Non tranché.
2. **À qui appartient le pool ?** Le pool est « du service de paiement » (et, dans le cours LangGraph, le
   paiement y prend ses connexions à la base), mais c’est une version de l’API commandes (DEP) qui le
   réduit, et la carte « graphe de preuves » conclut sur « l’API commandes, le composant que la v2.14 a
   modifié [DEP] ». Un lecteur attentif se demandera pourquoi une version de l’API commandes change le pool
   du paiement. C’est un fait du fil rouge commun à cinq cours : à préciser une fois (par exemple « pool de
   connexions que l’API commandes ouvre vers le paiement ») ou à laisser.
3. **Horaire de l’exemple d’expiration.** « Si N14 change à 14 h 10 » tombe en plein incident (504 de
   14 h 07 à 14 h 40) sans lien avec lui ; un lecteur peut chercher un rapport. Un horaire neutre, comme dans
   l’exercice (9 h 20), éviterait la confusion. Laissé tel quel.

## Images à signaler

Aucune incohérence repérée entre les textes alternatifs des schémas et les cartes corrigées. Les schémas
eux-mêmes n’ont pas été ouverts un à un ; le schéma 48 (« only N13 in v2.14 ») porte l’ambiguïté du point 1.

## Contrôle

`pnpm valider` : sortie identique avant et après les corrections ; pour cette leçon, seulement les
avertissements anciens (titre de 7 mots, lignes de formule longues).

## Vérification

Vérification indépendante des corrections ci-dessus (diff relu carte par carte, en français et en anglais).

Confirmé :

- Fusion des rangs : pour « pool connexions », le comptage donne N14 (2), puis R1 et R3 (1, départagés par
  l’ordre du dossier) ; TF-IDF donne N14 ≈ 0,59, puis R1 et R3 ≈ 0,10 à 0,11. Les deux listes lexicales sont
  donc [N14, R1, R3], d’où 2/61 ≈ 0,0328, 2/62 ≈ 0,0323 et 2/63 ≈ 0,0317, comme dans le complément et le
  texte alternatif du schéma 22. La phrase ajoutée est exacte et lève l’ambiguïté avec la carte « voie
  lexicale ».
- Reclassement : après normalisation, « Quel réglage explique l’attente du pool de paiement ? » donne
  R1 = R3 = 3 termes communs (attente, pool, paiement) contre 2 pour N14 (pool, paiement) et 1 pour PAS ; la
  raison donnée (le mot « attente ») est la bonne. Même chose en anglais (« wait » absent de N14).
- Invalidation : la panne réécrite (« la mémoire a gardé la valeur 10 au lieu de la référence ») ne contredit
  plus la carte « clé de mémoire », qui garde la référence N14 ; le test proposé reste valable.
- N14 présentée dès la carte « erreur de recherche », « communauté » définie, PRIVE « équipe d’exploitation »
  cohérent avec les cartes 5 et « clé de mémoire », « recherche de chemin » : justes et alignés FR/EN.
- Aucun slug, statut ni image modifié ; YAML lisible.

Corrigé :

- Carte « niveau de preuve » : « La v2.14 annonce » → « La note v2.14 annonce » (c’est la note qui annonce,
  pas la version), en français et en anglais. Le complément répétait mot pour mot la phrase désormais visible ;
  il dit maintenant ce que montre cette rédaction (chaque fait porte sa pièce, ce qui n’est pas établi est dit)
  et renvoie au chapitre 5.
- Carte « termes communs » : « les deux mots clés » → « deux mots clés » (« paiement » et « 504 » sont aussi
  des mots clés de la question) ; lignes rebalancées.
- Carte « reclassement » : ajout de « absent de N14 » (« which N14 lacks ») pour que la raison soit complète ;
  lignes rebalancées dans les deux langues.

`pnpm valider` : 0 erreur ; pour cette leçon, seulement les avertissements anciens (lignes de formule longues).

## Décisions appliquées le 19 décembre

Les textes des documents du dossier (carte « dossier d’enquête » : DEP, N13, N14, PAS, R1, R2, R3, PRIVE) ne
sont pas modifiés : les calculs d’idf, de cosinus, de RRF et les traces de la fiche de faits restent valables.

### F1 et F2 (fil rouge commun) — point 2 de l’auteur

- **Introduction, F1** : ajout après la question « Ce pool est l’ensemble des connexions que le service de
  paiement ouvre vers sa base de données. L’API commandes appelle le service de paiement ; quand le pool est
  plein, la requête attend qu’une connexion se libère. »
- **Introduction, F2** (premier emploi du lien entre la v2.14 et le pool) : « note de version annonçant un pool
  de paiement réduit de 40 à 10 connexions (ce déploiement embarquait aussi la configuration du service de
  paiement) ».
- **Carte « graphe de preuves »** : « Le chemin rejoint l’API commandes, le composant que la v2.14 a modifié
  [DEP]. » devient « Le chemin rejoint l’API commandes, dont le déploiement v2.14 [DEP] a changé la
  configuration du pool du service de paiement [N14]. » Le complément ajoute : « La conclusion sur la v2.14
  s’appuie sur deux relations de plus, sourcées elles aussi : la v2.14 réduit le pool du paiement [N14], et elle
  est déployée à 14 h 02 [DEP]. » Le schéma 36 (chemin R1 → paiement ← API commandes) reste juste.

### Cas de test de la carte « question sans réponse » — point 1 de l’auteur

- Texte : « N14 retirée donne inconnu, aucune source de la bonne version, car N13 reste mais porte la v2.13.
  N13 et N14 retirées donnent inconnu, aucune note de version. »
- Complément : « Le deuxième cas teste le filtre de version autant que l’abstention : N13 reste dans le dossier
  et contient « 40 connexions »… Le troisième cas ne laisse aucune note de version : il teste l’abstention
  seule. Si le deuxième échoue et le troisième passe, le défaut vient du filtre de version, pas de la règle
  d’abstention. »
- Comportement de l’agent vérifié avec la trace « N14 retirée » de la fiche de faits : les deux essais ramènent
  [R1, R3, PAS] (N13 écartée par le filtre v2.14), valeur et source vides. Les cartes « abstention »,
  « invalidation » et la question du chapitre 6 (« taille du pool inconnue, aucune source ») restent justes. Avec
  N13 et N14 retirées, le dossier filtré est le même, donc la même trace.
- Schéma 48 redessiné : « N14 present → 10 », « N14 removed → unknown » (wrong version), « N13 and N14 removed
  → unknown » (no release note) ; texte alternatif mis à jour dans les deux langues.

### Horaire de l’exemple d’expiration — point 3 de l’auteur

- Carte « expiration » : « Si N14 change à 14 h 10 et que l’entrée expire à 15 h 00 » devient « Si N14 change
  le lendemain à 8 h 10 et que l’entrée expire à 9 h 00 » ; les cinquante minutes sont inchangées. Horaire
  choisi hors de l’incident et distinct de l’exercice (9 h 20 → 10 h 00, 40 minutes), pour que les deux
  réponses ne se confondent pas.
- Schéma 45 : libellés « source changed 8:10 » et « expiry 9:00 » ; texte alternatif mis à jour dans les deux
  langues.

`pnpm valider` : aucune erreur pour cette leçon ; seulement les avertissements anciens (titre de 7 mots, lignes
de formule longues), sans avertissement nouveau.

### Vérification des décisions

Relecture indépendante du 19 décembre, sur le diff de la leçon et les schémas 45 et 48 régénérés.

- **Documents du dossier** : les textes de DEP, N13, N14, PAS, R1, R2, R3 et PRIVE sont inchangés ; les calculs
  et les traces de la fiche de faits restent valables.
- **Carte « graphe de preuves »** : conclusion juste. [DEP] établit que la v2.14 de l’API commandes est déployée
  à 14 h 02 ; [N14] établit que la v2.14 fait passer le pool du paiement de 40 à 10 ; [R1] et [PAS] fondent le
  chemin. Le schéma 36 reste juste.
- **Carte « question sans réponse »** : les trois cas sont distincts (N14 présente ; N14 retirée avec N13 qui
  reste ; N13 et N14 retirées). Petite correction : le texte attribuait au deuxième cas la réponse « inconnu,
  aucune source de la bonne version », alors que l’agent répond partout ailleurs « taille du pool inconnue,
  aucune source » (cartes « abstention », « invalidation », question du chapitre 6, trace « N14 retirée » de la
  fiche de faits). Le texte devient « N14 retirée donne inconnu, aucune source. N13 reste, mais porte la v2.13,
  et le filtre de version l’écarte. N13 et N14 retirées donnent la même réponse, sans aucune note de version
  dans le dossier. » ; texte alternatif ajusté dans les deux langues. Les annotations du schéma (« wrong
  version », « no release note ») expliquent la raison et restent justes.
- **Carte « expiration »** : 8 h 10 → 9 h 00, cinquante minutes, cohérent dans le texte, l’alt et le schéma ;
  distinct de l’exercice (9 h 20 → 10 h 00, 40 minutes).
- **Langues** : français et anglais de même sens après correction. Schémas 45 et 48 lisibles, sans débordement.
