# Réalisation du cours sur les métriques ML et IA

[Conception et cas de référence](../specs/2026-12-12-metriques-ia.md) · 12 décembre 2026

Un lot contrôlé par commit. Cocher après vérification. Pour chaque lot, exécuter les cinq contrôles
du dépôt, vérifier visuellement les pages modifiées à 390 et 1280 px, vérifier la confidentialité des
commits et suivre la publication. Maintenir le cours en brouillon jusqu’à validation de l’auteur.

## A — Navigation

- [x] A1. Dans Fiche.astro, ajouter le retour en haut commun FR/EN, visible après l’en-tête de leçon.
  Tester la cible tactile, le focus au clavier et la disparition au retour.
- [x] A2. Factoriser les ancres de Fiche.astro et du sommaire. Prévoir des identifiants stables pour
  les métriques, conserver les anciennes adresses et la reprise. Déplier un chapitre et atteindre sa
  dernière fiche au clavier, y compris sans JavaScript. Ajouter le raccourci vers le sommaire.
- [x] A3. Filtrer les entrées par sigle, nom et synonymes FR/EN, avec ou sans accents. Tester AP,
  sensibilité, recall, une recherche vide et un terme absent. Garder les deux langues alignées.
- [x] A4. Permettre de replier les détails du cours à l’ouverture en préservant les réglages existants.
  Tester sur 196 fiches, à 320 px et en texte agrandi. Mesurer le chargement des illustrations.

## B — Formules visibles

- [x] B1. Étendre le schéma, la validation et Carte.astro. Tester KaTeX à la construction, les erreurs
  d’écriture, le rendu des anciennes chaînes, les symboles et l’alternative vocale.
- [x] B2. Contrôler la même fraction, une somme et une matrice dans Diapositive.astro, le PDF et
  l’export pptx.ts. Vérifier les coupures, les indices et les dénominateurs sur les fichiers ouverts.

## C — Schémas

- [x] C1. Construire la matrice et les deux vues des photos à partir du cas de référence. Tester les
  totaux, la sélection du dénominateur, le contraste, les alternatives et les légendes dans chaque langue.
- [x] C2. Ajouter au fil des chapitres les tracés de seuils, masques et intersections, résidus, classements,
  trajectoires, séquences, liens vers les sources, distributions, graphes et chronogrammes. Vérifier les
  données et les unités de chaque famille dans les trois exports avant de la réutiliser.

## D et E — Pilote et validation

- [x] D1. Créer contenu/superieur/data-sciences/metriques-ia/lecon.yaml en brouillon. Introduction,
  matrice expliquée, exactitude, précision, rappel, spécificité, valeur prédictive négative, FPR, FNR,
  FDR, F1, F₂ et F₀,₅. Prévoir 22 schémas, 11 cas, exercices, révision et choix du seuil.
- [x] D2. Faire contrôler par un autre agent les sources, les calculs, les images et le raisonnement.
  Traduire intégralement, faire vérifier séparément et ajouter lecon.en.yaml après validation.
- [ ] E. Examiner le pilote publié en aperçu avec l’auteur. Poursuivre les lots en autonomie
  en gardant le statut brouillon, conformément à la demande du 12 décembre 2026.
  Vérifier qu’on peut expliquer 6/7 et 6/8, retrouver F₂ et justifier les deux choix de seuil.

### Contrôles du pilote le 12 décembre 2026

Sur les vingt photos simulées, la photo 07 est la seule fausse alerte. Les photos 08 et 09
montrent les deux fissures oubliées. Les 22 dessins sont conservés en SVG dans `schemas/` et
affichés en WebP. Les deux versions ont été relues séparément et les 33 réponses par langue
ont été testées dans Chromium. Les onze formules tiennent à 320 px en texte très agrandi.
Le diaporama et le PDF comptent 42 pages en français et 39 en anglais. Le PowerPoint
reprend les formules en texte linéaire. Les fichiers exportés ont été ouverts dans LibreOffice.

## F — Inventaire et lots éditoriaux

Les numéros suivent les 196 cas de l’édition en vis-à-vis. Pour chaque chapitre, reprendre D1 et D2
avec ses propres données, une panne à diagnostiquer et un exercice vérifiable. Chaque ligne inclut
les deux langues, deux schémas par fiche, les questions et les contrôles des exports.

| Fait | Chapitre proposé | Fiches source | Nombre |
| --- | --- | --- | ---: |
| [x] | 1. Classification binaire (pilote) | 1–11 | 11 |
| [x] | 2. Classification multiclasse et multiétiquette | 12–21 | 10 |
| [x] | 3. Classement, seuils et calibration | 22–32 | 11 |
| [x] | 4. Détection d’objets | 33–40 | 8 |
| [x] | 5. Segmentation et anomalies | 41–59 | 19 |
| [x] | 6. Régression | 60–75 | 16 |
| [x] | 7. Prévision et incertitude | 76–82 | 7 |
| [x] | 8. Analyse de survie | 83–85 | 3 |
| [x] | 9. Recherche et recommandation | 86–95 | 10 |
| [x] | 10. Suivi d’objets et vidéo | 96–106 | 11 |
| [x] | 11. Estimation de pose | 107–111 | 5 |
| [x] | 12. Vision 3D et trajectoires | 112–128 | 17 |
| [x] | 13. Qualité et génération d’images | 129–138 | 10 |
| [x] | 14. Traitement du langage | 139–150 | 12 |
| [x] | 15. RAG, génération de code et agents | 151–157 | 7 |
| [x] | 16. Parole et audio | 158–165 | 8 |
| [x] | 17. Clustering et graphes | 166–176 | 11 |
| [x] | 18. Génération moléculaire | 177–181 | 5 |
| [x] | 19. Apprentissage par renforcement | 182–185 | 4 |
| [x] | 20. Équité algorithmique | 186–189 | 4 |
| [x] | 21. Performances des systèmes en production | 190–196 | 7 |
| | **Total** | **1–196** | **196** |

### Contrôles du deuxième chapitre

Les dix fiches suivent les cas 12 à 21 du support. Les annotations des bornes et des balises
peuvent coexister sur une photo. Le passage de 50 % à 70 % sur les balises apporte dix points
au macro-F₁ et deux au F₁ pondéré. Sur les quatre étiquettes de la photothèque, ajouter une
voiture à tort fait passer la perte de Hamming de 25 % à 50 % sans changer le nombre de listes
exactes. La relecture des vingt dessins a conduit à corriger les couleurs des absences correctement
prédites. Les deux langues ont été relues séparément.

### Contrôles du troisième chapitre le 13 décembre 2026

Sur les quatre documents, les deux résultats utiles aux rangs 1 et 3 donnent une précision moyenne
non interpolée de 5/6 et une aire trapézoïdale de 19/24. Les deux dessins emploient les mêmes axes.
Les trois paires de tableaux de seuils font varier une seule contrainte à la fois.
Avec les mêmes groupes de 80 et 20 photos, l’écart moyen pondéré est de 8 points et le maximum
de 20 points. Sur les panneaux, les 15 points d’écart moyen cachent un écart de 30 points pour
les petites boîtes. Vérifier à la relecture que l’on sait situer cette erreur sur le dessin.

### Contrôles du quatrième chapitre le 13 décembre 2026

Les huit fiches suivent les exemples 33 à 40 du volume en vis-à-vis. Pour AP50 et AP75,
la position des deux boîtes reste identique. Le décalage d’un quart de côté donne une IoU de 0,60.
Seul le seuil d’acceptation change. Pour la mAP, la nouvelle boîte à 0,62 franchit trois seuils
sur dix. Le dessin des 101 rappels distingue la valeur à zéro des 50 valeurs suivantes.
Enfin, le secteur de 144° couvre 40 % du disque. Sa boîte peut être exacte alors que le masque
échoue au seuil de 0,50. Ces calculs ont été comparés aux règles de l’évaluateur COCO.

### Contrôles du cinquième chapitre le 13 décembre 2026

Les dix-neuf fiches suivent les cas 41 à 59 du volume en vis-à-vis. Pour deux marquages fusionnés,
le F₁ objet de l’exemple autorise une IoU de 0,50. L’appariement panoptique exige une valeur
strictement supérieure. Les mêmes deux paires donnent SQ = 0,85, RQ = 2/3 et PQ ≈ 0,567.
Sur les carrés décalés, les bandes intérieures ont huit pixels communs sur vingt-quatre.
La convention de rang choisie pour HD95 donne 1 mm malgré le maximum de 9 mm.
Pour l’AUPRO, l’aire de 0,1875 divisée par 0,30 donne 0,625.

### Contrôles du sixième chapitre le 13 décembre 2026

Les fiches 60 à 75 suivent les exemples du volume en vis-à-vis. Pour les trois marquages,
les erreurs absolues de 1, 2 et 6 m donnent une médiane de 2 m, une MAE de 3 m, une MSE de
41/3 m² et une RMSE d’environ 3,70 m. Le cas du biais utilise un autre lot.
Pour les colis, la moyenne des erreurs relatives des deux jours vaut 15 % tandis que les douze
colis d’écart rapportés aux 110 colis livrés donnent environ 10,9 %. Pour une observation de 4
et une prévision de 2, les puissances 0, 1 et 2 de Tweedie donnent respectivement 4, environ
1,545 et environ 0,614. Vérifier que les unités, les signes et les dénominateurs restent visibles.

### Contrôles de fin de cours le 13 décembre 2026

Les fiches 76 à 196 suivent les quinze derniers chapitres du volume en vis-à-vis. Chaque langue
compte 196 formules, 392 schémas, 403 exercices et 63 questions corrigées. Les textes alternatifs
décrivent les dessins dans la langue du cours et reprennent leurs inscriptions anglaises.

La relecture a notamment distingué le nombre de présences suivies du nombre d’identités, le cas
d’égalité au seuil de 2 m dans le code de nuScenes et les deux échantillons de l’étude d’équité.
Le dernier cas revient à la voirie. Trois vues du même joint conduisent à une seule vérification.
Sur 50 km, quinze alertes infirmées donnent 0,30 fausse alerte par kilomètre.

Les deux sommaires ont 196 liens vérifiés. À 320 px en texte très agrandi, à 390 et à 1 280 px,
les formules tiennent dans leur cadre. Le HTML de l’aperçu pèse environ 1,88 Mo en français et
1,81 Mo en anglais avant compression. Les dessins sont chargés à la demande. Les 403 réponses
attendues par langue ont été testées dans Chromium. Les PDF et les PowerPoint ouverts dans
LibreOffice ont le même nombre de pages par langue, 729 en français et 662 en anglais.

## G — Simulations après validation du socle

- [x] Faire varier le seuil, déplacer une boîte pour l’IoU, introduire une valeur aberrante pour MAE et
  RMSE, réordonner les documents pour NDCG et comparer les latences selon la charge. Donner une situation
  initiale lisible sans interaction et vérifier les valeurs aux limites.

Les cinq simulations se trouvent sur les fiches `rappel-precision`, `iou-boites`, `mae` et `rmse`
(même simulation), `ndcg` et `latence-p95`. Sur cent requêtes, passer de cinq à six réponses lentes
fait basculer le rang 95 de 200 à 800 ms. Sans JavaScript, le calcul initial reste accessible.
Le statut reste en brouillon pour la relecture de l’auteur prévue en E.

## H — Relecture du 13 décembre 2026

- [x] Reprendre les 21 chapitres dans les deux langues avec « Relire pour comprendre ».
  La relecture éditoriale a porté sur les 196 fiches, leurs deux schémas, les exercices et
  les questions de fin de chapitre. Aucun essai auprès d’un élève n’a été réalisé.
  Les corrections concernent 123 fiches en français et 115 en anglais.
- [x] Partir des sept alertes sur vingt photos. Pour organiser la tournée, il faut distinguer
  la part des alertes confirmées de la part des fissures retrouvées. L’ouverture pose ces
  deux questions avant de présenter les familles de mesures.
- [x] Vérifier les consignes avec les compléments fermés. « Le passage historique ralentit-il
  l’accès aux horaires ? » obligeait à deviner le classement de l’exemple. La consigne de
  précision du contexte donne désormais l’adresse au rang 1, l’historique inutile au rang 2
  et les horaires au rang 3. Le lecteur peut prévoir l’effet d’une permutation.
- [x] Lever les ambiguïtés de notation et de calcul. Sur la fiche F1 par jeton, A et B désignent
  les effectifs pour laisser P et R aux proportions du schéma. Pour le MCC, la consigne renvoie
  aux deux 8 sur la diagonale de la matrice initiale avant d’inverser les colonnes.
- [x] Chercher par titre de chapitre dans les deux langues et distinguer un sigle court comme
  RAG d’une partie de mot comme dans « average ». Donner un but à chaque simulation et relier
  le résultat au réglage, même à la limite où aucun réglage ne convient.

## I — Clarté des schémas

- [x] Examiner les 392 schémas par paires, fiche et approfondissement, puis revenir à la situation
  et au calcul de chaque exemple ambigu. Conserver les tracés, tableaux et grilles qui permettent
  déjà de lire directement les valeurs. Refaire 56 dessins sur 54 fiches et adapter les textes
  de remplacement dans les deux langues.
- [x] Rendre les erreurs visibles. La mention « 10 errors » donnait le total sans montrer la
  différence entre un oubli et un ajout. Sur la fiche MOTA, comparer la voiture sans cadre
  au cadre vide, puis retrouver la voiture qui change de numéro. Sur la fiche des masques,
  comparer les deux cadres superposés au secteur de 40 % réellement sélectionné.
- [x] Montrer ce que l’on compte. Pour la même recherche, trois documents utiles sur les cinq
  affichés donnent 60 % de précision. Retrouver ces trois documents parmi les dix utiles du
  catalogue donne 30 % de rappel. Pour le premier rang utile, le quatrième lien pertinent
  ne modifie pas le résultat acquis au troisième rang.
- [x] Faire relire séparément les dessins. À petite taille, renforcer le contour des documents
  absents, rendre visible le trait perdu du E et indiquer les risques prédits des deux machines.
  Les constats viennent d’une relecture éditoriale.
