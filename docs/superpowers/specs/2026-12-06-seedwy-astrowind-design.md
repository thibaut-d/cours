# Site seedwy.com sur les composants AstroWind — design

Date : 2026-12-06. Statut : en attente de validation par l'auteur.

## CV (2026-12-14)

L’onglet CV propose le parcours détaillé et les initiatives en français et en anglais, avec un PDF synthétique par langue. Seuls le parcours et les liens professionnels sont publics.

## Intention

Ce dépôt ne produit plus seulement les cours : il doit générer **tout le site seedwy.com**, vitrine de la
micro-entreprise de l'auteur. Le site d'entrée donne accès, sous forme de boîtes, aux projets (Algiagraph et
son dépôt Hyphagraph, Brindilo), aux cours en ligne et à un blog (articles de fond, courtes introductions,
cours ou manifestes en PPTX/PDF). L'auteur veut un ensemble **homogène** : les cours prennent le même design que
le portail, construit à partir des composants d'**AstroWind** (github.com/onwidget/astrowind, MIT, Astro 7 +
Tailwind 4), sans rien perdre de ce qui aide les lecteurs dyslexiques.

## Objectifs

- Un seul site statique Astro, servi à la racine de https://seedwy.com.
- Accueil : en-tête, titre court et une phrase, quatre boîtes (modèle du composant `Projects` d'AstroWind),
  derniers articles du blog, pied de page.
- Blog (modèle de blog d'AstroWind) : liste paginée, catégories, étiquettes, articles liés, flux RSS. Premier
  billet : le cours de NLP de l'auteur, avec un bouton « Télécharger (PPTX) » vers Google Drive.
- Cours refaits avec les mêmes composants : en-tête, pied de page, accueil des cours, tuiles de leçon, boutons,
  cadres des cartes, sélecteur de langue ; clair et sombre.

## Non-objectifs (pour l'instant)

- Import des articles Medium, autres domaines de l'auteur (laboiteaidees, incartades.com, noher.com).
- Blog en anglais (le blog commence en français).
- Toute fonction dynamique : le site reste statique.

## Anti-objectifs (échec même si « ça marche »)

- Recopier les pages d'accueil ou de démonstration d'AstroWind. On récupère des **composants** et on les
  assemble selon nos besoins ; aucune page de démo, aucun texte de démo, aucun widget inutile (prix, FAQ,
  témoignages…) ne doit entrer dans le dépôt.
- Perdre une aide à la lecture : Luciole, réglages de lecture (taille, espacement, fond, vitesse de lecture
  audio), écoute, interlignage et espacements des leçons.
- Casser une adresse de cours existante (`/cours/…`, `/cours/en/…`), y compris diaporama, présentateur et
  `diapositives.json`.
- Dégrader les exports (diaporama, PDF, PowerPoint) : leur mise en page est réglée et contrôlée par
  `pnpm verifier-diaporamas`.
- Publier des informations sensibles sur la vie privée de l'auteur ou des détails qui permettraient d'identifier
  un proche ou un élève (AGENTS.md § 4).

## Contraintes

- Règles du dépôt : AGENTS.md et CLAUDE.md (une question à la fois, commits sans co-auteur, contrôle vie privée
  avant push, images générées seulement par Codex, port 4321 interdit, `sources/` jamais versionné).
- Vie privée (AGENTS.md § 4) : identité professionnelle de l'auteur permise (nom, métier, parcours, liens
  GitHub/LinkedIn/Medium). Depuis le 2026-12-09, l'auteur peut aussi évoquer sa famille en termes généraux dans
  les articles de blog qu'il signe, par exemple mentionner un lien de parenté.
- Contrôles verts à chaque étape : `pnpm check && pnpm test && pnpm valider && pnpm build`, e2e Playwright
  (port 4329 par configuration temporaire), `pnpm verifier-diaporamas`.
- Polices des cours servies en local, jamais de CDN (règle existante). La police d'AstroWind (Inter variable,
  paquet npm `@fontsource-variable/inter` dans AstroWind) doit elle aussi être servie depuis le site.
- Hébergement : VPS OVH, Caddy « edge », déploiement rsync par la CI (`scripts/deployer-vps.sh`,
  `deploy/seedwy.caddy`). **Toute modification sur le serveur passe par l'auteur** (il approuve chaque
  commande SSH). Ne jamais pousser le dépôt hyphagraph.
- Licence : garder la mention MIT d'AstroWind pour le code repris (fichier de licence ou en-tête, au choix du
  constructeur, mais présente dans le dépôt).

## Approches considérées

1. **Un seul site Astro, composants AstroWind copiés dedans** — choisie. On importe seulement les composants
   utiles, Tailwind est ajouté au projet, une seule construction, une CI, un déploiement.
2. Deux sites dans le même dépôt (AstroWind complet dans `portail/`, cours à côté, fusion au déploiement) —
   écartée : deux configurations, barre commune en double, et l'auteur veut maintenant que les cours prennent
   le même design.
3. AstroWind comme base, cours déplacés dedans — écartée : le plus de risque pour des cours déjà couverts par
   409 tests unitaires et 134 tests e2e.

Évolution pendant la discussion : d'abord « les cours gardent leur design, reliés par une barre commune »
(option A) ; puis l'auteur a décidé que **les cours aussi passent au design AstroWind**, pour l'homogénéité,
en gardant ce qui aide à la lecture.

## Décisions de l'auteur

- Base : AstroWind. On n'utilise pas tout ; accueil sur le modèle des boîtes `Projects` (image 16/10,
  étiquettes en pastilles, titre, description, ligne « résultat » avec icône de tendance, lien) ; blog sur le
  modèle de blog d'AstroWind.
- Les cours passent au design AstroWind ; **Luciole et les réglages de lecture restent** dans les leçons,
  présentés avec les composants AstroWind. Le reste (navigation, cartes, titres) prend la police d'AstroWind.
- Deux étapes publiées séparément : (1) socle + portail, (2) cours.
- Dépôt Hyphagraph public : https://github.com/thibaut-d/hyphagraph.
- Identité professionnelle permise sur le site.

## Ce qui est construit

### Étape 1 — socle et portail

- **Socle** : Tailwind 4 (`@tailwindcss/vite`) et les composants AstroWind nécessaires (en-tête, pied de page,
  `Projects`, `Headline`, `WidgetWrapper`, bouton, image, composants de blog, icônes `astro-icon` avec le jeu
  Tabler), adaptés au français. Configuration Astro : `site: 'https://seedwy.com'`, site à la racine.
- **Adresses** : `/` accueil ; `/blog/…` (liste, catégories, étiquettes, articles) ; `/rss.xml` ; les cours
  restent à `/cours/…` et `/cours/en/…`, **inchangés**. Toutes les adresses internes passent par un utilitaire
  (aujourd'hui `src/lib/lien.ts`) ; le constructeur choisit comment faire coexister la racine et le préfixe
  `/cours` (pages sous `src/pages/cours/` ou autre), tant que les adresses publiées ne bougent pas.
- **Pendant l'étape 1, les cours gardent leur apparence actuelle** ; seule leur position dans le site change.
  Tailwind ne doit pas modifier le rendu des pages de cours tant que l'étape 2 n'est pas faite (sa
  réinitialisation CSS globale, « preflight », ne doit pas les atteindre).
- **Accueil** : titre court + une phrase ; grille de quatre boîtes ; bloc « Derniers articles » (jusqu’à six articles, décision du 2026-12-14), avec un lien vers le blog en haut et un bouton « Tous les articles » sous la grille.
  Contenu des boîtes :
  - *Algiagraph* — « Un graphe de connaissances construit à partir de documents sourcés : les contradictions
    restent visibles, chaque conclusion remonte à sa source en deux clics. » Étiquettes : Graphe de
    connaissances, IA encadrée, Code ouvert. Liens : https://algiagraph.com et
    https://github.com/thibaut-d/hyphagraph (deux liens dans une boîte : le composant `Projects` n'en a qu'un,
    il faut l'adapter).
  - *Brindilo* — « Le compagnon du piment : des fiches de variétés documentées et un guide pour semer. »
    Étiquettes : Jardin, Fiches, Guide. Lien : https://brindilo.com.
  - *Cours* — leçons courtes et illustrées, du collège au master, pensées pour apprendre par petites séquences et rester lisibles pour les enfants dyslexiques. Lien : `/cours/`.
  - *Blog* — articles de fond, courtes introductions, cours en PDF ou PowerPoint. Lien : `/blog/`.
  - Ligne « résultat » : un fait vérifiable, calculé quand c'est possible (nombre de leçons publiées, date du
    dernier article). Pour Algiagraph et Brindilo, pas de ligne tant que l'auteur n'en fournit pas.
  - Images 16/10 : capture de la page d'accueil d'algiagraph.com et de brindilo.com (Playwright) ;
    illustrations sans texte générées par Codex pour Cours et Blog (recette habituelle, voir CLAUDE.md).
- **Blog** : collection de contenu Astro (Markdown), en français. Catégories : « Article », « Introduction »,
  « Cours et manifestes ». Champs d'un billet : titre, date, extrait, catégorie, étiquettes, image, et des
  téléchargements optionnels (libellé, format PPTX/PDF, adresse). Premier billet : présentation du cours de NLP,
  bouton « Télécharger (PPTX) » vers
  `https://docs.google.com/presentation/d/1Bgj5igg7vZtmeYpnxDlGe4YxSZARnCM1/edit?usp=drive_link&rtpof=true&sd=true`
  (sans le paramètre `ouid`), et lien vers la version web du cours (`/cours/superieur/data-sciences/…`).
  Signature : l'auteur (identité professionnelle).
- **Couleurs** : palette d'AstroWind avec une couleur d'accent propre à seedwy (choix du constructeur,
  contrastes AA en clair et en sombre), définie une seule fois et reprise ensuite par les cours.
- **Hébergement** : le site entier est déployé à la racine. Le fichier Caddy (`deploy/seedwy.caddy`) sert tout
  le site depuis un dossier unique (redirection `/` → `/cours/` supprimée, cache long pour les fichiers à
  empreinte, revalidation des pages, page 404 du site). Le dossier distant de déploiement peut changer
  (par ex. `/srv/seedwy/site/`) : c'est au constructeur de le proposer, et **l'auteur applique les
  changements serveur** (fichier Caddy, dossier, rechargement). La bascule doit se faire sans coupure des
  adresses `/cours/…`.
- **GitHub Pages** est retiré à cette étape (le site n'est plus construit pour `thibaut-d.github.io/cours`) :
  supprimer les tâches Pages du workflow ; l'auteur désactive Pages dans les réglages du dépôt.
- **Manifeste et icônes** : le manifeste actuel (nom « Cours », portée `./`) suit les cours ; le constructeur
  décide s'il reste propre aux cours ou devient celui de seedwy.

### Étape 2 — les cours

- En-tête et pied de page seedwy sur toutes les pages de cours (avec sélecteur FR/EN et bascule clair/sombre).
- Accueil des cours et pages de niveau : tuiles de leçon sur le modèle des boîtes (image, étiquettes public et
  « en français » quand la leçon n'existe pas en anglais, titre, résumé).
- Page de leçon : titre, boutons Diaporama/PDF/PowerPoint en boutons AstroWind, bouton des réglages de lecture,
  cartes encadrées avec le style AstroWind ; **le texte des cartes reste en Luciole** avec les tailles,
  interlignage et espacements actuels ; les réglages continuent de s'appliquer.
- Les réglages de lecture gardent leurs options. L'option « fond » (crème/blanc) doit cohabiter avec le thème
  clair/sombre : au constructeur de proposer comment (par ex. crème/blanc en clair seulement), sans retirer
  l'option.
- Visualiseur d'images, écoute, « En savoir plus », fil d'Ariane, frise, mosaïque, questions : même
  fonctionnement, présentation alignée sur les composants.
- Diaporama, présentateur, PDF, PowerPoint : mise en page interne inchangée (`planDiapositives` reste seul
  maître) ; seules les couleurs et la police de titre peuvent suivre la charte, si `pnpm verifier-diaporamas`
  reste sans erreur ni avertissement.
- Tests : les tests de fonctionnement restent tels quels ; seuls ceux qui vérifient l'apparence s'adaptent.

## Précisions (après relecture par un constructeur ; choix de Claude, à corriger par l'auteur)

- **Base** : `base` devient `/` ; les pages de cours vont sous `src/pages/cours/` (et `cours/en/`). `lien()`
  reste le passage obligé des liens internes. Les tests e2e gardent leurs adresses `/cours/…` (elles ne
  changent pas) ; seuls les tests unitaires qui testent le mécanisme interne (`lien`, URL de polices) peuvent
  changer.
- **Bascule serveur** (le Caddy « edge » sert aussi algiagraph.com et brindilo.com : n'y toucher que dans
  `seedwy.caddy`) : 1) la CI déploie le site entier dans un nouveau dossier (`/srv/seedwy/site/releases/…`,
  lien `current`), sans toucher à `/srv/seedwy/cours/` ; 2) l'auteur installe le nouveau `seedwy.caddy`,
  le valide et recharge Caddy (commandes fournies par le plan) ; 3) on vérifie accueil, blog et quelques
  adresses de cours ; retour arrière = remettre l'ancien fichier Caddy, l'ancien dossier restant intact ;
  4) l'ancien dossier `cours/` n'est supprimé qu'ensuite, par l'auteur.
- **Isolement de Tailwind à l'étape 1** : deux mises en page ; seule celle du portail importe la feuille
  Tailwind. Contrôle : captures Playwright de trois pages de cours (accueil, leçon 6e, leçon NLP) avant et
  après l'étape 1, comparées à l'œil.
- **GitHub Pages** : un dernier déploiement Pages publie une page de redirection (accueil et 404, qui
  renvoient vers la même adresse sous https://seedwy.com/cours/), puis les tâches Pages quittent le workflow ;
  l'auteur désactive Pages ensuite.
- **Manifeste** : reste propre aux cours, portée `/cours/`.
- **Images des boîtes** : captures des deux sites (ce sont ceux de l'auteur), regardées avant d'être gardées ;
  si un site ne répond pas, illustration Codex. Les illustrations Codex de Cours et Blog font partie de
  l'étape 1.
- **Langue du portail** : français seulement à l'étape 1 ; le sélecteur FR/EN n'apparaît que sur les pages de
  cours.

## Laissé au constructeur

- Liste exacte des composants AstroWind copiés et leur adaptation (TypeScript, noms en français ou non).
- Organisation des fichiers et des routes, tant que les adresses publiées ne bougent pas.
- Couleur d'accent exacte, police de titre, détails de mise en page.
- Moyen d'isoler les cours de Tailwind pendant l'étape 1.
- Contenu exact du titre et de la phrase d'accueil (sobre, factuel, à faire relire par l'auteur dans la
  version publiée).
