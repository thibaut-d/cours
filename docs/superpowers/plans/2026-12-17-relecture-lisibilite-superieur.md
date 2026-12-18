# Seconde relecture des cours du supérieur : lisibilité

Demande de l’auteur du 17 décembre 2026 : relire tous les cours du supérieur et s’assurer qu’ils sont lisibles.

## Pourquoi une seconde passe

La première passe du 15 décembre ([plan](2026-12-15-relecture-superieur.md)) a surtout vérifié les calculs, les
noms et l’alignement des deux langues. Sur « Décider quand réentraîner », elle avait corrigé deux points. La
relecture approfondie du 16 décembre en a trouvé sept autres, qui gênaient vraiment la compréhension
([compte rendu](../../relectures/2026-12-15-decider-quand-reentrainer.md)). Cette seconde passe lit donc chaque
cours **comme un étudiant qui le découvre**, avec la méthode
[Relire pour comprendre](../../../.agents/skills/relire-pour-comprendre/SKILL.md).

Les leçons 41 (`detecter-comprendre-derives`) et 42 (`decider-quand-reentrainer`) sont déjà relues ainsi : elles
sont hors de ce plan.

## Ce qu’on cherche

Les défauts relevés sur les leçons 41 et 42 :

- un repère (seuil, exigence, point de comparaison) donné après qu’on en a besoin ;
- une question d’ouverture jamais tranchée ;
- une cause ou un fait décisif qui surgit en fin de cours ;
- une carte placée avant la question à laquelle elle répond ;
- un objet qui change de nom, ou un mot qui a deux sens (« équipe » pour l’horaire et pour les personnes) ;
- des objets (versions, modèles, lots) employés avant d’être annoncés ;
- une phrase ambiguë ou un pronom qui peut renvoyer à deux choses ;
- un chiffre dont l’origine n’est pas dite, ou un écart entre deux chiffres qui n’est pas expliqué.

## Ce qu’on ne change pas

Le niveau, les hypothèses, les notations, les démonstrations, les exemples chiffrés justes et la voix de
l’auteur. On ne crée ni cours, ni chapitre, ni TP, ni image. On corrige d’abord en déplaçant ou en ajoutant une
phrase, rarement en réécrivant une carte entière. Une image fausse est signalée, pas refaite. Le `statut` ne
change pas. Un point qui demande une décision de l’auteur va dans le compte rendu, sans corriger.

## Circuit

Un agent par lot relit et corrige, en français puis en anglais, et écrit
`docs/relectures/2026-12-17-lisibilite-<lot>.md`. Un agent distinct relit ensuite le diff du lot. Claude lance
les contrôles du § 9 d’AGENTS.md, commite et publie.

## Lots

- [x] 1 — MLOps : deployer-un-classifieur, pourquoi-mon-modele-connait-il-l-avenir, variables-entrainement-production, reproduire-comparer-entrainements
- [x] 2 — MLOps : automatiser-fabrication-modele, livrer-modele-ci-cd, architecture-gouvernance-mlops
- [x] 3 — LLMOps : diagnostiquer-un-assistant-rag, retrouver-la-version-d-une-decision, evaluer-un-assistant-aux-reponses-variables
- [x] 4 — LLMOps : servir-et-dimensionner-avec-hugging-face, deployer-observer-et-revenir-en-arriere, maintenir-systeme-llm
- [x] 5 — Études de cas LLM : integrer-un-llm, retrouver-la-preuve, integrer-des-outils, prouver-le-retablissement-du-service, engager-deux-equipes-sur-un-service, evaluer-un-agent-avant-deploiement, evaluer-la-fiabilite-des-ecritures-d-un-agent
- [x] 6 — NLP : nlp-domains, nlp-words-to-numbers, nlp-text-analysis, nlp-architectures
- [x] 7 — NLP : nlp-llm-agents, nlp-rag, nlp-real-project
- [x] 8 — Vision : vision-predictions, vision-annotations, vision-formation-image, vision-convolutions, vision-architecture-cnn, vision-transfert
- [x] 9 — Vision : vision-generation-restauration, vision-detection-segmentation, vision-evaluation, vision-suivi-video, vision-camera-carte, vision-profondeur-3d, controle-visuel-incremental
- [x] 10 — Vision Transformers : vit-attention, vit-transformer-block, vit-vision-transformer, vit-after-vit
- [x] 11 — Métriques des systèmes ML et IA, introduction et chapitres 1 à 5
- [x] 12 — Métriques, chapitres 6 à 12
- [x] 13 — Métriques, chapitres 13 à 21

Les lots 11, 12 et 13 portent sur le même fichier : ils passent l’un après l’autre.

## Leçons ajoutées le 17 décembre (relecture du 18 décembre)

Cinq leçons sur les agents, créées après le lancement de ce plan, n'ont eu qu'une relecture générale. Elles passent
par la même méthode. « Construire des agents avec LangGraph » et « Automatiser des tâches avec Claude Agent SDK »
ont déjà leur compte rendu « Relire pour comprendre » : elles servent seulement de référence pour le fil rouge
commun (l'incident 504).

- [x] 14 — concevoir-des-outils-mcp
- [x] 15 — concevoir-des-systemes-multi-agents
- [x] 16 — agents-specialises-dans-la-connaissance
- [x] 17 — evaluer-et-superviser-des-agents-ia
- [x] 18 — industrialiser-des-systemes-agentiques
