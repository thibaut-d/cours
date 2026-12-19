# Relecture « Relire pour comprendre » — Text analysis (Analyse de textes)

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Version principale en anglais (`lecon.yaml`), traduction
française (`lecon.fr.yaml`) modifiée carte pour carte. Difficultés repérées à la relecture éditoriale, pas
observées chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **Aucune situation.** L’introduction énumérait des usages (« quels documents ressemblent à celui-ci,
   quelle page répond à une question… ») sans personne qui en ait besoin ni problème qui bloque. Les exemples
   changeaient de carte en carte (rapport et résumé, Tim Cook, aspirine, note clinique). Ajout d’un fil rouge
   présenté comme illustratif : une équipe de pharmacovigilance qui reçoit des signalements en texte libre et
   doit repérer les effets indésirables. Il reprend les exemples déjà présents dans la leçon (aspirine, mal de
   tête, nausée, note clinique) et relie les deux chapitres.
2. **La précision, le rappel et F1, promis par l’introduction, n’étaient que dans un volet replié** de la carte
   des entités, et utilisés ensuite par la carte du modèle de langage sans définition visible. Nouvelle carte
   « precision and recall » / « précision et rappel » avec un schéma chiffré (10 trouvées, 8 correctes, 12
   réelles : 0,80, 0,67, 0,73) ; le volet explique la moyenne harmonique (cas qui étiquette tous les mots :
   rappel 1, précision 0,12, F1 0,21) et dit que le choix entre rappel et précision revient à l’équipe.
3. **Pourquoi le cosinus plutôt que la distance n’était pas montré.** La carte affirmait « la longueur reflète
   la taille ». Exemple chiffré ajouté : rapport (6, 4), résumé (3, 2), autre rapport (1, 5). Le résumé est à la
   même distance, 3,6, des deux rapports, mais son cosinus vaut 1,00 avec le sien et 0,71 avec l’autre.
4. **Introductions de chapitre sans problème à résoudre.** Celle du chapitre 1 pose les trois questions de
   l’équipe et ce que chaque outil apporte ; celle du chapitre 2 part du tableau à remplir (une ligne par fait)
   et annonce l’ordre des cartes.
5. **Cartes juxtaposées sans transition ni raison d’être.** Ajouts visibles : pourquoi étiqueter la grammaire
   d’abord (garder les noms comme mots-clés), pourquoi les relations après les entités (les entités ne disent pas
   qui cause quoi), pourquoi un modèle de langage ensuite (un modèle entraîné par étape dans la chaîne
   classique), pourquoi un graphe après le tableau, pourquoi le RAG en dernier.
6. **Notions testées par les questions mais absentes du texte visible** : Apple l’entreprise et la pomme (volet
   replié seulement), la limite de la recherche vectorielle sur les codes exacts, la mise en garde sur la
   lecture des graphiques t-SNE et UMAP. Passées dans les phrases ou les points de la carte.
7. **Pas de synthèse.** Nouvelle carte « information extraction » / « extraction d’information » : un
   signalement suivi des entités aux relations, puis à une ligne de tableau et une arête de graphe, et le
   contrôle sur échantillon. Le volet rappelle qu’un nombre de signalements est un signal à examiner, pas une
   preuve de causalité (déduction logique, signalée comme telle dans le texte par sa formulation).

Quatre questions ajoutées : le résumé à même distance de deux rapports, le numéro de lot manqué par la recherche
vectorielle, un calcul de précision et de rappel (0,75 et 0,50, F1 0,60), la négation qui interdit le triplet.

## Illustrations ajoutées (9 visuels)

Chacun regardé avant intégration.

- Générés par Codex (3) : le bureau de pharmacovigilance couvert de signalements, en tête de leçon ; le
  contrôle d’un échantillon à la main (exemple de la carte du modèle de langage) ; cinq documents dont la même
  entité converge vers un seul nœud (exemple du graphe de connaissances). Aucun texte dans les images.
- Dessinés en SVG (6), parce que les valeurs ou les mots doivent être exacts : cosinus et distance sur trois
  vecteurs de comptages ; recherche par mots-clés contre recherche vectorielle ; carte en deux dimensions de
  5 000 signalements (graphique illustratif) ; précision et rappel ; trois phrases dont une négation ;
  chaîne complète d’un signalement.

## Points à trancher par l’auteur

- Le fil rouge de pharmacovigilance est une invention pédagogique, annoncée comme cas illustratif. L’auteur
  peut préférer un autre domaine.
- La phrase « un modèle de plongements de phrases place en général les deux phrases près l’une de l’autre »
  (belly / stomach) est une généralisation prudente, non mesurée sur un modèle précis.

## Vérification indépendante

Agent distinct de celui qui a écrit la reprise, y compris la traduction française (2026-12-20).

Calculs refaits, tous justes : précision 8 / 10 = 0,80, rappel 8 / 12 = 0,67, F1 = 1,067 / 1,467 ≈ 0,73 ;
question 15 / 20 = 0,75, 15 / 30 = 0,50, F1 0,60 ; tout étiqueter, moyenne simple 0,56, F1 = 0,24 / 1,12 ≈
0,21 ; vecteurs (6, 4), (3, 2), (1, 5) : distances √13 ≈ 3,6 dans les deux cas, cosinus 1,00 et 13 / √338 ≈
0,71. Schémas 10 à 15 : flèches placées aux bonnes coordonnées, chiffres et textes identiques à l'`alt`.
spaCy : la fiche du modèle en_core_web_sm 3.8 (OntoNotes 5) liste 18 types d'entités, aucun pour les
médicaments ni les symptômes. Les 9 visuels regardés : aucun texte dans les trois images générées, aucune
personne, aucun logo.

Corrections faites, dans les deux langues :

- Calcul F1 « tout étiqueter » : l'hypothèse est désormais dite (texte de 100 mots, 12 vraies entités d'un mot
  chacune), sans quoi la précision 12 / 100 ne tenait pas pour des entités de plusieurs mots.
- Belly / stomach : formulation rendue prudente (« placera probablement… plus près que des textes sans
  rapport ») et ajout que seul un essai sur le modèle et les signalements de l'équipe le confirmerait.
- Carte « information extraction » : la relation (aspirin, causes, nausea) est présentée « telle que le
  patient la rapporte », pour ne pas laisser croire qu'un signalement établit la causalité.
- Source ajoutée : fiche des modèles anglais de spaCy (https://spacy.io/models/en), qui appuie la phrase sur
  l'absence de type médicament.
- Français : « l'ACP (PCA) » sur la carte de réduction de dimension devient « l'analyse en composantes
  principales (ACP, en anglais PCA) » au premier emploi visible.

Traduction relue carte par carte : complète et alignée, sens fidèle, termes français suivis du terme anglais
au premier emploi. Le fil rouge est bien annoncé comme illustratif et ne tire aucune causalité d'un comptage.
