# Faits vérifiés : évaluer et superviser des agents IA

Fiche de recherche pour le cours « Évaluer et superviser des agents IA ». Toutes les pages ont été consultées
le 2026-12-17. Pour le SDK Python d'OpenTelemetry, les points de détail (clés de `to_json()`, valeurs par défaut,
appel de `on_end`) ont été lus dans le code source de la branche `main`, parce que la documentation de référence
n'affiche pas ces détails.

## OpenTelemetry : concepts (spécification)

- `trace` : le chemin complet d'une requête dans l'application. C'est l'ensemble des spans qui partagent le
  même `trace_id` et qui forment un arbre par leurs liens de parenté.
  https://opentelemetry.io/docs/concepts/signals/traces/
- `span` : une unité de travail, la brique de base d'une trace. Un span a un nom, un contexte, une heure de
  début et une heure de fin, et peut porter des attributs, des événements, des liens et un statut.
  https://opentelemetry.io/docs/concepts/signals/traces/
- span racine (*root span*) : le premier span d'une trace, qui couvre toute l'opération. Il n'a pas de parent.
  https://opentelemetry.io/docs/concepts/signals/traces/
- `trace_id` / `span_id` : ces deux identifiants sont rangés dans le contexte du span (*span context*), avec les
  drapeaux de trace et le *trace state*. C'est ce contexte qui se propage d'un service à l'autre.
  https://opentelemetry.io/docs/concepts/signals/traces/
- parent (*parent span id*) : le `span_id` du span qui contient directement celui-ci. Il est vide ou nul pour
  la racine. Dans l'exemple JSON de la page « Traces », il s'écrit `"parent_id"`.
  https://opentelemetry.io/docs/concepts/signals/traces/
- `ReadableSpan.to_json(indent=4)` (SDK Python) : produit les clés `name`, `context` (qui contient `trace_id`,
  `span_id` et `trace_state`), `kind`, **`parent_id`**, `start_time`, `end_time`, `status`, `attributes`,
  `events`, `links` et `resource`. Le parent s'écrit donc bien `"parent_id"`. Sa valeur est
  `"0x" + format_span_id(parent.span_id)`, soit une chaîne hexadécimale préfixée par `0x`, ou `null` pour la
  racine. `trace_id` et `span_id` portent aussi le préfixe `0x`. Les heures passent par `util.ns_to_iso_str`
  (date ISO). Le statut prend la forme `{"status_code": "UNSET" | "OK" | "ERROR"}`, avec une clé `description`
  facultative. Côté Python, la propriété s'appelle `ReadableSpan.parent` (un `SpanContext` ou `None`).
  https://github.com/open-telemetry/opentelemetry-python/blob/main/opentelemetry-sdk/src/opentelemetry/sdk/trace/__init__.py
  et https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.html
- `start_time` / `end_time` : deux horodatages qui bornent le span et donnent sa durée. Dans `ReadableSpan`, ce
  sont des entiers en nanosecondes (`int | None`).
  https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.html
- attributs (`attributes`) : des paires clé-valeur qui décrivent l'opération. Les valeurs sont des chaînes, des
  booléens, des nombres ou des tableaux de ces types. https://opentelemetry.io/docs/concepts/signals/traces/
- statut du span : `Unset` par défaut (l'opération s'est terminée sans erreur), `Error`, ou `Ok`. `Ok` est posé
  explicitement par le développeur et sert rarement. En Python, on l'écrit avec
  `span.set_status(StatusCode.ERROR, ...)`. https://opentelemetry.io/docs/concepts/signals/traces/
- événements (*span events*, `Span.add_event(name, attributes=None, timestamp=None)`) : une annotation nommée
  et horodatée à l'intérieur d'un span, pour un instant précis et non pour une opération qui dure.
  https://opentelemetry.io/docs/concepts/signals/traces/
  et https://opentelemetry-python.readthedocs.io/en/latest/api/trace.html

## OpenTelemetry Python : API

- `trace.get_tracer(instrumenting_module_name, instrumenting_library_version=None, tracer_provider=None, ...)` :
  renvoie un `Tracer`. Si aucun fournisseur n'est donné, il prend le fournisseur global.
  https://opentelemetry-python.readthedocs.io/en/latest/api/trace.html
- `Tracer.start_as_current_span(name, context=None, kind=SpanKind.INTERNAL, attributes=None, links=None,
  start_time=None, record_exception=True, set_status_on_exception=True, end_on_exit=True)` : un gestionnaire de
  contexte (`with`) qui crée un span et en fait le span courant. Le span se termine à la sortie du bloc. Par
  défaut, une exception levée dans le bloc est enregistrée et met le statut à `ERROR`.
  https://opentelemetry-python.readthedocs.io/en/latest/api/trace.html
- contexte actif et span enfant : « By default the current span in the context will be used as parent »
  (`Tracer.start_span`). Un span ouvert dans le bloc `with` d'un autre devient donc son enfant. Sans span
  courant, le nouveau span est une racine. `trace.get_current_span()` renvoie le span courant, ou
  `INVALID_SPAN` s'il n'y en a pas. https://opentelemetry-python.readthedocs.io/en/latest/api/trace.html
  et https://opentelemetry.io/docs/languages/python/instrumentation/
- `Span.set_attribute(key, value)` : pose un attribut. Passer `None` comme valeur n'est pas défini et est
  déconseillé. https://opentelemetry-python.readthedocs.io/en/latest/api/trace.html
- `trace.set_tracer_provider(tracer_provider)` : installe le fournisseur global. Cela ne se fait qu'une fois :
  toute tentative suivante est ignorée et seulement signalée par un avertissement dans le journal.
  https://opentelemetry-python.readthedocs.io/en/latest/api/trace.html

## OpenTelemetry Python : SDK

- `TracerProvider(sampler=None, resource=None, shutdown_on_exit=True, active_span_processor=None,
  id_generator=None, span_limits=None, ...)` (`opentelemetry.sdk.trace`) : il fabrique les tracers et transmet
  les spans aux processeurs. Quand `sampler` vaut `None`, il appelle `sampling._get_from_env_or_default()`.
  https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.html
- `TracerProvider.add_span_processor(...)` : branche un processeur de spans sur le fournisseur.
  https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.html
- `TracerProvider.force_flush(timeout_millis=30000) -> bool` : demande aux processeurs de traiter tous les
  spans en attente. Renvoie `False` si le délai est dépassé.
  https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.html
- `TracerProvider.shutdown() -> None` : arrête les processeurs. D'après la spécification, l'arrêt inclut
  l'effet d'un `ForceFlush`. Avec `shutdown_on_exit=True` (valeur par défaut), il est aussi appelé à la sortie
  du programme. https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.html
  et https://opentelemetry.io/docs/specs/otel/trace/sdk/
- `SpanProcessor.on_end(span)` : appelé quand un span se termine. `Span.end()` appelle
  `self._span_processor.on_end(self._readable_span())`, de façon synchrone et dans le fil d'exécution qui
  termine le span. Conséquence : **un span n'est transmis au processeur, puis à l'exporteur, qu'à sa fin**.
  Comme un enfant se termine avant son parent, un fichier exporté liste les enfants avant la racine.
  https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.html
  et https://opentelemetry.io/docs/specs/otel/trace/sdk/
- `SimpleSpanProcessor(span_exporter)` (`opentelemetry.sdk.trace.export`) : transmet chaque span terminé
  directement à l'exporteur. Dans `on_end`, il appelle `span_exporter.export((span,))` de façon synchrone. Il
  convient pour le développement et les tests.
  https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.export.html
- `BatchSpanProcessor(span_exporter, max_queue_size=None, schedule_delay_millis=None,
  max_export_batch_size=None, export_timeout_millis=None)` : range les spans terminés dans une file d'attente
  et les exporte par lots depuis un fil d'arrière-plan. Valeurs par défaut : file de 2048 spans, envoi toutes
  les 5000 ms, lots de 512 spans au plus, délai d'export de 30000 ms. On peut les régler par les variables
  `OTEL_BSP_*`. Selon la spécification, quand la file est pleine, « spans are dropped » : les nouveaux spans
  sont perdus. https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.export.html
  et https://opentelemetry.io/docs/specs/otel/trace/sdk/
- `SpanExporter` : interface dont la méthode `export(spans: Sequence[ReadableSpan]) -> SpanExportResult`
  renvoie `SpanExportResult.SUCCESS` ou `SpanExportResult.FAILURE`. Pour écrire un exporteur personnalisé (par
  exemple vers un fichier JSONL), on hérite de `SpanExporter` et on implémente `export`, puis éventuellement
  `shutdown` et `force_flush`. La spécification précise qu'un lot en échec est abandonné et que les nouvelles
  tentatives sont l'affaire de l'exporteur.
  https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.export.html
  et https://opentelemetry.io/docs/specs/otel/trace/sdk/
- `ConsoleSpanExporter(service_name=None, out=sys.stdout, formatter=...)` : affiche les spans exportés sur la
  sortie standard. Son formateur par défaut utilise `ReadableSpan.to_json()`.
  https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.export.html
- `InMemorySpanExporter` : se trouve dans le module
  **`opentelemetry.sdk.trace.export.in_memory_span_exporter`**, qui n'est pas exporté directement par
  `opentelemetry.sdk.trace.export`. Il garde les spans en mémoire. Ses méthodes sont `get_finished_spans()`
  (renvoie un tuple), `clear()` et `shutdown()` ; après `shutdown()`, `export` renvoie `FAILURE`. Il sert aux
  tests. La page de référence ReadTheDocs ne le documente pas, d'où le renvoi au code source.
  https://github.com/open-telemetry/opentelemetry-python/blob/main/opentelemetry-sdk/src/opentelemetry/sdk/trace/export/in_memory_span_exporter.py
- version du paquet `opentelemetry-sdk` : **1.46.1, publiée le 4 décembre 2026, est la dernière version**
  (1.46.0 est sortie le même jour, 1.45.3 le 1er décembre 2026). La version citée dans le brouillon existe et
  est à jour. https://pypi.org/project/opentelemetry-sdk/

## OpenTelemetry : échantillonnage

- `ALWAYS_ON` : garde tous les spans, quelle que soit la décision du parent.
  https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.sampling.html
- `ALWAYS_OFF` : ne garde aucun span. https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.sampling.html
- `TraceIdRatioBased(rate)` : garde une proportion `rate` (entre 0 et 1) des traces. La décision dépend du
  `trace_id`, si bien que tous les spans d'une même trace reçoivent la même décision.
  https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.sampling.html
- `ParentBased(root, ...)` : suit la décision du parent quand il y en a un, et applique l'échantillonneur
  `root` aux spans racines. Il existe aussi un raccourci, `ParentBasedTraceIdRatio(rate)`.
  https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.sampling.html
- échantillonneur par défaut : `ParentBased(root=AlwaysOn)`. En Python, c'est la constante `DEFAULT_ON`, qui
  correspond à la valeur `parentbased_always_on`. En pratique, **tout est gardé par défaut**.
  https://opentelemetry.io/docs/specs/otel/trace/sdk/
  et https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.sampling.html
- paramètre `sampler=` de `TracerProvider` : on lui passe l'échantillonneur, par exemple
  `TracerProvider(sampler=TraceIdRatioBased(0.1))`. Sans ce paramètre, l'échantillonneur est lu dans
  l'environnement, avec le défaut ci-dessus.
  https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.html
- `OTEL_TRACES_SAMPLER` : valeurs `always_on`, `always_off`, `traceidratio`, `parentbased_always_on` (défaut),
  `parentbased_always_off`, `parentbased_traceidratio`. Le taux se donne dans `OTEL_TRACES_SAMPLER_ARG`, entre
  0.0 et 1.0 ; il vaut 1.0 par défaut.
  https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.sampling.html
- vérifié le 2026-12-19 (cause du fichier de traces vide retenue dans le cours) : le constructeur
  `TracerProvider` fait `if not sampler: sampler = sampling._get_from_env_or_default()`. Un échantillonneur
  passé en code l'emporte donc sur `OTEL_TRACES_SAMPLER` ; sans lui, `OTEL_TRACES_SAMPLER=always_off` fait
  écarter tous les spans (« Sampler that never samples spans »). `SimpleSpanProcessor` « passes ended spans
  directly to the configured SpanExporter » ; `BatchSpanProcessor` « batches ended spans », d'où l'arrêt
  indispensable avec lui. https://opentelemetry-python.readthedocs.io/en/stable/_modules/opentelemetry/sdk/trace.html,
  https://opentelemetry-python.readthedocs.io/en/stable/sdk/trace.sampling.html et
  https://opentelemetry-python.readthedocs.io/en/stable/sdk/trace.export.html
- échantillonnage en tête (*head sampling*) : la décision se prend « as early as possible », sans voir le reste
  de la trace. Il est simple et peu coûteux, mais ne garantit pas de garder les traces en erreur.
  https://opentelemetry.io/docs/concepts/sampling/
- échantillonnage en queue (*tail sampling*) : la décision se prend après avoir vu tous les spans de la trace,
  ou la plupart. On peut alors garder les traces en erreur ou lentes, mais il faut une infrastructure avec état,
  par exemple un Collector. Les deux méthodes se combinent souvent.
  https://opentelemetry.io/docs/concepts/sampling/

## OpenTelemetry : conventions sémantiques GenAI (`gen_ai.*`)

- emplacement : **les conventions GenAI ont quitté le dépôt `semantic-conventions`**. Les anciennes pages
  d'opentelemetry.io (`/docs/specs/semconv/gen-ai/...`) disent seulement que le contenu a déménagé. Elles
  vivent désormais dans le dépôt `open-telemetry/semantic-conventions-genai`, dossier `docs/gen-ai/`.
  https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-spans/
  et https://github.com/open-telemetry/semantic-conventions-genai
- statut : **Development** (expérimental), qu'il s'agisse des documents, des spans ou des attributs. Le
  « Schema URL » du dépôt est encore marqué « TODO ».
  https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/invoke-agent.md
- `gen_ai.operation.name` : le nom de l'opération. Quand une valeur connue s'applique, il faut l'utiliser :
  `chat`, `embeddings`, `execute_tool`, `invoke_agent`, `invoke_workflow`, `retrieval`,
  `realtime_inference`, etc. https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/registry/README.md
- `gen_ai.request.model`, `gen_ai.provider.name`, `gen_ai.response.model`, `gen_ai.conversation.id`,
  `gen_ai.agent.name`, `gen_ai.agent.id` : des attributs du registre (le modèle demandé, le fournisseur, etc.).
  https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/registry/README.md
- `gen_ai.usage.input_tokens` / `gen_ai.usage.output_tokens` : le nombre de jetons en entrée et en sortie. Sur
  `invoke_agent`, ils sont recommandés ; l'entrée compte les jetons en cache, la sortie les jetons de
  raisonnement. https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/registry/spans/gen_ai.invoke_agent.internal.md
- span d'agent : le type `gen_ai.invoke_agent.internal` (agent dans le même processus, kind `INTERNAL`) est
  nommé `{gen_ai.operation.name} {gen_ai.agent.name}`, par exemple `invoke_agent support`, ou simplement
  `invoke_agent` sans nom d'agent. Le type `gen_ai.client.invoke_agent` couvre un agent distant. Le registre
  a aussi `gen_ai.create_agent.client`. Pour un graphe dont l'application fixe le déroulement (LangGraph),
  l'opération est `invoke_workflow`.
  https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/registry/spans/gen_ai.invoke_agent.internal.md
- span d'outil `gen_ai.execute_tool` : nommé `{gen_ai.operation.name} {gen_ai.tool.name}`, par exemple
  `execute_tool chercher_commande`, de kind `INTERNAL`. `gen_ai.tool.name` est requis. `gen_ai.tool.call.id`
  est requis seulement si le modèle a fourni un identifiant d'appel. `gen_ai.tool.call.arguments` et
  `gen_ai.tool.call.result` sont **Opt-In**, parce qu'ils peuvent contenir des données sensibles.
  https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/registry/spans/gen_ai.execute_tool.md
- span d'inférence : `gen_ai.client.inference`, un appel logique à un modèle.
  https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/client-inference.md
- événement d'évaluation `gen_ai.evaluation.result` : un événement qui enregistre le résultat d'une évaluation
  (attributs `gen_ai.evaluation.name`, `gen_ai.evaluation.score.value`, `gen_ai.evaluation.score.label`…). Il
  se rattache de préférence au span évalué. Statut Development.
  https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/evaluation.md

## OpenTelemetry : confidentialité du contenu GenAI

- règle de la convention : les instrumentations « SHOULD NOT capture » les instructions, entrées et sorties par
  défaut, et doivent proposer une option explicite pour les activer. Le mode par défaut est `NO_CONTENT`.
  `gen_ai.input.messages`, `gen_ai.output.messages` et `gen_ai.system_instructions` sont des attributs Opt-In.
  https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/README.md
- `OTEL_INSTRUMENTATION_GENAI_CAPTURE_CONTENT` : **nom de variable fixé par la convention actuelle**. Valeurs :
  `NO_CONTENT` (défaut), `SPAN_ONLY`, `EVENT_ONLY`, `SPAN_AND_EVENT`, sans distinction de casse ; une valeur
  invalide revient à `NO_CONTENT`. https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/README.md
- `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` : **nom encore utilisé par les instrumentations Python
  existantes**, par exemple `opentelemetry-instrumentation-openai-v2` du dépôt contrib. Désactivée par défaut.
  Valeurs : `true` (ancien mode, par événements), ou `span_only`, `event_only`, `span_and_event` quand
  `OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental` est posé. Sans cette option, l'instrumentation suit
  les conventions v1.30.0.
  https://github.com/open-telemetry/opentelemetry-python-contrib/blob/main/instrumentation-genai/opentelemetry-instrumentation-openai-v2/README.rst

## LangSmith

- `run` : « a single unit of work » d'un agent, comme un appel de LLM ou une recherche de documents.
  L'équivalent d'un span OpenTelemetry. https://docs.langchain.com/langsmith/observability-concepts
- `trace` : l'ensemble des runs d'une même opération. Ils partagent un identifiant de trace.
  https://docs.langchain.com/langsmith/observability-concepts
- `project` (*tracing project*) : là où les traces sont stockées. **La documentation actuelle s'organise autour
  de l'agent et de son environnement (*agent environment*)** : « Each agent environment has its own trace
  storage: a backing tracing project ». Des API gardent `project_name`.
  https://docs.langchain.com/langsmith/observability-concepts
- `thread` : une suite de traces qui forment une conversation à plusieurs tours. On les regroupe avec la clé de
  métadonnée `thread_id`. https://docs.langchain.com/langsmith/observability-concepts
- `dataset` : « a collection of examples used for evaluating an application ».
  https://docs.langchain.com/langsmith/evaluation-concepts
- `example` : un cas de test, fait d'`inputs`, de *reference outputs* facultatifs (réservés aux évaluateurs et
  jamais transmis à l'application) et de `metadata` facultatives.
  https://docs.langchain.com/langsmith/evaluation-concepts
- `experiment` : les résultats de l'évaluation d'une version de l'application sur un dataset (sorties, scores
  et traces pour chaque exemple). https://docs.langchain.com/langsmith/evaluation-concepts
- `evaluator` : une fonction qui note. Il en existe quatre types : humain (files d'annotation), code (règle
  déterministe), LLM-as-judge (avec ou sans référence) et pairwise (compare deux versions). Un évaluateur écrit
  en code a la forme `def correct(inputs: dict, outputs: dict, reference_outputs: dict) -> bool`.
  https://docs.langchain.com/langsmith/evaluation-concepts
  et https://docs.langchain.com/langsmith/evaluate-llm-application
- `evaluate()` (`from langsmith import evaluate`, ou `Client.evaluate`) : signature principale
  `evaluate(target, /, data=None, evaluators=None, summary_evaluators=None, metadata=None,
  experiment_prefix=None, description=None, max_concurrency=0, num_repetitions=1, client=None, blocking=True,
  experiment=None, upload_results=True, ...) -> ExperimentResults | ComparativeExperimentResults`. `target`
  est positionnel seulement. Il existe une version asynchrone, `aevaluate()`.
  https://github.com/langchain-ai/langsmith-sdk/blob/main/python/langsmith/evaluation/_runner.py
  et https://docs.langchain.com/langsmith/evaluate-llm-application
- comparaison d'expériences : on choisit plusieurs expériences d'un dataset, puis « Compare ». L'expérience
  source sert de référence. Les runs en régression apparaissent en rouge et ceux en progrès en vert, pour
  chaque clé de feedback. Une vue « Diff » existe pour deux expériences.
  https://docs.langchain.com/langsmith/compare-experiment-results
- `feedback` : le score rattaché à un run. Chaque feedback a une `key` (le nom de la métrique), un `score` ou
  une `value`, et un `comment` facultatif. https://docs.langchain.com/langsmith/evaluation-concepts
- évaluation en ligne (*online evaluators*) : des évaluateurs, LLM-as-a-judge notamment, qui tournent sur les
  traces de production. On choisit la cible (threads, traces racines ou runs), on filtre, et on fixe un taux
  d'échantillonnage (0.1 = 10 %). Le rattrapage (*backfill*) et un plafond de dépense hebdomadaire sont
  possibles. Il n'y a pas de sorties de référence. https://docs.langchain.com/langsmith/online-evaluations
- alertes : des seuils sur Run Count, Cost, Errors (nombre ou pourcentage), Feedback Score ou Latency
  (moyenne), calculés sur une fenêtre de 1 à 60 min (5 par défaut). Les notifications partent vers Slack,
  PagerDuty, Dynatrace ou un webhook. https://docs.langchain.com/langsmith/alerts
- tableaux de bord : dans l'onglet Monitoring, il y a des tableaux préconstruits (un par environnement ou par
  projet) et des tableaux personnalisés. https://docs.langchain.com/langsmith/dashboards
- OpenTelemetry : LangSmith reçoit l'OTLP sur `<API>/otel`, par exemple `https://api.smith.langchain.com/otel`.
  Les en-têtes sont `x-api-key`, plus `Langsmith-Agent-Id` et `Langsmith-Agent-Environment`.
  `Langsmith-Project` appartient à l'ancienne configuration et provoque une erreur 400 si on l'envoie avec ces
  deux en-têtes. On installe `pip install "langsmith[otel]"` et on pose `LANGSMITH_OTEL_ENABLED=true`. Les
  attributs `gen_ai.*` sont convertis : `gen_ai.request.model` devient le modèle, `gen_ai.usage.*` les jetons,
  et `gen_ai.tool.name` donne au run le type `tool`.
  https://docs.langchain.com/langsmith/trace-with-opentelemetry

## Langfuse

- base OpenTelemetry : « Langfuse is built on OpenTelemetry », et « The Langfuse SDKs are built on top of
  OpenTelemetry ». Le SDK Python repose sur OTel **depuis la v3** (bêta en mai 2025, version stable en juin
  2025). **La version actuelle est le SDK Python v5**, qui demande un serveur Langfuse v4 ; il faut le SDK v4
  pour un serveur auto-hébergé en v3. https://langfuse.com/docs/observability/data-model
  et https://langfuse.com/docs/observability/sdk/overview
  et https://langfuse.com/changelog/2025-05-23-otel-based-python-sdk
- `trace` : le regroupement de toutes les observations qui partagent le même `trace_id`, soit une requête ou
  une opération. https://langfuse.com/docs/observability/data-model
- `observation` : une étape de l'application ; les observations s'imbriquent. Il y en a dix types : `event`,
  `span`, `generation` (appel de modèle avec prompt, jetons et coût), `agent`, `tool`, `chain`, `retriever`,
  `evaluator`, `embedding`, `guardrail`. https://langfuse.com/docs/observability/features/observation-types
- API Python : `get_client()`, le décorateur `@observe()` (`from langfuse import observe`, avec par exemple
  `as_type="generation"`), et `langfuse.start_as_current_observation(as_type="span", name=...)` à utiliser
  dans un `with`. Pour mettre à jour : `.update()`, `update_current_span()`, `update_current_generation()`.
  https://langfuse.com/docs/observability/sdk/instrumentation
- `session` : un groupe de traces qui forment une interaction à plusieurs tours, défini par un `session_id`
  commun (chaîne US-ASCII de moins de 200 caractères). En Python, on le pose avec
  `propagate_attributes(session_id=...)`. https://langfuse.com/docs/observability/features/sessions
- `score` : « Langfuse's universal data object for storing evaluation results ». Un score est numérique,
  catégoriel, booléen ou texte, et se rattache à une trace, une observation, une session ou un dataset run.
  Méthodes Python : `create_score`, `score_current_span`, `score_current_trace`, `span.score`.
  https://langfuse.com/docs/evaluation/core-concepts
  et https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk
- `dataset` / dataset item : des cas de test, chacun avec un `input` et un `expected_output` facultatif.
  https://langfuse.com/docs/evaluation/core-concepts
- expérience et dataset run : `langfuse.run_experiment(name=..., data=..., task=..., evaluators=[...],
  run_evaluators=[...])` sur des données locales, ou `dataset.run_experiment(...)` sur un dataset hébergé.
  Chaque évaluateur renvoie un `Evaluation(name, value, comment)`. Lancée sur un dataset Langfuse, une
  expérience crée automatiquement un *dataset run*, comparable dans l'interface.
  https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk
- LLM-as-a-judge : un évaluateur (prompt, modèle, type de score) et une règle qui choisit les observations ou
  traces en production, avec filtres et échantillonnage. Il sert aussi pour les expériences. Le juge renvoie un
  score accompagné de son raisonnement. Pour le calibrer, la documentation conseille de comparer ses notes aux
  annotations humaines dans Score Analytics (kappa de Cohen, matrice de confusion).
  https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge
- intégration OpenTelemetry : point d'entrée OTLP `/api/public/otel` (traces sur `/api/public/otel/v1/traces`),
  en HTTP/JSON ou HTTP/protobuf ; **gRPC n'est pas pris en charge**. L'authentification passe par
  `Authorization: Bearer <clé secrète>` et l'en-tête `langfuse-project-id`. Les attributs `gen_ai.*` sont
  convertis : `gen_ai.conversation.id` devient `sessionId`, et `gen_ai.operation.name` détermine le type
  d'observation. https://langfuse.com/integrations/native/opentelemetry

## Notions générales

- percentile p95 : la valeur sous laquelle tombent 95 % des mesures, par exemple des latences. Le livre SRE de
  Google préfère les percentiles à la moyenne, parce qu'une moyenne cache la « traîne » des requêtes lentes ;
  il prend comme exemples le 99e et le 99,9e percentile, qu'il présente comme un pire cas plausible.
  https://sre.google/sre-book/service-level-objectives/
- chemin critique : la plus longue chaîne de travaux dépendants dans l'arbre d'une trace. Elle fixe la durée
  minimale de bout en bout. Accélérer un span qui n'est pas sur ce chemin ne change rien à la durée totale, et
  le chemin critique peut se déplacer après une optimisation. Source : Uber Engineering, CRISP, calculé à partir
  de traces Jaeger. https://www.uber.com/blog/crisp-critical-path-analysis-for-microservice-architectures/
- LLM-as-a-judge et calibration : un correcteur à base de modèle « Requires calibration with human graders for
  accuracy ». Anthropic recommande de calibrer de près les juges LLM sur des experts humains, de prévoir une
  réponse « Unknown », d'isoler un juge par critère et de lire les transcriptions. Source : Anthropic
  Engineering, « Demystifying evals for AI agents » (9 janvier 2026).
  https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents
- échantillonnage en tête ou en queue : voir la section « Échantillonnage » ci-dessus.
  https://opentelemetry.io/docs/concepts/sampling/

## Retirés ou corrigés

- Pages `opentelemetry.io/docs/specs/semconv/gen-ai/*` : **déplacées**. Les conventions GenAI sont maintenant
  dans `github.com/open-telemetry/semantic-conventions-genai` (`docs/gen-ai/`). Il faut citer ce dépôt.
- `invoke_agent` et `execute_tool` : ces noms existent toujours comme **valeurs de `gen_ai.operation.name`**
  et comme début du nom de span (`invoke_agent {agent}`, `execute_tool {outil}`). Les types de spans du
  registre s'appellent `gen_ai.invoke_agent.internal`, `gen_ai.client.invoke_agent` et `gen_ai.execute_tool`.
  Pour un graphe piloté par l'application (LangGraph), l'opération est `invoke_workflow`.
- `gen_ai.system` : remplacé par `gen_ai.provider.name` dans le registre actuel. LangSmith documente encore la
  conversion de `gen_ai.system` vers `ls_provider`.
- `gen_ai.prompt` / `gen_ai.completion` : anciennes formes, toujours lues par Langfuse et LangSmith. La
  convention actuelle utilise `gen_ai.input.messages` et `gen_ai.output.messages`, en Opt-In.
- `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` : la convention actuelle demande
  `OTEL_INSTRUMENTATION_GENAI_CAPTURE_CONTENT` (`NO_CONTENT` / `SPAN_ONLY` / `EVENT_ONLY` /
  `SPAN_AND_EVENT`). L'ancien nom reste celui de l'instrumentation Python `openai-v2`. Dans le cours, citer
  les deux noms et rappeler que la capture est désactivée par défaut.
- `BatchSpanProcessor(schedule_delay=...)` : le paramètre s'appelle `schedule_delay_millis`.
- `from opentelemetry.sdk.trace.export import InMemorySpanExporter` : ne fonctionne pas. Le chemin exact est
  `from opentelemetry.sdk.trace.export.in_memory_span_exporter import InMemorySpanExporter`.
- LangSmith « project » : la documentation parle désormais d'agent et d'environnement d'agent, avec un tracing
  project derrière. Pour l'OTLP, l'en-tête `Langsmith-Project` est l'ancienne configuration.
- LangSmith : `docs.smith.langchain.com` redirige vers `docs.langchain.com/langsmith/...` et
  `reference.langchain.com`.
- Langfuse « SDK Python v3 » : ce n'est plus la version courante (v5 aujourd'hui). La base OpenTelemetry date
  de la v3 et reste en place. Les noms `start_as_current_span` et `update_trace` ne figurent plus dans la
  documentation actuelle : on y trouve `start_as_current_observation(as_type=...)` et `propagate_attributes`.
  D'après le guide de migration, `update_trace()` est déprécié depuis la v4.
- Langfuse OTLP : l'authentification documentée est `Authorization: Bearer <clé secrète>` avec l'en-tête
  `langfuse-project-id`, et non plus une authentification Basic avec la paire de clés publique et secrète.
- `opentelemetry-sdk` 1.46.1 : **confirmée** ; c'est la dernière version, publiée le 2026-12-04.
