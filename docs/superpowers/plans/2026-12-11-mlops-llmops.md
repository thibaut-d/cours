# Parcours de master · MLOps et LLMOps

Décision du 11 décembre 2026. Commencer par les cours visuels français et anglais. Les travaux pratiques viendront après la relecture des fiches. Les chiffres initiaux sont des exemples construits pour le cours.

## Objectif de sortie

À partir d’une livraison candidate, l’étudiant retrouve ses versions, interprète une mesure de qualité et son incertitude, localise une panne et défend une décision de mise en service. Les prérequis sont la classification binaire et le principe du RAG. Les cours existants « Intégrer un LLM à une application » et « Brancher des outils métier à un agent » introduisent le rejeu hors ligne, l’idempotence et les traces.

Les six cours sont accessibles dans l’ordre du plan sur le [parcours MLOps en français](https://seedwy.com/cours/parcours/mlops/) et [en anglais](https://seedwy.com/cours/en/parcours/mlops/). Les brouillons bilingues attendent la validation de l’auteur.

## Ordre de rédaction

| État | Cours | Preuve de compréhension |
| --- | --- | --- |
| Brouillon bilingue | [Décider si on déploie un classifieur](../../../contenu/superieur/data-sciences/deployer-un-classifieur/lecon.yaml) | Suivre une pièce du score à son inspection, remplir la matrice, expliquer le paradoxe des 45 bonnes décisions et des 45 unités de surcoût, puis évaluer un nouveau seuil et défendre le retour arrière. |
| Brouillon bilingue | [Diagnostiquer un assistant RAG](../../../contenu/superieur/data-sciences/diagnostiquer-un-assistant-rag/lecon.yaml) | Distinguer une procédure trop bas dans le classement d’une réponse en contradiction avec la procédure transmise. Isoler la cause par rejeu, reconnaître un passage tronqué et décider si les écritures peuvent reprendre à partir de six cas de non-régression. |
| Brouillon bilingue | [Retrouver la version qui a produit une décision](../../../contenu/superieur/data-sciences/retrouver-la-version-d-une-decision/lecon.yaml) | Relier la prédiction au jeu de données, aux poids, au prétraitement et au seuil. Pour le RAG, retrouver aussi le corpus, l’index, le prompt et le contrat d’outil. |
| Brouillon bilingue | [Évaluer un assistant aux réponses variables](../../../contenu/superieur/data-sciences/evaluer-un-assistant-aux-reponses-variables/lecon.yaml) | Choisir entre vérification exacte, jugement humain et contrôle de l’état final. Examiner les désaccords d’un juge automatique sur des cas réservés. |
| Brouillon bilingue | [Servir et dimensionner avec Hugging Face](../../../contenu/superieur/data-sciences/servir-et-dimensionner-avec-hugging-face/lecon.yaml) | Épingler une révision du Hub, distinguer calcul par lot avec Jobs, API fournisseur et endpoint dédié. Interpréter le délai avant le premier token, le débit et le coût par tâche réussie sous une charge définie. |
| Brouillon bilingue | [Déployer, observer et revenir en arrière](../../../contenu/superieur/data-sciences/deployer-observer-et-revenir-en-arriere/lecon.yaml) | Définir population témoin, durée, signaux d’arrêt et preuve du rétablissement. Pour un outil qui écrit, vérifier les effets déjà produits. |

## Fabriquer et vérifier les fiches

Relecture du 12 décembre 2026. Les six brouillons ont été relus dans l’ordre, développements repliés. Les corrections relient chaque décision à une preuve observable, du coût par lot jusqu’à la consultation du registre après une bascule. Les versions française et anglaise suivent les mêmes cas.

- Partir d’une décision métier et de deux observations qui semblent se contredire. Dessiner le mécanisme avec les valeurs, avant de rédiger la phrase de la carte.
- Afficher la notion et son application sur la carte. Réserver hypothèses, limites et contre-exemples au développement. Le nombre de cartes suit la progression du sujet.
- Garder les mêmes repères dans la vue d’ensemble et les détails. Traduire les textes et les alternatives. Vérifier les schémas à 390 et 1 280 pixels.
- Faire contrôler calculs, causalité, versions françaises et anglaises, images et sources par un second lecteur. La validation éditoriale de l’auteur fait passer les leçons du brouillon à la publication.
- Après relecture seulement, concevoir les TP à partir des questions qui auront demandé une manipulation. Pour les futurs résultats expérimentaux, conserver révisions, conditions d’exécution, effectifs et limites.

## Références de conception

- Exploitation et mises à jour successives sous charge — [Machine Learning in Production, Carnegie Mellon, printemps 2026](https://github.com/mlip-cmu/s2026).
- Profilage et mesure — [Stanford CS336, printemps 2026](https://cs336.stanford.edu/) et [métriques de service vLLM](https://docs.vllm.ai/en/stable/benchmarking/cli/).
- Répétitions, traces et état final — [Anthropic, janvier 2026](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) et [bruit d’infrastructure, février 2026](https://www.anthropic.com/research/infrastructure-noise).
- Désaccords entre juge automatique et références humaines — [Husain et Shankar, septembre 2026](https://hamel.dev/blog/posts/evals-faq/what-should-i-do-when-i-cant-get-my-llm-judge-to-agree-with-human-reviewers.html).
- Calcul distant et exploitation — [Hugging Face Jobs](https://huggingface.co/docs/huggingface_hub/guides/jobs), [Inference Endpoints](https://huggingface.co/docs/inference-endpoints/index) et [Inference Providers](https://huggingface.co/docs/inference-providers/index). Revérifier les offres et les commandes lors de la préparation de chaque leçon.
