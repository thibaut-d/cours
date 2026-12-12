# Sujets (étiquettes) et cours « Vision transformers » — design

Date : 2026-12-06. Statut : en attente de validation par l'auteur.

## Évolution du catalogue (2026-12-12)

La rubrique « Parcours » de l’accueil ouvre désormais une page par parcours et par langue. Elle présente les leçons portant le sujet correspondant, dans l’ordre pédagogique du champ `ordre`, avec des étapes numérotées. Cette navigation remplace la troisième rangée de filtres décrite dans la conception initiale.

## Intention initiale

L'auteur veut pouvoir regrouper les cours du supérieur par **sujet** (LLM, NLP, Computer Vision) et ajouter un
premier cours de vision par ordinateur, sur les **vision transformers**. Les sujets sont des **étiquettes**,
pas des dossiers : une leçon peut en porter plusieurs, rien ne bouge. Le cours ViT suit la règle du site,
renforcée : la **carte** donne la compréhension intuitive du mécanisme (image + phrase), le « **En savoir plus** »
permet de comprendre **exactement** comment ça marche, « à grand renfort de schémas ».

## Partie A — les sujets

### Objectifs
- Nouveau champ facultatif `sujets` dans le schéma d'une leçon (`src/lecon/schema.ts`) : liste d'identifiants
  pris dans une liste fermée, avec libellés fr et en : `nlp` (NLP / NLP), `llm` (LLM / LLMs),
  `computer-vision` (Vision par ordinateur / Computer vision). La liste vit dans un seul module (comme
  `src/lecon/publics.ts`) et s'allonge en ajoutant une entrée. Identifiant inconnu = erreur de validation.
- Accueil des cours (fr et en) : troisième rangée de filtres « Sujet » / « Topic », sous « Public » et
  « Matière », mêmes pastilles et même comportement que les autres rangées (filtres cumulables, « Tout voir »,
  adresse `?sujet=` comme `?matiere=` si ce mécanisme existe). La rangée ne montre que les sujets portés par
  au moins une leçon visible ; absente s'il n'y en a aucun.
- Tuiles et tête de leçon : les sujets s'ajoutent aux pastilles existantes (public, matière).
- Étiquettes posées : les 7 leçons du cours NLP (`contenu/superieur/data-sciences/nlp-*`, toutes langues) →
  `nlp` ; « LLMs and agents today » (`nlp-llm-agents`) et « Retrieval-augmented generation » (`nlp-rag`) →
  aussi `llm` ; les leçons ViT → `computer-vision`.

### Non-objectifs
- Aucun déplacement de dossier, aucune adresse changée, matières inchangées.
- Pas de page dédiée par sujet (le filtre suffit).

### Contraintes
- Tests de fonctionnement des filtres existants inchangés ; nouveaux tests unitaires (filtres) et e2e (rangée
  Sujet, filtrage, absence quand aucun sujet).
- Alignement des traductions (`pnpm valider`) : `sujets` est une donnée de leçon, identique dans toutes les
  langues d'une même leçon (le validateur doit le vérifier, comme il vérifie public et matière).
- Le diaporama, le PDF et le PowerPoint ne montrent pas les sujets (rien à changer).

## Partie B — le cours « Vision transformers »

### Public et point de départ
Étudiants de master, cours qui peut être le premier de l'année. **Supposés connus** : réseaux de neurones
(couche, activation, apprentissage par descente de gradient) et réseaux convolutifs (CNN). **Pas supposés
connus** : l'attention et les transformers, construits depuis le début.

### Emplacement et langue
- `contenu/superieur/data-sciences/<slug>/`, matière « Data Sciences » (comme le cours NLP), sujet
  `computer-vision`. Ordre (`ordre`) propre au cours, à la suite des leçons NLP (8, 9, 10, 11) — le
  constructeur vérifie comment `ordre` classe les tuiles et choisit des valeurs qui gardent le cours groupé.
- Français et anglais (règle du supérieur, AGENTS.md § 6 bis) : version principale en anglais (comme le cours
  NLP, cours de master donnés en anglais) et traduction française alignée ; en français, terme français
  d'abord puis anglais entre parenthèses ; schémas en anglais. Jamais « collège » en anglais.
- Statut `brouillon` (publié en relecture grâce à `APERCU`, comme les autres leçons).

### Plan (4 leçons)
1. **Attention, on images** — découper l'image en patchs, un vecteur par patch (projection linéaire),
   requêtes / clés / valeurs, score par produit scalaire, mise à l'échelle par √d, softmax, somme pondérée,
   têtes multiples, matrice d'attention. L'attention est expliquée **directement sur des patchs**, sans
   détour par le texte.
2. **The transformer block** — attention multi-têtes + MLP à deux couches, connexions résiduelles,
   normalisation (LayerNorm, pré-normalisation), empilement de blocs ; encodage de position (appris dans ViT ;
   pourquoi l'attention seule ignore l'ordre et la place).
3. **The Vision Transformer (ViT)** — de 224 × 224 × 3 à 196 patchs 16 × 16, plongements de 768, jeton
   [CLS], encodage de position, 12 blocs, tête de classification ; ViT-B/L/H et leurs tailles ; comparaison
   avec le CNN (biais inductifs de localité et d'équivariance que le CNN a d'avance, d'où le besoin de données
   du ViT ; champ réceptif global dès le premier bloc ; coût quadratique en nombre de patchs) ; entraînement :
   pré-entraînement à grande échelle (ImageNet-21k, JFT-300M) puis ajustement, DeiT (augmentation,
   régularisation, distillation par jeton dédié) pour s'entraîner sur ImageNet-1k seul.
4. **After ViT** (niveau boussole, comme le cours NLP) — Swin (attention par fenêtres décalées, hiérarchie
   de résolutions), apprentissage auto-supervisé (MAE : masquer 75 % des patchs et reconstruire ; DINO :
   élève et professeur), le ViT comme encodeur des modèles multimodaux (CLIP, LLM qui voient), un mot sur la
   détection et la segmentation (DETR, SAM) si la place le permet.

Chaque leçon : chapitres avec vue d'ensemble (`ensemble`), `formule` finale, 2 à 4 questions, sources ;
diaporama, PDF et PowerPoint générés comme pour toute leçon.

### Les deux niveaux
- **Carte** : mot-clé, phrase courte **sans formule**, au plus 4-5 points ; une **image qui montre le
  mécanisme** (presque toujours un schéma : grille de patchs, flèches d'attention d'épaisseur variable, flux
  d'un bloc…). Test : on comprend l'idée sans ouvrir « En savoir plus ».
- **En savoir plus** : comment ça marche exactement — formules (par ex. `softmax(QKᵀ / √d_k) V`), dimensions
  de chaque tenseur sur l'exemple ViT-B/16 (196 + 1 jetons × 768 ; 12 têtes de 64 ; MLP 3072), un exemple
  chiffré, et un **schéma technique** (`enSavoirPlusImage`) qui suit le calcul pas à pas. Longueur : celle
  qu'il faut pour être exact ; la recette dit 60 à 150 mots pour le supérieur — ici on accepte jusqu'à
  environ 250 mots quand l'exactitude l'exige, en découpant en blocs (paragraphes, formule, liste).
- **Schémas** : générés par Codex (CLAUDE.md, recette `docs/recettes/creer-une-lecon.md` § 5 : remplir
  l'image 4:3, ≤ ~10 étiquettes, flèches « de X vers Y », mots exacts, sigles en capitales). Objectif : une
  image par carte et un schéma technique dans presque chaque « En savoir plus ». Chaque image est regardée ;
  refaite si un mot, une flèche ou une dimension est faux.

### Exactitude
- Faits et chiffres pris dans les articles d'origine : ViT (Dosovitskiy et al., 2020/ICLR 2021), « Attention
  Is All You Need » (Vaswani et al., 2017), DeiT (Touvron et al., 2021), Swin (Liu et al., 2021), MAE (He et
  al., 2022), DINO (Caron et al., 2021), CLIP (Radford et al., 2021), DETR, SAM selon le cas ; cités dans
  `sources` avec lien.
- Vérification par un agent distinct (recette § 6, `docs/recettes/consigne-verificateur.md`), y compris les
  dimensions et les formules des « En savoir plus » et le texte des schémas.

### Non-objectifs
- Pas de code (PyTorch) sur les cartes ; au plus des pseudo-calculs de dimensions dans « En savoir plus ».
- Pas de leçons LLM tirées de « Atlas des LLM » / « Agents de codage » (chantier ultérieur).

## Approches considérées
- Sujets : **étiquettes** (choisi par l'auteur) contre matières-dossiers (écarté : déplacements, adresses
  changées, une leçon ne peut appartenir qu'à un seul sujet).
- Point de départ du cours : bases de data science seules (6-7 leçons) ; réseaux de neurones connus, une leçon
  CNN (4-5 leçons) ; **réseaux de neurones et CNN connus, 4 leçons** (choisi par l'auteur).
- Attention : expliquée par le texte puis transposée, ou **directement sur des patchs** (choisi : cours de
  vision, première rencontre avec l'attention).

## Précisions (après relecture par un constructeur ; choix de Claude, à corriger par l'auteur)

- **« En savoir plus » longs et exports** : le plan des diapositives coupe déjà en diapositives « suite » ;
  la limite d'environ 250 mots est acceptée tant que `pnpm verifier-diaporamas` reste à 0 erreur et 0
  avertissement. Sinon, raccourcir le texte (pas de changement de mise en page des exports).
- **Texte dans les schémas** : les schémas (pas les illustrations) portent des étiquettes courtes en anglais,
  des dimensions (`196 × 768`, `12 heads × 64`) et des formules simples (`QKᵀ`, `√d`, `softmax`), comme les
  schémas du cours NLP ; au plus ~10 étiquettes. Chaque image est relue mot à mot et chiffre à chiffre ;
  refaite au besoin. Une formule longue reste dans le texte de « En savoir plus », pas dans l'image.
- **Images partagées** entre français et anglais (mêmes fichiers, comme les leçons bilingues existantes).
- **Livraison par leçon** : partie A d'abord, puis une leçon à la fois (texte des deux langues, images,
  vérification, contrôles verts, commit et publication), dans l'ordre 1 → 4.
- **Tests de la rangée « Sujet »** : sur le contenu de test e2e (`e2e/contenu-test`), avec des leçons de test
  qui portent des sujets ; le cas « aucun sujet » se teste en unitaire sur la fonction des filtres.
- **`?sujet=`** : seulement si les autres filtres ont déjà un équivalent dans l'adresse (à vérifier dans
  `src/scripts`) ; sinon rien.

## Laissé au constructeur
- Découpage exact en chapitres et cartes, mots-clés, slugs des leçons (`vit-…`).
- Valeurs d'`ordre`, libellés exacts de la rangée « Sujet » dans `libelles.ts`.
- Ordre des travaux (partie A d'abord est conseillé : petite, et le cours en dépend pour ses étiquettes).
