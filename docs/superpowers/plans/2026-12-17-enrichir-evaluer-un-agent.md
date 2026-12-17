# Enrichir « Évaluer un agent LLM avant son déploiement » — plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** six cartes nouvelles (FR + EN) dans la leçon `contenu/superieur/data-sciences/evaluer-un-agent-avant-deploiement/`.

**Architecture:** contenu YAML (`lecon.yaml`, `lecon.en.yaml`) et six schémas SVG dans `schemas/`, convertis en
WebP par `node scripts/svg-en-webp.mjs`.

**Tech Stack:** YAML de leçon (`src/lecon/schema.ts`), SVG, sharp.

**Spec:** [docs/superpowers/specs/2026-12-17-enrichir-evaluer-un-agent-design.md](../specs/2026-12-17-enrichir-evaluer-un-agent-design.md)

## Global Constraints

- Fil rouge de la serre Nord ; chiffres existants inchangés ; aucun pool de paiement, aucun lecteur A/B/C.
- Mots-clés en minuscules ; phrases courtes ; code seulement dans `enSavoirPlus` (60 à 150 mots au supérieur).
- SVG : viewBox 800 × 600, premier élément `<rect>` blanc plein cadre, police ≥ 28, dix `<text>` au plus,
  texte dessiné en anglais, tout ce texte repris dans `alt`.
- Fichiers : `schemas/10-critere-verifiable.svg`, `11-deux-denominateurs`, `12-jeu-reserve`,
  `13-grille-de-notation`, `14-modele-juge`, `15-controle-automatique` ; `fichier: NN-mot.webp`, `credit: originale`.
- Traduction complète, termes doubles en français (« modèle juge (LLM-as-a-judge) »).
- Commits : chemins explicites, pas de Co-Authored-By, push sur `main`.

## Review Focus

- Comptes par nuit faux (3/5, 2/2, 0/5, 5/7) : les recalculer contre les cartes existantes.
- Une nouvelle carte qui emploie un nom avant qu'il soit présenté (« note de relève », « critère »).
- Texte du SVG absent de l'`alt`, ou mot mal écrit dans le dessin.
- Traduction anglaise désalignée (`pnpm valider` contrôle le nombre de cartes).
- Schéma illisible à 390 px.

---

### Task 1: Cartes françaises et schémas

- [x] Dessiner les six SVG, lancer `node scripts/svg-en-webp.mjs contenu/superieur/data-sciences/evaluer-un-agent-avant-deploiement`, regarder chaque WebP.
- [x] Ajouter les cartes dans `lecon.yaml` aux places fixées par la spec ; nouveau chapitre « Noter le message de relève » (« note » est réservé au score) avant « Décider si le pilote peut ouvrir », avec introduction et question.
- [x] Mettre à jour l'introduction de la leçon si elle doit annoncer le message de relève.
- [x] `pnpm valider` vert.

### Task 2: Relecture par un agent distinct

- [x] Sous-agent : faits contre le brouillon et les cartes existantes, calculs, orthographe, schémas regardés ; puis « Relire pour comprendre ». Corriger.

### Task 3: Traduction anglaise

- [x] Ajouter les mêmes cartes et le chapitre dans `lecon.en.yaml`.
- [x] Sous-agent distinct vérifie sens, exactitude, langue. Corriger.

### Task 4: Contrôles, capture, publication

- [x] `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e` vert.
- [x] Capture Playwright à 390 et 1280 px du nouveau chapitre.
- [x] TODO.md (section du 17 décembre) à jour ; commit avec chemins explicites ; `node scripts/verifier-prive.mjs --commits origin/main..HEAD` ; push ; `gh run list`.
