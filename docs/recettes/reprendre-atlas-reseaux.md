# Reprendre l’atlas des réseaux de neurones

Voir [cahier des charges](../superpowers/specs/2026-12-18-atlas-reseaux-design.md), [plan](../superpowers/plans/2026-12-18-atlas-reseaux.md), [sources](../recherche/2026-12-18-atlas-reseaux.md) et [relecture](../relectures/2026-12-18-atlas-reseaux.md).

## Où intervenir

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

Pour les cartes avec profil, garder les deux YAML comme sources. Les cinq valeurs de x et de y sont appariées dans l’ordre des essais. Le bloc de code reçoit x, tenseur scalaire en double précision, et produit y. Un changement du curseur actualise le code visible, sans exécuter de Python dans la page. Pour rejouer les calculs, examiner le programme produit puis l’exécuter dans un environnement local avec PyTorch.

```powershell
node scripts/calculs-atlas.mjs > prive/controle-atlas.py
python prive/controle-atlas.py
pnpm exec tsx scripts/figures-atlas.ts --profils
pnpm exec vitest run src/atlas
```

Le rendu interactif vient de Profil.astro, profil.ts et geometrie.ts. Le tracé emploie les abscisses comme catégories, avec une origine verticale à zéro. Conserver les entiers exacts et traduire les axes et alternatives textuelles après chaque correction. Les projections animées complémentaires reposent sur les mêmes paramètres que les courbes. En cas de changement, vérifier les cinq positions, l’impression et le cas sans JavaScript.

La prochaine étape est la validation éditoriale de l’auteur sur le site. Pour prolonger le cours, privilégier les retours des lecteurs sur les raisonnements difficiles. Ne changer le statut des deux langues qu’après accord.
