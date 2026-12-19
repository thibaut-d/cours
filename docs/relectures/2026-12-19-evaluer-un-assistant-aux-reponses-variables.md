# Relecture « Relire pour comprendre » — Évaluer un assistant aux réponses variables

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur. Mêmes changements dans `lecon.yaml` et `lecon.en.yaml`.

## Défauts trouvés, du plus grave au moins grave

1. **Le problème du titre n’était jamais expliqué.** Rien ne disait pourquoi les réponses d’un assistant
   varient, ni pourquoi cela empêche de comparer le texte à une réponse attendue. Nouvelle carte « réponse
   variable » (tirage des mots, température, prudence sur la température nulle, variabilité des appels d’outil),
   avec un schéma : une demande, trois essais, trois textes dont un change de sens.
2. **La situation n’était pas posée.** L’introduction commençait par « Une trace permet d’expliquer un appel
   précis » sans présenter l’agence, l’assistant ni l’enjeu. Elle rappelle désormais la leçon précédente, pose
   les deux obstacles (texte variable, phrase juste au-dessus d’une action ratée), ce que le lecteur sait et ce
   qu’il saura faire.
3. **L’outil et le reçu tombaient sans explication.** « L’outil reçoit une date » supposait connu le mécanisme
   d’appel d’outil. Nouvelle carte « appel d’outil » : le modèle remplit des champs, l’application exécute,
   le registre renvoie un reçu ; c’est cette séparation qui rend les contrôles par programme possibles.
4. **Le juge automatique apparaissait au détour de la carte « jeu réservé »**, dans un chapitre intitulé
   « référence humaine », sans dire pourquoi on en a besoin. L’introduction du chapitre 2 explique maintenant
   l’enchaînement (le sens ne se contrôle pas par programme, les humains ne peuvent pas tout lire, donc un juge,
   donc une référence humaine pour le mesurer), et une carte « juge automatique » le définit, avec les biais
   décrits par Zheng et al. (position, verbosité, auto-complaisance).
5. **Le doublon du scénario C n’était jamais expliqué ni corrigé.** « Corrige le traitement du renvoi » restait
   sans contenu. Nouvelle carte « renvoi idempotent » : pourquoi le renvoi écrit deux fois, définition de
   l’idempotence, clé de requête, et comment vérifier le correctif.
6. **Règle de mise en service non justifiée.** Pourquoi un seul doublon bloque tout, alors que le juge du texte
   se trompe aussi ? L’introduction du chapitre 4 dit maintenant pourquoi (dommage direct, invisible dans le
   message) et pourquoi la règle est fixée avant les essais.
7. **Notion utilisée avant d’être définie.** « Lot de développement » servait dans la carte « double annotation »
   avant d’être défini dans la suivante : défini à son premier emploi. « Scénario » et « essai » sont définis
   (task, trial), et pass@k / pass^k reliés aux mesures de la carte « réussite répétée », d’après l’article
   d’Anthropic cité en source.
8. **Les 85 % d’accord étaient présentés sans point de comparaison.** Ajout du plancher d’un juge « tout
   accepter » (12 / 20 = 60 %), dans le texte et dans un schéma du volet.
9. **Pas de synthèse du chapitre 1.** Nouvelle carte « trois contrôles » (message, appel d’outil, registre ; qui
   vérifie quoi), qui annonce le chapitre 2 et nomme les types d’évaluateurs.

Quatre questions ajoutées : la comparaison mot pour mot, la confiance dans le juge non mesuré, le plancher de
60 %, le doublon de C et son correctif. Phrases de transition ajoutées dans les cartes « vérification exacte »,
« état final », « grille de jugement », « jeu réservé », « fausse acceptation », « analyse des désaccords ».
Remarque dans le volet du jeu réservé : 20 cas suffisent pour l’exemple, pas pour une vraie décision.

## Illustrations ajoutées

Dix visuels nouveaux ou replacés, chacun regardé avant intégration :

- Générés par Codex : le bureau de l’agence (ordinateur, registre, calendrier) en tête de leçon ; le schéma
  appel d’outil, registre, reçu ; deux lecteurs séparés par une cloison (exemple de la double annotation) ; un
  bac de fiches en cours d’usage face à une boîte scellée (exemple du jeu réservé) ; un bouton d’ascenseur déjà
  allumé (exemple de l’idempotence).
- Dessinés en SVG, parce que les textes ou les valeurs doivent être exacts : une demande, trois essais ; les
  trois contrôles ; le juge automatique ; 60 % contre 85 % ; le renvoi avec et sans clé de requête.
- Replacé : l’ancienne image d’ouverture (deux fiches identiques) devient l’exemple de la carte « état final ».

## Vérification indépendante

Faite par un agent distinct de celui qui a repris la leçon (AGENTS.md § 6 et § 6 bis), sur les deux langues.

- **Calculs refaits** : 16 juin 2026 est bien un mardi et le 18 un jeudi ; 11 + 6 = 17 / 20 = 85 % ; plancher
  12 / 20 = 60 % ; 2 / 8 = 25 % ; 2 / 13 ≈ 15 % ; une erreur sur 20 = 5 points ; 6 / 9, 3 / 3 et 1 / 3 pour
  les essais. Les longueurs des barres du schéma 60 % / 85 % sont proportionnelles. Rien à corriger.
- **Numéro d’ordre** : la copie de travail portait encore `ordre: 37`, antérieur au renumérotage du commit
  14876963 qui attribue 66 à cette leçon. Remis à 66 dans les deux fichiers (37 n’est plus utilisé ailleurs).
- **Exactitude** : le biais d’auto-complaisance décrit par Zheng et al. porte sur les réponses du juge
  lui-même, pas sur celles « d’un modèle proche » : phrase corrigée. « La même demande donne trois textes
  différents » devient « peut donner » (deux tirages peuvent coïncider).
- **Compréhension** : la carte « renvoi idempotent » ne disait pas comment la clé de requête est retrouvée
  quand c’est la cliente qui renvoie. Ajout dans le volet : le bouton « renvoyer » réutilise la même clé ; si
  la cliente retapait sa demande, l’outil doit aussi regarder l’état (déplacer au jeudi une réservation déjà
  au jeudi n’écrit rien).
- **Images** : les dix images nouvelles regardées. Textes des cinq SVG exacts et repris dans les `alt`. Images
  générées sans texte parasite, sans logo ; personnes vues de dos, non identifiables. Deux `alt` corrigés :
  celui du schéma « one request, three runs » attribuait le vert au seul essai 2 (les essais 1 et 2 sont
  verts) ; celui de la boîte scellée décrivait un contenu invisible (« qui contient une autre pile de
  fiches »), retiré.
- **Traduction** : alignée carte par carte ; mêmes corrections portées en anglais.
- `pnpm valider` : 0 erreur, aucun avertissement pour cette leçon.
