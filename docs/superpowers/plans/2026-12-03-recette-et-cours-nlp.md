# Recette « créer une leçon » et cours NLP — plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convertir *Introduction to NLP* en cinq leçons du site, mises à jour, en écrivant au passage la recette « créer une leçon ».

**Architecture:** Du contenu, pas du code : un `lecon.yaml` par leçon dans `contenu/superieur/data-sciences/`, des images commandées à Codex puis converties en WebP, et un document `docs/recettes/creer-une-lecon.md` écrit pendant la leçon pilote puis éprouvé sur les quatre suivantes. Le site existant affiche déjà le public `superieur`, la langue `en` et plusieurs chapitres.

**Tech Stack:** YAML validé par zod (`src/lecon/schema.ts`), Astro, `codex exec` pour les images, Pillow (Python 3, `python -I`) pour la conversion WebP, Playwright pour les captures.

**Spec:** [docs/superpowers/specs/2026-12-03-recette-et-cours-nlp-design.md](../specs/2026-12-03-recette-et-cours-nlp-design.md)

## Global Constraints

- Leçons : `public: superieur`, `matiere: data-sciences`, `matiereLibelle: Data Sciences`, `langue: en`, `statut: brouillon` ; dossiers `contenu/superieur/data-sciences/<slug>/`, `ordre` 1 à 5 : `nlp-domains`, `nlp-words-to-numbers`, `nlp-text-analysis`, `nlp-architectures`, `nlp-real-project`.
- Source : `sources/cours/introduction-au-nlp-fac-16x9/complet/Introduction to NLP.pptx.pdf` (75 diapositives), texte extrait ; jamais versionnée ni recopiée telle quelle.
- Objectif supérieur : 15 à 30 cartes par leçon (avertissement de `pnpm valider`, pas un blocage).
- Une idée par carte ; mots-clés en minuscules grasses ; pas d'emoji, pas d'italique ; listes longues en `points` triés ou en `notes`.
- HTML d'abord ; sinon image Codex (`aGenerer` → `fichier` + `credit: generee`) en 4:3 paysage, livrée en WebP 1600 × 1200, manifeste `images.json` (`fichier`, `alt`, `prompt`) comme `contenu/6e/histoire/paleolithique/images.json`.
- Texte dans une image : seulement schéma ou infographie, en anglais, chaque mot vérifié, tout le texte repris dans `alt`.
- Images des diapositives : seules les deux en CC BY-SA 4.0 (neurone biologique, réseau convolutif) peuvent être reprises, avec `credit: { auteur, licence, url }` ; tout le reste est redessiné.
- Vie privée : articles Medium du cours cités comme sources ordinaires, sans dire qu'ils sont de l'auteur ; pas de lien vers le carnet Colab ; aucun nom d'entreprise pour le projet de la leçon 5 ; exemple « enfants, conjoint… » reformulé sans allusion familiale.
- Mise à jour : sources premières trouvées sur le web, citées dans `sources:` ; vérification par un agent distinct de l'auteur de la leçon, avec accès au web.
- Commits : identité `Thibaut <4925720+thibaut-d@users.noreply.github.com>`, sans co-auteur, `git add` par chemins explicites, contrôle `git log -p origin/main..HEAD | node scripts/verifier-prive.mjs --stdin` avant chaque push.

## Review Focus

1. **Texte anglais long à 320 et 390 px** : mots techniques longs (« lemmatization », « backpropagation ») sans débordement horizontal ; vérifier sur capture et avec le test e2e de défilement horizontal.
2. **Texte faux dans un schéma généré** : une faute ou une flèche dans le mauvais sens enseigne une erreur ; chaque image regardée en taille réelle, mot par mot.
3. **Affirmations datées ou fausses en 2026** (noms de modèles, « state of the art », bibliothèques abandonnées) : chaque affirmation de mise à jour a une source citée.
4. **Fuite d'information personnelle** : nom d'entreprise, lien Colab, allusion familiale ; `verifier-prive` ne connaît pas tout, relire à l'œil.
5. **Questions de fin de chapitre** dont la réponse n'est pas dans les cartes : chaque réponse doit se déduire de la leçon.

---

### Task 1: Leçon pilote « NLP: what for? » — texte

**Files:**
- Create: `contenu/superieur/data-sciences/nlp-domains/lecon.yaml`
- Create: `public/pictos/<nom>.svg` (seulement les pictogrammes qui manquent, même style que les existants : trait `currentColor`, viewBox identique)
- Create: `docs/recettes/creer-une-lecon.md` (étapes 1 à 4 de la conception § 7)

**Interfaces:**
- Consumes: schéma `src/lecon/schema.ts` (champs `points`, `notes`, `enSavoirPlus`, `questions`, `ensemble`) ; modèles `contenu/6e/histoire/paleolithique/lecon.yaml`.
- Produces: la leçon en brouillon avec ses `aGenerer` ; le début de la recette, dont les tâches 4 à 7 suivent les étapes.

- [ ] **Step 1: Extraire le savoir** des diapositives 1 à 20 (couverture, présentation, Domains) et lister ce qui est gardé, corrigé, ajouté (LLM généralistes multitâches, assistants et agents comme cas d'usage), avec une source web première pour chaque ajout. Noter ce geste dans la recette (étape 2).
- [ ] **Step 2: Découper** en cartes (15 à 30) et en chapitres si utile ; une question de fin de chapitre par notion clé, réponse déductible des cartes. Noter le geste (étape 3).
- [ ] **Step 3: Écrire `lecon.yaml`** : en-tête commenté (source, frontière avec les cours LLM et agents), champs de la contrainte globale, `resume`, `sources:`, cartes, `aGenerer` pour chaque visuel que le HTML ne fait pas. Noter le geste (étape 4) avec un modèle d'en-tête pour le supérieur.
- [ ] **Step 4: Valider**

Run: `pnpm valider`
Expected: 0 erreur ; un avertissement seulement si l'objectif de cartes est dépassé, à justifier dans la recette.

- [ ] **Step 5: Capture** de la leçon à 390 et 1280 px (`pnpm apercu`, Playwright) et la regarder : pas de débordement, mots-clés lisibles.
- [ ] **Step 6: Commit**

```bash
git add contenu/superieur/data-sciences/nlp-domains/lecon.yaml docs/recettes/creer-une-lecon.md public/pictos/<nouveaux>.svg
git commit -m "Leçon pilote NLP: what for? (texte) et début de la recette"
```

### Task 2: Leçon pilote — images

**Files:**
- Create: `contenu/superieur/data-sciences/nlp-domains/*.webp`, `contenu/superieur/data-sciences/nlp-domains/images.json`
- Modify: `contenu/superieur/data-sciences/nlp-domains/lecon.yaml` (`aGenerer` → `fichier`, `credit: generee`)
- Modify: `docs/recettes/creer-une-lecon.md` (étape 5)

**Interfaces:**
- Consumes: les `aGenerer` de la tâche 1 ; `codex exec -s workspace-write -C C:\code\cours "<consigne>"` (CLAUDE.md).
- Produces: images livrées ; la procédure de livraison écrite dans la recette (conversion, manifeste) que les tâches 5 à 7 réutilisent.

- [ ] **Step 1:** Lancer Codex en arrière-plan avec, pour chaque image, le prompt `aGenerer`, le chemin PNG de sortie dans un dossier de travail hors du dépôt, et la demande de lister les fichiers écrits ; ne pas lui demander de commiter.
- [ ] **Step 2:** Regarder chaque image (outil Read) : sujet juste, schéma exact, chaque mot écrit correct, rien d'inventé ; sinon relancer avec une consigne corrigée.
- [ ] **Step 3:** Convertir chaque PNG retenu en WebP 1600 × 1200 (Pillow, recadrage centré au 4:3, qualité 85), nommé `NN-<mot>.webp` ; écrire `images.json` (`fichier`, `alt`, `prompt`) ; remplacer chaque `aGenerer` dans `lecon.yaml`.
- [ ] **Step 4:** Écrire l'étape 5 de la recette (commande Codex type, critères de refus, commande de conversion, format du manifeste).
- [ ] **Step 5: Contrôles**

Run: `pnpm valider && pnpm build`
Expected: 0 erreur.

- [ ] **Step 6: Commit** (`git add` des WebP, `images.json`, `lecon.yaml`, recette ; message « Leçon pilote NLP: what for? : images »).

### Task 3: Leçon pilote — vérification, puis validation de l'auteur

**Files:**
- Modify: `contenu/superieur/data-sciences/nlp-domains/lecon.yaml` (corrections)
- Modify: `docs/recettes/creer-une-lecon.md` (étapes 6 et 7, consigne type du vérificateur)

- [ ] **Step 1:** Un agent distinct (accès web) vérifie : chaque affirmation contre une source, anglais et orthographe, chaque image regardée, vie privée (contrainte globale), questions déductibles des cartes. Il rend une liste de corrections ; il ne modifie rien.
- [ ] **Step 2:** Appliquer les corrections retenues ; écrire la consigne type du vérificateur dans la recette.
- [ ] **Step 3: Contrôles complets**

Run: `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e`
Expected: tout vert.

- [ ] **Step 4:** Captures 390 et 1280 px regardées ; commit, contrôle de vie privée, push (la leçon en brouillon est relisible sur le site publié, comme les leçons de 6e).
- [ ] **Step 5: Arrêt** : présenter la leçon et la recette à l'auteur ; attendre sa validation ou ses corrections avant la tâche 4. Ses remarques générales vont dans la recette.

### Task 4: Leçon « From words to numbers »

Suivre la recette telle qu'écrite (texte → images → vérification), diapositives 21 à 35 (Vectorisation) ; ajouts : tokenisation en sous-mots des LLM (BPE), embeddings contextuels, embeddings par API.
**Files:** `contenu/superieur/data-sciences/nlp-words-to-numbers/` (`lecon.yaml`, images, `images.json`) ; `docs/recettes/creer-une-lecon.md` si un geste manque ou se révèle faux (noter chaque écart).
Contrôles complets verts, commit, push.

### Task 5: Leçon « Text analysis »

Recette ; diapositives 36 à 44 (Analysis) ; ajouts : recherche vectorielle, RAG mis à jour, extraction d'information par un LLM. Mêmes fichiers dans `nlp-text-analysis/`, mêmes contrôles.

### Task 6: Leçon « From neurons to transformers »

Recette ; diapositives 45 à 58 (Architectures) ; frontière de la conception § 8 (transformers en concepts ; une carte chacun pour préentraînement, fine-tuning, prompting ; une carte agents qui renvoie au cours dédié). Neurone biologique et réseau convolutif : reprendre les dessins CC BY-SA seulement si leur qualité suffit, avec crédit. Dossier `nlp-architectures/`, mêmes contrôles.

### Task 7: Leçon « A real-world project »

Recette ; diapositives 59 à 75 (Example, Resources) ; projet présenté sans nom d'entreprise, exemple reformulé sans allusion familiale, personnage fictif « Lea » gardé ; ajout : ce qu'on ferait en 2026 ; ressources actualisées (pas de lien Colab). Dossier `nlp-real-project/`, mêmes contrôles.

### Task 8: Recette finale et clôture

**Files:**
- Modify: `docs/recettes/creer-une-lecon.md` (écarts notés aux tâches 4 à 7 intégrés)
- Modify: `AGENTS.md` § 6 (une ligne qui renvoie à la recette, sans dupliquer ses règles)
- Modify: `TODO.md` (fait ; à relire par l'auteur : les cinq leçons ; ensuite : exports)

- [ ] **Step 1:** Relire la recette d'un bout à l'autre comme un agent qui ne connaît pas le dépôt ; intégrer les écarts.
- [ ] **Step 2:** `AGENTS.md` et `TODO.md`.
- [ ] **Step 3:** `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e` vert ; commit, contrôle de vie privée, push.
