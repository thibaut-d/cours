# SVT de 6e : tout le programme de l'année — design

Date : 2026-12-07. Statut : validé par l'auteur (« vas-y en totale autonomie »), réalisé le jour même (10 leçons en brouillon) ;
décisions de détail prises par Claude et marquées comme telles.

## Intention

Un élève de 6e dyslexique doit apprendre les SVT de sa classe. Les cours distribués lui demandent beaucoup de
lecture. Le site couvre **tout le programme officiel de SVT de 6e** (pas seulement ce que la classe a déjà vu),
avec **toutes les notions relevées dans le classeur** (31 photos, transcrites dans
`prive/svt-6e-notes-du-classeur.md`, jamais versionné), présentées de façon **très visuelle, avec peu de texte**.
Le classeur dit **quoi** enseigner ; **comment** le dire est décidé par le site (ni ses phrases, ni ses choix
pédagogiques ne sont repris).

## Programme applicable

- En 2026-2027, la 6e suit le **programme de sciences et technologie du cycle 3 publié au BO n° 25 du
  22 juin 2023** (colonne « fin de sixième »). Le nouveau programme (arrêté du 5 juin 2026, BO n° 24 du
  11 juin 2026) ne s'applique en 6e qu'à la rentrée 2027 (article 3).
- Partie SVT du programme 2023, fin de 6e :
  - **Panorama du monde vivant** : cellules au microscope (tissus animaux, végétaux, unicellulaires), la cellule
    unité commune du vivant ; types de classification (utilitaire, écologique, phylogénétique) ; classer et
    établir des parentés, lire des arbres de parenté ; diversité dans l'espèce ; clé de détermination (espèces
    actuelles ou fossiles) ; paléoenvironnement ; grandes crises biologiques sur une échelle des temps.
  - **Alimentation humaine** : comportements favorables à la santé (composition des aliments, apports et
    besoins) ; diversité des aliments, cultures et modes de production ; conservation et risques sanitaires
    (salaison, froid, stérilisation) ; transformation par des micro-organismes (fermentation) et ses paramètres ;
    mesures avec des capteurs.
  - **Cycle de vie et reproduction** : pollinisation (fleur → fruit, ovules → graines), coopération
    (mutualisme), pollinisateurs et cultures, pesticides ; appareil reproducteur humain, puberté, fécondation
    interne, développement vivipare et placenta ; reproduction et sexualité (dimensions de la sexualité).
  - **La Terre, une planète active qui abrite la vie** : conditions de la vie (eau liquide, atmosphère,
    température, place dans le système solaire) ; réchauffement climatique récent (données, gaz à effet de
    serre, activités humaines), conséquences sur le peuplement, atténuation et adaptation ; météo et climat.
  - **Écosystème** : paysage local (composantes biologiques, géologiques, humaines) ; milieu et peuplement
    (écosystème aquatique et terrestre) ; peuplement au fil des saisons, passage de la mauvaise saison ;
    perturbation naturelle (chablis, incendie) et évolution ; besoins des végétaux (lumière, eau, sels
    minéraux, dioxyde de carbone), production primaire, place dans les chaînes alimentaires ; décomposition de
    la matière organique (sol), rôle des micro-organismes, cycle de la matière ; exploitation raisonnée des
    ressources, objets favorisant la biodiversité, développement durable.

## Approches considérées

1. **Une leçon par grande notion, dans une matière « SVT »** — choisie (Claude). Même forme que l'histoire et la
   géographie : des leçons de 3 chapitres environ, chacune révisable seule.
2. Une seule grande leçon « SVT 6e » — écartée : trop longue pour le micro-apprentissage.
3. Suivre le découpage exact du classeur — écartée : le classeur ne couvre que le début de l'année, et l'auteur
   demande tout le programme.

## Ce qui est construit

Matière `svt`, libellé « SVT », public `6e`, statut `brouillon`, dossier `contenu/6e/svt/<slug>/`. Dix leçons,
dans l'ordre (`ordre`) :

| # | Slug | Titre | Notions (classeur + programme) |
|---|---|---|---|
| 1 | `outils-du-scientifique` | Les outils du scientifique | démarche scientifique (problème = question ouverte, hypothèse, expérience/protocole, résultat, conclusion qui valide ou non l'hypothèse) ; loupe et microscope optique, ses parties (oculaire, objectifs, tube, bras, platine, valets, diaphragme, lampe, vis macrométrique et micrométrique, socle), lame/préparation, mise au point en étapes ; grossissement = oculaire × objectif ; dessin d'observation (crayon à papier, réalité exacte, titre, légendes, grossissement) ≠ schéma ; capteurs et mesures |
| 2 | `classer-le-vivant` | Classer le vivant | être vivant (se nourrit, respire, grandit, se reproduit, meurt ; vivant / non vivant / mort) ; trier, ranger, classer ; trois classifications (utilitaire, écologique, phylogénétique) et leurs buts ; caractère (attribut) : squelette interne, 4 membres, poils, mamelles, plumes, 6 pattes, coquille… ; tableau de caractères ; groupes emboîtés ; arbre de parenté (ancêtre commun, nouveau caractère, « qui est le plus proche de qui ? ») ; espèces proches / éloignées ; parenté |
| 3 | `cellule` | La cellule, brique du vivant | cellule ; membrane (plasmique), cytoplasme, noyau, paroi ; cellule animale, végétale, bactérie (sans noyau) ; unicellulaire / pluricellulaire ; cellules variées (oignon, sang, peau, neurone) ; vue à plat au microscope mais en volume ; tous les êtres vivants faits de cellules → origine commune |
| 4 | `biodiversite` | La biodiversité d'hier et d'aujourd'hui | biodiversité ; espèce (individus qui se ressemblent, se reproduisent entre eux et ont des petits fertiles) ; hybride stérile (mulet, bardot) ; diversité dans l'espèce (intraspécifique) ; clé de détermination (mésanges) ; nom scientifique ; fossile ; échelle des temps géologiques (millions d'années) ; paléoenvironnement, principe d'actualisme (exemple : Autun au Carbonifère) ; crise biologique, cinq grandes crises, diversification après une crise ; les oiseaux sont des dinosaures |
| 5 | `ecosystemes` | Les écosystèmes | paysage (vivant, roches/sol/eau, aménagements humains) ; milieu, peuplement, écosystème ; facteurs du milieu (température, lumière, humidité) ; comparer un milieu aquatique et terrestre ; peuplement au fil des saisons ; passer la mauvaise saison (migration, hibernation, vie ralentie, graines, bourgeons, réserves) ; interactions (prédation, coopération) ; perturbation naturelle (chablis, incendie), le milieu se reconstitue ; actions humaines positives et négatives, ressources, développement durable, nichoir, hôtel à insectes |
| 6 | `matiere-et-recyclage` | Les végétaux nourrissent le vivant | besoins des végétaux (lumière, eau, sels minéraux, dioxyde de carbone) ; expériences témoin/test ; production primaire (le végétal fabrique sa matière, il est producteur) ; animaux consommateurs ; chaîne et réseau alimentaire (la flèche veut dire « est mangé par ») ; décomposeurs (vers de terre, champignons, bactéries) ; le sol, l'humus ; matière organique / minérale ; cycle de la matière |
| 7 | `fleur-et-fruit` | De la fleur au fruit | cycle de vie d'une plante à fleurs ; parties de la fleur (pétales, sépales, étamines, pollen, pistil, ovaire, ovules) ; pollinisation ; fécondation ; ovaire → fruit, ovules → graines ; germination ; insectes pollinisateurs, coopération (chacun y gagne) ; moins de pollinisateurs → moins de fruits ; pesticides |
| 8 | `puberte-et-reproduction` | Puberté et reproduction | puberté (changements du corps, âge variable, normal) ; organes reproducteurs (testicules, spermatozoïdes ; ovaires, ovules, utérus, vagin), règles ; fécondation interne ; cellule-œuf, embryon, fœtus ; développement vivipare, placenta, cordon ; naissance ; reproduction ≠ sexualité (dimensions biologique, affective, sociale, juridique) ; schémas seulement |
| 9 | `alimentation-et-microbes` | Alimentation et micro-organismes | besoins et apports, équilibre alimentaire, groupes d'aliments, étiquette ; aliments et cultures du monde, d'où vient un aliment ; micro-organismes (levures, bactéries, moisissures) ; fermentation (yaourt, pain), paramètres (température, temps), capteurs ; aliment qui s'abîme, risque sanitaire ; conserver (froid, chaleur/stérilisation, sel, séchage, sucre) ; hygiène |
| 10 | `terre-et-climat` | La Terre, planète de la vie | système solaire, place de la Terre ; conditions de la vie (eau liquide, température, atmosphère) ; météo / climat ; réchauffement climatique récent (température moyenne, glaciers) ; effet de serre, gaz à effet de serre, activités humaines ; conséquences sur les êtres vivants (déplacements d'espèces) ; atténuer / s'adapter |

Frontières : chaque leçon définit ses propres mots ; une notion réutilisée renvoie à la leçon qui la définit,
sans redéfinir. La démarche scientifique et le microscope (leçon 1) servent aux leçons 3 et 6.

## Règles d'écriture (en plus d'AGENTS.md § 6 et de la recette)

- Les règles de définition de `2026-12-07-6e-notions-du-classeur-design.md` s'appliquent : une définition dit ce
  que la chose est ; aucun mot difficile non expliqué ; une phrase de ~15 mots au plus ; mots proches en deux
  cartes qui se répondent (trier / classer, unicellulaire / pluricellulaire, animale / végétale, producteur /
  consommateur, météo / climat, fécondation / pollinisation) ; un savoir-faire = une carte méthode en 2 ou 3
  étapes, avec un exemple et une question d'entraînement (calculer un grossissement, lire un arbre de parenté,
  utiliser une clé de détermination, lire une chaîne alimentaire).
- **Visuel d'abord** : en SVT, beaucoup d'idées sont des structures ou des processus ; le schéma est le visuel
  par défaut (cellule, microscope, fleur, arbre de parenté, cycle de la matière, chaîne alimentaire, effet de
  serre, appareils reproducteurs), la photo pour un être vivant ou un milieu réel.
- Erreurs du classeur non reproduites (vérifiées) : les oiseaux **sont** des dinosaures (pas « descendraient
  de ») ; la crise Crétacé-Paléogène date d'environ −66 millions d'années ; une seule définition d'espèce ; une
  crise biologique est donnée sans seuil chiffré discutable (« une grande partie des espèces disparaît en peu
  de temps » ; les chiffres par crise viennent de sources vérifiées).
- **Puberté et reproduction** (choix de Claude) : schémas anatomiques simples et neutres, jamais de photo de
  corps ; ton factuel ; renvoi aux séances d'éducation à la sexualité pour les autres dimensions.

## Contraintes

- Vie privée (AGENTS.md § 4) : rien sur l'élève, sa classe, son établissement, son professeur, ses notes.
- Images par Codex, chacune regardée ; vérification de chaque leçon par un agent distinct ; contrôles complets ;
  une leçon par commit ; publication directe sur `main`.

## Non-objectifs

- La physique-chimie et la technologie du programme de sciences et technologie (autres professeurs).
- Le nouveau programme de 2026 (il s'appliquera en 6e en 2027-2028 ; la liste des notions recoupe largement).
- Pas d'exercices au-delà des questions de fin de chapitre.

## Laissé aux rédacteurs

Découpage en chapitres et cartes, formulation exacte des définitions, choix des exemples (ceux du classeur sont
permis : âne/jument/mulet, mésanges, Autun, oignon), pictogrammes à créer.
