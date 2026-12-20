# Audit de la mémoire du 20 décembre 2026

[Périmètre et choix de conception](../specs/2026-12-20-memoire-astro.md)

## Plan de vérification

- [x] Relever les ports, les parents et la mémoire des serveurs existants.
- [x] Comparer les builds sur une même copie du dépôt et contrôler les fichiers par empreinte.
- [x] Séparer les collections, les images, les caches et la sortie des essais.
- [x] Comparer l’import différé au regroupement des images pendant la construction.
- [x] Mesurer Playwright avec deux niveaux de parallélisme et vérifier la fermeture des processus.
- [x] Regarder à 390 et 1 280 px l’accueil des cours, une fiche et le diaporama correspondant.

## Protocole

Windows, Node 24.21.0, Astro 7.4.8, Vite 8.3.7 et Playwright 1.65.0. La copie de référence
vient de `e5b467c2` et contient 4 716 images versionnées. Les 31 autres images du répertoire
de travail étaient encore en cours de modification au début de la mesure. Aucun fichier de
contenu n’a été modifié pour les essais.

Relever toutes les 200 ms environ les compteurs Windows `PrivateMemorySize64` et `WorkingSet64`.
Les valeurs ci-dessous sont les pics échantillonnés en Go décimaux. La mémoire privée peut sortir
de la RAM. La mémoire résidente inclut des pages partagées. Leur somme pour plusieurs processus
peut compter plusieurs fois une même page.

Les builds mesurent le processus Node de construction, du démarrage à sa sortie, hors lanceur pnpm.
Le build du site utilise les variantes d’images en cache, sans `APERCU`. Les brouillons restent inclus
dans la publication par la CI. Pour Playwright, additionner à chaque instant les processus du lanceur
et de ses descendants puis retenir le maximum. Les quatre tests portent sur le retour en haut, la
liste du blog, le CV et la répartition des détails entre diapositives, sur le même site déjà construit.

## Résultats

| Scénario | Privée avant → après | Résidente avant → après | Temps avant → après |
| --- | --- | --- | --- |
| Une image dans Vite seul | 0,280 → 0,110 Go | 0,183 → 0,090 Go | 521,9 → 5,4 s |
| Site, 89 pages | 2,38 → 2,18 Go | 1,59 → 1,53 Go | 356,1 → 173,3 s |
| Essai, 44 pages, images en cache | 2,15 → 1,19 Go | 1,36 → 0,44 Go | 159,9 → 308,1 s |
| Quatre tests Chromium, 4 puis 2 workers | 1,52 → 1,00 Go | 1,99 → 1,31 Go | 19,1 → 13,7 s |

Le tableau reprend le dernier passage instrumenté de chaque scénario sur la copie de référence.
Sur cette machine partagée, le CPU atteignait parfois 100 % et la RAM disponible descendait sous
100 Mo. Les durées ne permettent pas de prédire une accélération. Le build d’essai prenait 359,4 s
puis 159,9 s avant modification. Les essais intermédiaires ont pris 94,4 puis 34,2 s. Les deux
passages avec la racine stabilisée ont pris 224,8 et 308,1 s. Le second a réutilisé les dépendances
Vite et les 28 variantes d’images. Tous les essais optimisés ont consommé entre 1,19 et 1,30 Go privés.

## Interprétation

- Les deux anciens serveurs totalisaient initialement 12,75 Go privés et 0,093 Go résidents.
  Une mesure ponctuelle après une nuit ne permet pas de conclure à une fuite, ni de prédire la
  consommation après plusieurs heures d’édition. Après l’arrêt autorisé des deux processus sans
  client ni session parente, Windows ne les présentait plus comme des tâches exécutables.
  Les deux ports sont restés visibles longtemps avant de disparaître de la liste des écoutes
  (2 → 0). À 17 h 38, les deux entrées de processus persistaient encore dans le relevé CIM, avec
  zéro handle, 12,88 Go privés et 40 Kio résidents au total. Le bilan ne compte donc aucune
  récupération confirmée des 12,75 Go privés initiaux.
- Pour isoler le coût des imports, lancer Vite en mode middleware, sans surveillance ni préchargement
  des dépendances. Appeler `environments.ssr.transformRequest` puis `ssrLoadModule` sur le résolveur
  et demander `01-nomade.webp` de la leçon du Paléolithique. Le graphe SSR comporte alors **4 720
  modules d’images avant et un seul après**. Les deux étapes sont chronométrées ensemble. Le glob
  différé imposait encore à Vite de résoudre tous les chemins. L’import en développement utilise
  désormais directement le chemin contrôlé. Les demandes hors dossier et les fichiers absents échouent.
  Un contrôle distinct avec le module `astro:assets:esm` en mode développement a retrouvé pour les deux
  images vérifiées (cours et essai) les dimensions lues par Sharp, 1 600 × 1 200, et le format WebP.
- Cette mesure ciblée exclut le traitement des images par Astro. Les lancements instrumentés
  d’Astro dev ont dépassé le délai interne de Vite pendant l’initialisation des collections.
  Les deux relevés de surveillance sur la même copie donnent 7 980 puis 7 374 entrées au démarrage,
  avant la première page. Les dossiers privés volumineux du poste étaient absents de la copie.
- L’import différé est utile pour la lecture à la demande. Étendu à la construction du site réel,
  il a fait monter le pic à 2,69 Go privés et 1,91 Go résidents. Le build retenu regroupe donc les
  imports statiques du seul répertoire actif et borne le parallélisme de Rayon à quatre threads.
  Sur les fichiers HTML, JSON, CSS, JS, images PNG, JPEG, WebP et polices WOFF2 comparés, les
  5 762 fichiers conservés sont identiques octet par octet. Deux images d’essai ont disparu du site.
- Le build d’essai contenait 4 827 fichiers dans ces catégories. Les 113 fichiers conservés sont
  identiques, dont 44 pages et sept JSON. Les 4 714 autres fichiers étaient des images de vrais cours.
  Le site réel reste utilisable pendant et après les tests.
- Le fichier de collections local occupait environ 12 Mo sur disque. Le regroupement des leçons est
  partagé pendant le rendu statique. La collection reste actualisable en développement. La surveillance
  conserve les sources du site et les collections. Les répertoires privés, les documents de travail et
  les sorties de tests sont exclus. Inutile de purger les caches de dépendances ou les variantes d’images.
- Sur l’échantillon Chromium, le maximum passe de 21 à 12 processus. Aucun descendant de ces lancements
  n’est resté à la fin. Utiliser `pnpm capture` pour les vérifications courtes et `pnpm e2e` directement
  pour la suite complète.

## Contrôle dans le dépôt

Le build final, avec les fichiers supplémentaires de l’Atlas et le contrôle explicite de l’existence
des images en développement, a produit 89 pages. Le processus Astro a pris 337,5 s avec des pics
échantillonnés de 2,13 Go privés et 1,50 Go résidents. Ce relevé supplémentaire sur un arbre plus
récent est distinct de la comparaison à contenu constant.

Les contrôles ont été exécutés en série. Les tests de commandes externes dépassaient parfois le délai
par défaut de cinq secondes sur la machine chargée. La relance locale conserve toutes les assertions,
avec deux workers et 90 s de délai pour Vitest et Playwright. La capture du site construit a libéré son
port après les six vues et lors d’un échec volontaire sur une page absente (HTTP 404).

Le contrôle Astro, les 581 tests unitaires et les 199 tests Playwright sont passés.
La validation des 220 fichiers de leçon signale 1 553 avertissements éditoriaux et aucune erreur.
