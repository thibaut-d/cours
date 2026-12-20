# Bilan du 21 décembre 2026

[Conception](../specs/2026-12-21-images-et-copies.md) · [Audit initial](2026-12-20-memoire-astro.md)

- [x] Vérifier les sessions et les fichiers présents dans les copies de travail.
- [x] Préserver les historiques locaux et retirer les seules copies vérifiées abandonnées.
- [x] Écarter le glob de production du parcours des styles en développement.
- [x] Limiter le build local aux références des leçons visibles.
- [x] Comparer les empreintes des fichiers obtenus dans les deux modes.
- [x] Exécuter les contrôles du dépôt et vérifier le rendu à 390 et 1 280 px.

## Serveur de développement

Sur Windows, Node 24.21.0 et Astro 7.4.8, utiliser une copie isolée de la révision `22b5ec69`.
Activer les brouillons et reprendre le même parcours Chromium dans un nouveau processus avant et
après modification. Ouvrir les cours, deux fiches d’histoire, un diaporama et une fiche du supérieur
dans les deux langues. Revenir aux deux fiches à éditer, modifier puis restaurer leur titre YAML.
Contrôler les quatre actualisations automatiques et le retour aux contenus initiaux.

| Mesure sur huit visites et quatre écritures | Avant | Après |
| --- | ---: | ---: |
| Modules d’images transformés | 4 785 | 282 |
| Modules d’images exécutés | 282 | 282 |
| Première visite, dont quatre secondes de lecture simulée | 39,24 s | 7,67 s |
| Pic privé du serveur | 2 032 Mo | 1 866 Mo |
| Pic résident du serveur | 1 316 Mo | 1 251 Mo |
| Tas JavaScript après collecte | 472 Mo | 434 Mo |

La première visite est mesurée après le démarrage du serveur. Les pics concernent le processus
Astro seul, échantillonné toutes les cinq secondes. Les octets sont exprimés en unités décimales.
L’essai de trois heures antérieur portait sur la version de référence. Ces comparaisons courtes portent
sur le coût des imports. Une transformation d’image ne signifie pas un téléchargement par le lecteur.

## Constructions

Même contenu et même répertoire, variantes d’images en cache. Temps du processus Node et pics
Windows échantillonnés toutes les 200 ms environ. Un passage par configuration, référence en premier.
La charge du poste et l’état des caches influencent les durées.

| Mesure | Avant | Après |
| --- | ---: | ---: |
| Build local sans brouillons | 52,9 s | 29,1 s |
| Pic privé | 2 364 Mo | 1 653 Mo |
| Pic résident | 1 652 Mo | 1 065 Mo |
| Taille de `dist/` | 622,20 Mo | 50,11 Mo |
| Fichiers dans `dist/` | 6 063 | 1 531 |
| Pages HTML | 89 | 89 |
| Build avec brouillons | 72,6 s | 65,2 s |
| Taille avec brouillons | 1 469,57 Mo | 1 469,57 Mo |

Sans brouillons, les 4 532 fichiers absents sont des WebP sans référence détectée dans le site
construit. Les 1 531 fichiers conservés sont identiques. Avec `APERCU=1`, les 26 046 chemins et
empreintes SHA-256 sont identiques, dont 729 pages HTML. Comparaison effectuée sur une même copie
pour que les fins de ligne des sources et les noms de ressources dérivés restent comparables.

## Copies de travail

Sur les 26 copies supplémentaires, 15 étaient propres et intégrées. Huit ont pu être retirées
après vérification. Les branches ont été conservées. Les 18 copies restantes comprennent des
travaux locaux, des révisions non intégrées ou des fichiers ignorés à préserver.

L’estimation initiale de 20,83 Go pour les 15 copies comptait plusieurs fois le cache commun
accessible par des jonctions. Après exclusion des liens et des fichiers à plusieurs liens physiques,
les contenus, sorties et caches Astro des 26 copies totalisaient 15,51 Go. Le même relevé sur les
18 copies restantes donne 8,70 Go. Sur ce périmètre, la réduction est de 6,81 Go. Le build principal
économise séparément 572 Mo. Ces tailles de fichiers ne mesurent pas la variation de l’espace libre
de tout le disque pendant l’activité des autres sessions.

## Contrôles

Le contrôle Astro, les 589 tests unitaires et les 199 tests Playwright passent. Les 220 fichiers de
leçon produisent 1 553 avertissements éditoriaux et aucune erreur de validation.
