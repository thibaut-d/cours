# Recette « créer une leçon » et cours *Introduction to NLP*

Conception du 2026-12-03. Décisions de l'auteur dans la conversation du même jour ; les choix du concepteur
sont marqués **[choix]**.

## 1. Intention

Deux livrables liés :

1. **La recette « créer une leçon »** : le pas-à-pas que suivent Claude et Codex pour transformer une
   source (fiches, PowerPoint, sujet seul) en leçon du site. Aujourd'hui les règles sont éparses
   (`AGENTS.md` § 6 et § 7, conception du 2026-11-10 § 7, conception des images du 2026-12-02) ; la recette
   les met dans l'ordre où on les applique, avec les commandes, les contrôles et les consignes à donner aux
   agents.
2. **Le cours *Introduction to NLP*** de l'auteur (75 diapositives 16:9, en anglais,
   `sources/cours/introduction-au-nlp-fac-16x9/complet/`) converti en leçons du site, **et mis à jour** :
   le cours date d'avant la vague des grands modèles de langage, l'auteur veut le faire évoluer.

Pourquoi maintenant : c'est l'étape 3 de la feuille de route (`TODO.md`), et le premier cours du supérieur
et en anglais sur le site. Le cap du site s'applique : très visuel, peu de texte, micro-apprentissage, pour
les lecteurs dyslexiques et tous les visuels.

## 2. Décisions de l'auteur (2026-12-03)

- **Cinq leçons courtes** dans une matière, plutôt qu'une seule leçon à cinq chapitres (micro-apprentissage).
- **Cours rafraîchi**, pas seulement corrigé : garder le fil et le public de l'auteur, ajouter ce qui a
  changé depuis (voir § 4).
- **Méthode** : une **leçon pilote** (« Domains ») convertie en notant chaque étape ; la recette sort de ce
  passage réel ; l'auteur valide la pilote ; les quatre autres leçons suivent la recette telle qu'écrite,
  ce qui l'éprouve (les écarts constatés corrigent la recette).
- **« Learn more » développé** (après relecture des leçons, 2026-12-03) : « un cours, pas un sommaire ».
  Chaque carte a une explication repliée de 60 à 150 mots, avec la formule quand il en existe une (TF-IDF,
  similarité cosinus, fonctions d'activation, attention…) et un exemple chiffré ; la phrase visible reste
  courte.
- **Approche à garder pour les cours de fac** (2026-12-03) : micro-apprentissage sur la carte, approfondissement
  ciblé dans le « Learn more ». La carte seule suffit à comprendre : illustration qui a du sens, texte clair.
- Rappels de décisions antérieures : publié **dans sa langue d'origine** (anglais), sans traduction
  (2026-11-10) ; supérieur : ordre et intitulés de l'auteur.

## 3. Buts, non-buts, anti-buts

**Buts**
- `docs/recettes/creer-une-lecon.md` : utilisable par un agent qui n'a jamais vu le dépôt.
- Cinq leçons `public: superieur`, `matiere: data-sciences`, `matiereLibelle: Data Sciences`, `langue: en`,
  en `statut: brouillon` jusqu'à validation de l'auteur.
- Contenu exact et à jour en 2026, vérifié par un agent distinct contre des sources citées.

**Non-buts**
- Exports diaporama, PDF et PowerPoint (étape 2 de la feuille de route, plan séparé).
- Une commande qui crée le squelette d'une leçon (`pnpm nouvelle-lecon`) : plus tard, si l'usage le
  demande.
- Recouvrir les cours *Atlas des LLM* et *Agents de codage* : ce cours reste une **boussole des concepts**
  (« It is meant to be like a compass for students who later want to use NLP models at work »).

**Anti-buts** (échec même si tout « marche »)
- Des diapositives recopiées en cartes chargées de texte : une idée par carte, peu de mots.
- Des schémas générés avec des fautes ou des inexactitudes dans le texte de l'image.
- Une information personnelle sur l'auteur dans le dépôt public (voir § 6).

## 4. Le cours : cinq leçons

Dossiers `contenu/superieur/data-sciences/<lecon>/`, `ordre` 1 à 5 **[choix]** pour les slugs et titres
ci-dessous, ajustables à l'écriture.

| Ordre | Slug | Titre | Contenu d'origine | Mise à jour |
| --- | --- | --- | --- | --- |
| 1 | `nlp-domains` | NLP: what for? | place du NLP dans le machine learning ; types de sortie (régression, classification, génération, embedding) ; cas d'usage (sentiment, speech to text, traduction, chatbots, code) | les LLM généralistes qui font plusieurs tâches à la fois ; assistants et agents comme cas d'usage |
| 2 | `nlp-words-to-numbers` | From words to numbers | nettoyage, stemming et lemmatisation, one-hot, bag of words, TF-IDF, n-grams, Word2Vec, similarité, entraînement des embeddings, WordPiece, embeddings de textes | tokenisation en sous-mots des LLM (BPE), embeddings contextuels, embeddings par API |
| 3 | `nlp-text-analysis` | Text analysis | similarité cosinus, réduction de dimension, étiquetage grammatical, entités nommées, extraction de relations, graphes de connaissances, RAG | recherche vectorielle (bases vectorielles), RAG mis à jour, extraction d'information par un LLM |
| 4 | `nlp-architectures` | From neurons to transformers | neurones, activations, réseaux denses, entraînement, CNN, RNN, LSTM, GRU, seq2seq, attention, transformers | encodeurs, décodeurs, LLM ; préentraînement, fine-tuning et prompting ; agents (une carte, renvoi au cours dédié) |
| 5 | `nlp-real-project` | A real-world project | projet d'application d'aide à la communication non violente : données, bag of words, BERT, déploiement ; ressources (langages, bibliothèques, Hugging Face, fournisseurs cloud, travaux pratiques) | ce qu'on ferait en 2026 (embeddings ou petit LLM, compromis taille, coût, précision) ; ressources actualisées |

- Objectif du supérieur : 15 à 30 cartes par leçon (avertissement de `pnpm valider` au-delà). Une leçon
  peut avoir plusieurs chapitres si le découpage l'aide.
- Une carte peut porter `points` (liste courte) et `notes` (notes de l'orateur, reprises plus tard par
  les exports) : les longues listes d'exemples des diapositives vont en `points` triés ou en `notes`,
  pas en phrases.
- Questions de fin de chapitre (« Questions qui peuvent tomber »), comme les autres leçons.
- `sources:` de chaque leçon : le cours d'origine (« Introduction to NLP, course by the author »,
  sans lien) et les références réellement utilisées pour la mise à jour (documentation, articles
  fondateurs, pages de bibliothèques).

## 5. Images

Règles en vigueur (`AGENTS.md` § 7, conception du 2026-11-12 § 6) :
- **HTML d'abord** pour ce que le site dessine bien (tableau one-hot, vecteur de comptage, formule
  « king − man + woman ≈ queen », listes) ; sinon image générée par **Codex** (`aGenerer` → fichier).
- Schémas avec texte permis (réseau de neurones, attention, pipeline RAG), texte en anglais, chaque mot
  vérifié et repris dans `alt` ; photos sans texte.
- Images des diapositives d'origine : reprises seulement si la licence le permet, avec crédit (deux dessins
  sont en CC BY-SA 4.0 : neurone biologique, réseau convolutif) ; les figures tirées d'articles ou de sites
  sont **redessinées** (HTML ou Codex), jamais copiées **[choix]**.
- Format et livraison comme les leçons de 6e : 4:3 paysage, WebP 1600 × 1200, manifeste `images.json`.

## 6. Vie privée

Le dépôt et le site sont publics. **[choix]**, conformes à `AGENTS.md` § 4 :
- les articles Medium cités par le cours restent des sources publiques comme les autres (décision de
  l'auteur, 2026-12-03), sans dire nulle part qu'ils sont de l'auteur ; pas de lien vers son carnet Colab ;
- le projet de la leçon 5 est présenté comme « a real-world app to practise Nonviolent Communication »,
  sans nom d'entreprise ;
- l'exemple de la diapositive « Would you like a solution? » (enfants, conjoint…) est reformulé sans
  allusion à la famille de l'auteur ; le personnage « Lea » de la user story est fictif et peut rester.

## 7. La recette

`docs/recettes/creer-une-lecon.md` **[choix]**, écrite au fil de la leçon pilote puis relue après les
leçons 2 à 5. Contenu attendu :
1. **Entrées** : fichiers, PowerPoint, sujet seul (programme officiel), et où les trouver (`sources/cours/`
   et son `INDEX.md`, version retenue des fiches).
2. **Extraire le savoir** : notions, vocabulaire, exemples ; ce qu'on garde, met à jour ou laisse.
3. **Découper** : leçons, chapitres, cartes (une idée, mot-clé, phrase courte, points, notes), questions.
4. **Écrire `lecon.yaml`** : champs, langue, statut, sources ; un modèle par public.
5. **Commander les images** : HTML ou Codex, rédaction d'un `aGenerer`, lancement de `codex exec`,
   vérification image par image, livraison.
6. **Vérifier** : consigne de l'agent distinct (faits, orthographe, images, vie privée), contrôles
   `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e`, capture à 390 et 1280 px.
7. **Relecture de l'auteur** puis `statut: publie`.
Chaque étape : ce qu'on fait, la commande, le contrôle qui dit que c'est fini, les pièges rencontrés.
`AGENTS.md` § 6 renvoie à la recette ; les règles restent dans `AGENTS.md`, la recette donne l'ordre et le
geste (pas de doublon de règles).

## 8. Précisions après relecture **[choix]**

- **Matière de la mise à jour** : recherche sur le web dans des sources premières (documentation officielle
  des bibliothèques et des fournisseurs, articles fondateurs, pages de référence), citées dans `sources:`.
  Les cours *Atlas des LLM* et *Agents de codage* de la base servent seulement à tracer la frontière, pas de
  source. L'agent vérificateur a accès au web.
- **Frontière de la leçon 4** : les transformers en concepts (attention, encodeur, décodeur) ; une carte
  chacun pour préentraînement, fine-tuning et prompting ; une carte « agents » qui renvoie au cours dédié.
  Pas de détail d'architecture des LLM récents.
- **La pilote est livrée complète** (texte et images) avant la validation de l'auteur : on juge une leçon
  visuelle sur ses visuels.
- **Images d'origine** : seules les deux en CC BY-SA 4.0 sont reprises (si leur qualité suffit) ; tout le
  reste est redessiné, en HTML de préférence, ce qui limite le nombre d'images à générer. À la construction
  (2026-12-03), les deux dessins CC BY-SA n'ont finalement pas été repris non plus : des visuels générés du
  même style que le reste de la leçon, sans crédit à gérer **[choix]**, à confirmer par l'auteur.
- **Rien à étendre dans le site** pour le public et la matière : `superieur` existe (`src/lecon/publics.ts`),
  la matière est un slug libre, `langue: en` a ses libellés (`src/lib/libelles.ts`).

## 9. Laissé au constructeur

- Découpage précis des cartes et des chapitres, pictogrammes, choix HTML ou image pour chaque visuel.
- Ce qui manque au site pour un visuel du supérieur (par exemple un petit tableau de vecteur) : à ajouter
  seulement si le HTML existant ne suffit pas, avec tests.
- Le niveau d'anglais : celui de l'auteur, corrigé (fautes, tournures) sans changer de ton.
