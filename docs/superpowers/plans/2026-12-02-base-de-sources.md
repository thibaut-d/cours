# Base de sources — plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** ranger par cours et décrire, une image à la fois, toutes les fiches de `sources/a_trier/` et les
illustrations utiles des Téléchargements, chaque fiche ayant à côté d'elle un JSON de description.

**Architecture :** une petite chaîne d'outils Node (`scripts/sources/`), testée, qui ne fait que des choses
mécaniques et vérifiables : manifeste figé (empreintes, formats, dates C2PA), préclassement, planches de
vignettes, validation des JSON, rangement à essai à blanc, index par cours, contrôle final. Le jugement
(quel cours, quelle série, transcription, version retenue) est fait par des agents qui ouvrent les images,
et par l'auteur pour la liste des cours. Tout l'état intermédiaire vit dans `sources/_suivi/` (hors Git).

**Tech Stack :** Node 22 (`.mjs`, `node:fs`, `node:crypto`, `node:zlib`), zod 4 (déjà présent), Playwright
(déjà présent) pour les planches, vitest (`scripts/**/*.test.mjs`).

**Spec :** [docs/superpowers/specs/2026-12-01-base-de-sources-design.md](../specs/2026-12-01-base-de-sources-design.md)

## Global Constraints

- `sources/` n'est jamais versionné : seuls les scripts, leurs tests et les documents de `docs/` sont commités.
- Aucun détail personnel dans un fichier versionné ou un message de commit (AGENTS.md § 4) ; les crochets
  Git vérifient, ne jamais les contourner.
- Commits sans ligne `Co-Authored-By` ; messages en français ; `git add` avec chemins explicites.
- Contrôles avant chaque commit de code : `pnpm check && pnpm test && pnpm valider` (le chantier ne touche
  pas aux pages, `build` et `e2e` ne sont lancés qu'à la fin).
- Scripts écrits avec l'outil d'écriture de fichiers, **jamais par heredoc dans Bash** (incident Capsicum :
  expressions régulières corrompues).
- Les fichiers des Téléchargements sont **copiés, jamais déplacés ni supprimés** ; ceux de `sources/a_trier/`
  sont déplacés seulement après vérification SHA-256 de la copie.
- Aucun écrasement : un script qui trouverait un fichier existant à la destination s'arrête.
- Identité d'une image : son SHA-256 (64 caractères hexadécimaux minuscules).
- Formats permis : `A4-portrait | A5-portrait | 16:9 | carré | mobile | autre`.
- Natures permises : `fiche | illustration | apercu | graphique | hors-cours`.
- Préfixe de date des noms rangés : `AAAA-MM-JJTHHMM_` (sans deux-points, interdits sous Windows) ou
  `sans-date_`.
- Une seule question à la fois à l'auteur.

## Review Focus

1. **Noms exotiques** (apostrophe typographique `’`, caractères parasites cyrilliques ou CJK laissés par
   ChatGPT, espaces doubles) : la copie garde le nom tel quel derrière le préfixe de date → test dans la
   tâche 5.
2. **Deux images différentes au même nom de destination** : la seconde reçoit le suffixe `_<8 premiers
   caractères du sha>`, rien n'est écrasé → test dans la tâche 5.
3. **Rangement interrompu puis relancé** : une opération dont la destination existe avec la bonne empreinte
   et dont la source a disparu est comptée comme faite, pas refaite ni signalée en erreur → test dans la
   tâche 5.
4. **PNG tronqué, fichier vide ou image illisible dans `a_trier`** : le manifeste la marque `illisible`
   sans planter, et elle part dans `_a-classer/` → tests dans les tâches 2 et 5.
5. **JSON absent, invalide ou dont l'empreinte ne correspond pas à l'image** : l'essai à blanc le liste et
   l'application refuse de démarrer → test dans la tâche 5.

---

## Fichiers

```
scripts/sources/
  png.mjs                 lecture des blocs PNG : dimensions, date C2PA ou tIME, intégrité
  format.mjs              classement du format d'après dimensions et nom
  manifeste.mjs           construit le manifeste figé (+ CLI)
  prerouter.mjs           préclassement cours/série/nature (+ CLI), règles dans regles-cours.mjs
  regles-cours.mjs        indices de classement (sous-dossiers, mots du titre)
  planches.mjs            planches de vignettes numérotées par Playwright (+ CLI)
  contrat.mjs             schémas zod du JSON de fiche (complet et court)
  valider-fiches.mjs      valide un dossier de descriptions contre le manifeste (+ CLI : --cours, --routage, --groupes)
  routage.mjs             valide des entrées du routage, y reporte les corrections des descriptions (+ CLI)
  lots.mjs                découpe un cours en lots de description lot-NNN.txt (+ CLI)
  segments.mjs            noms de dossier sûrs (cours, séries), partagé
  suivi.mjs               écriture sûre des fichiers de suivi (copie datée, temporaire renommé)
  ranger.mjs              plan de rangement, essai à blanc, application, copie seule (+ CLI)
  index-cours.mjs         écrit INDEX.md de chaque cours (+ CLI)
  controle-final.mjs      réconciliation des totaux (+ CLI)
  consigne-description.md consigne remise aux agents qui décrivent les images
  outils-test.mjs         fabrique des PNG de test (blocs IHDR, caBX, tIME, IDAT, IEND)
  *.test.mjs              un fichier de test par module
sources/_suivi/           (hors Git) manifeste, routage, planches, descriptions, rapports, avancement
```

Chaque CLI s'exécute par `node scripts/sources/<module>.mjs …` et n'exporte sa logique que par des
fonctions pures testées ; la partie CLI se limite à lire les arguments et écrire les fichiers.

---

### Task 1 : lire les PNG et classer le format

**Files :**
- Create : `scripts/sources/outils-test.mjs`, `scripts/sources/png.mjs`, `scripts/sources/format.mjs`
- Test : `scripts/sources/png.test.mjs`, `scripts/sources/format.test.mjs`

**Interfaces :**
- Produces :
  - `fabriquerPng({ largeur, hauteur, c2pa?: string, time?: Date, tronque?: boolean }) -> Buffer`
    (outils-test ; `c2pa` = texte placé dans un bloc `caBX`, CRC calculés par `zlib.crc32`)
  - `lirePng(buffer: Buffer) -> { lisible: boolean, largeur: number|null, hauteur: number|null,
    dateGeneration: string|null, sourceDate: 'c2pa'|'tIME'|'aucune' }`
  - `classerFormat({ largeur, hauteur, nom }) -> 'A4-portrait'|'A5-portrait'|'16:9'|'carré'|'mobile'|'autre'`

- [ ] **Step 1 : écrire les tests qui échouent**

`png.test.mjs` :
- `lirePng(fabriquerPng({largeur:1055,hauteur:1491,c2pa:'…when 2026-11-20T22:40:43…'}))` →
  `{lisible:true, largeur:1055, hauteur:1491, dateGeneration:'2026-11-20T22:40:43', sourceDate:'c2pa'}`.
- un PNG avec seulement `time: new Date(Date.UTC(2026,9,17,7,16,59))` → `dateGeneration:'2026-10-17T07:16:59'`,
  `sourceDate:'tIME'`.
- un PNG avec `c2pa` **et** `time` → la date C2PA l'emporte.
- un PNG sans date → `dateGeneration:null, sourceDate:'aucune'`.
- `tronque:true` (pas de bloc `IEND`) → `lisible:false` ; `Buffer.alloc(0)` → `lisible:false` ; un JPEG
  (`Buffer.from([0xff,0xd8,0xff])`) → `lisible:false`, sans exception.
- une date ISO présente **hors** du bloc `caBX` (par exemple dans un `tEXt`) n'est pas prise.

`format.test.mjs` :
- `1055×1491` → `A4-portrait` ; `1748×2480` → `A5-portrait` ; `1055×1491` avec un nom contenant `A5` →
  `A5-portrait` ; `1672×941` et `1280×720` → `16:9` ; `1024×1024` → `carré` ; `941×2000` → `mobile` ;
  `1536×1024` → `autre` ; `null×null` → `autre`.

- [ ] **Step 2 : lancer les tests, vérifier qu'ils échouent**

Run : `pnpm vitest run scripts/sources/png.test.mjs scripts/sources/format.test.mjs`
Expected : FAIL (modules absents).

- [ ] **Step 3 : implémenter**

`lirePng` parcourt les blocs (longueur, type, données, CRC) ; date C2PA = premier motif
`/(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})/` dans les octets d'un bloc `caBX` ; `tIME` = 7 octets (année sur 2,
mois, jour, heure, minute, seconde). `classerFormat` : rapport `r = hauteur/largeur` ; `1.35 ≤ r ≤ 1.48` →
A4 ou A5 (A5 si dimensions `1748×2480` ou nom contenant `A5` en mot isolé ou entre `_`/`-`) ;
`0.52 ≤ r ≤ 0.60` → `16:9` ; `0.9 ≤ r ≤ 1.1` → `carré` ; `r > 1.6` → `mobile` ; sinon `autre`.

- [ ] **Step 4 : lancer les tests, vérifier qu'ils passent**

Run : `pnpm vitest run scripts/sources/png.test.mjs scripts/sources/format.test.mjs` → PASS.

- [ ] **Step 5 : commit**

```bash
git add scripts/sources/outils-test.mjs scripts/sources/png.mjs scripts/sources/format.mjs scripts/sources/png.test.mjs scripts/sources/format.test.mjs
git commit -m "Base de sources : lire la date de génération et le format des fiches"
```

---

### Task 2 : le manifeste figé

**Files :**
- Create : `scripts/sources/manifeste.mjs`
- Test : `scripts/sources/manifeste.test.mjs`

**Interfaces :**
- Consumes : `lirePng`, `classerFormat` (tâche 1).
- Produces :
  - `construireManifeste({ aTrier: string, reference: string, candidats: string[] }) -> Manifeste`
  - `Manifeste = { date: string, entrees: Entree[] }`,
    `Entree = { sha256, chemin, nom, origine: 'a_trier'|'telechargements'|'reference', octets, largeur,
    hauteur, format, dateGeneration, sourceDate, lisible, doublonDe: string|null }`
  - CLI : `node scripts/sources/manifeste.mjs --a-trier sources/a_trier --reference sources/chatgpt-6e
    --candidats sources/_suivi/candidats-telechargements.txt --sortie sources/_suivi/manifeste-AAAA-MM-JJ.json`
    (`candidats` : un chemin absolu par ligne ; la sortie existante n'est jamais écrasée).

- [ ] **Step 1 : écrire les tests qui échouent** (dossiers temporaires `fs.mkdtemp`, PNG de `fabriquerPng`)
- parcours récursif de `aTrier` (y compris sous-dossiers), images `.png .jpg .jpeg .svg` et `.png.crdownload`
  seulement ; les `.json` sont ignorés.
- deux fichiers identiques bit à bit dans `aTrier` : une entrée a `doublonDe:null`, l'autre `doublonDe` =
  chemin de la première (ordre : `reference` d'abord, puis `a_trier`, puis `telechargements`, puis ordre
  alphabétique du chemin).
- une image de `aTrier` identique à une image de `reference` → `doublonDe` = chemin dans `reference`.
- un `.png.crdownload` complet est lu comme un PNG ; un `.crdownload` tronqué → `lisible:false`.
- un fichier vide → entrée présente, `lisible:false`.
- un JPEG ou un SVG → `lisible:true`, `largeur/hauteur` `null`, `format:'autre'`, `sourceDate:'aucune'`.

- [ ] **Step 2 : lancer, vérifier l'échec** — `pnpm vitest run scripts/sources/manifeste.test.mjs` → FAIL.
- [ ] **Step 3 : implémenter** `construireManifeste` et la CLI (lecture en flux pour le SHA-256, refus
  d'écraser la sortie).
- [ ] **Step 4 : lancer, vérifier le succès** → PASS.
- [ ] **Step 5 : commit** — `git add scripts/sources/manifeste.mjs scripts/sources/manifeste.test.mjs`,
  message « Base de sources : manifeste figé des images à ranger ».

---

### Task 3 : préclassement et planches de vignettes

**Files :**
- Create : `scripts/sources/regles-cours.mjs`, `scripts/sources/prerouter.mjs`, `scripts/sources/planches.mjs`
- Test : `scripts/sources/prerouter.test.mjs`, `scripts/sources/planches.test.mjs`

**Interfaces :**
- Consumes : `Manifeste` (tâche 2).
- Produces :
  - `REGLES: Array<{ cours: string, motifs: RegExp[] }>` et `INDICES_DOSSIERS: Record<string, string>`
    (sous-dossier de `a_trier` → cours) dans `regles-cours.mjs`.
  - `prerouter(entree: Entree) -> { cours: string|null, nature: Nature|null, confiance: 'dossier'|'nom'|'aucune',
    raison: string }`
  - `Routage = Record<sha256, { cours, serie: string|null, nature, confiance, raison, valide: boolean }>`
  - CLI prerouter : `--manifeste … --sortie sources/_suivi/routage.json` (n'écrase pas un routage existant ;
    `--completer` ajoute seulement les empreintes absentes).
  - `fabriquerPlanches({ entrees: Entree[], parPlanche: 20, dossier: string, prefixe: string })
    -> Promise<Array<{ fichier: string, cases: Array<{ numero: number, sha256: string, nom: string }> }>>`
    (une page HTML en grille 5 × 4, numéro en gros, nom tronqué sous la vignette, capture Playwright
    `deviceScaleFactor: 1`, écrit `<prefixe>-NNN.png` et `<prefixe>-NNN.json`).
  - CLI planches : `--manifeste … --routage … --cours <slug>|--sans-cours --dossier sources/_suivi/planches`.

- [ ] **Step 1 : écrire les tests qui échouent**
- `prerouter` : une entrée dans `apercus-de-fiches/comprendre-et-agir/` → `cours:'comprendre-et-agir'`
  (valeur provisoire de `INDICES_DOSSIERS`), `nature:'apercu'`, `confiance:'dossier'` ; un nom `chart-1(4).png`
  → `nature:'graphique'` ; un nom contenant `nocicepteur` → cours douleur, `confiance:'nom'` ; un nom
  `Comparer plusieurs solutions.png` → `cours:null, confiance:'aucune'` (pas de règle assez sûre) ; une
  entrée avec `doublonDe` → `nature:null`, `raison:'doublon exact'`.
- `fabriquerPlanches` sur 23 PNG de test, `parPlanche: 20` → 2 planches, cases numérotées 1-20 puis 1-3,
  chaque `sha256` présent une fois, les deux PNG de planche existent et ne sont pas vides.

- [ ] **Step 2 : lancer, vérifier l'échec** → FAIL.
- [ ] **Step 3 : implémenter.** Les motifs de `REGLES` partent des mots relevés dans la conception (§ 4) et
  de l'échantillon des noms ; un motif n'entre que s'il ne capte pas de faux positif connu
  (`glycine` → douleur, jamais jardin ; `plante`, `potager`, `pimentier` → aucun cours, car ces fiches
  servent d'exemples dans Comprendre et agir et d'autres cours).
- [ ] **Step 4 : lancer, vérifier le succès** → PASS.
- [ ] **Step 5 : commit** — message « Base de sources : préclassement et planches de vignettes ».

---

### Task 4 : le contrat JSON et son validateur

**Files :**
- Create : `scripts/sources/contrat.mjs`, `scripts/sources/valider-fiches.mjs`, `scripts/sources/consigne-description.md`
- Test : `scripts/sources/contrat.test.mjs`, `scripts/sources/valider-fiches.test.mjs`

**Interfaces :**
- Consumes : `Manifeste` (tâche 2).
- Produces :
  - `schemaFiche` (nature `fiche` ou `illustration`, tous les champs de la conception § 6) et `schemaCourt`
    (natures `apercu | graphique | hors-cours` : `fichier_origine, sha256, format, date_generation, nature,
    visual_reviewed, rangement.cours, description`) ; `validerDescription(objet) -> { ok: boolean, erreurs: string[] }`
    choisit le schéma d'après `nature`.
  - `validerDossier({ dossier: string, manifeste: Manifeste }) -> { valides: number, erreurs: Array<{ fichier, erreurs }>,
    manquantes: string[] }` : un fichier `<sha256>.json` par image ; `sha256` du JSON = nom du fichier =
    empreinte d'une entrée du manifeste ; `visual_reviewed` doit valoir `true`.
  - CLI : `node scripts/sources/valider-fiches.mjs --dossier sources/_suivi/descriptions --manifeste …`
    (code de sortie 1 s'il y a une erreur ; `--lot <fichier>` limite le contrôle aux empreintes d'un lot).

- [ ] **Step 1 : écrire les tests qui échouent**
- l'exemple JSON de la conception § 6 (valeurs remplies) passe ; sans `qualite` → erreur nommant `qualite` ;
  `format:'A3'` → erreur ; `lisibilite:'moyenne'` → erreur (permis : `directe | correcte | chargée`) ;
  `exemple` hors de `pertinent | banal | discutable | sans objet` → erreur ; `retenue:true` sans `raison`
  → erreur.
- une description courte `nature:'apercu'` sans `contenu` passe ; la même avec `nature:'fiche'` échoue.
- `validerDossier` : un JSON dont `sha256` diffère de son nom de fichier → erreur ; une entrée du manifeste
  sans JSON → listée dans `manquantes` ; `visual_reviewed:false` → erreur.

- [ ] **Step 2 : lancer, vérifier l'échec** → FAIL.
- [ ] **Step 3 : implémenter** les schémas zod (enums de la conception) et `validerDossier`. Écrire
  `consigne-description.md` : la consigne complète remise à chaque agent qui décrit (ouvrir chaque image
  en taille réelle avec l'outil de lecture d'images ; transcrire fidèlement dans l'ordre de lecture, fautes
  comprises et recopiées dans `texte_faux` ; `idees` = une idée par future carte de site ; doutes factuels
  signalés sans vérifier ; critères de qualité de la conception § 7 ; natures courtes ; ne jamais classer
  d'après le nom seul ; écrire `sources/_suivi/descriptions/<sha256>.json` ; lancer `valider-fiches --lot`
  avant de rendre ; ne rien déplacer).
- [ ] **Step 4 : lancer, vérifier le succès** → PASS.
- [ ] **Step 5 : commit** — message « Base de sources : contrat de description des fiches et validateur ».

---

### Task 5 : le rangement

**Files :**
- Create : `scripts/sources/ranger.mjs`
- Test : `scripts/sources/ranger.test.mjs`

**Interfaces :**
- Consumes : `Manifeste`, `Routage` (tâches 2-3), `validerDossier` (tâche 4).
- Produces :
  - `planifier({ manifeste, routage, descriptions: string, cible: string }) -> { operations: Operation[],
    refus: Array<{ sha256, raison }>, totaux: Record<string, number> }`
  - `Operation = { sha256, source, destination, json: string|null, action: 'copier'|'deplacer', etat: 'a-faire'|'fait' }`
  - `appliquer(plan) -> Promise<{ faites: number, deja: number }>` : refuse si `plan.refus` n'est pas vide ;
    copie, vérifie le SHA-256 de la copie, écrit le JSON à côté (même nom, extension `.json`), puis retire la
    source seulement pour `action:'deplacer'` (origine `a_trier`).
  - Destinations : `cours/<cours>/<serie>/<prefixe>_<nom>` pour `fiche` ; `cours/<cours>/apercus/` pour
    `apercu` et `graphique` ; `cours/<cours>/illustrations/` pour `illustration` ; `_hors-cours/` ;
    `_doublons-exacts/` pour `doublonDe` non nul (sans JSON) ; `_a-classer/` pour `lisible:false` ou un routage
    sans cours. Nom : `.png.crdownload` et suffixe ` (n)` final retirés.
  - CLI : `--manifeste … --routage … --descriptions sources/_suivi/descriptions --cible sources
    --rapport sources/_suivi/rangement-AAAA-MM-JJ.json [--appliquer]` (sans `--appliquer` : essai à blanc,
    rien ne bouge).

- [ ] **Step 1 : écrire les tests qui échouent** (arborescence temporaire complète)
- une fiche datée `2026-11-20T22:40:43` nommée `D’un désaccord à plusieurs solutions(1).png` →
  destination `cours/comprendre-et-agir/serie-1/2026-11-20T2240_D’un désaccord à plusieurs solutions(1).png`
  et son `.json` voisin.
- deux images différentes, même nom, même date → la seconde porte `_<sha8>` avant l'extension.
- un fichier déjà présent à la destination avec une autre empreinte → l'application lève une erreur et ne
  touche à rien.
- relance après une application partielle (une destination déjà écrite avec la bonne empreinte, source
  absente) → `etat:'fait'`, compté dans `deja`, aucune erreur.
- une image des Téléchargements est copiée et **reste** à sa place ; une image de `a_trier` disparaît de
  `a_trier` après copie vérifiée.
- une fiche sans JSON, ou avec un JSON invalide, ou routage `valide:false` → dans `refus` ; `appliquer`
  refuse de démarrer.
- un doublon exact → `_doublons-exacts/`, sans JSON requis ; une image illisible → `_a-classer/`.
- un nom avec caractères parasites (`Choisir la bonne méthode ગણ.png`) est conservé à l'identique.

- [ ] **Step 2 : lancer, vérifier l'échec** → FAIL.
- [ ] **Step 3 : implémenter** `planifier`, `appliquer` et la CLI.
- [ ] **Step 4 : lancer, vérifier le succès** → PASS.
- [ ] **Step 5 : commit** — message « Base de sources : rangement à essai à blanc, sans écrasement ».

---

### Task 6 : index par cours et contrôle final

**Files :**
- Create : `scripts/sources/index-cours.mjs`, `scripts/sources/controle-final.mjs`
- Test : `scripts/sources/index-cours.test.mjs`, `scripts/sources/controle-final.test.mjs`

**Interfaces :**
- Consumes : les JSON rangés (tâche 5), le `Manifeste`.
- Produces :
  - `ecrireIndex(dossierCours: string) -> string` (Markdown) puis CLI qui l'écrit dans `<cours>/INDEX.md`
    (réécrit à chaque passage : c'est un fichier généré, dit en tête).
    Contenu : titre du cours, totaux par série et par nature, puis un tableau par groupe de versions
    trié par `rang_version` : rang, date, série, titre, lisibilité, **retenue**, raison ; en fin, la liste
    des fichiers de `notes/`.
  - `controler({ manifeste, cible }) -> { ok: boolean, ecarts: string[], totaux: { entree, ranges, aClasser,
    horsCours, doublons } }` : chaque empreinte du manifeste a exactement un emplacement sous la cible
    (hors `chatgpt-6e` pour les entrées `reference`) ; chaque fiche a un JSON valide voisin ; les totaux se
    réconcilient ; `a_trier` ne contient plus d'image.

- [ ] **Step 1 : écrire les tests qui échouent** — un cours de test avec deux groupes (3 versions et 1 version)
  → l'index contient les deux tableaux, la version retenue en gras, les rangs dans l'ordre ; `controler` sur
  une arborescence propre → `ok:true` ; une empreinte présente deux fois → écart nommant l'empreinte ; une
  image restée dans `a_trier` → écart.
- [ ] **Step 2 : lancer, vérifier l'échec** → FAIL.
- [ ] **Step 3 : implémenter.**
- [ ] **Step 4 : lancer, vérifier le succès** → PASS.
- [ ] **Step 5 : commit** — message « Base de sources : index des cours et contrôle final ».

---

## Étapes d'exécution sur le vrai corpus

Ces tâches ne produisent pas de code ; chacune laisse une trace datée dans `sources/_suivi/` et coche sa
case ici. `sources/_suivi/avancement.md` dit à tout moment où on en est (lots faits, lots restants).

### Task 7 : figer l'entrée

- [ ] Écrire `sources/_suivi/candidats-telechargements.txt` : les images des Téléchargements dont le nom
  indique un cours (illustrations médicales et anatomiques, SVG de multiplications, schéma SSLN…), sans
  ouvrir les fichiers de travail, CV ou documents personnels ; ouvrir les candidates douteuses pour
  confirmer.
- [ ] Montrer la liste à l'auteur et attendre son accord.
- [ ] Lancer la CLI du manifeste ; noter dans `avancement.md` les totaux (entrées, illisibles par
  `motifIllisible` — `vide`, `signature`, `tronque` —, doublons exacts, par origine, par format, par source
  de date).

Dans la suite, `<manifeste>` est le manifeste figé de la tâche 7 et `R` = `sources/_suivi/routage.json`.
Toute écriture du routage par un outil (`prerouter --completer`, `routage.mjs`) laisse d'abord une copie
datée `routage.AAAA-MM-JJTHHMMSS.bak.json` à côté de lui.

### Task 8 : liste des cours et des séries

- [ ] Lancer `prerouter` (`--manifeste <manifeste> --a-trier sources/a_trier --sortie R`), puis les planches
  de tout le corpus (par cours provisoire, puis `--sans-cours`). Références et illisibles ne sont ni routés
  ni montrés.
- [ ] Regarder chaque planche ; corriger le routage (`cours`, `serie`, `nature`) dans `R`, en ouvrant en
  taille réelle toute vignette douteuse. Une série = un style graphique cohérent dans un cours ; **chaque
  fiche reçoit sa série ici** (la description la recopiera). Cours spéciaux : `hors-classement` (aucun
  cours) et `a-classer` (cours vraiment incertain, conception § 6 et § 8).
- [ ] Écrire `sources/_suivi/cours.json` : tableau des slugs de cours (noms de dossier sûrs ; le validateur
  refuse autre chose).
- [ ] Rédiger `sources/_suivi/liste-cours.md` : pour chaque cours, slug (sujet + public + format), public,
  format, séries avec une vignette type, nombre d'images ; cas douteux.
- [ ] Soumettre la liste à l'auteur, **une question à la fois** pour les cas douteux ; reporter ses réponses
  dans la conception (§ 4) le jour même et les commiter.

### Task 9 : décrire toutes les images, par lots

- [ ] Par cours, découper en lots :
  `node scripts/sources/lots.mjs --manifeste <manifeste> --routage R --cours <slug> --taille 120 --dossier sources/_suivi/lots --descriptions sources/_suivi/descriptions`
  (`lot-NNN.txt`, une empreinte par ligne ; références, illisibles, doublons exacts, empreintes déjà
  décrites ou déjà dans un lot exclus ; un lot existant n'est jamais réécrit, la numérotation continue).
- [ ] Pour chaque lot, confier à un sous-agent la consigne `scripts/sources/consigne-description.md`, le lot,
  le manifeste, le routage et `cours.json` ; jusqu'à quatre lots en parallèle.
- [ ] Après chaque lot :
  `node scripts/sources/valider-fiches.mjs --dossier sources/_suivi/descriptions --manifeste <manifeste> --cours sources/_suivi/cours.json --lot <lot>`
  vert (`--cours` est obligatoire) ; contrôle par sondage de 5 descriptions contre leur image ; lot coché
  dans `avancement.md`. Un lot rouge est rendu à un nouvel agent avec les erreurs.
- [ ] Reporter au routage les corrections des agents (cours, série ou nature changés, cas `a-classer`) :
  `node scripts/sources/routage.mjs --routage R --depuis-descriptions sources/_suivi/descriptions` liste
  les écarts ; les relire (images ouvertes au besoin), puis relancer avec `--confirmer` (les entrées
  modifiées repassent `valide:false`).
- [ ] Après chaque série de lots (jusqu'à quatre), copier `sources/_suivi/descriptions` dans
  `sources/_suivi/sauvegardes/descriptions-AAAA-MM-JJTHHMM/` (copie, jamais déplacement).

### Task 10 : versions retenues et rangement

- [ ] Par cours, un agent regroupe les versions (`groupe_versions`, `rang_version` par date), ouvre les
  versions de chaque groupe, désigne la retenue avec une raison selon la conception § 7, et met à jour les
  JSON. Puis, avant tout essai à blanc :
  `node scripts/sources/valider-fiches.mjs --dossier sources/_suivi/descriptions --manifeste <manifeste> --cours sources/_suivi/cours.json --routage R --groupes`
  vert (série de chaque fiche égale à celle du routage ; groupes complets : un seul cours, rangs 1 à n,
  exactement une retenue avec raison).
- [ ] Valider le routage cours par cours après relecture :
  `node scripts/sources/routage.mjs --routage R --valider --cours <slug>` (ou `--lot <fichier>`) ; il
  refuse une entrée sans cours ou une fiche sans série.
- [ ] Essai à blanc de `ranger.mjs` (`--manifeste <manifeste> --routage R --descriptions sources/_suivi/descriptions --cible sources --rapport sources/_suivi/rangement-essai.json`) ;
  relire les totaux par cours et série et les refus ; refus à zéro (y compris les chemins de plus de 240
  caractères).
- [ ] **Sauvegarder avant toute application** : copier `sources/a_trier` et `sources/_suivi` hors de
  `sources/` (par exemple `sources-sauvegarde-AAAA-MM-JJ/` à côté du dépôt), puis comparer le nombre de
  fichiers de la copie à l'original.
- [ ] `ranger.mjs --appliquer --copie-seule` (rien n'est retiré de `a_trier`) ; puis
  `node scripts/sources/controle-final.mjs --manifeste <manifeste> --cible sources --copie-seule` →
  `ok:true` (images encore dans `a_trier` tolérées si leur copie est rangée).
- [ ] Relancer `ranger.mjs --appliquer` sans `--copie-seule` : il retire de `a_trier` les sources dont la copie
  vérifiée est en place (état « fait »). Puis copier les Markdown d'accompagnement des Téléchargements dans
  `cours/<cours>/notes/` (plan du guide de la douleur, chartes et suivis de Comprendre et agir et des
  relations humaines…) et déplacer `manifeste-contre-revue-novembre-2026.json` dans `_suivi/`.
- [ ] `index-cours.mjs` pour chaque cours ; `controle-final.mjs` (sans `--copie-seule`) → `ok:true`. Les cas
  `a-classer` décrits sont dans `_a-classer/` avec leur JSON : les montrer à l'auteur, une question à la
  fois.
- [ ] Mettre à jour TODO.md (fait, reste, à décider : sauvegarde de `sources/`, ménage des Téléchargements
  avec l'accord de l'auteur) ; `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e` ;
  commit et push.
