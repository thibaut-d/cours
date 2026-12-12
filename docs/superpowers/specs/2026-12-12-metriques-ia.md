# Les métriques des systèmes ML et IA

Décision du 12 décembre 2026. Un seul cours du supérieur en data sciences, en français et en anglais.
Il doit servir à apprendre à choisir une mesure et à retrouver rapidement sa définition en projet.
La source de travail est le volume « Les métriques de l’intelligence artificielle », édition en vis-à-vis,
196 définitions et cas commentés. Garder les documents privés hors du dépôt. Reformuler chaque cas,
redessiner les figures et citer les références publiques des protocoles.

## Deux manières de lire

Au début du cours, une équipe doit décider si elle peut se fier aux alertes de son détecteur de fissures.
Le lecteur sait calculer une proportion. Il apprendra à repérer les erreurs, choisir une mesure en fonction
du coût d’une erreur et justifier un seuil sur un lot annoté. Chaque chapitre pose sa propre question.

Le sommaire présente les chapitres dans l’ordre du support. Déplier un chapitre révèle ses fiches.
Une recherche par sigle, nom français ou anglais et synonyme mène à une fiche partageable.
Pour « AP », afficher aussi le domaine afin de distinguer recherche documentaire et détection.
Garder les liens existants et la reprise de lecture. Offrir un accès au sommaire pendant la lecture.
Dans toutes les leçons, permettre de revenir en haut au clavier ou au toucher dès que l’en-tête du cours
sort de l’écran. Préserver la place des commandes de lecture et les sorties de présentation.

Le sommaire apparaît dès le deuxième chapitre ou dès qu’une carte possède un `identifiant` explicite.
Dans le pilote, écrire par exemple `identifiant: rappel` et `synonymes: [sensibilité, recall, TPR]`.
Le lien stable est `#fiche-rappel`. Conserver cet identifiant dans les traductions et lors des déplacements.
Les cartes existantes gardent leurs ancres numérotées ou celles du vocabulaire. Les titres de chapitres
restent accessibles pendant la recherche. Effacer la saisie rétablit les chapitres précédemment dépliés.

## Ce que montre une fiche

Le mot-clé bilingue et une question courte introduisent le schéma principal. La définition, la formule,
le sens des symboles, une application numérique et son interprétation restent visibles. Indiquer l’unité,
le sens de variation et la convention de calcul quand ils influencent la comparaison. Préciser les cas
indéfinis, par exemple la précision quand le détecteur ne produit aucune alerte.

Dans « En savoir plus », replié à l’ouverture pour ce cours, suivre un cas de métier. Une seconde figure
montre les éléments réellement examinés. Expliquer le calcul en mots, la décision permise et sa limite.
Identifier les données simulées. Terminer par une référence vérifiable. Dans « S’entraîner », proposer
un choix justifié, un calcul et une interprétation, avec indices. Conclure chaque chapitre par une vue
d’ensemble, des questions corrigées et une décision sur un cas inédit.

## Exemple de référence pour le pilote

Sur 20 photos, chacune associée à une décision, 8 présentent une fissure. Le détecteur en signale 6,
manque les 2 autres et signale aussi un joint de chaussée. Il classe correctement 11 photos saines.
La matrice garde les mêmes lignes et colonnes. Pour la précision, encadrer les 7 alertes et repérer
les 6 confirmées (6/7 ≈ 85,7 %). Pour le rappel, encadrer les 8 fissures et repérer les mêmes 6 (6/8 = 75 %).
Dans « En savoir plus », montrer respectivement la file des alertes et le relevé de terrain. Conserver les
identifiants des photos et le joint dans tout le récit. L’audit des photos écartées révèle les deux oublis.

Exercice final sur un autre lot simulé. Le service exige au moins 90 % d’alertes justifiées et veut
retrouver le plus de défauts possible. Donner les couples (précision, rappel) A (98 %, 40 %),
B (92 %, 70 %) et C (83 %, 89 %). B respecte la contrainte et retrouve plus de défauts que A.
Si le minimum passe à 95 %, seul A reste admissible.

## Rendu commun et accessibilité

Dans le YAML, `approfondissementsReplies: true` replie les détails au chargement. La carte porte
`formule` (texte linéaire, également utilisé par la voix et PowerPoint) et, en option, `formuleTex`
(TeX entre apostrophes, sans délimiteurs). KaTeX produit du MathML à la construction pour la fiche,
le diaporama et l’impression. Une erreur de syntaxe interrompt la construction.

Essai local du 12 décembre 2026 avec 196 cartes synthétiques réparties en 21 chapitres, deux illustrations
par carte et trois types de formules. À 390 px, Chromium a demandé quatre images au démarrage.
La fiche HTML pesait 587 516 octets avant compression. Les 416 diapositives tenaient dans leur cadre.
Ces chiffres concernent le jeu d’essai, à remesurer sur le cours complet.

- Étendre les champs existants de formule et d’image. Conserver les formules en texte des leçons actuelles.
  Prévoir KaTeX à la construction, une lecture en mots et un rendu équivalent pour le diaporama, le PDF
  et le PowerPoint. Tester une fraction, une somme et une matrice avec les grandes tailles de lecture.
- Produire les figures simples à partir des données du cas. Les quantités du dessin et du calcul doivent
  concorder. Légendes proches, formes et libellés en plus de la couleur, descriptions traduites.
  Mutualiser les schémas entre langues. Vérifier chaque visuel et son cadrage, y compris les détails.
- Limiter le chargement initial sur téléphone. Mesurer le poids et la réactivité sur 196 fiches avant
  généralisation. La consultation, les liens et les formules doivent rester utilisables sans script.

[Plan et inventaire des lots](../plans/2026-12-12-metriques-ia.md)
