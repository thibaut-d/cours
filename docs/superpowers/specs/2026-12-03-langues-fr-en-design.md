# Leçons en français et en anglais, sélecteur de langue global — conception

Date : 2026-12-03. Statut : à valider par l'auteur.

## Intention

Certains masters sont enseignés en anglais, d'autres en français. Les leçons du supérieur doivent donc exister
dans les deux langues, complètes et de même niveau, et chaque étudiant lit le cours dans la langue de son
master. Un sélecteur de langue unique, valable sur tout le site, choisit la langue de l'interface et des leçons.

## Objectifs

- Les 5 leçons NLP (`contenu/superieur/data-sciences/`) existent en anglais (version actuelle) et en français.
- Toute l'interface suit la langue choisie : accueil (titre, filtres, libellés de public et de matière, messages),
  fil d'Ariane, réglages, fiches.
- Chaque langue a sa propre adresse ; un lien partagé ouvre toujours la même langue.
- Un sélecteur « FR | EN », toujours visible en haut de chaque page, mène à la même page dans l'autre langue.

## Non-objectifs

- Traduire les 18 leçons de 6e (elles restent en français seulement).
- Traduire les textes des schémas : ils restent en anglais dans les deux versions (décision de l'auteur).
- Une troisième langue (la structure doit la permettre sans la prévoir dans l'interface).

## Anti-objectifs

- Une version française appauvrie ou résumée : elle a le même contenu que l'anglaise.
- Deux versions d'une leçon qui divergent sans que la validation le signale.
- Une adresse dont la langue change selon le visiteur.

## Décisions de l'auteur

1. Les leçons du supérieur sont en français et en anglais ; sélecteur de langue global.
2. Dans la version française, les termes techniques peuvent rester en anglais. Quand un équivalent existe dans
   les deux langues, le texte français donne les deux : « plongement lexical (embedding) ». Les schémas restent
   en anglais.
3. En mode anglais, une leçon qui n'existe qu'en français reste visible, avec la mention « in French ».
4. Chaque langue a sa propre adresse ; le sélecteur passe de l'une à l'autre.

## Choix de construction (proposés, validés par « go »)

- **Adresses** : le français garde les adresses actuelles (`/cours/…`) ; l'anglais est sous `/cours/en/…`
  (`/cours/en/` pour l'accueil, `/cours/en/superieur/data-sciences/nlp-domains/` pour une leçon). Une leçon
  qui n'existe qu'en français n'a pas d'adresse anglaise : en mode anglais, sa tuile mène à sa page française.
  Conséquence : les adresses actuelles des leçons NLP, aujourd'hui en anglais, affichent désormais la version
  française ; la version anglaise passe sous `/cours/en/…`.
- **Pas de redirection automatique** selon la langue du navigateur. Une adresse affiche toujours la même langue.
- **Sélecteur** : « FR | EN » dans la barre du haut, à côté du bouton Réglages, sur toutes les pages. La langue
  courante est marquée (`aria-current`), l'autre est un lien vers la même page dans l'autre langue ; si cette
  page n'existe pas dans l'autre langue, vers l'accueil de cette langue.
- **Contenu** : approche retenue parmi trois (voir « Approches »). Dans le dossier d'une leçon, `lecon.yaml`
  reste la version principale (sa `langue` est déclarée), et une traduction s'ajoute dans `lecon.<langue>.yaml`
  (`lecon.fr.yaml` pour les leçons NLP, dont la version principale est anglaise). Les deux fichiers ont le même
  schéma et partagent le dossier, donc les images et `images.json`.
- **Alignement contrôlé par `pnpm valider`** : une traduction a les mêmes chapitres, le même nombre de cartes
  dans chaque chapitre, et chaque carte les mêmes images (`fichier` identiques, même position), le même picto,
  la même structure (phrases / points / formule présents ou non), les mêmes étiquettes d'image en position
  (x, y) ; seuls les textes changent (mot-clé, phrases, points, « en savoir plus », `alt`, textes des
  étiquettes, titres, questions, résumé, libellés de sources). Mêmes `public`, `matiere`, `ordre`, `statut`.
  Une traduction ne peut pas contenir d'image `aGenerer`.
- **Libellés d'interface** : `src/lib/libelles.ts` s'étend à l'accueil, au fil d'Ariane et aux publics.
  Libellés anglais des publics (décision de l'auteur du 2026-12-03 : ne jamais écrire « collège » en anglais,
  faux ami) : cycles traduits (« Primary school », « Middle school », « High school », « Higher education »,
  « Teachers », « General public ») ; classes au nom français suivi de « (France) » (« 6e (France) »). Libellé de matière : chaque version porte son `matiereLibelle`.
- **Typographie** : la typographie française au rendu s'applique à `lecon.fr.yaml` (elle suit la `langue`).
- **Règle de rédaction** ajoutée à `AGENTS.md` (terme français suivi du terme anglais entre parenthèses quand
  les deux existent ; schémas en anglais), et à la recette `docs/recettes/creer-une-lecon.md` (comment ajouter
  une traduction).
- **Traduction des 5 leçons** : rédigée à partir des leçons anglaises actuelles, par un agent, puis vérifiée par
  un agent indépendant (sens, exactitude technique, termes doubles, langue claire), comme pour les autres
  leçons. Les `alt` sont traduits ; les images ne changent pas.

## Cas tranchés après relecture (choix de Claude, à corriger si besoin)

- **Leçon en anglais seulement** (cas symétrique de la décision 3) : adresse sous `/cours/en/…` seulement ;
  sur l'accueil français, sa tuile apparaît avec la mention « en anglais » et mène à sa page anglaise ; depuis
  cette page, le sélecteur « FR » mène à l'accueil français. La validation n'exige donc pas qu'une leçon du
  supérieur soit bilingue.
- **Ordre de livraison** : le routage bilingue est livré d'abord, alors que les leçons NLP n'existent qu'en
  anglais. Elles passent aussitôt sous `/cours/en/…` (cas ci-dessus), avec la mention « en anglais » sur
  l'accueil français ; les anciennes adresses `/cours/superieur/…` de ces leçons redirigent vers leur page
  anglaise tant que la traduction française n'existe pas (page statique de redirection), pour que les liens
  déjà partagés marchent. Chaque traduction française est ensuite ajoutée quand elle est vérifiée ; elle prend
  l'adresse française. Une traduction a le même `statut` que sa version principale (pas de traduction en
  brouillon : on ne l'ajoute que finie).
- **Mémoire du choix** : le choix fait avec le sélecteur est retenu dans le navigateur (avec les réglages, dans
  `localStorage`). Il ne change jamais la langue d'une adresse, mais il sert à deux endroits : sur une page qui
  n'existe qu'en français ouverte depuis le mode anglais (ou l'inverse), les liens « accueil » et le fil
  d'Ariane ramènent à l'accueil de la langue choisie (petit script, avec repli sur l'accueil de la langue de
  la page sans JavaScript) ; et l'accueil français, ouvert sans autre indication par quelqu'un qui a choisi
  l'anglais, propose en haut un lien « English version » (pas de redirection).
- **Laissé au constructeur** : l'identifiant d'une traduction dans la collection ; le contrôle
  `libellesIncoherents` fait langue par langue ; les `alt` de `images.json` restent ceux de la version
  principale ; `notes` traduites ou non ; balises `hreflang` entre les deux versions (souhaitées).

## Approches considérées

1. **Deux fichiers dans le dossier de la leçon** (retenue) : garde l'outillage (validation, livraison des
   images, revue) et la lisibilité des fichiers ; l'alignement est contrôlé par la validation.
2. Un seul fichier avec chaque texte en deux champs (`fr:` / `en:`) : alignement garanti, mais fichiers lourds
   et tout l'outillage à refaire.
3. Deux leçons séparées : simple, mais images en double et rien ne garde les versions alignées.

## Ce qui est laissé au constructeur

- La forme du code de routage (pages `src/pages/en/…` qui réutilisent les composants, ou paramètre de langue),
  à condition que les adresses soient celles ci-dessus et que la construction reste statique.
- Le détail visuel du sélecteur (dans le style de la barre et du bouton Réglages, cible tactile d'au moins
  44 px, lisible au clavier).
- Les tests : unitaires pour l'alignement et la résolution des adresses, e2e pour le sélecteur (aller-retour
  FR ↔ EN sur une leçon bilingue, mention « in French » sur une leçon française en mode anglais, accueil
  anglais avec libellés anglais), avec une leçon bilingue ajoutée au contenu de test.
