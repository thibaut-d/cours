# Relecture « Relire pour comprendre » — Diagnostiquer un assistant RAG

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **L’incident n’était jamais raconté.** L’introduction enchaînait ticket, modèle de langue, RAG, outil et
   « une erreur de destination » sans dire laquelle. Le lecteur ignorait que l’assistant avait répondu « file
   grise » le 12 juin alors que la règle disait bleu, pourquoi l’écriture était suspendue, et que quatre
   exécutions A, B, C, D allaient servir de fil. Nouvelle introduction : la situation, le problème (une réponse
   fausse ne dit pas où elle est née), les cinq endroits possibles de la panne, ce que le lecteur sait déjà (avec
   le nom de la leçon sur le classifieur) et ce qu’il saura faire.
2. **Des exécutions apparaissaient au milieu d’une carte d’une autre exécution.** C surgissait dans la carte
   « budget de contexte », placée après la fidélité et la citation, alors que l’introduction du chapitre annonçait
   l’ordre classement → contexte → réponse. La carte vient maintenant juste après « contexte transmis » et
   l’introduction annonce C. D surgissait au chapitre 4, consacré aux tests de génération : la carte « état
   final » ouvre désormais le chapitre 5, consacré à l’écriture.
3. **Notions utilisées avant d’être définies.** La « recherche » servait avant la carte RAG (placée en
   troisième) ; la consigne (prompt) apparaissait dans l’introduction du chapitre 1 sans définition ; « passage »
   n’était jamais expliqué ; « outil » n’était pas défini (le modèle n’écrit pas lui-même dans la base). La carte
   RAG passe en tête, la consigne est définie au premier emploi, un exemple explique les passages, la carte
   « état final » définit l’appel d’outil.
4. **Le mécanisme du classement manquait dans le texte visible.** Pourquoi P1 passe devant P2, et pourquoi on ne
   garde que trois passages, n’étaient évoqués que dans un volet replié. La carte « rang de sélection » explique
   le score de similarité, aveugle aux dates, et le coût d’un contexte plus long ; le filtre de validité en
   découle.
5. **L’idempotence était faite sans être nommée.** La carte « reprise contrôlée » mêlait la clé unique par
   demande et l’ouverture progressive. Elle est scindée : nouvelle carte « clé d’idempotence » (la confirmation
   perdue, la demande 17 et le ticket 81), puis « reprise contrôlée » (petite part des demandes, comptage des
   doublons, arrêt au premier doublon), qui répond enfin à la question de départ.
6. **Choix non justifiés et transitions absentes.** Pourquoi commencer par l’index (l’ordre amont → aval), pourquoi
   la trace écarte déjà l’hypothèse d’une mauvaise lecture dans A, pourquoi mesurer un rappel après une seule
   trace, pourquoi le modèle varie d’un essai à l’autre (tirage parmi les mots probables), pourquoi un seul échec
   bloque (condition fixée avant le test, pas un taux) : chaque point a maintenant sa phrase.
7. **Pas de synthèse visible.** La carte « première divergence » est présentée comme le résumé de l’enquête, avec
   un schéma des quatre pannes sur une seule chaîne.

Cinq questions ajoutées : la réponse de référence avant les traces, le classement de P1 devant P2, laquelle de A
ou B est fidèle à son contexte, les dix essais plutôt qu’un, la demande 17 renvoyée avec la même clé. Mêmes
changements dans la version anglaise (cartes, ordre, images ; textes et `alt` traduits).

## Illustrations ajoutées

Neuf visuels nouveaux, chacun regardé avant intégration, plus la photo d’ouverture réemployée :

- Générés par Codex : la pompe à l’arrêt avec son étiquette et la tablette de l’assistant (illustration de la
  leçon) ; le fichier de bibliothèque (exemple de la carte « index documentaire ») ; les deux corbeilles grise et
  bleue, le bon de travail dans la grise (exemple de « état final ») ; le bouton d’appel d’ascenseur (exemple de
  « clé d’idempotence »).
- Dessinés en SVG (`schemas/`) : la chaîne en huit étapes, de la demande au ticket (exemple de la carte RAG) ;
  les scores de similarité et la coupure k = 3, scores déclarés fictifs (exemple de « rang de sélection ») ;
  le champ « file » suivi de la réponse à la ligne stockée (volet de « état final ») ; la reprise progressive
  (image de « reprise contrôlée ») ; les quatre pannes A, B, C, D placées sur la chaîne (exemple de « première
  divergence »).
- L’ancienne photo d’ouverture (manuel et pompe) devient l’exemple de « passage de référence ».

## Points à trancher par l’auteur

- Les scores de similarité 0,82 / 0,79 / 0,77 / 0,76 sont inventés pour l’illustration et présentés comme
  fictifs.
- La conséquence métier de la mauvaise file (« le ticket aurait attendu dans une file qui ne traite plus ce type
  de demande ») est déduite de la règle, pas tirée d’une source.

## Vérification indépendante

Faite par un agent distinct de celui qui a repris la leçon (AGENTS.md § 6 et § 6 bis). Calculs refaits (rappel
0 ÷ 1 et 1 ÷ 1, 1 ÷ 2 ; budget 120 − 100 = 20 jetons pour les 60 de P2, soit 40 coupés ; 5 ÷ 6 ≈ 83 %), les cinq
schémas SVG et les quatre images générées regardés : sujets justes, textes exacts, `alt` complets, aucune personne
ni logo. Corrections faites, dans les deux langues :

- Chapitre 1 : la question « Ont-elles échoué au même endroit ? Le chapitre 3 tranchera » contredisait
  l’introduction, qui annonce déjà que chaque exécution échoue à un endroit différent. Elle devient « La même
  réponse fausse cache-t-elle la même panne ? L’introduction annonce que non ; le chapitre 3 montrera pourquoi. »
- Chapitre 2 : l’introduction proposait « P2 manque dans l’index » alors que la trace de A montre P2 au quatrième
  rang du classement, donc présent dans l’index. La piste devient « l’index ne contient pas la bonne version de
  P2 », et la carte « index documentaire » part de la trace (un passage nommé P2 a été classé) pour expliquer
  pourquoi on vérifie encore son texte.
- Chapitre 4 : « le modèle choisit chaque mot par tirage » devient « chaque jeton », le terme défini au
  chapitre 3 ; même correction dans la réponse à la question sur les dix essais.
