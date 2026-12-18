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
