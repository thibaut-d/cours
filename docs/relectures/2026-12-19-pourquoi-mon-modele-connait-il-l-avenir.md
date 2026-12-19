# Relecture « Relire pour comprendre » — Pourquoi mon modèle connaît-il l’avenir ?

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur. Mêmes changements dans la version anglaise.

## Défauts trouvés, du plus grave au moins grave

1. **Les deux calculs comparés n’étaient jamais présentés.** « Le service » et « le programme de rejeu »
   apparaissaient au chapitre 2 sans définition ; « service » pouvait se lire comme un département. Le lecteur
   devait deviner qu’il y a un programme en production et un recalcul sur archives, et pourquoi l’équipe rejoue
   le passé. Nouvelle carte « rejeu (replay) » au chapitre 1 : le service de prédiction, le rejeu, ses deux
   usages (évaluer un réglage, fabriquer les exemples), et la conclusion « même modèle, donc données lues
   différentes », avec un schéma.
2. **L’introduction ne posait ni la situation ni l’enjeu.** On ne savait pas ce que surveille l’atelier, ce que
   prédit le modèle, ni pourquoi l’écart entre 60 % et 90 % pose problème. Elle présente maintenant les pompes,
   le capteur de vibration, l’essai en mai, les deux bilans, l’enjeu (le rejeu sert à régler, entraîner et
   décider d’un pilote) et formule la question du titre.
3. **Les fausses alertes servaient de critère au chapitre 5 sans avoir été définies** (seulement dans un volet
   replié du chapitre 1). Nouvelle carte « fausse alerte » : panne manquée et fausse alerte, tableau à quatre
   cases au seuil de 5 mm/s (16, 4, 8, 172), rappel 80 %, 24 visites ; matrice de confusion et précision
   (16 ÷ 24 ≈ 67 %) dans le volet. Le compromis « baisser le seuil rattrape des pannes mais ajoute des fausses
   alertes » passe du volet au texte de la carte du seuil.
4. **Les chapitres s’enchaînaient sans dire pourquoi.** Chaque introduction dit désormais quel problème elle
   résout et pourquoi maintenant : chapitre 2 (même modèle, même seuil, donc les relevés), chapitre 3 (le rejeu
   fabrique aussi les exemples ; l’entrée est réglée, reste la réponse ; le contrat de données y est annoncé),
   chapitre 4 (un cas ne prouve rien, ordre d’une évaluation honnête), chapitre 5 (au seuil de 6, 12 pannes sur
   20 ; ce qu’est un pilote ; pourquoi fixer les conditions avant les résultats, d’où vient la limite de dix).
5. **Le modèle réduit à un seuil n’était dit que dans un volet replié**, et le lien entre vibration et panne
   n’était pas expliqué. La carte « variable d’entrée » le dit dans le texte visible, avec un exemple sur un
   roulement usé.
6. **Jeux d’entraînement, de validation et de test** : « lignes de validation » apparaissait au chapitre 5 sans
   définition. La carte « découpage chronologique » nomme les trois jeux (termes anglais entre parenthèses).
7. **Pas de synthèse des heures d’une ligne**, alors que toute la leçon repose sur elles. Nouvelle carte
   « chronologie d’une ligne » en fin de chapitre 3 : frise de P17, de 7 h 50 à la validation de l’étiquette.
8. **Choix non justifié** : la limite d’une heure du contrat de données est maintenant motivée (une vibration
   peut monter en quelques heures).

Trois questions ajoutées : décisions différentes avec le même modèle (chapitre 1), ce qui peut servir d’entrée
à 8 h pour P17 (chapitre 3), visites et fausses alertes au seuil de 4 (33 visites, dont 15 inutiles, chapitre 5).

## Illustrations ajoutées

Sept visuels, chacun regardé avant intégration. L’illustration d’ouverture existante (capteur sur le palier
d’une pompe) montre déjà la situation de départ ; elle est conservée.

- Générés par Codex : un roulement écaillé retiré d’une pompe (exemple de la carte « variable d’entrée ») ;
  le trajet d’un relevé, du capteur au service, en douze minutes (exemple de la carte « heure de
  disponibilité ») ; un capteur au câble débranché (volet du contrat de données).
- Dessinés en SVG (`schemas/`), parce que les valeurs doivent être exactes : service en direct et rejeu pour
  P17 (carte « rejeu ») ; tableau à quatre cases au seuil de 5 (carte « fausse alerte ») ; frise de la ligne
  P17 (carte de synthèse) ; découpage au hasard et découpage chronologique (exemple de la carte « découpage
  chronologique »).

## Point à trancher par l’auteur

La limite de dix inspections inutiles est justifiée par « le nombre de visites en plus que l’équipe estime
pouvoir absorber » : raison plausible dans ce cas fictif, mais ajoutée à la relecture.

## Vérification indépendante

Faite le 2026-12-19 par un agent distinct de celui qui a repris la leçon (AGENTS.md § 6 et § 6 bis).

Calculs refaits, tous justes et cohérents entre eux et dans les deux langues :

- Tableau à quatre cases au seuil de 5 mm/s : 16 + 4 = 20 pannes, 8 + 172 = 180 décisions sans panne, total
  200 ; rappel 16 ÷ 20 = 80 % ; 16 + 8 = 24 visites ; précision 16 ÷ 24 ≈ 66,7 %, arrondie à 67 %.
- Cohérence avec le chapitre 5 : seuils 4, 5 et 6 → 18, 16 et 12 pannes détectées pour 15, 8 et 4 fausses
  alertes (évolution monotone) ; seul le seuil de 5 respecte « au moins 16 » et « au plus 10 » ; seuil de 4 :
  33 visites dont 15 inutiles, rappel 90 %. Au seuil de 6, les données corrigées redonnent les 12 pannes du
  journal, soit les 60 % de l’introduction ; le rejeu fautif en trouve 12 + 6 = 18, soit 90 %. Juin : 15 ÷ 20
  = 75 %, une détection vaut cinq points.
- Heures : 14 h restantes pour P23 à 18 h, âge des relevés (10, 25 et 80 minutes), coupure du 1er mai (29 avril
  vérifié le 30 à 10 h, 30 avril seulement le 1er mai à 10 h), arrêt de la validation au 30 mai.

Corrections faites (français et anglais) :

1. Carte « chronologie d’une ligne » : le texte disait qu’un seul relevé était mesuré et disponible avant 8 h,
   alors que celui de 7 h 20 (2 mm/s, disponible à 7 h 21, carte « jointure à date ») l’est aussi. Le texte
   dit maintenant que celui de 7 h 50 est le plus récent des deux et que celui de 7 h 20 n’est pas repris sur
   la frise.
2. Schéma `04-decoupage` : dans la bande « random split », la flèche reliait une case bleue à une case orange
   sans que les mois soient écrits sur cette bande ; comme la bande chronologique associe aussi un mois à
   chaque couleur, on pouvait croire que les couleurs désignaient des mois. Les mois (April, May, June) sont
   maintenant écrits au-dessus de la bande du haut, avec les mêmes séparations pointillées ; WebP régénéré et
   regardé. L’`alt` précise dans les deux langues que les couleurs désignent le rôle d’une semaine, pas son
   mois.
3. `roulement-use.webp` : l’image montre un roulement entaillé dans sa bague extérieure pour laisser voir la
   piste, pas un roulement démonté ; `alt` corrigé dans les deux langues.

Images regardées : les quatre schémas SVG (textes et chiffres exacts, conformes au texte) et les trois images
générées (roulement, trajet du relevé, capteur débranché) : sujet juste, aucun logo, aucune personne, texte de
l’infographie exact et repris dans l’`alt`.

`pnpm valider` : 0 erreur ; pour cette leçon, seulement les avertissements de longueur de titre déjà présents.
