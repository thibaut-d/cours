# Fiche de faits — Construire des agents spécialisés dans la connaissance

Date de vérification : 2026-12-17. Tous les points ci-dessous ont été vérifiés en lisant les pages officielles ou les articles originaux à cette date (aucune réponse de mémoire). Les PDF ont été lus après extraction du texte (`pdftotext`).

## URL consultées

- https://arxiv.org/abs/2005.11401 et https://ar5iv.labs.arxiv.org/html/2005.11401 (texte intégral)
- https://arxiv.org/abs/2004.04906 et https://ar5iv.labs.arxiv.org/html/2004.04906 (texte intégral)
- https://staff.city.ac.uk/~sbrp622/papers/foundations_bm25_review.pdf (Robertson & Zaragoza 2009, PDF de l'auteur)
- https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity
- https://scikit-learn.org/stable/modules/feature_extraction.html (version 1.10.0 affichée)
- https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html
- https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion
- http://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf (lien donné par Elastic, plg.uwaterloo.ca/~gvcormac/... redirige ici)
- https://sbert.net/examples/cross_encoder/applications/README.html
- https://arxiv.org/abs/1901.04085
- https://microsoft.github.io/graphrag/query/local_search/
- https://microsoft.github.io/graphrag/query/global_search/
- https://microsoft.github.io/graphrag/index/default_dataflow/
- https://docs.langchain.com/oss/python/langgraph/agentic-rag
- https://docs.langchain.com/oss/python/concepts/memory
- https://amenra.github.io/ranx/metrics/
- https://trec.nist.gov/data/qa.html
- https://arxiv.org/abs/1806.03822
- Non joignable : https://nlp.stanford.edu/IR-book/... (Manning, Raghavan, Schütze), délai dépassé en http et https ; remplacé par ranx et NIST/TREC.

---

## 1. Lewis et al. 2020 — « Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks »

URL : https://arxiv.org/abs/2005.11401

- **Titre, auteurs, conférence — VRAI.** Patrick Lewis, Ethan Perez, Aleksandra Piktus, … Douwe Kiela ; champ Comments : « Accepted at NeurIPS 2020 ».
- **Retriever DPR + générateur BART — VRAI.** Le texte intégral dit « DPR follows a bi-encoder architecture » (deux encodeurs BERT-base) et « We use BART-large » (seq2seq pré-entraîné). NUANCE de détail : le résumé seul ne nomme ni DPR ni BART, il faut lire le corps de l'article.
- **Mémoire paramétrique / non paramétrique — VRAI.** « We refer to the BART generator parameters θ as the parametric memory » ; « We refer to the document index as the non-parametric memory » (index vectoriel dense de Wikipédia).
- Deux variantes nommées : **RAG-Sequence** (le même document pour toute la réponse) et **RAG-Token** (un document différent possible pour chaque jeton).

## 2. Karpukhin et al. 2020 — « Dense Passage Retrieval for Open-Domain Question Answering »

URL : https://arxiv.org/abs/2004.04906

- **Double encodeur (bi-encoder) — VRAI.** « a simple dual-encoder framework » : deux réseaux BERT indépendants (base, uncased), l'un pour la question, l'autre pour le passage ; représentation du jeton [CLS].
- **Produit scalaire — VRAI.** La similarité est le produit scalaire (inner product) des deux vecteurs ; les vecteurs des passages sont calculés à l'avance et indexés avec FAISS.
- **Négatifs dans le lot (in-batch negatives) — VRAI.** Les passages positifs des autres questions du même mini-lot servent de négatifs ; le meilleur modèle ajoute un négatif BM25 par question.
- **Comparaison à BM25 — VRAI.** Gain de 9 à 19 points absolus de précision top-20 sur la recherche de passages face à Lucene-BM25. Passages de Wikipédia de 100 mots.
- **Conférence — VRAI** : EMNLP 2020 (champ Comments).

## 3. BM25 — saturation (k1) et normalisation par la longueur (b)

URL : https://staff.city.ac.uk/~sbrp622/papers/foundations_bm25_review.pdf (Robertson & Zaragoza, « The Probabilistic Relevance Framework: BM25 and Beyond », Foundations and Trends in IR 3(4), 2009, p. 333-389)

- **Saturation — VRAI.** § 3.4.2 « Saturation » : la contribution d'un terme ne peut dépasser une limite asymptotique, quelle que soit sa fréquence ; fonction de la forme tf / (k1 + tf).
- **Normalisation par la longueur — VRAI.** B = (1 − b) + b · dl / avdl, 0 ≤ b ≤ 1 ; « setting b = 1 will perform full document-length normalisation, while b = 0 will switch normalisation off ». tf est divisé par B avant la saturation.
- **Valeurs usuelles — NUANCE.** Le modèle ne fixe pas les paramètres ; les expériences suggèrent 0,5 < b < 0,8 et 1,2 < k1 < 2.
- **Elastic — VRAI.** https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity : k1 (défaut 1.2) « Controls non-linear term frequency normalization (saturation) » ; b (défaut 0.75) « Controls to what degree document length normalizes tf values ».

## 4. scikit-learn — tf-idf et similarité cosinus

URL : https://scikit-learn.org/stable/modules/feature_extraction.html (section « Tf–idf term weighting », numérotée 8.2.3.5 dans la version 1.10.0)

- **idf lissé par défaut — VRAI.** Avec `smooth_idf=True` (défaut) : idf(t) = log((1 + n) / (1 + df(t))) + 1, log naturel. Avec `smooth_idf=False` : idf(t) = log(n / df(t)) + 1.
- **Normalisation L2 par défaut — VRAI.** Réglages par défaut : `TfidfTransformer(norm='l2', use_idf=True, smooth_idf=True, sublinear_tf=False)` ; les vecteurs sont normalisés par la norme euclidienne.
- **Cosinus — VRAI.** https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html : K(X, Y) = <X, Y> / (||X|| · ||Y||), « normalized dot product » ; sur des données déjà normalisées L2, équivalent à `linear_kernel` (simple produit scalaire).

## 5. Reciprocal Rank Fusion (RRF)

URL : http://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf

- **Article — VRAI.** G. V. Cormack, C. L. A. Clarke, Stefan Büttcher, « Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods », SIGIR'09 (Boston, juillet 2009).
- **Formule et k = 60 — VRAI.** RRFscore(d) = Σ_{r ∈ R} 1 / (k + r(d)), « where k = 60 was fixed during a pilot investigation » ; les essais pilotes montrent que 60 est proche de l'optimum mais que le choix n'est pas critique.
- **Elastic — VRAI.** https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion : `score += 1.0 / (k + rank(result(q), d))`, `rank_constant` « Defaults to `60` », rang « starting from 1 ». La page lie le PDF de Cormack sans citer les auteurs en toutes lettres.

## 6. Reclasseurs cross-encoder

URL : https://sbert.net/examples/cross_encoder/applications/README.html (page « Cross-Encoders »)

- **Lecture conjointe — VRAI.** « we pass both sentences simultaneously to the Transformer network » ; pas de vecteur (embedding) produit, seulement un score par paire.
- **Plus lent, sert à reclasser — VRAI.** Les cross-encoders « do not scale well for large datasets » ; schéma recommandé : un bi-encoder ramène les 100 meilleurs candidats, puis un cross-encoder les reclasse en scorant chaque paire (requête, candidat).
- **Nogueira & Cho 2019 — VRAI.** https://arxiv.org/abs/1901.04085, « Passage Re-ranking with BERT » : BERT réutilisé pour reclasser des passages selon une requête ; premier au classement MS MARCO, +27 % relatif en MRR@10.

## 7. Microsoft GraphRAG

- **Indexation — VRAI.** https://microsoft.github.io/graphrag/index/default_dataflow/ : découpage en TextUnits → extraction d'entités, de relations (et de « claims », optionnelles, désactivées par défaut) → détection de communautés par « Hierarchical Leiden Algorithm » → rapports de communauté (résumés par le LLM) → vecteurs pour les text units, descriptions d'entités et rapports.
- **Local search — VRAI.** https://microsoft.github.io/graphrag/query/local_search/ : recherche centrée sur les entités ; trouve les entités proches de la question (« access points into the knowledge graph »), puis rassemble entités voisines, relations, covariables, rapports de communauté et text units (extraits des documents source), classés et filtrés pour tenir dans une fenêtre de contexte.
- **Global search — VRAI.** https://microsoft.github.io/graphrag/query/global_search/ : pour les questions sur tout le corpus (« top 5 themes ») ; s'appuie sur les rapports de communauté d'un niveau de la hiérarchie ; étape map (réponses intermédiaires dont chaque point reçoit une note d'importance) puis reduce (les points les mieux notés sont agrégés pour la réponse finale).

## 8. LangGraph — tutoriel RAG agentique

URL : https://docs.langchain.com/oss/python/langgraph/agentic-rag (titre : « Build a custom RAG agent with LangGraph »)

- **Noms exacts — VRAI.** Nœuds : `generate_query_or_respond`, `retrieve` (un `ToolNode([retriever_tool])`), `rewrite_question`, `generate_answer`. Fonction de routage `grade_documents(state)` qui renvoie `"generate_answer"` ou `"rewrite_question"`. Outil : `retrieve_blog_posts` (variable `retriever_tool`).
- **NUANCE.** `grade_documents` n'est pas un nœud mais la fonction d'une arête conditionnelle après `retrieve`. Après `rewrite_question`, retour à `generate_query_or_respond` ; `generate_answer` → `END`. Depuis `generate_query_or_respond`, le routage (appel d'outil ou fin) envoie vers `retrieve` ou `END`.

## 9. LangGraph / LangChain — mémoire

URL : https://docs.langchain.com/oss/python/concepts/memory (titre : « Memory overview »)

- **Mémoire à court terme — VRAI.** « remember previous interactions within a single thread or conversation » ; l'état est persisté par un **checkpointer**, le fil (thread) peut être repris à tout moment.
- **Mémoire à long terme — VRAI.** « retain information across different conversations or sessions » ; rangée dans des **namespaces** personnalisés, partagée entre fils, via des **stores**.
- Types nommés sur la page : sémantique (faits), épisodique (événements passés, souvent via exemples few-shot), procédurale (règles : poids, code, prompts).

## 10. Hit@k et MRR

- **Hit rate / success — VRAI.** https://amenra.github.io/ranx/metrics/ : `hit_rate@k` = « the fraction of queries for which at least one relevant document is retrieved », équivalent à la mesure `success` de trec_eval. Recall = r / R (documents pertinents retrouvés / total des pertinents), disponible en @k.
- **NUANCE : Hit@k ≠ recall@k en général.** Ils coïncident seulement quand chaque question a exactement un document pertinent.
- **MRR — VRAI.** ranx : reciprocal rank = « the multiplicative inverse of the rank of the first retrieved relevant document », moyenné sur les requêtes. Le score 0 en l'absence de document pertinent n'est pas écrit chez ranx ; il l'est chez NIST : https://trec.nist.gov/data/qa.html — « the reciprocal of the rank at which the first correct answer was returned or 0 [if] no correct response was returned », puis moyenne sur les questions (TREC QA).

## 11. Abstention — questions sans réponse

URL : https://arxiv.org/abs/1806.03822

- **VRAI.** Rajpurkar, Jia, Liang, « Know What You Don't Know: Unanswerable Questions for SQuAD », ACL 2018. SQuAD 2.0 ajoute plus de 50 000 questions sans réponse, écrites pour ressembler aux autres ; un système doit répondre quand c'est possible et « abstain from answering » quand le paragraphe ne contient pas la réponse.
- **NUANCE.** L'article justifie d'inclure des questions sans réponse dans un jeu de test de QA ; il ne parle pas d'agents ni de RAG : c'est une transposition pédagogique.

---

## Noms retirés

- Aucun élément de la liste n'a dû être retiré.
- Source non utilisée : le livre de Manning, Raghavan et Schütze (nlp.stanford.edu inaccessible le 2026-12-17) ; remplacé par ranx et NIST/TREC pour Hit@k et MRR.

---

## Chiffres du fil rouge

Calculés le 2026-12-17 par un script jetable (normalisation : minuscules, sans accents, mots vides retirés, numéros de version gardés entiers ; idf lissé ; cosinus ; RRF k = 60 sur les listes « termes communs » et « cosinus TF-IDF » ; reclassement : note de version en tête ; une reformulation « taille du pool de connexions du paiement »). Textes des documents : carte « dossier d’enquête » de la leçon. Sortie brute :

```text
filtre ['DEP', 'N14', 'PAS', 'R1', 'R2', 'R3'] | v2.13 ['N13', 'PAS'] | equipe ['DEP', 'N14', 'PAS', 'R1', 'R2', 'R3', 'PRIVE']
DEP ['historique', 'deploiements', 'version', 'v2.14', 'api', 'commandes', 'deployee', '14', 'h', '02']
N14 ['note', 'version', 'v2.14', 'taille', 'pool', 'connexions', 'service', 'paiement', 'passe', '40', '10', 'connexions']
PAS ['documentation', 'passerelle', 'passerelle', 'transmet', 'requetes', 'api', 'commandes', 'appelle', 'service', 'paiement', 'delai', 'passerelle', '30', 's']
R1 ['trace', 'r1', '14', 'h', '08', 'min', '06', 's', 'statut', '504', '30', '002', 'ms', 'destination', 'amont', 'paiement', 'attente', 'pool', '29', '950', 'ms']
R2 ['trace', 'r2', '14', 'h', '09', 'min', '41', 's', 'statut', '200', '210', 'ms', 'commande', 'lue', 'appel', 'amont']
R3 ['trace', 'r3', '14', 'h', '12', 'min', '17', 's', 'statut', '504', '30', '006', 'ms', 'destination', 'amont', 'paiement', 'attente', 'pool', '29', '960', 'ms']

termes communs (['N14', 'R1', 'R3'], {'DEP': 0, 'N14': 2, 'PAS': 0, 'R1': 1, 'R2': 0, 'R3': 1})
N 6 {'pool': (3, 1.56), 'connexions': (1, 2.253), 'paiement': (4, 1.336), 'passerelle': (1, 2.253), '504': (2, 1.847)}
tfidf ['N14', 'R1', 'R3'] {'DEP': 0.0, 'N14': 0.592, 'PAS': 0.0, 'R1': 0.106, 'R2': 0.0, 'R3': 0.106}
rrf ['N14', 'R1', 'R3'] {'N14': 0.0328, 'R1': 0.0323, 'R3': 0.0317}
reclasse ['N14', 'R1', 'R3']

exemple brouillon RRF N14 1/61+1/62 = 0.0325  1/62 = 0.0161

syn tokens ['combien', 'liaisons', 'ouvertes', 'vers', 'module', 'reglement']

AGENT Combien de connexions le pool de paiement autorisait-il au moment des 504 ?
   ('A', 'Combien de connexions le pool de paiement autorisait-il au moment des 504 ?', ['N14', 'R1', 'R3', 'PAS'])
  -> 10 N14

AGENT Combien de liaisons ouvertes vers le module de règlement ?
   ('A', 'Combien de liaisons ouvertes vers le module de règlement ?', [])
   ('B', 'Combien de liaisons ouvertes vers le module de règlement ? taille du pool de connexions du paiement', ['N14', 'R1', 'R3', 'PAS'])
  -> 10 N14

N14 retirée: {'valeur': None, 'source': None, 'trace': [('A', 'Combien de connexions le pool de paiement autorisait-il au moment des 504 ?', ['R1', 'R3', 'PAS']), ('B', 'Combien de connexions le pool de paiement autorisait-il au moment des 504 ? taille du pool de connexions du paiement', ['R1', 'R3', 'PAS'])]}

v2.13: {'valeur': 40, 'source': 'N13', 'trace': [('A', 'Combien de connexions le pool de paiement autorisait-il ?', ['N13', 'PAS'])]}
  termes  N14  rang=1 liste=['N14', 'R1', 'R3', 'PAS']
  termes  DEP  rang=1 liste=['DEP', 'N14']
  termes  PAS  rang=1 liste=['PAS']
  termes  R1   rang=1 liste=['R1', 'R2', 'R3']
  termes  R2   rang=1 liste=['R2']
  termes  N14  rang=None liste=[]
termes Hit@2 5 /6  MRR 0.833
  tfidf   N14  rang=1 liste=['N14', 'R1', 'R3', 'PAS']
  tfidf   DEP  rang=1 liste=['DEP', 'N14']
  tfidf   PAS  rang=1 liste=['PAS']
  tfidf   R1   rang=1 liste=['R1', 'R2', 'R3']
  tfidf   R2   rang=1 liste=['R2']
  tfidf   N14  rang=None liste=[]
tfidf Hit@2 5 /6  MRR 0.833
  rrf     N14  rang=1 liste=['N14', 'R1', 'R3', 'PAS']
  rrf     DEP  rang=1 liste=['DEP', 'N14']
  rrf     PAS  rang=1 liste=['PAS']
  rrf     R1   rang=1 liste=['R1', 'R2', 'R3']
  rrf     R2   rang=1 liste=['R2']
  rrf     N14  rang=None liste=[]
rrf Hit@2 5 /6  MRR 0.833
```
