# Industrialiser des systèmes agentiques — plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** publier en brouillon la leçon bilingue « Industrialiser des systèmes agentiques » (environ 45 cartes,
9 chapitres, un schéma SVG par carte).

**Architecture :** `lecon.yaml` (schéma `src/lecon/schema.ts`) et `lecon.en.yaml` dans
`contenu/superieur/data-sciences/industrialiser-des-systemes-agentiques/` ; schémas générés par
`scripts/schemas/industrialiser-des-systemes-agentiques.mjs` dans `schemas/*.svg`, convertis en WebP par
`scripts/svg-en-webp.mjs`.

**Tech Stack :** Astro, YAML, Node (sharp). Node s’active dans Git Bash par `eval "$(fnm env --shell bash)"; fnm use`.

**Spec :** [docs/superpowers/specs/2026-12-17-industrialiser-des-systemes-agentiques-design.md](../specs/2026-12-17-industrialiser-des-systemes-agentiques-design.md)

## Global Constraints

- Aucun code dans `phrases` ; code et calculs seulement dans `enSavoirPlus`, lignes `= …`, au plus quatre lignes de code par carte.
- Pool de paiement **de 40 à 10** connexions (valeur des leçons jumeaux déjà écrites), délai de la passerelle 30 s, R1 30 002 ms, R2 210 ms, R3 30 006 ms.
- `ordre: 28`, `sujets: [llm, mlops]`, `statut: brouillon`, `credit: originale` pour chaque schéma.
- SVG : viewBox `0 0 800 600`, premier élément `<rect>` blanc plein cadre, police ≥ 28, au plus 10 `<text>`, texte anglais en minuscules, tout le texte du dessin repris dans l’`alt`.
- Mots-clés en minuscules ; terme français d’abord, anglais entre parenthèses (« bail (lease) »).
- `git add` avec chemins explicites ; aucun `Co-Authored-By` ; messages en français.

## Review Focus

- Chronologie du bail : à t = 5 exactement le bail de A est fini ; B prend la tentative 2 ; avec un seul crédit, la prise de B échoue (état `budget`). Le relecteur rejoue.
- Budget initial = solde + essais (faux conflit du chapitre 2) ; les cinq dossiers : direct 1/1, negation 1/1, reprise 2/0, limite 1/0, inconnu 1/1 ; 10 soumissions, 5 dossiers, 6 tentatives.
- Les deux « 30 s » (échéance de l’enquête, délai de la passerelle) ne sont jamais confondus.
- Aucune carte ne laisse l’agent modifier la taille du pool sans validation humaine.
- Chaque nom Docker/Kubernetes/SQLite est dans la fiche de faits avec son URL.

---

### Tâche 1 : fiche de faits

**Files :** Create `docs/recherche/2026-12-17-industrialisation-faits.md`

- [ ] Vérifier dans les documentations officielles et écrire, pour chaque nom (liste de la spec, § Vérification), le nom exact, une phrase, l’URL. Signaler tout point du brouillon contredit par la documentation.
- [ ] Commit « Rassembler les faits vérifiés sur l’industrialisation des agents ».

### Tâche 2 : leçon française (chapitres 1 à 9)

**Files :** Create `contenu/superieur/data-sciences/industrialiser-des-systemes-agentiques/lecon.yaml`

- [ ] Écrire l’introduction, puis les neuf chapitres de la spec (introduction, `ensemble: {type: mosaique}`, cartes, questions). Chaque carte : `motCle`, `phrases`, `image` (`fichier: NN-mot.webp`, `alt`, `credit: originale`), `enSavoirPlus` de 60 à 150 mots. Exercices interactifs là où un calcul ou un choix s’y prête.
- [ ] `pnpm valider` : seuls manquent les WebP (attendu avant la tâche 3).

### Tâche 3 : schémas

**Files :** Create `scripts/schemas/industrialiser-des-systemes-agentiques.mjs`, `…/schemas/*.svg`, `…/*.webp`

- [ ] Un schéma par carte, mêmes noms de fichiers que la tâche 2, helpers repris de `scripts/schemas/concevoir-des-outils-mcp.mjs`.
- [ ] `node scripts/schemas/industrialiser-des-systemes-agentiques.mjs <leçon>/schemas` puis `node scripts/svg-en-webp.mjs <leçon>` : code 0.
- [ ] Regarder chaque WebP ; corriger chevauchements, texte coupé, sens faux. Aligner chaque `alt` sur le texte dessiné.
- [ ] Contrôles complets verts, captures 390 et 1280 px, commit et push de la leçon française.

### Tâche 4 : relecture par un agent distinct

- [ ] Un sous-agent relit faits (contre la fiche de faits), chiffres rejoués, langue, schémas, puis applique « Relire pour comprendre ». Corriger, contrôles, commit.

### Tâche 5 : traduction anglaise

**Files :** Create `…/lecon.en.yaml`

- [ ] Traduction complète par un sous-agent ; vérification par un autre agent distinct. `pnpm valider` contrôle l’alignement.
- [ ] Contrôles complets, commit, push, `gh run list` vert ; TODO.md mis à jour.
