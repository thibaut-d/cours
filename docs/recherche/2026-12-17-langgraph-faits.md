# Faits vérifiés sur LangGraph (Python)

Consultation : 2026-12-17. Versions trouvées sur PyPI ce jour : `langgraph` 1.3.4 (Python >= 3.11),
`langchain` 1.7.0 (Python >= 3.11), `deepagents` 0.7.53. Le changelog officiel s'arrête à langgraph
v1.3.0 (8 déc. 2026, abandon de Python 3.10) et langchain v1.6.0 (10 déc. 2026).
Sources de version : https://pypi.org/pypi/langgraph/json, https://pypi.org/pypi/langchain/json,
https://pypi.org/pypi/deepagents/json, https://docs.langchain.com/oss/python/releases/changelog.md

Remarque générale : la page « Durable execution » n'existe plus en tant que telle (l'URL renvoie vers
Persistence) ; les faits correspondants sont répartis entre Checkpointers, Fault tolerance et Functional API.

## 1. StateGraph, START, END, nœuds, arêtes, compilation

- Import : `from langgraph.graph import END, START, StateGraph`. `StateGraph` est le constructeur de graphe,
  paramétré par le schéma d'état.
- `add_node("nom", fonction)` ; sans nom, le nom de la fonction est utilisé.
- `add_edge("a", "b")` : arête fixe, toujours de a vers b.
- `add_conditional_edges(source, path, path_map=None)` : `path` renvoie « un ou plusieurs nœuds » (type
  `Hashable | Sequence[Hashable]`), donc une liste est permise ; `path_map` (dict ou liste, défaut `None`)
  associe les valeurs renvoyées à des noms de nœuds ; sans lui, les valeurs doivent être des noms de nœuds.
  Sans `path_map` ni annotation `Literal[...]`, la visualisation suppose que l'arête peut aller partout.
- Ne pas mélanger arête fixe et routage dynamique sur un même nœud : les deux chemins peuvent s'exécuter.
- `compile()` est obligatoire avant `invoke`/`stream` ; vérifie l'entrée depuis `START` et que les arêtes
  visent des nœuds existants (ne signale pas les nœuds inatteignables).
- URL : https://docs.langchain.com/oss/python/langgraph/graph-api ;
  https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_conditional_edges

## 2. Mises à jour d'état et réducteurs

- Un nœud renvoie une mise à jour partielle ; « With no reducer, updates overwrite the previous value »
  (sans réducteur, écrasement).
- Réducteur via `typing.Annotated`, ex. `bar: Annotated[list[str], operator.add]` (concaténation).
- `add_messages` pour la clé `messages` : contrairement à `operator.add`, il peut mettre à jour un message
  existant. `MessagesState` : état prédéfini à une seule clé `messages` avec `add_messages`, à sous-classer.
  Chemins d'import de `add_messages` / `MessagesState` : non confirmé (absents de la page consultée).
- URL : https://docs.langchain.com/oss/python/langgraph/graph-api

## 3. Écritures concurrentes sur une même clé

- Exception : `langgraph.errors.InvalidUpdateError`, « Raised when attempting to update a channel with an
  invalid set of updates », code d'erreur `INVALID_CONCURRENT_GRAPH_UPDATE`.
- Levée quand des nœuds parallèles du même pas (fan-out) renvoient une valeur pour la même clé sans réducteur.
  Remède : donner un réducteur à la clé (ex. `operator.add`).
- URL : https://reference.langchain.com/python/langgraph/errors/InvalidUpdateError ;
  https://docs.langchain.com/oss/python/langgraph/errors/INVALID_CONCURRENT_GRAPH_UPDATE

## 4. Super-pas (modèle Pregel)

- « Execution advances in discrete super-steps » : les nœuds parallèles partagent un super-pas, les nœuds
  séquentiels occupent des super-pas distincts. Fin quand tous les nœuds sont inactifs et qu'aucun message
  n'est en transit. Les mises à jour d'un super-pas sont combinées par les réducteurs (cf. § 3).
- Les checkpoints sont écrits aux frontières de super-pas, pas au milieu d'une fonction (Fault tolerance).
- URL : https://docs.langchain.com/oss/python/langgraph/graph-api ;
  https://docs.langchain.com/oss/python/langgraph/fault-tolerance

## 5. Send (map-reduce)

- Import : `from langgraph.types import Send`. `Send("nœud", état)` lance le même nœud une fois par élément,
  chacun avec sa propre entrée, quand le nombre d'éléments n'est connu qu'à l'exécution (map-reduce,
  orchestrateur-travailleurs).
- URL : https://docs.langchain.com/oss/python/langgraph/graph-api

## 6. Command

- `langgraph.types.Command`, paramètres `graph` (défaut `None` = graphe courant ; `Command.PARENT` = parent le
  plus proche), `update` (défaut `None`), `resume` (défaut `None`), `goto` (défaut `()`, nom de nœud, liste,
  `Send` ou liste de `Send`).
- `Command(update={...}, goto="autre_noeud")` : mettre à jour l'état et router en un seul retour.
- `Command(resume=valeur)` : la valeur devient le retour de l'appel `interrupt()` en pause.
- URL : https://reference.langchain.com/python/langgraph/types/Command ;
  https://docs.langchain.com/oss/python/langgraph/graph-api

## 7. recursion_limit

- Plafonne le nombre de super-pas d'une exécution. Défaut : 10 007 depuis la 1.1.4 (10 000 de 1.0.6 à 1.1.3) ;
  confirmé dans le code (`DEFAULT_RECURSION_LIMIT = getenv("LANGGRAPH_DEFAULT_RECURSION_LIMIT", "10007")`).
- Dépassement : `GraphRecursionError` (code `GRAPH_RECURSION_LIMIT`). Valeur < 1 : `ValueError`.
- Réglage : clé de premier niveau du config, pas sous `configurable` :
  `graph.invoke(entrée, {"recursion_limit": 1000})`, ou variable d'environnement
  `LANGGRAPH_DEFAULT_RECURSION_LIMIT`.
- `create_agent` (LangChain) fixe sa propre limite à 9 999 pas.
- URL : https://docs.langchain.com/oss/python/langgraph/graph-api ;
  https://docs.langchain.com/oss/python/langgraph/errors/GRAPH_RECURSION_LIMIT ;
  https://raw.githubusercontent.com/langchain-ai/langgraph/main/libs/langgraph/langgraph/_internal/_config.py ;
  https://docs.langchain.com/oss/python/langchain/agents.md

## 8. Persistance

- `InMemorySaver` (`from langgraph.checkpoint.memory import InMemorySaver`, paquet `langgraph-checkpoint`
  inclus) ; `MemorySaver` cité avec le même comportement en RAM (perdu au redémarrage).
  `SqliteSaver` / `AsyncSqliteSaver` : paquet `langgraph-checkpoint-sqlite` (local).
  `PostgresSaver` / `AsyncPostgresSaver` : paquet `langgraph-checkpoint-postgres`
  (`from langgraph.checkpoint.postgres import PostgresSaver`), recommandé en production ; `.setup()` crée les tables.
- `thread_id` obligatoire dans `config["configurable"]`, ex. `{"configurable": {"thread_id": "1"}}` ; clé
  primaire du checkpointer. Moins de 255 caractères conseillé avec PostgreSQL.
- `graph.get_state(config)` : `StateSnapshot` du dernier checkpoint (ou d'un `checkpoint_id` donné) ; champs
  `values`, `next`, `config`, `metadata`, `created_at`, `parent_config`, `tasks`.
  `graph.get_state_history(config)` : instantanés du plus récent au plus ancien.
- Rejeu / voyage dans le temps : invoquer avec `None` et le config d'un instantané (`checkpoint_id`) ; les
  nœuds avant le checkpoint sont sautés, ceux après sont réexécutés (appels LLM, API, interruptions compris).
- `update_state` crée un nouveau checkpoint (l'original reste) ; les valeurs passent par les réducteurs ;
  `as_node` fixe le nœud supposé auteur, ce qui détermine le nœud suivant.
- URL : https://docs.langchain.com/oss/python/langgraph/checkpointers ;
  https://docs.langchain.com/oss/python/langgraph/persistence

## 9. Exécution durable

- Modes `durability` (argument des méthodes d'exécution) : `"exit"` (persistance seulement à la sortie),
  `"async"` (pendant le pas suivant, petit risque de perte), `"sync"` (avant le pas suivant, le plus sûr).
  Défaut : `"async"` d'après le code source (`stream`/`invoke` : `durability=None`, résolu en `"async"`) ;
  la documentation ne l'énonce pas.
- À la reprise (interruption, crash, retry), le nœud repart du début de sa fonction ; les écritures d'une
  tentative échouée sont jetées ; reprise depuis le dernier état validé.
- Pour qu'une reprise saute le travail fait dans un nœud : envelopper chaque unité dans une tâche
  (`from langgraph.func import entrypoint, task`) ; les résultats de tâche sont sauvegardés et réutilisés.
  Placer effets de bord, heure et aléatoire dans des tâches. Une tâche commencée mais inachevée peut être
  rejouée : clés d'idempotence dérivées de l'état durable.
- URL : https://docs.langchain.com/oss/python/langgraph/checkpointers ;
  https://reference.langchain.com/python/langgraph/types/Durability ;
  https://docs.langchain.com/oss/python/langgraph/fault-tolerance ;
  https://docs.langchain.com/oss/python/langgraph/functional-api.md ;
  https://raw.githubusercontent.com/langchain-ai/langgraph/main/libs/langgraph/langgraph/pregel/main.py

## 10. RetryPolicy

- `from langgraph.types import RetryPolicy` ; attaché par `add_node(..., retry_policy=RetryPolicy(...))`
  (le paramètre s'appelle `retry_policy`, défaut `None` = pas de retry ; une liste est permise, la première
  politique qui correspond s'applique).
- Défauts : `max_attempts=3` (première tentative comprise), `initial_interval=0.5` s, `backoff_factor=2.0`,
  `max_interval=128.0` s, `jitter=True`, `retry_on=default_retry_on` (toute exception sauf ValueError,
  TypeError, ArithmeticError, ImportError, LookupError, NameError, SyntaxError, RuntimeError, ReferenceError,
  StopIteration, StopAsyncIteration, OSError ; pour requests/httpx, seulement les 5xx).
- Exécution « au moins une fois » : idempotence des effets de bord (clé stable issue de l'état durable).
- Nouveau (v1.2) : `timeout` par nœud (nœuds async), un dépassement passe la main à la politique de retry.
- URL : https://docs.langchain.com/oss/python/langgraph/fault-tolerance ;
  https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node

## 11. Interruptions

- `from langgraph.types import interrupt` ; exige un checkpointer et un `thread_id`.
- Reprise : réinvoquer avec `Command(resume=...)` sur le même thread ; la valeur devient le retour d'`interrupt()`.
- « the runtime restarts the entire node from the beginning » : le code avant `interrupt()` est réexécuté.
- Règles : pas de try/except nu autour d'`interrupt` ; plusieurs interruptions appariées par ordre
  (« strictly index-based ») ; effets de bord avant l'interruption idempotents, ou après, ou dans un autre nœud.
- Statiques : `interrupt_before` / `interrupt_after`, à la compilation ou à l'exécution ; pour le débogage,
  « not recommended for human-in-the-loop workflows ».
- URL : https://docs.langchain.com/oss/python/langgraph/interrupts

## 12. Sous-graphes

- Ajouté comme nœud (graphe compilé passé à `add_node`) : clés d'état partagées, pas d'enveloppe.
- Appelé dans un nœud : schémas différents, fonction qui traduit l'état parent vers l'entrée et la sortie.
- Persistance via `compile(checkpointer=...)` du sous-graphe : `None` (défaut, hérite du checkpointer parent
  pour un appel, repart à neuf à chaque appel), `True` (état accumulé par thread), `False` (aucun checkpoint,
  ni interruption ni exécution durable). Le parent doit avoir un checkpointer.
- État : `get_state(config, subgraphs=True)` (pas pour un sous-graphe appelé dans un outil) ; namespace
  `checkpoint_ns` `"nœud:uuid"`.
- URL : https://docs.langchain.com/oss/python/langgraph/use-subgraphs ;
  https://docs.langchain.com/oss/python/langgraph/checkpointers

## 13. Streaming

- Modes : `values` (état complet après chaque pas), `updates` (changements par nœud), `messages` (jetons LLM
  + métadonnées), `custom` (données émises via `get_stream_writer`), `checkpoints` et `tasks` (exigent un
  checkpointer), `debug` (checkpoints + tâches + métadonnées).
- `version="v2"` (LangGraph >= 1.1) : format unifié `StreamPart` {`type`, `ns`, `data`} ; `subgraphs=True`
  pour inclure les sous-graphes.
- URL : https://docs.langchain.com/oss/python/langgraph/streaming

## 14. Prébâtis

- `ToolNode` et `tools_condition` existent toujours dans `langgraph.prebuilt`, sans avis de dépréciation ;
  `tools_condition` renvoie `'tools'` ou `'__end__'`. L'exemple de la référence importe toutefois depuis
  `langchain.tools` / `langchain.tools.tool_node` (incohérence de la page).
- `create_react_agent` (`langgraph.prebuilt`) : déprécié au profit de `create_agent` de LangChain.
- URL : https://reference.langchain.com/python/langgraph.prebuilt/prebuilt/tool_node/ToolNode ;
  https://reference.langchain.com/python/langgraph.prebuilt/prebuilt/tool_node/tools_condition ;
  https://docs.langchain.com/oss/python/releases/langgraph-v1.md

## 15. LangChain create_agent

- `from langchain.agents import create_agent` : « a model calling tools in a loop » ; paramètres `model`,
  `tools`, `system_prompt`, `middleware`, `checkpointer`, `response_format`, `state_schema`, `context_schema`, `name`.
- Middleware : « hooks run inside the compiled LangGraph that create_agent returns » ; exemples intégrés :
  `HumanInTheLoopMiddleware` (`interrupt_on`), `SummarizationMiddleware`, `ModelCallLimitMiddleware`, retry
  d'outil, repli de modèle, détection de PII.
- URL : https://docs.langchain.com/oss/python/langchain/agents.md ;
  https://docs.langchain.com/oss/python/langchain/middleware/overview.md

## 16. Deep Agents

- Paquet `deepagents` ; `from deepagents import create_deep_agent`. Fournit : outil de planification
  `write_todos` (optionnel depuis v0.7, via `TodoListMiddleware`), système de fichiers virtuel (`ls`,
  `read_file`, `write_file`, `edit_file`, `glob`, `grep`, `execute` en sandbox), sous-agents via l'outil
  `task`, compression du contexte, mémoire (`AGENTS.md`), skills (`SKILL.md`).
- Bâti sur les briques de LangChain et le runtime LangGraph.
- URL : https://docs.langchain.com/oss/python/deepagents/overview.md

## 17. LangSmith

- Plateforme distincte : traçage/observabilité, évaluation (jeux de données, évaluations en ligne,
  annotations), ingénierie de prompts, déploiement (LangSmith Agent Server). Multi-frameworks.
- « LangGraph does not require LangChain » et fonctionne seul ; LangSmith est un complément optionnel.
- URL : https://docs.langchain.com/langsmith/home ; https://docs.langchain.com/oss/python/langgraph/overview.md

## 18. Workflows et agents

- Motifs : Prompt chaining, Parallelization, Routing, Orchestrator-worker, Evaluator-optimizer, Agents.
- « Workflows have predetermined code paths… » ; « Agents are dynamic and define their own processes and tool usage. »
- URL : https://docs.langchain.com/oss/python/langgraph/workflows-agents.md
