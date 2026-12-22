# Consigne type : revoir une leçon existante (cartes et « en savoir plus »)

À donner à un agent, une leçon par agent. Remplacer `<leçon>` par le dossier `contenu/<public>/<matiere>/<slug>`
et `<rapport>` par un fichier hors du dépôt.

---

Tu revois une leçon d'un site de cours très visuel, pour des lecteurs dyslexiques et tous les lecteurs visuels.
Lis d'abord `AGENTS.md` § 4, § 6 (en particulier « Chaque carte se suffit ») et § 7, la recette
`docs/recettes/creer-une-lecon.md` § 3 à § 5, `src/lib/en-savoir-plus.ts` (format des blocs), puis
`<leçon>/lecon.yaml`. Tu ne modifies **que** ce `lecon.yaml`. Pas de commit, ne délègue pas.

## 1. Audit, carte par carte

Ouvre chaque image de la leçon (outil Read sur le `.webp`, **une à la fois**), puis juge, sans lire le
« en savoir plus » :

- **Image** : montre-t-elle l'idée de la carte au point d'aider à la retenir ? Ou est-elle seulement jolie,
  vague, ou une métaphore qu'il faudrait expliquer ? Un **schéma** serait-il plus clair (système, cycle,
  processus, comparaison, organisation, carte) ?
- **Texte** (mot-clé, phrase, points) : suffit-il à comprendre la notion ? Est-il clair et court ?
- **« En savoir plus »** : approfondit-il vraiment (le pourquoi, le comment, un exemple, une formule au
  supérieur) ? Sa mise en page est-elle aérée (paragraphes courts, intertitre, liste de définitions) ?

Écris l'audit dans `<rapport>` : un tableau (carte ; image OK / à refaire ; texte OK / à revoir ; « en savoir
plus » OK / à reprendre), avec une ligne de raison pour chaque « à… ».

## 2. Réécriture dans `lecon.yaml`

- **Texte de carte** à revoir : nouvelle phrase (et points si utile), courte, claire, dans le programme.
- **« En savoir plus »** : chaque carte en a un, au format des blocs (`|-`, blocs séparés par une ligne vide).
  - Collège : environ 30 à 60 mots ; il explique davantage **dans le programme** (le pourquoi, le comment, un
    exemple, un document, une date qui éclaire) ; phrases courtes pour un élève de 11-12 ans ; pas d'au-delà
    du programme.
  - Supérieur : 60 à 150 mots ; comment ça marche, un exemple chiffré, la formule s'il en existe une (une
    ligne par étape), les symboles définis en liste `- terme: sens`.
  - Un intertitre `## …` quand le détail a deux temps (explication, puis exemple).
- **Image à refaire** : remplace `fichier:` et `credit: generee` par un bloc `aGenerer: >-` (même indentation
  que `fichier`, texte du prompt indenté de deux espaces de plus) et récris `alt`. Prompt : collège « Carte
  pédagogique pour une classe de 6e. Une seule image 4:3 paysage, composition claire au téléphone, sujet
  principal immédiatement visible. » ; supérieur « Teaching card for a university course. One single 4:3
  landscape image… » ; puis la scène ou le schéma exact, puis « Ne doit pas figurer : … » / « Must not
  contain: … ».
- **Schéma** (image de carte ou `enSavoirPlusImage`) : fond clair, formes simples, gros caractères sans
  empattement, **peu de mots**, dans la langue de la leçon, chacun écrit exactement entre guillemets droits
  dans le prompt (« les étiquettes disent exactement : "chasse", "pêche" ») et **tous repris dans `alt`** ;
  terminer par « aucun autre texte, lettre, chiffre, logo ». Une photo ou une reconstitution reste **sans
  aucun texte**.
- **Schéma dans le « en savoir plus »** : ajoute `enSavoirPlusImage` (`aGenerer`, `alt`) à la carte quand un
  schéma explique mieux que des mots ; il s'affiche après le premier bloc, que ce bloc doit introduire. Pour plusieurs
  schémas : liste `enSavoirPlusImages` et repères `!image` (recette « créer une leçon »).
- Ne change ni les faits vérifiés, ni le découpage en chapitres, ni les questions (sauf si une réponse devient
  fausse), ni l'en-tête commenté. Vie privée : AGENTS.md § 4.

## 3. Contrôle

Depuis `C:\code\cours` : `pnpm valider`. Les seules erreurs permises pour ta leçon sont « image utilisée par
aucune carte » (une image à refaire, tant qu'elle n'est pas régénérée) et, pour une leçon publiée, « image à
générer dans une leçon publiée ». Toute autre erreur est à corriger.

## Compte rendu (5 lignes au plus)

Nombre de cartes : images à refaire (dont schémas), textes revus, « en savoir plus » écrits ou repris, schémas
de détail ajoutés ; erreurs restantes ; doutes.
