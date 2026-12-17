# Fiche de faits — Industrialiser des systèmes agentiques

Date de vérification : 2026-12-17. Tous les points ont été vérifiés en lisant les pages officielles à cette date (aucune réponse de mémoire). Quand une page ne disait rien, c'est écrit. Le comportement de `sqlite3` a aussi été vérifié en exécutant le code (Python 3.14.7, environnement jetable).

## URL consultées

- https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/ (redirige en 301 vers https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter, page lue)
- https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/
- https://docs.python.org/3/library/sqlite3.html (documentation Python 3.15.3)
- https://www.sqlite.org/lang_transaction.html
- https://www.sqlite.org/lockingv3.html
- https://www.sqlite.org/c3ref/busy_timeout.html
- https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/ (révision -09)
- https://docs.stripe.com/api/idempotent_requests
- https://www.rfc-editor.org/rfc/rfc9110.txt (§ 15.3.3)
- https://docs.docker.com/reference/dockerfile/#user
- https://docs.docker.com/engine/containers/run/ (section User)
- https://docs.docker.com/build/building/best-practices/ (section USER)
- https://docs.docker.com/reference/cli/docker/container/run/ (`#read-only`, `#tmpfs`)
- https://docs.docker.com/engine/network/drivers/none/
- https://docs.docker.com/reference/cli/docker/image/pull/ (pull par digest)
- https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/
- https://kubernetes.io/docs/concepts/workloads/controllers/deployment/
- https://kubernetes.io/docs/tutorials/stateless-application/canary-deployment/
- https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/
- https://sre.google/sre-book/service-level-objectives/
- https://sre.google/workbook/implementing-slos/
- https://istio.io/latest/docs/tasks/traffic-management/mirroring/
- https://ideas.repec.org/a/inm/oropre/v9y1961i3p383-387.html (notice de l'article de Little, 1961)
- https://web.mit.edu/urban_or_book/www/book/chapter4/4.4.html

Aucune page n'était inaccessible. Le texte complet de l'article de Little (1961) n'a pas été lu : seule sa notice et son résumé l'ont été.

---

## 1. Reprises, backoff, jitter, idempotence (AWS Builders' Library)

URL : https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter (article « Timeouts, retries, and backoff with jitter », Marc Brooker, 2019 ; l'ancienne adresse aws.amazon.com/builders-library/… redirige ici)

- **Amplification sur plusieurs couches — VRAI.** Exemple de l'article : une pile de cinq appels de service, avec trois essais à chaque couche. « If each layer retries independently, the load on the database will increase 243x ». Les reprises se multiplient : « first three tries, then nine tries, and so on ». 243 = 3⁵.
- **Reprendre en un seul point — VRAI.** « for low-cost control-plane and data-plane operations, our best practice is to retry at a single point in the stack. »
- **Backoff exponentiel — VRAI.** « the wait time is increased exponentially after every attempt ». Les implémentations plafonnent l'attente (« capped exponential backoff »), mais le plafond crée un nouveau problème : tous les clients finissent par reprendre au même rythme plafonné.
- **Jitter — VRAI.** « Jitter adds some amount of randomness to the backoff to spread the retries around in time. » Sans jitter, les appels échoués reviennent tous au même moment.
- **Limiter localement — VRAI.** L'article propose un seau à jetons (token bucket) : on reprend tant qu'il reste des jetons, puis à un débit fixe.
- **Idempotence — VRAI.** « APIs with side effects aren't safe to retry unless they provide idempotency. » L'idempotence garantit que les effets de bord n'ont lieu qu'une fois, quel que soit le nombre de reprises.

URL : https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/ (article « Making retries safe with idempotent APIs »)

- **Identifiant fourni par l'appelant — VRAI.** EC2 ajoute à son contrat d'API « a unique caller-provided client request identifier » (le champ `ClientToken`). Deux requêtes du même appelant avec le même identifiant sont des doublons.
- **Réponse sémantiquement équivalente — VRAI.** Pour un même identifiant, le service renvoie « a semantically equivalent response » pendant un certain intervalle. L'état peut avoir évolué entre-temps (une instance passée de pending à running) sans changer le sens de la réponse. Une erreur `ResourceAlreadyExists` a été écartée, car elle laisse l'appelant dans le doute.
- **Paramètres différents — VRAI.** Même identifiant, paramètres différents : erreur de validation, car « it is safest to assume that the customer intended a different outcome ». Le service stocke donc les paramètres d'origine avec l'identifiant.
- **Atomicité — VRAI.** L'enregistrement de l'identifiant et les changements qu'il couvre se font en tout ou rien.

## 2. SQLite et le module Python `sqlite3`

URL : https://www.sqlite.org/lang_transaction.html, https://www.sqlite.org/lockingv3.html, https://www.sqlite.org/c3ref/busy_timeout.html, https://docs.python.org/3/library/sqlite3.html

- **Un seul écrivain à la fois — VRAI.** SQLite accepte plusieurs transactions de lecture simultanées, « but only one simultaneous write transaction ».
- **DEFERRED (défaut) — VRAI.** La transaction ne commence qu'au premier accès. Si la première instruction est un SELECT, c'est une transaction de lecture ; une écriture ultérieure tente de la promouvoir « or return SQLITE_BUSY ».
- **BEGIN IMMEDIATE — VRAI.** « IMMEDIATE causes the database connection to start a new write immediately, without waiting for a write statement. » Il « might fail with SQLITE_BUSY if another write transaction is already active on another database connection ».
- **Verrou RESERVED — NUANCE de vocabulaire.** La page actuelle sur les transactions parle de « write transaction » et ne nomme plus le verrou. Le mot RESERVED vient de la page sur le verrouillage (mode journal de rollback) : il signale qu'une connexion prévoit d'écrire ; « Only a single RESERVED lock may be active at one time, though multiple SHARED locks can coexist with a single RESERVED lock ». Autrement dit, **les lecteurs continuent de lire**. En mode WAL, les lecteurs voient un instantané antérieur aux écritures en cours.
- **EXCLUSIVE — VRAI.** Identique à IMMEDIATE en mode WAL ; dans les autres modes de journal, il empêche aussi les autres connexions de lire.
- **Attente puis erreur — VRAI.** Le gestionnaire `busy_timeout` dort plusieurs fois jusqu'à cumuler le délai, puis renvoie `SQLITE_BUSY`. En Python, le paramètre `timeout` de `connect()` : « How many seconds the connection should wait before raising an OperationalError when a table is locked. […] Default five seconds. » Vérifié en exécutant le code : `PRAGMA busy_timeout` vaut 5000 par défaut ; une seconde connexion avec `timeout=0.5` qui lance `BEGIN IMMEDIATE` pendant qu'une autre tient l'écriture lève `OperationalError: database is locked` au bout d'environ 0,6 s, **mais sa lecture (`SELECT`) passe sans attendre**.
- **`isolation_level` — VRAI.** Contrôle l'ancien mode de transactions : `"DEFERRED"` (défaut, alias `""`), `"IMMEDIATE"`, `"EXCLUSIVE"`, ou `None` (aucune transaction ouverte implicitement). Sans effet si `autocommit` n'est pas `LEGACY_TRANSACTION_CONTROL`. Dans ce mode, un BEGIN implicite précède les `INSERT`, `UPDATE`, `DELETE` et `REPLACE`, pas les `SELECT`.
- **`autocommit` — VRAI.** Ajouté en Python 3.12. Valeurs : `False` (conforme à la PEP 249, « recommended »), `True` (mode autocommit de SQLite, `commit()` et `rollback()` sans effet), `LEGACY_TRANSACTION_CONTROL` (défaut actuel ; la doc annonce que le défaut passera à `False`). Avec `False`, une transaction est toujours ouverte, et `sqlite3` utilise `BEGIN DEFERRED`.
- **Piège vérifié en exécutant le code :** avec `autocommit=False`, un `execute("BEGIN IMMEDIATE")` explicite lève `OperationalError: cannot start a transaction within a transaction`, car une transaction DEFERRED est déjà ouverte. Pour écrire `BEGIN IMMEDIATE` soi-même, il faut `autocommit=True` (ou `isolation_level=None` en mode hérité). Autre voie : `isolation_level="IMMEDIATE"` en mode hérité.
- **Connexion comme gestionnaire de contexte — VRAI.** `with conn:` valide la transaction si le bloc se termine sans exception, l'annule sinon ; il « neither implicitly opens a new transaction on entry nor closes the connection ».

## 3. En-tête HTTP `Idempotency-Key`

URL : https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/ et https://docs.stripe.com/api/idempotent_requests

- **Statut IETF — brouillon, pas une RFC.** Nom exact : « The Idempotency-Key HTTP Header Field », `draft-ietf-httpapi-idempotency-key-header`. Révision courante : **-09**, du 21 novembre 2026 (expire le 25 mai 2027). Active Internet-Draft du groupe httpapi, état « WG Document », état IESG « I-D Exists », visée Standards Track. Auteurs : Jayadeba Jena, Sanjay Dalal, Dmitrii Tishkin.
- **Réponses recommandées par le brouillon (SHOULD).** Clé absente alors que l'opération l'exige : 400. Clé réutilisée avec une autre charge utile : 422 (détecté seulement si la ressource calcule une empreinte de la requête). Requête identique encore en cours : 409. Une reprise après la fin de la première requête reçoit une réponse cohérente avec le résultat d'origine.
- **Stripe — VRAI.** En-tête `Idempotency-Key`. En API v1, Stripe enregistre le code et le corps de la première réponse une fois l'exécution commencée, et renvoie la même chose aux reprises, « including `500` errors ». Clés jusqu'à 255 caractères, UUID v4 conseillé, pas de données personnelles dans la clé. Clés supprimées après au moins 24 heures. Paramètres différents pour la même clé : erreur. Toutes les requêtes `POST` acceptent une clé ; inutile en `GET` et `DELETE`, idempotents par définition. Rien n'est enregistré si la validation échoue ou si une requête concurrente s'exécute : on peut alors reprendre.

## 4. Statut HTTP 202 Accepted

URL : https://www.rfc-editor.org/rfc/rfc9110.txt (§ 15.3.3)

- **VRAI.** « The 202 (Accepted) status code indicates that the request has been accepted for processing, but the processing has not been completed. » La requête peut ne jamais être exécutée. Il n'existe pas de moyen, en HTTP, de renvoyer plus tard le statut d'une opération asynchrone.
- La réponse est « intentionally noncommittal ». Sa représentation « ought to describe the request's current status and point to (or embed) a status monitor ». D'où le motif courant : 202 + adresse d'une ressource de suivi.

## 5. Docker

URL : https://docs.docker.com/reference/dockerfile/#user, https://docs.docker.com/engine/containers/run/, https://docs.docker.com/build/building/best-practices/, https://docs.docker.com/reference/cli/docker/container/run/, https://docs.docker.com/engine/network/drivers/none/, https://docs.docker.com/reference/cli/docker/image/pull/

- **Utilisateur par défaut : root — VRAI.** « The default user within a container is root (uid = 0). » (page « Running containers »).
- **`USER` — VRAI.** Fixe l'utilisateur (ou UID) et, en option, le groupe (ou GID) par défaut « for the remainder of the current stage » ; il s'applique aux `RUN` et, à l'exécution, à `ENTRYPOINT` et `CMD`. Bonnes pratiques Docker : « If a service can run without privileges, use USER to change to a non-root user. »
- **`--network none` — VRAI.** Isole complètement la pile réseau : « only the loopback device is created ». La page de `docker run` ne détaille pas la valeur `none` ; c'est la page du pilote `none` qui le fait.
- **`--read-only` — VRAI.** « mounts the container's root filesystem as read only ».
- **`--tmpfs` — VRAI.** Crée un montage `tmpfs` (en mémoire, vide au départ). Exemple officiel : `docker run -d --tmpfs /run:rw,noexec,nosuid,size=65536k my_image`. Combiné à `--read-only`, il donne un répertoire inscriptible et éphémère.
- **Épingler par digest — VRAI.** On peut tirer une image par son digest (`ubuntu@sha256:…`) pour la « pin » : on obtient toujours exactement la même image. Contrepartie notée par la doc : Docker ne tire plus les mises à jour, y compris de sécurité.

## 6. Kubernetes

URL : https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/, https://kubernetes.io/docs/concepts/workloads/controllers/deployment/, https://kubernetes.io/docs/tutorials/stateless-application/canary-deployment/, https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/ (doc v1.38)

- **startupProbe — VRAI.** Tant qu'elle n'a pas réussi, liveness et readiness ne sont pas exécutées. En cas d'échec, « the kubelet kills the container », qui suit sa politique de redémarrage.
- **livenessProbe — VRAI.** Au-delà du seuil d'échecs, « the kubelet restarts that container ». Mise en garde : elle doit indiquer une panne irrécupérable (« for example a deadlock ») ; mal réglée, elle peut provoquer des « cascading failures » (redémarrages sous forte charge, surcharge des pods restants). La doc précise : « The liveness probe passes when the app itself is healthy, but the readiness probe additionally checks that each required back-end service is available. »
- **readinessProbe — VRAI.** En cas d'échec, « the EndpointSlice controller removes the Pod's IP address from the EndpointSlices of all Services that match the Pod ». Le conteneur **n'est pas redémarré** ; il continue de tourner.
- **Deployment, rolling update — VRAI.** `maxUnavailable` : nombre maximal de pods indisponibles pendant la mise à jour, pourcentage arrondi à l'inférieur, défaut 25 %. `maxSurge` : nombre maximal de pods au-delà du nombre voulu, arrondi au supérieur, défaut 25 %. Les deux ne peuvent pas valoir 0 ensemble.
- **Pas de pourcentage précis de trafic avec un Deployment seul — VRAI.** Pour un canari, la doc conseille plusieurs Deployments (un par version) derrière le même Service. Le tutoriel : avec 3 pods stables et 1 canari, « approximately 25% of traffic goes to the canary ». La répartition suit donc le nombre de pods. Pour des pourcentages exacts, le tutoriel renvoie à l'`HTTPRoute` de la Gateway API (poids 90/10 « regardless of the number of replicas »), qui demande un contrôleur Gateway installé.
- **HorizontalPodAutoscaler — VRAI.** Formule : `desiredReplicas = ceil[currentReplicas × (currentMetricValue / desiredMetricValue)]`. Tolérance par défaut 10 % (0,1) : pas d'action si le rapport en est proche. Boucle toutes les 15 s par défaut. Types de métriques : ressources (CPU, mémoire, en pourcentage de la requête du pod), `ContainerResource`, métriques personnalisées (`Pods`, `Object`) et externes (API `external.metrics.k8s.io`). Fenêtre de stabilisation à la baisse : 300 s par défaut ; aucune à la hausse.
- **Nouveauté utile pour des workers :** depuis Kubernetes v1.37 (bêta, activée par défaut), `minReplicas: 0` est possible avec des métriques `Object` ou externes, par exemple pour les « consumers of an occasionally used queue ». Impossible avec CPU ou mémoire, mesurables seulement sur des pods en marche.

## 7. SLI, SLO, budget d'erreur, mise en miroir du trafic

URL : https://sre.google/sre-book/service-level-objectives/, https://sre.google/workbook/implementing-slos/, https://istio.io/latest/docs/tasks/traffic-management/mirroring/

- **SLI — VRAI.** « a carefully defined quantitative measure of some aspect of the level of service that is provided. » Le workbook recommande la forme « the number of good events divided by the total number of events ».
- **SLO — VRAI.** « a target value or range of values for a service level that is measured by an SLI. » L'**SLA** est le contrat avec les utilisateurs qui prévoit des conséquences si les SLO ne sont pas tenus.
- **Budget d'erreur — VRAI.** « the error budget is 100% minus the SLO ». Exemple du workbook : SLO de 99,9 % sur 3 millions de requêtes en quatre semaines → 3 000 erreurs permises. Quand le budget est épuisé, une politique de budget d'erreur écrite s'applique (gel des lancements, priorité aux bogues de fiabilité, gel des changements en production).
- **Mise en miroir (shadowing) — VRAI, source Istio.** Istio « sends a copy of live traffic to a mirrored service », « out of band of the critical request path » ; les réponses du miroir « are discarded ». `mirrorPercentage` limite la part copiée (tout est copié si le champ est absent). L'en-tête Host des requêtes copiées reçoit le suffixe `-shadow`. Attention pour un agent : une requête copiée qui a des effets de bord (écriture, appel payant) les produit aussi dans le miroir ; la doc Istio ne traite pas ce point.

## 8. Loi de Little

URL : https://ideas.repec.org/a/inm/oropre/v9y1961i3p383-387.html et https://web.mit.edu/urban_or_book/www/book/chapter4/4.4.html

- **Source primaire — VRAI.** John D. C. Little, « A Proof for the Queuing Formula: L = λW », *Operations Research*, vol. 9, n° 3, p. 383-387, 1961, DOI 10.1287/opre.9.3.383. L = nombre moyen d'éléments dans le système, λ = débit moyen d'arrivée, W = temps moyen passé dans le système. Conditions du résumé : moyennes finies, processus stationnaires.
- **Généralité — VRAI.** Le chapitre 4.4 (site du MIT, livre *Urban Operations Research* d'après l'adresse ; le titre n'apparaît pas sur la page lue) présente la formule comme « one of the best-known results of queueing theory ». Elle vaut quel que soit l'ordre de service et avec des arrivées variables, λ étant le débit moyen à long terme.
- **Usage pour dimensionner :** 2 tâches par seconde × 30 s par tâche = 60 tâches en cours en moyenne, donc au moins 60 places de traitement simultané (workers × concurrence) pour suivre en régime établi. C'est une moyenne : il faut une marge pour les pointes.

---

## Points du brouillon à corriger

1. **« BEGIN IMMEDIATE réserve l'accès en écriture avant la lecture ; une autre connexion attend ou reçoit une erreur si son délai d'attente expire. »** Juste sur le principe, **à préciser** : seule une autre connexion **qui veut écrire** (ou lancer son propre `BEGIN IMMEDIATE`) attend puis reçoit `OperationalError: database is locked`. Les lecteurs ne sont pas bloqués (verrou RESERVED compatible avec SHARED ; instantané en mode WAL) ; seul `EXCLUSIVE`, hors WAL, bloque aussi les lectures. Délai par défaut en Python : 5 s. Autre piège à signaler : avec `autocommit=False`, un `BEGIN IMMEDIATE` explicite échoue (« cannot start a transaction within a transaction ») ; il faut `autocommit=True` ou `isolation_level=None`.
2. **« Trois couches qui tentent chacune trois fois peuvent produire jusqu'à 27 appels. »** Juste si « tenter trois fois » veut dire **trois essais au total** par couche (3³ = 27), ce qui suit le calcul d'AWS (5 couches → 3⁵ = 243). Si l'on comprend « trois reprises en plus de l'appel initial », on obtient 4³ = 64. Écrire « trois essais » pour lever l'ambiguïté.
3. **« Un worker qui lit une file n'est pas arrêté par le retrait du trafic d'un Service. »** **Exact.** L'échec de readiness retire seulement l'IP du pod des EndpointSlices des Services ; le conteneur n'est pas redémarré et continue de tirer des messages de la file. Pour arrêter un worker, il faut qu'il gère lui-même son état (ou l'arrêter, ou passer par la liveness, qui le redémarre).
4. **« La liveness ne doit pas dépendre d'un fournisseur externe. »** **Exact dans l'esprit, mais ce n'est pas une phrase de la doc.** Kubernetes dit que la liveness doit signaler une panne irrécupérable (ex. interblocage), avertit des défaillances en cascade, et place la vérification des services dont l'application dépend dans la readiness. Formuler comme une conséquence de la doc, pas comme une citation.
