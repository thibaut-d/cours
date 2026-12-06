# Seedwy, étape 2 : les cours au design AstroWind — plan d'exécution

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** les pages de cours prennent l'en-tête, le pied de page, les couleurs (clair et sombre) et les
composants du portail, tout en gardant Luciole et les réglages de lecture pour le texte des leçons.

**Architecture:** la mise en page des cours (`src/layouts/Base.astro`, hors mode `nu`) affiche l'en-tête et le
pied de page du portail et charge aussi la feuille Tailwind. La feuille des cours (`global.css`, `fiche.css`)
reste hors couche CSS, donc prioritaire sur la réinitialisation de Tailwind (qui vit dans `@layer base`) ; sa
typographie de lecture (Luciole, tailles, interlignage, espacements) est restreinte au contenu (`main`) au lieu
de `body`. Le thème sombre suit le mécanisme du portail (classe `.dark` sur `html`) ; la feuille des cours
reçoit des jetons sombres. Diaporama, présentateur, PDF et PowerPoint (`nu`) ne changent pas.

**Tech Stack:** Astro 7, Tailwind 4, composants du portail (`src/portail/`), vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-06-seedwy-astrowind-design.md` (section « Étape 2 — les cours »)

## Global Constraints

- Adresses des cours inchangées (`/cours/…`, `/cours/en/…`, diaporama, présentateur, `diapositives.json`).
- **Le texte des leçons reste en Luciole** (repli Atkinson Hyperlegible), avec les tailles, interlignage et
  espacements actuels ; les réglages de lecture (taille, espacement, fond, vitesse) gardent toutes leurs
  options et continuent de s'appliquer. Navigation, en-tête, pied de page, titres de tuiles : police du portail.
- Option « fond » (crème/blanc) : s'applique en thème clair ; en thème sombre, le fond est celui du thème et
  le dialogue des réglages le dit (une phrase courte), l'option reste enregistrée.
- Diaporama, présentateur, PDF, PowerPoint : mise en page inchangée ; `pnpm verifier-diaporamas` 0 erreur,
  0 avertissement.
- Contrastes AA en clair et en sombre (Axe sans violation sur les pages testées).
- Les tests de fonctionnement restent tels quels ; seuls ceux qui vérifient l'apparence s'adaptent (dire
  lesquels dans le rapport).
- Règles AGENTS.md / CLAUDE.md : commits sans ligne de co-auteur, identité
  `Thibaut <4925720+thibaut-d@users.noreply.github.com>`, `git add` explicite, jamais `--no-verify`, jamais le
  port 4321 (e2e par configuration temporaire hors dépôt sur un port libre ≥ 4331), images seulement par Codex.
- **Aucun push avant la tâche 4.** Contrôles d'une tâche : `pnpm check && pnpm test && pnpm valider &&
  pnpm build`, e2e complets, `pnpm verifier-diaporamas`.

## Review Focus

- Réglage « très grande » taille sur téléphone (390 px) : l'en-tête du portail ne grossit pas et ne déborde
  pas, le texte des cartes grossit → e2e tâche 1.
- Thème sombre + leçon riche (frise, mosaïque, questions, « En savoir plus », visualiseur) : rien d'illisible
  → e2e Axe en sombre sur la leçon de test la plus complète, tâche 3.
- Leçon anglaise seule vue depuis l'accueil français : mention « en français/in French » et lien corrects →
  e2e existants inchangés.
- Impression PDF (`diaporama/?imprimer`) : aucune trace d'en-tête ni de pied de page du portail → contrôle
  `verifier-diaporamas` + e2e existants.
- Navigation clavier : le bouton des réglages et le sélecteur de langue restent atteignables dans l'en-tête,
  menu mobile replié compris → e2e tâche 1.

---

### Task 1: Mise en page des cours avec l'en-tête et le pied de page du portail

**Files:**
- Modify: `src/layouts/Base.astro` (hors `nu` : `Header` et `Footer` du portail, import de
  `src/portail/styles/tailwind.css`, `StylesSeedwy`, `ApplyColorMode` ; sélecteur de langue et bouton des
  réglages placés dans l'en-tête)
- Modify: `src/portail/components/widgets/Header.astro` (un emplacement — slot nommé — pour des contrôles
  propres à la page, visible aussi dans le menu mobile)
- Modify: `src/portail/styles/tailwind.css` (`@source` étendu à `src/components`, `src/layouts`,
  `src/pages/cours` ; commentaire d'en-tête mis à jour)
- Modify: `src/styles/global.css` (typographie de lecture déplacée de `body` vers `main` ; jetons sombres sous
  `html.dark` ; `data-fond='blanc'` limité au thème clair), `src/components/Reglages.astro` et
  `src/components/SelecteurLangue.astro` (présentation alignée sur les boutons du portail),
  `src/lib/libelles.ts` (phrase « fond » en thème sombre, fr et en)
- Modify: `e2e/socle.spec.ts` (le test « aucune feuille Tailwind sur les cours » devient « le texte des leçons
  reste en Luciole, l'en-tête est en Inter »)
- Test: `e2e/socle.spec.ts`, `e2e/aides.spec.ts` (ajouts)

**Interfaces:**
- Consumes: `Header`, `Footer`, `StylesSeedwy`, `ApplyColorMode` (`src/portail/components/…`), `SITE`.
- Produces: `Header.astro` slot nommé `controles` ; Base.astro garde ses props
  `{ titre, langue?, description?, large?, adresses?, nu? }`.

- [ ] **Step 1: Tests e2e**

```ts
test('cours : en-tête du portail, texte des leçons en Luciole', async ({ page }) => {
  await page.goto('/cours/');
  await expect(page.locator('header a[href="/blog/"]').first()).toBeAttached();
  expect(await page.locator('main').evaluate((e) => getComputedStyle(e).fontFamily)).toContain('Luciole');
  expect(await page.locator('header').first().evaluate((e) => getComputedStyle(e).fontFamily)).toContain('Inter');
});
test('réglage très grande taille : le texte grossit, pas l’en-tête', async ({ page }) => { /* comparer
  font-size d'une carte et d'un lien d'en-tête avant/après le réglage, à 390 px ; pas de défilement horizontal */ });
test('thème sombre sur une leçon : Axe sans violation', async ({ page }) => { /* emulateMedia dark */ });
test('diaporama : ni en-tête ni pied de page du portail', async ({ page }) => { /* …/diaporama/ */ });
```

- [ ] **Step 2:** lancer → FAIL. **Step 3:** implémenter. **Step 4:** contrôles + e2e verts ; captures
  (1280 et 390, clair et sombre) de `/cours/` et d'une leçon, regardées.
- [ ] **Step 5:** Commit `Cours : en-tête et pied de page du portail, thème sombre, Luciole gardée pour les leçons`.

### Task 2: Accueil des cours et tuiles de leçon

**Files:**
- Modify: `src/components/Accueil.astro` (titre et chapeau avec `Headline` du portail ; rangées de filtres en
  pastilles du portail ; grille), `src/components/TuileLecon.astro` (tuile au modèle des boîtes : image 16/10
  ou picto, étiquettes en pastilles — public, matière, mention de langue —, titre ; toute la tuile reste un
  seul lien), styles correspondants dans `src/styles/global.css` ou en classes Tailwind
- Test: e2e existants des filtres et de la langue (inchangés), `e2e/navigation.spec.ts` (ajout visuel)

**Interfaces:**
- Consumes: `Headline` (`src/portail/components/ui/Headline.astro`), slot `controles` (tâche 1).
- Produces: rien de nouveau ; attributs `data-public`, `data-publics`, `data-matiere` des tuiles inchangés.

- [ ] **Step 1:** test e2e : à 390 et 1280 px, clair et sombre, tuiles visibles en cartes (bord arrondi), Axe
  sans violation, pas de défilement horizontal ; les tests de filtres existants passent sans modification.
- [ ] **Step 2:** FAIL → implémenter → contrôles + e2e verts ; captures regardées.
- [ ] **Step 3:** Commit `Cours : accueil et tuiles au modèle des boîtes du portail`.

### Task 3: Page de leçon

**Files:**
- Modify: `src/components/Fiche.astro` (tête : niveau, titre, boutons Diaporama/PDF/PowerPoint en boutons du
  portail — principal pour le diaporama, secondaires pour PDF et PowerPoint —, état « préparation » et erreur
  du PowerPoint gardés), `src/components/FilAriane.astro`, `src/components/Carte.astro`,
  `src/components/BlocsEnSavoirPlus.astro`, `src/components/Questions.astro` si besoin
- Modify: `src/styles/fiche.css` (cadres de cartes : bord arrondi, filet et ombre légère du portail, fond de
  carte clair/sombre ; couleurs de palette lisibles en sombre ; texte des cartes toujours Luciole et réglages)
- Test: `e2e/fiche.spec.ts`, `e2e/visionneuse.spec.ts`, `e2e/telechargements.spec.ts` (existants inchangés)
  + ajouts dans `e2e/fiche.spec.ts`

**Interfaces:**
- Consumes: `Button` (`src/portail/components/ui/Button.astro`) ou ses classes `btn-primary`/`btn-secondary`.
- Produces: classes et attributs utilisés par les scripts (`telecharger-pptx`, `data-donnees`, `data-pictos`,
  `etat-repos`, `etat-preparation`, `#erreur-pptx`, questions, visionneuse) **inchangés**.

- [ ] **Step 1:** tests e2e : leçon de test la plus complète (frise, mosaïque, questions, « En savoir plus »,
  image agrandissable) en clair et en sombre à 390 et 1280 px : Axe sans violation, texte des cartes en
  Luciole, boutons d'export visibles et fonctionnels (les tests existants le vérifient).
- [ ] **Step 2:** FAIL → implémenter → contrôles + e2e verts ; captures regardées (leçon 6e, leçon NLP, clair
  et sombre).
- [ ] **Step 3:** Commit `Cours : page de leçon aux couleurs et composants du portail`.

### Task 4: Documentation et publication

**Files:**
- Modify: `AGENTS.md` (paragraphe « design » : portail et cours sur les composants AstroWind dans
  `src/portail/`, Luciole pour le texte des leçons, thème sombre), `docs/recettes/creer-une-lecon.md` si elle
  décrit l'apparence, `TODO.md` (étape 2 faite ; reste : CV, Medium, autres domaines)

- [ ] **Step 1:** contrôles complets + e2e + `pnpm verifier-diaporamas` ; contrôle vie privée ; commit
  `Documentation : design commun du portail et des cours` ; push sur main.
- [ ] **Step 2:** CI verte ; vérifier en ligne `/cours/`, une leçon 6e, une leçon NLP (clair et sombre,
  téléphone et ordinateur, captures regardées), un diaporama et l'impression PDF.
