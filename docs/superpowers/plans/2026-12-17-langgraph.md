# Construire des agents avec LangGraph — plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**But :** écrire la leçon du supérieur « Construire des agents avec LangGraph » (parcours LLM), illustrée,
vérifiée, en français puis en anglais, publiée en brouillon.

**Architecture :** une seule leçon YAML de 6 chapitres, sans développement sur le site. Un chapitre par
tâche : texte, images Codex, contrôles, commit. Une fiche de faits vérifiés sur LangGraph sert de référence
commune au rédacteur et au vérificateur.

**Outils :** Astro, YAML (`src/lecon/schema.ts`), pnpm, Codex (`codex exec`), `scripts/livrer-images.mjs`.

**Conception :** [docs/superpowers/specs/2026-12-17-langgraph-design.md](../specs/2026-12-17-langgraph-design.md).
Recette : [docs/recettes/creer-une-lecon.md](../../recettes/creer-une-lecon.md) (étapes 4 à 7 et
« Ajouter une traduction »).

## Contraintes globales

- Dossier : `contenu/superieur/data-sciences/construire-des-agents-avec-langgraph/`.
- En-tête : `titre: Construire des agents avec LangGraph`, `public: superieur`, `matiere: data-sciences`,
  `matiereLibelle: Science des données`, `sujets: [llm]`, `ordre: 23`, `langue: fr`, `statut: brouillon`.
- Lecteur : un ingénieur IA qui connaît Python, les appels LLM et les API. Le cours apprend à **spécifier**
  un agent (phrases, schéma) ; ne jamais dire au lecteur que des agents écrivent le code.
- Code : seulement dans `enSavoirPlus`, en lignes plates `= …`, au plus deux instructions par carte (coupées en lignes de 28 caractères au plus pour le téléphone), et seulement
  des noms présents dans la fiche de faits (tâche 1). Aucun code dans `phrases`, `points` ou les questions.
- Le fil rouge est fictif ; le dire une fois, dans l’introduction de la leçon. Ce n’est pas un TP.
- Aucun exemple où l’agent modifie le système sans validation humaine.
- Règles d’écriture d’AGENTS.md § 6 : une idée par carte, mot-clé en minuscules, chaque mot à retenir a sa
  carte et son image, `enSavoirPlus` de 60 à 150 mots, terme français puis anglais entre parenthèses quand
  les deux existent, pas d’italique ni d’emoji, tutoiement.
- Chaque chapitre : `introduction`, `ensemble: {type: mosaique}`, au moins une carte de panne avec son
  diagnostic, un exercice au résultat vérifiable (carte ou `exercices`), et des `questions` avec réponses.
- Images : schémas Codex 4:3, texte anglais en minuscules (sauf sigles et noms propres : « LangGraph »,
  « START », « END », « API »), dix libellés au plus, tout le texte dans `alt` ; modèle de schéma de la
  recette, étape 5.
- Commits : chemins explicites, message en français, **sans ligne Co-Authored-By**, identité
  `4925720+thibaut-d@users.noreply.github.com`. Ne jamais toucher aux fichiers `metriques-ia` modifiés
  par une autre session.
- Contrôles avant chaque commit : `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e`
  (dans PowerShell, charger d’abord Node : `fnm env --shell powershell | Out-String | Invoke-Expression`).

### Le fil rouge, valeurs fixées pour toute la leçon

- Ticket : « Depuis le dernier déploiement, notre API retourne parfois une erreur 504. Identifie les causes
  possibles et propose des vérifications. »
- Cause : le déploiement **v2.14** de l’API commandes fait passer le pool de connexions du service de
  paiement de **40 à 10**. Environ **3 %** des requêtes de `/commandes` attendent une connexion jusqu’au
  délai de **30 s** de la passerelle, qui renvoie 504. Le p99 de `/commandes` passe de **1,1 s à 30 s**.
- Preuves : logs du service de paiement « pool exhausted » depuis v2.14 ; métriques (p99) ; documentation
  (délai de passerelle 30 s) ; historique des déploiements (v2.14 change la taille du pool).
- Hypothèse écartée : requête lente en base (durée des requêtes SQL inchangée dans les métriques).
- Action modifiante (chapitre 6 seulement, derrière `interrupt`) : retour à **v2.13**.
- Exercice final : un autre incident, un disque presque plein sur le serveur de logs.

### Noms partagés entre les chapitres

- Champs de l’état : `incident`, `preuves`, `hypotheses`, `verifications`, `rapport` ; au chapitre 3,
  `messages` ; au chapitre 3, `etapes` pour le budget.
- Nœuds : `analyser`, `lire_logs`, `chercher_docs`, `interroger_metriques`, `lister_deploiements`,
  `verifier`, `rediger` ; au chapitre 3, `modele` et `outils` ; au chapitre 6, `valider`,
  `revenir_en_arriere`.
- Outils en lecture seule : `lire_logs`, `interroger_metriques`, `chercher_docs`, `lister_deploiements`.
- Une preuve, à partir du chapitre 4 : `source`, `horodatage`, `texte`.
- Ajoutés à l’écriture (2026-12-17) : champ `erreurs` (ch. 4) ; sous-graphe `collecte` avec son champ interne
  `synthese` et nœud `verifier_hypothese` lancé par `Send` (ch. 5).

## Points de vigilance à la revue

1. API périmée ou inventée : chaque nom d’API de la leçon figure dans la fiche de faits (contrôle de la
   tâche 8).
2. Code hors du « en savoir plus » : rechercher `(`, `_` et `=` dans les `phrases` (contrôle de chaque
   tâche de chapitre).
3. Fil rouge incohérent d’un chapitre à l’autre (chiffres, noms de nœuds ou de champs) : comparer aux
   valeurs fixées ci-dessus (contrôle de la tâche 8).
4. Action modifiante sans validation : `revenir_en_arriere` n’apparaît qu’au chapitre 6, après `valider`
   (contrôle de la tâche 7).
5. Schéma illisible sur téléphone ou mal orthographié : regarder chaque image à 900 px, puis dans la carte
   à 390 px (contrôle de chaque tâche de chapitre).

---

### Tâche 0 : commiter la conception et les précisions de règles

**Fichiers :** `AGENTS.md`, `docs/superpowers/specs/2026-11-10-cours-design.md`,
`docs/superpowers/specs/2026-12-17-langgraph-design.md`, ce plan.

- [x] Lancer les contrôles complets. Attendu : tout passe.
- [x] Commiter : `git add` des quatre chemins ; message « Préciser les modèles autorisés au supérieur, lever
  la limite de longueur et concevoir le cours LangGraph ». Push, puis `gh run list --limit 1` en succès.

### Tâche 1 : fiche de faits sur LangGraph

**Fichiers :** créer `docs/recherche/2026-12-17-langgraph-faits.md`.

**Produit :** pour chaque point, le nom exact de l’API en Python, ce qu’elle fait en une phrase, la page
officielle (URL) et la date de consultation. Les tâches 2 à 9 n’emploient que ces noms.

- [x] Consulter les pages officielles (Context7 est au quota : lire les pages directement, par l’agent
  web-fetch) : LangGraph overview, Workflows and agents, Graph API, Persistence, Durable execution,
  Interrupts, Subgraphs, Streaming, LangChain agents (`create_agent`), Deep Agents overview, LangSmith
  observability.
- [x] Noter au moins : `StateGraph`, `START`, `END`, `add_node`, `add_edge`, `add_conditional_edges` (une ou
  plusieurs destinations), mise à jour partielle et remplacement par défaut, reducer via `Annotated`,
  `add_messages`, `Send`, superstep, erreur de mises à jour concurrentes sans reducer (nom exact),
  `recursion_limit` (valeur par défaut actuelle), checkpointer et `thread_id`, modes de durabilité,
  `RetryPolicy`, `interrupt` et `Command(resume=…)`, sous-graphe à état partagé ou différent, modes de
  streaming, `ToolNode` et `tools_condition` s’ils existent encore, ce que fournissent Deep Agents et
  LangSmith.
- [x] Commit : « Rassembler les faits vérifiés sur LangGraph pour le cours ».

### Tâche 2 : squelette, introduction et chapitre 1 « Pourquoi un graphe »

**Fichiers :** créer `…/construire-des-agents-avec-langgraph/lecon.yaml` ; modifier `ordre` de 23→24, 24→25,
25→26, 26→27 dans `lecon.yaml` et `lecon.en.yaml` de `prouver-le-retablissement-du-service`,
`engager-deux-equipes-sur-un-service`, `evaluer-un-agent-avant-deploiement`,
`evaluer-la-fiabilite-des-ecritures-d-un-agent`.

- [x] Écrire l’en-tête commenté de la recette (source : brouillon de l’auteur, 9 fiches ; frontière :
  renvois vers « Brancher des outils métier à un agent » et « Évaluer un agent LLM avant son déploiement »),
  les champs fixés, `resume`, `sources` (brouillon sans URL, puis les pages de la fiche de faits) et
  l’`introduction` de la leçon (ticket, prérequis, ce que le lecteur saura spécifier, données fictives).
- [x] Chapitre 1, d’après les fiches 2 à 7 du brouillon. Cartes : **appel unique**, **application
  agentique**, **LangGraph**, **create_agent** (LangChain), **Deep Agents**, **LangSmith**, **workflow**,
  **agent**, **nœud**, **transition**, **état**. Panne : un appel unique qui conclut sans preuve. Exercice :
  classer trois demandes (fiche 4) vers la bonne abstraction.
- [x] Une `aGenerer` par carte (modèle de schéma) ; redessiner les schémas des fiches, pas les copier.
- [x] Renuméroter les huit fichiers.
- [x] `pnpm valider` : 0 erreur ; la page `/cours/parcours/llm/` montre la leçon juste après
  « Brancher des outils métier à un agent » (capture regardée).
- [x] Vérifier qu’aucune `phrases` ne contient de code : `Select-String -Path <lecon.yaml> -Pattern "^\s+- .*[(=_]"`
  sous les clés `phrases` ; corriger chaque occurrence.
- [x] Images : `node scripts/livrer-images.mjs --consigne <dossier>`, puis
  `codex exec -s workspace-write -C C:\code\cours "Read sources/_travail/construire-des-agents-avec-langgraph/consigne.md and do exactly what it says."`
  en arrière-plan ; regarder chaque PNG (900 px, puis zoom) ; relancer les refusées ; livrer avec
  `node scripts/livrer-images.mjs <dossier> sources/_travail/construire-des-agents-avec-langgraph`.
- [x] Contrôles complets ; captures à 390 et 1280 px regardées.
- [x] Commit (leçon, images, `images.json`, huit fichiers renumérotés) : « Ouvrir le cours LangGraph : pourquoi
  un graphe ».

### Tâches 3 à 7 : un chapitre chacune

Chaque tâche suit les étapes de la tâche 2 à partir de « Une `aGenerer` par carte » : écrire le chapitre,
valider, contrôler le code hors du « en savoir plus », images Codex (seules les cartes encore en `aGenerer`
partent dans la consigne), contrôles, captures, commit « Cours LangGraph : <titre du chapitre> ».

**Tâche 3, chapitre 2 « Graphe contrôlé ».** Cartes : **spécification d’état**, **mise à jour partielle**,
**reducer**, **transition conditionnelle**, **START et END**, **sortie structurée** (faits, hypothèses,
vérifications). Panne : `preuves` sans reducer, la deuxième preuve écrase la première ; diagnostic par l’état
avant et après `lire_logs`. Exercice : choisir la règle de fusion de chacun des cinq champs.

**Tâche 4, chapitre 3 « Boucle agentique ».** Cartes : **outil**, **nœud modèle**, **nœud outils**,
**observation**, **condition d’arrêt**, **budget** (`recursion_limit`, valeur de la fiche de faits),
**vérification des preuves**. Panne : la boucle redemande les mêmes logs jusqu’à la limite ; diagnostic par
la trace des étapes. Exercice : compter les étapes d’une trace donnée et dire où elle s’arrête.

**Tâche 5, chapitre 4 « Exécution fiable ».** Cartes : **checkpointer**, **fil d’exécution** (`thread_id`),
**reprise**, **nouvelle tentative**, **erreur d’outil dans l’état**, **exécution durable**. Panne : après une
coupure, la reprise rejoue la collecte ; « pool exhausted » apparaît deux fois et compte pour deux preuves ;
diagnostic par l’historique des checkpoints ; correction : une preuve identifiée par `source` et `horodatage`
que la fusion ne duplique pas ; renvoi à l’idempotence du cours « Brancher des outils ».

**Tâche 6, chapitre 5 « Architecture modulaire ».** Cartes : **sous-graphe**, **branches parallèles**,
**superstep**, **Send**, **sous-agent**, **contexte isolé**. Panne : `lire_logs` et `interroger_metriques`
écrivent `hypotheses` en parallèle sans reducer ; diagnostic par l’erreur de mises à jour concurrentes (nom de
la fiche de faits). Exercice : dessiner (en mots) le découpage en deux sous-graphes.

**Tâche 7, chapitre 6 « Application en production ».** Cartes : **interruption** (`interrupt`), **reprise par
commande** (`Command(resume=…)`), **validation humaine**, **streaming**, **trace**, **jeu d’incidents**,
**déploiement**. Panne : `revenir_en_arriere` placé avant `valider` ; diagnostic par la trace. Exercice final :
spécifier l’agent pour le disque presque plein ; réponse = liste de contrôle (champs, nœuds, outils en lecture
seule, condition d’arrêt, point d’interruption, forme du rapport).
- [x] Contrôle propre à cette tâche : `Select-String -Path <lecon.yaml> -Pattern "revenir_en_arriere"` ne trouve
  que des lignes du chapitre 6, toutes après la première mention de `valider`.

### Tâche 8 : vérification par un agent distinct

- [x] Donner à un agent qui n’a rien écrit la consigne `docs/recettes/consigne-verificateur.md` remplie
  (leçon, rapport dans le scratchpad), plus deux contrôles : chaque nom d’API figure dans
  `docs/recherche/2026-12-17-langgraph-faits.md` ; chaque chiffre et nom du fil rouge respecte les valeurs
  fixées de ce plan.
- [x] Appliquer ensuite le skill [Relire pour comprendre](../../../.agents/skills/relire-pour-comprendre/SKILL.md)
  à la leçon ; écrire le compte rendu dans `docs/relectures/2026-12-17-langgraph.md`.
- [x] Corriger ; régénérer toute image refusée (recette, étape 6.2).
- [x] Contrôles complets ; captures ; commit « Corriger le cours LangGraph après vérification » ; contrôle vie
  privée `node scripts/verifier-prive.mjs --commits origin/main..HEAD` ; push ; `gh run list --limit 1` en
  succès.

### Tâche 9 : traduction anglaise

**Fichiers :** créer `…/construire-des-agents-avec-langgraph/lecon.en.yaml`.

- [x] Suivre « Ajouter une traduction » de la recette : traduction complète, mêmes images, `alt` traduits.
- [x] `pnpm valider` : 0 erreur, alignement compris.
- [x] Vérification par un agent distinct (sens, exactitude technique, termes) ; corriger.
- [x] Contrôles complets ; captures de `/cours/superieur/data-sciences/construire-des-agents-avec-langgraph/`
  et de `/cours/en/…` ; commit « Traduire le cours LangGraph en anglais » ; push ; publication en succès.

### Tâche 10 : état du travail

- [x] Ajouter en tête de `TODO.md` une section « Cours LangGraph (2026-12-17) » : leçon en brouillon,
  liens vers la conception et ce plan, ce qui attend la relecture de l’auteur.
- [x] Cocher ce plan ; commit « Noter l’état du cours LangGraph » ; push.
