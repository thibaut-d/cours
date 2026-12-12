# Parcours de vision par ordinateur — réalisation

Suite du chantier le 12 décembre 2026 dans le [plan des 17 leçons](2026-12-12-vision-master-17.md).

[Conception](../specs/2026-12-11-vision-master.md)

- [x] Rédiger les quatre leçons de fondements et leurs schémas.
- [x] Réviser les quatre leçons ViT et les relier aux fondements.
- [x] Rédiger les trois leçons sur les sorties, leur évaluation et la projection au sol.
- [x] Relire indépendamment le contenu et les traductions, vérifier les schémas et les pages à 390 et 1280 px.
- [x] Valider les fichiers, la construction et le parcours de lecture dans les deux langues.
- [ ] Relecture de l’auteur avant le passage des brouillons au statut publié.

## Seconde lecture, le 11 décembre 2026

Les onze leçons ont été relues en français et en anglais, avec leurs approfondissements, questions et textes alternatifs. La distinction entre surface en pixels et surface au sol est posée dès la première fiche. Trois schémas ont été repris pour rendre le calcul vérifiable : produits du noyau, largeur du champ réceptif et dérivée du raccourci résiduel. Les étapes des équations longues ont été séparées dans les sources des leçons.

Les 22 fiches ont été contrôlées à 390 et 1280 px. À 390 px, les 17 formules qui nécessitaient un défilement dans leur encadré tiennent désormais en largeur. À 320 px, les pages restent dans la fenêtre et toutes les images de cartes et de détails se chargent.

Les 74 questions de révision ont été confrontées aux cartes. Les corrections précisent notamment les hypothèses du calcul de précision moyenne, les différences entre architectures ViT et les critères de choix sur le jeu de validation.

## Lecture guidée des dix autres leçons

Après la leçon sur l’attention, les 91 cartes des dix autres leçons ont été relues en français et en anglais, avec leurs schémas et leurs approfondissements. La première lecture permet notamment de relier quatre détections à deux trajectoires, de recalculer la réponse d’un filtre à chaque position, de suivre un jeton dans le bloc transformer et de lire le changement de fenêtre dans Swin. Dans les applications, les exemples explicitent l’appariement des objets, la construction de la courbe précision-rappel et le passage d’un pixel aux coordonnées est et nord.
