# Construire des agents avec LangGraph — conception

Décisions de l’auteur du 17 décembre 2026. Un cours du supérieur, parcours LLM, en français puis en anglais.
Source de départ : le brouillon de l’auteur, neuf fiches A4 « Construire des agents avec LangGraph »
(copie locale non versionnée : `sources/cours/langgraph/brouillon-auteur-A4.pdf`). Le brouillon est
beaucoup trop court : le cours l’étoffe.

## Intention

Le lecteur est un ingénieur IA. Il connaît Python, les appels à un LLM et les API. Le cours lui apprend à
**spécifier** un agent LangGraph, en langage naturel ou par un schéma : l’état, les nœuds, les transitions,
les outils, les garde-fous, la persistance, la validation humaine. Un agent de code saura ensuite écrire
le programme à partir de cette spécification.

Cette intention guide la manière d’enseigner ; **elle n’est pas dite au lecteur**. Le cours ne parle pas
des agents qui écrivent le code à sa place : il montre des spécifications, des schémas et leurs effets.

## Décisions de l’auteur

- **Une seule grande leçon**, même longue, plutôt qu’une série : une série serait plus difficile à trouver.
  La règle vaut désormais pour tout le supérieur (AGENTS.md § 6).
- **Le fil rouge n’est pas un TP** : c’est un cas d’usage qui illustre chaque notion (AGENTS.md § 6).
- **Le code est réduit au minimum** et n’apparaît que dans le « en savoir plus ».
- Garder le titre, l’ordre des notions et le fil rouge du brouillon : l’incident 504 et ses cinq étapes
  (graphe contrôlé, boucle agentique, exécution fiable, architecture modulaire, production), avec le critère
  « aucune modification du système sans accord » et un rapport qui sépare faits, hypothèses et vérifications.

## Objectifs, non-objectifs, anti-objectifs

**Objectifs.** À la fin, le lecteur sait :
- dire quand un graphe est utile et quand un appel unique, `create_agent` de LangChain ou Deep Agents
  suffit ;
- écrire la spécification d’un agent d’investigation : champs de l’état et leurs règles de fusion, nœuds,
  transitions fixes et conditionnelles, outils autorisés, condition d’arrêt, budget ;
- prévoir la reprise après une panne, les nouvelles tentatives et les points de validation humaine ;
- découper un agent en sous-graphes et en branches parallèles sans conflit d’écriture ;
- lire une trace pour diagnostiquer une panne, et définir comment évaluer l’agent avant sa mise en service.

**Non-objectifs.** Pas d’installation ni de tutoriel de code. Pas de LangGraph en JavaScript. Pas de détail
sur les offres payantes de LangSmith ou de la plateforme de déploiement. Pas de répétition des cours
« Brancher des outils métier à un agent » et « Évaluer un agent LLM avant son déploiement » : renvoyer vers
eux en une phrase quand ils approfondissent une notion (contrat d’outil, idempotence, évaluation).

**Anti-objectifs** (le cours échoue même s’il est complet) :
- un cours plein de code, où il faut lire du Python pour comprendre la notion ;
- une API périmée ou inventée : chaque nom de fonction ou de paramètre est vérifié dans la documentation
  officielle actuelle de LangGraph, en Python ;
- un agent qui agit sur le système sans accord humain dans un exemple du cours, même pour illustrer.

## Approches envisagées pour le code

Le format du « en savoir plus » (`src/lib/en-savoir-plus.ts`) supprime l’indentation de chaque ligne et
n’a pas de bloc de code.

1. **Retenue (choix de Claude)** : aucun développement. Le code se limite à des lignes plates, sans
   indentation, dans des blocs `= …` (comme les signatures d’outils du cours « Brancher des outils »), et aux
   noms d’API dans le texte. Exemple : `= builder.add_conditional_edges("verifier", route)`. Au plus une ou
   deux lignes de code par carte, et seulement quand elles éclairent le lien entre la spécification et
   LangGraph.
2. **Écartée** : ajouter un bloc de code clôturé (Python indenté, police à chasse fixe) au format du
   « en savoir plus ». Développement et tests e2e pour un usage que l’auteur veut minimal.
3. **Écartée** : aucun code du tout. Le lecteur ne pourrait pas relier un nœud ou un reducer au nom qu’il
   trouvera dans la documentation.

## Place dans le site

- Dossier `contenu/superieur/data-sciences/construire-des-agents-avec-langgraph/`, `lecon.yaml` (fr) puis
  `lecon.en.yaml`. `matiere: data-sciences`, `matiereLibelle: Science des données`, `sujets: [llm]`,
  `statut: brouillon`.
- Juste après « Brancher des outils métier à un agent » (`ordre: 22`) : la leçon prend `ordre: 23`. Les quatre
  leçons 23 à 26 passent à 24 à 27, dans leurs deux langues (huit fichiers ; le 27 est libre).
- Sources de la leçon : le brouillon de l’auteur (libellé seul), puis les pages officielles consultées
  (LangGraph overview, Workflows and agents, Graph API, Persistence, Durable execution, Interrupts,
  Subgraphs, Streaming, LangChain agents, Deep Agents overview, LangSmith observability), avec leur URL.

## Le fil rouge

Ticket : « Depuis le dernier déploiement, notre API retourne parfois une erreur 504. Identifie les causes
possibles et propose des vérifications. » Les données sont **fictives** et le cours le dit une fois.

Proposition de Claude, à garder cohérente d’un chapitre à l’autre : le déploiement v2.14 de l’API commandes
a réduit le pool de connexions du service de paiement. Environ 3 % des requêtes de `/commandes` attendent
une connexion jusqu’au délai de 30 s de la passerelle, qui renvoie 504. Preuves disponibles :
- logs du service de paiement : « pool exhausted » depuis le déploiement ;
- métriques : latence p95 de `/commandes` multipliée après la mise en production ;
- documentation : délai de la passerelle fixé à 30 s ;
- historique des déploiements : v2.14 modifie la taille du pool.

Une hypothèse concurrente (une requête lente en base) est écartée par les preuves. Le rapport final sépare
faits observés, hypothèses et vérifications. Toute action qui modifie le système (retour à v2.13, nouvelle
taille de pool) attend une validation humaine. Le builder peut ajuster les chiffres s’il garde la cohérence.

Outils de l’agent, tous en **lecture seule** : lire les logs, interroger les métriques, chercher dans la
documentation, lister les déploiements. Une seule action modifiante existe, proposée au chapitre 6 : le
retour arrière, toujours derrière une interruption.

## Structure de la leçon

Une introduction visible ouvre la leçon : la situation (le ticket), les connaissances supposées, ce que le
lecteur saura faire. Chaque chapitre a une `introduction` qui situe le problème avant la première carte, une
vue d’ensemble, au moins une panne et son diagnostic, un exercice au résultat vérifiable et des
**questions qui peuvent tomber** avec leur réponse. Chaque mot à retenir a sa carte et son image. Le nombre
de cartes suit le raisonnement, sans plafond ; l’estimation ci-dessous (environ 55 cartes) est indicative.

1. **Pourquoi un graphe** — le contenu des neuf fiches, développé. Cartes : appel unique, application
   agentique, LangGraph (moteur d’exécution), LangChain et `create_agent`, Deep Agents, LangSmith, workflow,
   agent, nœud, transition, état. Panne : un seul appel LLM qui « conclut » sans preuve.
2. **Graphe contrôlé** — spécifier l’enquête sans boucle : extraire le problème, collecter des faits,
   rédiger. Cartes : spécification d’état (champs et types), mise à jour partielle, reducer, transition
   conditionnelle (une ou plusieurs branches), START et END, sortie structurée du rapport (faits, hypothèses,
   vérifications). Panne : une preuve écrasée parce que le champ `preuves` n’a pas de reducer ; diagnostic
   en comparant l’état avant et après le nœud.
3. **Boucle agentique** — le modèle choisit l’outil suivant. Cartes : outil, nœud modèle, nœud outils,
   observation, condition d’arrêt, budget (limite de récursion), vérification des preuves avant de conclure.
   Panne : une boucle qui redemande les mêmes logs jusqu’à la limite ; diagnostic par la trace des étapes.
4. **Exécution fiable** — Cartes : checkpointer, fil d’exécution (`thread_id`), reprise, nouvelle tentative
   (politique de retry), erreur d’outil gardée dans l’état, exécution durable. Panne (choix de Claude, pour
   rester en lecture seule) : après une coupure, la reprise rejoue le nœud de collecte ; le reducer ajoute
   une seconde fois la même ligne « pool exhausted », que le rapport compte comme deux preuves
   indépendantes. Diagnostic par l’historique des checkpoints ; correction par une preuve identifiée
   (source et horodatage) que la fusion ne duplique pas. Lien vers l’idempotence (renvoi au cours
   « Brancher des outils »).
5. **Architecture modulaire** — Cartes : sous-graphe, branches parallèles, étape synchronisée (superstep),
   `Send` pour répartir des tâches, délégation à un sous-agent, contexte isolé. Panne : deux branches qui
   écrivent le même champ sans reducer ; diagnostic par l’erreur de mise à jour concurrente.
   Décision de l’auteur (2026-12-17, après la relecture « Relire pour comprendre ») : l’agent final fait
   d’abord une collecte en parallèle (sous-graphe des quatre lectures), puis une boucle modèle-outils ciblée
   sur les preuves qui manquent. Chaque chapitre annonce la version de l’agent qu’il construit, et le
   chapitre 6 montre le graphe complet comme modèle avant l’exercice final.
6. **Application en production** — Cartes : interruption (`interrupt`) et reprise par une commande,
   validation humaine de toute action modifiante, streaming, trace, jeu d’incidents d’évaluation, déploiement.
   Panne : une action modifiante placée avant le point de validation. Exercice final : spécifier l’agent pour
   un autre incident (par exemple un disque presque plein), corrigé par une liste de contrôle vérifiable.

Exercices interactifs (`exercices`) : facultatifs, quand une notion s’y prête (choisir le reducer, repérer
le champ écrasé, compter les étapes avant la limite). Trois à six items, avec un indice chacun.

## Images

- Toutes générées par Codex (AGENTS.md § 7, CLAUDE.md) : schémas 4:3, texte en anglais, minuscules, peu de
  mots, lisibles sur téléphone ; tout le texte repris dans l’`alt`. Les schémas du brouillon (incident →
  analyse → docs/outils → vérifier → validation → rapport ; boucle analyser-collecter-vérifier ; anatomie
  START/END ; état avant/après) sont redessinés, pas copiés.
- Chaque image est regardée avant d’être acceptée (sujet juste, texte sans faute).
- Choix de Claude : les images font partie du chantier. Elles sont commandées par lots, un lot par
  chapitre, une fois le texte du chapitre écrit, puis regardées et relancées si besoin. La version
  française est publiée en brouillon avec ses images ; la traduction vient ensuite et réutilise les mêmes
  images.

## Vérification et langues

- Chaque fait sur LangGraph, LangChain, Deep Agents et LangSmith est vérifié dans la documentation officielle
  Python au moment de l’écriture. Context7 a renvoyé une erreur de quota le 17 décembre : consulter les pages
  officielles directement. Points à vérifier en particulier : reducer par défaut (remplacement),
  `Annotated` et `add_messages`, transitions conditionnelles vers plusieurs nœuds, `Send`, supersteps, valeur
  par défaut de la limite de récursion, checkpointer et `thread_id`, modes de durabilité, `RetryPolicy`,
  `interrupt` et `Command(resume=…)`, état partagé ou différent entre graphe et sous-graphe, modes de
  streaming, erreur de mises à jour concurrentes, `create_agent` de LangChain.
- Relecture par un **agent distinct** de celui qui a écrit (faits, langue, images), puis skill
  « Relire pour comprendre ».
- La traduction anglaise, complète, est ajoutée après vérification de la version française, puis vérifiée
  par un agent distinct.
- Contrôles : `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e`, captures à 390 et
  1280 px, puis publication directe en brouillon.

## Laissé au builder

Le découpage exact des cartes dans chaque chapitre, les mots-clés précis, les chiffres du fil rouge (s’ils
restent cohérents), le choix des exercices interactifs et le texte des questions.
