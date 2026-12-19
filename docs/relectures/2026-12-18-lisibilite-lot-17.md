# Seconde relecture de lisibilité — lot 17

Date : 2026-12-18. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md),
plan [relecture de lisibilité du supérieur](../superpowers/plans/2026-12-17-relecture-lisibilite-superieur.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur.

Leçon : [Évaluer et superviser des agents IA](../../contenu/superieur/data-sciences/evaluer-et-superviser-des-agents-ia/lecon.yaml)
(7 chapitres, 40 cartes). Pas de compte rendu de première passe pour cette leçon ; contexte lu dans TODO.md, la
[conception](../superpowers/specs/2026-12-17-superviser-des-agents-design.md) et la
[fiche de faits](../recherche/2026-12-17-superviser-des-agents-faits.md). Chaque correction est faite aussi dans
`lecon.en.yaml`.

## Ce qui tient

- Tous les calculs sont justes, refaits règle par règle sur les six cas. A (dernier nombre) : direct 10,
  synonyme 10, historique 40, inverse 40 (faux), absent abstention, ambigu 40 (faux), soit 4/6. B (premier
  nombre) : 40, 40, 40 sur N13, 10, abstention, 10, soit 3/6. C (marqueur « à » ou « désormais de ») : 6/6.
  Deux dénominateurs : A 1/2 et 3/4, B 1/2 et 2/4, C 0/2 et 4/4. Spans : 18 × 3 + 6 = 60 ; exercice D :
  6 × 3 + 2 = 20. Durées : max(80, 60) + 40 = 120 ms, travail cumulé 180 ms, double comptage 300 ms ;
  exercice 70 + 30 = 100 ms et 150 ms. Production : 27 − 8 = 19 points, 760 − 420 = 340 ms. Phrase négative :
  le premier « à » suivi d’un nombre est bien « à 40 ».
- La question d’ouverture est tranchée : la correction B casse direct et synonyme (chapitre 4), la première
  divergence est à l’extraction, et le chapitre 7 conclut que C continue les essais sans être mis en service.
- Le message central tient d’un bout à l’autre : le score signale le cas, la trace montre l’étape.
- Les noms d’API viennent de la fiche de faits (`set_tracer_provider` ignoré au second appel, statut
  UNSET/OK/ERROR, défaut `parentbased_always_on`).

## Défauts corrigés, du plus gênant au moins gênant

### 1. Les versions A, B, C, les « lecteurs », le banc et les six cas servent avant d’être présentés

L’introduction annonce « comparer trois versions » mais ne dit ni qui elles sont ni d’où vient C. Le
chapitre 2 affiche l’attribut `banc.lecteur: A, B ou C` ; le chapitre 3 parle des « six questions du cours »,
de « 18 demandes synthétiques » et d’« une racine par cas ». Le mot « lecteur » et les six cas ne sont définis
qu’au chapitre 4. A, B et C n’apparaissent avant que dans un « en savoir plus » replié du chapitre 1.

**Ce que le lecteur devait deviner** : qu’il existe trois règles de lecture, que « lecteur » veut dire
« version de l’agent », et d’où viennent 6 et 18.

**Correction** : un paragraphe ajouté à l’introduction de la leçon : « Le cours compare trois versions de
l’agent. Elles cherchent de la même façon et ne diffèrent que par la règle qui lit le nombre : on les appelle
donc les trois lecteurs. A est la version d’origine, B la correction, C une troisième règle. Un banc d’essai,
un petit programme, rejoue sur chacune six questions de test, les cas, dont la réponse attendue est connue. »
Au chapitre 3, « 18 demandes synthétiques seulement (six cas pour trois lecteurs) ».

### 2. « Version » a deux sens : la version de l’agent et la version de l’API

« Trois versions de l’agent » (A, B, C) côtoie « le filtre de version », « le choix de la version » (v2.13 ou
v2.14) et, dans la carte « jeu de référence », « une situation, une version et la sortie attendue », où la
version est celle de l’API. Au chapitre 5, la carte « jeu de données » met « la version » dans les entrées,
et la carte suivante fait « passer une version » (de l’agent) sur le jeu.

**Ce que le lecteur devait deviner** : à chaque occurrence, s’il s’agit de A/B/C ou de v2.13/v2.14. Le filtre
de version, qui explique pourquoi N13 est écartée, n’était nommé que dans un complément replié.

**Correction** : l’introduction présente le filtre (« Un filtre de version écarte les documents des autres
versions de l’API ; ici, la question porte sur la v2.14. », formulation revue à la vérification) ; « version de l’API » partout où il s’agit de v2.13/v2.14 (cartes
trace, score, jeu de référence, jeu de données) ; « numéros de version » dans la carte trois lecteurs.
« Version » seul désigne désormais A, B ou C.

### 3. « Équipe » désigne trois groupes différents

« Une équipe remarque une erreur » (celle qui maintient l’agent), « l’équipe reçoit une valeur fausse »
(celle qui a posé la question), « une équipe pourrait régler le service » (l’exploitation), « seuil fixé par
l’équipe ». Le chapitre 1 disait aussi que l’agent doit « répondre aux équipes d’exploitation », alors que la
note PRIVE est réservée à cette équipe et que le cours voisin fait poser la question par le rôle public.

**Correction** : « l’équipe de l’agent, qui le maintient » à la première occurrence, puis « l’équipe de
l’agent » ; « la personne qui a posé la question » dans l’échec silencieux ; « l’équipe d’exploitation
pourrait régler le pool » pour le cas ambigu. La question du chapitre 1 devient « laquelle peut être mise en
service ? », qui est bien celle que tranche le chapitre 7.

### 4. A et B désignent aussi deux recherches dans l’exemple du chemin critique

La carte « chemin critique » parle de « la recherche A » et « la recherche B » (schéma : *search A*,
*search B*), au milieu d’une leçon où A et B sont des lecteurs. « Accélérer A de 20 ms » peut se lire comme
un réglage du lecteur A.

**Correction** : « Ici, A et B nomment les deux recherches, pas les lecteurs A et B. » Le schéma n’est pas
modifié (voir « Images à signaler »).

### 5. Le modèle juge note un « rapport » qui n’existe nulle part

La carte « modèle juge » trie « trois phrases d’un rapport », alors que l’agent du cours répond seulement par
une valeur et une source. Elle oppose aussi « une durée » à une justification, alors que le critère du cours
porte sur une valeur et une source.

**Correction** : première phrase « Une valeur et sa source se comparent exactement ; une justification
rédigée, comme un rapport d’incident, demande une grille de lecture. » Dans le complément : « Supposons que
l’agent rédige aussi un court rapport sur l’incident » et l’origine de 30 002 ms (« d’après la trace R1 du
dossier », document du cours sur les agents de connaissance).

### 6. L’introduction du chapitre 3 promet une cause qu’elle ne donne pas

« Ce chapitre […] montre pourquoi le premier essai a donné un fichier vide. » La carte « fichier de traces
vide » donne la méthode et la correction retenue (ALWAYS_ON et shutdown), jamais la cause constatée.

**Correction** : « montre comment chercher pourquoi le premier essai a donné un fichier vide ». La cause
elle-même est laissée à l’auteur (point 1 ci-dessous).

### 7. La note PRIVE arrive sans présentation

Le chapitre 3 écrit « La note PRIVE est réservée à l’équipe d’exploitation », sans dire d’où vient ce
document, et parle d’une « trace publique », notion absente du cours.

**Correction** : « La note d’astreinte PRIVE, vue dans le cours sur les agents de connaissance, est réservée
à l’équipe d’exploitation : sa référence ne doit apparaître dans aucune trace que d’autres peuvent lire. »

### 8. La décision sur A et B n’est pas dite au chapitre 7

La question du cours porte sur les trois versions ; la carte « avis de mise en service » ne parle que de C.
**Correction** : « A et B échouent déjà au contrôle des six cas. » ajouté avant la conclusion sur C.

### 9. Le nom de span « diagnostic » se confond avec les paragraphes « Diagnostic : »

Dans la carte « ordre d’export », « on lit donc recherche, extraction, puis diagnostic » est suivi deux lignes
plus bas de « Diagnostic : ne jamais se fier… ». **Correction** : « puis la racine « diagnostic » ».

### 10. Petites précisions

- Statut d’un span : « non défini par défaut, OK ou en erreur » (la valeur OK manquait ; fiche de faits).
- Texte alternatif du p95 : « la moyenne est plus basse » (accord).

## Points pour l’auteur

1. **Cause du fichier de traces vide.** La conception (fiche 9 du brouillon) et la fiche de faits ne disent
   pas quel maillon manquait. Or le cours montre que le défaut d’échantillonnage du SDK garde tout, et que
   `shutdown` n’est qu’une précaution avec `SimpleSpanProcessor`, le processeur du code montré. La
   « correction retenue » (ALWAYS_ON et shutdown) ne correspond donc à aucune cause visible. Faut-il nommer la
   cause constatée (variable `OTEL_TRACES_SAMPLER` réglée ailleurs, second `set_tracer_provider`, processeur
   par lots sans arrêt…) ?
2. **Qui interroge l’agent ?** Le cours voisin fait poser la question par le rôle public et réserve PRIVE à
   l’équipe d’exploitation ; la version d’origine de ce cours disait que l’agent répond « aux équipes
   d’exploitation ». La relecture a retiré cette mention (question devenue « laquelle peut être mise en
   service ? »). À confirmer.
3. **Origine de C.** Le cours dit seulement « une troisième règle ». Si le brouillon dit qui l’a proposée et
   pourquoi (par exemple pour réparer B), une phrase de plus dans l’introduction aiderait.

## Images à signaler

- `12-chemin-critique.webp` : les libellés *search A* et *search B* reprennent les
  lettres des lecteurs. Le texte le précise désormais ; renommer en *search 1* et *search 2* éviterait la
  confusion (modifier le SVG puis l’`alt`).
- `24-regression-masquee.webp` : les lignes historique et absent n’ont pas de nom (l’`alt` le dit). Un lecteur
  qui lit le tableau sans le texte ne sait pas quels cas elles représentent.

## Vérification

Vérification indépendante du 2026-12-18, sur `git diff` des deux fichiers de la leçon.

**Confirmé**

- Le paragraphe ajouté à l’introduction présente A, B, C, les lecteurs, le banc et les six cas sans donner de
  résultat : il dit seulement que A est l’origine, B la correction, C une troisième règle. Le chapitre 7 garde
  sa conclusion (C continue les essais) ; « A et B échouent déjà au contrôle des six cas » reprend les totaux
  4/6 et 3/6 du chapitre 4.
- « Version de l’API » est appliqué aux occurrences v2.13/v2.14 (cartes trace, score, jeu de référence, jeu de
  données) ; « version » seul reste pour A, B, C (chapitres 4, 5, 6, 7) ; « numéros de version » dans la
  carte trois lecteurs est juste.
- Les trois groupes sont cohérents dans tout le cours : « l’équipe de l’agent » (introduction, trois lecteurs,
  alerte utile), « la personne qui a posé la question » (échec silencieux), « l’équipe d’exploitation »
  (cas ambigu, PRIVE). Les autres « équipe » restants (PRIVE pour « une équipe qui n’y a pas accès »,
  plateformes « pour une équipe ») ne désignent pas l’un de ces groupes et sont sans ambiguïté.
- Le « rapport » du modèle juge est bien présenté comme une hypothèse (« Supposons que l’agent rédige
  aussi… ») ; la trace R1 à 30 002 ms existe dans le dossier du cours sur les agents de connaissance.
- PRIVE : ce cours la dit « note d’astreinte réservée à l’équipe d’exploitation », exactement ce que dit la
  leçon agents-specialises-dans-la-connaissance (carte dossier et filtre de droits).
- Statut d’un span UNSET/OK/ERROR ; 18 = 6 × 3 ; accord « plus basse » ; alignement français-anglais de
  toutes les corrections.

**Corrigé**

- Introduction : « Un filtre de version ne lui laisse que les notes de la version de l’API concernée » était
  inexact, le filtre porte sur tous les documents et garde aussi ceux valables pour toutes les versions (PAS),
  ainsi que DEP et les traces. Remplacé par « Un filtre de version écarte les documents des autres versions de
  l’API ; ici, la question porte sur la v2.14. » (et l’anglais).
- Texte alternatif de la carte « jeu de données » : « la version » devient « la version de l’API », comme
  dans le complément de la même carte (le texte du schéma, « question, version », n’est pas touché).

Validateur : 0 erreur ; les avertissements de la leçon portent sur des lignes de formule non modifiées.

## Décisions appliquées le 19 décembre

1. **Fil rouge (F1, F2).** Introduction, premier paragraphe : « Le service de paiement ouvre un pool de
   connexions vers sa base, et l’API commandes, sur la route /commandes, appelle ce service. Le déploiement
   v2.14 de l’API commandes, à 14 h 02, embarquait aussi la configuration du service de paiement : il a réduit
   ce pool de 40 à 10 connexions. Le pool saturé, les requêtes ont attendu une connexion, et la passerelle les
   a coupées au bout de 30 s : ce sont les erreurs 504. » (et l’anglais).
2. **Cause du fichier de traces vide.** Vérifié sur la documentation et le code source d’OpenTelemetry Python
   (`TracerProvider` lit l’environnement seulement quand aucun `sampler` n’est donné ; `always_off` n’échantillonne
   rien ; `SimpleSpanProcessor` transmet chaque span terminé, `BatchSpanProcessor` regroupe) : la décision tient,
   source ajoutée à la fiche de faits. Carte « fichier de traces vide » : « Au premier essai, c’est le premier
   point qui cédait. La variable d’environnement OTEL_TRACES_SAMPLER valait always_off là où tournait l’agent.
   Le code ne donnait pas d’échantillonneur au fournisseur : le SDK a donc lu cette variable et n’a gardé aucun
   span. Les scores, eux, ne passent pas par l’échantillonneur. » puis « Correction retenue : passer
   sampler=ALWAYS_ON au TracerProvider, ce qui l’emporte sur la variable. On appelle aussi shutdown à la fin,
   par précaution : avec SimpleSpanProcessor, chaque span part dès sa fin, mais l’appel devient indispensable
   avec un processeur par lots. » Question ajoutée au chapitre 3 : « Au premier essai, pourquoi le fichier de
   traces était-il vide ? ». L’exercice « Que vérifier en premier ? » (la chaîne complète) reste juste.
3. **Qui interroge l’agent.** Confirmé (rôle public ; PRIVE réservée à l’équipe d’exploitation) : rien changé.
4. **Origine de C.** Introduction : « C une troisième règle, écrite après les échecs de A et de B. »
5. **Schéma 12-chemin-critique.** Libellés « search 1 » / « search 2 » ; `alt` et texte de la carte parlent de
   la recherche 1 et de la recherche 2 ; la phrase « Ici, A et B nomment les deux recherches, pas les lecteurs
   A et B » est supprimée.
6. **Schéma 24-regression-masquee.** Lignes nommées « history » et « missing » (noms du schéma 21). Le
   contrôle des schémas limite à dix textes : les en-têtes A, B, C ont donc été fusionnés avec les totaux,
   sous le tableau (« A 4/6 », « B 3/6 », « C 6/6 »), et le tableau remonté de 30 px. `alt` réécrit en
   conséquence dans les deux langues.

### Vérification des décisions

Vérification indépendante du 19 décembre (diff de la leçon, de la fiche de faits et des deux schémas).

- **Fichier de traces vide** : cause exacte (le constructeur `TracerProvider` ne lit `OTEL_TRACES_SAMPLER` que
  sans `sampler` donné) et cohérente avec le code du chapitre 3 (`TracerProvider(sampler=ALWAYS_ON)`, carte
  « échantillonnage »), avec la carte « arrêt » (précaution avec `SimpleSpanProcessor`), avec les points de
  contrôle (le premier, « span enregistré », est celui qui cédait), avec l’exercice « Que vérifier en
  premier ? » et avec la nouvelle question. Source ajoutée à la fiche de faits, conforme.
- **Origine de C** : « écrite après les échecs de A et de B » annonce le contexte sans dire si C tient face au
  contre-exemple négatif du chapitre 7. Conforme.
- **Recherche 1 / 2** : appliqué au schéma, à l’`alt` et à la carte ; aucun renvoi aux recherches A et B ne
  reste, l’exercice parle de « celle de 70 ms ». Une seule retouche : l’`alt` du schéma 12 accolait deux
  nombres (« la recherche 1 80 ms ») ; il dit maintenant « en parallèle, la recherche 1 dure 80 ms et la
  recherche 2 60 ms » (et l’anglais).
- **Schéma 24** : lisible, juste (A 4/6, B 3/6, C 6/6 ; croix et coches conformes au détail de la carte),
  lignes history et missing nommées ; `alt` et carte cohérents.
- Français et anglais identiques en sens ; YAML valide.
