# Relecture « Relire pour comprendre » — Décider si on déploie un classifieur

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur. Première leçon du parcours MLOps : les leçons suivantes (dérives, notamment) renvoient à son
atelier de rondelles.

## Défauts trouvés, du plus grave au moins grave

1. **La situation n’était pas posée.** L’introduction disait « choisir un modèle » sans dire lequel remplace
   quoi, ni pourquoi l’équipe veut changer. A et B n’apparaissaient qu’à la première carte, et la question
   d’ouverture (faut-il remplacer A par B ?) n’était pas formulée. L’introduction présente maintenant la ligne,
   le classifieur A en service, le candidat B, le désaccord entre production et qualité, ce que veut dire
   déployer, la place de la leçon dans le parcours MLOps, les prérequis et ce que le lecteur saura faire.
2. **L’aiguillage n’arrivait qu’au dernier chapitre.** Le chapitre 1 promettait « qui observe, qui prédit et
   qui agit » sans jamais nommer qui agit. L’aiguillage est défini dès la carte « classifieur binaire », avec
   une photo, et une carte de synthèse « chaîne de tri » répond aux quatre questions (caméra, modèle, seuil,
   aiguillage, inspecteur). La carte « retour arrière » y renvoie au lieu de le définir en passant.
3. **Changement d’exemple sans explication au chapitre 5.** « Prenons un autre exemple avec trois lots »
   arrivait sans dire quel problème on résolvait. La carte dit maintenant que le lot de test n’est qu’un
   échantillon, présente les trois lots comme une simplification du même test (+20 + 35 − 10 = les 45 unités
   du test), explique pourquoi on tire des lots entiers et nomme le rééchantillonnage (bootstrap) dans le texte
   visible, alors qu’il n’apparaissait que dans le volet. L’introduction du chapitre pose ses trois questions.
4. **Les règles de mise en service tombaient sans justification.** Le minimum de 85 % et le plafond de coût
   apparaissaient au chapitre 2, avant que rappel et coût soient définis, sans dire qui les fixe ni pourquoi
   avant le test. La carte dit maintenant que le responsable qualité les fixe, renvoie aux chapitres qui les
   définissent et explique l’intérêt de les fixer d’avance ; une question le teste.
5. **Plusieurs choix sans raison.** Pourquoi un jeu de test jamais vu (le modèle a pu mémoriser ses images
   d’entraînement), pourquoi le seuil de 0,50 (valeur par défaut courante, pas un choix pour l’usine), pourquoi
   un défaut coûte dix fois une inspection, pourquoi ne pas régler le seuil sur le test (la copie corrigée avec
   le corrigé), pourquoi garder un minimum de rappel en plus du coût (le coût dépend du mélange de pièces),
   pourquoi un canari après un test réussi (le test rejoue des photos, sans aiguillage réel ni délai).
6. **Introductions de chapitre sans problème posé.** Chapitres 2, 4, 5 et 6 : chacune dit maintenant ce que le
   chapitre résout et pourquoi maintenant (compter séparément les deux erreurs, chiffrer alors que B échoue
   déjà, vérifier la solidité, tester sur la ligne réelle).
7. **Transitions manquantes.** L’analyse par sous-groupe arrivait sans dire qu’un chiffre global peut cacher une
   zone faible ; les effectifs observés n’étaient pas rangés dans les quatre cases ; le mot « retour arrière »
   et l’origine du nom « canari » n’étaient pas donnés.
8. **Pas de synthèse de leçon.** Nouvelle carte « étapes de mise en service » : hors ligne (inspection, quatre
   cases, deux conditions, validation, lots neufs) puis sur la ligne (canari, délai, retour arrière), avec le
   point d’arrêt de B et de C et le lien vers les leçons suivantes du parcours.

Six questions ajoutées : la fissure absente de la photo, la règle fixée avant le test, le rappel et la
précision d’un modèle qui signale tout, le double critère rappel et coût, le tirage par lots entiers, le canari
après un test réussi. Mêmes changements dans la version anglaise. Aucun chiffre existant modifié.

## Illustrations ajoutées à la demande de l’auteur (2026-12-19)

Dix visuels nouveaux, chacun regardé avant intégration :

- Générés par Codex : la ligne entière en tête de leçon (caméra, volet, goulotte vers la table d’inspection, bac
  de sortie) ; l’aiguillage qui dévie une rondelle (carte « classifieur binaire ») ; une fissure et l’ombre d’un
  fil qui lui ressemble, pour justifier un score plutôt qu’un oui ou non ; la loupe de l’inspecteur (vérité
  terrain) ; la même rondelle de jour et de nuit (analyse par sous-groupe).
- Dessinés en SVG, parce que les valeurs doivent être exactes : la chaîne de tri de la rondelle 17 ; le modèle
  qui ne signale rien (exactitude 90 %, rappel 0 %) ; les 27 tirages possibles de trois lots, dont 4 où B ne
  coûte pas plus que A ; les 100 délais triés de C et son 95e centile ; les étapes de mise en service.
- L’ancienne image d’ouverture passe dans le volet de la première carte, qui parle de ce que voit la caméra.

## Point à trancher par l’auteur

- Le 0,50 est présenté comme « valeur par défaut de nombreux outils » (c’est le seuil de `predict` sur
  `predict_proba` dans scikit-learn) : formulation prudente, à confirmer si l’auteur préfère un autre motif.

## Vérification indépendante (2026-12-19)

Faite par un agent distinct de celui qui a repris la leçon (AGENTS.md § 6 et § 6 bis), sur les deux langues.

- **Calculs refaits, tous justes.** Les 27 tirages de trois lots (+20, +35, −10) donnent −30 une fois, 0 trois
  fois (lots 1, 3, 3), 15, 30, 75 et 90 trois fois chacun, 45 six fois, 60 quatre fois (1, 1, 1 et 2, 2, 3) et
  105 une fois : 4 tirages sur 27 où B ne coûte pas plus que A, comme le dit le schéma. +20 + 35 − 10 = 45 =
  235 − 190. Exactitude, rappel, précision (90/180, 80/115 ≈ 69,6 %), coûts (190, 235, 140, 210), bascule
  (5,5), projection sur 10 000 pièces (1 090 et 585), validation (40, 49, 63), désaccord (76 + 14, 76 + 4) et
  sous-groupe (70/80, 10/20) concordent. Centile : avec 100 délais triés, le 95e est bien le p95 par la méthode
  du rang ; s’il vaut 110 ms, les rangs 95 à 100 dépassent 80 ms, soit au moins six retards pour cinq permis.
  Le SVG compte 94 barres sous la limite et 6 au-dessus.
- **Images regardées** (cinq photos générées, cinq schémas SVG) : sujets justes, texte des schémas exact,
  aucun logo ni personne. Les `alt` reprennent le texte des schémas.
- **Ancienne image d’ouverture.** Sa place dans le volet de « classifieur binaire » est juste : la carte parle de
  ce que la caméra photographie, et le volet commence par « la caméra ne voit que la surface photographiée ».
  Le volet y renvoie maintenant explicitement (la fissure de la rondelle de gauche) ; son `alt` dit laquelle des
  deux rondelles est fissurée (« la première » était ambigu).
- **Carte « étapes de mise en service ».** « B s’arrête là » arrivait après le réglage sur validation et les lots
  neufs, alors que B s’arrête aux deux conditions du test. B s’arrête maintenant à la fin de la première phrase ;
  la deuxième dit que C (B réglé à 0,40) franchit le contrôle par lots, le réglage et les lots neufs.
- `alt` de la synthèse : traduction française de l’étape 3 ajoutée.
- Anglais : « A’s cost is the same as on the first test » ; « response times per version » au lieu de « per
  release ».

`pnpm valider` : 0 erreur, aucun avertissement pour cette leçon.
