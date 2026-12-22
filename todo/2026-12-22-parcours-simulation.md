# Parcours « Modélisation, simulation et calcul scientifique » : suivi

Premier fichier à lire pour reprendre ce chantier. [Retour à TODO.md](../TODO.md).

## État

**22 décembre 2026 : audit et conception terminés. En attente de la validation de l’architecture par l’auteur.**
Aucune leçon ni aucun composant n’est écrit.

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
- [ ] **Validation de l’architecture par l’auteur**
- [ ] Vague 0 : pilote D1 et E2
- [ ] Validation du pilote par l’auteur
- [ ] Vagues 1 à 4 : tronc commun
- [ ] Vagues 5 à 10 : spécialisations

## Décisions

### De l’auteur

- 22 décembre 2026 : créer ce parcours, de la terminale scientifique au master, avec des ouvertures vers la recherche.
  Audit et conception d’abord ; attendre la validation de l’architecture avant d’écrire les cours.

### Prises en son nom, à confirmer avec l’architecture

- Un tronc commun, puis sept spécialisations, au lieu des 18 parties à la suite.
- Quatre cas suivis : pièce chauffée, oscillateur, ballon, guichet.
- Projets écrits comme des études de cas, sans évaluation.
- Schémas SVG dessinés ou calculés par script, photos par Codex.
- Extraits de code courts visibles sur certaines cartes.
- Simulations en TypeScript testées contre Python ; pas de Python dans le navigateur au départ.
- Leçons communes avec la vision et la trigonométrie écrites une seule fois.
- Pilote de deux leçons avant toute production en nombre.

### Avis de relecture non suivis

- Méthode de Lanczos en prérequis de E6 : la leçon calcule les modes d’une petite structure.
- Fonction d’étalement en prérequis de J8 : la diffraction, vue en P8, suffit à expliquer un bord flou.
- AIC et BIC réutilisés en V5 : V5 compare les modèles par leurs prédictions.

## À surveiller

- L’audit de vision industrielle du même jour propose six leçons communes. Voir la table de l’audit avant d’en écrire une.
- La partie A n’a pas de A4 : MCMC a été déplacé en K2.
- X1 est placée avant R3 dans `programme.yaml`, car R3 utilise un réseau de neurones.
