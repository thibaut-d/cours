# Cours de NLP à jour : RAG, LLM et agents, schémas techniques — conception

Date : 2026-12-05. Statut : à valider par l'auteur.

## Intention

Le cours *Introduction to NLP* (5 leçons du supérieur, anglais et français) doit être à jour des notions
actuelles — RAG moderne (dont GraphRAG et HyperGraphRAG), LLM actuels, agents — **sans entrer dans le détail**
des cours spécialisés que l'auteur prépare (sur les LLM et sur les agents, PDF pas encore fournis). Il reste une
boussole des concepts. Ses « En savoir plus » gagnent des illustrations, dont des schémas techniques.

## Objectifs

- Deux nouvelles leçons, chacune en anglais (version principale) et en français :
  - **« Retrieval-augmented generation » / « Génération augmentée par la recherche (RAG) »**, placée après « LLM et agents aujourd'hui » (voir « Cas tranchés ») : chaîne complète (découpage, plongements, base de vecteurs, reclassement,
    réécriture de la question), recherche hybride, GraphRAG (graphe d'entités, résumés de communautés,
    recherche locale et globale), HyperGraphRAG (hyperarêtes reliant plusieurs entités d'un même fait), RAG
    agentique, RAG ou contexte long, évaluation (fidélité, citations).
  - **« LLMs and agents today » / « LLM et agents aujourd'hui »**, après « nlp-architectures », en deux
    chapitres : LLM (tokens et fenêtre de contexte ; réglage sur instructions et alignement : RLHF, DPO ;
    modèles de raisonnement ; mixture d'experts ; multimodalité ; modèles ouverts ou fermés ; petits modèles et
    quantification ; hallucinations ; évaluation) et agents (appel d'outils ; MCP ; boucle raisonner-agir ;
    mémoire ; planification ; multi-agents ; garde-fous et humain dans la boucle ; évaluation).
- Le chapitre 3 de « nlp-text-analysis » (RAG) est allégé au profit de la nouvelle leçon (une carte de
  transition qui y renvoie) ; les cartes « prompting » et « agents » de « nlp-architectures » restent courtes et
  renvoient à « LLM et agents aujourd'hui » ; les 5 leçons existantes sont relues et mises à jour là où elles
  ont vieilli (faits, modèles cités, chiffres).
- Des schémas techniques dans les « En savoir plus » partout où ils aident (`enSavoirPlusImage`), dans les
  7 leçons : chaîne RAG, graphe et hypergraphe, boucle d'agent, flux d'appel d'outil et MCP, mixture d'experts,
  matrice d'attention, fenêtre de contexte, etc. Textes des schémas en anglais.
- Ordre des leçons (`ordre`) renuméroté pour que le parcours reste logique ; les deux versions de chaque leçon
  gardent le même ordre.

## Non-objectifs

- Le détail des cours spécialisés (mécanique interne des LLM : RoPE, KV-cache, quantification détaillée ;
  ingénierie des agents de codage). Le cours de NLP en donne l'idée et l'usage, pas la mécanique.
- Des renvois vers ces cours (ils n'existent pas encore sur le site).

## Anti-objectifs

- Un fait récent non vérifié (dates, noms de modèles, chiffres, articles) : chaque fait ajouté est vérifié sur
  des sources fiables et citées (articles de recherche, documentation officielle).
- Un catalogue de produits ou de modèles qui vieillit en quelques mois : on décrit des notions, on cite des
  exemples datés.
- Des cartes chargées : une idée par carte, la carte se suffit, le « En savoir plus » approfondit (AGENTS.md § 6).

## Décisions de l'auteur

1. Seul le cours de NLP est concerné ; il doit être à jour de ces notions sans le détail des cours spécialisés.
2. Proposition validée par « go » : deux nouvelles leçons (RAG ; LLM et agents aujourd'hui), mise à jour des
   5 leçons, schémas dans les « En savoir plus », méthode habituelle (vérification des faits, vérificateur
   indépendant, traduction française selon AGENTS.md § 6 bis).

## Méthode

- Recette `docs/recettes/creer-une-lecon.md` (sources citées, une idée par carte, « En savoir plus » structurés),
  règles AGENTS.md § 6 et § 6 bis ; images par Codex (`scripts/livrer-images.mjs`), chacune regardée.
- Pour chaque leçon : rédaction en anglais (agent), vérification des faits sur le web, schémas, vérificateur
  indépendant, corrections, puis traduction française et sa vérification, puis publication (`statut: brouillon`
  comme les autres leçons NLP tant que l'auteur n'a pas relu, sauf « nlp-domains » déjà publiée).
- Contrôles habituels : `pnpm valider` (alignement des traductions compris), construction, e2e,
  `pnpm verifier-diaporamas` (les nouvelles leçons ont aussi diaporama, PDF et PowerPoint).

## Cas tranchés après relecture (choix de Claude, à corriger si besoin)

- **Ordre des leçons** : domaines 1, des mots aux nombres 2, analyser un texte 3, architectures 4, LLM et
  agents aujourd'hui 5, RAG 6, un vrai projet 7. Le RAG moderne (RAG agentique, RAG ou contexte long,
  évaluation de la fidélité) s'appuie sur les LLM, la fenêtre de contexte, l'appel d'outils et les agents :
  la leçon RAG vient donc après eux.
- **Chapitre 3 de « nlp-text-analysis »** (« Answers grounded in documents ») : il disparaît ; une carte de
  transition vers la leçon RAG est placée à la fin du chapitre 2 (« Finding structure »), juste après le graphe
  de connaissances, d'où l'on passe naturellement à GraphRAG. Ses cartes, images et sources utiles passent dans
  la leçon RAG ; ses questions sont reprises ou remplacées ; la traduction française suit la même structure.

## Approches considérées

Une seule raisonnable : suivre la recette existante et l'outillage en place (leçons YAML, traductions alignées,
images par Codex). Réécrire le cours dans une autre structure (une seule longue leçon, ou des chapitres ajoutés
aux leçons existantes) chargerait des leçons déjà longues et mélangerait des niveaux.

## Laissé au constructeur

- Le découpage exact en cartes et chapitres des deux nouvelles leçons, dans les limites ci-dessus.
- Le choix des schémas utiles leçon par leçon (au moins un schéma technique là où une notion est un système ou
  un flux).
- Les sources précises à citer.
