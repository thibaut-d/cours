# Parcours « Modélisation, simulation et calcul scientifique » : suivi

Premier fichier à lire pour reprendre ce chantier. [Retour à TODO.md](../TODO.md).

## État

**22 décembre 2026 : architecture validée, pilote de deux leçons en brouillon sur le site, en français et en anglais.
Pilote validé par l’auteur le même jour. 23 décembre 2026 : vague 1 écrite et relue (16 leçons en brouillon), et validée
par l’auteur le même jour. Vague 2 écrite et relue (14 leçons en brouillon), à lire par l’auteur. Vague 3
écrite et relue (14 leçons en brouillon), à lire par l’auteur. Vague 4
écrite et relue (13 leçons en brouillon), à lire par l’auteur : le tronc commun est complet, 59 leçons. Vague 5
écrite et relue (12 leçons en brouillon), à lire par l’auteur. Vague 6
écrite et relue (14 leçons en brouillon), à lire par l’auteur. Vagues 7 (14 leçons) et 8 (8 leçons)
écrites et relues, en brouillon, à lire par l’auteur. Vagues 9 (8 leçons) et 10 (3 leçons)
écrites et relues, en brouillon : les 118 leçons du parcours sont écrites, à lire par l’auteur. L’auteur a demandé de poursuivre en autonomie : pas d’arrêt entre les vagues.**

- [Une première simulation, de bout en bout](../contenu/superieur/simulation/premiere-simulation/lecon.yaml) (D1)
- [Différences finies pour la diffusion](../contenu/superieur/simulation/differences-finies-et-diffusion/lecon.yaml) (E2)
- [Mesures du pilote et leçons à en tirer](../docs/superpowers/plans/2026-12-22-simulation-production.md#mesures-du-pilote)

À lire avant d’écrire une leçon : [consigne d’auteur](../docs/recettes/consigne-auteur-simulation.md). Un fichier par leçon dans
`scripts/figures-simulation/` (schémas), `src/lib/simulateurs/lecons/` (simulateurs) et `scripts/simulation/` (valeurs de
référence en Python). `ordre` des leçons de la vague 1 : M1 2, M2 3, P1 4, I1 5, M3 6, M4 7, M5 8, I2 9, M6 10, M7 11, I3 12, M8 13,
M9 14, P2 15, P3 16, P4 17. Vague 2 : M10 18, M11 19, M12 20, P5 21, P6 22, I4 23, I5 24, O1 25, O2 26, N1 27, N2 28,
N3 29, N4 30, L1 31. Vague 3 : L2 32, L3 33, L4 34, F1 35, F2 36, S1 37, S2 38, S3 39, A1 40, A3 41, Q1 42, Q2 43, E1 59,
E3 61 (E2 est à 60). Vague 4 prévue : T1 à T4 44 à 47, K1 48, R1 49, V1 50, V2 51, H1 52, J1 62, J2 63, J3 64, J5 66.
Vague 5 prévue : S5 53, F3 54, F4 55, P8 56, A2 57, Q3 58, Q4 65, K2 67, V3 68, V4 69, V5 70, J8 71.
Vague 6 prévue : S4 72, F5 73, A7 74, K3 75, X1 76, K4 77, K5 78, K6 79, R2 80, R3 81, R4 82, R5 83, J6 84, J7 85.
Vague 7 prévue : P7 86, L5 87, E4 88, E5 89, E6 90, E7 91, E8 92, E9 93, E10 94, E11 95, H2 96, H3 97, J4 98, J11 99.
Vague 8 prévue : S6 100, T5 101, T6 102, T7 103, A5 104, A6 105, J9 106, J10 107.
Vague 9 prévue : X2 108, X3 109, X4 110, X5 111, X6 112, X7 113, J12 114, J13 115.
Vague 10 : H4 116, H5 117, H6 118.

## Documents

- [Conception](../docs/superpowers/specs/2026-12-22-simulation/README.md), avec le lien vers chaque livrable
- [Audit du catalogue](../docs/audits/2026-12-22-simulation/README.md)
- [Cursus de référence](../docs/recherche/2026-12-22-simulation-cursus-de-reference.md)
- [Feuille de route](../docs/superpowers/plans/2026-12-22-simulation-production.md)

## Reprendre

1. Lire « État » et « Décisions ».
2. Lancer `node scripts/parcours-simulation.mjs --verifier`.
3. Prendre la première case vide ci-dessous.

Pour changer le programme : modifier `programme.yaml` ou `objectifs.yaml`, relancer le script sans option, puis commiter
le tout. Ne jamais modifier à la main syllabus.md, graphe.md, competences.md ou simulations.md.

## Avancement

- [x] Audit, recherche, programme, objectifs, graphe, itinéraires, inventaire, durées, feuille de route
- [x] Relecture du programme par un agent distinct, puis corrections
- [x] Validation de l’architecture par l’auteur
- [x] Vague 0 : pilote D1 et E2
- [x] Validation du pilote par l’auteur, sur le site
- [x] Vague 1, lot 1 : M1, M2, P1, I1
- [x] Vague 1, lot 2 : M3, M4, M5, I2
- [x] Vague 1, lot 3 : M6, M7, I3, M8
- [x] Vague 1, lot 4 : M9, P2, P3, P4
- [x] Validation de la vague 1 par l’auteur
- [x] Vague 2, lot 1 : M10, M11, I4, N1
- [x] Vague 2, lot 2 : M12, P5, I5, O1
- [x] Vague 2, lot 3 : P6, L1, N2, N3, avec O2, prête en même temps
- [x] Vague 2, lot 4 : N4
- [ ] **Validation de la vague 2 par l’auteur**
- [x] Vague 3, lot 1 : L2, F1, S1, A1
- [x] Vague 3, lot 2 : L3, F2, S3, E1
- [x] Vague 3, lot 3 : L4, S2, A3, E3, Q1
- [x] Vague 3, lot 4 : Q2
- [x] Vague 4, lot 1 : T1, V1, V2, H1 (lots refaits selon l’ordre d’arrivée)
- [x] Vague 4, lot 2 : T2, T3, T4, K1, J5
- [x] Vague 4, lot 3 : J1, J2, J3, R1 ; tronc commun complet
- [x] Vague 5, lot 1 : S5, F3, P8, A2, Q3
- [x] Vague 5, lot 2 : F4, Q4, K2
- [x] Vague 5, lot 3 : V3, J8, V4, V5
- [x] Vague 6, lot 1 : S4, F5, A7, K3
- [x] Vague 6, lot 2 : X1, K4, K5
- [x] Vague 6, lot 3 : R2, R3, R4, J6
- [x] Vague 6, lot 4 : K6, R5
- [x] Vague 6, lot 5 : J7
- [x] Vague 7, lot 1 : E4, E5
- [x] Vague 7, lot 2 : P7, E6, E7
- [x] Vague 7, lot 3 : L5, E9, E11
- [x] Vague 7, lot 4 : E8, E10, J11
- [x] Vague 7, lot 5 : H2
- [x] Vague 7, lot 6 : H3
- [x] Vague 7, lot 7 : J4. L’auteur a accepté le 26 décembre 2026 le compilateur `ziglang` (PyPI, version 0.17.1), lancé par `uv`
- [x] Vague 8, lot 1 : S6, T5, A5, A6
- [x] Vague 8, lot 2 : T6, J10
- [x] Vague 8, lot 3 : T7
- [x] Vague 8, lot 4 : J9
- [x] Vague 9, lot 1 : X2, X5
- [x] Vague 9, lot 2 : X3, X4, X7
- [x] Vague 9, lot 3 : J12, J13
- [x] Vague 9, lot 4 : X6
- [x] Vague 10 : H4, H5, H6. L’auteur a accepté le 31 décembre 2026 les outils mpi4py, impi-rt, CuPy et les bibliothèques CUDA (PyPI), hors du dépôt
- [x] Durées de « C++ pour le calcul » (H2) et « Code compilé, SIMD et Numba » (H3) remesurées au calme le 27 décembre 2026
- [x] Aucun TP de code (décision de l’auteur, 26 décembre 2026) : « Python pour calculer » et 53 autres leçons en ligne reformulées, 264 passages. Le lecteur n’a plus rien à installer, à écrire ni à lancer

## Décisions

### De l’auteur

- 22 décembre 2026 : créer ce parcours, de la terminale scientifique au master, avec des ouvertures vers la recherche.
  Audit et conception d’abord ; attendre la validation de l’architecture avant d’écrire les cours.

- 22 décembre 2026 : « Continue », en réponse à la demande de validation de l’architecture et de lancement du pilote.
- 22 décembre 2026 : « Oui, lance la vague 1 », en réponse à la demande de validation de la forme du pilote. Les choix pris
  pendant le pilote, présentés avec cette demande, sont donc retenus.
- 23 décembre 2026 : « Oui, lance la vague 2 », en réponse à la demande de validation de la vague 1.
- 23 décembre 2026 : « Continue jusqu’à la publication des lots 3 et 4 et de tout ce qui est prévu en autonomie ». Les vagues
  suivantes s’enchaînent donc en brouillon, sans attendre une validation entre elles.

### Prises en son nom, acceptées avec l’architecture

- Un tronc commun, puis sept spécialisations, au lieu des 18 parties à la suite.
- Quatre cas suivis : pièce chauffée, oscillateur, ballon, guichet.
- Projets écrits comme des études de cas, sans évaluation.
- Schémas SVG dessinés ou calculés par script, photos par Codex.
- Extraits de code courts visibles sur certaines cartes.
- Simulations en TypeScript testées contre Python ; pas de Python dans le navigateur au départ.
- Leçons communes avec la vision et la trigonométrie écrites une seule fois.
- Pilote de deux leçons avant toute production en nombre.

### Prises pendant le pilote, retenues

- E2 paraît avant ses prérequis : elle reste en brouillon et le dit au lecteur.
- Programmes et simulateurs n’apparaissent que sur la fiche, pas dans le diaporama, le PDF ni le PowerPoint.
- Coefficient de traînée du ballon supposé constant, 0,25 : la leçon le dit, la source citée montre qu’il varie.

### Avis de relecture non suivis

- Méthode de Lanczos en prérequis de E6 : la leçon calcule les modes d’une petite structure.
- Fonction d’étalement en prérequis de J8 : la diffraction, vue en P8, suffit à expliquer un bord flou.
- AIC et BIC réutilisés en V5 : V5 compare les modèles par leurs prédictions.

## À surveiller

- L’audit de vision industrielle du même jour propose six leçons communes. Voir la table de l’audit avant d’en écrire une.
- « Moindres carrés et rang » est en ligne en brouillon, dans Mathématiques. Avant d’écrire L2, « Moindres carrés et QR », fixer le
  partage : L2 garde QR, conditionnement et validation. Même lecture avant L3 et T2.
- La partie A n’a pas de A4 : MCMC a été déplacé en K2.
- X1 est placée avant R3 dans `programme.yaml`, car R3 utilise un réseau de neurones.
