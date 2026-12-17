# Claude Agent SDK (Python) — faits vérifiés pour le cours

Fiche de référence du cours « Automatiser des tâches avec Claude Agent SDK ». Le rédacteur et le
vérificateur n’emploient que les noms Python qui figurent ici. Tout est consulté le **2026-12-17**.

## Sources

- Dépôt officiel : <https://github.com/anthropics/claude-agent-sdk-python> (branche `main`) — README,
  `src/claude_agent_sdk/types.py`, `__init__.py`, `query.py`, `client.py`, `_errors.py`,
  `_internal/query.py`, `_version.py`, `_cli_version.py`, `pyproject.toml`.
- Paquet : <https://pypi.org/project/claude-agent-sdk/>.
- Documentation officielle (pages Markdown de code.claude.com ; le README renvoie aussi vers
  platform.claude.com/docs/en/agent-sdk/python) :
  - Présentation : <https://code.claude.com/docs/en/agent-sdk/overview>
  - Démarrage : <https://code.claude.com/docs/en/agent-sdk/quickstart>
  - Référence Python : <https://code.claude.com/docs/en/agent-sdk/python>
  - Boucle agentique : <https://code.claude.com/docs/en/agent-sdk/agent-loop>
  - Permissions : <https://code.claude.com/docs/en/agent-sdk/permissions>
  - Validation et saisie : <https://code.claude.com/docs/en/agent-sdk/user-input>
  - Outils personnalisés : <https://code.claude.com/docs/en/agent-sdk/custom-tools>
  - MCP : <https://code.claude.com/docs/en/agent-sdk/mcp>
  - Sessions : <https://code.claude.com/docs/en/agent-sdk/sessions>
  - Sous-agents : <https://code.claude.com/docs/en/agent-sdk/subagents>
  - Hooks : <https://code.claude.com/docs/en/agent-sdk/hooks>
  - Sorties structurées : <https://code.claude.com/docs/en/agent-sdk/structured-outputs>
  - Coûts : <https://code.claude.com/docs/en/agent-sdk/cost-tracking>
  - Déploiement sécurisé : <https://code.claude.com/docs/en/agent-sdk/secure-deployment>

Abréviations des URL ci-dessous : `D/` = `https://code.claude.com/docs/en/agent-sdk/` ;
`G/` = `https://github.com/anthropics/claude-agent-sdk-python/blob/main/src/claude_agent_sdk/`.

## 1. Installation

| Fait | Détail | Source |
| :- | :- | :- |
| Paquet `claude-agent-sdk` | S’installe par `pip install claude-agent-sdk` (ou `uv add claude-agent-sdk`) ; module importé : `claude_agent_sdk`. | D/quickstart |
| Version actuelle | `0.2.198` (PyPI et `_version.py`). | PyPI, G/_version.py |
| Python requis | Python 3.10 ou plus (`requires-python = ">=3.10"`). | D/quickstart, pyproject.toml |
| Binaire Claude Code embarqué | Les roues (wheels) de plateforme embarquent le binaire Claude Code (version `2.1.351` pour 0.2.198) ; si pip installe la distribution source (par exemple Windows ARM64), aucun binaire n’est fourni et il faut installer Claude Code, trouvé dans le `PATH`. | D/quickstart, README, G/_cli_version.py |
| `cli_path` | Option qui désigne un autre exécutable Claude Code que celui embarqué. | G/types.py |
| `ANTHROPIC_API_KEY` | Variable d’environnement de la clé d’API ; le SDK ne lit pas les fichiers `.env`. | D/quickstart |

## 2. Lancer un agent

| Nom Python | Ce qu’il fait | Source |
| :- | :- | :- |
| `query(*, prompt, options=None)` | Fonction asynchrone qui lance une tâche et renvoie un itérateur asynchrone de messages ; pas de relance ni d’interruption, chaque appel est indépendant. | G/query.py, D/python |
| `ClaudeSDKClient(options=None)` | Client à conversation bidirectionnelle qui garde le contexte entre plusieurs demandes ; s’emploie avec `async with`. | G/client.py, D/python |
| `ClaudeSDKClient.query(prompt)` | Envoie une nouvelle demande dans la même session. | G/client.py |
| `ClaudeSDKClient.receive_response()` | Itère sur les messages jusqu’au `ResultMessage` inclus, puis s’arrête. | G/client.py |
| `ClaudeSDKClient.receive_messages()` | Itère sur tous les messages sans s’arrêter au résultat. | G/client.py |
| `ClaudeSDKClient.interrupt()` | Interrompt le tour en cours. | G/client.py |
| `ClaudeSDKClient.connect()` / `disconnect()` | Ouvre et ferme la session (fait par `async with`). | G/client.py |

Différence : `query()` sert une tâche ponctuelle dont toutes les entrées sont connues ; `ClaudeSDKClient`
sert un échange suivi (questions de relance, interruption). Les deux acceptent outils MCP en processus et
hooks (les exemples officiels utilisent `query()` avec `mcp_servers` et `hooks`).

## 3. `ClaudeAgentOptions` (G/types.py, D/python#claudeagentoptions)

| Champ | Défaut | Ce qu’il fait |
| :- | :- | :- |
| `tools` | `None` | Fixe l’ensemble de base des outils intégrés disponibles : liste de noms (`["Read", "Grep", "Glob"]`), `[]` pour aucun, ou le préréglage `{"type": "preset", "preset": "claude_code"}`. |
| `allowed_tools` | `[]` | Préautorise les outils listés (exécutés sans demande de validation) ; ne restreint pas les outils disponibles. |
| `disallowed_tools` | `[]` | Refuse des outils : un nom nu (`"Bash"`) retire l’outil du contexte du modèle ; une règle ciblée (`"Bash(rm *)"`) refuse les appels correspondants dans tous les modes. |
| `permission_mode` | `None` | Mode de permission : `"default"`, `"acceptEdits"`, `"plan"`, `"bypassPermissions"`, `"dontAsk"`, `"auto"`. |
| `cwd` | `None` | Répertoire de travail de la session (par défaut celui du processus). |
| `setting_sources` | `None` | Réglages de fichiers chargés : `"user"`, `"project"`, `"local"` ; `None` charge les trois (comme la CLI), `[]` n’en charge aucun (isolement, effectif depuis la version 0.1.60 ; avant, `[]` valait `None`). `"project"` est nécessaire pour charger CLAUDE.md. |
| `strict_mcp_config` | `False` | Si `True`, n’utilise que les serveurs de `mcp_servers` et ignore `.mcp.json`, les réglages utilisateur, les serveurs des plugins et les connecteurs claude.ai. |
| `max_turns` | `None` | Nombre maximal de tours agentiques ; atteint, la boucle finit par `error_max_turns`. Compter un tour par appel d’outils plus un pour la réponse finale. |
| `max_budget_usd` | `None` | Arrête quand l’estimation de coût côté client atteint cette valeur ; l’estimation peut la dépasser (prévoir une marge) ; fin par `error_max_budget_usd`. |
| `system_prompt` | `None` | Chaîne (prompt système personnalisé), ou dictionnaire `{"type": "preset", "preset": "claude_code", "append": …}`, `{"type": "custom", "prompt": …}`, `{"type": "file", "path": …}`. |
| `output_format` | `None` | Sortie structurée : `{"type": "json_schema", "schema": {…}}` ; la donnée validée arrive dans `ResultMessage.structured_output`. |
| `mcp_servers` | `{}` | Serveurs MCP, clé = nom du serveur ; accepte un serveur créé par `create_sdk_mcp_server` ou une configuration externe (`{"type": "stdio", "command": …}`). |
| `agents` | `None` | Sous-agents définis par programme : `dict[str, AgentDefinition]`, clé = nom du sous-agent. |
| `hooks` | `None` | Hooks : `dict[HookEvent, list[HookMatcher]]`, par exemple `{"PreToolUse": [HookMatcher(...)]}`. |
| `can_use_tool` | `None` | Fonction asynchrone appelée seulement quand l’évaluation des permissions aboutit à « demander » ; signature exacte ci-dessous. |
| `resume` | `None` | Identifiant de session à reprendre (charge l’historique). |
| `fork_session` | `False` | Avec `resume`, crée une nouvelle session (nouvel identifiant) au lieu de prolonger l’ancienne. |
| `continue_conversation` | `False` | Reprend la conversation la plus récente du répertoire ; exclusif de `resume`. |
| `model` | `None` | Modèle (par défaut celui de la CLI). |
| `add_dirs` | `[]` | Répertoires accessibles en plus de `cwd`. |
| `env` | `{}` | Variables d’environnement passées au sous-processus Claude Code. |
| `sandbox` | `None` | Réglages du bac à sable des commandes Bash (fichiers, réseau) ; les outils Read, Edit, etc. suivent les règles de permission, pas ce bac à sable. |
| `enable_file_checkpointing` | `False` | Suit les modifications de fichiers de la session (permet `rewind_files`). |

Signature de `can_use_tool` (G/types.py, type `CanUseTool`) :
`Callable[[str, dict[str, Any], ToolPermissionContext], Awaitable[PermissionResult]]`, soit
`async def f(tool_name, input_data, context)`, avec `PermissionResult = PermissionResultAllow |
PermissionResultDeny` :

- `PermissionResultAllow(behavior="allow", updated_input=None, updated_permissions=None)` : autorise
  l’appel, éventuellement avec une entrée modifiée.
- `PermissionResultDeny(behavior="deny", message="", interrupt=False)` : refuse l’appel ; `message` dit
  pourquoi (vide : le SDK envoie une phrase nommant l’outil), `interrupt=True` arrête aussi le tour.
- `ToolPermissionContext` porte notamment `tool_use_id`, `agent_id`, `suggestions`, `decision_reason`,
  `blocked_path`.

## 4. Messages et blocs (G/types.py, D/python)

| Type | Champs utiles | Rôle |
| :- | :- | :- |
| `SystemMessage` | `subtype`, `data` | Métadonnées ; `subtype == "init"` ouvre la session (outils, serveurs MCP, identifiant de session dans `data`). |
| `AssistantMessage` | `content`, `model`, `parent_tool_use_id`, `usage`, `session_id` | Réponse du modèle : liste de blocs (`TextBlock`, `ThinkingBlock`, `ToolUseBlock`). |
| `UserMessage` | `content`, `parent_tool_use_id`, `tool_use_result` | Côté « utilisateur » du fil ; porte les résultats d’outils (`ToolResultBlock`). |
| `ResultMessage` | voir ci-dessous | Dernier message d’une tâche : statut, coût, durée, session, résultat. |
| `TextBlock` | `text` | Texte du modèle. |
| `ToolUseBlock` | `id`, `name`, `input` | Demande d’appel d’outil émise par le modèle. |
| `ToolResultBlock` | `tool_use_id`, `content`, `is_error` | Résultat d’un appel, relié à la demande par `tool_use_id`. |

Champs de `ResultMessage` : `subtype: str`, `duration_ms`, `duration_api_ms`, `is_error: bool`,
`num_turns`, `session_id`, `stop_reason`, `total_cost_usd` (optionnel), `usage`, `result` (optionnel),
`structured_output`, `model_usage`, `permission_denials`, `errors`, `api_error_status`, `terminal_reason`.

Valeurs de `ResultMessage.subtype` (D/agent-loop#handle-the-result) :

| `subtype` | Signification | `result` présent ? |
| :- | :- | :-: |
| `"success"` | Tâche terminée normalement | oui |
| `"error_max_turns"` | Limite `max_turns` atteinte | non |
| `"error_max_budget_usd"` | Limite `max_budget_usd` atteinte | non |
| `"error_during_execution"` | Erreur pendant la boucle (requête annulée, plantage) | non |
| `"error_max_structured_output_retries"` | Aucune sortie structurée valide dans la limite d’essais | non |

- Tous les sous-types portent `total_cost_usd`, `usage`, `num_turns` et `session_id`.
- `is_error` peut valoir `True` avec `subtype == "success"` : la boucle s’est achevée mais le dernier
  appel d’API a échoué (`api_error_status` donne le code HTTP).
- `total_cost_usd` est une estimation calculée côté client, pas une facture (D/cost-tracking).
- **Exception `ResultError`** (sous-classe de `ProcessError`, `G/_errors.py`) : quand la CLI termine par un
  résultat en erreur, le `ResultMessage` est d’abord émis, puis la CLI s’arrête avec un code non nul et
  l’itération lève `ResultError` (attributs `subtype`, `errors`, `result`, `api_error_status`,
  `terminal_reason`). Avec `query()`, un code qui ne teste le résultat qu’après la boucle `async for` ne
  voit donc pas ce cas : il faut capturer `ResultError`.
- Autres exceptions : `ClaudeSDKError` (base), `CLINotFoundError`, `CLIConnectionError`, `ProcessError`,
  `CLIJSONDecodeError`.

## 5. Outils personnalisés et MCP

| Nom Python | Ce qu’il fait | Source |
| :- | :- | :- |
| `@tool(name, description, input_schema, annotations=None)` | Décorateur qui transforme une fonction asynchrone `async def f(args)` en outil MCP ; `input_schema` est un dict `{"param": type}`, un `TypedDict` ou un schéma JSON (`{}` pour aucun paramètre). | G/__init__.py, D/custom-tools |
| Retour d’un outil | Dict `{"content": [{"type": "text", "text": "…"}]}` ; `"is_error": True` signale une erreur ; une exception levée est rapportée de la même façon. | G/__init__.py |
| `ToolAnnotations(readOnlyHint=True, …)` | Indications MCP (lecture seule, destructif) annoncées au modèle ; ce ne sont pas des contrôles. | G/__init__.py |
| `create_sdk_mcp_server(name, version="1.0.0", tools=None)` | Crée un serveur MCP qui tourne dans le processus Python et renvoie une configuration à placer dans `mcp_servers`. | G/__init__.py |
| Nom complet d’un outil MCP | `mcp__<serveur>__<outil>`, où `<serveur>` est la **clé** donnée dans `mcp_servers` (les `.` et espaces y deviennent `_`). Pour le fil rouge : `mcp_servers={"incident": serveur}` et l’outil `latence_p99` donnent **`mcp__incident__latence_p99`**. | D/mcp#tool-naming-convention, D/custom-tools |
| Joker | `mcp__incident__*` dans `allowed_tools` couvre tous les outils du serveur ; `"*"` ou `"mcp__*"` seuls sont ignorés dans `allowed_tools`. | D/permissions |

`tools` ne concerne que les outils intégrés ; les outils MCP sont fournis par `mcp_servers` et se
préautorisent par leur nom complet dans `allowed_tools`.

## 6. Sous-agents

| Nom Python | Ce qu’il fait | Source |
| :- | :- | :- |
| `AgentDefinition(description, prompt, tools=None, …)` | Définit un sous-agent : `description` dit au modèle quand l’employer, `prompt` est son prompt système, `tools` la liste de ses outils (absente : il hérite des outils disponibles). Autres champs en camelCase : `disallowedTools`, `model`, `skills`, `memory`, `mcpServers`, `initialPrompt`, `maxTurns`, `background`, `effort`, `permissionMode`. | G/types.py, D/subagents |
| Outil de délégation `Agent` | Le parent délègue par l’outil intégré `Agent` (paramètre `subagent_type`) ; il apparaît sous le nom `"Task"` dans la liste d’outils du message `init` et dans les `ToolUseBlock` des versions antérieures à Claude Code 2.1.63. | D/subagents |
| Contexte | Chaque sous-agent démarre avec un contexte neuf, sauf une bifurcation (fork, appel `Agent` avec `subagent_type: "fork"`, Claude Code ≥ 2.1.302) qui copie la conversation en cours ; seul le texte de l’appel `Agent` passe du parent au sous-agent, et seul son message final revient au parent. | D/subagents#what-subagents-inherit |
| Arrière-plan | Par défaut, un sous-agent lancé par l’agent principal tourne en arrière-plan : le résultat de l’outil `Agent` vaut `status: "async_launched"` et le rapport arrive à un tour suivant. Claude attend (`status: "completed"`) quand son action suivante a besoin du rapport ; le champ `background` de `AgentDefinition` force l’arrière-plan. Avec `ClaudeSDKClient`, `wait_for_background_agents=True` fait attendre `receive_response()` jusqu’à la fin de ces sous-agents. | D/subagents, G/types.py |
| Profondeur | Par défaut, trois niveaux de sous-agents au plus (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`). | D/subagents |

- Les exemples officiels ajoutent `"Agent"` à `allowed_tools`. En mode `dontAsk`, un appel à `Agent` passe
  même sans cela, car il ne demande pas de validation en mode `default`.
- **Déduction, non écrite telle quelle dans la doc** : si `tools` liste les outils intégrés, il faut y
  inclure `"Agent"` pour que la délégation soit possible (la doc le dit explicitement pour `"Skill"`).
- `AgentDefinition` est un dataclass : passer `disallowed_tools` (snake_case) lève `TypeError`
  (D/python#agentdefinition, note sur les noms en camelCase ; `@dataclass` visible dans G/types.py).

## 7. Hooks

| Nom Python | Ce qu’il fait | Source |
| :- | :- | :- |
| `HookMatcher(matcher=None, hooks=[], timeout=None, on_failure=None)` | Associe un filtre (nom d’outil, ou `"Write|Edit"`) à une liste de fonctions de rappel ; délai par défaut 60 s. | G/types.py |
| `HookMatcher.on_failure` | `"continue"` (ou `None`) : une fonction qui échoue compte comme « pas de décision » ; `"block"` : une fonction qui lève une exception, renvoie `None` ou une valeur rejetée bloque l’action (une fonction sans avis doit alors renvoyer `{}`). Sans effet sur `Stop` et `SubagentStop` ; une CLI trop ancienne lève `CLIConnectionError` avec `"block"`. | G/types.py |
| Fonction de rappel | `async def f(input_data, tool_use_id, context)` ; `input_data["tool_name"]`, `input_data["tool_input"]`, `input_data["hook_event_name"]`. Retourner `{}` = pas de décision. | D/hooks, README |
| Événements (`HookEvent`) | `PreToolUse`, `PostToolUse`, `PostToolUseFailure`, `UserPromptSubmit`, `Stop`, `SubagentStop`, `PreCompact`, `Notification`, `SubagentStart`, `PermissionRequest`. | G/types.py |
| `PreToolUse` | S’exécute avant chaque appel d’outil, y compris ceux déjà autorisés par `allowed_tools` ou par le mode. | D/permissions |

Forme d’un refus dans un hook `PreToolUse` :

```
{"hookSpecificOutput": {"hookEventName": "PreToolUse",
  "permissionDecision": "deny", "permissionDecisionReason": "…"}}
```

`permissionDecision` accepte `"allow"`, `"deny"`, `"ask"`, `"defer"`. Un refus de hook s’applique même en
`bypassPermissions`. Un `"allow"` de hook n’annule pas les règles deny et ask, et fait sauter
`can_use_tool`.

## 8. Ordre d’évaluation des permissions (D/permissions#how-permissions-are-evaluated)

Quand Claude demande un outil, Claude Code examine l’appel dans cet ordre ; chaque étape peut décider,
renvoyer vers `can_use_tool` ou passer à la suivante :

1. **Hooks** : un hook peut refuser l’appel ou le laisser passer ; un `allow` de hook n’empêche pas les
   étapes 2 et 3.
2. **Règles deny** (`disallowed_tools`, fichiers de réglages chargés) : si une règle correspond, refus,
   sans appel à `can_use_tool`, même en `bypassPermissions`.
3. **Règles ask** (settings.json) : si une règle correspond, l’appel va à `can_use_tool` (refusé en
   `dontAsk`).
4. **Mode de permission** : `bypassPermissions` approuve ; `acceptEdits` approuve les opérations de
   fichiers dans les répertoires de travail ; `default` et `dontAsk` passent aux règles allow.
5. **Règles allow** (`allowed_tools`, settings.json) : si une règle correspond, approbation ; un appel
   que l’outil approuve de lui-même (lecture de fichier dans les répertoires de travail, commande Bash en
   lecture seule) est aussi résolu ici.
6. **`can_use_tool`** : appelé si rien n’a tranché ; en `dontAsk`, cette étape est sautée et l’appel est
   refusé.

Conséquences :

- `can_use_tool` n’est jamais appelé pour un appel déjà approuvé (allow, `acceptEdits`,
  `bypassPermissions`, `allow` d’un hook) ; pour contrôler tous les appels, utiliser un hook `PreToolUse`.
- `allowed_tools` ne limite pas `bypassPermissions`.
- `dontAsk` : tout ce qui demanderait une validation est refusé ; les appels préautorisés et ceux qui
  n’ont pas besoin de validation en mode `default` (lectures dans les répertoires de travail, `Agent`)
  passent. Configuration verrouillée recommandée par la doc : `allowed_tools=["Read", "Glob", "Grep"]` avec
  `permission_mode="dontAsk"`.
- Un refus est renvoyé à Claude comme résultat d’outil ; il change en général d’approche ou signale qu’il
  ne peut pas continuer (D/agent-loop).
- Les permissions sont une barrière logique, pas un bac à sable : pour borner ce que l’agent peut
  réellement lire, écrire ou joindre, isoler le processus (conteneur, montages en lecture seule, réseau
  filtré, proxy pour les identifiants) (D/secure-deployment).

## 9. Sessions

| Nom Python | Ce qu’il fait | Source |
| :- | :- | :- |
| `ResultMessage.session_id` | Identifiant de session, présent sur tout résultat, succès ou erreur ; en Python, aussi dans `SystemMessage.data` du message `init`. | D/sessions |
| `resume=session_id` | Reprend la session et son historique dans un nouvel appel. | D/sessions |
| `fork_session=True` | Avec `resume`, part de l’historique dans une nouvelle session sans modifier l’originale. | D/sessions |
| `ClaudeSDKClient` | Gère l’identifiant de session automatiquement entre ses `query()` successifs. | D/agent-loop |

Une session conserve l’historique de conversation ; ce n’est pas un point de reprise des effets externes
(un appel d’outil déjà exécuté ne s’annule pas en reprenant la session).

## 10. Sorties structurées

`output_format={"type": "json_schema", "schema": schema}` ; en fin de tâche,
`ResultMessage.structured_output` contient la donnée validée. Échec après les essais :
`subtype == "error_max_structured_output_retries"`. (D/structured-outputs)

## Affirmations du brouillon

Brouillon : `sources/cours/claude-agent-sdk/brouillon-A4.pdf` (non versionné).

| Page | Affirmation du brouillon | Verdict |
| :-: | :- | :- |
| 3 | Quatre interfaces : Client SDK, Claude Code CLI, Agent SDK, Managed Agents. | **Confirmé** (D/overview). Nuance : Managed Agents peut aussi s’exécuter dans un bac à sable auto-hébergé. |
| 9 | Python 3.10 ou supérieur. | **Confirmé**. |
| 9 | Le SDK « intègre généralement » le binaire Claude Code. | **Confirmé** : les roues de plateforme l’embarquent ; pas la distribution source (ex. Windows ARM64). |
| 9 | `pip install claude-agent-sdk` ; clé par `ANTHROPIC_API_KEY`. | **Confirmé** ; le SDK ne lit pas `.env`. |
| 8 | `tools` = sélection des outils intégrés que le modèle peut demander. | **Confirmé**. |
| 8 | `allowed_tools` préautorise, `disallowed_tools` bloque ; une liste d’autorisation n’est pas une liste d’exclusion. | **Confirmé**. Précision : un nom nu dans `disallowed_tools` retire l’outil du contexte. |
| 8 | `dontAsk` refuse les appels qui demanderaient une validation. | **Confirmé** (le mode existe). Précision : les appels sans besoin de validation en mode `default` (lectures dans les répertoires de travail, `Agent`) passent quand même. |
| 8 | Un hook peut intercepter les appels pour imposer des règles. | **Confirmé** (`PreToolUse`, y compris pour les appels préautorisés). |
| 8 | `cwd` n’est pas un sandbox. | **Confirmé en substance** : la doc présente les permissions comme une barrière logique et renvoie l’isolation au système (conteneur, montages, réseau). Ne pas citer la phrase comme officielle. |
| 10 | `tools=["Read","Grep","Glob"]` et `allowed_tools=[…]` identiques. | **Confirmé** comme combinaison valide (outils disponibles + préautorisés). |
| 10 | `setting_sources=[]` : aucun réglage utilisateur ni projet chargé. | **Confirmé** (version ≥ 0.1.60) ; défaut `None` = tous chargés. |
| 10 | `strict_mcp_config=True`. | **Confirmé**. |
| 10 | `permission_mode="dontAsk"`. | **Confirmé**. |
| 10 | `max_turns=12`. | **Confirmé** ; fin par `error_max_turns`. |
| 10 | `max_budget_usd=1.0`, « budget estimatif, non garanti ». | **Confirmé** : estimation côté client, peut être dépassée. |
| 10 | `system_prompt` en chaîne. | **Confirmé**. |
| 11 | `query(prompt=…, options=…)` produit un flux ; on garde le `ResultMessage`. | **Confirmé** (arguments nommés obligatoires). |
| 11 | Tester `final.is_error` puis `final.subtype != "success"` après la boucle. | **Corrigé** : en cas de résultat en erreur, l’itération de `query()` lève `ResultError` après avoir émis le `ResultMessage`, donc le test placé après la boucle n’est pas atteint ; capturer `ResultError`. De plus `is_error` peut être `True` avec `subtype == "success"` (erreur d’API), et `result` n’existe que pour `"success"`. |
| 12 | Flux : `SystemMessage` (init), `AssistantMessage` avec `ToolUseBlock`, `UserMessage` avec `ToolResultBlock`, `AssistantMessage`, `ResultMessage` (statut, durée, coût estimé, session, résultat). | **Confirmé**. |
| 13 | `ClaudeSDKClient` en `async with`, `c.query(...)` puis `c.receive_response()`, deux fois. | **Confirmé**. |
| 13 | Reprendre plus tard : sauvegarder l’identifiant de session et utiliser `resume`. | **Confirmé** (`ResultMessage.session_id`, `resume`, et `fork_session` pour bifurquer). |
| 13 | La session n’est pas une transaction ni un checkpoint métier. | **Confirmé en substance** (aucune annulation d’effets externes) ; noter qu’un suivi des fichiers existe (`enable_file_checkpointing`). |
| 14 | `@tool("delai", "Lire le délai du proxy", {})` et `async def delai(args)` renvoyant `{"content": [{"type": "text", "text": …}]}`. | **Confirmé** (nom, description, schéma ; `{}` = aucun paramètre). |
| 14 | `create_sdk_mcp_server("incident", tools=[delai])`. | **Confirmé** (`version` par défaut `"1.0.0"`). |
| 14 | `mcp_servers={"incident": server}`, `allowed_tools=["mcp__incident__delai"]`. | **Confirmé** : le préfixe vient de la clé de `mcp_servers`. |
| 14 | MCP ne constitue pas un contrôle d’accès. | **Confirmé en substance** : les annotations comme `readOnlyHint` ne sont que des indications ; le contrôle passe par les permissions et la fonction elle-même. |
| 15 | `AgentDefinition` : « description, instructions, outils ». | **Corrigé** : les champs sont `description`, `prompt` (pas « instructions ») et `tools`. |
| 15 | Le parent délègue par l’outil `Agent` « s’il est disponible et autorisé ». | **Confirmé** : outil `Agent` (nommé `"Task"` dans la liste `init` et dans les anciennes versions). Il ne demande pas de validation en mode `default` ; s’il manque dans `tools`, il n’est pas disponible (déduction). |
| 15 | Chaque sous-agent a son propre contexte. | **Confirmé**. |
| 16 | `can_use_tool` n’est pas invoqué pour les appels déjà autorisés. | **Confirmé** (étape 6 seulement). |
| 16 | Hook `PreToolUse` + permissions → refus. | **Confirmé** ; ordre exact en section 8. |
| 17 | Valider un JSON via `output_format`. | **Confirmé** : `{"type": "json_schema", "schema": …}`, résultat dans `structured_output`. |
| 18 | Déploiement : worker isolé, réseau filtré, limites, traces. | **Confirmé** (D/secure-deployment). |
| 9, 19 | Données d’atelier : `atelier_claude/`, `donnees/api.log`, `deploiement.txt`, proxy 10 → 5 s, requêtes A12/A13/A14. | **À ne pas employer** : fil rouge propre au brouillon, remplacé par celui du plan (`incident/`, v2.14, pool 40 → 10, délai 30 s). |

Aucune affirmation SDK du brouillon n’est introuvable ; deux sont corrigées (`AgentDefinition`, gestion
des erreurs de `query()`).

## Ajouts vérifiés en revue (chapitre 3)

Vérifiés le 2026-12-17 par la revue du chapitre 3, contre la documentation officielle.

| Fait | Source |
| :- | :- |
| Sans `tools` (défaut `None`), l’agent garde les outils intégrés de Claude Code, Bash compris ; `allowed_tools` seul ne le retire pas. | <https://code.claude.com/docs/en/agent-sdk/permissions> |
| Un outil MCP non préautorisé demande une validation ; en `dontAsk`, il est donc refusé. Le préautoriser par son nom complet (`mcp__incident__latence_p99`) ou par le joker `mcp__incident__*`. | <https://code.claude.com/docs/en/agent-sdk/mcp#allow-mcp-tools> |
| Une commande Bash en lecture seule (par exemple `tail` sur un fichier) est approuvée d’office à l’étape des règles allow, seulement pour un fichier du répertoire de travail. | <https://code.claude.com/docs/en/agent-sdk/permissions#read-only-commands> |

## Ajouts vérifiés (chapitre 4)

Vérifiés le 2026-12-17 pour le chapitre 4, contre la documentation officielle.

| Fait | Source |
| :- | :- |
| Un tour est un passage dans la boucle : une réponse de Claude, puis l’exécution des appels d’outils qu’elle contient. Plusieurs appels demandés dans la même réponse appartiennent au même tour (exemple officiel : deux `Read` au tour 2). Pour `max_turns`, compter chaque tour avec appels d’outils, plus un pour la réponse finale ; sans ce tour, fin par `error_max_turns` sans réponse finale. | <https://code.claude.com/docs/en/agent-sdk/agent-loop#turns-and-messages> |
| Chaque `AssistantMessage` porte un seul bloc de contenu ; les messages issus d’une même réponse partagent un identifiant de message. Un `UserMessage` est émis après chaque exécution d’outil. | <https://code.claude.com/docs/en/agent-sdk/agent-loop#message-types> |
| Quelques messages système peuvent arriver après le `ResultMessage` : parcourir le flux jusqu’au bout plutôt que s’arrêter sur le résultat. | <https://code.claude.com/docs/en/agent-sdk/agent-loop#message-types> |
| Sans `max_turns` ni `max_budget_usd`, la boucle tourne jusqu’à ce que Claude finisse de lui-même. | <https://code.claude.com/docs/en/agent-sdk/agent-loop#turns-and-budget> |
| Le budget est comparé au coût après chaque réponse du modèle, calculé d’après l’usage de jetons renvoyé par l’API ; la réponse qui atteint le plafond se termine et compte dans `total_cost_usd`. Le dépassement vaut au plus le coût de cette réponse, plus ce que dépensent les sous-agents encore en cours. Le coût des sous-agents compte dans le budget. | <https://code.claude.com/docs/en/agent-sdk/agent-loop#budget-headroom> |
| Une session est l’historique de conversation (prompt, appels d’outils, résultats, réponses), écrit automatiquement sur le disque (`~/.claude/projects/<cwd encodé>/*.jsonl`). Elle conserve la conversation, pas le système de fichiers. Le fichier de session est local à la machine : reprendre ailleurs demande de copier ce fichier, un `session_store`, ou de passer les résultats utiles dans le prompt d’une nouvelle session (« souvent plus robuste »). | <https://code.claude.com/docs/en/agent-sdk/sessions> |
| Reprendre après `error_max_turns` ou `error_max_budget_usd` avec une limite plus haute est un usage prévu de `resume`. Une bifurcation (`fork_session`) a son propre identifiant ; l’historique d’origine ne change pas, et les fichiers ne sont pas bifurqués. `continue_conversation=True` reprend la session la plus récente du répertoire. | <https://code.claude.com/docs/en/agent-sdk/sessions#resume-by-id> |
| `setting_sources` : `"user"` lit `~/.claude/` (settings.json, CLAUDE.md, règles, skills) ; `"project"` lit `<cwd>/.claude/` (settings.json, hooks), CLAUDE.md du projet ; `"local"` lit `CLAUDE.local.md` et `.claude/settings.local.json`. Omettre l’option vaut `["user", "project", "local"]`. Même avec `[]`, quelques entrées restent lues (politiques gérées de la machine, `~/.claude.json`, mémoire automatique) : l’isolement complet passe par un système de fichiers séparé. | <https://code.claude.com/docs/en/agent-sdk/claude-code-features> |

## Ajouts vérifiés (chapitre 5)

Vérifiés le 2026-12-17 pour le chapitre 5, contre la documentation officielle.

| Fait | Source |
| :- | :- |
| `AgentDefinition` : `description` et `prompt` sont obligatoires, `tools` facultatif ; lister un outil dans `tools` ne le préautorise pas. | <https://code.claude.com/docs/en/agent-sdk/subagents#agentdefinition-configuration> |
| Claude choisit le sous-agent d’après sa `description` ; on peut aussi le nommer dans le prompt (« Use the code-reviewer agent… »). Si Claude ne délègue pas : nommer le sous-agent ou préciser la description. | <https://code.claude.com/docs/en/agent-sdk/subagents#invoke-subagents> |
| Sous-agents en parallèle : des sous-tâches indépendantes finissent dans le temps de la plus lente, pas dans la somme. Les appels d’outils intermédiaires restent dans le sous-agent ; seul son message final revient au parent. | <https://code.claude.com/docs/en/agent-sdk/subagents#benefits-of-using-subagents> |
| Un sous-agent (hors bifurcation) reçoit son prompt (`AgentDefinition.prompt`), le texte de l’appel `Agent`, le CLAUDE.md du projet s’il est chargé par `setting_sources`, et ses définitions d’outils ; il ne reçoit ni l’historique ni le prompt système du parent. | <https://code.claude.com/docs/en/agent-sdk/subagents#what-subagents-inherit> |
| Chaque sous-agent fait ses propres requêtes à l’API, comptées dans `total_cost_usd` ; un sous-agent peut en lancer d’autres et Claude décide seul combien. `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=1` empêche les sous-agents d’en lancer ; `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` borne le nombre simultané ; au plafond `max_budget_usd`, les nouveaux sous-agents sont refusés et ceux en arrière-plan arrêtés. En Python, `env` s’ajoute à l’environnement hérité. | <https://code.claude.com/docs/en/agent-sdk/subagents#cap-subagent-depth-concurrency-and-spend> |
| Les hooks se déclenchent aussi dans les sous-agents : `agent_id` et `agent_type` sont alors renseignés dans l’entrée de `PreToolUse`. | <https://code.claude.com/docs/en/agent-sdk/hooks#inputs> |
| Plusieurs hooks `PreToolUse` : le plus restrictif l’emporte (`deny` > `defer` > `ask` > `allow`) ; `permissionDecisionReason` dit au modèle pourquoi l’appel est refusé. | <https://code.claude.com/docs/en/agent-sdk/hooks#register-multiple-hooks> |
| `can_use_tool` suspend l’exécution jusqu’à sa réponse et peut rester en attente sans limite ; le message d’un refus est lu par Claude, qui peut changer d’approche. En Python, l’exemple officiel passe le prompt en flux (générateur asynchrone) et ajoute un hook `PreToolUse` vide (« required workaround ») pour garder le flux ouvert. | <https://code.claude.com/docs/en/agent-sdk/user-input> |

## Ajouts vérifiés (chapitre 6)

Vérifiés le 2026-12-17 pour le chapitre 6, contre la documentation officielle.

| Fait | Source |
| :- | :- |
| Avec `output_format`, l’agent peut utiliser ses outils puis rend un objet validé contre le schéma ; en cas d’écart, le SDK le redemande (« re-prompting on mismatch »). Chaque essai apparaît dans le flux comme un appel à l’outil `StructuredOutput`, ajouté par Claude Code et listé dans le message `init` ; lire la donnée dans `structured_output`, pas dans le `ToolUseBlock`. | <https://code.claude.com/docs/en/agent-sdk/structured-outputs#recognize-the-structuredoutput-tool-call> |
| Un sous-type `success` ne suffit pas : traiter comme un échec un résultat dont `is_error` vaut `True` ou dont `structured_output` est absent. Conseils : schéma ciblé, champs facultatifs quand l’information peut manquer. Schémas validés en JSON Schema draft-07. | <https://code.claude.com/docs/en/agent-sdk/structured-outputs#error-handling> |
| Le comportement d’un agent peut être influencé par le contenu qu’il traite (fichiers, pages web, saisies) : c’est l’injection de prompt. Les modèles Claude sont conçus pour y résister ; la défense en profondeur reste recommandée. | <https://code.claude.com/docs/en/agent-sdk/secure-deployment#threat-model> |
| Durcissement d’un conteneur : utilisateur non root, capacités retirées, système de fichiers racine en lecture seule, `tmpfs` effacé à l’arrêt, `--network none` avec un proxy hors du conteneur (liste de domaines, injection des identifiants, journal des requêtes), limites de mémoire et de processus. Même monté en lecture seule, un dossier peut exposer des secrets (`.env`, clés). | <https://code.claude.com/docs/en/agent-sdk/secure-deployment#containers> |
| Le SDK lance un sous-processus `claude` par session (répertoire de travail, transcriptions JSONL sur le disque local). Modèle « sessions éphémères » : un conteneur par tâche, détruit à la fin (exemple cité : enquête sur un bogue). Point de départ : 1 Gio de mémoire, 5 Gio de disque, 1 processeur par agent. | <https://code.claude.com/docs/en/agent-sdk/hosting#the-subprocess-model> |
| Les transcriptions de session (`~/.claude/projects/`) ne survivent ni au redémarrage du conteneur ni à son déplacement. Un adaptateur `SessionStore`, passé par l’option `session_store` de `ClaudeAgentOptions`, les recopie vers un stockage durable (objet, clé-valeur, base de données) ; il ne copie que les transcriptions. | <https://code.claude.com/docs/en/agent-sdk/hosting#session-and-state-persistence> |
| Le SDK hérite la configuration OpenTelemetry de l’environnement (`CLAUDE_CODE_ENABLE_TELEMETRY=1` et variables `OTEL_…` ; `CLAUDE_CODE_ENHANCED_TELEMETRY_BETA=1` en plus pour les traces). Le texte des prompts et les entrées des outils ne sont pas exportés par défaut. | <https://code.claude.com/docs/en/agent-sdk/hosting#observability> |
| Aucun délai global de session : borner par `max_turns`. Aucun délai par sous-agent : borner chacun par `maxTurns` dans son `AgentDefinition`. | <https://code.claude.com/docs/en/agent-sdk/hosting#known-limitations> |

## Ajouts vérifiés (correction après vérification)

Vérifiés le 2026-12-17 lors de la correction de la leçon, contre la documentation officielle.

| Fait | Source |
| :- | :- |
| `disallowed_tools=["Bash(rm *)"]` : `Bash` reste disponible ; les appels qui correspondent à `rm *` tel qu’écrit sont refusés dans tous les modes, `bypassPermissions` compris ; les autres appels `Bash`, `/bin/rm` compris, passent au mode de permission. | <https://code.claude.com/docs/en/agent-sdk/permissions#allow-and-deny-rules> |
| Une entrée nue comme `Read` dans `allowed_tools` approuve tout appel à cet outil, sauf les actions qu’aucun mode n’approuve et les lectures sur un chemin réseau : elle n’est pas limitée au répertoire de travail. Des règles à chemin (`Read(//chemin)`, `Read(/chemin)`) restreignent la portée. | <https://code.claude.com/docs/en/agent-sdk/permissions#allow-and-deny-rules> |
| `UserMessage.content` est de type `str \| list[ContentBlock]` (texte simple ou liste de blocs) ; `AssistantMessage.content` est toujours `list[ContentBlock]`. | <https://code.claude.com/docs/en/agent-sdk/python> |
