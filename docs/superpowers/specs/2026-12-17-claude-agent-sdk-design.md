# Automatiser des tâches avec Claude Agent SDK — conception

Décisions de l’auteur du 17 décembre 2026. Un cours du supérieur, parcours LLM, en français puis en anglais.
Source de départ : le brouillon fourni par l’auteur, vingt fiches A4 « Automatiser des tâches avec Claude
Agent SDK », écrites par une IA de qualité inférieure (copie locale non versionnée :
`sources/cours/claude-agent-sdk/brouillon-A4.pdf`). Le brouillon est un point de départ à améliorer, pas
une référence : ses faits sur le SDK sont à vérifier un par un.

Cours jumeau : [Construire des agents avec LangGraph](2026-12-17-langgraph-design.md), conçu le même jour.
Les deux cours partagent le fil rouge, le lecteur et la manière de traiter le code.

## Intention

Le lecteur est un ingénieur IA. Il connaît Python, l’asynchronisme, les appels à un LLM et les API. Le cours
lui apprend à **utiliser** Claude Agent SDK et à **spécifier** un agent : sa mission, ses outils, ses
permissions, ses limites, ses sessions, ses sous-agents, ses contrôles et son évaluation. Il est peu
probable qu’il écrive lui-même le code de nos jours : il doit comprendre ce que fait chaque réglage et
savoir le demander, le relire et le vérifier.

Cette intention guide la manière d’enseigner ; **elle n’est pas dite au lecteur** (même règle que le cours
LangGraph).

## Décisions de l’auteur

- **Une seule grande leçon**, découpée en chapitres (AGENTS.md § 6, règle du supérieur).
- **Le même incident que le cours LangGraph** (réponse de l’auteur du 17 décembre), pour que le lecteur
  compare les deux outils sur un seul cas.
- **Les images sont des schémas, dessinés par Claude en SVG** (décision de l’auteur du 17 décembre). C’est
  une exception à AGENTS.md § 7, qui réservait toute image à Codex : à inscrire dans AGENTS.md et dans
  CLAUDE.md, voir « Images ».
- **Le texte sous l’image explique la notion** : la carte se comprend sans ouvrir le « en savoir plus ».
- **Le code arrive en dernier, dans le « en savoir plus »** : jamais dans le texte visible de la carte.
- **Approche A** retenue (réponse de l’auteur) : même modèle que le cours LangGraph, code en lignes plates
  `= …` dans le « en savoir plus », aucun développement du format de leçon.

## Objectifs, non-objectifs, anti-objectifs

**Objectifs.** À la fin, le lecteur sait :
- dire ce qu’apporte un runtime d’agent par rapport à un appel à l’API, situer le SDK parmi le client API,
  Claude Code et Managed Agents, et choisir entre le SDK et un graphe LangGraph (ou les combiner) ;
- décrire la boucle agentique et ses façons de s’arrêter ;
- écrire la spécification d’un agent : objectif, preuves attendues, contraintes, critères d’acceptation,
  prompt système ;
- choisir le plus petit ensemble d’outils, intégrés ou métier (MCP), et régler les permissions en
  distinguant les outils disponibles, ceux préautorisés, ceux interdits, le mode de permission et
  l’isolation par le système ;
- lire le flux de messages d’une exécution, reconnaître un échec, poser des limites de tours et de budget,
  reprendre une session ;
- déléguer à des sous-agents et encadrer les actions par des hooks et une validation humaine ;
- évaluer l’agent sur des faits connus, tester sa résistance à une instruction injectée, et lister ce qu’il
  faut pour le déployer.

**Non-objectifs.** Pas de tutoriel d’installation pas à pas, pas de TypeScript, pas de Managed Agents au-delà
de la carte qui le situe, pas de détail de facturation. Pas de répétition des cours « Brancher des outils
métier à un agent », « Évaluer un agent LLM avant son déploiement » et « Construire des agents avec
LangGraph » : renvoyer vers eux en une phrase quand ils approfondissent une notion.

**Anti-objectifs** (le cours échoue même s’il est complet) :
- un cours où il faut lire du Python pour comprendre la notion ;
- une API périmée ou inventée : chaque nom d’option, de type ou de fonction est vérifié dans la
  documentation officielle actuelle du SDK Python ;
- un exemple où l’agent modifie le système sans accord humain ;
- reprendre telles quelles les affirmations du brouillon sans les vérifier.

## Approches envisagées

1. **Retenue (choix de l’auteur, approche A)** : le modèle du cours LangGraph. Code seulement dans
   `enSavoirPlus`, en lignes plates `= …` : chaque option de `ClaudeAgentOptions` tient sur une ligne
   (`= allowed_tools=["Read", "Grep", "Glob"]`). Au plus quatre lignes de code par carte (un peu plus que
   LangGraph : une configuration d’options est une liste), seulement des noms de la fiche de faits.
   Inconvénient accepté : pas de programme complet indenté (`async for` de `query()`) ; le texte le décrit.
2. **Écartée (B)** : ajouter un vrai bloc de code au format du « en savoir plus ». Développement et tests
   e2e, et les deux cours jumeaux ne se ressembleraient plus.
3. **Écartée (C)** : des visuels HTML dessinés par le site. L’auteur a demandé des SVG, et les boucles et
   flèches s’y prêtent mal.

## Place dans le site

- Dossier `contenu/superieur/data-sciences/automatiser-des-taches-avec-claude-agent-sdk/`, `lecon.yaml` (fr)
  puis `lecon.en.yaml`. Titre : « Automatiser des tâches avec Claude Agent SDK » / « Automating tasks with
  Claude Agent SDK ». `matiere: data-sciences`, `matiereLibelle: Science des données`, `sujets: [llm]`,
  `statut: brouillon`.
- Juste après le cours LangGraph : `ordre: 24`. Les leçons qui suivent (24 à 27 après la renumérotation
  LangGraph) passent à 25 à 28, dans leurs deux langues. Si le cours LangGraph n’est pas encore en place au
  moment d’écrire, attendre sa renumérotation ou se coordonner : ne jamais renuméroter deux fois en conflit.
- Sources de la leçon : le brouillon (libellé seul), puis les pages officielles consultées (Agent SDK
  overview, quickstart, Python reference, agent loop, permissions, custom tools, sessions, subagents, hooks,
  structured outputs, secure deployment), avec leur URL et la date.

## Le fil rouge

Repris du cours LangGraph, sans changer les faits. Ticket : « Depuis le dernier déploiement, notre API
retourne parfois une erreur 504. Identifie les causes possibles et propose des vérifications. » Données
**fictives**, dit une fois dans l’introduction.

- Le déploiement v2.14 de l’API commandes a réduit le pool de connexions du service de paiement. Environ
  3 % des requêtes de `/commandes` attendent une connexion jusqu’au délai de 30 s de la passerelle, qui
  renvoie 504.
- Preuves : logs du service de paiement (« pool exhausted » depuis le déploiement) ; latence p95 de
  `/commandes` multipliée après la mise en production ; documentation : délai de passerelle à 30 s ;
  historique des déploiements : v2.14 modifie la taille du pool.
- Hypothèse concurrente écartée par les preuves : une requête lente en base.
- Le rapport sépare faits observés, hypothèses et vérifications. Toute action modifiante (retour à v2.13,
  nouvelle taille de pool) attend une validation humaine.
- Si le cours LangGraph ajuste un chiffre en l’écrivant, ce cours reprend le chiffre ajusté : le lire avant
  d’écrire.

Traduction pour le SDK (choix de Claude) : l’agent travaille dans un dossier de données fictives
(`incident/` : `paiement.log`, `deploiements.md`, `passerelle.md`) avec les outils intégrés **Read, Grep,
Glob**, et un outil métier MCP en lecture seule pour les métriques (par exemple `latence_p95`). Aucun Bash,
Write ni Edit. Le retour arrière n’apparaît qu’au chapitre 5, comme action **proposée** et bloquée par un
hook ou une validation humaine, jamais exécutée.

## Structure de la leçon

Introduction visible : la situation (le ticket), les connaissances supposées, ce que le lecteur saura faire,
et un renvoi au cours LangGraph qui traite le même incident. Chaque chapitre a une `introduction`, une vue
d’ensemble (`ensemble: {type: mosaique}`), au moins une panne et son diagnostic, un exercice au résultat
vérifiable (carte ou `exercices`), et des **questions qui peuvent tomber** avec leur réponse. Chaque mot à
retenir a sa carte et son schéma. Environ 45 cartes, à titre indicatif.

1. **Pourquoi un SDK d’agent** (fiches 1 à 5). Cartes : appel au modèle, runtime d’agent, boucle agentique,
   client API, Claude Code, Claude Agent SDK, Managed Agents, qui décide du déroulement (graphe ou agent),
   architecture hybride. Panne : une application qui envoie un seul appel et reçoit une conclusion sans
   preuve.
2. **Spécifier la mission** (fiche 6). Cartes : objectif vérifiable, preuves attendues, contraintes,
   critères d’acceptation, prompt système, instruction n’est pas garantie (une contrainte se fait respecter
   par le code). Panne : un rapport qui mélange faits et hypothèses parce que les critères ne le demandaient
   pas. Exercice : réécrire une consigne vague en spécification.
3. **Outils et permissions** (fiches 7, 8, 14). Cartes : outil intégré (Read, Grep, Glob), outil à exclure
   (Bash, Write, Edit), outil métier MCP, plus petit ensemble d’outils, outils disponibles, outils
   préautorisés, outils interdits, mode de permission, isolation réelle (cwd n’est pas un bac à sable).
   Panne : une liste de préautorisation prise pour une liste d’exclusion. Exercice : classer des outils pour
   l’agent d’incident.
4. **Exécuter et observer** (fiches 9 à 13). Cartes : `query()` et son flux de messages, types de messages,
   message de résultat, statut d’échec, limite de tours, budget, réglages chargés (environnement
   reproductible), session, reprise. Panne : une fin de flux prise pour une réussite (limite de tours
   atteinte). Exercice : lire une trace et dire où l’agent s’est arrêté.
5. **Déléguer et encadrer** (fiches 15, 16). Cartes : sous-agent, définition d’un sous-agent, contexte
   isolé, coût de la délégation, hook avant outil, rappel de permission (`can_use_tool`), refus, validation
   humaine, séparer lecture, proposition et mutation. Panne : un retour arrière proposé qui passerait parce
   qu’il était préautorisé ; diagnostic par l’ordre d’évaluation des permissions.
6. **Évaluer et déployer** (fiches 17 à 19). Cartes : faits attendus, hypothèse attendue, instruction
   injectée, document manquant, sortie structurée, mesures sur plusieurs exécutions, worker isolé,
   exécution bornée, traces et rétention, validation avant publication, ne jamais relancer à l’aveugle une
   action à effet de bord. Exercice final : spécifier l’agent pour un autre incident (un disque presque
   plein), corrigé par une liste de contrôle vérifiable.

La fiche 20 (documentation) devient les `sources` de la leçon. La fiche 19 (travaux pratiques) n’est pas
reprise comme TP : ses idées deviennent des exercices de spécification et de lecture de trace.

## Images

- **Schémas SVG écrits par Claude**, un par carte, 4:3 (viewBox 800 × 600), fond blanc opaque (lisible en
  thème sombre), texte anglais (AGENTS.md § 6 bis), minuscules sauf sigles et noms propres (« SDK »,
  « MCP », « Claude », « Read »), police sans empattement, grands caractères (au moins 28 unités), dix
  libellés au plus ; tout le texte repris dans l’`alt`. Couleurs reprises du brouillon : vert-bleu pour le
  modèle, bleu nuit pour le runtime et le résultat, orange pour les contrôles et les refus.
- Les schémas du brouillon sont redessinés et enrichis, pas copiés.
- **Le site n’accepte pas le SVG** (`src/lib/images.ts` : webp, png, jpg ; les exports PowerPoint ont besoin
  d’images matricielles). Choix de Claude : le SVG est la source, versionné dans `schemas/` du dossier de
  la leçon ; un script `scripts/svg-en-webp.mjs` (sharp, déjà dépendance) le convertit en WebP 1600 × 1200
  à côté de `lecon.yaml`. `credit: originale`. Aucun changement du site.
- Chaque schéma est regardé (outil Read sur le WebP) avant d’être accepté : texte exact, flèches justes,
  lisible réduit à la largeur d’un téléphone.
- À inscrire dans AGENTS.md § 7 et CLAUDE.md : « Exception (2026-12-17) : un schéma peut être dessiné par
  Claude en SVG, source versionnée, converti en WebP. » Ne pas commiter AGENTS.md tant que la session
  LangGraph y a des changements non commités : ajouter la ligne après son commit.

## Vérification et langues

- Une **fiche de faits** `docs/recherche/2026-12-17-claude-agent-sdk-faits.md` : pour chaque nom employé,
  le nom exact en Python, ce qu’il fait en une phrase, l’URL officielle et la date. Points à vérifier en
  particulier, car le brouillon peut se tromper : `ClaudeAgentOptions` et ses champs (`tools`,
  `allowed_tools`, `disallowed_tools`, `permission_mode` et ses valeurs dont `dontAsk`, `cwd`,
  `setting_sources`, `strict_mcp_config`, `max_turns`, `max_budget_usd`, `system_prompt`, `output_format`,
  `mcp_servers`, `agents`, `hooks`, `can_use_tool`, `resume`) ; `query()` et `ClaudeSDKClient` ; les
  types de messages et de blocs ; les champs de `ResultMessage` (`subtype`, `is_error`, `result`, coût,
  `session_id`) ; `@tool` et `create_sdk_mcp_server` ; le nom des outils MCP (`mcp__serveur__outil`) ;
  `AgentDefinition` et l’outil de délégation ; l’ordre d’évaluation des permissions (hooks, règles, mode,
  `can_use_tool`) ; la version de Python requise. Un nom introuvable est retiré du cours.
- Relecture par un **agent distinct** de celui qui a écrit (faits contre la fiche, langue, chaque schéma
  regardé), puis skill « Relire pour comprendre ».
- Traduction anglaise complète après vérification de la version française, vérifiée par un agent distinct.
- Contrôles : `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e`, captures à 390 et
  1280 px, publication directe en brouillon.

## Ordre des travaux (choix de Claude)

Le cours LangGraph n’est pas encore écrit (son plan n’a pas commencé le 17 décembre). Faire d’abord ce qui
n’en dépend pas : fiche de faits, script SVG → WebP, chapitres en brouillon. Attendre que la leçon LangGraph
soit commitée pour fixer `ordre: 24`, renuméroter 25 à 28, reprendre ses chiffres définitifs de l’incident
et ajouter l’exception SVG à AGENTS.md. Si le cours LangGraph tarde, le cours Agent SDK peut prendre
`ordre: 23` provisoirement et décaler 23 à 26 ; le premier des deux cours commité renumérote, le second se
place après lui.

## Laissé au builder

Le découpage exact des cartes, les mots-clés précis, les exercices interactifs, le texte des questions, le
dessin de chaque schéma dans le cadre ci-dessus, le nom de l’outil MCP de métriques.
