# Relecture « Relire pour comprendre » — Concevoir des systèmes multi-agents

Date : 2026-12-22 (lot de reprise des cours du supérieur ouvert le 2026-12-19). Deuxième passage : les corrections
de la relecture précédente (pool du paiement situé, superviseur et coordinateur distingués, banc d’essai sans la
référence, libellés solo/split et logs/deploys) sont conservées. Difficultés repérées à la relecture éditoriale,
pas observées chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **Les exercices des chapitres 2, 3 et 7 ne s’affichaient pas.** Ils étaient rangés au niveau du chapitre
   (`exercices:` à côté de `cartes:`), champ que le schéma ignore sans erreur : seuls les exercices d’une carte sont
   rendus. Ils sont désormais posés sur des cartes : « choisir un motif » (chapitre 2), « vérification des faits »
   (chapitre 3), « écart au délai » et « données dégradées » (chapitre 7). Deux explications manquantes ajoutées.
2. **La situation ne disait pas pourquoi la question se pose.** L’introduction posait « faut-il plusieurs
   agents ? » sans dire qui le propose ni ce qui bloque. Elle part maintenant de l’ingénieur d’astreinte, rappelle
   que les cours LangGraph et Claude Agent SDK lisaient déjà les sources en parallèle ou par sous-agents, puis met
   en scène, en le signalant comme tel, un collègue qui propose d’aller plus loin. Les faits de l’incident passent
   avant les objectifs, et un paragraphe dit quel obstacle lève chaque chapitre.
3. **Le chapitre 1 ne répondait pas à sa question, et le chapitre 2 coupait sans dire pourquoi.** La règle
   « calcul au programme, jugement au modèle » restait dans un volet replié. Nouvelle carte « qui fait quoi » :
   trois questions en cascade (règle exacte ? un seul contexte et une seule équipe ? parties indépendantes ?), avec
   la réponse pour le dossier 504. L’introduction du chapitre 2 explique pourquoi apprendre à couper malgré ce
   « non » (dossier plus gros, banc d’essai du chapitre 7).
4. **Saut non annoncé entre dépendances et motifs de répartition (chapitre 2).** L’introduction annonce les deux
   temps, la carte « routeur » fait la transition, et une carte de synthèse « choisir un motif » compare routeur,
   superviseur, sous-agent outil et transfert selon deux questions : qui réunit, qui répond.
5. **Introductions des chapitres 3 à 7 sans lien avec le chapitre précédent.** Chacune dit maintenant quel
   problème laissé ouvert elle reprend (message final du sous-agent, jonction des branches, argument de vitesse du
   collègue, documentation des frameworks, hypothèses à éprouver). Les jetons sont définis au premier emploi.
6. **Notions ou objets non présentés.** Le « second lecteur » de la carte « contradiction » est maintenant
   introduit ; l’« instance » est définie ; la carte « limite de l’isolation » dit dans le texte visible pourquoi
   des contextes séparés ne protègent pas les données (instruction cachée dans un log).
7. **Pas de synthèse aux chapitres 4, 5 et 6.** Cartes ajoutées : « une réaction par panne », « compter les
   appels » (1, 3 et 5 appels, recalculés à partir des cartes existantes), « mêmes idées, autres noms ».
8. **Écrasement silencieux présenté comme général.** Le volet précise, d’après le cours LangGraph et la page
   d’erreur INVALID_CONCURRENT_GRAPH_UPDATE de LangGraph (vérifiée le 2026-12-22), que LangGraph lève une erreur
   dans ce cas ; un coordinateur écrit à la main n’a pas ce filet.

Trois questions ajoutées : le dossier 504 justifie-t-il plusieurs agents ; JSON illisible et branche en échec
en même temps ; compte d’appels avec deux reprises (5). Mêmes changements dans la version anglaise.

## Illustrations ajoutées

Dix visuels, chacun regardé avant intégration :

- Générés par Codex, sans texte : le bureau d’astreinte avec le dossier en quatre pièces et le graphe de
  dépendances au tableau blanc (illustration de la leçon) ; les quatre pièces du dossier (exemple de la carte
  « dossier d’enquête ») ; un casier de tri du courrier qui reçoit une seule lettre (exemple de la carte
  « routeur ») ; deux cabines de lecture séparées par une cloison (exemple de la carte « isolation des
  contextes »).
- Dessinés en SVG, parce que les étiquettes et les chiffres doivent être exacts : le chemin d’une requête
  jusqu’au pool (volet de la carte « dossier d’enquête ») ; l’arbre « qui fait quoi » ; le tableau des motifs ;
  le tableau des réactions par panne ; les barres d’appels 1, 3, 5 ; les correspondances avec ADK, CrewAI, MCP et
  A2A.

## Points laissés à l’auteur

- Aucun après la vérification indépendante : l’exercice sans corrigé du volet « données dégradées » est devenu
  une explication (voir ci-dessous).

## Vérification indépendante

Date : 2026-12-22. Vérificateur distinct de l’agent qui a fait la reprise (AGENTS.md § 6 et § 6 bis).

Contrôlé sans changement :

- **Exercices déplacés** : les sept exercices de HEAD (trois au chapitre 2, deux au chapitre 3, deux au chapitre 7)
  sont tous présents, chacun sur la carte qui lui correspond (« choisir un motif », « vérification des faits »,
  « écart au délai », « données dégradées »), avec sa réponse, en français et en anglais.
- **Faits techniques** : LangGraph lève bien INVALID_CONCURRENT_GRAPH_UPDATE quand plusieurs nœuds d’une même étape
  écrivent un champ sans reducer (page d’erreur relue le 2026-12-22) ; le cours LangGraph le montre (carte
  « écritures concurrentes »). ADK : agents de workflow marqués dépréciés, historique non partagé entre branches
  parallèles, état de session partagé, résultats lus par output_key (page ParallelAgent relue). CrewAI, A2A, MCP,
  asyncio et chiffres d’Anthropic conformes à la fiche docs/recherche/2026-12-17-systemes-multi-agents-faits.md.
- **Calculs** : appels 1, 2 + 1 = 3, 1 + 3 + 1 = 5, et 2 + 2 + 1 = 5 avec deux reprises, cohérents avec les cartes
  « trop d’agents » et « workflow à rôles » ; chemin critique 9 s et 6 s ; écarts +4, −29 820, +1, −60 et −996 ms.
- **Incident** : v2.14 à 14 h 02, pool du paiement de 40 à 10, passerelle à 30 s, p99 de 1,1 s à 30 s, 412 lignes
  « pool exhausted », attentes du pool de 29 960 et 29 985 ms : identiques aux cours Claude Agent SDK et MCP
  (publiés) et LangGraph. Le collègue est signalé comme mis en scène (« Imaginons maintenant, pour les besoins du
  cours »).
- **Relectures précédentes** : les ajouts des commits d3b170f1 et a9201055 sont toujours là, sauf la phrase sur les
  deux lecteurs de la carte « contradiction », réécrite volontairement pour présenter le second lecteur.
- **Alignement** FR/EN carte pour carte, mêmes exercices et mêmes questions. Fichiers en LF.
- **Visuels** : les quatre photos Codex ne portent aucun texte, aucune personne ni logo ; les six SVG ont un texte
  exact, entièrement repris dans les alt.

Corrigé (dans les deux langues) :

1. **Exercice sans corrigé** du volet « données dégradées » (« trente secondes ») transformé en explication avec
   sa réponse : lire le nombre avec son unité, convertir en millisecondes, refuser un nombre sans unité.
2. **Explications ajoutées** aux quatre exercices qui n’en avaient pas (deux de « vérification des faits », celui
   d’« écart au délai », celui de « données dégradées »).
3. **Routeur** : la documentation LangChain (pages Multi-agent et Router, relues le 2026-12-22) décrit un routeur
   qui envoie à « one or more » spécialistes, avec synthèse des résultats. Le tableau « choisir un motif » garde
   la forme simple à un destinataire ; son volet précise maintenant la variante à plusieurs destinataires.
4. **Analogie du tri du courrier** : le trieur lit l’adresse (comme le routeur classe la question), pas la lettre.
5. **Alt des SVG 49 à 54** : titres et libellés cités en minuscules, comme dans les images ; l’alt du schéma 53
   précise que le responsable compte deux appels, répartir puis réunir.

`pnpm valider` : 0 erreur ; pour cette leçon, seuls les avertissements déjà présents sur la longueur des lignes de
formule (code).
