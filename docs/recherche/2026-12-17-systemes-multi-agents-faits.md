# Fiche de faits — Concevoir des systèmes multi-agents

Date de vérification : 2026-12-17. Tous les points ci-dessous ont été vérifiés en lisant les pages officielles à cette date (aucune réponse de mémoire).

## URL consultées

- https://docs.langchain.com/oss/python/langchain/multi-agent
- https://docs.langchain.com/oss/python/langchain/multi-agent/subagents
- https://docs.langchain.com/oss/python/langchain/multi-agent/handoffs
- https://www.anthropic.com/engineering/multi-agent-research-system
- https://adk.dev/agents/workflow-agents/ (l'ancienne URL google.github.io/adk-docs/... redirige en 301 vers adk.dev)
- https://adk.dev/agents/workflow-agents/sequential-agents/
- https://adk.dev/agents/workflow-agents/parallel-agents/
- https://adk.dev/agents/workflow-agents/loop-agents/
- https://docs.crewai.com/en/concepts/processes
- https://docs.crewai.com/en/concepts/tasks
- https://a2a-protocol.org/latest/specification/
- https://a2a-protocol.org/latest/topics/a2a-and-mcp/
- https://modelcontextprotocol.io/docs/learn/architecture
- https://docs.python.org/3/library/asyncio-task.html

---

## 1. LangChain — documentation multi-agent (Python)

URL : https://docs.langchain.com/oss/python/langchain/multi-agent

- **Motifs nommés — NUANCE.** La page liste exactement cinq motifs : **Subagents**, **Handoffs**, **Skills**, **Router**, **Custom workflow**. « Supervisor » n'est **pas** un motif distinct : c'est un autre nom de l'agent principal dans le motif Subagents (« a central main agent (often referred to as a supervisor) »). « Tool calling » n'est pas non plus un motif à part : c'est le mécanisme du motif Subagents.
- **Sous-agent appelé comme outil (Subagents) — VRAI.** « A main agent coordinates subagents as tools » : tout passe par l'agent principal, qui décide quand appeler chaque sous-agent. Par défaut les sous-agents sont sans état (« subagents are stateless ») : chaque appel part d'une fenêtre de contexte vierge, et seul le message final du sous-agent revient comme résultat d'outil (« the supervisor only sees the final output »). Option : `checkpointer=True` pour leur donner un historique persistant.
- **Handoff — VRAI.** « Agents transfer control to each other via tool calls. » Un outil met à jour une variable d'état persistante (ex. `active_agent`, `current_step`) en renvoyant un `Command` (avec un `ToolMessage` portant le `tool_call_id`) ; en version multi-sous-graphes, `Command(goto=..., graph=Command.PARENT)`. L'agent actif change, et il peut répondre directement à l'utilisateur.
- **Différence en une phrase :** avec Subagents, le superviseur garde la main et reçoit un résultat ; avec Handoffs, la main passe réellement à un autre agent.
- Sous-pages : `.../multi-agent/subagents`, `/handoffs`, `/skills`, `/router`, `/custom-workflow`. Le Router est décrit comme une étape de classification unique, sans état conversationnel continu.

## 2. Anthropic — « How we built our multi-agent research system »

URL : https://www.anthropic.com/engineering/multi-agent-research-system

- **Orchestrateur-travailleur — VRAI.** Un agent principal (lead) analyse la requête, établit une stratégie et lance des sous-agents qui explorent des aspects différents en même temps ; chacun a sa propre fenêtre de contexte et renvoie ses résultats au lead, qui synthétise. Un CitationAgent séparé attache ensuite les sources.
- **Parallélisme — VRAI.** Le lead lance **3 à 5 sous-agents** en parallèle ; chaque sous-agent utilise **3 outils ou plus** en parallèle. Une simple recherche de fait : 1 agent et 3 à 10 appels d'outils ; une recherche complexe : plus de 10 sous-agents. La parallélisation réduit le temps de recherche **jusqu'à 90 %** sur les requêtes complexes.
- **Jetons — VRAI.** Les agents consomment environ **4×** plus de jetons qu'une conversation (chat) ; les systèmes multi-agents environ **15×** plus qu'un chat.
- **Gain — VRAI, à préciser.** Le système multi-agent (Claude Opus 4 en lead, Claude Sonnet 4 en sous-agents) dépasse Claude Opus 4 seul de **90,2 %** sur leur évaluation interne de recherche.
- Chiffre complémentaire (BrowseComp) : l'usage de jetons explique à lui seul **80 %** de la variance de performance ; avec le nombre d'appels d'outils et le choix du modèle, trois facteurs expliquent **95 %**.
- **Quand le multi-agent convient mal — VRAI.** Domaines où tous les agents doivent partager le même contexte ; tâches avec beaucoup de dépendances entre agents ; le code est cité en exemple (moins de tâches réellement parallélisables que la recherche) ; et la coordination/délégation en temps réel, où les agents LLM ne sont pas encore bons.

## 3. Google ADK (Python) — agents de workflow

URL : https://adk.dev/agents/workflow-agents/ (et sous-pages sequential-agents/, parallel-agents/, loop-agents/)

- **Nouvelle adresse :** la documentation ADK a déménagé de google.github.io/adk-docs vers **adk.dev** (redirection 301).
- **SequentialAgent, ParallelAgent, LoopAgent — VRAI.** Trois types : séquentiel (sous-agents l'un après l'autre), boucle (jusqu'à une condition d'arrêt), parallèle (en même temps). Ils orchestrent **sans consulter de modèle** (exécution déterministe).
- **NUANCE importante : dépréciation.** Les pages affichent « Deprecated: Use graph-based workflows » : ces workflows « template » sont remplacés par des workflows à base de graphe et des workflows dynamiques. Ils restent documentés et utilisables, mais le cours doit le signaler.
- **`sub_agents` — VRAI.** Paramètres Python : `name`, `sub_agents`, `description` (`subAgents` en TS/Java/Kotlin).
- **`output_key` sur `LlmAgent` → `session.state` — VRAI.** `output_key="generated_code"` range la sortie dans `state['generated_code']` ; tous les sous-agents partagent le même état de session.
- **Lecture via `{cle}` dans l'instruction — VRAI.** Exemple : l'instruction du relecteur contient `{generated_code}`.
- **ParallelAgent concurrent, historique non partagé — VRAI.** Tous les sous-agents démarrent « à peu près en même temps » ; l'ordre des événements n'est pas déterministe ; « there is no automatic sharing of conversation history between these branches ». **Mais** l'état de session, lui, est partagé entre les branches : ne pas lire dans une branche une clé qu'une autre branche est en train d'écrire. Les résultats ne sont pas rendus sous forme de liste : on les lit dans l'état.
- **LoopAgent :** arrêt par `max_iterations` (défaut `None` en Python) ou par `escalate=True` (ex. outil intégré `exit_loop`).

## 4. CrewAI

URL : https://docs.crewai.com/en/concepts/processes et https://docs.crewai.com/en/concepts/tasks

- **`Process.sequential` et `Process.hierarchical` — VRAI.** Ce sont les deux seules valeurs de l'énumération `Process` documentées.
- **`manager_llm` / `manager_agent` — NUANCE.** Ni l'un ni l'autre n'est requis seul : en hiérarchique, « either `manager_llm` or `manager_agent` is also required » (il faut fournir l'un des deux).
- **`Task(description, expected_output)` — VRAI.** Ces deux attributs sont obligatoires ; `agent` est optionnel.
- **`Crew(agents, tasks, process)` — VRAI.** Exemple : `Crew(agents=agents, tasks=tasks, process=Process.hierarchical, manager_llm="gpt-4o")`.

## 5. A2A — Agent2Agent protocol

URL : https://a2a-protocol.org/latest/specification/ (version publiée la plus récente : **1.0.0** ; versions antérieures 0.3.0, 0.2.6, 0.1.0) et https://a2a-protocol.org/latest/topics/a2a-and-mcp/

- **Agent Card — VRAI pour `agent-card.json`.** Document JSON de métadonnées publié par le serveur A2A à `https://{domaine}/.well-known/agent-card.json` (URI well-known enregistrée, statut « Permanent »). La spécification actuelle ne mentionne pas `agent.json` : ne pas l'utiliser. La carte peut être signée (JWS).
- **États de Task — NUANCE.** Énumération `TaskState` en v1.0 : `TASK_STATE_SUBMITTED`, `TASK_STATE_WORKING`, `TASK_STATE_INPUT_REQUIRED`, `TASK_STATE_AUTH_REQUIRED`, `TASK_STATE_COMPLETED`, `TASK_STATE_FAILED`, `TASK_STATE_CANCELED`, `TASK_STATE_REJECTED` (+ `TASK_STATE_UNSPECIFIED`). Deux états de plus que la liste proposée : **rejected** et **auth-required**. En v1.0, le JSON sérialise les noms d'énumération Protocol Buffer (`TASK_STATE_*`) ; les formes en minuscules (`"submitted"`, `"input-required"`) relèvent des versions antérieures. Dans un cours conceptuel, on peut écrire « soumise, en cours, entrée requise, authentification requise, terminée, échouée, annulée, rejetée ».
- **Message / Part / Artifact — VRAI.** Message : un tour de communication, rôle `user` ou `agent`, contenant une ou plusieurs Parts. Part : « smallest unit of content within a Message or Artifact » ; elle contient exactement un de `text`, `raw` (octets), `url`, `data` (JSON), plus `metadata`, `filename`, `mediaType` optionnels. Artifact : sortie produite par l'agent pour une tâche (document, image, données), composée de Parts.
- **Relation A2A / MCP — VRAI (complémentaires).** Annexe B : protocoles « complementary ». MCP standardise la connexion d'un agent à des outils, API et sources de données ; A2A standardise la communication entre agents indépendants, souvent opaques, en pairs. Une page de la doc résume : « MCP is vertical », « A2A is horizontal ». Exemple : un client A2A délègue une tâche à un agent serveur A2A, qui utilise MCP pour atteindre ses outils.

## 6. MCP — architecture

URL : https://modelcontextprotocol.io/docs/learn/architecture (révision du protocole affichée : 2026-07-28)

- **Hôte, client, serveur — VRAI.** Host : l'application IA qui coordonne un ou plusieurs clients MCP. Client : composant qui maintient une connexion (une par serveur) et obtient du contexte pour l'hôte. Server : programme qui fournit du contexte aux clients (local en stdio ou distant en Streamable HTTP).
- **Primitives serveur — VRAI.** **Tools** (fonctions exécutables), **Resources** (sources de données de contexte), **Prompts** (modèles réutilisables). Méthodes `*/list`, `tools/call`, `resources/read`, `prompts/get`.
- **Nuance d'actualité.** Primitive client actuelle : **Elicitation**. Depuis la version de protocole `2026-07-28`, **roots et sampling** (côté client) et **logging** (côté serveur) sont **dépréciés**. Le protocole est désormais décrit comme sans état (chaque requête porte version et capacités dans `_meta`, découverte via `server/discover`). Ne pas enseigner sampling comme primitive actuelle.

## 7. Python — asyncio.gather et TaskGroup

URL : https://docs.python.org/3/library/asyncio-task.html

- **Ordre des résultats — VRAI.** « The order of result values corresponds to the order of awaitables in aws. »
- **`return_exceptions=False` par défaut — VRAI.** « the first raised exception is immediately propagated to the task that awaits on gather(). Other awaitables in the aws sequence won't be cancelled and will continue to run. » Avec `True`, les exceptions sont rangées dans la liste de résultats comme des valeurs.
- **`asyncio.TaskGroup` (3.11+) — VRAI.** « Added in version 3.11. » À la première tâche qui échoue (hors `CancelledError`), les autres tâches du groupe sont annulées ; une fois tout terminé, les exceptions sont regroupées dans un `ExceptionGroup` (ou `BaseExceptionGroup`) levé. La doc compare : TaskGroup annule les tâches restantes, gather non.
