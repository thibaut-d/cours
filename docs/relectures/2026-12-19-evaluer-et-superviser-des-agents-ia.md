# Relecture « Relire pour comprendre » — Évaluer et superviser des agents IA

Date : 2026-12-22. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes, trop peu d’illustrations. La leçon avait déjà été relue
(versions A, B et C présentées dès l’introduction, cause du fichier de traces vide nommée, recherches 1 et 2
renommées) ; ces corrections sont gardées. Difficultés repérées à la relecture éditoriale, pas observées chez un
lecteur. Les introductions des leçons voisines (LangGraph, Claude Agent SDK, MCP) ont été lues sans être
modifiées ; l’incident, l’ingénieur d’astreinte et les chiffres restent les leurs.

## Défauts trouvés, du plus grave au moins grave

1. **Le problème de l’introduction restait vague.** « Une erreur sur une autre formulation de la note » ne disait
   ni quelle formulation, ni pourquoi personne ne voyait la régression, ni ce qu’elle coûtait. L’introduction
   donne maintenant la phrase inversée (« désormais de 10 connexions au lieu de 40 »), ce que la correction casse
   (« de 40 à 10 » lu 40), pourquoi personne ne le voit (pas de plantage, pas de voyant rouge, total en baisse
   d’une seule unité) et l’enjeu, présenté comme une supposition : un ingénieur d’astreinte qui lirait « 40 »
   pourrait croire le pool inchangé. Elle dit aussi que la lecture du nombre est une règle écrite, pas le modèle
   (simplification du cours, qui rend les essais rejouables), et annonce le rôle de chaque chapitre. Le chapitre 4
   répond explicitement à la question ouverte, sur la carte « régression masquée ».
2. **La carte « chemin critique » changeait d’exemple sans le dire.** L’agent du pool fait ses recherches l’une
   après l’autre ; la carte passait à deux recherches parallèles et une synthèse qui n’existent pas dans cet agent.
   Le texte visible présente maintenant cet autre agent comme inventé pour l’exemple, et un exemple compare la
   séquence (180 ms) et le parallèle (120 ms), ce qui prépare le travail cumulé.
3. **Chapitres sans raison d’arriver à ce moment.** Chaque introduction dit désormais quel problème elle résout
   et pourquoi maintenant : chapitre 1, les deux outils sans lesquels on ne voit pas la régression ; chapitre 2,
   lire une trace avant de comparer celles de A, B et C ; chapitre 3, produire les traces sans en perdre ;
   chapitre 4, retour à la question de l’introduction ; chapitre 5, passage d’un poste à une équipe ; chapitre 6,
   l’agent en service face à des questions sans réponse connue (chiffres signalés comme fictifs) ; chapitre 7,
   retour au banc.
4. **Explications importantes restées dans les volets.** Passées dans le texte visible : la cause du fichier
   vide (variable d’environnement réglée sur « jamais », aucun échantillonneur dans le code), la raison d’exiger
   la source (DEP), les deux situations d’abstention, la raison de tout enregistrer au banc, la supposition du
   rapport rédigé (modèle juge).
5. **Notions employées avant d’être définies.** « Relance » apparaissait au chapitre 4 et n’était définie qu’au
   chapitre 6, dans un volet : elle est définie au chapitre 2 (carte « span racine »). « Span » est rattaché à
   OpenTelemetry dès la carte visible.
6. **Pas de synthèse.** Nouvelle carte « boucle de supervision » à la fin du chapitre 7 : tracer, noter, comparer,
   rédiger l’avis, surveiller, ajouter les nouveaux cas ; avec ce contrôle, B aurait été bloquée (le banc lui rend 1).

Quatre questions ajoutées : réponses gagnées et perdues par B (chapitre 1), temps de réponse et travail cumulé en
séquence (chapitre 2), processeur par lots tué à 3 s (chapitre 3), B bloquée par le contrôle (chapitre 7). Mêmes
changements dans la version anglaise.

Calculs refaits : résultats des trois règles sur les six cas (A 4/6, B 3/6, C 6/6 ; deux dénominateurs 1/2, 1/2,
0/2 et 3/4, 2/4, 4/4) ; 60 spans ; 80 + 60 + 40 = 180 ms et max(80, 60) + 40 = 120 ms ; moyenne
(90 × 400 + 10 × 2 000) / 100 = 560 ms et p95 = 2 000 ms (95e valeur triée, même résultat par interpolation).
Faits techniques nouveaux vérifiés : défauts du processeur par lots (5 000 ms, 2 048, 512) dans la fiche
`docs/recherche/2026-12-17-superviser-des-agents-faits.md`, et réveil de l’envoi à 512 spans dans le code source
d’opentelemetry-python (`_shared_internal`, consulté le 2026-12-22). La leçon ne parle ni de pass@k ni de pass^k :
les lecteurs sont des règles déterministes et la variabilité relève du cours « Évaluer un agent LLM avant son
déploiement » (conception, non-objectifs).

## Illustrations ajoutées

Onze visuels, chacun regardé avant intégration :

- Générés par Codex, sans texte : le bureau d’astreinte de nuit, réponse encadrée d’orange devant un tableau de
  bord tout vert (illustration de tête) ; deux piles de feuilles, l’une hérissée de marque-pages (exemple de
  « revue différée ») ; feuilles de travail et enveloppe scellée mise à l’écart (exemple de « limite du
  correctif », paraphrase réservée).
- Dessinés en SVG (`schemas/41` à `48`), parce que les valeurs doivent être exactes : ce que la correction B
  change (exemple de « supervision ») ; séquence contre parallèle (exemple de « chemin critique ») ; le code
  l’emporte sur la variable d’environnement, 0 contre 60 spans (exemple de « fichier de traces vide ») ; spans
  en attente perdus ou écrits (exemple de « arrêt propre ») ; la phrase inversée lue par A, B et C (exemple de
  « trois lecteurs ») ; un agent qui s’abstient toujours face à C (exemple de « deux dénominateurs ») ; cent
  durées, moyenne 560 ms et p95 2 000 ms (exemple de « p95 ») ; la boucle de supervision (carte de synthèse).

## Points laissés à l’auteur

- L’ingénieur d’astreinte qui interroge l’agent est une mise en scène, présentée comme une supposition ; la leçon
  sur les agents de connaissance parle seulement de « ton équipe ».
- La lecture du nombre par une règle écrite, et non par le modèle, diffère de la leçon sur les agents de
  connaissance, où un générateur LLM lit le passage. Le texte la présente comme une simplification.
- Le chapitre 6 surveille « une version en service » sans dire laquelle, puisque la décision sur C n’arrive qu’au
  chapitre 7. Inverser les deux chapitres serait une autre option.

`pnpm valider` : aucune erreur sur la leçon ; seuls restent les avertissements anciens (lignes de formule).

## Vérification indépendante

Date : 2026-12-22. Vérificateur distinct de l’agent qui a repris la leçon (AGENTS.md § 6 et § 6 bis).

Contrôlé sans changement :

- Calculs refaits à partir des règles des trois lecteurs, cas par cas : A 4/6 (échoue sur inverse et ambigu),
  B 3/6 (direct, synonyme, ambigu), C 6/6 ; cas sans réponse A 1/2, B 1/2, C 0/2 ; cas documentés 3/4, 2/4, 4/4.
  18 × 3 + 6 = 60 spans ; quatrième lecteur 6 × 3 + 2 = 20 ; 180 ms en séquence, max(80, 60) + 40 = 120 ms en
  parallèle ; exercices 100 et 150 ms ; 27 − 8 = 19 points et 760 − 420 = 340 ms. Moyenne
  (90 × 400 + 10 × 2 000) / 100 = 560 ms. Le p95 suit la méthode annoncée par la leçon (valeur au 95e rang des
  durées triées) : les rangs 91 à 100 valent 2 000 ms, donc p95 = 2 000 ms ; l’interpolation linéaire donne la même
  valeur. Le schéma 46 respecte l’échelle (moyenne tracée à 560 ms, 95e barre marquée).
- Processeur par lots : défauts 5 000 ms, file de 2 048, lots de 512 confirmés par la spécification OpenTelemetry
  (variables OTEL_BSP_SCHEDULE_DELAY, OTEL_BSP_MAX_QUEUE_SIZE, OTEL_BSP_MAX_EXPORT_BATCH_SIZE, page « SDK
  environment variables », consultée le 2026-12-22) et par la fiche `docs/recherche/2026-12-17-superviser-des-agents-faits.md`.
  La spécification déclenche aussi un envoi quand la file atteint la taille d’un lot ; `always_off` est bien une
  valeur de OTEL_TRACES_SAMPLER, dont le défaut est `parentbased_always_on`.
- Introduction : phrase inversée, correction B, régression cachée (total en baisse d’une unité), coût au
  conditionnel, ingénieur d’astreinte présenté comme supposition ; cohérente avec la leçon sur les agents de
  connaissance (même question, N14 « de 40 à 10 », DEP, filtre de version, réduction de 40 à 10 à la v2.14).
- L’agent à deux recherches parallèles est dit « inventé pour l’exemple » sur la carte et dans le volet.
- Corrections de la relecture précédente (commit 9616eb88) toujours présentes : cause du fichier vide
  (OTEL_TRACES_SAMPLER à always_off, aucun échantillonneur dans le code), origine de C, recherches 1 et 2.
- Alignement FR/EN : mêmes chapitres, cartes, images, exemples, exercices et questions, dans le même ordre.
- Onze visuels regardés : les trois photos de Codex ne portent aucun texte ni personne ; les textes des huit SVG
  sont exacts et repris dans les `alt` des deux langues.

Corrigé (dans les deux langues) :

- Chapitre 6 : l’introduction dit maintenant que la version en service importe peu, puisque les signaux se lisent
  de la même façon pour A, B ou C, et que la décision de mettre C en service vient au chapitre 7.
- Introduction : la simplification est rattachée à la leçon voisine (« le modèle de langage, qui lit le passage
  dans le cours sur les agents de connaissance »).
- Question sur le p95 : « la durée que dépassent les 5 % les plus lentes » devient « que les 5 % les plus lentes
  atteignent ou dépassent », exact aussi dans l’exemple où le p95 vaut 2 000 ms.
- `alt` du schéma 48 : l’axe gradué 0, 3 s et 5 s est nommé.

`pnpm valider` : aucune erreur sur la leçon ; restent les avertissements de longueur de formule.
