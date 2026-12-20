# Reprendre l’atlas des réseaux de neurones

Voir [cahier des charges](../superpowers/specs/2026-12-18-atlas-reseaux-design.md), [plan](../superpowers/plans/2026-12-18-atlas-reseaux.md), [sources](../recherche/2026-12-18-atlas-reseaux.md) et [relecture](../relectures/2026-12-18-atlas-reseaux.md).

## Où intervenir

- L’ouverture de chaque chapitre se trouve dans le champ `exemple` de sa première carte. Avec `avant: true`, la première phrase pose la situation, puis viennent la photo, la question et enfin la carte technique. Ce choix suit aussi la carte quand on y arrive par un lien direct. Les six cartes du chapitre 20 ouvrent chacune sur leur scène. Les exemples sans cette option suivent la notion comme auparavant.
- Le chapitre 21 commence à `#exemple-fiche-monde`. Le composant `Palet.astro` vient après la photo, dans l’emplacement `avant-notion`. Les fonctions pures de `src/atlas/monde.ts` distinguent commande prévue et déplacement simulé. Le script `palet.ts` pilote les gestes, la lecture et la replanification. Les neuf vues de calcul sont dans `direct/mondes.ts`. Vérifier les valeurs de la correction PlaNet et de l’exemple guidé si les unités changent.
- Pour changer une photo, vérifier la position des repères dans `src/atlas/Observer.astro` et les effets dans `src/atlas/atlas.css`. Le script de calcul des schémas ne produit pas les photos `scene-*.webp`. Le texte et la photo d’origine doivent se suffire sans les commandes, notamment en impression.

- La fiche et les exports lisent les deux YAML dans contenu/superieur/data-sciences/atlas-reseaux-neurones. Identifiants identiques et stables. Le site l’affiche sous /cours/superieur/data-sciences/atlas-reseaux-neurones/ et /cours/en/superieur/data-sciences/atlas-reseaux-neurones/.
- Fiche.astro sélectionne cette ouverture par le slug et fournit les expériences en enfants de Carte.astro. La page conserve les réglages, la lecture audio, les exercices, le sommaire bilingue et la dernière position. Les chapitres cochés emploient des clés locales communes aux deux langues.
- Dans src/atlas, Atlas.astro et navigation.ts gèrent les modes. reperes.ts contient les repères initiaux. parcours.ts les complète avec les profils des cartes, contrôle les clés de lecture et précise les filiations. Les cas simulés ne datent pas des découvertes. Dans le glossaire, les définitions de glossaire.ts ou la première phrase de la carte donnent le contexte. Pour un ajout, renseigner la base du chapitre et vérifier les deux traductions.
- calculs.ts et dynamiques.ts sont indépendants du navigateur. figures.ts et traces.ts produisent le SVG numérique. Experience.astro décrit les paramètres et experiences.ts relie commandes et dessin. pytorch.ts contient les extraits exécutables sans typographie automatique.
- Après modification d’une figure, exécuter `pnpm exec tsx scripts/figures-atlas.ts`. Cette commande produit les illustrations WebP fixes des exports et de la lecture sans JavaScript. Le dessin du navigateur reste vectoriel.

## Vérifier

Avec le serveur de développement actif, lancer `node scripts/verifier-atlas.mjs http://127.0.0.1:4321` en adaptant le port. Autre possibilité sous PowerShell, dans un terminal réservé à la construction de contrôle.

```powershell
$env:APERCU='1'
pnpm build
pnpm preview --host 127.0.0.1 --port 4371 --ignore-lock
```

Dans un autre terminal, lancer `node scripts/verifier-atlas.mjs http://127.0.0.1:4371`. Examiner test-results/atlas avant pnpm e2e, qui remplace dist et test-results par les données d’essai. Prévoir de la place pour les milliers d’images du site. Les tests de l’atlas complètent le circuit normal du dépôt.

Avec Python et PyTorch installés, exécuter les extraits depuis la racine.

```powershell
node --input-type=module -e "import {pytorch} from './src/atlas/pytorch.ts'; console.log(Object.values(pytorch).join('\n'))" | python -
```

Pour les cartes avec profil, les deux YAML donnent les libellés, la consigne et le code. Dans le code PyTorch, x est un tenseur scalaire en double précision, param est le second réglage k et y est le résultat. Les curseurs actualisent ces deux entrées sans exécuter de Python dans la page. La liste impression contient exclusivement cinq valeurs de x pour la figure statique, avec k initial. Aucun tableau de résultats n’est lu par la simulation. Pour rejouer les calculs, examiner le programme produit puis l’exécuter dans un environnement local avec PyTorch.

```powershell
node scripts/calculs-atlas.mjs > prive/controle-atlas.py
python prive/controle-atlas.py
pnpm exec tsx scripts/figures-atlas.ts --profils
pnpm exec vitest run src/atlas
```

Pour modifier une simulation, partir de son identifiant dans src/atlas/direct/calculs.ts. Définir les domaines, la formule affichée et le calcul numérique. La fonction valeur traduit les indices des listes discrètes en grandeurs physiques. Les schémas de fondements.ts, sequences.ts, specialites.ts et systemes.ts partagent les primitives de dessin.ts. Le registre vues.ts impose une vue par identifiant.

Profil.astro compose les commandes et le code de départ. experiences.ts pilote la lecture et interactions.ts convertit les gestes avec le repère du SVG, recalcule la mesure et actualise le code. Si un axe change, vérifier la conversion entre coordonnées et valeurs. Le module profil.ts garde les tracés fixes pour les exports. Actualiser aussi les textes alternatifs dans chaque langue si les cinq valeurs changent.

Le script calculs-atlas.mjs produit vingt comparaisons par exemple. Tester séparément les discontinuités, les égalités et les cas dégénérés dans direct.test.ts. Les contrôles dans Chromium couvrent le clavier, la lecture, les bornes, le code PyTorch, le retour arrière et la réinitialisation. Examiner également les captures et la fiche sans JavaScript.

La prochaine étape est la validation éditoriale de l’auteur sur le site. Pour prolonger le cours, privilégier les retours des lecteurs sur les raisonnements difficiles. Ne changer le statut des deux langues qu’après accord.

## Compléments du 20 décembre 2026

Les deux YAML sont la source des 30 chapitres. Les 144 profils incluent six cas exclus de la carte. Aux dix expériences initiales s’ajoutent le palet et la comparaison de mémoires dans la fiche Mamba. La version sans JavaScript utilise toujours les figures fixes. Pour régénérer uniquement certains profils, utiliser `pnpm exec tsx scripts/figures-atlas.ts --profils --ids=cachekv,decodeur`.

Dans `src/atlas`, ajouter les nouveaux dessins à `direct/approfondissements.ts`, les liens à `filiations.ts` si la paire est nouvelle et les critères à `comparaison.ts`. Les questions conditionnelles sont dans `choisir.ts`. Contrôler que chaque réponse ouvre une notice et que changer la première réponse efface tout choix précédent. Tester la séquence à mémoire bornée avec et sans exigence de restitution exacte. Vérifier les cinq liens vers les autres cours dans les deux langues.

Les 27 exemples de `blocs.ts` complètent ceux de `pytorch.ts`. Le code est servi sous forme de texte, jamais exécuté par le navigateur. Après relecture, produire puis exécuter le programme de vérification sur un poste équipé de PyTorch.

```powershell
node --input-type=module -e "import {blocs} from './src/atlas/blocs.ts'; import {pytorch} from './src/atlas/pytorch.ts'; for (const code of [...Object.values(pytorch),...Object.values(blocs).map(b=>b.code)]) console.log('exec('+JSON.stringify(code)+', {})')" > prive/blocs-atlas.py
python prive/blocs-atlas.py
```

Distinguer ce contrôle des 20 couples vérifiés par profil dans `scripts/calculs-atlas.mjs`. Vérifier la saturation du geste, les seuils de la sonde, la calibration et l’actualisation du code sous les curseurs. Les contrôles automatisés ne remplacent pas la [relecture en situation](../relectures/2026-12-20-atlas-trente-chapitres.md).
