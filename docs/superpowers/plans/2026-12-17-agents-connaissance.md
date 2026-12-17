# Plan — Construire des agents spécialisés dans la connaissance

> **Pour les agents qui exécutent :** suivre ce plan tâche par tâche (superpowers:executing-plans ou
> subagent-driven-development). Cases `- [ ]` pour le suivi.

**But :** publier en brouillon, en français puis en anglais, la leçon « Construire des agents spécialisés
dans la connaissance », avec un schéma SVG par carte et tout le code dans le « en savoir plus ».

**Conception :** [2026-12-17-agents-connaissance-design.md](../specs/2026-12-17-agents-connaissance-design.md),
à lire en entier avant de commencer. Source : `sources/cours/agents-connaissance/brouillon-A4.pdf`.

**Outils :** leçon YAML (`src/lecon/schema.ts`), `scripts/svg-en-webp.mjs` (déjà dans le dépôt),
`pnpm valider`, Playwright pour les captures.

## Contraintes globales

- Dossier `contenu/superieur/data-sciences/agents-specialises-dans-la-connaissance/`, `ordre: 27`,
  `statut: brouillon`, `sujets: [llm]`, `matiereLibelle: Science des données`.
- Aucun code ni formule dans le texte visible d’une carte : seulement dans `enSavoirPlus`, en lignes plates
  `= …`, au plus quatre lignes par carte.
- Chaque nom d’API, chaque formule et chaque référence vient de la fiche de faits (tâche 1) ; ce qui est
  introuvable est retiré.
- Chaque chiffre du fil rouge vient du calcul de la tâche 2 ; les faits communs de l’incident (v2.14,
  14 h 02, 412 lignes, 30 s, R1 à R3, pool de 20 à 5) ne changent pas.
- Schémas : viewBox 800 × 600, fond blanc opaque, anglais en minuscules, police ≥ 28, dix libellés au plus,
  couleurs #174a66, #0f6b5c, #edf2f4, #c8612b ; tout le texte repris dans l’`alt`.
- Commits : chemins explicites (jamais `git add -A` : d’autres sessions ont des fichiers non commités), pas
  de ligne `Co-Authored-By`. Le crochet pre-commit appelle `node` : mettre le dossier de node (fnm) dans le
  `PATH` du shell si besoin.

## Points à surveiller à la relecture

- Une carte où il faut ouvrir le « en savoir plus » pour comprendre la notion (le texte visible doit
  suffire).
- Un chiffre recopié qui ne correspond plus au calcul (idf arrondi, rang, MRR), ou un même chiffre différent
  d’une carte à l’autre.
- Un schéma dont les flèches disent autre chose que le texte (sens des relations du graphe de preuves, ordre
  des filtres).
- Une affirmation causale (« le pool a causé les 504 ») présentée comme un fait cité, alors que le cours
  apprend à la séparer.
- Un texte de schéma illisible à 390 px.

---

### Tâche 1 : fiche de faits

**Fichier :** créer `docs/recherche/2026-12-17-agents-connaissance-faits.md`.

- [ ] Pour chaque élément de la liste « Vérification et langues » de la conception, noter le nom exact, une
  phrase et l’URL officielle consultée (date du jour). Vérifier en particulier la formule d’idf lissée de
  scikit-learn (`idf(t) = ln((1 + n) / (1 + df(t))) + 1`), la constante 60 de RRF, la définition de Hit@k et
  de MRR, les modes local et global de GraphRAG et les noms des mémoires dans LangGraph et LangChain.
- [ ] Lister à part les noms du brouillon introuvables ou périmés, marqués « retirés ».
- [ ] Commit : « Rassembler les faits du cours sur les agents de connaissance ».

### Tâche 2 : dossier fictif et chiffres

**Fichiers :** script jetable dans le dossier temporaire de la session (hors dépôt) ; résultats recopiés dans
`docs/recherche/2026-12-17-agents-connaissance-faits.md`, section « Chiffres du fil rouge ».

- [ ] Fixer les textes exacts des huit documents (tableau de la conception), de la requête « pool
  connexions », de la question sans mot commun et des six questions d’évaluation avec leur source attendue
  (au moins une question manquée par les trois méthodes, comme dans le brouillon).
- [ ] Écrire le script : normalisation (minuscules, sans accents, numéros de version gardés), filtres de
  version et de droits, termes communs, df, idf lissé, TF-IDF, cosinus (score nul pour une requête vide), RRF
  (k = 60) sur les deux listes lexicales, règle de reclassement, relance unique, Hit@2, MRR.
- [ ] Vérifier dans la sortie : 8 → 6 documents ; essai A vide sur la question sans mot commun ; essai B
  avec N14 en tête ; N14 retirée → « inconnu » ; un exemple de score RRF calculé à la main identique.
- [ ] Recopier les chiffres et la sortie brute dans la fiche de faits. Commit avec la tâche 1 ou à part.

### Tâche 3 : leçon française, chapitres 1 à 3 (bases)

**Fichier :** créer `contenu/superieur/data-sciences/agents-specialises-dans-la-connaissance/lecon.yaml`.
Modèle de structure : `contenu/superieur/data-sciences/concevoir-des-systemes-multi-agents/lecon.yaml` s’il
existe, sinon une autre leçon du supérieur et `docs/recettes/creer-une-lecon.md`.

- [ ] En-tête, introduction visible (ticket, question du pool, prérequis, ce que le lecteur saura faire),
  sources (brouillon puis URL de la fiche de faits).
- [ ] Chapitres 1 « Chercher avant de répondre », 2 « Préparer et filtrer », 3 « Classer les passages », selon
  la conception : introduction, cartes (une notion, un mot-clé en minuscules), `mosaique`, une panne et son
  diagnostic, un exercice vérifiable, questions qui peuvent tomber. Chaque carte pointe vers
  `NN-mot.webp` (numérotation continue sur toute la leçon). Renvois d’une phrase vers `nlp-rag`,
  `retrouver-la-preuve`, `diagnostiquer-un-assistant-rag`.
- [ ] `pnpm valider` : seules les images manquantes peuvent être signalées à ce stade.

### Tâche 4 : leçon française, chapitres 4 à 7 (décisions de l’agent)

- [ ] Chapitres 4 « Décider de relancer », 5 « Citer et relier », 6 « Mémoire », 7 « Mesurer et défendre »,
  même gabarit. Exercice final : la grille sur dix points avec sa liste de contrôle ; exercice corrigé
  8/10 et 1/5.
- [ ] Exercices interactifs là où la conception les suggère (idf, RRF, MRR, filtres, affirmation non
  soutenue), trois à six items, un indice chacun.
- [ ] Relire tout le fichier : aucun code hors `enSavoirPlus`, chiffres identiques à la tâche 2.

### Tâche 5 : schémas

**Fichiers :** `…/schemas/NN-mot.svg` (un par carte), puis `…/NN-mot.webp` générés.

- [ ] Dessiner les SVG chapitre par chapitre, dans le cadre des contraintes globales.
- [ ] `node scripts/svg-en-webp.mjs contenu/superieur/data-sciences/agents-specialises-dans-la-connaissance`
  → aucun défaut, un WebP par SVG.
- [ ] Regarder chaque WebP (outil Read) : texte exact, flèches justes, lisible réduit. Corriger et
  reconvertir.
- [ ] `pnpm valider` sans erreur. Commit leçon et schémas : « Écrire le cours sur les agents spécialisés dans
  la connaissance ».

### Tâche 6 : relecture distincte

- [ ] Un agent distinct relit : faits contre la fiche, chiffres rejoués avec le script, langue, règle « pas de
  code avant le en savoir plus », chaque schéma contre son `alt` et son texte.
- [ ] Corriger, puis appliquer le skill « Relire pour comprendre ». Commit des corrections.

### Tâche 7 : contrôles et publication

- [ ] `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e` : tout vert.
- [ ] Captures Playwright à 390 et 1280 px de la page (`pnpm apercu`), regardées.
- [ ] Contrôle vie privée (rien sur l’auteur ou sa famille), commit, push sur `main`, `gh run list` vert.

### Tâche 8 : traduction anglaise

**Fichier :** `…/lecon.en.yaml`, mêmes images.

- [ ] Traduction complète (titre « Building knowledge-specialised agents »), vérifiée par un agent distinct.
- [ ] Contrôles de la tâche 7, commit, push.

### Tâche 9 : coordination

- [ ] Vérifier l’ordre 23 à 27 avec les cours jumeaux et le décalage unique des leçons suivantes (le faire si
  ce cours est le dernier commité).
- [ ] Exception SVG à AGENTS.md § 7 : la noter dans TODO.md si AGENTS.md ne la porte pas encore. Commit, push.
