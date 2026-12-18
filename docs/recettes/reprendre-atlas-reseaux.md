# Reprendre l’atlas des réseaux de neurones

Voir [cahier des charges](../superpowers/specs/2026-12-18-atlas-reseaux-design.md), [plan](../superpowers/plans/2026-12-18-atlas-reseaux.md), [sources](../recherche/2026-12-18-atlas-reseaux.md) et [relecture](../relectures/2026-12-18-atlas-reseaux.md).

## Où intervenir

- La fiche et les exports lisent les deux YAML dans contenu/superieur/data-sciences/atlas-reseaux-neurones. Identifiants identiques et stables. Le site l’affiche sous /cours/superieur/data-sciences/atlas-reseaux-neurones/ et /cours/en/superieur/data-sciences/atlas-reseaux-neurones/.
- Fiche.astro sélectionne cette ouverture par le slug et fournit les expériences en enfants de Carte.astro. La page conserve les réglages, la lecture audio, les exercices, le sommaire bilingue et la dernière position. Les chapitres cochés emploient des clés locales communes aux deux langues.
- Dans src/atlas, Atlas.astro et navigation.ts gèrent les modes. reperes.ts contient dates, liens et notices bilingues. glossaire.ts suit les identifiants de carte. Lors d’un ajout, étendre aussi chemins, la navigation de prérequis, les tests et les deux traductions.
- calculs.ts et dynamiques.ts sont indépendants du navigateur. figures.ts et traces.ts produisent le SVG numérique. Experience.astro décrit les paramètres et experiences.ts relie commandes et dessin. pytorch.ts contient les extraits exécutables sans typographie automatique.
- Après modification d’une figure, exécuter `pnpm exec tsx scripts/figures-atlas.ts`. Cette commande produit les douze illustrations WebP fixes des exports et de la lecture sans JavaScript. Le dessin du navigateur reste vectoriel.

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

Le prochain lot complète les fondements avant le CNN. Les démonstrations complémentaires sont des illustrations de mécanismes. Elles ne remplacent ni les chapitres à rédiger ni une preuve de performance. Garder les références et la relecture indépendante, puis demander la validation éditoriale sur le site.
