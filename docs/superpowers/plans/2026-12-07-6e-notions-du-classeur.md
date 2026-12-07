# Leçons de 6e complétées avec les notions du classeur — plan d'exécution

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** deux leçons d'outils nouvelles et cinq leçons complétées, pour que chaque notion du classeur de 6e
ait une carte juste, simple et visuelle.

**Architecture:** contenu seulement (`contenu/6e/…`), écrit selon la recette `docs/recettes/creer-une-lecon.md`
et les règles de définition de la spec ; une tâche par leçon (ou paire de leçons), chacune : écriture,
vérification par un agent distinct, images Codex, contrôles, commit, publication.

**Tech Stack:** YAML de leçon (schéma `src/lecon/schema.ts`), Codex pour les images, cartes dessinées par code
(scripts existants des cartes de 6e) quand une vraie carte est nécessaire.

**Spec:** `docs/superpowers/specs/2026-12-07-6e-notions-du-classeur-design.md`

## Global Constraints

- Public : élève de 6e dyslexique. Une idée par carte ; mot-clé ; phrase courte ; image qui porte le sens ;
  « en savoir plus » de 30 à 60 mots ; chapitres avec vue d'ensemble, formule finale, 2 à 4 questions.
  Français seulement. Statut `brouillon`.
- Règles de définition (spec) : dire ce que la chose est ou ce qu'on compte, jamais un simple synonyme ;
  aucun mot difficile non expliqué ; une phrase de ~15 mots au plus ; l'image montre un exemple ; mots
  proches en deux cartes qui se répondent ; savoir-faire = méthode en 2-3 étapes + exemple + question.
- Le classeur (transcriptions `sources/_travail/scans-histoire-geo/transcription-{1,2,3}.md`) dit **quoi**
  enseigner, jamais **comment** : ne reprendre aucune formule, et ne reproduire aucune de ses erreurs (liste
  dans la spec, § Contraintes).
- Vie privée : rien sur l'élève, sa classe, son établissement, son professeur ni ses notes dans le dépôt,
  les commits ou le site ; ne rien copier des transcriptions sinon des notions générales du programme.
- Images : Codex seulement (`codex exec -s workspace-write -C 'C:\code\cours' "<consigne>" < /dev/null`,
  recette § 5, `scripts/livrer-images.mjs`) ; chaque image regardée ; pour une vraie carte géographique, une
  carte dessinée par code comme les cartes de 6e existantes (voir les leçons qui en ont et leurs scripts).
  Leçons de collège : pas de texte dans les illustrations ; un schéma peut porter quelques mots en français si
  la recette l'autorise pour la 6e (sinon étiquettes HTML de la carte — vérifier dans la recette).
- `ordre` : les deux leçons d'outils prennent `ordre: 1` dans leur matière ; les autres leçons de la matière
  sont décalées de 1 (aucune adresse n'en dépend).
- Règles du dépôt : commits sans co-auteur, identité `Thibaut <4925720+thibaut-d@users.noreply.github.com>`,
  `git add` explicite, jamais `--no-verify`, contrôle vie privée avant push, port 4321 interdit (e2e par
  configuration temporaire hors dépôt, port 4332 ; 4329 et 4330 occupés), `sources/` jamais versionné.
- Contrôles d'une tâche : `pnpm check && pnpm test && pnpm valider && pnpm build`, e2e,
  `APERCU=1 pnpm build` + `pnpm verifier-diaporamas` (0 erreur, 0 avertissement), `pnpm build`. Captures de
  la leçon à 390 et 1280 px regardées.

## Review Focus

- Une définition « juste » mais trop longue ou avec un mot non expliqué → relecture carte par carte dans la
  revue de chaque tâche.
- Calcul du siècle d'une date avant J.-C. (−753 → VIIIe s. av. J.-C. ; −3000 → XXXe s. av. J.-C. ; 2000 →
  XXe s.) → exemples vérifiés par le vérificateur, tâche 1.
- Directions et coordonnées approximatives d'une ville (degrés arrondis) cohérentes avec l'image → tâche 2.
- Chiffres de densité et de population datés et sourcés → tâche 5.
- Une carte ajoutée qui contredit une carte existante de la même leçon → revue des tâches 3 à 5.

---

### Task 1: Nouvelle leçon « Se repérer dans le temps »

**Files:** Create `contenu/6e/histoire/se-reperer-temps/` (`lecon.yaml`, images) ; Modify `ordre` des
autres leçons de `contenu/6e/histoire/*` (+1).

Contenu (spec) : frise chronologique (lire, placer, ordre chronologique) ; les grandes périodes sur une frise
(Préhistoire jusqu'à l'écriture, Antiquité… ; une carte, renvoi aux leçons pour les définitions) ; avant /
après J.-C. (« avant notre ère » = « av. J.-C. » ; compter à rebours avant l'an 1 ; pas d'an 0) ; siècle,
millénaire ; trouver le siècle d'une date (après et avant J.-C., dates en « 00 ») ; chiffres romains (I V X
L C D M, addition, soustraction, où on les voit) ; sources de l'historien (écrites, matérielles /
archéologiques, iconographiques, orales ; faite à l'époque ou bien plus tard).

- [ ] Step 1 : écrire `lecon.yaml` (recette § 3-4, règles de définition), `pnpm valider`.
- [ ] Step 2 : demande de vérification (`docs/recettes/consigne-verificateur.md`) dans
  `sources/_travail/se-reperer-temps/verification.md` ; **pause** pour l'agent vérificateur distinct ;
  corriger.
- [ ] Step 3 : images Codex, chacune regardée ; refaire les fausses.
- [ ] Step 4 : contrôles complets, captures ; commit `6e histoire : se repérer dans le temps` ; push.

### Task 2: Nouvelle leçon « Se repérer sur la Terre »

**Files:** Create `contenu/6e/geographie/se-reperer-terre/` ; Modify `ordre` des autres leçons de
`contenu/6e/geographie/*` (+1).

Contenu (spec) : points cardinaux, rose des vents, directions intermédiaires, donner la direction d'un trajet
(méthode + exemple sur un planisphère) ; globe et planisphère ; équateur, pôles, deux hémisphères ;
parallèles (dont tropiques) et méridiens (dont Greenwich 0°) ; latitude et longitude (en degrés, N/S, E/O ;
repérer une ville) ; six continents, cinq océans, « planète bleue » ; lire un graphique (circulaire, barres,
courbe) si la place le permet.

- [ ] Steps 1 à 4 de la tâche 1 ; commit `6e géographie : se repérer sur la Terre`.

### Task 3: Compléter « Les premiers humains » et « Vivre au Paléolithique »

**Files:** Modify `contenu/6e/histoire/premiers-humains/lecon.yaml`, `contenu/6e/histoire/paleolithique/lecon.yaml`
(+ images des cartes ajoutées).

Notions à garantir (spec) : Préhistoire, Paléolithique, australopithèque (pas un *Homo*), *Homo habilis*,
*Homo erectus* (feu), Néandertal, *Homo sapiens* (Afrique, il y a environ 300 000 ans), migrations, nomade,
chasse-pêche-cueillette, campement (Pincevent), art pariétal, feu. Relire d'abord ; ajouter une carte par
notion absente ; corriger toute carte qui contredit une notion juste ; ne rien réécrire de bon.

- [ ] Step 1 : rapport d'écart (notion → carte existante, absente ou à corriger) dans le rapport de tâche ;
  modifications.
- [ ] Steps 2 à 4 de la tâche 1 (vérification ciblée sur les cartes ajoutées ou modifiées) ; commit
  `6e histoire : premiers humains et Paléolithique complétés`.

### Task 4: Compléter « La révolution néolithique » et « Premiers États, premières écritures »

**Files:** Modify `contenu/6e/histoire/neolithique/lecon.yaml`, `contenu/6e/histoire/premiers-etats/lecon.yaml`.

Notions (spec) : Néolithique (pierre polie, −10 000), « révolution » lente, agriculture, élevage,
domestication, sédentaire (contraire de nomade), défricher, foyers de l'agriculture, poterie, tissage, troc,
mégalithe / menhir / dolmen, hausse de la population ; écriture, Orient ancien, cité-État (Ur), État, roi,
polythéisme, temple / ziggourat, irrigation, scribe.

- [ ] Même déroulé que la tâche 3 ; commit `6e histoire : Néolithique et premiers États complétés`.

### Task 5: Compléter « Où vivent les humains ? »

**Files:** Modify `contenu/6e/geographie/population-mondiale/lecon.yaml`.

Notions (spec) : population mondiale (chiffre daté), densité (moyenne d'habitants par km² ; pas une distance ;
calcul et comparaison Brésil / Australie, chiffres vérifiés et datés), foyer de peuplement, vide humain,
contrainte naturelle (froid, aridité, forêt dense, montagne ; Sahara, Amazonie, Grand Nord canadien,
Sibérie, désert australien), natalité, mortalité, fécondité, croissance démographique (naissances − décès,
et migrations), migrations, front pionnier (Amazonie), pays émergents (Chine, Inde, Brésil), trois grands
foyers.

- [ ] Même déroulé que la tâche 3 ; commit `6e géographie : vocabulaire de la population mondiale` ;
  TODO.md : ligne de suivi (sans rien sur l'élève).
