# Enrichir « Évaluer un agent LLM avant son déploiement » — conception courte

Date : 2026-12-17. Validée par l'auteur le même jour.

## Intention

Le 17 décembre, l'auteur a gardé le cours existant (ordre 26, fil rouge de la serre Nord) à côté du nouveau
cours « Évaluer et superviser des agents IA » (ordre 28), centré sur la supervision. Il a demandé d'ajouter au
cours existant ce que son brouillon « Évaluer et superviser des agents IA » (23 fiches, `sources/`, non
versionné) apporte sur l'évaluation : fiches 2, 6 et 22, 14, 16 et 21. Les deux cours peuvent se répéter un peu.

## Objectifs, limites

- Six cartes nouvelles, en français et en anglais, dans le fil rouge de la serre : nuits N1 à N7, parcours
  initial, parcours avec secours, agent, bilan de 40 demandes. Aucun pool de paiement, aucun lecteur A/B/C.
- Ne rien changer aux chiffres existants ; les nouvelles cartes les réutilisent.
- Carte = schéma + mot-clé + phrases courtes ; code et calculs seulement dans le « en savoir plus ».
- Pas de TP.

## Approches envisagées

1. **Cartes intégrées aux chapitres existants, plus un chapitre court sur le texte libre** (retenue) : chaque
   notion arrive là où le raisonnement du cours en a besoin.
2. Un chapitre « Compléments » en fin de cours : plus simple, mais coupe les notions de leur usage.
3. Importer le cas du pool de paiement : refusé, il casse le fil rouge.

Images : les 16 images du cours sont des schémas sobres (`credit: originale`), pas des photos de Codex. Les
nouvelles sont des **SVG dessinés par Claude** (`schemas/NN-mot.svg` → `node scripts/svg-en-webp.mjs`).

## Contenu

| Chapitre | Carte | Idée |
| --- | --- | --- |
| 3 | critère vérifiable | Fixé avant les essais : 1 si statut et pièce citée sont justes, sinon 0. |
| 3 | deux dénominateurs | 5 nuits documentées (N1, N2, N3, N4, N6), 2 nuits sans réponse (N5, N7). Parcours initial 3/5 et 2/2 ; un service toujours « inconnu » 0/5 et 2/2. Citer les 60 L du Sud sur N7 serait une erreur critique ; la gravité se fixe avec la relève avant les résultats. |
| 4 | jeu réservé | Les sept nuits servent à régler ; le bilan de 40 demandes reste à l'écart des réglages. Après une correction, garder d'autres nuits de côté pour tester la généralisation. |
| nouveau, avant le 5 : « Noter le message de relève » (« note » est réservé au score) | grille de notation | Mesure vérifiable, hypothèse nuancée, donnée manquante ; une affirmation sans preuve (« la pompe est en panne ») ne marque pas. |
| idem | modèle juge calibré | Deux personnes annotent, discutent les désaccords ; le juge est comparé aux décisions retenues sur un lot séparé ; grille, juge et consigne versionnés. |
| 5 | contrôle automatique | Les sept nuits rejouées à chaque modification ; code de sortie 1 si une nuit échoue ; résultats archivés. Parcours initial rouge (5/7), parcours avec secours vert. Vert = autorise l'essai sur 40 demandes, pas le pilote. |

Le nouveau chapitre a son introduction et une question de fin. Le message de relève est un texte libre que le
service joint à son statut ; l’exemple de message est inventé pour le cours.

## Laissé au réalisateur

Formulations, ordre exact dans chaque chapitre, dessin des schémas, `ordre` inchangé (26).
