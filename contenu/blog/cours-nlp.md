---
titre: 'Un cours d’introduction au NLP'
date: 2026-12-06
extrait: >-
  Un cours de niveau master sur le traitement automatique des langues : représenter un texte, l’analyser,
  comprendre les architectures, puis les LLM, les agents et le RAG, jusqu’à un projet réel.
categorie: cours-et-manifestes
etiquettes: [NLP, LLM, RAG, Agents]
image: ./cours-nlp/couverture.webp
auteur: Thibaut Deveraux
telechargements:
  - libelle: Diaporama du cours
    format: pptx
    href: https://docs.google.com/presentation/d/1Bgj5igg7vZtmeYpnxDlGe4YxSZARnCM1/edit?usp=drive_link&rtpof=true&sd=true
---

Ce cours présente le traitement automatique des langues (NLP, pour Natural Language Processing) à des
étudiants de master qui ont déjà des bases en data science. Il ne cherche pas à faire des spécialistes : il
donne une carte des concepts, pour savoir quel outil choisir et comment le juger le jour où un projet en a
besoin.

Le diaporama est en anglais, la langue dans laquelle le cours est donné. Il se télécharge ci-dessus, au format
PowerPoint.

## Sept leçons

1. **Le NLP, pour quoi faire ?** Ce que produit un modèle de langue (un score, une catégorie, un texte, un
   vecteur) et les usages les plus courants, de l’analyse de sentiment aux agents.
2. **Des mots aux nombres.** Comment un texte devient des nombres : nettoyage, comptage des mots, puis
   plongements lexicaux (embeddings), de Word2Vec aux tokens de sous-mots.
3. **Analyse de textes.** Comparer des textes, repérer la grammaire, les noms et les relations, construire
   un graphe de connaissances.
4. **Des neurones aux transformers.** Les architectures, du neurone artificiel aux réseaux récurrents, à
   l’attention et aux transformers ; comment un grand modèle de langage est préentraîné puis ajusté.
5. **LLM et agents aujourd’hui.** Tokens et fenêtre de contexte, modèles de raisonnement, hallucinations et
   évaluation ; puis l’appel d’outils, la mémoire, la planification et les garde-fous des agents.
6. **Génération augmentée par la recherche (RAG).** Faire répondre un modèle à partir de ses propres
   documents : la chaîne de recherche, le RAG à base de graphes, et la vérification des réponses.
7. **Un projet réel.** Une application d’aide à la Communication NonViolente, du jeu de données à deux
   modèles, et ce qu’on ferait autrement en 2026.

## La version web

Les leçons sont aussi sur ce site, en fiches illustrées, une idée par carte, en français et en anglais. On
commence par la première : [Le NLP, pour quoi faire ?](/cours/superieur/data-sciences/nlp-domains/)
([version anglaise](/cours/en/superieur/data-sciences/nlp-domains/)).
