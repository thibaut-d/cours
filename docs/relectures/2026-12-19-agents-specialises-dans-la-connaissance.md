# Relecture « Relire pour comprendre » — Construire des agents spécialisés dans la connaissance

Date : 2026-12-19 (reprise du 2026-12-22). Leçon déjà relue par une autre session (commits « Situer le pool du
paiement… » et « Répondre à la question d’ouverture… ») : ses corrections sont gardées. Difficultés repérées à
la relecture éditoriale, pas observées chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **La situation supposait le parcours connu.** L’introduction partait de « ton équipe pose une question » sans
   dire ce qu’est une erreur 504, qui enquête, ni pourquoi une requête attend 30 s. Le lien entre le délai de la
   passerelle et l’attente du pool restait à deviner. L’introduction pose maintenant la situation des cours
   voisins (v2.14, passerelle qui coupe à 30 s, ingénieur d’astreinte), le chemin d’une commande jusqu’au pool,
   puis la question qui bloque. Une nouvelle première carte, « pool de connexions », montre le pool et la
   queue sur un schéma, avec un point d’interrogation à la place de la taille cherchée.
2. **Le dossier était présenté après les cartes qui l’utilisent.** N13, N14, R1, R3 et PAS servaient dans les
   cartes d’erreur et de passages fournis, alors que la carte « dossier d’enquête » venait en cinquième
   position. Elle passe en troisième, juste après le RAG, et définit la trace et le niveau d’accès.
3. **Pas de plan du cours.** Sept chapitres s’enchaînaient sans annonce. L’introduction dit maintenant quel
   obstacle lève chaque chapitre.
4. **Explications restées dans les volets repliés alors que des questions en dépendent.** Pourquoi filtrer
   avant de classer (version et droits), pourquoi le RAG évite de réentraîner le modèle, et la limite du
   reclassement (il ne rattrape pas un passage absent) passent dans le texte visible. La question « Le
   reclassement peut-il rattraper la question sans mot commun ? » avait sa réponse seulement dans un volet.
5. **Le rôle public apparaissait sans définition** dans le filtre de droits. La carte dit qui a quel rôle dans
   les exemples du cours.
6. **Choix non justifiés.** Le seuil des « deux premiers résultats » de la règle de preuve est présenté comme
   un choix du cours, à régler sur l’évaluation. La reformulation fixe répondait mal à la question « comment
   l’agent sait-il quoi ajouter ? » : la carte dit qu’il ne traite qu’un type de question.
7. **Pas de vue d’ensemble de la recherche ni de réponse finale assemblée.** Nouvelle carte de synthèse
   « chaîne de recherche » (filtres, voies, fusion, reclassement, avec la conséquence pour le diagnostic) et
   nouvelle carte « réponse défendable » (faits cités, interprétation, inconnu), qui répond à la question
   d’ouverture en entier.
8. **Carte « question sans réponse » confuse.** Les trois cas de test étaient mêlés dans une phrase ; ils sont
   numérotés, avec la conclusion de diagnostic dans le texte visible.
9. **Mots non définis** : « instance » (niveau de preuve), « trace » (dossier).

Trois questions ajoutées : ce que la trace R1 dit (et ne dit pas) de la taille du pool, le reclassement face au
filtre de droits, la correction d’une phrase « le pool était saturé ». Mêmes changements dans la version
anglaise.

## Illustrations ajoutées

Dix visuels, chacun regardé avant intégration.

- Générés par Codex, sans texte : le bureau d’astreinte et ses deux notes presque identiques (illustration de
  la leçon) ; une pièce à conviction étiquetée à côté d’un sachet sans étiquette (exemple de « passage
  traçable ») ; un meuble de classement au tiroir cadenassé (exemple de « filtre de droits ») ; un tableau
  d’enquête dont chaque fil porte une pince (exemple de « graphe de preuves ») ; des feuilles de réglage et une
  enveloppe scellée (exemple de « test réservé »). Ce sont des comparaisons, présentées comme telles.
- Dessinés en SVG, parce que les étiquettes ou les valeurs doivent être exactes : le chemin d’une requête
  jusqu’au pool (carte « pool de connexions ») ; la chronologie du dossier, 14:02 à 14:12:17 (volet de
  « niveau de preuve ») ; mémoire paramétrique et non paramétrique (volet du RAG) ; la chaîne de recherche
  (nouvelle carte) ; la réponse défendable en trois parties (nouvelle carte).

## Points à trancher par l’auteur

- La leçon garde ses requêtes R1, R2, R3, alors que le cours MCP nomme ses requêtes d’exemple R-1042, R-1043 et
  R-1044. Les deux dossiers sont distincts ; harmoniser n’est pas nécessaire, mais un lecteur du parcours peut
  le remarquer.

## Vérification indépendante

Date : 2026-12-22. Agent distinct de celui qui a fait la reprise (AGENTS.md § 6 et § 6 bis). Relecture
éditoriale, pas d’essai auprès d’un lecteur.

Vérifié sans changement :

- **Incident** conforme aux cours LangGraph, Claude Agent SDK et MCP : v2.14 de l’API commandes à 14 h 02,
  pool du service de paiement vers sa base réduit de 40 à 10, passerelle qui coupe à 30 s, premières 504 à
  14 h 07. La leçon ne cite pas le p99 (1,1 s → 30 s) : pas de contradiction. Chronologie du schéma 55 conforme
  aux textes exacts DEP, R1, R2, R3 (14:02, 14:08:06, 14:09:41, 14:12:17).
- **Calculs refaits** : 30 002 − 29 950 = 52 ms ; écarts au délai +2 et +6 ms ; idf 1,56, 2,25 et 1,34 ;
  RRF 1/61 + 1/61 ≈ 0,0328 ; MRR 5/6 ≈ 0,833.
- **Affirmations techniques** conformes aux sources citées : mémoire paramétrique et non paramétrique, index
  remplaçable sans réentraîner (Lewis et al., 2020) ; reclassement limité à sa liste d’entrée ; filtres de
  version et de droits appliqués avant le classement ; RRF avec k = 60 (Cormack et al., Elastic) ; BM25
  d’Elasticsearch (k1 = 1,2 ; b = 0,75) ; idf lissé de scikit-learn ; SQuAD 2.0.
- **Corrections de la relecture précédente** (commits « Situer le pool du paiement… » et « Répondre à la question
  d’ouverture… ») toujours en place : pool situé dans l’introduction, configuration du paiement embarquée par la
  v2.14, chemin du graphe sourcé [DEP] [N14], expiration le lendemain à 8 h 10, trois cas de test séparés.
- **Ordre des notions** après le déplacement de la carte « dossier d’enquête » : N13, N14, PAS, R1, R3, trace
  et niveau d’accès sont présentés avant les cartes d’erreur et de passages fournis.
- **Images** : les dix visuels regardés. Les cinq SVG ont un texte exact et repris dans leur `alt`. Les cinq photos
  ne contiennent aucun texte lisible ni personne ; chacune est expliquée par le texte de son exemple (ou par
  l’introduction, pour les deux notes presque identiques), et elles sont donc gardées.
- **Alignement FR/EN** : mêmes cartes, mêmes exemples, mêmes questions, dans le même ordre.

Corrigé, dans les deux langues :

1. **Délai de la passerelle mal attribué.** « Si l’attente dépasse 30 s, la passerelle coupe » (introduction et
   carte « pool de connexions ») contredisait R1, dont l’attente du pool vaut 29 950 ms, sous 30 s. Remplacé par
   « Si la réponse n’est pas revenue au bout de 30 s ».
2. **Notion employée avant d’être présentée.** Le volet de la carte « pool de connexions », placée en première
   position, parlait des traces et de R1 avant la carte « dossier d’enquête ». Il présente maintenant la trace
   et renvoie au dossier, deux cartes plus loin. Le volet du RAG annonce que la note ajoutée s’appelle N14 dans
   le dossier de la carte suivante (le schéma 56 porte « add N14 »).
3. **Plan de l’introduction inexact.** « Le chapitre 1 sépare les deux façons dont une recherche échoue » :
   l’erreur de lecture n’est pas un échec de la recherche. Remplacé par « les deux façons dont une réponse
   fausse se produit », comme dans l’introduction du chapitre.
4. **Rôle cité avant le chapitre 2** dans le volet « passages fournis » : précisé « rôle de la personne qui
   demande, chapitre 2 ».
5. **Alt du schéma 58** : les titres des cadres sont en minuscules dans l’image (« facts », « interpretation »,
   « unknown ») ; l’`alt` les écrivait avec une majuscule.
6. **Photos** : le sachet du fond de `exemple-scelle.webp` est vide (ajouté à l’`alt`) ; les feuilles de
   `exemple-enveloppes.webp` ne sont pas annotées, le texte dit maintenant « les feuilles de gauche, sous le
   crayon ».

`pnpm valider` : 0 erreur pour cette leçon (avertissements de longueur seulement, déjà présents).

Point laissé à l’auteur : l’introduction annonce les premières 504 à 14 h 07 (repris des cours voisins), alors que
la première trace du dossier, R1, date de 14 h 08 min 06 s. Ce n’est pas une contradiction, les traces sont des
exemples, mais une phrase pourrait le dire.
