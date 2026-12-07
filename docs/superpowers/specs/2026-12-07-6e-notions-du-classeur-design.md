# Leçons de 6e : les notions du classeur, repensées — design

Date : 2026-12-07. Statut : en attente de validation par l'auteur.

## Intention

Un élève de 6e dyslexique doit apprendre les notions que sa classe d'histoire-géographie étudie. Les cours
distribués ne lui sont pas adaptés : beaucoup de lecture, et des définitions approximatives apprises par cœur
sans être comprises (exemple réel : « mortalité : les décès » ; l'élève ne comprend pas le « les » et écrit
« un décès »). Le site doit couvrir **les mêmes notions**, de façon **simple et visuelle, avec un minimum de
lecture**, et avec des **explications qui se suffisent à elles-mêmes**.

Les notions à couvrir sont relevées dans le classeur de l'élève (59 photos, transcrites dans
`sources/_travail/scans-histoire-geo/transcription-{1,2,3}.md`, jamais versionnées). Le classeur sert
seulement à savoir **quoi** enseigner ; **comment** le dire est décidé par le site.

## Décisions de l'auteur

- **Définitions** : ne pas reprendre les formules du classeur. Pour chaque mot, la formule la plus **juste**
  et la plus **facile à retenir** pour un enfant de 11 ans.
- **Approche 1** : compléter les leçons existantes et créer les deux leçons d'outils qui manquent ; pas de
  fiche de vocabulaire séparée, pas de refonte complète.

## Approches considérées

1. **Compléter les leçons existantes + deux leçons d'outils** — choisie. Une carte par notion, au bon endroit
   du programme ; une seule carte par mot.
2. Fiche « vocabulaire » par chapitre à côté des leçons — écartée : deux versions d'un même mot à tenir,
   révision éparpillée.
3. Refaire entièrement les leçons concernées — écartée : très long, pour des leçons revues carte par carte le
   2026-11-24.

## Ce qui est construit

### Deux nouvelles leçons (`contenu/6e/…`, public `6e`, statut `brouillon`)

1. **Se repérer dans le temps** (`histoire/se-reperer-temps`) — périodes (Préhistoire, Antiquité… : la
   Préhistoire finit avec l'écriture), frise chronologique (lire, placer, ordre chronologique), avant / après
   Jésus-Christ (« av. J.-C. » et « avant notre ère » veulent dire la même chose ; compter à rebours avant
   l'an 1), siècle et millénaire (trouver le siècle d'une date, y compris avant J.-C. ; le cas des dates en
   « 00 »), chiffres romains (I V X L C D M, règles d'addition et de soustraction, où on les voit encore),
   sources de l'historien (écrites, matérielles/archéologiques, iconographiques, orales ; directe ou non :
   faite à l'époque ou bien plus tard).
2. **Se repérer sur la Terre** (`geographie/se-reperer-terre`) — points cardinaux et rose des vents
   (N, S, E, O et intermédiaires NE, NO, SE, SO ; donner la direction d'un trajet), le globe et le
   planisphère, l'équateur et les deux hémisphères, les pôles, les parallèles (dont tropiques) et les
   méridiens (dont Greenwich, 0°), latitude et longitude (se lire en degrés, nord/sud, est/ouest ; repérer
   une ville par ses coordonnées), les six continents et les cinq océans (« planète bleue »), lire un
   graphique (circulaire, en barres, en courbe) si la place le permet.

### Leçons existantes à compléter (même dossier, mêmes adresses)

Pour chaque leçon : relire la leçon, comparer avec la liste ci-dessous, **ajouter une carte par notion
absente** et **corriger** toute carte qui contredit une notion juste ; ne pas réécrire ce qui est déjà bon.

- `histoire/premiers-humains` et `histoire/paleolithique` — Préhistoire (de l'apparition des premiers humains
  à l'invention de l'écriture) ; Paléolithique (« pierre ancienne », la plus longue période de la
  Préhistoire) ; hominidés/premiers humains : australopithèque (pas un *Homo*), *Homo habilis* (outils
  taillés), *Homo erectus* (feu), Néandertal, *Homo sapiens* (en Afrique, vers −300 000 : date des fossiles
  de Jebel Irhoud ; dire « il y a environ 300 000 ans ») ; migrations (déplacement d'une population d'une
  région vers une autre) ; nomade ; chasse, pêche, cueillette ; campement (Pincevent) ; art pariétal ; feu.
- `histoire/neolithique` — Néolithique (« pierre nouvelle », pierre polie ; débute avec l'agriculture vers
  −10 000) ; « révolution » néolithique (un grand changement, mais lent : des milliers d'années) ;
  agriculture, élevage, domestication ; sédentaire (contraire de nomade) ; défricher ; foyers où
  l'agriculture apparaît ; poterie, tissage ; troc ; mégalithe, menhir, dolmen ; hausse de la population.
- `histoire/premiers-etats` — écriture (fin de la Préhistoire), Orient ancien, cité-État (Ur), État, roi,
  polythéisme, temples/ziggourat, irrigation, scribes (à vérifier dans la leçon).
- `geographie/population-mondiale` — population mondiale (environ 8 milliards ; dire l'année du chiffre) ;
  densité de population (nombre moyen d'habitants sur 1 km² ; **ce n'est pas une distance** ; savoir la
  calculer et comparer deux pays, ex. Brésil ≈ 25 hab./km², Australie ≈ 3 hab./km², chiffres à vérifier) ;
  foyer de peuplement ; vide humain / désert humain (pas forcément du sable) ; contrainte naturelle (froid,
  sécheresse/aridité, forêt dense, haute montagne ; exemples Sahara, Amazonie, Grand Nord canadien, Sibérie,
  désert australien) ; natalité, mortalité, fécondité (nombre moyen d'enfants par femme), croissance
  démographique (la population augmente quand il naît plus de personnes qu'il n'en meurt, et avec les
  migrations) ; migrations ; front pionnier (espace vide que des humains commencent à défricher et habiter,
  ex. Amazonie) ; pays émergents (ex. Chine, Inde, Brésil) ; les trois grands foyers (Asie de l'Est, Asie
  du Sud, Europe).

### Règles d'écriture des définitions (s'ajoutent à la recette)

- Une définition dit **ce que la chose est ou ce qu'on compte**, jamais un simple synonyme (« les décès »
  est refusé ; « mortalité : le nombre de personnes qui meurent en un an » est accepté).
- Aucun mot difficile non expliqué dans la définition (« hémisphère », « habitat », « degré »… expliqués ou
  évités).
- Une définition courte (une phrase, ~15 mots au plus) que l'élève peut retenir et réécrire ; l'image montre
  un exemple concret ; « en savoir plus » donne l'exemple chiffré ou le piège (« densité : ce n'est pas une
  distance »).
- Mots proches distingués par deux cartes qui se répondent (nomade / sédentaire ; latitude / longitude ;
  parallèle / méridien ; natalité / mortalité ; source directe / indirecte).
- Une notion qui demande un savoir-faire (trouver un siècle, une direction, des coordonnées, calculer une
  densité) a une carte avec une méthode en 2-3 étapes et un exemple, et une question d'entraînement.

### Forme

Comme toutes les leçons de 6e (AGENTS.md, recette `docs/recettes/creer-une-lecon.md`) : une idée par carte,
mot-clé, phrase courte, image qui porte le sens ; « en savoir plus » de 30 à 60 mots ; chapitres avec vue
d'ensemble, formule finale et questions ; Luciole, réglages de lecture, écoute ; diaporama, PDF et PowerPoint
générés. Français seulement (leçons de 6e). Images par Codex (cartes dessinées par code quand une vraie carte
est nécessaire, comme pour les cartes de 6e existantes), chacune regardée.

## Contraintes

- Vie privée (AGENTS.md § 4) : rien sur l'élève, sa classe, son établissement, son professeur ni ses notes dans
  le dépôt, les commits ou le site. Les transcriptions et photos restent dans `sources/` (jamais versionné).
- Faits et chiffres vérifiés par un agent distinct (recette § 6) ; les erreurs du classeur ne sont pas
  reproduites (frise en milliards, date d'*Homo sapiens*, australopithèque confondu avec *Homo habilis*,
  Mexico en Amérique du Sud, densité comme distance, sédentaire = nomade, latitude comme distance en km).
- Contrôles habituels : `pnpm check && pnpm test && pnpm valider && pnpm build`, e2e, diaporamas.

## Non-objectifs

- Pas de leçons pour les chapitres que la classe n'a pas encore vus (ils existent déjà sur le site).
- Pas de fiches de vocabulaire séparées.

## Précisions (après relecture par un constructeur ; choix de Claude)

- **Qui définit quoi** : les mots Préhistoire, Paléolithique, Néolithique sont définis dans les leçons de
  contenu ; la leçon « Se repérer dans le temps » place les grandes périodes sur une frise (une carte) et
  renvoie aux leçons pour leur définition. Pas de doublon de définition.
- **Ordre** : les deux leçons d'outils passent en tête de leur matière ; décaler l'`ordre` des autres leçons
  si c'est nécessaire (aucune adresse ne dépend de l'ordre). Renvois entre leçons seulement là où une notion
  est réutilisée.
- **Publication** : directe sur main après contrôles, leçons en brouillon (règle de l'auteur), une leçon par
  commit.

## Laissé au constructeur

- Découpage en chapitres et cartes des deux nouvelles leçons ; place des cartes ajoutées dans les leçons
  existantes ; `ordre` des nouvelles leçons (repères en tête de chaque matière).
- Formulation exacte des définitions, dans le respect des règles ci-dessus.
