# Revue complète des cartes — plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (site tasks) with subagents per lesson as described. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Toutes les cartes du site se suffisent (image qui a du sens, texte clair) et leur « En savoir plus » approfondit dans une mise en page aérée, avec schémas possibles.

**Architecture:** D'abord le site (panneau « En savoir plus », blocs intertitre et définition, formule qui tient,
image de panneau), testé ; puis la revue des 23 leçons par agents, une leçon par commit, avec Codex pour les
images et un vérificateur distinct par leçon.

**Tech Stack:** Astro, zod (`src/lecon/schema.ts`), vitest, Playwright, `scripts/livrer-images.mjs`, `codex exec`.

**Spec:** [docs/superpowers/specs/2026-12-03-revue-complete-cartes-design.md](../specs/2026-12-03-revue-complete-cartes-design.md)

## Global Constraints

- Règles de `AGENTS.md` § 4, § 6, § 7 ; recette `docs/recettes/creer-une-lecon.md`.
- 6e : « En savoir plus » de 30 à 60 mots environ, dans le programme ; fac : 60 à 150 mots, formule et exemple.
- Jamais de texte dans une photo ; texte permis dans un schéma, chaque mot vérifié et repris dans `alt`.
- Aucun mot coupé, aucun défilement horizontal de 320 à 1280 px, réglages normaux et maximaux.
- Commits : identité `Thibaut <4925720+thibaut-d@users.noreply.github.com>`, sans co-auteur, chemins explicites,
  `verifier-prive` avant chaque push ; contrôles complets verts avant chaque commit.
- 5 agents au plus en parallèle.

## Review Focus

1. Une formule longue dans un panneau à 320 px, réglages maximaux : ni coupure au milieu d'un symbole, ni débordement.
2. Un schéma généré avec une faute ou une flèche fausse : regarder chaque mot, chaque flèche.
3. Un agent qui casse le YAML d'une carte voisine en réécrivant (ligne `image:` perdue) : `pnpm valider` (images orphelines).
4. 6e : un « En savoir plus » qui sort du programme ou devient trop long pour un élève de 11 ans.
5. Une leçon publiée qui garde un `aGenerer` (refusé par le schéma) : livrer avant de commiter.

---

### Task 0: Finir l'audit NLP en cours
Livrer les images régénérées des leçons NLP (refaire le schéma « hybrid retrieval » : flèches depuis les trois
colonnes), contrôles complets, commit, push.

### Task 1: Blocs intertitre et définition, panneau soigné, formule qui tient
**Files:** `src/lib/en-savoir-plus.ts` (+ test), `src/components/Carte.astro`, `src/styles/fiche.css`, `e2e/fiche.spec.ts`, `e2e/contenu-test/…/essai-anglais/lecon.yaml`.
- [ ] Tests d'abord : `## Titre` → bloc `intertitre` ; liste dont les éléments ont la forme `terme: définition` → items `{ terme, definition }` ; e2e : panneau visible avec fond, formule longue sans coupure de mot ni débordement à 320 px réglages maximaux.
- [ ] Implémenter ; captures 320/390/1280 relues ; commit.

### Task 2: Image dans le « En savoir plus »
**Files:** `src/lecon/schema.ts` (+ test), `src/components/Carte.astro`, `scripts/valider.ts`, `scripts/livrer-images.mjs` (+ test), `e2e/…`.
- [ ] Tests d'abord : `enSavoirPlusImage` accepté (même forme que `image`), refusé en `aGenerer` si la leçon est publiée ; compté comme image utilisée par `valider` ; `livrer-images` le commande (`--consigne`) et le livre comme une image de carte (nom `NN-<mot>-detail.png`).
- [ ] Rendu après le premier bloc du panneau ; e2e ; commit.

### Task 3: Règles et recette
`AGENTS.md` § 6 (tout le site : image qui a du sens, schémas encouragés, carte qui se suffit, « En savoir plus » par public, format des blocs, image de panneau) ; recette ; consigne type d'audit et de réécriture dans `docs/recettes/` ; commit.

### Task 4: Leçon pilote 6e (« Vivre au Paléolithique »)
Agent de revue (audit + réécriture, consigne de la tâche 3) → Codex → regard image par image → vérificateur
distinct → corrections → contrôles → commit. Mesurer la durée et noter les écarts dans la recette.

### Tasks 5 à 8: Les 17 autres leçons de 6e, par lots de 4 à 5
Même circuit, une leçon par commit.

### Task 9: Leçons NLP
Mise en page des « Learn more » (intertitres, définitions) et schémas de panneau utiles ; vérificateur ; commit.

### Task 10: Revue finale
Relecteur indépendant sur l'ensemble (site et échantillon de leçons), corrections, TODO, push.
