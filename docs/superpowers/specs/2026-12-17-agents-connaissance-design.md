# Construire des agents spécialisés dans la connaissance — conception

Décisions de l’auteur du 17 décembre 2026. Un cours du supérieur, parcours LLM, en français puis en anglais.
Source de départ : le brouillon de l’auteur, 22 fiches A4 « Construire des agents spécialisés dans la
connaissance — RAG agentique, graphes et mémoire » (copie locale non versionnée :
`sources/cours/agents-connaissance/brouillon-A4.pdf`).

Cours voisins conçus le même jour, dont celui-ci reprend la méthode :
[LangGraph](2026-12-17-langgraph-design.md), [Claude Agent SDK](2026-12-17-claude-agent-sdk-design.md),
[MCP](2026-12-17-mcp-design.md), [systèmes multi-agents](2026-12-17-systemes-multi-agents-design.md).

## Intention

Le lecteur est un ingénieur IA. Il connaît Python, les vecteurs et le principe d’un agent (boucle, outils).
Le cours lui apprend comment fonctionne un agent qui répond à partir d’un dossier de documents : comment il
trouve le bon passage, dans la bonne version et avec les bons droits ; quand il relance sa recherche ; comment
il cite ; quand il doit s’abstenir ; ce qu’il peut retenir d’une question à l’autre ; comment on le mesure.
Il est peu probable que le lecteur écrive le code lui-même : il doit comprendre le fonctionnement, savoir le
demander, le relire et le vérifier.

Message central du brouillon, gardé : une réponse défendable devant l’équipe se fonde sur des passages
retrouvés, cités, de la bonne version, et l’agent sait dire « inconnu » quand la preuve manque. Une citation
pertinente pour une mesure ne valide pas une explication causale.

Cette intention guide la manière d’enseigner ; elle n’est pas dite au lecteur.

## Décisions de l’auteur

- **Même méthode que les cours en conception du jour** (« reprends les instructions lancées pour les cours en
  conception ») : une seule grande leçon découpée en chapitres ; français puis anglais ; publié en brouillon.
- **Le visuel de chaque carte est un schéma SVG dessiné par Claude**, « qui soit parlant ». Même exception à
  AGENTS.md § 7 que les cours Agent SDK et multi-agents.
- **Le texte sous le schéma fait comprendre le concept** : la carte se comprend sans rien ouvrir.
- **Le « en savoir plus » replié porte les détails et le code. Aucun code avant.** « Plus aucun étudiant ne
  code à la main. Ce qu’il faut comprendre en premier, c’est comment ça marche. »
- **Le cours est autonome** : chaque notion de recherche nécessaire (comptage des termes, TF-IDF, cosinus,
  recherche dense, fusion RRF, reclassement, GraphRAG) a au moins sa carte qui l’introduit. Les détails
  renvoient aux cours de base, « Retrieval-augmented generation » (`nlp-rag`) et « Retrouver la preuve utile »
  (`retrouver-la-preuve`), en une phrase dans le « en savoir plus ». Choix de Claude : « Diagnostiquer un
  assistant RAG » (`diagnostiquer-un-assistant-rag`, LLMOps, suivi de traces) reçoit aussi un renvoi d’une
  phrase aux chapitres 1 (deux causes d’erreur), 4 (trace des essais) et 7 (mesure) ; ces chapitres ne sont pas
  raccourcis pour autant, puisque le cours doit rester autonome.
- **Ordre des notions du brouillon** (approche 1 ci-dessous, choisie par l’auteur).
- **Incident commun** aux cours du jour (« Prends l’incident commun et lance-toi », réponse donnée pour les
  cours jumeaux, reprise ici par « reprends les instructions ») : l’incident du proxy à 5 s et des requêtes
  A12 à A14 est transposé, ses mécanismes sont gardés.
- L’atelier `Atelier_connaissance.zip` (agent.py, tests, evaluer.py) n’est pas repris comme TP : le fil rouge
  est un cas d’usage illustratif (AGENTS.md § 6). Ses résultats deviennent des choses à comprendre et à
  vérifier ; la fiche 18 « Reproduire l’expérience » n’est pas reprise telle quelle.

## Objectifs, non-objectifs, anti-objectifs

**Objectifs.** À la fin, le lecteur sait :
- expliquer pourquoi un agent doit chercher avant de répondre, et séparer les deux causes d’erreur : le moteur
  n’a pas retrouvé le passage, ou le générateur l’a mal lu ;
- préparer un dossier : passage traçable (source, version, périmètre d’accès), niveaux de preuve (annonce,
  déploiement, mesure), découpage par unité de sens ;
- filtrer par version et par droits avant de classer, et dire pourquoi ;
- expliquer le classement lexical (termes communs, idf, TF-IDF, cosinus), la recherche dense, la fusion RRF
  et le reclassement, avec ce que chacun rattrape et ce qu’il manque ;
- spécifier quand l’agent relance sa recherche, combien de fois, et quand il renvoie « inconnu » ;
- lire la trace des essais pour attribuer un gain à la bonne étape ;
- citer au niveau de l’affirmation et séparer fait cité et interprétation ;
- relier deux documents par un graphe de preuves ; distinguer recherche locale et globale de GraphRAG ;
- séparer mémoire de conversation, mémoire durable et faits qui changent ; invalider une référence retirée ;
- mesurer la recherche (Hit@k, MRR) et l’abstention (deux taux, deux dénominateurs) ; concevoir une
  comparaison contrôlée avec un jeu de test réservé.

**Non-objectifs.** Pas d’installation ni de tutoriel de code. Pas de choix de base vectorielle ou de modèle
d’encodage précis. Pas de construction d’un index GraphRAG complet. Pas de répétition du détail de `nlp-rag`
(HyperGraphRAG, RAG ou contexte long, coût d’un graphe) ni des cours LangGraph (graphe, persistance), MCP
(contrat d’outil) et multi-agents : y renvoyer en une phrase.

**Anti-objectifs** (le cours échoue même s’il est complet) :
- du code dans le texte visible d’une carte, ou une notion qu’on ne comprend qu’en lisant du code ;
- un chiffre du fil rouge faux ou incohérent d’une carte à l’autre (scores, idf, rangs, Hit@2, MRR) ;
- un nom d’API ou une formule inventés : chaque nom et chaque formule est vérifié dans la source officielle ;
- un exemple où l’agent conclut sur une cause sans preuve, ou modifie le système sans accord humain ;
- un cours qui suppose les bases de la recherche connues sans les introduire.

## Approches envisagées

Organisation de la leçon :
1. **Retenue (choix de l’auteur)** : l’ordre du brouillon. Les bases de la recherche d’abord (chapitres 1 à
   3), puis les décisions de l’agent (chapitres 4 à 7). Chaque base tient en une carte : l’idée et son effet
   sur l’incident ; les calculs vont dans le « en savoir plus ». Cohérent avec les cours jumeaux, le lecteur
   construit le moteur avant de voir l’agent s’en servir.
2. **Écartée** : partir des décisions de l’agent et introduire chaque base au moment où une panne l’appelle.
   Le cœur du cours serait visible tout de suite, mais l’ordre s’écarte du brouillon et les bases seraient
   dispersées.

Code et visuels (choix de Claude, identiques aux cours jumeaux) : code seulement dans `enSavoirPlus`, en lignes
plates `= …` (le format n’a pas de bloc indenté), au plus quatre lignes par carte, seulement des noms de la
fiche de faits. Les formules (idf, cosinus, RRF, MRR) vont dans les mêmes blocs `= …`. Schémas SVG versionnés
dans `schemas/`, convertis en WebP par `scripts/svg-en-webp.mjs`, `credit: originale`.

## Place dans le site

- Dossier `contenu/superieur/data-sciences/agents-specialises-dans-la-connaissance/`, `lecon.yaml` puis
  `lecon.en.yaml`. Titre « Construire des agents spécialisés dans la connaissance » / « Building
  knowledge-specialised agents ». `matiere: data-sciences`, `matiereLibelle: Science des données`,
  `sujets: [llm]`, `statut: brouillon`.
- `ordre: 27`, après LangGraph (23), Agent SDK (24), MCP (25) et multi-agents (26). Pas de décalage des leçons
  suivantes ici : la dernière session à commiter fait un seul décalage (le site tolère des ordres égaux).
- Sources de la leçon : le brouillon de l’auteur (libellé seul), puis les références de la fiche 22 avec leur
  URL vérifiée, et celles ajoutées par la fiche de faits.

## Le fil rouge

Repris des cours jumeaux, sans changer leurs faits. Ticket : « Depuis le dernier déploiement, notre API
retourne parfois une erreur 504. Identifie les causes possibles et propose des vérifications. » Données
fictives, dit une fois.

Faits communs : déploiement v2.14 de l’API commandes à 14 h 02 ; premiers 504 à 14 h 07 ; 412 lignes « pool
exhausted » dans les logs du service de paiement entre 14 h 05 et 14 h 40 ; p99 de `/commandes` de 1,1 s à
30 s ; délai de la passerelle 30 s ; durée des requêtes SQL stable ; trois requêtes témoins `R1` (504 après
30 002 ms), `R2` (200 en 210 ms), `R3` (504 après 30 006 ms) ; v2.14 fait passer le pool de paiement de 40 à
10 connexions (valeurs des leçons jumelles écrites).

Question qui suit le cours (transposée de « quel délai le proxy appliquait-il ? ») : **« Combien de connexions
le pool de paiement autorisait-il au moment des 504 ? »** Une note dit 40, une autre 10, deux requêtes ont
échoué au bout de 30 s. Quelle conclusion peut-on défendre devant l’équipe ?

Le dossier de l’agent (choix de Claude), huit documents :

| id | nature | version | accès | contenu |
|---|---|---|---|---|
| DEP | historique des déploiements | v2.14 | public | v2.14 déployée à 14 h 02 |
| N13 | note de version | v2.13 | public | pool de paiement : 40 connexions |
| N14 | note de version | v2.14 | public | pool de paiement : passage de 40 à 10 connexions |
| PAS | documentation passerelle | toutes | public | la passerelle transmet à l’API commandes, qui appelle le service de paiement ; délai 30 s |
| R1 | trace de requête | v2.14 | public | 504 après 30 002 ms, destination amont : service de paiement |
| R2 | trace de requête | v2.14 | public | 200 en 210 ms |
| R3 | trace de requête | v2.14 | public | 504 après 30 006 ms, destination amont : service de paiement |
| PRIVE | note d’astreinte | v2.14 | équipe | réservée à l’équipe d’exploitation |

Transpositions du brouillon, fiche par fiche :
- fiche 3 : R1 à 14 h 08 min 06 s, après le déploiement de 14 h 02 → rattachée à v2.14. N14 annonce un
  changement, DEP un déploiement ; aucun des deux ne mesure la taille active du pool sur chaque instance ;
- fiche 4 : la trace de R1 tient en deux lignes (passerelle : `duree_ms=30002` ; paiement : attente du pool)
  réunies en une unité ; la note N14 garde sa phrase complète « de 40 à 10 » ;
- fiche 5 : 8 documents → filtre de version (écarte N13) → filtre de droits pour le rôle public (écarte
  PRIVE) → 6 accessibles ;
- fiches 6 à 10 : requête « pool connexions » (termes communs, idf avec N = 6, TF-IDF, cosinus, RRF,
  reclassement qui privilégie la note de configuration). La question sans mot commun, transposée de
  « attente passerelle », est laissée au builder avec une contrainte : après normalisation (casse, accents),
  elle ne partage aucun terme avec les six documents accessibles, et la reformulation ajoute des termes du
  corpus qui font passer N14 en tête ;
- fiches 11 et 12 : règle de preuve suffisante (une note de la bonne version parmi les deux premiers résultats,
  avec une valeur finale lisible), une seule reformulation, puis « inconnu ». Trace : essai A vide, essai B
  [N14, PAS…], résultat « 10 connexions, source N14 » ;
- fiche 13 : [N14] pool de 40 à 10 ; [R1] 504 après 30 002 ms ; [R3] 504 après 30 006 ms. Rédaction : les deux
  échecs surviennent 2 et 6 ms après le délai de la passerelle ; compatibles avec une attente du pool jusqu’à
  ce délai. Affirmation non soutenue par le dossier, à refuser : « le service de paiement a ralenti » ;
- fiche 14 : R1 → service de paiement ← API commandes (PAS) ; le chemin pour R2 est vide ;
- fiches 16 et 17 : « Et pour R3 ? » ; clé (rôle, version, question) → N14 ; N14 retirée → « taille du pool
  inconnue, aucune source » ;
- fiches 19 à 21 : six questions d’évaluation, Hit@2, MRR, abstention, comparaison contrôlée.

Ce qui est calculé et ce qui ne l’est pas (repris du brouillon : « l’atelier utilise deux méthodes lexicales,
la recherche dense constitue une extension ») :
- la fusion RRF réunit les deux classements **lexicaux** (termes communs et cosinus TF-IDF), comme le
  brouillon ;
- le reclassement est une **règle de domaine déterministe** (privilégier une note de configuration pour une
  question sur une valeur de réglage) ; l’encodeur croisé est seulement décrit, sans score ;
- la recherche dense est présentée comme une variante à expérimenter, **sans score ni rang chiffré** ; la carte
  dit ce qu’elle pourrait rattraper et ce qu’il faut vérifier, rien de plus. Aucun modèle d’encodage n’est
  nommé ni utilisé.

**Tous les chiffres de classement** (scores, df, idf, cosinus, RRF, rangs, Hit@2, MRR) sont recalculés pour ce
dossier par un petit script jetable dans le dossier temporaire de la session (pas dans le dépôt), puis
recopiés dans le cours et rejoués par le relecteur. Les textes exacts des huit documents et des six questions
sont fixés avant le calcul et écrits dans le cours (« en savoir plus » de la carte du dossier).

## Structure de la leçon

Introduction visible : le ticket, la question du pool, les connaissances supposées, ce que le lecteur saura
faire. Chaque chapitre a une `introduction`, une vue d’ensemble (`mosaique`), au moins une panne et son
diagnostic, un exercice vérifiable et des questions qui peuvent tomber. Environ 45 cartes, à titre indicatif.

1. **Chercher avant de répondre** (fiches 1 à 3) — génération augmentée par la recherche, moteur et
   générateur, deux causes d’erreur, passages enregistrés, dossier d’enquête, passage traçable, niveaux de
   preuve. Panne : le modèle répond « 40 » de mémoire générale ou depuis N13.
2. **Préparer et filtrer** (fiches 4 et 5) — découpage par unité de sens (journal, note de version), filtre de
   version, filtre de droits, identité vérifiée, recherche historique. Panne : un découpage par longueur qui
   sépare le statut de la durée.
3. **Classer les passages** (fiches 6 à 10) — termes communs, BM25 (mention), idf, vecteur TF-IDF, cosinus,
   recherche dense, voie lexicale pour les codes (R1/R3), fusion RRF, reclassement, encodeur croisé. Panne :
   la question sans mot commun, que ni le comptage ni la fusion ne rattrapent.
4. **Décider de relancer** (fiches 11 et 12) — RAG agentique, preuve suffisante, reformulation, budget d’essais,
   abstention, trace des essais, contrôleur déterministe ou LLM. Panne : une relance sans fin, ou un gain
   attribué à la fusion alors qu’il vient de la reformulation.
5. **Citer et relier** (fiches 13 à 15) — citation par affirmation, fait et interprétation, vérification
   contradictoire, graphe de preuves, sens des relations, recherche locale et globale (GraphRAG). Panne : une
   cause affirmée avec une citation qui ne soutient que la mesure.
6. **Mémoire** (fiches 16 et 17) — mémoire de conversation, mémoire durable, préférences et faits qui changent,
   clé de mémoire, invalidation, limite d’une expiration. Panne : la taille 10 resservie après le retrait de
   N14.
7. **Mesurer et défendre** (fiches 19 à 21) — Hit@k, MRR, cas sans réponse, abstention inutile et réponse
   injustifiée, comparaison contrôlée, test réservé. Exercice final : la grille sur dix points du brouillon
   (corpus annoté 3, comparaison contrôlée 2, traçabilité 2, abstention 2, recommandation 1), corrigée par une
   liste de contrôle vérifiable. Exercice corrigé de la fiche 20 repris (8/10 et 1/5 → 20 % chacun).

Exercices interactifs (`exercices`) : facultatifs, quand une notion s’y prête (calculer un idf, un score RRF,
un MRR ; dire quel filtre écarte quel document ; repérer l’affirmation non soutenue). Trois à six items, un
indice chacun.

## Images

- Un schéma SVG par carte, 4:3 (viewBox 800 × 600), fond blanc opaque, texte anglais en minuscules (sauf
  sigles, identifiants et noms propres), sans empattement, au moins 28 unités, dix libellés au plus, tout le
  texte repris dans l’`alt`. Couleurs du brouillon : bleu nuit (#174a66) pour l’entrée, vert-bleu (#0f6b5c)
  pour la sélection et la synthèse, gris-bleu pâle (#edf2f4) pour les documents, orange (#c8612b) pour les
  exclusions, refus et pannes.
- Schémas du brouillon redessinés et enrichis, pas copiés : un schéma parlant montre ce qui passe et ce qui est
  écarté (par exemple les huit documents, puis les deux filtres qui en retirent chacun un).
- WebP 1600 × 1200 produits par `scripts/svg-en-webp.mjs`. Chaque WebP est regardé avant d’être accepté.
- L’exception SVG est déjà décidée pour les cours Agent SDK et multi-agents ; si AGENTS.md § 7 ne la porte pas
  encore, la noter dans TODO.md plutôt que modifier des fichiers qu’une autre session édite.

## Vérification et langues

- Fiche de faits `docs/recherche/2026-12-17-agents-connaissance-faits.md` : pour chaque nom et formule
  employés, le nom exact, une phrase, l’URL. Au minimum : Lewis et al. 2020 (RAG), Karpukhin et al. 2020
  (DPR), BM25, formule d’idf lissée de scikit-learn (`TfidfVectorizer`, `smooth_idf`), RRF (Cormack et al.
  2009, constante 60 ; page Elastic), encodeur croisé, Microsoft GraphRAG (recherche locale et globale,
  rapports de communautés), tutoriel RAG agentique de LangGraph, mémoire à court et long terme de LangChain /
  LangGraph, Hit@k et MRR.
- Relecture par un agent distinct (faits, chiffres rejoués, langue, schémas), puis skill « Relire pour
  comprendre ».
- Traduction anglaise complète, vérifiée par un agent distinct.
- Contrôles `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e`, captures 390 et 1280 px,
  publication directe en brouillon.

## Laissé au builder

Découpage exact des cartes, mots-clés, textes exacts des documents et des six questions d’évaluation (dans le
cadre du tableau), question sans mot commun (dans sa contrainte), exercices interactifs, texte des questions
de fin de chapitre, dessin de chaque schéma dans le cadre ci-dessus.
