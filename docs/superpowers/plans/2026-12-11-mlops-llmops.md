# Parcours de master · MLOps et LLMOps

Le plan du 11 décembre 2026 partait d’une version candidate. Le 12 décembre, l’auteur a élargi le parcours à **quinze cours** pour remonter jusqu’aux données d’entraînement et suivre le service après sa mise en production.

## Ce que l’étudiant saura décider

Une équipe veut prévoir les pannes de ses pompes, contrôler les pièces et confier des demandes de maintenance à un assistant. L’étudiant doit pouvoir expliquer une décision passée, construire une version fiable, autoriser ou arrêter sa mise en service et choisir une correction quand les résultats se dégradent. Dans chaque cas, il doit pouvoir montrer les données qui justifient son choix et dire ce qui reste incertain.

Les prérequis sont la classification binaire et le principe de la génération augmentée par recherche (RAG). Les cours [Intégrer un LLM à une application](../../../contenu/superieur/data-sciences/integrer-un-llm/lecon.yaml) et [Brancher des outils métier à un agent](../../../contenu/superieur/data-sciences/integrer-des-outils/lecon.yaml) introduisent le rejeu hors ligne, l’idempotence et les traces. Les exemples chiffrés du parcours sont fictifs.

## Où en est la rédaction ?

Le [parcours en français](https://seedwy.com/cours/parcours/mlops/) et [sa version anglaise](https://seedwy.com/cours/en/parcours/mlops/) présentent les fiches rédigées.

**Travaux pratiques.** La fin des quinze cours ne déclenche aucune création de TP. Astra peut proposer un support existant. Astra doit obtenir l’autorisation explicite de l’auteur avant de créer un TP, y compris par adaptation ([règle commune](../../../AGENTS.md#6-écrire-une-leçon)).

- **Les quinze cours sont rédigés en français et en anglais.** Chaque version du parcours compte 69 chapitres, 245 cartes illustrées et 147 questions avec leur corrigé. Les numéros du plan et les étapes du parcours correspondent désormais.
- **La validation de l’auteur reste ouverte.** Les fiches sont accessibles au statut de brouillon. La relecture éditoriale croisée a porté sur les deux langues, les cas chiffrés et les visuels. Un essai avec des étudiants reste à faire.

## Comment suivre les quatre blocs ?

| Cours | Question à résoudre | Élément à montrer pour justifier la décision |
| --- | --- | --- |
| 1 à 4 | Pourquoi le système a-t-il pris cette décision ? | Relier la pièce, le passage du manuel ou la réservation à la version et à son effet réel. |
| 5 à 9 | Le modèle livré est-il celui que l’équipe a évalué ? | Suivre P17 des mesures disponibles à 8 h jusqu’au score fourni par la version livrée. |
| 10 à 13 | Quand faut-il intervenir sur le service ? | Confronter délais, coût, erreurs et capacité de l’atelier sur les mêmes observations. |
| 14 et 15 | Qui peut remettre le système en service ? | Vérifier les droits après le retour arrière, les écritures métier, les ressources et les autorisations. |

## Bloc 1 · Comprendre les décisions du système (1 à 4)

### 1. [Décider si on déploie un classifieur](../../../contenu/superieur/data-sciences/deployer-un-classifieur/lecon.yaml)

**Cas.** Sur 1 000 rondelles, B trie correctement 45 pièces de plus que A. Pourtant, l’atelier perd 45 unités supplémentaires.

**Décision.** Faut-il remplacer A, modifier le seuil de B ou conserver le tri actuel ?

**Preuve de compréhension.** Suivre une pièce du score à l’inspection. Reconstruire la matrice de confusion et montrer comment 55 unités économisées sur les fausses alertes et 100 unités perdues sur les fissures manquées donnent 45 unités de surcoût. Examiner l’incertitude par lot, vérifier le nouveau seuil sur des lots réservés et justifier le retour à A si le tri arrive trop tard.

### 2. [Diagnostiquer un assistant RAG](../../../contenu/superieur/data-sciences/diagnostiquer-un-assistant-rag/lecon.yaml)

**Cas.** Deux réponses envoient la technicienne vers la mauvaise file. Dans un cas, la procédure arrive trop bas dans le classement. Dans l’autre, le modèle reçoit la bonne règle et la contredit.

**Décision.** Quelle étape corriger et quand autoriser de nouveau l’assistant à enregistrer des tickets ?

**Preuve de compréhension.** Comparer les passages trouvés au texte effectivement transmis, repérer une phrase tronquée et isoler la cause par rejeu. Vérifier les six cas de non-régression jusque dans le registre, y compris après une perte de confirmation.

### 3. [Retrouver la version qui a produit une décision](../../../contenu/superieur/data-sciences/retrouver-la-version-d-une-decision/lecon.yaml)

**Cas.** À 9 h et à 14 h, la photo 84 obtient le même score de 0,62. Seule la deuxième analyse déclenche une inspection. Un ticket suit, lui, une ancienne procédure.

**Décision.** Quel changement explique chaque résultat et jusqu’où les journaux permettent-ils de conclure ?

**Preuve de compréhension.** Retrouver par requête les seuils de 0,70 et 0,55, puis vérifier le prétraitement, les poids et les données d’apprentissage. Pour le ticket, retrouver le corpus, l’index, la consigne et le contrat de l’outil. Distinguer une version attestée par la trace d’une hypothèse testée après coup.

### 4. [Évaluer un assistant aux réponses variables](../../../contenu/superieur/data-sciences/evaluer-un-assistant-aux-reponses-variables/lecon.yaml)

**Cas.** L’assistant confirme le déplacement d’une réservation. Après une coupure, le registre contient parfois deux réservations actives.

**Décision.** Quels contrôles automatiser et quelles modifications laisser sous contrôle humain ?

**Preuve de compréhension.** Distinguer la date transmise, le sens du message et l’état final du registre. Examiner les désaccords du juge automatique avec les lecteurs sur des cas réservés. Expliquer comment chacun des trois scénarios réussit au moins une fois alors qu’un seul réussit à chaque essai.

## Bloc 2 · Industrialiser la fabrication du modèle (5 à 9)

### 5. [Pourquoi mon modèle connaît-il l’avenir ?](../../../contenu/superieur/data-sciences/pourquoi-mon-modele-connait-il-l-avenir/lecon.yaml)

**Cas.** À 8 h, l’atelier prévoit si une pompe tombera en panne dans les 24 heures. L’historique contient une mesure prise avant 8 h que le service n’a reçue qu’après 8 h.

**Décision.** Quelles données peut-on utiliser pour reconstruire la prédiction de 8 h et à partir de quand connaît-on son résultat ?

**Preuve de compréhension.** Placer la mesure, sa réception et la prédiction sur une frise. Écarter la mesure tardive des entrées de 8 h. Attendre les 24 heures de suivi puis les deux heures de vérification du registre. Expliquer pourquoi le rejeu fautif retrouve 18 pannes sur 20 alors que le service n’en signale que 12. À chaque date d’entraînement, retenir seulement les étiquettes déjà connues, valider sur une période ultérieure et réserver la dernière période au test.

### 6. [Produire les mêmes variables à l’entraînement et en production](../../../contenu/superieur/data-sciences/variables-entrainement-production/lecon.yaml)

**Cas.** Pour la même pompe à 8 h, les deux calculs disposent des mêmes relevés. Le programme d’entraînement ignore une mesure manquante. Le service la remplace par zéro.

**Décision.** Pourquoi l’alerte sur P17 disparaît-elle et quelles vérifications permettent de reprendre les propositions en parallèle de la tournée ?

**Preuve de compréhension.** Retrouver 7,5 mm/s avec deux relevés de 6 et 9, puis 5 mm/s si le capteur a réellement mesuré zéro au troisième relevé. Écarter un doublon et une ligne de la veille. Détecter la permutation entre P17 et P22 malgré un nombre d’alertes inchangé. Sur 200 nouvelles décisions, expliquer ce que prouvent les 192 moyennes et les huit contrôles manuels concordants. Il manque encore les pannes confirmées pour comparer les modèles.

### 7. [Reproduire et comparer des entraînements](../../../contenu/superieur/data-sciences/reproduire-comparer-entrainements/lecon.yaml)

**Cas.** Deux entraînements du modèle de panne donnent des rappels différents. L’équipe a changé à la fois la méthode d’apprentissage et les semaines de validation.

**Décision.** Peut-on attribuer le gain à la nouvelle méthode ?

**Preuve de compréhension.** Retrouver les données, le code, l’environnement et les paramètres de chaque essai. Comparer les méthodes sur les mêmes périodes et répéter les entraînements avec plusieurs graines aléatoires. Décomposer les 30 points annoncés en 25 points entre semaines et 5 entre méthodes. Sur les données corrigées, les gains des trois paires valent 5, 0 et 10 points. Vérifier la capacité de 50 inspections et réserver une nouvelle semaine au test.

### 8. [Automatiser la fabrication d’un modèle](../../../contenu/superieur/data-sciences/automatiser-fabrication-modele/lecon.yaml)

**Cas.** Chaque semaine, une chaîne contrôle les relevés, calcule les variables, entraîne le modèle et l’évalue. L’évaluation échoue après l’enregistrement des poids.

**Décision.** Quelles étapes relancer et à quelles conditions réutiliser les résultats déjà produits ?

**Preuve de compréhension.** Dessiner les dépendances entre étapes. Reprendre à l’évaluation si les poids sont intacts et les entrées inchangées. Si les relevés ont été corrigés, indiquer les résultats à recalculer. Justifier la reprise en cinq minutes au lieu de cinquante et vérifier que le registre ne contient qu’une fiche pour B9 après une perte de confirmation.

### 9. [Livrer un modèle avec la CI/CD](../../../contenu/superieur/data-sciences/livrer-modele-ci-cd/lecon.yaml)

**Cas.** Les tests du code passent. En préproduction, le service charge pourtant un prétraitement différent de celui qui a servi à valider le modèle.

**Décision.** Quels contrôles de l’intégration continue et de la livraison continue (CI/CD) doivent bloquer le passage en production ?

**Preuve de compréhension.** Repérer la différence entre le manifeste et les fichiers chargés. Pour la même entrée de P17, B9 donne 0,42 avec le mauvais prétraitement et 0,63 avec celui qui a été validé. Le seuil vaut 0,60. Montrer par les empreintes des fichiers que le modèle et son prétraitement passent ensemble de la préproduction à la production, sans nouvel entraînement.

## Bloc 3 · Exploiter le système dans la durée (10 à 13)

### 10. [Servir et dimensionner avec Hugging Face](../../../contenu/superieur/data-sciences/servir-et-dimensionner-avec-hugging-face/lecon.yaml)

**Cas.** L’équipe veut résumer 2 400 tickets avant 3 h. En journée, les utilisateurs attendent les premiers mots de leur résumé en deux secondes.

**Décision.** Quand choisir un traitement par lot avec Jobs, une API fournisseur ou un point de terminaison dédié ?

**Preuve de compréhension.** Fixer la révision du Hub, retrouver les dix minutes de marge après le premier passage et expliquer pourquoi garder la machine active. Pour la pointe de journée, comparer délai avant le premier token, débit et coût par résumé utilisable sous la même charge. Croiser les résultats par ticket pour compter ceux qui satisfont les deux objectifs.

### 11. [Déployer, observer et revenir en arrière](../../../contenu/superieur/data-sciences/deployer-observer-et-revenir-en-arriere/lecon.yaml)

**Cas.** La version B compte cinq confirmations tardives sur 50 demandes, contre neuf sur 450 pour A. La demande R17 a créé deux ordres de travail.

**Décision.** Quand interrompre le déploiement progressif et quelles vérifications permettent de déclarer le service rétabli ?

**Preuve de compréhension.** Définir le groupe témoin, la durée et les critères d’arrêt. Calculer l’écart de huit points, retrouver les deux appels de R17 et contrôler l’annulation du second ordre. Distinguer les deux fenêtres de rétablissement du verdict de l’atelier attendu le lendemain.

### 12. [Détecter et comprendre les dérives](../../../contenu/superieur/data-sciences/detecter-comprendre-derives/lecon.yaml)

**Cas.** Le taux d’alerte sur les rondelles baisse. L’atelier inspecte toutes les alertes et y trouve 100 fissures. Parmi les 10 000 pièces libérées, il en contrôle 1 000 au hasard et trouve deux fissures.

**Décision.** Le rappel atteint-il encore les 85 % exigés ? Faut-il élargir l’audit ou intervenir sur le service ?

**Preuve de compréhension.** Estimer 20 fissures manquées, donc un rappel de 100 ÷ 120, soit environ 83 %. Expliquer pourquoi l’intervalle de confiance à 95 % du rappel, d’environ 59 à 97 %, ne permet pas de trancher. Revenir aux 22 fissures manquées une fois le contrôle exhaustif achevé. Comparer les périodes à suivi égal et vérifier successivement la collecte, la composition des lots et les erreurs par sous-groupe avant d’attribuer la baisse au modèle.

### 13. [Décider quand et comment réentraîner](../../../contenu/superieur/data-sciences/decider-quand-reentrainer/lecon.yaml)

**Cas.** Une fois la collecte vérifiée, l’audit élargi confirme une hausse des erreurs sur les lots de nuit. Les nouvelles pièces sont mieux représentées dans les données récentes.

**Décision.** Garder le modèle, modifier son seuil ou le réentraîner ? Sur quelle période et avec quelles étiquettes ?

**Preuve de compréhension.** Régler le seuil et réentraîner le modèle sur des périodes antérieures au test. Comparer les trois versions sur les mêmes lots ultérieurs, encore jamais utilisés. Vérifier séparément le rappel de jour et de nuit, la charge d’inspection et le coût. Refuser une économie de 188 unités si le rappel de jour tombe à 82 % pour un minimum de 85 %. Justifier un nouveau test pour une combinaison choisie après lecture des résultats.

## Bloc 4 · Maintenir et gouverner (14 et 15)

### 14. [Maintenir un système LLM en production](../../../contenu/superieur/data-sciences/maintenir-systeme-llm/lecon.yaml)

**Cas.** L’assistant de maintenance change de modèle de représentation des textes. Pendant la reconstruction de l’index, une procédure est retirée et une équipe perd un droit d’accès.

**Décision.** Quand basculer vers le nouvel index et comment revenir à l’ancien sans rétablir les accès révoqués ?

**Preuve de compréhension.** Comparer les deux couples encodeur et index sur les mêmes demandes. Expliquer pourquoi le passage de 32 à 37 bons résultats sur 40 permet un pilote et pourquoi quatre réponses tardives sur 50 l’arrêtent. Vérifier les mises à jour intervenues pendant la migration et tester le retrait jusque dans les réponses en cache, avant et après le retour arrière. Transformer une trace d’incident expurgée en cas de non-régression et garder des cas indépendants pour évaluer la correction.

### 15. [Architecture et gouvernance d’une plateforme MLOps](../../../contenu/superieur/data-sciences/architecture-gouvernance-mlops/lecon.yaml)

**Cas.** L’atelier veut partager une plateforme entre le contrôle des pièces, la prédiction de panne et l’assistant. Les équipes ont des budgets et des droits d’accès différents.

**Décision.** Quels services mutualiser, quelles données isoler et qui peut autoriser, suspendre ou retirer une version ?

**Preuve de compréhension.** Tracer sur un schéma le chemin d’une prédiction et celui d’un appel d’outil, des données jusqu’au journal de décision. Pour chaque accès sensible, identifier qui l’autorise et comment vérifier un refus. Répartir les 600 € communs et expliquer le dépassement de 20 € de Maintenance malgré un budget global suffisant. Pour la demande R52, identifier les responsables de l’arrêt, du rapprochement des ordres et de la reprise.

## Fabriquer et vérifier les fiches

Le 12 décembre 2026, les six brouillons initiaux (cours 1 à 4, 10 et 11) ont été relus dans l’ordre, développements repliés. Les corrections relient chaque décision à une preuve observable, du coût par lot jusqu’à la consultation du registre après une bascule. Les versions française et anglaise suivent les mêmes cas.

- Partir d’une décision métier et de deux observations qui semblent se contredire. Dessiner le mécanisme avec les valeurs avant de rédiger la carte.
- Afficher la notion et son application sur la carte. Garder visibles les hypothèses nécessaires au raisonnement. Réserver les variantes et calculs détaillés à l’approfondissement.
- Garder les mêmes repères dans la vue d’ensemble et les détails. Traduire les textes et les alternatives. Vérifier les schémas à 390 et 1 280 pixels.
- Faire contrôler calculs, causalité, versions françaises et anglaises, images et sources par un second lecteur. La validation éditoriale de l’auteur fait passer les leçons du brouillon à la publication.

## Références de conception

Chaque fiche indique ses propres sources. Les documents suivants expliquent les choix du parcours.

- Répétitions et sélection d’un candidat — [Bouthillier et al., Accounting for Variance in Machine Learning Benchmarks](https://arxiv.org/abs/2103.03098) et [suivi des expériences dans MLflow](https://mlflow.org/docs/latest/ml/tracking/).
- Reprise et livraison — [réutilisation des tâches dans Kubeflow](https://www.kubeflow.org/docs/components/pipelines/user-guides/core-functions/caching/) et [empreintes de conteneurs](https://docs.docker.com/dhi/core-concepts/digests/).
- Échantillonnage, droits et coûts — [loi hypergéométrique](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.hypergeom.html), [isolation des équipes dans Kubernetes](https://kubernetes.io/docs/concepts/security/multi-tenancy/) et [répartition des coûts, FinOps Foundation](https://www.finops.org/framework/capabilities/allocation/).

- Exploitation et mises à jour successives sous charge — [Machine Learning in Production, Carnegie Mellon, printemps 2026](https://github.com/mlip-cmu/s2026) et [objectifs pédagogiques](https://github.com/mlip-cmu/s2026/blob/main/learning_goals.md).
- Disponibilité des relevés et fuite temporelle — [Microsoft Learn, jointure à date et délai de publication](https://learn.microsoft.com/en-us/azure/machine-learning/offline-retrieval-point-in-time-join-concepts?view=azureml-api-2) et [précautions de scikit-learn](https://scikit-learn.org/stable/common_pitfalls.html).
- Validation dans le temps, comparaison des variables et pondération d’un échantillon — [Découpage temporel avec scikit-learn](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html) et [Rules of Machine Learning, règles 29, 30 et 37](https://developers.google.com/machine-learning/guides/rules-of-ml).
- Calcul historique et lecture en ligne — [Historique dans Feast](https://docs.feast.dev/getting-started/components/offline-store), [dernière valeur publiée](https://docs.feast.dev/getting-started/components/online-store) et [traitement des absences dans pandas](https://pandas.pydata.org/docs/reference/api/pandas.Series.mean.html).
- Automatisation de l’entraînement et de la livraison — [Architecture MLOps et CI/CD, Google Cloud](https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning).
- Profilage et mesure — [Stanford CS336, printemps 2026](https://cs336.stanford.edu/) et [métriques de service vLLM](https://docs.vllm.ai/en/stable/benchmarking/cli/).
- Répétitions, traces et état final — [Anthropic, janvier 2026](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) et [bruit d’infrastructure, février 2026](https://www.anthropic.com/research/infrastructure-noise).
- Désaccords entre juge automatique et références humaines — [Husain et Shankar, septembre 2026](https://hamel.dev/blog/posts/evals-faq/what-should-i-do-when-i-cant-get-my-llm-judge-to-agree-with-human-reviewers.html).
- Calcul distant et exploitation — [Hugging Face Jobs](https://huggingface.co/docs/huggingface_hub/guides/jobs), [Inference Endpoints](https://huggingface.co/docs/inference-endpoints/index) et [Inference Providers](https://huggingface.co/docs/inference-providers/index). Revérifier les offres et les commandes lors de la préparation de chaque leçon.
- Maintenance d’un assistant — [Jeux d’évaluation construits à partir des traces, MLflow](https://mlflow.org/docs/latest/genai/datasets/) et [migration d’un modèle de plongement, Qdrant](https://qdrant.tech/documentation/tutorials-operations/embedding-model-migration/).
