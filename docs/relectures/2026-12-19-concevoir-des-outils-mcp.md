# Relecture « Relire pour comprendre » — Concevoir et intégrer des outils avec MCP

Date : 2026-12-22. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes, trop peu d’illustrations. La leçon avait déjà été relue les
2026-12-18 et 2026-12-19 (sens de « trace », panne de allowed_tools, liens avec LangGraph et Agent SDK) ; ces corrections sont gardées. Difficultés repérées à la
relecture éditoriale, pas observées chez un lecteur. Faits MCP nouveaux vérifiés le 2026-12-22 sur
modelcontextprotocol.io (introduction, transports et changelog de la révision 2026-07-28) et sur la page
« Configure permissions » de Claude Agent SDK.

## Défauts trouvés, du plus grave au moins grave

1. **Le problème qui justifie le cours n’était pas posé.** L’introduction racontait l’incident puis présentait
   MCP, sans dire ce qui bloquait. Nouveau paragraphe : chaque agent a ses propres outils écrits à la main, deux
   lecteurs des mêmes journaux divergent (renvoi au facteur mille du chapitre 1), il faut un seul service
   d’outils. Le chemin d’une requête (passerelle, API, paiement, pool, base) est maintenant dessiné en tête du
   chapitre 1, pour que le lecteur voie quelles sources les agents doivent lire.
2. **Deux sens de « client » et de « requête » se mélangeaient.** Le client de l’API commandes et le client MCP
   portaient le même mot ; la carte « client MCP » les distingue. L’introduction du chapitre 3 fixe
   l’usage déjà suivi par le texte : « demande » pour un message MCP, « requête » pour R-1042.
3. **Notions employées avant d’être définies.** « Primitive » (chapitre 2), « trace d’exécution » (volet du
   chapitre 2, puis chapitre 3), « transport » (chapitre 3), « tracer une requête » (carte outil) : chacune est
   définie à son premier emploi, dans le texte visible quand c’est possible.
4. **Explications importantes restées dans les volets.** L’absence de poignée de main en 2026-07-28 et le fait
   que l’adaptateur LangChain ne transmet que les outils sont passés dans les phrases visibles.
5. **Chapitres sans transition.** Le chapitre 3 dit qu’il prend le relais du chapitre 2 (quoi exposer → comment
   la demande voyage) ; le chapitre 4 dit pourquoi le protocole ne suffit pas (il livre fidèlement une valeur
   fausse) ; le chapitre 7 annonce ses deux problèmes distincts (déploiement, puis justesse des conclusions) et la
   carte « trois requêtes tracées » ramène explicitement au ticket. La carte « conclusion prudente » dit qu’elle
   répond au ticket.
6. **Pas de synthèse du contrat.** Nouvelle carte « contrat complet » à la fin du chapitre 4 : ce que
   trace_requete accepte, rend, refuse ou signale, et où chaque promesse est écrite.

Deux questions ajoutées : la poignée de main en 2026-07-28 (chapitre 3), la portée réelle de allowed_tools
(chapitre 6). Mêmes changements dans la version anglaise.

## Illustrations ajoutées

Dix visuels, chacun regardé avant intégration :

- Générés par Codex, sans texte : le bureau d’astreinte de nuit (illustration de tête) ; adaptateurs bricolés
  contre câbles USB-C sur un même concentrateur (exemple de « problème N × M », d’après la comparaison de la
  documentation officielle) ; un parking de dix places plein avec une file à la barrière (exemple de « trois
  requêtes tracées », image du pool saturé, présentée comme une image et non une preuve) ; un badge accepté par
  une porte et pas par la voisine (exemple de « jeton destiné au serveur »).
- Dessinés en SVG (ajoutés au générateur `scripts/schemas/concevoir-des-outils-mcp.mjs`), parce que les valeurs
  doivent être exactes : le chemin d’une requête /commandes ; un échange complet id 5, 6, 7 de server/discover à
  tools/call ; la durée de R-1042 décomposée (29 960 ms d’attente, 44 ms de reste, délai de 30 s) ; le contrat
  complet de trace_requete ; deux serveurs qui exposent chercher_logs et leurs noms complets ; les trois cas de
  allowed_tools selon le mode (dontAsk, default, canUseTool).

## Points laissés à l’auteur

- Le serveur de tickets qui exposerait lui aussi chercher_logs est une supposition, présentée comme telle.
- Le choix entre erreur et champ d’avertissement pour une fraction de milliseconde reste ouvert, comme avant.

## Vérification indépendante

Faite le 2026-12-22 par un agent distinct, sur `git diff` des deux fichiers de la leçon, les dix visuels nouveaux et
le générateur de schémas. Difficultés repérées à la relecture, pas observées chez un lecteur.

Confirmé contre les sources, relues ce jour :

- Changelog de la révision 2026-07-28 : poignée de main `initialize`/`notifications/initialized` supprimée,
  version et capacités du client dans le `_meta` de chaque demande, `server/discover` obligatoire pour le serveur
  (versions, capacités, identité) et facultatif pour le client. Page des transports : deux transports standard,
  stdio et Streamable HTTP. Page d’introduction : la comparaison avec un port USB-C.
- Page « Configure permissions » : `allowed_tools` approuve sans restreindre ; en mode `default`, un appel qui
  demande un accord et qu’aucune règle n’autorise va au rappel `canUseTool` ; en mode `dontAsk`, il est refusé
  sans l’appeler ; `disallowed_tools` retire ou refuse un outil nommé. Le schéma 56 et la question ajoutée au
  chapitre 6 sont conformes.
- Schéma 53 : 30 004 − 29 960 = 44 ms ; 30 004 − 30 000 = 4 ms au-delà du délai, comme au chapitre 7. Les mêmes
  valeurs (30004, 29960, duration_ms, wait_ms) figurent dans les cartes « réunir les lignes », « sortie
  structurée », « test positif » et « trois requêtes tracées ».
- Usage « demande » (message MCP) et « requête » (HTTP de /commandes) : appliqué partout en français ; en
  anglais, « protocol request » contre « request », de façon constante.
- Corrections des 18 et 19 décembre toujours en place dans les deux langues (pool situé dans le service de
  paiement, quatre outils LangGraph remplacés, outils en lecture seule, passage aux microsecondes daté après
  l’incident, mot-clé « trois requêtes tracées », renvoi au cours Agent SDK, note jointe admise comme source,
  « localiser la panne »).
- Les dix visuels regardés : aucun texte dans les quatre photos (étiquettes de voitures vides, badge blanc),
  dix places pleines et quatre voitures en file sur le parking ; textes des six schémas identiques à leurs
  `alt`, dans les deux langues. Alignement carte pour carte contrôlé par `pnpm valider`.

Corrigé (dans `lecon.yaml` et `lecon.en.yaml`) :

- **Carte « version du protocole »** : « il n’y a plus d’ouverture de connexion » pouvait se lire comme
  « plus de connexion du tout ». Devient « il n’y a plus de phase d’ouverture avant les appels » (anglais :
  *no longer an opening phase before the calls*), comme dans son « en savoir plus ».
- **Carte « outils préautorisés »** : le schéma 56, affiché après le premier bloc du volet, montrait le rappel
  canUseTool et le mode par défaut, que le texte ne nommait pas, et suivait un bloc de configuration. Le volet
  commence maintenant par l’explication : « allowed_tools approuve sans demander les outils listés, mais ne
  restreint pas à lui seul la liste. Un autre outil dont l’appel demande un accord suit le mode de permission :
  en mode par défaut (default), l’appel passe au rappel canUseTool, une fonction de l’application qui accepte
  ou refuse ; en mode dontAsk, il est refusé sans rien demander. » Le schéma suit, puis la configuration.
- **Même carte, phrase visible** : « Un second réglage refuse tous les autres appels » devient « … tous les
  autres appels qui demanderaient un accord » (la page « Configure permissions » laisse passer en dontAsk les
  appels qui n’en demandent pas).
- **Carte « capacités de l’hôte »** : « les joint à la demande » devient « les joint à la question », pour ne pas
  heurter l’usage de « demande » fixé au chapitre 3 (l’anglais disait déjà *the question*).

`pnpm valider` : aucune erreur sur la leçon ; seuls restent les avertissements anciens (titre de 7 mots, lignes
de formule). Les deux erreurs du dépôt concernent une autre leçon en cours de reprise
(automatiser-des-taches-avec-claude-agent-sdk).
