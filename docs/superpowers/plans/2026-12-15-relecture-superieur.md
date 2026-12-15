# Relecture et correction des cours du supérieur

Demande de l’auteur du 15 décembre 2026 : corriger tous les cours du supérieur.
Méthode : [Relire pour comprendre](../../../.agents/skills/relire-pour-comprendre/SKILL.md), sur le modèle de la
[relecture pilote des dérives](../../relectures/2026-12-14-detecter-comprendre-derives.md).
Le cours « Détecter et comprendre les dérives » est hors de ce plan, car le pilote le traite.

## Ce qu’on corrige

- **Exactitude** : refaire chaque calcul, vérifier chaque affirmation technique, chaque formule et chaque unité.
- **Compréhension** : contexte manquant, terme employé avant d’être défini, enjeu qui arrive trop tard,
  question posée sans réponse, objet qui change de nom entre le texte, le schéma et la consigne.
- **Langue** : orthographe, grammaire, phrases ambiguës, en français comme en anglais.
- **Alignement** : la traduction garde les mêmes chapitres, les mêmes cartes et le même niveau de détail.

## Ce qu’on ne change pas

Le niveau attendu, les hypothèses, les notations, les démonstrations, les exemples chiffrés justes et la voix
de l’auteur. On ne crée ni cours, ni chapitre, ni TP, ni image. Une image fausse est signalée dans le compte
rendu du lot, avec la commande à donner à Codex. Le `statut` ne change pas.

## Circuit

Pour chaque lot, un agent relit et corrige le cours dans les deux langues. Il consigne ses relectures dans
`docs/relectures/2026-12-15-<lot>.md`. Un **agent distinct** vérifie ensuite chaque modification. On lance les
contrôles du § 9 d’AGENTS.md avant de commiter le lot.

## Lots

- [x] A — MLOps 1 : architecture-gouvernance-mlops, automatiser-fabrication-modele, decider-quand-reentrainer, deployer-un-classifieur
- [x] B — MLOps 2 : livrer-modele-ci-cd, pourquoi-mon-modele-connait-il-l-avenir, reproduire-comparer-entrainements, variables-entrainement-production
- [x] C — LLMOps : deployer-observer-et-revenir-en-arriere, diagnostiquer-un-assistant-rag, maintenir-systeme-llm, retrouver-la-version-d-une-decision, servir-et-dimensionner-avec-hugging-face, evaluer-un-assistant-aux-reponses-variables
- [x] D — Études de cas LLM : engager-deux-equipes-sur-un-service, evaluer-la-fiabilite-des-ecritures-d-un-agent, evaluer-un-agent-avant-deploiement, integrer-des-outils, integrer-un-llm, prouver-le-retablissement-du-service, retrouver-la-preuve
- [x] E — NLP 1 : nlp-domains, nlp-words-to-numbers, nlp-text-analysis, nlp-architectures
- [x] F — NLP 2 : nlp-llm-agents, nlp-rag, nlp-real-project
- [x] G — Vision : les douze leçons vision-* et controle-visuel-incremental
- [x] H — Vision Transformers : vit-attention, vit-transformer-block, vit-vision-transformer, vit-after-vit
- [x] I — Métriques des systèmes ML et IA, introduction et chapitres 1 à 5
- [x] J — Métriques des systèmes ML et IA, chapitres 6 à 12
- [x] K — Métriques des systèmes ML et IA, chapitres 13 à 21

Les lots I, J et K portent sur le même fichier : ils passent l’un après l’autre.
