# Concevoir des systèmes multi-agents — conception

Décisions de l’auteur du 17 décembre 2026. Un cours du supérieur, parcours LLM, en français puis en anglais.
Source de départ : le brouillon de l’auteur, 21 fiches A4 « Concevoir des systèmes multi-agents »
(copie locale non versionnée : `sources/cours/systemes-multi-agents/brouillon-A4.pdf`).

Cours voisins conçus le même jour : [LangGraph](2026-12-17-langgraph-design.md),
[Claude Agent SDK](2026-12-17-claude-agent-sdk-design.md) et le cours MCP (session parallèle). Ce cours suit
le cours MCP : le brouillon dit « dans le cours MCP, les agents accédaient au même dossier ; ici, on étudie la
façon de répartir son analyse ».

## Intention

Le lecteur est un ingénieur IA. Il connaît Python, les appels à un LLM, les outils et MCP. Le cours lui apprend
à **décider** s’il faut répartir un travail entre plusieurs agents, et à **spécifier** cette répartition :
qui lit quoi, ce que chacun rend, qui réunit, qui tranche une contradiction, quand reprendre ou s’arrêter, ce
que cela coûte. Il est peu probable qu’il écrive le code lui-même : il doit comprendre le fonctionnement, savoir
le demander, le relire et le vérifier.

Le message central du brouillon est gardé : pour un petit dossier structuré, un calcul déterministe suivi d’une
seule synthèse vaut mieux qu’une délégation. Le cours apprend autant **quand ne pas** répartir que comment
répartir.

Cette intention guide la manière d’enseigner ; elle n’est pas dite au lecteur.

## Décisions de l’auteur

- **Même méthode que les cours de conception du jour** (« reprends les instructions lancées pour les cours en
  conception ») : une seule grande leçon découpée en chapitres ; français puis anglais ; brouillon publié.
- **Le visuel de chaque carte est un schéma SVG dessiné par Claude**, « qui soit parlant ». Même exception à
  AGENTS.md § 7 que le cours Agent SDK.
- **Le texte sous le schéma fait comprendre le concept** : la carte se comprend sans rien ouvrir.
- **Le « en savoir plus » replié porte les détails et le code. Aucun code avant.** « Plus aucun étudiant ne
  code à la main. Ce qu’il faut comprendre en premier, c’est comment ça marche. »
- **Incident commun** aux cours LangGraph, Agent SDK et MCP (réponse de l’auteur : « Prends l’incident commun
  et lance-toi »). Les chiffres du brouillon (proxy à 5 s, A12, A13, A14) sont transposés.
- L’atelier `enquete.py` du brouillon n’est pas repris comme TP : le fil rouge est un cas d’usage illustratif
  (AGENTS.md § 6), ses étapes deviennent des choses à comprendre, spécifier et vérifier.

## Objectifs, non-objectifs, anti-objectifs

**Objectifs.** À la fin, le lecteur sait :
- séparer ce qu’un programme calcule de façon vérifiable et ce qui demande du jugement ;
- dire ce qui fait d’un appel au modèle un agent (décisions laissées au modèle, condition d’arrêt) ;
- dessiner les dépendances d’une enquête avant de choisir le nombre d’agents ;
- distinguer routage, délégation supervisée, transfert de la conversation (handoff) et sous-agent appelé comme
  outil ;
- écrire un contrat de tâche et distinguer la validation de la structure de la vérification des faits ;
- isoler les contextes, réunir des résultats sans écrasement, trancher une contradiction par la source ;
- borner les reprises, estimer temps et coût (chemin critique, travail total) ;
- reconnaître ces motifs dans Google ADK, CrewAI, MCP et A2A ;
- comparer deux architectures à conditions égales et défendre une recommandation avec ses preuves.

**Non-objectifs.** Pas d’installation ni de tutoriel de code. Pas de détail de facturation. Pas de répétition
des cours LangGraph (sous-graphes, branches parallèles, `Send`), Agent SDK (sous-agents, hooks) et MCP
(contrat d’outil) : renvoyer vers eux en une phrase.

**Anti-objectifs** (le cours échoue même s’il est complet) :
- du code dans le texte visible d’une carte, ou une notion qu’on ne comprend qu’en lisant du code ;
- une API périmée ou inventée : chaque nom (ADK, CrewAI, A2A, asyncio) est vérifié dans la documentation
  officielle ; un nom introuvable est retiré ;
- un cours qui pousse à multiplier les agents sans mesurer ;
- un exemple où un agent modifie le système sans accord humain.

## Approches envisagées

1. **Retenue (choix de Claude, cohérent avec les cours jumeaux)** : code seulement dans `enSavoirPlus`, en
   lignes plates `= …` (le format n’a pas de bloc indenté), au plus quatre lignes par carte, seulement des noms
   de la fiche de faits. Schémas SVG versionnés dans `schemas/`, convertis en WebP par
   `scripts/svg-en-webp.mjs` (sharp), `credit: originale`.
2. **Écartée** : un vrai bloc de code indenté dans le format du « en savoir plus ». Développement du site pour
   un usage que l’auteur veut minimal.
3. **Écartée** : visuels HTML dessinés par le site. L’auteur demande des SVG ; les flux et branches s’y
   prêtent mieux.

## Place dans le site

- Dossier `contenu/superieur/data-sciences/concevoir-des-systemes-multi-agents/`, `lecon.yaml` puis
  `lecon.en.yaml`. Titre « Concevoir des systèmes multi-agents » / « Designing multi-agent systems ».
  `matiere: data-sciences`, `matiereLibelle: Science des données`, `sujets: [llm]`, `statut: brouillon`.
- `ordre: 26`, après LangGraph (23), Agent SDK (24) et MCP (25), accord entre les sessions du 17 décembre.
  Les leçons suivantes ne sont pas décalées ici : la dernière des quatre sessions à commiter fait un seul
  décalage (le site tolère des ordres égaux en attendant).

## Le fil rouge

Repris des cours LangGraph et Agent SDK, sans changer leurs faits. Ticket : « Depuis le dernier déploiement,
notre API retourne parfois une erreur 504. Identifie les causes possibles et propose des vérifications. »
Données fictives, dit une fois.

Faits communs : déploiement v2.14 de l’API commandes à 14 h 02 ; premiers 504 à 14 h 07 ; 412 lignes
« pool exhausted » dans les logs du service de paiement entre 14 h 05 et 14 h 40 ; p99 de `/commandes` de
1,1 s à 30 s ; délai de la passerelle 30 s ; durée des requêtes SQL stable (hypothèse « base lente » écartée).

Ajouts de ce cours (choix de Claude, alignés sur les cours LangGraph, Agent SDK et MCP) :
- le pool du paiement passe de 40 à 10 connexions (valeurs des plans LangGraph et Agent SDK) ;
- trois requêtes témoins, reprises du cours MCP : `R-1042` dure 30 004 ms (attente du pool 29 960 ms), 504 ;
  `R-1043` répond en 180 ms, 200 ; `R-1044` dure 30 001 ms (attente 29 985 ms), 504. Écarts au délai :
  +4 ms, −29 820 ms, +1 ms. La contradiction du brouillon (10 s contre 5 s) devient : un lecteur rapporte
  40 connexions, la valeur d’avant v2.14 ;
- les outils sont ceux du serveur MCP « incident » du cours MCP, tous en lecture seule : `chercher_logs`,
  `latence`, `lister_deploiements`, `trace_requete` (statut, `duree_ms`, `attente_pool_ms`), la ressource
  `incident://doc/passerelle` et le prompt `diagnostic` ;
- les deux lecteurs indépendants : lecteur A = logs (statuts, durées, attentes), lecteur B = historique des
  déploiements et documentation de la passerelle (taille du pool, délai). L’écart au délai dépend des deux.

## Structure de la leçon

Introduction visible : le ticket, les connaissances supposées (dont le cours MCP), ce que le lecteur saura
faire, la question qui suit tout le cours : « faut-il déléguer cette enquête ? ». Chaque chapitre a une
introduction, une vue d’ensemble (`mosaique`), au moins une panne et son diagnostic, un exercice vérifiable,
et des questions qui peuvent tomber. Environ 40 cartes, à titre indicatif. Ordre des notions du brouillon.

1. **Faut-il déléguer ?** (fiches 1 à 3) — dossier d’enquête, calcul déterministe, jugement, agent (boucle
   observer, choisir, lire), workflow à rôles, condition d’arrêt. Panne : trois agents pour trois lignes de
   logs.
2. **Découper le travail** (fiches 4 à 6) — graphe de dépendances, branches indépendantes, dépendance,
   routeur, délégation supervisée, transfert de la conversation, sous-agent comme outil. Panne : renvois
   sans fin entre deux agents.
3. **Contrats et contextes** (fiches 7, 8) — contrat de tâche, sortie structurée, validation de la structure,
   vérification des faits, isolation des contextes, limite de l’isolation (mêmes erreurs, permissions).
   Panne : un JSON bien formé avec un statut inventé.
4. **Réunir et trancher** (fiches 9 à 11) — une clé par branche, ordre des résultats, échec d’une branche,
   contradiction, retour à la source, reprise bornée, arrêt. Panne : un résultat écrasé.
5. **Mesurer** (fiche 12) — chemin critique, travail total, file d’attente du modèle, appels et jetons.
6. **Les motifs dans les outils** (fiches 13 à 15) — ADK SequentialAgent et ParallelAgent, CrewAI séquentiel
   et hiérarchique, MCP et A2A. Les agents de workflow ADK sont marqués « dépréciés » au profit des workflows
   à base de graphe (fiche de faits) : le cours le dit et les présente comme des motifs, pas comme l’API à
   adopter.
7. **Comparer et décider** (fiches 16 à 21) — banc d’essai à conditions égales, écarts au seuil, mesure
   manquante, données dégradées, essais rejetés, grille sur dix points, recommandation. Exercice final.

## Images

- Un schéma SVG par carte, 4:3 (viewBox 800 × 600), fond blanc opaque, texte anglais en minuscules (sauf
  sigles et noms propres), sans empattement, au moins 28 unités, dix libellés au plus, tout le texte repris
  dans l’`alt`. Couleurs du brouillon : bleu nuit (#174a66) pour l’entrée et le coordinateur, vert-bleu
  (#0f6b5c) pour la synthèse et le calcul, gris-bleu pâle (#edf2f4) pour les lecteurs, orange (#c8612b) pour
  les refus, contrôles et pannes.
- Schémas du brouillon redessinés et enrichis, pas copiés.
- WebP 1600 × 1200 produits par `scripts/svg-en-webp.mjs`. Chaque WebP est regardé avant d’être accepté.
- Exception SVG à inscrire dans AGENTS.md § 7 et CLAUDE.md quand ces fichiers sont libres (une autre session
  les modifie) ; sinon noter dans TODO.md.

## Vérification et langues

- Fiche de faits `docs/recherche/2026-12-17-systemes-multi-agents-faits.md` : pour chaque nom employé (ADK,
  CrewAI, A2A, MCP, `asyncio.gather`, publications LangChain et Anthropic), le nom exact, une phrase, l’URL.
- Relecture par un agent distinct (faits, langue, schémas), puis skill « Relire pour comprendre ».
- Traduction anglaise complète, vérifiée par un agent distinct.
- Contrôles `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e`, captures 390 et 1280 px,
  publication directe en brouillon.

## Laissé au builder

Découpage exact des cartes, mots-clés, exercices interactifs, texte des questions, dessin de chaque schéma
dans le cadre ci-dessus.
