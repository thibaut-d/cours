# Concevoir et intégrer des outils avec MCP — conception

Décisions de l’auteur du 17 décembre 2026. Un cours du supérieur, parcours LLM, en français puis en anglais.
Source de départ : le brouillon fourni par l’auteur, 21 fiches A4 « Concevoir et intégrer des outils avec
MCP » (copie locale non versionnée : `sources/cours/mcp/brouillon-A4.pdf`). Le brouillon est un point de
départ, pas une référence : ses faits sur le protocole et les SDK sont à vérifier un par un.

Cours voisins conçus le même jour : [Construire des agents avec LangGraph](2026-12-17-langgraph-design.md),
[Automatiser des tâches avec Claude Agent SDK](2026-12-17-claude-agent-sdk-design.md), puis « Concevoir des
systèmes multi-agents » (session distincte), qui reprend les outils MCP fixés ici.

## Intention

Le lecteur est un ingénieur IA : Python asynchrone, JSON, appels à un LLM, notions d’agent. Le cours lui fait
comprendre **comment fonctionne MCP** (qui fait quoi, quels messages circulent, quelles primitives) et lui
apprend à **concevoir le contrat d’un outil** puis à le brancher à un agent et à le vérifier. Plus aucun
étudiant n’écrit le code à la main (mot de l’auteur) : ce qu’il faut d’abord, c’est comprendre comment ça
marche ; le code sert à reconnaître les noms et à relire ce qu’un agent de code a produit.

Cette intention guide l’écriture ; elle n’est pas dite au lecteur.

## Décisions de l’auteur

- **Le visuel de chaque carte est un schéma SVG dessiné par Claude**, parlant à lui seul.
- **Le texte sous le schéma fait comprendre le concept.**
- **Le « en savoir plus » (replié) porte les détails et le code.** Aucun code avant : ni dans les phrases de
  la carte, ni dans l’introduction, ni dans les questions.
- **L’incident commun** aux cours LangGraph et Agent SDK (réponse de l’auteur, 17 décembre : « Prends
  l’incident commun et lance-toi », donnée dans la session multi-agents pour les deux cours). L’incident du
  brouillon (proxy à 5 s, requêtes A12 à A14) est abandonné ; ses mécanismes sont transposés.
- Mêmes règles que les cours jumeaux : une seule grande leçon en chapitres, code en lignes plates `= …`
  dans `enSavoirPlus` seulement (approche A du cours Agent SDK).

## Objectifs, non-objectifs, anti-objectifs

**Objectifs.** À la fin, le lecteur sait :
- dire ce que MCP standardise (le dialogue entre une application et une source d’outils) et ce qu’il ne
  règle pas (le sens et les unités des données, les droits), et quand une simple fonction suffit ;
- nommer les trois rôles (hôte, client, serveur) et dire qui décide quoi lors d’un appel ;
- choisir entre outil, ressource et prompt pour exposer une information ;
- lire un message JSON-RPC, distinguer son identifiant de celui de la donnée, suivre la découverte, la
  négociation de version et le transport (stdio, HTTP) ;
- concevoir le contrat d’un outil : entrée fermée, sortie structurée et unités explicites, accès délimité,
  cas ambigus et valeurs inconnues, changement de format absorbé par le serveur ;
- tester un serveur sans modèle, puis le brancher à LangGraph et à Claude Agent SDK ;
- distinguer erreur de données, de protocole et de transport ; lister les contrôles d’un serveur partagé ;
- évaluer deux agents sur le même dossier avec une grille qui sépare extraction et interprétation.

**Non-objectifs.** Pas de tutoriel d’installation pas à pas, pas de TypeScript, pas de détail d’OAuth au-delà
de ce qu’un concepteur doit exiger. Pas de répétition de « Brancher des outils métier à un agent » (contrat
d’outil général, idempotence), ni des cours LangGraph et Agent SDK (boucle, permissions) : y renvoyer en une
phrase.

**Anti-objectifs** (le cours échoue même s’il est complet) :
- une carte qu’on ne comprend qu’en lisant du code ou du JSON ;
- un nom de méthode, de champ, de paquet ou de version inventé ou périmé : tout est vérifié dans la
  spécification MCP et la documentation officielle des SDK ;
- un serveur d’exemple qui modifie le système ;
- un TP déguisé : l’atelier Python du brouillon n’est pas distribué.

## Approches envisagées

1. **Retenue** : le modèle des cours jumeaux. Schéma SVG → WebP par carte, texte autonome, code et messages
   JSON en lignes plates `= …` dans `enSavoirPlus` (au plus cinq lignes par carte : un message JSON-RPC se
   lit mieux sur quelques lignes). Aucun développement du site.
2. **Écartée** : un bloc de code indenté dans le « en savoir plus ». Développement et tests e2e, et le cours
   ne ressemblerait plus à ses voisins.
3. **Écartée** : distribuer l’atelier (archive, `client.py`, `serveur.py`). L’auteur ne veut pas de code à
   écrire ; ses étapes deviennent des cartes « ce qu’il faut observer » et des exercices de lecture.

## Place dans le site

- Dossier `contenu/superieur/data-sciences/concevoir-des-outils-mcp/`, `lecon.yaml` (fr) puis
  `lecon.en.yaml`. Titre : « Concevoir et intégrer des outils avec MCP » / « Designing and integrating tools
  with MCP ». `matiere: data-sciences`, `matiereLibelle: Science des données`, `sujets: [llm]`,
  `statut: brouillon`.
- **`ordre: 25`**, après LangGraph (23) et Agent SDK (24) : ce cours branche son serveur aux deux.
  Multi-agents prend 26 (convenu avec sa session). Ne pas renuméroter les leçons suivantes tant que LangGraph
  et Agent SDK ne sont pas commités ; la dernière des quatre sessions à commiter fait un seul décalage. Des
  ordres égaux sont tolérés par le site (tri secondaire par adresse), donc un écart temporaire est sans
  danger.
- Sources : le brouillon (libellé seul), puis les pages officielles consultées avec URL.

## Le fil rouge

Repris des cours jumeaux sans changer les faits (relire LangGraph avant d’écrire). Ticket : « Depuis le
dernier déploiement, notre API retourne parfois une erreur 504… ». Données **fictives**, dit une fois.

- v2.14 de l’API commandes déployée à 14 h 02 ; elle réduit le pool de connexions du service de paiement.
  Premières 504 à 14 h 07. Environ 3 % des requêtes de `/commandes` attendent une connexion jusqu’au délai
  de 30 s de la passerelle. Logs : 412 lignes « pool exhausted » entre 14 h 05 et 14 h 40. p99 de
  `/commandes` : 1,1 s → 30 s (le p95 bouge peu, puisque seules 3 % des requêtes attendent).
- Hypothèse concurrente écartée : une requête lente en base.

**Le serveur MCP « incident »** (choix de Claude, communiqué à la session multi-agents), tout en lecture
seule :

| Primitive | Nom | Rôle |
| --- | --- | --- |
| outil | `chercher_logs(service, motif)` | lignes horodatées |
| outil | `latence_p99(route)` | `p99_ms` avant et après le déploiement (le p99 seul : 3 % des requêtes attendent, la médiane ne bouge pas) |
| outil | `lister_deploiements(service)` | versions, heures, changements |
| outil | `trace_requete(requete)` | `requete`, `statut`, `duree_ms`, `attente_pool_ms` : réunit la ligne de la passerelle et celle du paiement |
| ressource | `incident://doc/passerelle` | note : délai de la passerelle à 30 s |
| prompt | `diagnostic` | « sépare faits, hypothèses et vérifications » |

Transpositions du brouillon : A12/A13/A14 deviennent trois requêtes de `/commandes` (deux 504 à environ
30 000 ms avec une attente du pool proche de 30 s, une 200 rapide) ; la réunion de deux lignes (fiche 11)
devient `trace_requete` ; le passage `duration_ms` → `elapsed_us` (fiches 2 et 20) devient un changement
d’unité dans les journaux de la passerelle, absorbé par le serveur qui garde `duree_ms`. Le retour à v2.13
n’existe pas dans le serveur : il est hors champ, proposé par un agent et soumis à validation humaine.

## Structure de la leçon

Introduction visible : le ticket, les connaissances supposées, ce que le lecteur saura faire, le lien avec
les cours LangGraph et Agent SDK. Chaque chapitre : `introduction`, `ensemble: {type: mosaique}`, au moins une
panne et son diagnostic, un exercice au résultat vérifiable, des questions avec réponse. Chaque mot à retenir
a sa carte et son schéma. Environ 45 cartes, à titre indicatif.

1. **Pourquoi MCP** (fiches 1 à 3). Connecteur sur mesure, N × M, contrat commun, hôte, client MCP, serveur
   MCP, qui décide quoi, quand une fonction suffit. Panne : deux lecteurs maison, une conversion d’unité
   oubliée, une durée multipliée par mille.
2. **Trois primitives** (fiches 4 et 12). Outil, ressource (URI), prompt, contrôle (modèle, application,
   utilisateur), prise en charge par l’hôte. Panne : le délai de 30 s est publié en ressource, mais l’hôte ne
   l’a jamais mis dans le contexte ; l’agent ne sait pas que 30 000 ms est un seuil.
3. **Le protocole en marche** (fiches 5 à 7 et 14). Message JSON-RPC, identifiant de message,
   initialisation et version négociée, découverte et schéma d’entrée, révision récente du protocole (si elle
   est confirmée), transport stdio, Streamable HTTP, trois familles d’erreurs. Panne : une trace écrite sur la
   sortie standard casse le dialogue stdio.
4. **Concevoir le contrat** (fiches 8, 10, 11, 20). Entrée fermée, sortie structurée, unité dans le nom,
   accès délimité, réunir les lignes d’une requête, mesure ambiguë, valeur inconnue, changement de format
   absorbé. Exercice : le passage aux microsecondes, avec un cas non représentable.
5. **Tester sans modèle** (fiches 9 et 13). Client de référence, test positif, test négatif, ce qu’il faut
   observer, localiser une panne (serveur ou agent). Exercice : lire une sortie de test.
6. **Brancher aux agents** (fiches 15 et 16). Adaptateur LangGraph, Agent SDK et le nom
   `mcp__incident__…`, liste d’outils préautorisés, contrôler la fin d’une exécution. Renvoi aux cours jumeaux.
7. **Déployer et évaluer** (fiches 17 à 19). Jeton destiné au serveur, portée, droit par dossier, journal
   sans secret, comparer trois traces, conclusion prudente, grille commune sur six points, test sans la note,
   donnée inventée.

La fiche 21 devient les `sources`. Les commandes de la fiche 9 vont dans un « en savoir plus ».

## Images

Reprend le cadre du cours Agent SDK :
- un schéma SVG par carte, écrit par Claude, viewBox 800 × 600, fond blanc opaque, texte anglais en
  minuscules (sauf sigles et noms propres : « MCP », « JSON-RPC », « LangGraph »), sans empattement, au moins
  28 unités, dix libellés au plus, tout le texte repris dans l’`alt` ;
- couleurs du brouillon : bleu nuit `#1a4d68` (hôte, point de départ), vert-bleu `#0f6e5c` (serveur, MCP),
  gris pâle `#eef3f5` (données), orange `#c2571a` (erreurs, contrôles, refus) ;
- source SVG versionnée dans `schemas/` du dossier de la leçon, convertie en WebP 1600 × 1200 par
  `scripts/svg-en-webp.mjs` (sharp). Si le cours Agent SDK a déjà écrit ce script, le réutiliser tel quel ;
  sinon l’écrire avec la même interface. `credit: originale` ;
- chaque WebP regardé avant acceptation, y compris à la largeur d’un téléphone ;
- l’exception « schéma SVG dessiné par Claude » à AGENTS.md § 7 est inscrite par la session Agent SDK ;
  ne pas commiter AGENTS.md ici si une autre session y a des changements non commités.

## Vérification et langues

- Fiche de faits `docs/recherche/2026-12-17-mcp-faits.md` : nom exact, rôle en une phrase, URL, date.
  À vérifier en particulier : les révisions de la spécification (2025-11-25 ; existence et contenu d’une
  révision 2026-07-28, `server/discover`, `_meta`) ; `initialize`, `notifications/initialized`,
  `tools/list`, `tools/call`, `resources/read`, `prompts/get` ; `inputSchema`, `outputSchema`,
  `structuredContent`, `isError` ; les codes d’erreur JSON-RPC ; stdio et Streamable HTTP ; l’autorisation
  HTTP (audience, portée) ; le paquet `mcp` et sa version, `FastMCP`, `@mcp.tool`, `@mcp.resource`,
  `@mcp.prompt`, `stdio_client`, `ClientSession` ; `langchain-mcp-adapters`, `MultiServerMCPClient`,
  `get_tools`, `ToolNode`, `tools_condition` ; `ClaudeAgentOptions` (`mcp_servers`, `allowed_tools`,
  `permission_mode`, `strict_mcp_config`, `max_turns`), `ResultMessage`. Un nom introuvable est retiré.
  Reprendre la fiche de faits Agent SDK si elle existe déjà.
- Relecture par un agent distinct (faits contre la fiche, langue, chaque schéma regardé), puis skill
  « Relire pour comprendre ».
- Traduction anglaise complète après vérification, vérifiée par un agent distinct.
- Contrôles : `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e`, captures à 390 et 1280 px,
  publication directe en brouillon.

## Laissé au builder

Le découpage exact des cartes, les mots-clés, les exercices interactifs, le texte des questions, le dessin de
chaque schéma dans le cadre ci-dessus, les chiffres précis des trois traces (cohérents avec le fil rouge).

## Décisions prises pendant l’écriture (17 décembre 2026)

- La fiche de faits (`docs/recherche/2026-12-17-mcp-faits.md`) a montré que la révision courante de la
  spécification est 2026-07-28 (sans poignée de main ni session HTTP) et que le SDK Python est en v2
  (`MCPServer`, `Client`). Le cours enseigne cette révision et ce SDK ; la révision 2025-11-25 est présentée
  comme l’ancienne, encore répandue.
- `langchain-mcp-adapters` n’étant plus maintenu, la carte LangGraph utilise `langchain.mcp.MCPAdapter`.
- Les schémas SVG sont produits par `scripts/schemas/concevoir-des-outils-mcp.mjs`. Ils écrivent les
  identifiants du contrat tels quels (`trace_requete`, `duree_ms`…), car ce sont des noms propres.
