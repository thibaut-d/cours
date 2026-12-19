# Seconde relecture de lisibilité — lot 14 : Concevoir et intégrer des outils avec MCP

Date : 2026-12-18. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md),
plan [relecture de lisibilité du supérieur](../superpowers/plans/2026-12-17-relecture-lisibilite-superieur.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur.

Leçon : [lecon.yaml](../../contenu/superieur/data-sciences/concevoir-des-outils-mcp/lecon.yaml) et
[lecon.en.yaml](../../contenu/superieur/data-sciences/concevoir-des-outils-mcp/lecon.en.yaml) (7 chapitres,
50 cartes). Pas de compte rendu de première passe. Relectures antérieures consultées : TODO.md (section
« Concevoir et intégrer des outils avec MCP »), [conception](../superpowers/specs/2026-12-17-mcp-design.md).
Faits techniques confrontés à la [fiche de faits MCP](../recherche/2026-12-17-mcp-faits.md). Fil rouge comparé,
sans les modifier, aux cours « Construire des agents avec LangGraph », « Automatiser des tâches avec Claude
Agent SDK » et « Concevoir des systèmes multi-agents ».

## Ce qui tient

- Le cours répond à son ticket : la carte « conclusion prudente » sépare faits, hypothèse et vérifications
  manquantes, et laisse le retour à v2.13 à un humain.
- Calculs refaits, tous justes : 2 × 3 = 6 connecteurs contre 2 + 3 = 5 ; 5 × 20 = 100 contre 25 ;
  30 004 000 µs ÷ 1 000 = 30 004 ms ; 30 004 000 ms font environ 8,3 h (« plus de 8 heures ») ;
  30 004 500 µs donne un reste de 500 ; exercices 29 998 000 → 29 998 et 30 001 700 → fraction à signaler ;
  écarts au délai 30 004 − 30 000 = 4 ms et 30 001 − 30 000 = 1 ms ; attentes du pool (29 960 et 29 985 ms)
  inférieures aux durées ; grille 3 triplets + délai + hypothèse + vérification = 6 points.
- Fil rouge identique aux cours voisins : v2.14 à 14 h 02, pool de 40 à 10, 412 lignes « pool exhausted »
  entre 14 h 05 et 14 h 40, p99 de 1,1 s à 30 s, délai de 30 s. Les valeurs de R-1042, R-1043 et R-1044
  (504 / 30 004 ms / 29 960 ms ; 200 / 180 ms / null ; 504 / 30 001 ms / 29 985 ms) sont celles que reprend le
  cours multi-agents. Le nom complet `mcp__incident__…` est le même que dans le cours Agent SDK.
- Faits MCP conformes à la fiche : révision courante 2026-07-28 sans poignée de main, `_meta`,
  `server/discover` facultatif pour le client ; codes -32601, -32602 (outil inconnu), -32603 ; entrée
  invalide rendue avec `isError` ; règle stdout de stdio ; pas de session HTTP en 2026-07-28 ; audience du
  jeton et interdiction de le transmettre ; SDK Python v2 (`Client`, `is_error`, `structured_content`) ;
  `MCPAdapter` sans ressources ni prompts ; `allowed_tools` qui ne restreint pas, `dontAsk`,
  `strict_mcp_config`, `ResultMessage` avec `is_error` possible sous `success`.
- Le vocabulaire « demande » (message JSON-RPC) et « requête » (R-1042, requête HTTP) est tenu en français ;
  l’anglais distingue *protocol request* et *request*.

## Défauts corrigés, du plus gênant au moins gênant

Tous corrigés dans les deux langues.

### 1. « Trace » a trois sens

Le mot désigne la trace d’exécution d’un agent (« relire la trace de l’exécution », « vérifie dans la trace
que la valeur provient… »), le résultat de `trace_requete` pour une requête (« trois traces comparées »,
« Trois traces ne prouvent pas la cause ») et les messages de débogage (« les traces techniques vont sur la
sortie d’erreur », « Garde leur type dans les traces »). Au chapitre 7, la grille, les exercices et la
conclusion passent d’un sens à l’autre d’une carte à la suivante : le lecteur doit deviner à chaque fois s’il
s’agit de la trace de l’agent ou de celle d’une requête.

**Correction** : « trace d’exécution » pour l’agent (introduction du chapitre 3, identifiant de message,
version du protocole, trois familles d’erreurs, localiser la panne, fin contrôlée, grille, exercices du
chapitre 7) ; « requêtes tracées » ou « le résultat de trace_requete » pour les requêtes (ce qu’il faut
observer, conclusion prudente et sa question) ; « journaux du serveur » pour stdio (phrase et `alt` de la
carte stdio). Le mot-clé « trois traces comparées » est gardé ; une phrase ajoutée en tête de carte dit qu’on
compare ce que `trace_requete` rend pour les trois requêtes témoins.

### 2. Le délai de 30 s, cité depuis la note, serait une « donnée inventée »

La grille donne un point pour « le délai de 30 s cité avec sa source ». Dans l’usage normal, cette source est
la note de la passerelle, que le programme lit et joint à la question (chapitre 2) : ce n’est pas un résultat
d’outil. Or la grille demande de vérifier que chaque valeur « provient bien d’un résultat d’outil », et la carte
« donnée inventée » pose : « Une valeur du rapport qu’aucun outil n’a renvoyée est une donnée inventée. » Pris
à la lettre, un agent qui cite correctement la note est sanctionné.

**Correction** : la source admise est « un résultat d’outil ou la note jointe à la question » (grille, fin
contrôlée, donnée inventée) ; dans « test sans la note », « aucun outil ne l’a dit » devient « aucune source ne
l’a dit : ni la note, absente, ni un outil » ; l’indice de l’exercice cherche « la source » et non « l’outil ».

### 3. L’exemple de « localiser la panne » contredit le fonctionnement de `allowed_tools`

L’agent répondait « je n’ai pas d’outil pour tracer une requête » parce que la liste des outils autorisés
contenait `trace_requete` sans préfixe, et le texte concluait : « l’hôte ne l’a pas montré au modèle ». D’après
la fiche de faits (§ 9) et la carte « outils préautorisés » du même cours, `allowed_tools` approuve sans
demander mais ne restreint pas la liste : l’outil reste visible. Le cours Agent SDK décrit le même oubli avec
son vrai symptôme, un refus à chaque appel en mode `dontAsk`.

**Correction** : dans la trace d’exécution, chaque appel à `trace_requete` est refusé avant d’atteindre le
serveur ; le modèle voyait l’outil, mais l’hôte ne reconnaissait pas son nom et, avec un réglage qui refuse
tout appel non préautorisé, bloquait chaque appel. L’exercice « l’agent dit n’avoir aucun outil » reste juste
(autre cause, outil non exposé) et n’est pas changé.

### 4. R-1042, R-1043 et R-1044 apparaissent sans être présentées

R-1042 surgit dans le « en savoir plus » de « partage des rôles » et dans le schéma de la carte « outil »,
R-1043 au chapitre 4, R-1044 au chapitre 5. Rien ne dit que ce sont des requêtes de /commandes, ni lesquelles
ont échoué.

**Correction** (introduction) : « Trois requêtes de /commandes servent d’exemple tout au long du cours :
R-1042 et R-1044 ont reçu 504, R-1043 a réussi. »

### 5. La panne « unité oubliée » suppose un changement que la carte ne dit pas

La phrase de diagnostic parlait de « la nouvelle unité du journal », sans dire quel journal ni quelle unité :
seul le schéma montre `elapsed_us`. La carte précédente annonçait un format « qui va changer », alors que la
panne le montre déjà changé ; le chapitre 4 reprend la même mise à jour (« La nouvelle version de la
passerelle… ») sans faire le lien ; le schéma parle de lecteurs A et B, le texte des équipes LangGraph et
Agent SDK.

**Correction** : diagnostic « le journal de la passerelle compte désormais en microsecondes, et son lecteur
maison ne convertit pas » ; « un format de journal qui change, comme le montre la carte suivante » ; lecteurs
nommés « (A sur le schéma) » et « (B) » ; au chapitre 4, « C’est la mise à jour de la passerelle qui a trompé
un lecteur maison au chapitre 1 (carte « unité oubliée ») ».

### 6. « Trois familles d’erreurs » ne définit pas les familles sur la carte

La carte disait seulement que les trois erreurs « n’appellent pas la même réaction » ; leur sens n’était que
dans le « en savoir plus ». Ajout d’une phrase : « L’outil refuse la donnée demandée ; le protocole refuse le
message ; le transport ne livre aucune réponse. »

### 7. « Deux appels sur la même requête » peut se lire comme la demande JSON-RPC

Sur la carte qui oppose l’identifiant de message et la donnée étudiée, « requête » pouvait désigner le message
lui-même. Écrit : « Deux appels qui tracent la même requête R-1042 ont deux numéros différents. »

### 8. « Journal » désigne aussi le journal d’accès du serveur

Partout ailleurs, les journaux sont les données lues (passerelle, paiement). La carte « journal sans secret »
parle du journal que le serveur écrit sur ses propres accès. Phrase reprise : « Le serveur tient son propre
journal d’accès, distinct des journaux qu’il lit. Il y note qui a lu quoi, la décision et la durée. » ; « Ce
journal d’accès répond… ».

### 9. « Phase d’ouverture » avant d’avoir vu la poignée de main

La carte « version du protocole » dit qu’il n’y a plus de phase d’ouverture, deux cartes avant celle qui la
présente. Ajout : « (la poignée de main, présentée deux cartes plus loin) ».

### 10. « Audience » n’est pas défini

Carte « jeton destiné au serveur » : « son audience, le destinataire inscrit dans le jeton, est bien
lui-même ».

## Points pour l’auteur

1. **Deux contrats pour `latence_p99`.** Dans le cours Agent SDK, l’outil vit dans un serveur créé dans le
   processus (`create_sdk_mcp_server`) et rend un texte, « p99 : 30 s, contre 1,1 s avant v2.14 ». Ici, il vit
   dans un serveur stdio séparé et rend `p99_ms` avant et après (1 100 et 30 000), et la carte « sortie
   structurée » condamne justement la phrase. Un lecteur qui suit les deux cours peut y voir une contradiction.
   Une phrase de renvoi suffirait (« ce cours durcit le contrat esquissé dans le cours Agent SDK »), si l’auteur
   le souhaite.
2. **Noms d’outils différents du cours LangGraph.** Le cours LangGraph utilise `lire_logs`,
   `interroger_metriques`, `chercher_docs` et `lister_deploiements` avec une plage horaire ; ici,
   `chercher_logs(service, motif)` et `lister_deploiements(service)`. Les faits de l’incident concordent, pas les
   outils. À trancher : le dire une fois (« le serveur incident remplace les outils maison du cours LangGraph »)
   ou laisser ainsi.
3. **Outil d’action dans le serveur incident.** Le cours Agent SDK ajoute `revenir_en_arriere` au serveur
   incident dans une panne (outil factice). Ce cours affirme qu’« aucun outil ne modifie le système ». Pas de
   contradiction stricte, à vérifier.
4. **Date de la mise à jour de la passerelle.** Au chapitre 1, la passerelle écrit déjà en microsecondes ; au
   chapitre 4, la ligne de R-1042 (14:12:31) est encore en `duration_ms`. Le cours ne dit pas si la mise à jour
   suit l’incident. Le lien ajouté au chapitre 4 rend l’histoire suivable, sans fixer de date.
5. **Mot-clé « trois traces comparées ».** Gardé (nom de fichier du schéma lié) ; « trois requêtes tracées »
   lèverait tout à fait l’ambiguïté du défaut 1, si l’auteur accepte de changer le mot-clé seul.

## Images à signaler

Aucune image fausse. Schémas regardés pour les cartes modifiées (09 « unité oubliée », 50 « donnée
inventée ») : cohérents avec le texte corrigé. Le schéma 50 montre « tool » comme seule source admise ; il
reste juste pour R-1045, mais ne figure pas le cas de la note jointe.

## Contrôle

`pnpm valider` : 0 erreur, aucun avertissement nouveau sur les deux fichiers de la leçon (mêmes avertissements
anciens qu’avant les corrections, longueurs de lignes de formule et titre).

## Vérification

Vérification indépendante des corrections, le 2026-12-18, sur `git diff` des deux fichiers de la leçon.

Confirmé :

- **Panne « localiser la panne »** : juste d’après la [fiche de faits](../recherche/2026-12-17-mcp-faits.md)
  (§ 9 : `allowed_tools` préautorise sans restreindre, `dontAsk` refuse ce qui demanderait un accord, nom
  `mcp__<serveur>__<outil>`) et le cours Agent SDK (question « latence_p99 est refusé à chaque appel en mode
  ne pas demander »). L’outil reste visible, chaque appel est refusé par l’hôte ; cohérent avec les cartes
  « nom complet de l’outil » et « outils préautorisés » du chapitre 6. L’exercice « l’agent dit n’avoir aucun
  outil » reste juste (autre cause).
- **Trois sens de « trace »** : « trace d’exécution », « requêtes tracées » / résultat de `trace_requete`,
  « journaux du serveur » appliqués dans les deux langues ; le mot-clé « trois traces comparées » et le nom de
  fichier sont inchangés. Les emplois restants (« trace des accès », verbe « tracer ») ne prêtent pas à
  confusion.
- **Panne « unité oubliée »** : 30 004 000 µs ÷ 1 000 = 30 004 ms ; 30 004 000 ms ≈ 8,3 h ; « 30 000 secondes »
  cohérent. Lecteurs A et B alignés sur le schéma 09 ; renvoi du chapitre 4 vers le chapitre 1 juste ; carte
  « changement de format » et ses exercices cohérents.
- Introduction des requêtes R-1042 à R-1044, familles d’erreurs, journal d’accès, audience, poignée de main
  annoncée : justes, alignés en anglais, sans image ni statut ni slug touchés.
- `pnpm valider` : 0 erreur ; sur la leçon, seulement les avertissements anciens (titre, lignes de formule).

Corrigé :

- **Note jointe, deux oublis** : la question de fin du chapitre 6 (« L’agent a rendu un rapport… ») exigeait
  encore que chaque valeur vienne « d’un résultat d’outil » ; ajouté « ou de la note jointe à la question ».
  Carte « donnée inventée », remèdes : « citer l’outil de chaque fait » devient « citer la source de chaque
  fait », et le contrôle automatique rapproche les valeurs « des résultats d’outils et de la note ».
- **« Localiser la panne »** : le réglage anonyme (« un réglage qui refuse tout appel non préautorisé ») est
  nommé : « Or l’agent tournait en mode dontAsk (chapitre 6), qui refuse tout appel non préautorisé » ; « ne
  reconnaissait pas son nom » devient « ne trouvait pas son nom complet dans la liste ».
- **Chapitre 2, « ressource hors contexte »** : « relire la trace de l’exécution » harmonisé en « relire la
  trace d’exécution » (l’anglais disait déjà *execution trace*).

Toutes ces corrections sont faites dans `lecon.yaml` et `lecon.en.yaml`.

## Décisions appliquées le 19 décembre

Toutes faites dans `lecon.yaml` et `lecon.en.yaml` ; aucun schéma touché.

- **F1 et F2 (fil rouge)** : introduction réécrite. « L’API commandes, qui sert la route /commandes, appelle le
  service de paiement. Sa version v2.14, déployée à 14 h 02, embarquait aussi la configuration du service de
  paiement : elle a réduit de 40 à 10 le pool de connexions de ce service, c’est-à-dire le nombre de connexions
  qu’il ouvre à l’avance vers sa base. Quand le pool est saturé, les requêtes attendent une connexion libre, et
  la passerelle coupe à 30 s. »
- **Point 1, deux contrats pour `latence_p99`** : renvoi ajouté au premier emploi du contrat `p99_ms` (carte
  « unité dans le nom ») : « Le cours Claude Agent SDK esquissait cet outil dans un serveur créé dans le
  processus, avec une réponse en texte ; ce cours le place dans un serveur stdio séparé et durcit son contrat,
  pour les raisons de la carte « sortie structurée ». »
- **Point 2, noms d’outils** : carte « serveur MCP », après la liste : « Ce serveur remplace les outils écrits à
  la main dans le cours LangGraph (lire_logs, interroger_metriques, lister_deploiements avec une plage
  horaire…) : leurs noms et leurs paramètres changent ici. »
- **Point 3, outil d’action** : « Aucun outil ne modifie le système » devient « Les outils de ce serveur ne font
  que lire ; aucun ne modifie le système. »
- **Point 4, date de la mise à jour de la passerelle** : fixée après l’incident. Chapitre 1, « unité oubliée » :
  « Pendant l’incident, celle-ci écrivait encore la durée en millisecondes (duration_ms). Une mise à jour, faite
  après l’incident, la passe en microsecondes et renomme le champ (elapsed_us) : une 504 enregistrée ensuite
  porte par exemple elapsed_us=30004000. » Chapitre 4, « changement de format » : « C’est la mise à jour de la
  passerelle, faite après l’incident, qui a trompé… La ligne de R-1042, écrite pendant l’incident, porte encore
  duration_ms (carte « réunir les lignes ») ; le serveur doit donc lire les deux formats. Test : dans une copie
  des journaux, réécrire cette ligne au nouveau format, elapsed_us=30004000. » Calculs inchangés.
- **Point 5, mot-clé** : aucune règle du validateur ne lie le mot-clé au nom du fichier (seul
  `scripts/livrer-images.mjs` dérive un nom du mot-clé, pour les images `aGenerer`, ce qui n’est pas le cas ici).
  « trois traces comparées » devient « trois requêtes tracées » (anglais : *three traced requests*, déjà employé
  dans le cours) ; le fichier `46-trois-traces-comparees.webp` garde son nom.
- **Hors leçon, cours Agent SDK** : la définition du pool suit F1 : « le nombre de connexions que le service de
  paiement ouvre en même temps vers sa base » (anglais : *the number of connections the payment service opens at
  the same time to its database*). Rien d’autre changé dans ce cours.

`pnpm valider` : aucune erreur ni avertissement nouveau sur les deux leçons (restent les avertissements anciens
de titre et de lignes de formule).

### Vérification des décisions

Relecture indépendante du diff, le 19 décembre. F1, F2, points 3, 4 et 5 et la phrase du cours Agent SDK :
conformes, identiques en sens dans les deux langues. Datation du passage aux microsecondes cohérente partout
(chapitre 1, chapitre 4, exercices, carte des tests négatifs, ligne R-1042 en duration_ms) ; l’ancien mot-clé
« trois traces comparées » n’a plus d’emploi dans le contenu. Deux corrections :

- **Point 2** : la liste citait trois des quatre outils LangGraph et laissait croire que lister_deploiements
  changeait de nom (il garde le sien) ; « avec une plage horaire » ne visait que lui. Nouvelle phrase : « Ce
  serveur remplace les quatre outils écrits à la main dans le cours LangGraph. lire_logs devient
  chercher_logs ; interroger_metriques laisse la place à latence_p99, limité à une route ; chercher_docs laisse
  la place au document incident://doc/passerelle ; seul lister_deploiements garde son nom. Les paramètres
  changent aussi : lire_logs prenait un service et une plage horaire, chercher_logs prend un service et un
  motif. »
- **Point 1** : le renvoi au cours Agent SDK (fidèle : create_sdk_mcp_server crée le serveur dans le processus,
  l’outil rend un texte) coupait le lien entre p99_ms et « Le texte de description de l’outil le répète ». Il
  passe en paragraphe séparé, à la fin de la carte « unité dans le nom ».

`pnpm valider` : aucune erreur sur les deux leçons ; seuls restent les avertissements anciens (titre de
7 mots, lignes de formule).
