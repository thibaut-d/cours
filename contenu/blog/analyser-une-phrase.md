---
titre: 'Faut-il vraiment un LLM pour analyser cette phrase ?'
date: 2026-12-12
extrait: >-
  Pour aider Léa à reformuler une phrase, nous avions le choix entre deux modèles. Le plus précis pesait au moins dix fois plus lourd. Pourquoi avons-nous retenu le plus léger ?
categorie: article
etiquettes: [NLP, LLM, Mobile]
auteur: Thibaut Deveraux
image: ./analyser-une-phrase/couverture.webp
brouillon: false
---

Léa écrit sur son téléphone « Tu étais de mauvaise humeur ». La phrase passe en rouge. L’application lui propose de décrire ce qu’elle a observé. Léa essaie « Ce matin, tu n’as pas répondu à ma question ». Elle garde la main sur ce qu’elle enverra.

C’est la scène que j’utilise dans mon cours pour présenter notre ancienne application d’aide à la communication non violente. L’équipe avait préparé un ensemble de conseils. Pour reconstruire cette application aujourd’hui, on pourrait envoyer chaque phrase à un grand modèle de langage (LLM). Avant de choisir la technologie, je poserais une question à l’équipe. **Sur quelles phrases un modèle plus précis changerait-il réellement le conseil affiché ?**

## Ce que voyait le petit modèle

Notre premier modèle découpait la phrase en mots et en petites suites de mots consécutifs, les **n-grammes**. Dans « de mauvaise humeur », il pouvait ainsi retrouver « mauvaise » et « mauvaise humeur ». À chaque élément de son vocabulaire correspondait une case dans un tableau de nombres. Une phrase courte en remplissait très peu. Ce **sac de mots** gardait un peu de l’ordre des mots dans chaque groupe. À lui seul, il perdait le fil de la phrase entière. [Tutoriel sur le sac de mots en R](https://thibaut-deveraux.medium.com/how-to-create-a-bag-of-words-embedding-in-r-e609095ebf53).

Un petit réseau de neurones lisait ce tableau. Il estimait **un score de non-violence de 0 à 5** et **un type de problème**. Chez Léa, le problème était de prêter une humeur à l’autre. C’est cette catégorie qui permettait de retrouver le conseil sur les faits observables. L’application n’avait aucune raison d’inventer une réponse différente chaque fois qu’elle reconnaissait la même difficulté.

## Quelle précision avait du sens pour Léa ?

Nous avons aussi évalué BERT, un modèle qui tient compte du contexte des mots. Avec le sac de mots, l’erreur moyenne sur le score de non-violence était de **7 %**. Avec BERT, elle descendait à **2 %**. On mesurait la distance entre la note du modèle et la note humaine de référence. C’est ce qu’on appelle une tâche de régression. [La comparaison des deux modèles dans le cours](https://seedwy.com/cours/superieur/data-sciences/nlp-real-project/).

Encore faut-il savoir à quel point cette note de référence est précise. Dans notre projet, quand deux experts notaient la même phrase, l’incertitude d’annotation était de l’ordre de **25 %**. Sur une phrase comme celle de Léa, on pouvait repérer le jugement porté sur l’autre tout en hésitant sur la note à lui donner. Pour lui proposer de revenir aux faits, la précision du petit modèle nous suffisait déjà.

Le sac de mots tenait dans **moins de 100 Mo**. La version de BERT que nous avions évaluée pesait **1 à 2 Go**. Pour cet usage, gagner cinq points sur l’erreur moyenne ne justifiait pas de faire télécharger un modèle aussi lourd. Nous avons choisi le sac de mots pour le téléphone. Le prototype BERT en React Native garde la trace de l’autre piste explorée. [Dépôt du prototype](https://github.com/thibaut-d/Bert-in-React-Native-with-TensorFlow.js).

## Qui paie pour la prochaine phrase ?

Pour Léa, le premier coût arrive avant même d’écrire. Il faut télécharger le modèle embarqué et lui faire une place parmi les photos et les autres applications. Sur un téléphone presque plein, une application légère a plus de chances de trouver sa place. Android documente le frein au téléchargement, particulièrement quand la connexion est lente ou le forfait limité. [Documentation Android sur la taille des applications](https://developer.android.com/topic/performance/reduce-apk-size).

Une fois installé, le petit modèle peut analyser le brouillon en mode avion. Le texte reste sur le téléphone. L’équipe paie le développement et l’entraînement, le téléphone fournit le calcul et l’énergie, et chaque analyse entraîne **zéro dépense d’API**.

Imaginons maintenant que l’application interroge un service distant une fois par phrase. **10 000 utilisateurs × 10 phrases par jour × 30 jours = 3 millions d’analyses par mois.** Pour l’équipe, cela représente trois millions d’appels à financer. Pour Léa, cela veut dire confier à un serveur les mots d’une dispute, y compris ceux qu’elle effacera avant d’envoyer son message.

## Et si le grand modèle travaillait avant l’installation ?

Si je reprenais le projet aujourd’hui, je partirais de phrases écrites et annotées par des personnes. Je réserverais d’abord des phrases d’autres participants pour le test final. Leurs formulations resteraient à l’écart de l’entraînement, des consignes de génération et du réglage des seuils.

À partir des seules phrases d’entraînement, je demanderais à un LLM de pointe de proposer des variantes difficiles. Prenons « Tu étais de mauvaise humeur » et « Tu m’as dit que tu étais de mauvaise humeur ». Le vocabulaire se ressemble. Dans la seconde phrase, Léa rapporte ce que l’autre lui a dit. Si l’on recopie mécaniquement l’étiquette de la première, on apprend au petit modèle à faire précisément l’erreur qu’on voulait corriger.

Des personnes reliraient donc les variantes, corrigeraient les scores et les catégories, puis écarteraient les doublons et les phrases peu naturelles. J’entraînerais le petit modèle avec les exemples retenus. Cette piste s’inspire du principe de génération puis de filtrage étudié dans **Self-Instruct**. Son intérêt pour Léa resterait à vérifier sur le jeu humain indépendant, en comparant les conseils avant et après cet ajout. [Wang et ses collègues, ACL 2023](https://aclanthology.org/2023.acl-long.754/).

<figure>

![Avant installation, l’équipe finance la génération de variantes, la relecture et l’entraînement. Après installation, pour trois millions de phrases par mois, le modèle embarqué calcule sur les téléphones. Une API distante recevrait trois millions d’appels.](./analyser-une-phrase/deux-moments.svg)

<figcaption>Deux moments de dépense dans le scénario proposé. L’équipe peut refaire un lot de données à chaque révision du modèle. L’analyse, elle, se répète à chaque phrase.</figcaption>
</figure>

## Quand je choisirais un LLM

Imaginons que Léa revienne avec une autre demande. « J’ai essayé de décrire les faits. On me répond que j’exagère. Comment reprendre la discussion ? » Si elle veut explorer plusieurs réponses, réagir à une suggestion et se faire aider à trouver ses propres mots, la tâche change. Pour cette conversation ouverte, j’essaierais un modèle génératif capable de suivre l’échange et de proposer des formulations libres.

Même pour choisir un conseil dans une liste, je comprends la tentation du LLM. Pour essayer l’idée, je peux lui donner la liste, quelques exemples et la phrase de Léa. L’équipe peut discuter du conseil à l’écran avant même d’avoir entraîné son propre modèle. Ce temps gagné au démarrage a une vraie valeur.

Une fois l’application installée, qui paie pour cette facilité ? Dans notre scénario, garder le LLM derrière une API revient à financer **trois millions d’appels chaque mois**. Avec le petit modèle, l’équipe prend en charge l’entraînement et les mises à jour. Ensuite, même si Léa réécrit sa phrase dix fois, son téléphone fait les dix calculs sans ajouter une ligne à la facture d’API.

Combien d’électricité pour choisir une étiquette ? Sasha Luccioni et ses collègues ont demandé à plusieurs modèles de classer des critiques de films IMDb selon que l’avis était positif ou négatif. Pour **1 000 avis**, le BERT multilingue de NLP Town, spécialisé dans l’analyse de sentiment, a consommé environ **2,45 Wh** (wattheures), contre **46 Wh** pour le LLM généraliste BLOOMz-7B1. Sur cette tâche et ce matériel, le LLM a donc consommé **environ 19 fois plus d’électricité**. Ces valeurs sont les moyennes de dix essais par modèle pour le traitement des avis, hors chargement du modèle. [Étude FAccT 2024, section 4.2](https://arxiv.org/html/2311.16863v3#S4.SS2) · [Données de consommation par essai](https://huggingface.co/spaces/sasha/CO2_inference/blob/main/data/co2_data.csv).

Léa écrit un message plutôt qu’un avis sur un film, mais l’application doit elle aussi reconnaître une catégorie pour choisir quoi afficher. Pour estimer les émissions liées à ces analyses dans notre application, il faudrait mesurer l’électricité consommée par phrase sur le téléphone et côté serveur, puis tenir compte de l’origine de cette électricité et du nombre de phrases traitées.

Pour Léa, je commencerais donc par une erreur concrète à éviter, comme lui reprocher un jugement alors qu’elle rapporte les paroles de quelqu’un. J’essaierais le petit modèle sur ces phrases et je relirais ses échecs. Si un LLM lui apporte un meilleur conseil, on peut alors poser la question en connaissance de cause. **Ce que Léa y gagne vaut-il le coût et l’énergie supplémentaires à chaque utilisation ?**
