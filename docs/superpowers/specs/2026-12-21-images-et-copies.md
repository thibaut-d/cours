# Développement, images et copies de travail

## But

Limiter les traitements et les fichiers locaux tout en gardant les pages, les diaporamas, les exports
et les images publiées à l’identique. Protéger les sessions voisines et les travaux non versionnés.

## Choix

- En développement, Astro parcourt les dépendances des pages pour en retrouver les styles. Il atteint
  même les imports dynamiques qui ne seront jamais exécutés. L’intégration `imagesCours` intercepte
  uniquement le module `src/lib/images-statiques.ts` avant la transformation du glob. Les appels
  individuels de `resoudreImage` passent toujours par le traitement d’images d’Astro.
- Pour une construction sans brouillons, énumérer les références des versions des leçons visibles.
  La version principale fixe la visibilité. Le même inventaire sert au diaporama et au PowerPoint.
  Les références partagées sont dédupliquées. Les imports restent statiques pour le rendu.
- En publication avec `APERCU=1`, laisser Astro et Vite regrouper les images comme auparavant.
  Les illustrations du blog gardent leur circuit indépendant.
- L’inventaire `pnpm copies` s’appuie sur les métadonnées Git et n’effectue aucune suppression.
  Le contrôle des processus, des fichiers locaux et des liens est propre à chaque poste.
  La procédure figure dans [AGENTS.md](../../../AGENTS.md#copies-de-travail-git).

## Vérification

Comparer les fichiers et leurs empreintes avec et sans brouillons, les mêmes navigations et les mêmes
écritures YAML sur un serveur de développement. Compter séparément les octets des copies et ceux
du répertoire de sortie du dépôt principal. Voir le [bilan](../plans/2026-12-21-images-et-copies.md).
