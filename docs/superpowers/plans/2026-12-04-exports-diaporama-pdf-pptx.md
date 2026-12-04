# Diaporama, PDF et PowerPoint — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** pour chaque leçon et chaque langue, un diaporama dans le site, un PDF et un PowerPoint modifiable, produits depuis un plan de diapositives commun, avec trois boutons sur la fiche.

**Architecture:** un module pur (`src/lecon/diapositives.ts`) transforme une version de leçon en liste de diapositives typées (répartition des détails et des cartes longues comprise) ; une page Astro `…/diaporama/` rend ce plan en HTML 16:9 (navigation clavier, vue présentateur) ; un script `pnpm exports` imprime chaque diaporama en PDF avec Playwright et écrit chaque .pptx avec `pptxgenjs`, dans `dist/`, appelé par le flux de publication.

**Tech Stack:** Astro (statique), TypeScript, vitest, Playwright, pptxgenjs (nouvelle dépendance de développement), pnpm.

**Spec:** `docs/superpowers/specs/2026-12-04-exports-diaporama-pdf-pptx-design.md`

## Global Constraints

- Diapositive de référence 1280 × 720 (16:9). Corps de base 28 px, jamais moins de 24 px. Image de carte réduite au plus jusqu'à un tiers de la largeur.
- Ordre : titre de leçon ; par chapitre : titre de chapitre, cartes (chacune suivie de ses détails), vue d'ensemble, formule « À retenir », questions (question, puis question + réponse) ; sources.
- Détail trop long : diapositives « suite », coupées entre blocs, jamais au milieu d'une formule ni d'un terme de liste ; un bloc trop long seul est coupé entre phrases. Carte trop longue : image réduite puis suite (points, formule) sur une diapositive « suite ». Jamais d'erreur de validation pour la longueur.
- Notes de l'orateur : vue présentateur et notes PowerPoint ; jamais dans le PDF ni dans la vue projetée.
- Adresses : `<adresse de la fiche>diaporama/` dans chaque langue où la version existe ; fichiers `<slug>.pdf` / `<slug>.pptx` (version française ou leçon française seule) et `<slug>-en.pdf` / `<slug>-en.pptx` (version anglaise), dans le dossier de la fiche de leur langue.
- PowerPoint : vrais blocs de texte et images (jamais de captures), police Luciole déclarée avec repli, notes, note de la diapositive de titre : « Ce fichier est produit depuis le site ; corriger la leçon, pas ce fichier. » (anglais : « This file is generated from the site; edit the lesson, not this file. »).
- Débordement détecté par `pnpm exports` : avertissement dans le journal, publication non bloquée.
- Libellés des boutons : « Diaporama », « PDF », « PowerPoint » / « Slides », « PDF », « PowerPoint » ; cible ≥ 44 px.
- Typographie française au rendu comme sur la fiche (les données viennent déjà transformées de la collection).
- Commits : identité `Thibaut <4925720+thibaut-d@users.noreply.github.com>`, sans ligne de co-auteur, `git add` explicite, jamais `--no-verify` ; contrôles `pnpm check && pnpm test && pnpm valider && pnpm build` et e2e sur le port 4329 (config temporaire, ne jamais toucher au 4321) ; `git log -p origin/main..HEAD | node scripts/verifier-prive.mjs --stdin` avant push.

## Review Focus

1. Aucune diapositive ne déborde à 1280 × 720 avec le contenu réel le plus long (leçons du supérieur) : le contrôle de `pnpm exports` le dit.
2. Les notes de l'orateur n'apparaissent ni dans la vue projetée ni dans le PDF.
3. Le diaporama reste lisible sans JavaScript (diapositives les unes sous les autres) et accessible au clavier.
4. Une leçon bilingue produit deux jeux de fichiers aux bons noms ; une leçon d'une seule langue n'en produit qu'un.
5. Le flux de publication échoue proprement si la production d'un export plante (erreur, pas fichier vide), mais pas pour un simple débordement.

---

### Task 1: Plan de diapositives (module pur)

**Files:** Create `src/lecon/diapositives.ts`, `src/lecon/diapositives.test.ts`.

**Interfaces — Produces:**
- `type Diapositive =`
  `| { type: 'titre'; titre; resume?; public; matiere }`
  `| { type: 'chapitre'; titre; numero }`
  `| { type: 'carte'; carte; rang; total; imageReduite: boolean; partie: 'entiere' | 'debut' }`
  `| { type: 'suite-carte'; carte; points?: string[]; formule?: string }`
  `| { type: 'detail'; carte; blocs: BlocEnSavoirPlus[]; image?: …; suite: boolean }`
  `| { type: 'ensemble'; chapitre }`
  `| { type: 'formule'; texte }`
  `| { type: 'question'; question; numero }`
  `| { type: 'reponse'; question; reponse; numero }`
  `| { type: 'sources'; sources }`
  — chaque diapositive porte `notes?: string` (notes de la carte d'origine, seulement sur sa première diapositive).
- `planDiapositives(lecon: Lecon, langue: Langue): Diapositive[]`.
- `estimerLignes(bloc: BlocEnSavoirPlus | string, largeurPx: number, taillePx: number): number` (exportée pour les tests ; estimation déterministe : largeur moyenne d'un caractère = 0,55 × taille, interligne 1,4 ; formule = une ligne par ligne de formule à 1,15 × taille ; image de détail = hauteur fixe 300 px).
- Constantes exportées : `LARGEUR = 1280`, `HAUTEUR = 720`, `TAILLE = 28`, `TAILLE_MIN = 24`, `MARGE = 56`.

- [ ] Tests d'abord : ordre complet sur une petite leçon (2 chapitres, une carte avec « en savoir plus », une frise, une formule de chapitre, 2 questions, sources) ; un « en savoir plus » de 900 mots produit ≥ 2 diapositives `detail` dont la 2e a `suite: true`, aucune coupure dans une formule ni dans un élément de liste, et chaque diapositive tient dans `HAUTEUR − 2 × MARGE` selon `estimerLignes` ; une carte de 12 points + formule + image → `imageReduite: true` puis une `suite-carte` ; `notes` présentes sur la première diapositive de la carte seulement ; carte sans image ni « en savoir plus » → une seule diapositive.
- [ ] Échec vu, implémentation, succès ; `pnpm check`, `pnpm test` ; commit « Plan de diapositives d'une leçon : ordre, détails et cartes longues répartis ».

### Task 2: Page du diaporama

**Files:** Create `src/components/Diaporama.astro`, `src/components/Diapositive.astro`, `src/styles/diaporama.css`, `src/scripts/diaporama.ts`, `src/pages/[public]/[matiere]/[lecon]/diaporama/index.astro`, `src/pages/en/[public]/[matiere]/[lecon]/diaporama/index.astro`, `e2e/diaporama.spec.ts`.
**Consumes:** `planDiapositives`, `pagesDeLangue` (pas de diaporama pour une redirection), composants existants de rendu (images avec étiquettes : réutiliser `ImageCarte`, blocs « en savoir plus » : factoriser le rendu des blocs de `Carte.astro` dans un composant `BlocsEnSavoirPlus.astro` utilisé par les deux).

- [ ] Chaque diapositive est une `<section class="diapositive" data-type data-numero>` de 1280 × 720 mise à l'échelle par CSS (`transform: scale` calculé par le script, ou `container` + unités) ; sans JavaScript, sections empilées lisibles ; notes rendues dans `<aside class="notes" hidden>` (jamais visibles dans la vue projetée, jamais imprimées : `@media print { .notes { display: none } }`).
- [ ] Navigation : → ↓ Espace PageDown suivante, ← ↑ PageUp précédente, Début / Fin, Échap → fiche ; numéro « n / total » ; adresse `#n` mise à jour (rechargement à la même diapositive).
- [ ] `@media print` : une diapositive par page, `@page { size: 1280px 720px; margin: 0 }`.
- [ ] e2e : navigation clavier ; à 1280 × 720 aucune diapositive du contenu d'essai ne déborde (`scrollHeight <= clientHeight` pour le contenu de chaque section) ; notes cachées ; fonctionne en anglais (`/cours/en/…/diaporama/`) ; axe sans violation ; commit.

### Task 3: Vue présentateur

**Files:** Modify `src/scripts/diaporama.ts`, `src/components/Diaporama.astro`; Create `src/pages/[public]/[matiere]/[lecon]/diaporama/presentateur/index.astro` (+ `en/…`), `e2e/presentateur.spec.ts`.

- [ ] Touche « P » ou bouton (discret, coin, ≥ 44 px) : ouvre la vue présentateur dans une nouvelle fenêtre ; elle montre la diapositive courante, la suivante, les notes, un chronomètre (démarre à l'ouverture, bouton remise à zéro) ; synchronisation dans les deux sens par `BroadcastChannel('diaporama-<slug>-<langue>')`.
- [ ] e2e : deux pages du même contexte, avancer dans l'une avance l'autre ; les notes de la carte d'essai sont visibles dans la vue présentateur et absentes de la vue projetée ; commit.

### Task 4: PowerPoint

**Files:** Create `src/exports/pptx.ts`, `src/exports/pptx.test.ts`; Modify `package.json` (devDependency `pptxgenjs`).
**Consumes:** `planDiapositives` et ses constantes.
**Produces:** `async function ecrirePptx(lecon: Lecon, langue: Langue, dossierLecon: string, sortie: string): Promise<void>`.

- [ ] Mise en page 16:9 (13,333 × 7,5 pouces), coordonnées converties depuis 1280 × 720 ; mêmes types de diapositives que la page ; images insérées depuis les fichiers WebP de la leçon (convertir en PNG si `pptxgenjs` ne prend pas le WebP, via le paquet déjà présent pour la livraison des images ou `sharp` s'il est déjà installé — vérifier) ; étiquettes d'image en zones de texte posées aux mêmes x/y ; formules en texte à chasse fixe ; notes dans les notes ; note de génération sur la diapositive de titre.
- [ ] Test : écrire le .pptx de la leçon d'essai bilingue dans un dossier temporaire, l'ouvrir comme zip (`node:zlib` n'ouvre pas les zip : utiliser `pptxgenjs`… ou la dépendance zip déjà présente ; sinon `unzip -l` via `child_process` est refusé — choisir une petite lecture du répertoire central zip en TypeScript ou la dépendance `jszip` que pptxgenjs embarque), compter `ppt/slides/slideN.xml` = longueur du plan, vérifier qu'un `ppt/notesSlides/*.xml` contient le texte des notes ; commit.

### Task 5: Production à la publication, PDF, boutons

**Files:** Create `scripts/exports.ts`; Modify `package.json` (script `exports`), `.github/workflows/publier.yml` (étape `pnpm exports` après `pnpm build`), `src/components/Fiche.astro` (trois boutons), `src/lib/libelles.ts` (`diaporama`, `pdf`, `powerpoint`), `e2e/fiche.spec.ts`.

- [ ] `scripts/exports.ts` : lit les groupes (même logique que les pages, hors Astro : réutiliser `grouperVersions`/`pagesDeLangue` en chargeant les YAML comme `scripts/valider.ts`, en appliquant `typographierLecon`), sert `dist/` (`astro preview` sur un port libre ≠ 4321, ou un petit serveur statique Node), imprime chaque diaporama en PDF (`page.pdf({ width: '1280px', height: '720px', printBackground: true })`, après chargement des images et des polices), écrit chaque .pptx, mesure le débordement de chaque section et affiche les avertissements ; code de sortie non nul seulement si une production plante.
- [ ] Boutons sur la fiche (langue de la fiche) vers `diaporama/`, `<slug>[-en].pdf`, `<slug>[-en].pptx` (attribut `download` pour les deux fichiers).
- [ ] Contrôle : `pnpm build && pnpm exports` sur le vrai contenu ; lister les fichiers produits pour une leçon de 6e et une leçon NLP bilingue ; vérifier le nombre de pages d'un PDF (compter `/Type /Page` ou via Playwright) ; e2e des boutons ; commit ; push après contrôles complets.

### Task 6: Documentation

**Files:** Modify `TODO.md` (feuille de route : étape 2 faite ; avertissements de débordement éventuels), `docs/recettes/creer-une-lecon.md` (les exports sont automatiques ; les notes de l'orateur servent au diaporama et au PowerPoint), `AGENTS.md` si une règle change (le PowerPoint est une sortie, jamais une source).

- [ ] Commit.

### Task 7: Revue finale

- [ ] Relecteur indépendant (conception, code, captures du diaporama à 1280 × 720 et à 390 px, un PDF et un PowerPoint ouverts et regardés page par page pour une leçon de 6e et une leçon NLP) ; corrections ; push.
