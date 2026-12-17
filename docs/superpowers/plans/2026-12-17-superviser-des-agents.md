# Plan — Évaluer et superviser des agents IA

> **Pour les agents qui exécutent :** suivre ce plan tâche par tâche. Cases `- [ ]` pour le suivi.

**But :** publier en brouillon, en français puis en anglais, la leçon « Évaluer et superviser des agents IA »,
avec un schéma SVG par carte et tout le code dans le « en savoir plus ».

**Conception :** [2026-12-17-superviser-des-agents-design.md](../specs/2026-12-17-superviser-des-agents-design.md),
à lire en entier avant de commencer. Source : `sources/cours/superviser-des-agents/brouillon-A4.pdf`.

## Contraintes globales

- Dossier `contenu/superieur/data-sciences/evaluer-et-superviser-des-agents-ia/`, `ordre: 28`,
  `statut: brouillon`, `sujets: [llm]`, `matiereLibelle: Science des données`.
- Aucun code dans le texte visible d’une carte : seulement dans `enSavoirPlus`, en lignes plates `= …`, au plus
  quatre lignes par carte, noms tirés de la fiche de faits.
- Chiffres du fil rouge : ceux de la conception (40 → 10, 4/6, 3/6, 6/6, 60 spans, 120 ms, 8 → 27 relances).
- Schémas : viewBox 800 × 600, fond blanc opaque, anglais en minuscules, police ≥ 28, dix libellés au plus,
  couleurs #174a66, #0f6b5c, #edf2f4, #c8612b ; tout le texte repris dans l’`alt`.
- Commits : chemins explicites (d’autres sessions ont des fichiers non commités), pas de ligne
  `Co-Authored-By`.

### Tâche 1 : fiche de faits
- [ ] `docs/recherche/2026-12-17-superviser-des-agents-faits.md` : OpenTelemetry Python, conventions GenAI,
  LangSmith, Langfuse, p95, échantillonnage, modèle juge ; noms introuvables marqués « retirés ».

### Tâche 2 : leçon française
- [ ] `lecon.yaml` : en-tête, introduction, sources, sept chapitres de la conception (introduction, cartes,
  `mosaique`, panne, exercice vérifiable, questions). Images `NN-mot.webp` numérotées sur toute la leçon.
- [ ] Recouper chaque nom d’API avec la fiche de faits.

### Tâche 3 : schémas
- [ ] Un SVG par carte dans `schemas/`, puis `node scripts/svg-en-webp.mjs <dossier>`.
- [ ] Regarder chaque WebP ; corriger et reconvertir. `pnpm valider` sans erreur. Commit.

### Tâche 4 : relecture distincte
- [ ] Un agent distinct relit faits, chiffres, langue, règle « pas de code avant le en savoir plus », schémas.
- [ ] Corrections, skill « Relire pour comprendre ». Commit.

### Tâche 5 : contrôles et publication
- [ ] `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e` ; captures 390 et 1280 px regardées.
- [ ] Contrôle vie privée, push sur `main`, `gh run list` vert.

### Tâche 6 : traduction anglaise
- [ ] `lecon.en.yaml` complète (« Evaluating and monitoring AI agents »), vérifiée par un agent distinct.
- [ ] Contrôles, commit, push.

### Tâche 7 : coordination
- [ ] TODO.md : cours ajouté ; chantier séparé possible « enrichir Évaluer un agent LLM avant son
  déploiement avec les fiches 2, 6, 14, 16, 21 du brouillon ».
