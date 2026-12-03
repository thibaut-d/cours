# Recette : créer une leçon

Le pas-à-pas pour transformer une source en leçon du site. Les **règles** sont dans
[AGENTS.md](../../AGENTS.md) § 4, § 6 et § 7 ; cette recette donne l'**ordre** et les **gestes**. Écrite
pendant la leçon pilote *NLP: what for?* (2026-12-03), éprouvée sur les leçons suivantes.

Chaque étape dit : ce qu'on fait, la commande, ce qui dit que c'est fini, les pièges déjà rencontrés.

## 1. Trouver l'entrée

Trois entrées possibles :

- **Fiches de la base de sources** : `sources/cours/<cours>/INDEX.md` liste les fiches par groupe de
  versions ; partir de la version **retenue** de chaque groupe (colonne « Retenue »), lire sa description
  JSON avant d'ouvrir l'image.
- **Cours complet** (PDF, PowerPoint) : `sources/cours/<cours>/complet/`. Extraire le texte pour travailler :
  `pdftotext -layout "<fichier>.pdf" <scratchpad>/cours.txt` (ou `pypdf`). Le texte extrait n'est jamais
  versionné.
- **Sujet seul** : chercher ce que le programme officiel attend (Bulletin officiel, Eduscol) ; ces pages vont
  dans `sources:`. Supérieur : pas de programme, l'ordre et les intitulés sont ceux de l'auteur.

Fini quand : on sait quelles pages ou diapositives couvre la leçon et quelle est la frontière avec les leçons
voisines (et avec les autres cours de l'auteur).

## 2. Extraire le savoir

Lister, pour la partie couverte : les notions, le vocabulaire à retenir (futurs mots-clés), les exemples
parlants. Pour chaque élément, décider : **garder**, **corriger** (faux, mal dit), **mettre à jour** (daté),
**laisser** (hors sujet, détail). Chaque ajout ou mise à jour a une source première trouvée sur le web
(documentation officielle, article fondateur, page de référence) : elle ira dans `sources:`.

Pièges :
- Une longue liste d'exemples dans la source (« Why? : 15 usages ») ne devient pas une phrase : on en garde
  quatre ou cinq, les plus parlants, en `points`.
- Vie privée (AGENTS.md § 4) : pas de nom d'entreprise de l'auteur, pas d'allusion à sa famille ; ses
  articles publics peuvent être cités comme n'importe quelle source, sans dire qu'ils sont de lui.

## 3. Découper

- **Une idée par carte** : un mot-clé (en minuscules, c'est lui qu'on retient), une phrase courte, et si besoin
  des `points` (4 ou 5 au plus), un `enSavoirPlus` replié (1 à 3 lignes : chiffre, date, nuance), des
  `notes` pour l'orateur (jamais affichées).
- **Chapitres** : un par sous-partie ; chacun a sa vue d'ensemble (`ensemble: { type: mosaique }` ou une
  frise), sa `formule` finale et 2 à 4 questions.
- **Objectifs de nombre de cartes** (`src/lecon/avertissements.ts`, **par chapitre**) : collège 6 à 12,
  lycée 10 à 20, supérieur 15 à 30. Ce sont des objectifs : `pnpm valider` avertit, ne bloque pas. Pour le
  micro-apprentissage, des chapitres plus courts que l'objectif sont acceptables ; le dire à l'auteur.
- **Questions** : la réponse se déduit des cartes du chapitre, sans rien d'autre.

## 4. Écrire `lecon.yaml`

Dossier `contenu/<public>/<matiere>/<slug>/lecon.yaml`, schéma `src/lecon/schema.ts`. Modèles :
`contenu/6e/histoire/paleolithique/` (collège), `contenu/superieur/data-sciences/nlp-domains/` (supérieur,
en anglais).

En-tête commenté puis champs :

```yaml
# Leçon en brouillon.
# Source : <cours ou programme>, partie <…> (pages ou diapositives <…>).
# Public : <prérequis>. Frontière : <ce que la leçon ne couvre pas, et où c'est traité>.
# Leçon précédente / suivante : <titre> (contenu/<…>).
titre: <6 mots au plus au collège>
public: <valeur de src/lecon/publics.ts>
matiere: <slug>
matiereLibelle: <le même pour toutes les leçons de la matière>
ordre: <rang dans la matière>
langue: <fr|en, celle de la source, sans traduction>
statut: brouillon
resume: >-
  <une ou deux phrases>
sources:
  - libelle: <source d'origine ; sans url si elle n'est pas publique>
  - libelle: <référence : ce qu'on y a pris>
    url: <https://…>
chapitres: […]
```

- **Pictogrammes** : `public/pictos/<nom>.svg`, 24 × 24, `fill="currentColor"`, formes pleines simples. En
  créer un s'il manque, puis le regarder en grand (rendu de contrôle) : s'il ne se reconnaît pas à 96 px, le
  refaire plus simple.
- **Images** : chaque visuel que le site ne dessine pas est commandé par `aGenerer` (étape 5).

Contrôle :

```
pnpm valider
```

0 erreur. Puis une capture à 390 et 1280 px, regardée : le serveur de développement (`pnpm apercu`) peut
échouer à charger la configuration de contenu ; dans ce cas,
`pnpm exec cross-env APERCU=1 astro build` puis `pnpm exec astro preview --port <port>` et capturer
`/cours/<public>/<matiere>/<slug>/` avec Playwright (`@playwright/test`), en vérifiant qu'aucun mot n'est
coupé et qu'il n'y a pas de défilement horizontal.

Pièges :
- Un mot long (« classification ») était coupé dans la vue d'ensemble à 390 px : corrigé dans le site le
  2026-12-03 (pastille au-dessus du mot, vignette au-dessus de la légende sous 375 px ; test
  « vue d'ensemble : aucun mot coupé »). Si un mot est encore coupé ailleurs, corriger le site, pas le mot.

## 5. Commander les images

*(à écrire pendant la livraison des images de la leçon pilote)*

## 6. Vérifier

*(à écrire)*

## 7. Relecture de l'auteur et publication

*(à écrire)*
