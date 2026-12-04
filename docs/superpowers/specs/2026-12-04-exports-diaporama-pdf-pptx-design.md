# Diaporama, PDF et PowerPoint générés depuis la leçon — conception

Date : 2026-12-04. Statut : à valider par l'auteur. Étape 2 de la feuille de route (`TODO.md`).

## Intention

Certains cours sont projetés en classe, puis relus seuls par les étudiants. Chaque leçon doit donc exister en
diaporama projetable, en PDF et en PowerPoint modifiable, tous produits depuis le même fichier de leçon, pour
qu'il n'existe jamais deux versions d'un cours qui divergent (conception d'origine,
`docs/superpowers/specs/2026-11-10-cours-design.md` § 4.7, dont les choix restent valables).

## Objectifs

- Pour chaque leçon et chaque langue : un diaporama dans le site, un PDF et un PowerPoint (.pptx) modifiable.
- Les trois formats ont le même contenu, dans le même ordre, avec la même apparence que le site.
- Sur chaque fiche, trois boutons : « Diaporama », « PDF », « PowerPoint » (et en anglais « Slides »,
  « PDF », « PowerPoint »).
- Fichiers produits automatiquement à chaque publication ; rien à faire à la main.

## Non-objectifs

- Synchronisation depuis un PowerPoint retouché : le PowerPoint est une sortie, jamais une source. Un .pptx
  retouché à la main peut revenir comme nouvelle source (recette « créer une leçon »), sans retour automatique.
- Animations, transitions, thèmes PowerPoint.
- La charte graphique (étape 4 de la feuille de route) : les exports prennent l'apparence actuelle du site et
  suivront la charte quand elle existera.

## Anti-objectifs

- Un texte rétréci jusqu'à être illisible au fond d'une salle.
- Un PowerPoint fait de captures d'écran (le texte doit rester modifiable).
- Un PDF qui montre les notes de l'orateur (il est destiné aux étudiants).

## Décisions de l'auteur

1. Exports à prévoir (2026-12-04), dans la lignée de la conception d'origine § 4.7 (une carte = une
   diapositive, 16:9, vue présentateur avec notes, PDF une page par diapositive, PowerPoint modifiable, sortie
   et non source, une diapositive par question puis la réponse sur la suivante, téléchargement depuis la leçon).
2. Le « en savoir plus » d'une carte devient une diapositive de détail juste après la carte (formules,
   intertitres, définitions, image de détail).
3. Proposition validée par « go » : ordre des diapositives, répartition des détails longs, notes, leçons
   concernées, apparence, accès (ci-dessous).

## Contenu et ordre des diapositives

1. Diapositive de titre : titre de la leçon, résumé, public et matière.
2. Pour chaque chapitre :
   - diapositive de titre du chapitre ;
   - chaque carte (image, mot-clé ou picto, phrase ou points, formule de carte, étiquettes d'image comme sur la
     fiche), suivie de sa ou ses diapositives de détail si elle a un « en savoir plus » ;
   - la vue d'ensemble du chapitre (frise ou mosaïque) et sa formule « À retenir » ;
   - les questions : une diapositive par question, puis une diapositive avec la question et sa réponse.
3. Diapositive des sources.

- **Détail trop long** : il se répartit sur plusieurs diapositives de détail (« suite »), en coupant entre des
  blocs (paragraphe, intertitre, liste, formule, image) et jamais au milieu d'une formule ou d'un terme de
  liste ; un bloc trop long pour une diapositive seule est coupé entre phrases. La taille du texte ne descend
  jamais sous un minimum lisible en projection (corps de base 28 px pour une diapositive de 1280 × 720, jamais
  moins de 24 px).
- **Notes de l'orateur** (`notes` d'une carte) : vue présentateur du diaporama et notes du PowerPoint ; jamais
  dans le PDF.
- **Leçons concernées** : toutes (6e et supérieur), brouillons compris tant que le site est publié en mode
  aperçu. Une leçon en deux langues a un jeu de fichiers par langue.
- **Typographie** : la typographie française au rendu s'applique comme sur la fiche.

## Formats

- **Diaporama** : page du site, adresse `<adresse de la fiche>diaporama/` (par exemple
  `/cours/6e/histoire/rome/diaporama/`, `/cours/en/superieur/data-sciences/nlp-domains/diaporama/`). Plein
  écran 16:9 (diapositive mise à l'échelle, bandes neutres autour), flèches du clavier, Page précédente /
  suivante (télécommandes de présentation), Échap pour revenir à la fiche, numéro de diapositive visible.
  Vue présentateur : touche « P » ou bouton, dans une seconde fenêtre synchronisée (diapositive courante, la
  suivante, notes, chronomètre). Sans JavaScript, les diapositives s'affichent les unes sous les autres.
- **PDF** : une page par diapositive, format 16:9, produit en imprimant la page du diaporama avec Chromium
  (Playwright) ; texte sélectionnable. Nom : `<slug>.pdf` (`<slug>-en.pdf` pour une version anglaise).
- **PowerPoint** : produit avec la bibliothèque `pptxgenjs` depuis le même plan de diapositives ; vrais blocs
  de texte et vraies images, notes de l'orateur dans les notes PowerPoint, police Luciole déclarée (avec
  repli), 16:9. Une note sur la diapositive de titre (dans les notes) rappelle que le fichier est généré :
  « Ce fichier est produit depuis le site ; corriger la leçon, pas ce fichier. » Nom : `<slug>.pptx`
  (`<slug>-en.pptx`).
- Les formules, les étiquettes d'image et les listes `terme : sens` sont rendues en texte (pas en image)
  dans les trois formats.

## Choix de construction

- **Approche retenue : un plan de diapositives commun, trois rendus.** Un module pur transforme une version de
  leçon en une liste de diapositives typées (titre, carte, détail, ensemble, question, réponse, sources) ;
  c'est lui qui décide de l'ordre et de la répartition des détails longs, avec une estimation déterministe de
  la place (nombre de lignes à la taille minimale, selon la largeur des blocs), la même pour les trois rendus.
  Le diaporama et le PDF rendent ce plan en HTML ; le PowerPoint le rend avec `pptxgenjs`.
- **Production à la publication** : après `pnpm build`, un script (`pnpm exports`) sert le site construit,
  imprime chaque diaporama en PDF avec Playwright et écrit chaque .pptx, dans le dossier de la fiche à
  l'intérieur de `dist/`. Le flux GitHub Actions l'appelle avant de publier. Les fichiers ne sont pas
  versionnés.
- **Contrôles** : tests unitaires du plan (ordre, répartition, questions, notes absentes du PDF) ; tests e2e du
  diaporama (navigation clavier, échelle 16:9, aucun débordement de texte sur une diapositive à 1280 × 720,
  vue présentateur) ; un test qui ouvre le .pptx produit (c'est une archive zip) et vérifie le nombre de
  diapositives et la présence des notes ; un test qui vérifie le nombre de pages du PDF.

## Cas tranchés après relecture (choix de Claude, à corriger si besoin)

- **Carte trop longue pour une diapositive** (certaines cartes du supérieur, avec points, formule et image) :
  l'image se réduit d'abord jusqu'à une taille minimale (un tiers de la largeur) ; si le texte ne tient
  toujours pas, la suite de la carte (points, formule) passe sur une diapositive « suite », comme un détail.
  La carte n'est jamais refusée par `pnpm valider` pour sa longueur.
- **Débordement détecté à la publication** : `pnpm exports` mesure chaque diapositive réelle dans Chromium. Un
  débordement est affiché comme avertissement (leçon, diapositive) dans le journal de publication, et ajouté à
  `TODO.md` à la main si besoin ; il ne bloque pas la mise en ligne. La répartition automatique doit rendre ce
  cas rare ; les tests e2e sur le contenu d'essai garantissent la mécanique.
- **Décidés par le relecteur, repris ici** : images « à générer » rendues comme sur la fiche (cadre en
  pointillés, brouillons seulement) ; réglages de lecture du site ignorés dans les exports ; une leçon anglaise
  seule n'a son diaporama qu'à son adresse anglaise.

## Révision du 2026-12-04 : fichiers produits dans le navigateur (décision de l'auteur)

Les PDF et PowerPoint stockés sur GitHub Pages pèsent 222 Mo sur 544 Mo de site, pour une limite de 1 Go.
L'auteur choisit de ne plus les stocker : ils sont produits sur l'ordinateur du visiteur, au clic.

- **PowerPoint** : le bouton charge à la demande (import dynamique, rien au chargement de la fiche) le
  générateur `pptxgenjs` et un fichier de données de la leçon produit à la construction (`diapositives.json`
  dans le dossier du diaporama : le plan de diapositives déjà calculé, avec les chemins des images). Les
  images sont lues sur le site et converties en JPEG (ou PNG si transparence) par le navigateur (canvas),
  à la largeur utile sur la diapositive. Le même code de rendu PowerPoint sert au navigateur et aux tests
  (cœur sans `fs` ni `sharp`, images fournies par un « fournisseur » : navigateur ou Node). Pendant la
  production, le bouton indique « Préparation… » ; en cas d'échec, un message clair.
- **PDF** : le bouton ouvre le diaporama avec `?imprimer` ; la page attend images et polices puis lance
  l'impression ; une ligne d'aide dit de choisir « Enregistrer au format PDF ». La mise en page d'impression
  (une diapositive par page 16:9, notes absentes) ne change pas.
- **Plus aucun fichier stocké** : `pnpm exports` ne produit plus de PDF ni de PowerPoint. Il devient un contrôle
  de publication (`pnpm verifier-diaporamas`) qui garde les vérifications utiles : mise en page d'impression
  (erreur) et débordements (avertissement), sur le contenu réel.
- Noms de fichiers téléchargés inchangés (`<slug>.pptx`, `<slug>-en.pptx`).

## Approches considérées

1. **Plan commun, trois rendus** (retenue) : contenu identique garanti, apparence du site, dépendance unique
   ajoutée (`pptxgenjs`).
2. PowerPoint d'abord, PDF par LibreOffice : LibreOffice à installer à chaque publication, polices différentes
   du site.
3. Cadre de présentation existant (reveal.js et decktape) : deux dépendances, apparence difficile à retrouver,
   PowerPoint toujours à faire à part.

## Ce qui est laissé au constructeur

- La mise en page exacte de chaque type de diapositive (proportions image / texte, place du picto), dans le
  style de la fiche et avec les tailles minimales ci-dessus.
- L'estimation de place pour la répartition des détails, tant qu'elle garantit l'absence de débordement
  (vérifiée par e2e) et reste identique pour les trois rendus.
- Le placement des trois boutons sur la fiche, lisibles au clavier, cible d'au moins 44 px.
