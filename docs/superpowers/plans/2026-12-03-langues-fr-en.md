# Leçons en français et en anglais — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** chaque leçon peut avoir une traduction (`lecon.<langue>.yaml`) ; le site existe en français (`/cours/…`) et en anglais (`/cours/en/…`) avec un sélecteur « FR | EN » global ; les 5 leçons NLP reçoivent leur version française.

**Architecture:** la collection Astro charge `lecon.yaml` et `lecon.<langue>.yaml` ; un module pur (`src/lecon/versions.ts`) regroupe les versions d'un dossier, calcule les adresses et contrôle l'alignement ; les pages françaises et anglaises partagent les mêmes composants avec une prop `langueSite` ; un composant `SelecteurLangue` et un petit script retiennent le choix.

**Tech Stack:** Astro (site statique), zod, vitest, Playwright, pnpm.

**Spec:** `docs/superpowers/specs/2026-12-03-langues-fr-en-design.md`

## Global Constraints

- Adresses : français `/cours/<public>/<matiere>/<slug>/` et `/cours/` ; anglais `/cours/en/<public>/<matiere>/<slug>/` et `/cours/en/`. Jamais de redirection selon le navigateur.
- Une adresse affiche toujours la même langue ; le choix retenu (`localStorage`, clé `cours-langue`, valeurs `fr`/`en`) ne sert qu'aux liens d'accueil et au lien « English version » / « Version française ».
- Leçon dans une seule langue : visible dans l'autre mode avec la mention « in French » (mode anglais) ou « en anglais » (mode français) ; sa tuile mène à sa page dans sa langue.
- Leçon anglaise seule dont l'ancienne adresse est française (les 5 NLP avant traduction) : la page `/cours/<public>/<matiere>/<slug>/` est une redirection statique vers la page anglaise (`<meta http-equiv="refresh">` + lien + `rel=canonical`).
- Traduction : mêmes `public`, `matiere`, `ordre`, `statut` ; même structure ; mêmes images ; pas d'`aGenerer` ; sa `langue` égale le suffixe du fichier.
- Libellés de publics en anglais : « Higher education » pour `superieur`, « 6e (France) » pour `6e` ; les autres gardent le libellé français.
- Commits : identité `Thibaut <4925720+thibaut-d@users.noreply.github.com>`, sans ligne de co-auteur, `git log -p origin/main..HEAD | node scripts/verifier-prive.mjs --stdin` avant chaque push. Contrôles avant push : `pnpm check && pnpm test && pnpm valider && pnpm build` puis e2e sur le port 4329 (config temporaire, ne jamais toucher au 4321).

## Review Focus

1. Les liens déjà partagés vers `/cours/superieur/data-sciences/<slug>/` doivent continuer à mener à la leçon (redirection, puis version française).
2. Sans JavaScript, le sélecteur et tous les liens marchent (le script ne fait qu'ajuster les liens d'accueil).
3. Les filtres de l'accueil anglais (adresse `?public=…&matiere=…`) fonctionnent comme en français, avec les libellés anglais.
4. Une traduction désalignée (carte en plus, image différente) est refusée par `pnpm valider` avec un message qui dit où.
5. La typographie française s'applique à `lecon.fr.yaml` et jamais à une version anglaise.

---

### Task 1: Module des versions (pur, testé)

**Files:**
- Create: `src/lecon/versions.ts`, `src/lecon/versions.test.ts`

**Interfaces:**
- Produces:
  - `type Langue = 'fr' | 'en'` (réexporter celui de `src/lib/libelles.ts`).
  - `type Version = { id: string; data: Lecon }`.
  - `type GroupeLecon = { dossier: string; slug: string; versions: Partial<Record<Langue, Version>>; principale: Version }` (la principale vient de `lecon.yaml`).
  - `grouperVersions(entrees: Version[]): GroupeLecon[]` — regroupe par dossier (id sans le dernier segment `lecon` / `lecon.fr` / `lecon.en`).
  - `adresse(data: Lecon, slug: string, langueSite: Langue): string` — chemin relatif à la base : `superieur/data-sciences/x/` ou `en/superieur/data-sciences/x/`.
  - `aligner(principale: Lecon, traduction: Lecon): string[]` — messages d'écart (vide si aligné).

- [ ] Tests d'abord : `grouperVersions` sur trois ids (`a/b/x/lecon`, `a/b/x/lecon.fr`, `a/b/y/lecon`) → deux groupes, versions `{en, fr}` et `{fr}` selon `data.langue` ; `adresse` pour `fr` et `en` ; `aligner` renvoie un message pour : nombre de chapitres, nombre de cartes d'un chapitre (« chapitre 2 : 5 cartes au lieu de 6 »), `fichier` d'image différent à une carte, picto différent, présence de `formule`/`phrases`/`points` différente, nombre ou position (x, y) d'étiquettes différents, `public`/`matiere`/`ordre`/`statut` différents ; vide pour deux versions qui ne diffèrent que par les textes.
- [ ] Vérifier l'échec (`pnpm exec vitest run src/lecon/versions.test.ts` → module introuvable), implémenter, vérifier le succès, commit « Versions d'une leçon : regroupement, adresses, contrôle d'alignement ».

### Task 2: Collection et validation des traductions

**Files:**
- Modify: `src/content.config.ts` (motif `**/lecon*.yaml`), `scripts/valider.ts`, `src/lecon/catalogue.ts` (`libellesIncoherents` langue par langue), `src/lib/lecons.ts`
- Test: `src/lecon/catalogue.test.ts`, contenu de test `e2e/contenu-test/superieur/essai/` (voir tâche 6 : créer dès ici la leçon bilingue minimale pour que la validation de `CONTENU_DIR=e2e/contenu-test` passe)

**Interfaces:**
- Consumes: Task 1.
- Produces: `groupesVisibles(): Promise<GroupeLecon[]>` dans `src/lib/lecons.ts` (remplace `leconsVisibles` pour les pages ; garder `leconsVisibles` tant que des appelants existent).

- [ ] `valider.ts` : trouve aussi `lecon.<lg>.yaml` ; pour une traduction : erreur si `langue` ≠ suffixe, si pas de `lecon.yaml` dans le dossier, si `aligner()` renvoie des messages (préfixés du nom du fichier), si une image est `aGenerer`. Les images orphelines se comptent sur l'union des images des versions du dossier.
- [ ] `libellesIncoherents` regroupe par (langue, matière) ; test : « Data Sciences » (en) et « Science des données » (fr) ne sont pas incohérents.
- [ ] `pnpm valider` vert sur `contenu/` et sur `CONTENU_DIR=./e2e/contenu-test` ; commit.

### Task 3: Libellés d'interface bilingues

**Files:**
- Modify: `src/lib/libelles.ts`, `src/lecon/publics.ts` (`libelleAnglais` optionnel), `src/pages/index.astro` (textes en dur), `src/components/FilAriane.astro` (aria-label)
- Test: `src/lib/libelles.test.ts` (créer)

**Interfaces:**
- Produces: dans `libelles(langue)`, les clés `cours` (« Cours » / « Courses »), `accueilChapeau` (description), `public`, `matiere`, `toutVoir`, `aucuneLecon`, `aucuneCorrespondance`, `filAriane`, `enFrancais` (« in French »), `enAnglais` (« en anglais »), `versionAutre` (« English version » / « Version française »), `langue` (« Langue » / « Language ») ; `libellePublic(id: PublicId, langue: Langue): string`.

- [ ] Test : les deux langues ont exactement les mêmes clés ; `libellePublic('superieur','en') === 'Higher education'`, `libellePublic('6e','en') === '6e (France)'`, `libellePublic('cm1','en') === 'CM1'`.
- [ ] Implémenter, remplacer les textes en dur de l'accueil par les libellés (prop `langueSite`), commit.

### Task 4: Pages françaises et anglaises

**Files:**
- Create: `src/components/Accueil.astro` (corps actuel de `src/pages/index.astro`, prop `langueSite`), `src/pages/en/index.astro`, `src/pages/en/[public]/[matiere]/[lecon]/index.astro`, `src/components/Redirection.astro`
- Modify: `src/pages/index.astro`, `src/pages/[public]/[matiere]/[lecon]/index.astro`, `src/components/TuileLecon.astro`, `src/components/Fiche.astro` (fil d'Ariane vers l'accueil de la langue de la page), `src/lecon/filtres.ts` (`boutonsPublics(lecons, langue)` avec libellés traduits ; tri `localeCompare` dans la langue)

**Interfaces:**
- Consumes: `groupesVisibles`, `adresse`, `libelles`, `libellePublic`.
- Produces: `TuileLecon` prend `{ groupe: GroupeLecon; langueSite: Langue }` : affiche la version dans `langueSite` si elle existe, sinon la principale avec la mention (`enFrancais` ou `enAnglais`), `href = lien(adresse(versionAffichée, slug, langueDeLaVersion))`.
- Pages : `getStaticPaths` français = groupes ayant une version `fr` (page fiche) + groupes sans version `fr` dont la principale est `en` (page `Redirection` vers l'adresse anglaise) ; anglais = groupes ayant une version `en`.

- [ ] Construire (`APERCU=1 pnpm exec astro build --outDir .superpowers/dist-langues`) et vérifier par `ls` : `en/index.html`, `en/superieur/data-sciences/nlp-domains/index.html` (anglais), `superieur/data-sciences/nlp-domains/index.html` (redirection tant que pas de `lecon.fr.yaml`), `6e/histoire/rome/index.html` (inchangé), pas de `en/6e/…`.
- [ ] `<html lang>` = langue de la page ; `<link rel="alternate" hreflang>` vers l'autre version quand elle existe ; commit.

### Task 5: Sélecteur de langue et mémoire du choix

**Files:**
- Create: `src/components/SelecteurLangue.astro`, `src/scripts/langue.ts`, `src/scripts/langue.test.ts`
- Modify: `src/layouts/Base.astro` (prop `adresses?: Partial<Record<Langue, string>>`, rendu du sélecteur dans `.barre`), `src/styles/global.css`

**Interfaces:**
- Produces: `SelecteurLangue` : `<nav aria-label={t.langue}>` avec « FR » et « EN » ; la langue de la page en `<span aria-current="true">`, l'autre en `<a href>` vers `adresses[autre]` ou l'accueil de l'autre langue ; cible ≥ 44 px. `src/scripts/langue.ts` : `retenir(l: Langue)`, `lireChoix(): Langue | null` (try/catch), `ajusterLiensAccueil(choix, langueDePage)` qui change le `href` des éléments `[data-lien-accueil]` vers l'accueil de la langue choisie, et affiche `[data-version-autre]` sur l'accueil quand le choix diffère de la page.

- [ ] Tests vitest (jsdom ou fonctions pures sur des chaînes) de `lireChoix` (stockage vide, illisible, valeur inconnue → `null`) et du calcul d'adresse d'accueil.
- [ ] Clic sur le lien de l'autre langue → `retenir()` avant la navigation ; commit.

### Task 6: Tests de bout en bout

**Files:**
- Create: `e2e/langues.spec.ts`, `e2e/contenu-test/superieur/essai/essai-bilingue/lecon.yaml` (`langue: en`, 2 cartes dont une avec image `essai.webp`) et `lecon.fr.yaml`, `e2e/contenu-test/superieur/essai/essai-anglais/lecon.yaml` (anglaise seule) ; copier `essai.webp` dans ces dossiers.

- [ ] Tests : (1) `/cours/en/` a le titre « Courses », les filtres « Public / Subject » et la tuile de la leçon de 6e de test avec « in French » ; (2) sur la fiche bilingue anglaise, clic « FR » → même leçon en français, `<html lang="fr">`, puis « EN » → retour ; (3) `/cours/superieur/essai/essai-anglais/` redirige vers `/cours/en/superieur/essai/essai-anglais/` ; (4) après choix « EN », ouvrir la leçon de 6e de test : son lien d'accueil du fil d'Ariane mène à `/cours/en/` ; (5) sans JavaScript, le lien « FR » de la fiche anglaise mène à la fiche française ; (6) pas de défilement horizontal à 320 px avec le sélecteur ; axe sans violation sur `/cours/en/`.
- [ ] Toute la suite e2e verte ; commit ; push (contrôles complets).

### Task 7: Règles et recette

**Files:**
- Modify: `AGENTS.md` (§ 6 ou nouvelle section « Langues »), `docs/recettes/creer-une-lecon.md`, `TODO.md`

- [ ] Règle : version française d'un cours du supérieur = traduction complète ; terme français suivi du terme anglais entre parenthèses quand les deux existent (« plongement lexical (embedding) ») ; terme laissé en anglais quand c'est l'usage ; schémas en anglais ; une traduction n'est ajoutée que finie et vérifiée. Recette : comment créer `lecon.fr.yaml` (copier, traduire, `pnpm valider` contrôle l'alignement). Commit.

### Task 8: Versions françaises des 5 leçons NLP

**Files:**
- Create: `contenu/superieur/data-sciences/<slug>/lecon.fr.yaml` pour `nlp-domains`, `nlp-words-to-numbers`, `nlp-text-analysis`, `nlp-architectures`, `nlp-real-project`

- [ ] Pour chaque leçon (agent traducteur, puis vérificateur indépendant avec `docs/recettes/consigne-verificateur.md` adaptée : fidélité, exactitude technique, termes doubles, français clair, alignement) : `langue: fr`, `matiereLibelle: Science des données`, titres, résumé, textes, `alt`, libellés de sources traduits ; mêmes images ; corrections du vérificateur ; `pnpm valider` vert ; build ; e2e ; commit par leçon et push. La page française de la leçon remplace sa redirection.

### Task 9: Revue finale

- [ ] Relecteur indépendant sur la branche entière (conception, code, une leçon traduite), captures à 390 et 1280 px des deux accueils et d'une fiche dans chaque langue ; corrections ; TODO à jour ; push.
