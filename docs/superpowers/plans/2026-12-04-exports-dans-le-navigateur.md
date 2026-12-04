# PDF et PowerPoint produits dans le navigateur — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ne plus stocker de PDF ni de PowerPoint sur GitHub Pages : le PowerPoint est fabriqué dans le navigateur au clic, le PDF passe par l'impression du diaporama ; le contrôle de publication garde les vérifications de mise en page ; l'esthétique des diapositives et du PowerPoint est soignée.

**Architecture:** le rendu PowerPoint (`src/exports/pptx.ts`) devient un cœur sans `fs` ni `sharp`, qui reçoit un fournisseur d'images (Node pour les tests, navigateur via canvas) ; chaque diaporama publie `diapositives.json` (plan déjà calculé) ; un module chargé à la demande sur la fiche fabrique le `.pptx` ; `pnpm exports` devient `pnpm verifier-diaporamas`, sans écrire de fichiers.

**Tech Stack:** Astro (statique, endpoints `.json.ts`), TypeScript, pptxgenjs (déjà présent, utilisable en navigateur), Playwright, vitest.

**Spec:** `docs/superpowers/specs/2026-12-04-exports-diaporama-pdf-pptx-design.md` (section « Révision du 2026-12-04 »).

## Global Constraints

- Aucun fichier `.pdf` ni `.pptx` dans `dist/` après la publication.
- Rien n'est chargé pour le PowerPoint tant qu'on ne clique pas (import dynamique ; le poids de la fiche ne change pas).
- Bouton PowerPoint : libellé « Préparation… » / « Preparing… » pendant la production, bouton désactivé ; en cas d'échec, message visible « Le PowerPoint n'a pas pu être préparé. Réessayez ou utilisez le PDF. » / « The PowerPoint could not be prepared. Try again or use the PDF. » ; nom téléchargé `<slug>.pptx` ou `<slug>-en.pptx`.
- Bouton PDF : ouvre `diaporama/?imprimer` ; la page attend images et polices puis lance `window.print()` ; une aide visible à l'écran (jamais imprimée) : « Choisissez « Enregistrer au format PDF » dans la fenêtre d'impression. » / « Choose “Save as PDF” in the print dialog. ».
- Le même code de rendu PowerPoint sert au navigateur et aux tests (seul le fournisseur d'images change).
- `pnpm verifier-diaporamas` (publication) : erreur si la mise en page d'impression est fausse, avertissement si une diapositive déborde ; n'écrit aucun fichier.
- Esthétique : diapositives aérées, alignements réguliers, même apparence dans le diaporama, le PDF et le PowerPoint (police Luciole, couleurs de matière, étiquettes d'image rendues de la même façon) ; pas de diapositive « suite » presque vide ; pas de demi-diapositive vide quand une image de détail peut se placer à côté du texte.
- Commits : identité `Thibaut <4925720+thibaut-d@users.noreply.github.com>`, sans ligne de co-auteur, `git add` explicite, jamais `--no-verify` ; contrôles `pnpm check && pnpm test && pnpm valider && pnpm build` et e2e sur le port 4329 (config temporaire ; ne jamais toucher au 4321) ; vérificateur de vie privée avant push.

## Review Focus

1. Le PowerPoint produit dans le navigateur a exactement les mêmes diapositives que celui produit par les tests Node (même plan, même rendu).
2. Images de leçon converties correctement dans le navigateur (WebP → JPEG/PNG), y compris quand une image manque (diapositive sans image, pas d'échec global).
3. Aucun `.pdf`/`.pptx` dans `dist/` ; la publication échoue toujours sur une mise en page d'impression fausse.
4. La fiche ne charge pas `pptxgenjs` avant le clic.
5. Les décisions de mise en page (étiquettes numérotées ou non, image de détail à côté du texte) sont prises dans le plan, identiques dans les trois rendus.

---

### Task 1: Cœur PowerPoint sans Node

**Files:** Modify `src/exports/pptx.ts` (cœur : `async function construirePptx(plan: Diapositive[], meta: { titre: string; langue: Langue; slug: string }, images: FournisseurImages): Promise<PptxGenJS>` et `type FournisseurImages = { image(chemin: string, largeurPx: number): Promise<{ data: string; largeur: number; hauteur: number } | null> }` — `data` en data URL), Create `src/exports/images-node.ts` (fournisseur Node avec `sharp`, mêmes règles qu'aujourd'hui), keep `ecrirePptx` as a thin Node wrapper used by tests; Modify `src/exports/pptx.test.ts`.

- [ ] Tests existants verts sans changement d'attente ; nouveau test : un fournisseur qui renvoie `null` pour une image produit une diapositive sans image (pas d'exception) ; `pptx.ts` n'importe plus `node:*` ni `sharp` (test qui lit le fichier source et vérifie l'absence de ces imports). Commit.

### Task 2: Décisions de mise en page dans le plan, esthétique des diapositives

**Files:** Modify `src/lecon/diapositives.ts` (+ tests), `src/components/Diapositive.astro`, `src/styles/diaporama.css`, `src/exports/pptx.ts`.

- [ ] Étiquettes d'image : le plan décide `etiquettesNumerotees: boolean` par image (plus de 5 étiquettes, ou chevauchement estimé à la taille de l'image sur la diapositive, avec la même règle de boîtes que `src/lib/chevauchement.ts`) ; la diapositive HTML et le PowerPoint suivent cette décision (repères numérotés + légende, ou textes posés) — le script automatique du site ne s'applique pas aux diapositives.
- [ ] Détail avec image : quand le texte du premier bloc est court, image et texte côte à côte (image à droite, au plus 45 % de la largeur) au lieu d'empilés ; jamais de diapositive « suite » qui contiendrait moins d'un quart de hauteur de contenu (fusionner avec la précédente si elle tient, sinon rééquilibrer les deux).
- [ ] Revue esthétique : captures à 1280 × 720 d'un échantillon de chaque type de diapositive (6e et NLP, français et anglais) et du PowerPoint exporté en PNG par PowerPoint (COM, installé sur le poste ; voir `.superpowers/sdd/2026-12-04-exports-diaporama-pdf-pptx/revue-finale.md` pour la méthode) ; corriger marges, alignements, tailles relatives (titre, mot-clé, texte), couleurs, pour un rendu aéré et soigné ; aucune régression des contrôles de débordement. Joindre les captures avant / après au rapport. Commit.

### Task 3: Production dans le navigateur et boutons

**Files:** Create `src/pages/[public]/[matiere]/[lecon]/diaporama/diapositives.json.ts` (+ `en/…`), `src/scripts/telecharger-pptx.ts` (import dynamique de `../exports/pptx` et de `pptxgenjs`, fournisseur canvas), `e2e/telechargements.spec.ts`; Modify `src/components/Fiche.astro` (boutons), `src/lib/libelles.ts`, `src/scripts/diaporama.ts` (`?imprimer`), `src/styles/diaporama.css` (aide d'impression cachée à l'impression).

- [ ] `diapositives.json` : `{ meta, plan }` avec les chemins d'images résolus en URL du site (images optimisées d'Astro ou fichiers de la leçon copiés : choisir ce qui donne une URL stable).
- [ ] Clic PowerPoint : états du bouton (Global Constraints), téléchargement `<slug>[-en].pptx` ; e2e : intercepter le téléchargement, ouvrir le zip, nombre de diapositives = longueur du plan de la leçon d'essai, notes présentes ; vérifier que `pptxgenjs` n'est pas demandé avant le clic (journal des requêtes réseau).
- [ ] PDF : lien vers `diaporama/?imprimer` ; e2e avec `window.print` remplacé par un espion appelé une fois, après chargement des images ; aide visible à l'écran, absente en impression. Commit.

### Task 4: Contrôle de publication sans fichiers

**Files:** Rename/modify `scripts/exports.ts` → `scripts/verifier-diaporamas.ts`, `package.json` (script `verifier-diaporamas`, retirer `exports`), `.github/workflows/publier.yml`, `src/exports/fichiers.ts` (garder la logique de contrôle et de choix des diaporamas, retirer les noms de fichiers de sortie s'ils ne servent plus qu'au téléchargement — les déplacer là où le bouton les utilise).

- [ ] Le script ne sert plus que des diaporamas pour mesurer : mise en page d'impression (erreur), débordement (avertissement) ; aucun fichier écrit ; test sur un `dist/` construit : rien de nouveau dans `dist/`. Construire avec APERCU=1 et lancer : 0 erreur, 0 avertissement attendus. Commit.

### Task 5: Documentation

**Files:** Modify `TODO.md`, `docs/recettes/creer-une-lecon.md`, `AGENTS.md` (§ 8 si besoin) : fichiers produits dans le navigateur, plus de stockage, commande `pnpm verifier-diaporamas`. Commit.

### Task 6: Revue finale

- [ ] Relecteur indépendant : code, puis sur le site publié : PowerPoint téléchargé depuis le navigateur (ouvert dans PowerPoint, diapositives exportées et regardées), PDF imprimé depuis le diaporama, esthétique comparée entre les trois rendus ; corrections en une passe ; push.
