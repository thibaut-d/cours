# Variantes d’images et espace de travail

[Conception](../specs/2026-12-21-cache-images.md)

- [x] Mesurer la construction complète de référence et inventorier le cache local.
- [x] Séparer la reprise des pages des cours pour le blog et le réemploi des images en publication.
- [x] Comparer les chemins et les empreintes des fichiers avec et sans reprise de l’archive.
- [x] Vérifier les copies de travail restantes et les fichiers ignorés.
- [x] Mesurer et retirer les variantes locales obsolètes après une construction complète.
- [x] Vérifier la première archive et relever le temps de référence dans GitHub Actions.

## Cache de travail

La simulation avec la sortie isolée et le dernier `dist/` trouve 7 910 anciennes variantes.
Le nettoyage reconstruit tout le site dans un répertoire temporaire, avec les fins de ligne de
la copie principale. Cinq anciens SVG de plus sont ainsi identifiés. Leurs versions locales
ont une empreinte différente et sont toutes conservées. Les cinq paires sont identiques
après normalisation des fins de ligne.

| Mesure locale | Avant | Après |
| --- | ---: | ---: |
| Variantes dans le cache | 32 750 | 24 835 |
| Volume en Mo décimaux | 1 953,93 | 1 315,19 |
| Variantes disponibles pour le site sans brouillons | 1 173 | 1 173 |
| Copies Git supplémentaires | 18 | 14 |
| Fichiers à lien unique de ces copies, en Mo | 9 455 | 5 108 |

Le gain du cache atteint 638 738 404 octets. L’entretien a pris 232 s, construction complète et
retrait du dossier temporaire compris. Le lancer ponctuellement, après des remplacements importants.
Il ne s’ajoute à aucune commande ordinaire de développement ou de publication.

## Copies de travail

Quatre copies intégrées et sans session identifiée ont été retirées sans forçage, après contrôle
des processus, des fichiers ouverts, des index, des jonctions et des historiques. Les fichiers
de travail ignorés et les historiques ont été sauvegardés hors dépôt et leurs empreintes vérifiées.
Les branches restent en place. Dix copies gardent des changements locaux, deux des révisions non
intégrées, dont une avec changements locaux. Trois autres conservent des fichiers ignorés uniques.

`pnpm copies --tailles` mesure les fichiers à lien unique dans toute la copie. Le premier
[audit](2026-12-21-images-et-copies.md) mesurait seulement certains dossiers. Les quatre retraits
représentent 4 346 759 886 octets. Après déduction des 65 478 078 octets de sauvegardes et ajout
du gain du cache, la réduction estimée est de **4,92 Go**. L’activité des autres sessions et les
fichiers temporaires de mesure influencent l’espace libre du disque.

## Réemploi des images en publication

Une seule archive sert au circuit rapide du blog et aux images des cours. La clé complète
couvre les sources des cours et la configuration du lecteur. Un préfixe commun au système,
à l’architecture, à la version majeure de Node, au verrou des dépendances et aux réglages
des images permet de réutiliser les variantes compatibles. En construction complète, les
anciennes pages restent à l’extérieur du dépôt. Astro ne demande que les variantes nécessaires.

Les douze combinaisons du changement de blog, de l’état du cache et de la présence des fichiers
requis ont été vérifiées. La reprise des pages exige un changement limité au blog et au suivi,
une correspondance exacte de la clé et une archive contenant l’index des cours et leurs ressources.

Sur Windows, construire deux fois la même révision avec les brouillons dans un dossier isolé.
Partir du cache local complet pour la référence, puis d’un cache vide alimenté uniquement
depuis l’archive des cours. Astro reprend 24 691 variantes sur 24 835 (99,4 %) et en calcule 144.
Les 26 046 chemins et empreintes SHA-256 sont identiques, dont 729 pages HTML. Les deux sorties
pèsent 1 469 567 685 octets.

| Construction locale avec brouillons | Cache complet | Reprise des cours |
| --- | ---: | ---: |
| Temps du processus de construction | 208,4 s | 338,0 s |
| Pic privé | 2 260 Mo | 2 264 Mo |
| Pic résident | 1 636 Mo | 1 674 Mo |
| Processus de construction restants | 0 | 0 |

Ces deux passages locaux vérifient le rendu. Le cache complet du premier passage contenait
déjà toutes les variantes et la charge du poste a varié. Pour mesurer le gain de publication,
comparer les étapes de GitHub Actions sur Linux. La [première publication](https://github.com/thibaut-d/cours/actions/runs/50714278672)
prend 702 s pour la construction à froid. Son archive pèse 1 292 026 752 octets.
Pour la suivante, additionner la restauration de l’archive, la préparation des variantes et la
construction. Comparer aussi la durée totale des deux tâches, déploiement compris.

## Contrôles locaux après entretien

Astro ne signale aucune erreur. Les 594 tests unitaires et les 199 tests Playwright passent.
Les 220 fichiers de leçon produisent 1 553 avertissements éditoriaux et aucune erreur.
La construction locale produit 89 pages et réutilise ses 1 173 variantes sans recalcul.
