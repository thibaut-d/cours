# Relecture « Relire pour comprendre » — Reproduire et comparer des entraînements

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **La situation n’était pas posée.** L’introduction s’ouvrait sur une citation (« Avec B, on aurait vu venir
   six pannes de plus ») sans dire qui parle, de quel atelier il s’agit, ce que fait le modèle chaque matin ni
   d’où viennent les deux rapports. Elle rappelle maintenant la centaine de pompes, la liste de 8 h, l’apport des
   deux leçons précédentes (mesures disponibles à 8 h, règle V1), puis les deux rapports chiffrés et ce que le
   lecteur saura faire.
2. **Le passage d’un jeu de données à l’autre n’était pas expliqué.** Le chapitre 3 revenait à D4 et le
   chapitre 4 passait à D5 sans dire pourquoi. Les deux introductions le disent : D4 sert à expliquer les rapports
   tels qu’ils ont été faits, D5 à prendre la décision pour la suite, parce qu’il était disponible au gel.
3. **Le chapitre 2 commençait la reproduction sans dire pourquoi elle vient avant le tableau.** L’introduction
   explique que les cases vides n’ont de sens que si l’on sait refaire les modèles des rapports.
4. **Le chapitre 1 posait le facteur de confusion avant de présenter A et B.** Ordre revu : rappel, forêt
   aléatoire, seuil, puis facteur de confusion, avec la transition « même forêt, même seuil, seule la variable
   change… mais la semaine aussi ». L’introduction du chapitre annonce ces trois questions.
5. **La validation chronologique arrivait sans raison.** La carte dit d’abord pourquoi : un modèle entraîné après
   la première semaine aurait vu ses pannes. Le choix du 3 août est détaillé dans un exemple.
6. **Les trois graines apparaissaient dans la règle avant d’être motivées.** L’introduction du chapitre 4 pose le
   doute (un écart d’une ou deux pannes sur 40 peut-il venir du tirage ?) avant la règle.
7. **Référence non expliquée.** « En juillet, l’atelier testait une alerte à 7 mm/s » renvoie maintenant
   explicitement à la leçon précédente.
8. **Pas de synthèse.** Nouvelle carte « protocole de comparaison » : six étapes, chacune reliée au piège
   rencontré dans la leçon (données changées, semaine mêlée à la méthode, gain net qui cache des désaccords,
   dispersion selon la graine, test réservé). Le renvoi au cours suivant y est déplacé.

Trois questions ajoutées : les résultats à ajouter pour séparer semaine et méthode, la raison de garder D4, la
raison d’entraîner trois fois. Mêmes changements dans la version anglaise.

## Illustrations ajoutées

Sept visuels, chacun regardé avant intégration :

- Générés par Codex : la rangée de pompes dont deux portent l’étiquette d’inspection (exemple du rappel) ; les
  pannes à montée lente et à arrêt brutal (exemple du facteur de confusion, présenté comme une hypothèse) ; trois
  forêts différentes issues des mêmes données avec trois graines (exemple des répétitions).
- Dessinés en SVG, parce que les valeurs doivent être exactes : un arbre de la forêt B suivi par P17 (7,5 mm/s,
  120 h, feuille à 0,7) ; les fiches T52 et T53 ligne à ligne ; le délai de confirmation qui écarte la décision du
  4 août ; la synthèse en six étapes.

## Point à trancher par l’auteur

- L’arbre d’exemple (seuils de 7 mm/s et de 100 heures, feuille de 10 exemples dont 7 pannes) est inventé pour
  l’illustration et présenté comme tel ; il n’est pas censé reproduire le score de 0,64 de la forêt.

## Vérification indépendante

Faite le 2026-12-19 par un agent distinct de celui qui a repris la leçon (AGENTS.md § 6 et § 6 bis).

- **Calculs refaits** : rappels (12/20, 18/20, 30 points), tableau sur D4 (12, 13, 17, 18 ; 25 + 5 = 30), paires
  (28 + 8 + 3 + 1 = 40, gain net 2, soit 5 points), graines sur D5 (gains 5, 0, 10 ; moyenne 5 ; écart-type 5),
  charges (46, 48, 50), questions (moyenne 5 avec −2,5 ; 51 inspections ; 75 % et 80 %). Tout est juste et
  cohérent entre chapitres (B sur D5, graine 11 : 17 la deuxième semaine, comme T53).
- **Dates** : décision du 3 août connue le 4 à 10 h, celle du 4 le 5 à 10 h, après le gel ; dernière décision du
  test connue le 2 septembre à 10 h. Le schéma 03-delai place barres et ligne de gel aux bonnes heures.
- **Faits techniques** : moyenne des probabilités des arbres et rôle de `random_state` (tirage des exemples et des
  variables) conformes à la documentation de scikit-learn ; artefacts conformes à MLflow Tracking. La règle de
  juillet à 7 mm/s et l’exemple de P17 (6, 9, absent → 7,5) concordent avec la leçon précédente.
- **Images** : les sept nouvelles regardées. Schémas exacts et sans faute ; photo des six pompes sans texte, sans
  personne ni logo, étiquettes sur les pompes 2 et 5 comme le dit l’`alt` ; chaque `alt` reprend tout le texte.
- **Traduction** : alignée carte par carte, exemples et questions compris. Une correction : « It is not. »
  remplacé par « That is not the case. » (carte confounding factor), la phrase précédente n’ayant pas de sujet
  auquel « it » renvoie clairement.
- **Langue** : rien à corriger en français.
- `pnpm valider` : 0 erreur, aucun avertissement pour cette leçon.

Reste pour l’auteur : le point déjà signalé sur l’arbre inventé pour l’exemple.
