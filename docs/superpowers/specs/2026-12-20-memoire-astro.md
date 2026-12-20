# Mémoire du site et durée de vie des serveurs

## Besoin

Un agent qui relit deux pages doit pouvoir terminer sans laisser de serveur ni de navigateur.
Deux sessions doivent pouvoir travailler sans s’arrêter mutuellement ou remplacer le site de l’autre
par les pages d’essai. Les cours, leurs exports et les ressources servies aux lecteurs restent identiques.

## Choix

- Vite résout un seul dossier d’images avant de développer le glob. Les imports se font à la demande.
  Les composants attendent les dimensions avant de calculer proportions, variantes et positions.
  Le plan des diapositives et les données du PowerPoint partagent l’inventaire des fichiers de la leçon.
- Astro reste responsable de la validation des collections et de leur actualisation. Pendant le rendu
  statique, les routes partagent le résultat du regroupement par langue. En développement, chaque lecture
  repart de la collection courante.
- La surveillance exclut les entrées privées, les sources éditoriales et les sorties locales sans intérêt
  pour le rendu. Conserver les changements de contenu, les fichiers publics, les styles et les modules
  de contenu générés par Astro. Préserver les caches de dépendances, de polices et d’images.
- Construire le site d’essai dans une racine temporaire. Les quatre images de test et les leçons fictives
  y tiennent la place du contenu réel. Le processus de construction se termine avant les navigateurs.
  La prévisualisation s’exécute dans le processus Playwright sur un port attribué par le système.
- Pour chaque lot de captures, un processus possède le serveur et pilote un seul navigateur.
  Le serveur de développement interactif conserve le verrou d’Astro. Un port demandé déjà occupé
  doit produire une erreur. Les actions de nettoyage se limitent aux ressources de la commande.

## Critères

Vérifier sur les mêmes sources les pics de mémoire privée et résidente, les durées, les fichiers produits
et la disparition des processus à la fin. Distinguer une mesure à froid d’une mesure à chaud.
Contrôler la fiche, le diaporama et les images exportées. Conserver la suite complète des tests.
Voir le [plan et le relevé](../plans/2026-12-20-memoire-astro.md).
