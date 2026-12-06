# Sujets et cours « Vision transformers » — plan d'exécution

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** des étiquettes de sujet filtrables sur l'accueil des cours, puis un cours de 4 leçons sur les vision
transformers (cartes intuitives, « En savoir plus » exacts, schémas partout), en anglais et en français.

**Architecture:** partie A : champ `sujets` (liste fermée dans `src/lecon/sujets.ts`), troisième rangée de
filtres branchée sur la logique pure de `src/lecon/filtres.ts` (adresse `?sujet=`, stockage), pastilles sur
tuiles et fiches, alignement vérifié par `pnpm valider`. Partie B : quatre leçons écrites selon la recette
`docs/recettes/creer-une-lecon.md`, une tâche par leçon (texte anglais, vérification par un agent distinct,
schémas Codex, traduction française, contrôles, publication).

**Tech Stack:** Astro 7, zod, vitest, Playwright, Codex (`codex exec`) pour les images, sharp.

**Spec:** `docs/superpowers/specs/2026-12-06-sujets-et-cours-vit-design.md`

## Global Constraints

- Sujets : identifiants `nlp`, `llm`, `computer-vision` ; libellés fr « NLP », « LLM », « Vision par
  ordinateur » ; en « NLP », « LLMs », « Computer vision ». Identifiant inconnu = erreur de validation.
- Aucune adresse ni matière ne change. Les leçons ViT : `contenu/superieur/data-sciences/vit-…/`,
  `matiere: data-sciences`, `matiereLibelle: Data Sciences` (comme le cours NLP), `sujets: [computer-vision]`,
  `statut: brouillon`, version principale `lecon.yaml` en anglais (`langue: en`), traduction `lecon.fr.yaml`.
- Public : master ; supposés connus réseaux de neurones et CNN ; attention et transformers construits depuis
  zéro, l'attention expliquée directement sur des patchs.
- Carte : mot-clé en minuscules, phrase courte sans formule, ≤ 5 points, image qui montre le mécanisme ; on
  comprend sans ouvrir « En savoir plus ». « En savoir plus » : formules, dimensions sur ViT-B/16 (224 × 224,
  patchs 16 × 16, 196 + 1 jetons, D = 768, 12 têtes de 64, MLP 3072, 12 blocs), exemple chiffré, schéma
  technique `enSavoirPlusImage` ; jusqu'à ~250 mots quand l'exactitude l'exige.
- Schémas : Codex seulement (`codex exec -s workspace-write -C 'C:\code\cours' "<consigne>" < /dev/null`),
  modèle de prompt de la recette § 5 (image 4:3 remplie, ≤ ~10 étiquettes anglaises, flèches « from X to Y »,
  mots exacts, sigles en capitales, formules simples autorisées : `QKᵀ`, `√d`, `softmax`, dimensions) ;
  livraison par `scripts/livrer-images.mjs` (recette § 5). **Chaque image regardée** mot à mot et chiffre à
  chiffre ; refaite si fausse. Images partagées entre fr et en.
- Exactitude : chiffres et faits tirés des articles d'origine (ViT, Vaswani et al., DeiT, Swin, MAE, DINO,
  CLIP, DETR, SAM selon la leçon), cités dans `sources` avec lien ; vérification par un agent distinct
  (`docs/recettes/consigne-verificateur.md`) avant les images.
- Langue : en français, terme français d'abord puis anglais entre parenthèses ; schémas en anglais ; jamais
  « collège » en anglais ; typographie française appliquée au rendu (ne pas mettre d'espaces insécables à la
  main sauf si la recette le dit).
- Règles du dépôt : commits sans co-auteur, identité `Thibaut <4925720+thibaut-d@users.noreply.github.com>`,
  `git add` explicite, jamais `--no-verify`, contrôle vie privée avant push, port 4321 interdit (e2e par
  configuration temporaire hors dépôt, port ≥ 4332 ; 4329 et 4330 occupés), `sources/` jamais versionné.
- Contrôles d'une tâche : `pnpm check && pnpm test && pnpm valider && pnpm build`, e2e, `APERCU=1 pnpm build`
  puis `pnpm verifier-diaporamas` (0 erreur, 0 avertissement ; si un « En savoir plus » déborde, raccourcir le
  texte), puis `pnpm build` normal.
- Publication directe sur main à la fin de chaque tâche (contrôles verts, contrôle vie privée, push, CI verte).

## Review Focus

- Leçon NLP vue en français alors que le filtre « Sujet » est stocké depuis l'accueil anglais : filtres
  nettoyés des valeurs inconnues, aucune tuile perdue → test unitaire `nettoyer` avec sujets, tâche 1.
- Accueil sans aucune leçon à sujet (contenu de test sans sujets, ou brouillons masqués) : pas de rangée vide
  → test unitaire `boutonsSujets([])`, tâche 1.
- Traduction dont `sujets` diffère de la version principale → erreur `pnpm valider`, test tâche 1.
- « En savoir plus » long à très grande taille de texte, sur téléphone : rien ne déborde de la carte →
  e2e existants + capture à 390 px d'une leçon ViT, tâches 2 à 5.
- Schéma dont un chiffre contredit le texte (ex. 196 vs 197 jetons) → relecture image par image consignée dans
  le rapport de chaque tâche de leçon.

---

### Task 1: Sujets en étiquettes

**Files:**
- Create: `src/lecon/sujets.ts`, `src/lecon/sujets.test.ts`
- Modify: `src/lecon/schema.ts` (champ `sujets` facultatif, défaut `[]`), `src/lecon/filtres.ts` (+ tests),
  `src/scripts/filtres-accueil.ts`, `src/components/Accueil.astro`, `src/components/TuileLecon.astro`,
  `src/components/Fiche.astro`, `src/lib/libelles.ts` (« Sujet » / « Topic »), `scripts/valider.ts`
  (alignement de `sujets` entre versions), `src/lecon/catalogue.ts` si le type d'entrée l'exige
- Modify: les `lecon*.yaml` des 7 leçons `contenu/superieur/data-sciences/nlp-*` (`sujets: [nlp]`, et
  `[nlp, llm]` pour `nlp-llm-agents` et `nlp-rag`)
- Modify: `e2e/contenu-test/…` (deux leçons de test avec sujets), `e2e/navigation.spec.ts` (rangée Sujet)
- Modify: `docs/recettes/creer-une-lecon.md` § 4 (le champ `sujets`), `AGENTS.md` § 6 (une ligne)

**Interfaces:**
- Produces: `SUJETS: readonly { id: SujetId; fr: string; en: string }[]`, `type SujetId`,
  `libelleSujet(id: SujetId, langue: Langue): string` dans `src/lecon/sujets.ts` ;
  `type Filtres = { publics: string[]; matieres: string[]; sujets: string[] }` ;
  `boutonsSujets(lecons: EntreeLecon[], langue?: Langue): { id: SujetId; libelle: string }[]` (ordre de
  `SUJETS`, seulement les sujets présents) ; `estMontree(lecon: { public; matiere; sujets: string[] }, f)` :
  filtre sujets vide = tout passe, sinon au moins un sujet commun ; `nettoyer(f, publics, matieres, sujets)` ;
  `lireAdresse`/`ecrireAdresse` gèrent `sujet=` ; tuile : attribut `data-sujets` (identifiants séparés par
  des espaces).

- [ ] **Step 1: Tests unitaires** (sujets.test.ts, filtres.test.ts) :

```ts
expect(libelleSujet('computer-vision', 'fr')).toBe('Vision par ordinateur');
expect(boutonsSujets([])).toEqual([]);
expect(estMontree({ public: 'superieur', matiere: 'data-sciences', sujets: ['nlp', 'llm'] }, { publics: [], matieres: [], sujets: ['llm'] })).toBe(true);
expect(estMontree({ public: 'superieur', matiere: 'data-sciences', sujets: [] }, { publics: [], matieres: [], sujets: ['llm'] })).toBe(false);
expect(ecrireAdresse({ publics: [], matieres: [], sujets: ['nlp', 'computer-vision'] })).toBe('?sujet=nlp,computer-vision');
expect(lireAdresse('?sujet=nlp')).toEqual({ publics: [], matieres: [], sujets: ['nlp'] });
expect(nettoyer({ publics: [], matieres: [], sujets: ['nlp', 'inconnu', 'nlp'] }, [], [], ['nlp'])).toEqual({ publics: [], matieres: [], sujets: ['nlp'] });
```
  + test de validation : une traduction dont `sujets` diffère → erreur ; un identifiant inconnu → erreur de
  schéma.
- [ ] **Step 2:** tests → FAIL. **Step 3:** implémenter. **Step 4:** e2e : rangée « Sujet » présente sur
  l'accueil de test, un clic filtre les tuiles et écrit `?sujet=` ; pastille de sujet sur une tuile et en tête
  de leçon ; Axe sans violation ; tests existants des filtres inchangés.
- [ ] **Step 5:** contrôles complets verts ; commit `Sujets : étiquettes filtrables (NLP, LLM, vision par
  ordinateur) sur l'accueil des cours` ; contrôle vie privée ; push ; CI verte.

### Task 2: Leçon 1 — « Attention, on images »

**Files:**
- Create: `contenu/superieur/data-sciences/vit-attention/lecon.yaml`, `lecon.fr.yaml`, images `*.webp`
- (sources de travail éventuelles dans `sources/_travail/vit-attention/`, jamais versionnées)

**Interfaces:**
- Consumes: champ `sujets` (tâche 1).
- Produces: slug `vit-attention`, `ordre` choisi pour que les quatre leçons ViT se suivent après les leçons NLP
  (vérifier le tri de `grouperParMatiere` : public, `ordre`, titre).

Contenu (spec, leçon 1) : patchs, un vecteur par patch (projection linéaire), requêtes / clés / valeurs,
score par produit scalaire, √d, softmax, somme pondérée, plusieurs têtes, matrice d'attention ; explication
directement sur des patchs. Formule finale de chapitre et questions comme la recette le dit.

- [ ] **Step 1:** écrire `lecon.yaml` (anglais) selon la recette § 3-4 et les contraintes globales, avec un
  `aGenerer` par carte et un `enSavoirPlusImage.aGenerer` dans presque chaque carte (prompts au modèle § 5).
- [ ] **Step 2:** `pnpm valider` vert ; vérification par un agent distinct (consigne vérificateur) ; corriger
  chaque erreur signalée ; consigner les corrections dans le rapport.
- [ ] **Step 3:** images : consigne Codex, livraison `livrer-images.mjs`, **regarder chaque image** ; refaire
  les fausses ; `pnpm valider` (plus aucun `aGenerer`).
- [ ] **Step 4:** `lecon.fr.yaml` (recette « Ajouter une traduction ») ; `pnpm valider` (alignement).
- [ ] **Step 5:** contrôles complets ; captures de la leçon (1280 et 390, clair et sombre, une carte avec
  « En savoir plus » ouvert) regardées ; commit `Vision transformers, leçon 1 : l'attention sur des images` ;
  contrôle vie privée ; push ; CI verte.

### Task 3: Leçon 2 — « The transformer block »

Même structure que la tâche 2. Slug `vit-transformer-block`. Contenu (spec, leçon 2) : attention multi-têtes +
MLP à deux couches, connexions résiduelles, LayerNorm (pré-normalisation), empilement de blocs, encodage de
position (pourquoi l'attention seule ignore la place ; encodage appris dans ViT). Renvoie à la leçon 1 pour
l'attention (un rappel en une carte au plus). Commit `Vision transformers, leçon 2 : le bloc transformer`.

- [ ] Steps 1 à 5 de la tâche 2, appliqués à cette leçon.

### Task 4: Leçon 3 — « The Vision Transformer (ViT) »

Même structure. Slug `vit-vision-transformer`. Contenu (spec, leçon 3) : chaîne complète 224 × 224 × 3 → 196
patchs → plongements 768 + [CLS] + position → 12 blocs → tête ; ViT-B/L/H (tailles et nombres de paramètres
de l'article) ; comparaison CNN (biais inductifs, besoin de données, champ réceptif global, coût quadratique) ;
entraînement (ImageNet-21k, JFT-300M, ajustement ; DeiT : augmentation, régularisation, jeton de
distillation, ImageNet-1k seul). Commit `Vision transformers, leçon 3 : le ViT complet`.

- [ ] Steps 1 à 5 de la tâche 2, appliqués à cette leçon.

### Task 5: Leçon 4 — « After ViT »

Même structure. Slug `vit-after-vit`. Contenu (spec, leçon 4), niveau boussole : Swin (fenêtres décalées,
hiérarchie), MAE (75 % de patchs masqués, reconstruction), DINO (élève et professeur), ViT encodeur des modèles
multimodaux (CLIP, LLM qui voient), DETR et SAM si la place le permet. Commit `Vision transformers, leçon 4 :
après le ViT`.

- [ ] Steps 1 à 5 de la tâche 2, appliqués à cette leçon.
- [ ] Step 6: `TODO.md` : cours ViT écrit en brouillon (relecture de l'auteur), sujets en place ; commit et push
  avec la leçon.
