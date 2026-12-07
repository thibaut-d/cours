# Français de 6e, repris depuis la base — design

Date : 2026-12-07. Statut : décidé avec l'auteur le 2026-12-07 ; l'auteur a demandé de travailler en autonomie
ensuite.

## Intention

Un élève de 6e dyslexique doit maîtriser l'étude de la langue de 6e (grammaire, orthographe, conjugaison,
vocabulaire). En français, l'école répète les mêmes notions d'année en année sans qu'elles aient jamais été
comprises : le classeur exige déjà « nature et fonction » ou l'accord sujet-verbe, alors que reconnaître un
verbe n'est pas acquis. Le cours **reprend la langue depuis la base, dans l'ordre, pour combler ce qui n'a
jamais été compris** (décision de l'auteur), et va jusqu'à tout le programme officiel de 6e.

Il doit être **beaucoup plus simple, plus pratique, partir de plus loin, expliquer plus, progresser plus
lentement** qu'un cours de classe. « Pratique » veut dire : on **manipule** (on touche le verbe, on choisit « a »
ou « à »), on ne fait pas que lire.

Réussite : l'élève, seul, avance de leçon en leçon, réussit les exercices de chaque carte, et retrouve en
classe des notions qu'il comprend enfin.

## Décisions de l'auteur (2026-12-07)

1. **Exercices interactifs sur le site**, dans un bloc **dépliable** sous la carte, à côté et sur le modèle du
   « en savoir plus ». **Hyper simple. Pas de base de données.** (Remplace, pour les cartes qui en ont, la
   règle « pas d'autre exercice » d'AGENTS.md § 6.)
2. **But : reprendre la langue depuis la base, dans l'ordre** — pas suivre la classe au fil des contrôles.
3. **Outils de lecture des œuvres inclus**, en fin de parcours, allégés : une leçon courte par genre.
4. Le classeur de la classe et le prototype ChatGPT servent seulement à mesurer **ce qui est exigé** ; ni les
   textes de la professeure ni sa pédagogie ne sont repris.

## Entrées

- **Programme** : programme de français du cycle 3, arrêté du 10 avril 2025, **BO n° 16 du 17 avril 2025**
  (en 6e depuis la rentrée 2025), annexe « Sixième » : https://education.gouv.fr/bo/2025/Hebdo16/MENE2504620A,
  annexe https://education.gouv.fr/sites/default/files/ensel620_annexe1.pdf. Terminologie : la liste
  « Terminologie utilisée » du programme et *La grammaire du français – Terminologie grammaticale* (Eduscol,
  2020). Ces pages vont dans `sources:` de chaque leçon.
- **Classeur de la classe** (43 photos, `sources/cours/20261207 - scans cours de français/`, jamais
  versionné) : séquence 1 (la phrase et la ponctuation, types de phrase, présent de l'indicatif, homophones
  a/à, et/est, son/sont, on/ont…, vocabulaire de la poésie), séquence 2 (nature et fonction, mots variables et
  invariables, sujet / complément circonstanciel / COD, accord sujet-verbe, ce/se, impératif annoncé).
- **Prototype ChatGPT** (PDF de 188 pages, Drive de l'auteur, non versionné) : bon sur le fond (partir du sens,
  manipulations, tests de remplacement, une notion par page), faible pour un dyslexique (presque pas de
  visuel, pas de code couleur, un seul exercice par page, aucun corrigé). On garde l'idée des **tests de
  remplacement** et de la **phrase qui raconte une scène** ; on ajoute le visuel et l'entraînement corrigé.

## Ce que le programme de 6e exige (résumé)

- **Grammaire** : constituants de la phrase simple par les manipulations (déplacer, supprimer, remplacer,
  ajouter, encadrer) ; COD, COI, puis attribut du sujet, et **attribut ≠ COD** ; pronoms personnels, leur
  fonction, leur antécédent ; le groupe nominal quelle que soit sa fonction ; **épithète ≠ complément du
  nom** ; compléments circonstanciels (lieu, temps, cause) ; **phrase complexe** : proposition, juxtaposition,
  coordination, subordination, conjonction de coordination ≠ de subordination. Types (déclaratif,
  interrogatif, impératif) et formes (négative, exclamative) : supposés vus au CM, repris ici depuis la base.
- **Orthographe grammaticale** : chaîne d'accords dans le GN ; accord sujet-verbe ; **participe passé** avec
  *être*, et avec *avoir* quand le COD est un pronom personnel placé avant ; pluriels en -x, -al/-aux ; marques
  du féminin ; mots fréquents.
- **Conjugaison** : **impératif présent** et **conditionnel présent** (nouveaux en 6e) pour *être, avoir*, 1er
  et 2e groupes et *faire, aller, dire, venir, pouvoir, voir, vouloir, prendre* ; consolidation du présent, de
  l'imparfait, du futur, du passé simple, du passé composé et du plus-que-parfait ; variations du radical
  (-cer, -ger, -eler, -eter, -yer) ; initiation aux valeurs des temps (temps du discours, temps du récit ;
  temps chronologique ≠ temps verbal).
- **Vocabulaire** : mots simples, dérivés, composés ; radical, préfixe, suffixe ; synonymes et antonymes de
  même classe ; homonymes ; polysémie ; étymologie ; registres de langue ; mot générique et mots particuliers
  (hyperonymes) ; stratégie face à un mot inconnu.
- **Hors programme mais exigé en classe, gardé** : les homophones grammaticaux (a/à, et/est, son/sont, on/ont,
  ce/se, ces/ses, c'est/s'est, ou/où, la/là/l'a, -é/-er).
- **Lecture des œuvres** (entrées de 2025 : récits des origines, poésie, théâtre, aventure, monstres) : seulement
  les outils pour lire — vers, rime, figures ; narrateur, étapes du récit, mythe, conte ; réplique, didascalie.

**Terminologie** : celle du programme. « Classe grammaticale » (avec « nature » donné comme synonyme, mot de la
classe) ; « complément circonstanciel » ; « groupe nominal (GN) » et « nom noyau » ; pas de « prédicat ». Types
de phrase selon le programme (déclarative, interrogative, impérative) et la forme exclamative ; une carte dit
que la classe peut aussi parler de « phrase exclamative » : c'est la même chose.

## Approches considérées (exercices)

1. **Exercices écrits dans `lecon.yaml`, sous chaque carte, affichés par un petit script de la page** — choisie.
   Simple, sans base de données, chaque phrase relue comme le reste de la leçon, `pnpm valider` contrôle les
   réponses.
2. Une page d'exercices par chapitre — écartée : l'auteur veut l'exercice sous la carte, au moment où la
   notion est expliquée.
3. Exercices fabriqués au hasard à partir de listes de mots — écartée : une phrase fabriquée peut être fausse ou
   étrange, grave dans un cours de français ; beaucoup plus compliqué.

## Ce qui est construit

### A. Le site : exercices et phrase analysée

**A1. Bloc « S'entraîner »** — nouveau champ facultatif `exercices` d'une carte : une liste d'**items** (3 à 6
conseillés). Sur la fiche, sous la phrase de la carte et à côté de « En savoir plus », un `<details>` replié
« S'entraîner (n) » au même style. Chaque item est indépendant, tous visibles quand le bloc est ouvert.

Trois types, jamais plus (hyper simple) :

- **`toucher`** — « Touche le verbe. » Une phrase dont les mots (ou groupes de mots) sont des boutons.
  Syntaxe : `phrase: "[Le petit chat] *dort [sur le lit]."` — chaque mot est un bouton, sauf les mots entre
  crochets, qui forment un seul bouton ; la ponctuation n'est pas un bouton. **Les bons boutons sont marqués
  d'un `*` dans la phrase elle-même** (`*dort`, `[*sur le lit]`) : pas de champ `reponse` pour ce type, donc
  aucune ambiguïté quand un mot revient deux fois (« Le chat voit *le chien » : seul le second « le » est
  juste). Un ou plusieurs `*` (« touche les deux verbes ») ; l'item est réussi quand tous les bons boutons sont
  touchés. *(Choix de Claude après relecture.)*
- **`choisir`** — deux à quatre boutons. `phrase: "Il ___ un vélo."` (un `___` au plus : le blanc se remplit
  avec le choix), `choix: [a, à]`, `reponse: a`. Sans `___`, c'est une question à choix (« Quel type de
  phrase ? »).
- **`ecrire`** — un champ court : `phrase: "Nous ___ (chanter) au présent."`, `reponse: chantons` (liste
  possible si plusieurs réponses justes). Comparaison sans tenir compte des majuscules ni des espaces autour ;
  les accents et les lettres comptent (c'est de l'orthographe).

Champs communs : `consigne` (facultative si celle de l'item précédent vaut encore), `indice` (obligatoire : une
phrase qui rappelle la méthode, jamais la réponse), `explication` (facultative, montrée après la réussite).

**Retour** : juste → coche verte + « Juste ! » + l'explication ; faux → croix + l'indice, on réessaie ; au
deuxième essai faux, un bouton « Voir la réponse » apparaît. La couleur ne porte jamais seule le sens (icône et
mot). Un bouton « Recommencer » remet le bloc à zéro. **Rien n'est enregistré** (ni score, ni progression, ni
`localStorage`) : tout se passe dans la page.

**Écoute** : chaque item a un bouton « Écouter » qui lit la consigne puis la phrase (le blanc est lu « blanc »),
par la synthèse vocale déjà utilisée par les cartes et à la vitesse réglée.

**Sans JavaScript** : le bloc n'apparaît pas (il n'a pas de sens sans le script).

**Exports** : le diaporama, le PDF et le PowerPoint **ignorent** les exercices (il faut toucher l'écran). Une
leçon de français a donc des diapositives sans exercices : c'est voulu.

**Accessibilité et lecture** : boutons de 48 px au moins, Luciole, réglages de lecture respectés (taille,
espacement), clavier (Tab, Entrée), annonce du résultat dans une zone `aria-live`. Pas de défilement horizontal
de 320 à 1280 px : les boutons d'une phrase passent à la ligne.

**A2. Phrase analysée** — nouveau champ facultatif `analyse` d'une carte (ou d'une question) : une phrase dont
les groupes sont encadrés et nommés, **dessinée par le site** (jamais une image générée : une faute serait
grave et invisible). Syntaxe : `analyse: "[sujet:Le petit chat] [verbe:dort] [cc:sur le lit]."` ; les mots hors
crochets restent sans cadre. Une carte peut en avoir plusieurs (liste), pour comparer deux phrases.

**Un niveau d'imbrication, pas plus** *(choix de Claude après relecture)* : un groupe peut contenir des
sous-groupes, `[sujet:[det:Le] [adj:petit] [nom:chat]] [verbe:dort].` ou
`[principale:[sujet:Il] [verbe:pleut]] [conj-sub:quand] …`. Le grand cadre porte son étiquette dessous ; les
petits cadres, à l'intérieur, portent la leur en plus petit. Deux niveaux suffisent à toutes les leçons
prévues (GN sujet ou COD, propositions) ; au-delà, deux phrases analysées séparées.

Chaque groupe : un cadre de couleur et, dessous, son **étiquette en toutes lettres** (sujet, verbe, COD…).

**Code couleur de la grammaire** (stable sur tout le parcours, jetons dans `global.css`, variantes du thème
sombre) :

| Rôle | Étiquette | Couleur | Forme |
| --- | --- | --- | --- |
| sujet | `sujet` | bleu | cadre plein |
| verbe | `verbe` | rouge | cadre plein, trait épais |
| compléments du verbe (COD, COI) et attribut | `cod`, `coi`, `attribut` | vert | cadre plein |
| complément circonstanciel | `cc` (ou `cc-lieu`, `cc-temps`, `cc-cause`, `cc-maniere`) | orange | cadre en tirets (on peut le déplacer ou l'enlever) |
| classes de mots et mots du GN | `det`, `nom`, `adj`, `epithete`, `cdn`, `pronom`, `adverbe`, `preposition`, `conj-coord`, `conj-sub`, `interjection` | violet clair | cadre fin |
| propositions et repères | `prop`, `principale`, `subordonnee`, `antecedent`, `mot` | gris | cadre fin |

**Liste fermée** *(choix de Claude après relecture)* : ces étiquettes, avec leur libellé complet, sont
définies une fois dans le code ; `pnpm valider` refuse les autres. En ajouter une est un petit changement
(identifiant, libellé, famille de couleur) que le constructeur peut faire quand une leçon en a besoin.

Les étiquettes affichées sont des mots complets (« complément circonstanciel de lieu », abrégé
« CC de lieu » s'il manque de place ; « déterminant », « nom », « adjectif », « complément du nom »). La
couleur aide, le mot porte le sens. Les noms de classes de mots (nom, verbe, déterminant…) utilisent les mêmes
couleurs que leur rôle le plus fréquent : nom et sujet bleu n'est pas une confusion recherchée, donc les classes
restent en violet ou gris ; seul le **verbe** a la même couleur comme classe et comme rôle.

**Exports** : dans le diaporama et le PDF, la phrase analysée est dessinée comme sur la fiche ; dans le
PowerPoint, elle devient une liste « Le petit chat : sujet ». (Le constructeur peut, si c'est bien plus simple,
utiliser la liste partout dans les exports.)

**A3. Règles et outillage**

- `src/lecon/schema.ts` : champs `exercices` (union discriminée par `type`) et `analyse` (chaîne ou liste).
- Un analyseur partagé (`src/lib/phrase-a-trous.ts` ou équivalent, testé) découpe `phrase` et `analyse`.
- `pnpm valider` : erreur si une réponse `toucher` n'est pas un bouton de la phrase, si une réponse `choisir`
  n'est pas dans `choix`, si une phrase a plus d'un `___`, si un crochet n'est pas fermé, si une étiquette
  d'`analyse` est inconnue ; avertissement si une carte a plus de 6 items.
- Les deux recettes : AGENTS.md § 6 (la règle sur les exercices), `docs/recettes/creer-une-lecon.md`
  (comment écrire un exercice et une phrase analysée, les pièges).
- Tests unitaires (analyseur, schéma, validation) et e2e (ouvrir le bloc, toucher juste, toucher faux puis voir
  l'indice, choisir, écrire, recommencer ; pas de défilement horizontal à 320 px ; réglage de taille maximal).

### B. Les leçons : le parcours

`contenu/6e/francais/<slug>/`, `matiere: francais`, `matiereLibelle: Français`, `public: 6e`, `langue: fr`,
`statut: brouillon`. L'`ordre` donne le rang dans le parcours. Chaque leçon tient seule, mais commence par une
carte « Ce que tu sais déjà » qui renvoie aux leçons dont elle a besoin.

Ordre (chaque leçon s'appuie sur les précédentes ; une notion est apprise au moment où elle sert) :

| # | Slug | Titre (provisoire) | Contenu |
| --- | --- | --- | --- |
| 1 | `mot-et-phrase` | Le mot et la phrase | un mot ; une phrase a du sens et un ordre ; majuscule et point ; les signes de ponctuation ; une phrase raconte une scène ; les groupes de mots |
| 2 | `types-de-phrase` | Les types de phrase | déclarative, interrogative (totale, partielle, mot interrogatif), impérative ; forme exclamative ; forme négative (ne… pas) |
| 3 | `trouver-le-verbe` | Trouver le verbe | le verbe dit ce qui se passe ; il change avec le temps (hier / demain) ; il s'encadre par ne… pas ; l'infinitif ; verbes d'action et d'état |
| 4 | `trouver-le-sujet` | Trouver le sujet | « c'est… qui » ; remplacer par il, elle, ils, elles ; sujet loin du verbe ; sujet après le verbe |
| 5 | `conjuguer-un-verbe` | Comment un verbe se conjugue | radical et terminaison ; les six personnes ; les trois groupes ; temps simple et temps composé ; les modes (indicatif, impératif) en une carte |
| 6 | `le-present` | Le présent | 1er, 2e, 3e groupe ; -cer, -ger, -eler, -eter, -yer ; être, avoir, aller, faire, dire, venir, pouvoir, voir, vouloir, prendre |
| 7 | `accord-sujet-verbe` | Accorder le verbe avec le sujet | la chaîne sujet → verbe ; on ; plusieurs sujets ; sujet GN (nom noyau) ; sujet loin ou inversé ; ce qu'on n'entend pas |
| 8 | `classes-de-mots` | Les classes de mots | classe (nature) = ce qu'est le mot, toujours ; fonction = son rôle dans la phrase ; mots variables et invariables ; le dictionnaire donne la classe |
| 9 | `nom-et-determinant` | Le nom et le déterminant | nom commun, nom propre ; articles définis et indéfinis ; déterminants possessifs et démonstratifs ; genre et nombre |
| 10 | `groupe-nominal` | Le groupe nominal | nom noyau ; adjectif ; accords dans le GN ; pluriels -s, -x, -al/-aux ; féminins |
| 11 | `les-pronoms` | Les pronoms | le pronom remplace un nom ; pronoms personnels ; l'antécédent ; le / la / les / lui / leur ; déterminant ou pronom ? |
| 12 | `mots-invariables` | Les mots qui ne changent pas | adverbe ; préposition ; conjonctions de coordination (mais, ou, et, or, ni, car ; « donc » est un adverbe, même si le moyen mnémotechnique de la classe le cite) ; conjonctions de subordination (quand, parce que, si…) ; interjection |
| 13 | `homophones-verbes` | a ou à, et ou est… | a/à, as/a, et/est/es, son/sont, on/ont, ai : le test de l'imparfait et du remplacement |
| 14 | `imparfait-et-futur` | L'imparfait et le futur | terminaisons ; -cer, -ger à l'imparfait ; futurs irréguliers ; à quoi ils servent |
| 15 | `passe-compose` | Le passé composé et le plus-que-parfait | auxiliaire + participe passé ; être ou avoir ; participes en -é, -i, -u, -s, -t ; le plus-que-parfait (avait + participe) |
| 16 | `passe-simple` | Le passé simple | le temps des contes et des récits ; surtout il / ils ; les quatre séries de terminaisons |
| 17 | `imperatif` | L'impératif | donner un ordre ou un conseil ; trois personnes, sans sujet ; pas de -s au 1er groupe (« chante ») ; être, avoir, aller, faire, dire, venir… |
| 18 | `conditionnel` | Le conditionnel | radical du futur + terminaisons de l'imparfait ; souhait, politesse, hypothèse ; « je chanterai » ou « je chanterais » |
| 19 | `valeurs-des-temps` | À quoi servent les temps | temps chronologique ≠ temps verbal ; temps du discours (présent, passé composé, futur) ; temps du récit (passé simple, imparfait) ; premier plan et arrière-plan |
| 20 | `cod-et-coi` | Le COD et le COI | compléter le verbe ; « quoi ? » « qui ? », « à qui ? de quoi ? » ; on ne peut ni le déplacer ni (souvent) l'enlever ; pronoms COD et COI |
| 21 | `attribut-du-sujet` | L'attribut du sujet | verbes d'état (être, paraître, sembler, devenir, rester…) ; attribut = le sujet lui-même ; attribut ≠ COD |
| 22 | `accord-participe-passe` | Accorder le participe passé | avec être : comme un adjectif ; avec avoir : pas d'accord avec le sujet ; avoir + pronom COD avant (« je les ai vues ») ; -é ou -er ? |
| 23 | `complements-circonstanciels` | Les compléments circonstanciels | où, quand, pourquoi, comment ; on peut le déplacer ou l'enlever ; lieu, temps, cause, manière |
| 24 | `epithete-et-complement-du-nom` | L'épithète et le complément du nom | adjectif épithète ; complément du nom (préposition + nom) ; les distinguer ; épithète ≠ attribut |
| 25 | `phrase-complexe` | La phrase complexe | un verbe conjugué = une proposition ; phrase simple, phrase complexe ; juxtaposition, coordination, subordination ; conjonction de coordination ≠ de subordination |
| 26 | `homophones-pronoms` | ce ou se, ces ou ses… | ce/se, ces/ses, c'est/s'est, ou/où, la/là/l'a, mes/mais, -é/-er/-ez |
| 27 | `construire-les-mots` | Comment les mots sont construits | radical, préfixe, suffixe ; mots simples, dérivés, composés ; familles de mots ; étymologie (latin, grec) |
| 28 | `sens-des-mots` | Le sens des mots | synonymes, antonymes (même classe) ; homonymes ; un mot, plusieurs sens (polysémie) ; mot générique et mots particuliers ; registres familier, courant, soutenu ; deviner un mot inconnu |
| 29 | `lire-un-poeme` | Lire un poème | vers et prose ; strophe ; compter les syllabes (e muet) ; rime et disposition ; comparaison, métaphore, personnification |
| 30 | `lire-un-recit` | Lire un récit | narrateur, personnages ; étapes du récit ; mythe, conte, récit des origines ; merveilleux |
| 31 | `lire-une-piece` | Lire une pièce de théâtre | réplique, didascalie, scène, acte ; monologue, aparté ; dialogue et mise en scène |

Le constructeur peut fusionner ou couper une leçon si elle dépasse trois chapitres ou tombe sous une dizaine de
cartes, et ajuster les titres ; il garde l'ordre des dépendances.

### C. Comment écrire une leçon de français (s'ajoute à la recette)

- **Partir du sens et du concret** : une notion commence par une phrase d'exemple qui raconte une scène
  visible (« Le chien court dans le jardin »), souvent illustrée. Puis le mot de grammaire, puis le test.
- **Chaque notion = une définition courte + un test** (la manipulation qui permet de la reconnaître : changer le
  temps pour le verbe, « c'est… qui » pour le sujet, remplacer par l'imparfait pour « a / à »). Le test est la
  `formule` de la carte. Règles de définition de la conception du 2026-12-07 (« notions du classeur ») : ce que
  la chose est, aucun mot difficile non expliqué, ~15 mots au plus.
- **Progresser lentement** : une seule difficulté nouvelle par carte ; les cas particuliers viennent après le cas
  général, dans des cartes à part ; chapitres courts (6 à 10 cartes) ; une leçon = 2 ou 3 chapitres.
- **Exercices** : la plupart des cartes de notion ont 3 à 5 items, du plus facile au plus difficile ; d'abord
  reconnaître (`toucher`, `choisir`), ensuite produire (`ecrire`). Phrases d'exercice courtes, vocabulaire
  simple et concret, jamais piégeuses ; un seul point travaillé par item.
- **Phrase analysée** dès qu'une carte parle d'un rôle dans la phrase.
- **Fin de chapitre** : vue d'ensemble (mosaïque), `formule` qui résume, 2 à 4 questions (réponse visible),
  comme les autres leçons.
- **Images** : seulement quand elles portent le sens (la scène d'une phrase d'exemple ; une métaphore visuelle
  pour une idée abstraite, comme la même personne dans deux rôles pour « classe et fonction » ; un schéma de
  formation d'un mot). Jamais de texte de grammaire dans une image générée : les phrases, tableaux de
  conjugaison et étiquettes sont dessinés par le site (`analyse`, `points`, `formule`, listes). Photoréaliste,
  4:3, par Codex, chacune regardée. **Chaque carte a son image** (règle de l'auteur du 2026-12-07, AGENTS.md
  § 6 : « aucune carte sans image ») : pour une carte de grammaire, la scène de sa phrase d'exemple, de sorte
  que la vue d'ensemble du chapitre serve de fiche de révision visuelle.
- **Pas de copie** du classeur ni du prototype : exemples et phrases écrits pour le site.

## Ordre du travail

1. Le site (A), avec ses tests ; règles dans AGENTS.md et la recette.
2. **Leçon pilote** : n° 1 « Le mot et la phrase », complète (images, vérification par un agent distinct),
   publiée en brouillon. L'auteur a demandé l'autonomie : on ne l'attend pas, mais ses remarques sur le pilote,
   quand elles viendront, s'appliquent à toutes les leçons.
3. Les leçons 2 à 31, une par commit, chacune vérifiée par un agent distinct (faits de langue, orthographe de
   chaque phrase et de chaque réponse d'exercice, conformité au programme, chaque image regardée).
4. TODO.md à jour à la fin de chaque session.

## Contraintes

- Vie privée (AGENTS.md § 4) : rien sur l'élève, sa classe, son professeur, son établissement. Le classeur et le
  prototype restent hors du dépôt ; aucune phrase n'en est copiée.
- Contrôles habituels : `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e`, diaporamas, captures
  à 390 et 1280 px regardées.
- Taille du site : surveiller le poids des images (TODO.md).

## Non-objectifs

- Pas de suivi de progression, de score, de compte ni de base de données.
- Pas d'exercices générés au hasard.
- Pas de lecture d'œuvres intégrales, de résumés d'œuvres ni d'écriture longue ; pas d'oral.
- Pas de traduction anglaise (leçons de 6e).
- Pas d'exercices dans les diaporamas, PDF ou PowerPoint.

## Laissé au constructeur

- Découpage exact en chapitres et cartes, formulation des définitions, phrases d'exemple et d'exercice.
- Détails d'interface du bloc « S'entraîner » dans le respect de A1 (disposition, libellés exacts, icônes).
- Rendu de la phrase analysée dans les exports (A2).
