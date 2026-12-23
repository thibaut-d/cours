# Recette : créer une leçon

Le pas-à-pas pour transformer une source en leçon du site. Les **règles** sont dans
[AGENTS.md](../../AGENTS.md) § 4, § 6 et § 7 ; cette recette donne l'**ordre** et les **gestes**. Écrite
pendant la leçon pilote *NLP: what for?* (2026-12-03), éprouvée sur les quatre leçons suivantes du même cours
(*Introduction to NLP*, 5 leçons, 75 images).

Toutes les commandes se lancent depuis la racine du dépôt (`C:codecours`). Prérequis : Node et pnpm, Python 3
avec Pillow (conversion des images), la ligne de commande `codex`.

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
  des `points` (4 ou 5 au plus), un `enSavoirPlus` replié, des `notes` pour l'orateur (jamais affichées).
- **La carte d'abord** (AGENTS.md § 6, tout le site). Relire chaque carte sans ouvrir son « en savoir
  plus » : l'image et la phrase suffisent-elles à comprendre la notion ? Une image qui ne montre pas l'idée
  (une personne qui regarde son téléphone pour « résultats du modèle ») est à remplacer, souvent par un
  schéma.
- **`enSavoirPlus` selon le public** : collège, environ 30 à 60 mots, qui expliquent davantage dans le
  programme ; supérieur, 60 à 150 mots avec la formule et un exemple chiffré. Écrire en bloc littéral `|-`,
  blocs séparés par une ligne vide :
  ```yaml
          enSavoirPlus: |-
            Un premier paragraphe court qui pose l'idée.

            ## Example

            = tf-idf(t, d) = tf(t, d)
              × log(N / df(t))

            - tf(t, d): how many times t appears in d
            - N: number of documents

            Le calcul sur un exemple.
          enSavoirPlusImage:
            aGenerer: >-
              Un schéma… (affiché après le premier paragraphe)
            alt: …
  ```
  Plusieurs schémas : remplacer `enSavoirPlusImage` par la liste `enSavoirPlusImages` et écrire `!image`, seul entre
  deux lignes vides, juste après chaque passage à illustrer (jamais en premier ni juste après un intertitre). Dans le
  diaporama, chaque schéma ouvre une diapositive avec le texte qui l'introduit. Cette liste n'accepte que des fichiers déjà
  livrés (SVG converti, par exemple), pas `aGenerer`.

  Une formule longue s'écrit sur plusieurs lignes : chaque ligne est affichée telle quelle et la formule ne se
  coupe jamais entre parenthèses ; les lignes de suite gardent leur indentation relative (code Python, JSON), seule leur
  marge commune est retirée ; en très grande taille de texte, c'est sa boîte qui défile. La phrase visible
  de la carte reste courte.
- **Chapitres** : un par sous-partie ; chacun a sa vue d'ensemble (`ensemble: { type: mosaique }` ou une
  frise), sa `formule` finale et 2 à 4 questions.
- **Nombre de cartes par chapitre** : les repères du collège (6 à 12) et du lycée (10 à 20) guident la
  relecture. Au supérieur, organiser les cartes autour des étapes nécessaires pour résoudre le problème.
- **Avant de commencer** : si un cours appliqué du supérieur utilise des maths expliquées dans une autre leçon, l’ajouter à
  `src/lecon/bases-maths.ts` (trois leçons au plus). Le bloc de liens s’affiche alors en tête de la fiche, dans les deux
  langues, sans rien changer dans `lecon.yaml`.
- **Ouverture au master** : renseigner `introduction` dans la leçon puis dans chaque chapitre, en paragraphes
  séparés par une ligne vide. Donner la situation de départ, les prérequis, la décision à prendre et le
  résultat attendu. Les approfondissements sont ouverts à la lecture quand une leçon du supérieur possède
  une introduction. Le lecteur peut les replier pour réviser avec les schémas. Pour un TP à télécharger,
  déposer l’archive dans `public/cours/tp/<slug>/` et indiquer son nom dans le champ `tp` de la leçon.
- **Questions** : la réponse se déduit des cartes du chapitre, sans rien d'autre.
- **Notes de l'orateur** : `notes` est le texte que l'orateur dit en présentant la carte (jamais affiché sur la
  fiche). Il apparaît dans la vue présentateur du diaporama (touche P) et dans les notes du PowerPoint, jamais
  dans le PDF. Les écrire pour quelqu'un qui n'a pas préparé : ce qu'il faut dire, un exemple, la transition.
- **Contenu long** : rien à faire pour le diaporama. Un « en savoir plus » ou une carte trop long est coupé
  automatiquement sur des diapositives « suite ». Un débordement mesuré à la publication n'est qu'un
  avertissement : si une diapositive déborde, raccourcir la carte.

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
sujets: [<facultatif : identifiants de src/lecon/sujets.ts>]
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

- **Sujets** (facultatif) : étiquettes transversales filtrables sur l'accueil (rangée « Sujet »), prises dans
  la liste fermée de `src/lecon/sujets.ts` (`nlp`, `llm`, `computer-vision`, `mlops`, `robotique`, `simulation`) ; un nouveau sujet s'ajoute dans
  ce fichier (identifiant et libellés fr et en). Mêmes sujets dans toutes les langues d'une leçon
  (`pnpm valider` le vérifie). Sans sujet, omettre le champ.
- **Programme Python visible** (parcours de simulation) : `code: code/NN-mot.py` sur la carte. La fiche montre le programme
  et sa sortie, gardée dans `code/NN-mot.txt`. Ne jamais écrire cette sortie à la main : `pnpm verifier-code --ecrire`
  la produit, `pnpm verifier-code` la contrôle, y compris à la publication. Viser vingt lignes au plus, et expliquer
  sur la carte ce qu’il faut y lire.
- **Simulateur** (parcours de simulation) : `simulation: <identifiant>` parmi ceux de `src/lib/simulateurs/lecons/`. Le
  lecteur prédit, règle, puis lit le verdict. Le placer sur la carte **avant** celle qui donne le résultat. Calculs
  testés contre `scripts/simulation/<leçon>.py`. [Consigne complète](consigne-auteur-simulation.md). Programmes et simulateurs n’apparaissent que sur la fiche, pas dans
  le diaporama, le PDF ni le PowerPoint : la carte doit se comprendre sans eux.
- **Pictogrammes** : `public/cours/pictos/<nom>.svg`, 24 × 24, `fill="currentColor"`, formes pleines simples. En
  créer un s'il manque, puis le regarder en grand (rendu de contrôle) : s'il ne se reconnaît pas à 96 px, le
  refaire plus simple.
- **Images** : chaque visuel que le site ne dessine pas est commandé par `aGenerer` (étape 5).
- **Guillemets YAML** : un point, une phrase ou un `libelle` de source (titre d'article avec « : ») qui contient « : » (`vocabulary: am, art`) ou commence par
  `[` ou `"` doit être entre guillemets, sinon YAML le lit comme une clé ou une liste (`pnpm valider` le
  signale : « expected string, received object »).
- **Réécrire une carte sans casser son image** : en développant un `enSavoirPlus`, un agent a avalé la
  ligne `image:` de la carte suivante (l'image disparaît, ses champs s'affichent en texte). `pnpm valider`
  signale désormais toute image du dossier qu'aucune carte n'utilise.
- **Développer les « Learn more » de plusieurs leçons** : un rédacteur par leçon en parallèle, puis un
  vérificateur distinct par leçon qui refait chaque calcul ; renvoyer le rapport au même rédacteur pour les
  corrections. Sur le projet réel de l'auteur, n'inventer aucun détail : marquer « for example » ce qui
  n'est pas dans la source.
- **Pictogrammes existants** : regarder le dessin avant d'en réutiliser un par son nom (`tables` est la
  table de la Loi, pas un tableau).

Contrôle :

```
pnpm valider
```

0 erreur. Puis une capture à 390 et 1280 px, regardée : le serveur de développement (`pnpm apercu`) peut
échouer à charger la configuration de contenu ; dans ce cas,
`pnpm exec cross-env APERCU=1 astro build` puis `pnpm exec astro preview --port <port> --ignore-lock` et capturer
`/cours/<public>/<matiere>/<slug>/` avec Playwright (`@playwright/test`), en vérifiant qu'aucun mot n'est
coupé et qu'il n'y a pas de défilement horizontal.

Pièges :
- Un mot long (« classification », « métropolisation ») était coupé dans la vue d'ensemble : corrigé dans
  le site le 2026-12-03 (vignette au-dessus de la légende, pastille au-dessus du mot, mot-clé qui rétrécit un
  peu s'il dépasse sa colonne ; tests « vue d'ensemble : aucun mot coupé », réglages par défaut et maximaux). Passer à la
  ligne après un trait d'union est permis. Si un mot est encore coupé ailleurs, corriger le site, pas le mot.

### Un exemple illustré directement sur une carte

Le champ facultatif `exemple` se place au même niveau que `motCle`. Le sommaire renvoie à la question. La première phrase installe la situation avant le dessin. Les suivantes montrent les étapes utiles et ce que le lecteur peut décider. L’exemple précède l’approfondissement et garde le numéro de la carte dans les présentations.

```yaml
exemple:
  titre: Quelle surface faut-il mesurer ?
  phrases:
    - Une boîte entoure une fissure sur une grille de 4 colonnes et 3 lignes.
    - La boîte couvre 4 × 3 = 12 pixels. Seuls 6 pixels appartiennent à la fissure.
    - Pour mesurer la partie abîmée, compte les 6 pixels du masque.
  image:
    fichier: surface.webp
    alt: Une boîte de 12 cases entoure 6 cases foncées.
    credit: originale
```

Dans la traduction, conserver le fichier et traduire le titre, les phrases et le texte alternatif. [Exemples dans la première leçon de vision](../../contenu/superieur/data-sciences/vision-predictions/lecon.yaml).

## 5. Commander les images

**HTML ou image ?** Ce que le site dessine (frise, tableau, liste, formule, vue d'ensemble) reste en HTML.
Le reste est une image générée par **Codex** ; Claude ne génère jamais d'image (CLAUDE.md).

**Rédiger un `aGenerer`** : un prompt autonome, en une seule fois. Modèle (supérieur) :

> Teaching card for a university course. One single 4:3 landscape image, clear composition on a phone, main
> subject immediately visible. Photorealistic: *<la scène exacte : sujets, positions, lumière>*. Must not
> contain: any text, letter, digit, logo, readable screen, *<ce qui serait faux ou anachronique>*.

Pour un concept abstrait, une scène concrète qui le montre (un multi-outils pour « un modèle, plusieurs
tâches », des billes groupées par couleur dans un cube pour l'embedding). Écrans : vus de côté ou flous.

**Modèle de schéma** (Codex écrit un texte propre ; ce qui fait refuser un schéma, c'est la disposition ou
le sens) :

> Teaching card for a university course. One single 4:3 landscape image that must stay readable on a phone
> screen (390 px wide) and on a projected slide. Simple clean technical diagram on a light background, flat
> shapes, very large bold sans-serif lettering, each label on one line, generous spacing. The diagram fills
> the whole image: no thin strip, no large empty margins. *<La disposition exacte : quelles boîtes, où, dans
> quel ordre ; pour une chaîne de plus de 4 étapes, deux colonnes lues de haut en bas ou deux rangées ;
> chaque flèche dite « from X to Y », par exemple « the arrow from "one vector" goes only to the first
> "decoder" box »>*. The labels read exactly: *"…", "…"* (sigles et noms propres dans leur casse :
> "RLHF", "RNN", "BERT" ; le reste en minuscules). Must not contain: any other text, letter, digit,
> number on axes, logo, brand mark, *<ce qui serait faux>*.

Règles tirées des refus (cours de NLP, 2026-12-05) :
- **Peu de libellés** (une dizaine au plus) : au-delà, ils deviennent trop petits une fois l'image réduite
  dans une carte ; découper en deux schémas ou passer le détail dans le texte.
- **Remplir l'image** : une chaîne en une seule ligne donne une bande de quelques pixels de haut sur
  téléphone (refusé deux fois) ; la demander en colonnes ou en deux rangées.
- **Dire chaque liaison** : sans « from X to Y », une flèche peut arriver entre deux boîtes et fausser le
  schéma (refusé deux fois sur le même schéma).
- **Ce qui est mis en valeur** : nommer le mot à surligner et dire « only this word » (un générateur a
  surligné « loan » au lieu de « bank »).
- **Courbes** : dire où la courbe commence et finit (« starts well above zero ») ; pas de graduation
  chiffrée, sauf si elle porte l'idée.
- **Vérifier sur la page** : regarder le schéma livré dans la carte à 390 px de large, pas seulement en
  plein format ; sur la fiche, toute image s'ouvre aussi en grand (« Agrandir l'image »).

**Lancer Codex** (arrière-plan, environ une minute par image) :

1. `node scripts/livrer-images.mjs --consigne contenu/<public>/<matiere>/<slug>` écrit
   `sources/_travail/<slug>/consigne.md` (non versionné) : pour chaque carte illustrée, le nom `NN-<mot>.png`
   (NN = rang de la carte dans la leçon), le chemin de sortie et le prompt `aGenerer` mot pour mot, avec la
   demande de varier les personnes, de ne rien modifier d'autre, de ne pas commiter et de lister les fichiers
   écrits.
2. `codex exec -s workspace-write -C C:\code\cours "Read sources/_travail/<slug>/consigne.md and do exactly what it says."`

**Regarder chaque image** (copie réduite à 900 px, puis zoom en taille réelle sur tout détail douteux) :
refuser si le sujet est faux, si un objet porte des lettres (marque sur un appareil photo, logo d'écran), ou
si une forme est inventée. Pour une image refusée : corriger son `aGenerer` dans `lecon.yaml` (ajouter
l'objet fautif aux interdits), relancer Codex sur cette seule image.

**Livrer** :

```
node scripts/livrer-images.mjs contenu/<public>/<matiere>/<slug> sources/_travail/<slug>
```

Le script convertit chaque PNG en WebP 1600 × 1200 dans le dossier de la leçon, remplace chaque `aGenerer`
par `fichier` + `credit: generee` et écrit le manifeste `images.json` (fichier, alt, prompt). Il prend le
PNG au nom attendu par la consigne, vise le bloc `aGenerer` de chaque carte par son texte, vérifie tout avant
de convertir, et recopie dans le manifeste les `alt` corrigés dans `lecon.yaml`. Puis `pnpm valider && pnpm build`.

Pièges :
- Sur la leçon pilote, 1 image sur 14 refusée (lettres inventées sur un appareil photo en arrière-plan) :
  interdire d'emblée « brand mark on any object » et les appareils qui en portent.
- Un `alt` ne suppose pas le genre d'une personne que le prompt n'a pas fixé.
- Relire chaque `alt` contre l'image **livrée**, pas contre le prompt : le générateur change parfois un
  détail (un bocal vide au lieu de deux, deux mains au lieu d'une) ; corriger l'`alt` plutôt que régénérer
  quand l'idée reste juste.
- Objets qui imitent une marque par leur forme (briques de jeu à tenons) : demander un objet générique
  (blocs de bois) ; frises de bâtiments, capots moteur, manches d'outils, casques audio, mètres ruban :
  exiger « plain, smooth, unmarked », sinon des pseudo-lettres ou des chiffres apparaissent.
- Géométrie impossible, que le générateur produit sans prévenir : une remorque attelée à l'avant d'un
  camion, un siège de voiture collé au moteur, un ordinateur dont le clavier fait face au dos de l'écran, des
  cartons lavés au jet. Regarder l'image comme une photo réelle : « cette scène peut-elle exister ? ». Dans
  le prompt, dire où est chaque chose (« the engine is in front of the windscreen »).
- Une image peut montrer deux temps d'une même scène en deux panneaux (une interprète qui écoute, puis
  parle) : utile pour une suite d'étapes ; le prompt doit alors le demander.

## 6. Vérifier

1. **Agent distinct** (pas celui qui a écrit la leçon), avec accès au web : lui donner
   [consigne-verificateur.md](consigne-verificateur.md) remplie (dossier de la leçon, fichier de rapport hors du
   dépôt). Il ne modifie rien ; il rend une liste du plus grave au moins grave.
2. **Trier le rapport** : corriger ce qui est faux ou contraire aux règles ; pour un point de goût, trancher et
   noter pourquoi. Une image refusée repasse par l'étape 5 : remettre un `aGenerer` corrigé à la place de
   `fichier` + `credit`, régénérer, relivrer (le script remplace l'entrée du manifeste).
3. **Contrôles complets** :

   ```
   pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e
   ```

   Si `pnpm e2e` attend son serveur et échoue (« Timed out waiting … config.webServer »), regarder qui occupe
   le port 4321 (un autre projet peut s'en servir) ; attendre qu'il se libère, ne pas l'arrêter.
4. **Captures** 390 et 1280 px regardées (étape 4).

Ce que le vérificateur a trouvé sur la leçon pilote (14 cartes, 21 points), à anticiper :
- des chiffres sur une calculatrice et des marques sur des écrans : interdire ces objets d'emblée ;
- une phrase qui en dit trop (« does all of this ») : préférer « most of », « usually » quand c'est vrai ;
- un exemple rangé dans la mauvaise catégorie par la source (le mot suivant classé en régression) : la
  source n'a pas toujours raison, vérifier (autre cas : « la similarité cosinus résiste aux valeurs
  aberrantes », faux) ;
- une réponse de question qui s'appuie sur une idée absente des cartes : ajouter l'idée à une carte ;
- « recent » pour une date de plus de deux ans : dater sans qualifier ;
- un chiffre ou un nom de produit qui a changé (le nombre de modèles d'un dépôt public, le nom d'un service
  d'un fournisseur cloud) : vérifier sur la page officielle du jour, ne pas reprendre la source d'origine ;
- un `libelle` de source qui prête à la page ce qu'elle ne dit pas : décrire la page telle qu'elle est ;
- guillemets français dans une leçon en anglais : guillemets droits `"…"` ;
- le même pictogramme sur deux cartes d'un chapitre, la même personne (visage, tenue) dans plusieurs
  images : varier les personnes dans les prompts (âge, apparence, tenue) ;
- une image qui montre une scène voisine plutôt que l'idée (un micro au lieu du passage de la parole au
  texte) : chercher le détail qui fait voir l'idée (une onde sonore sur l'écran).

## 7. Relecture de l'auteur et publication

1. Commit (chemins explicites, sans co-auteur), contrôle de vie privée
   `git log -p origin/main..HEAD | node scripts/verifier-prive.mjs --stdin`, push sur `main`. Tant que la
   publication GitHub Pages construit le site avec `APERCU: '1'` (`.github/workflows/`), les brouillons y
   sont visibles : l'auteur relit la leçon à son adresse publiée. Sinon, en local :
   `pnpm exec cross-env APERCU=1 astro build` puis `astro preview`, ou `pnpm apercu` sur le réseau de la
   maison pour le téléphone.
2. Présenter à l'auteur : la leçon, ce qui a été mis à jour et pourquoi, les choix faits à sa place.
3. Ses corrections reviennent aux étapes 3 à 6 ; ses remarques générales vont dans cette recette.
4. Quand il valide : `statut: publie` (le schéma refuse alors tout `aGenerer` restant), contrôles complets,
   commit, push : GitHub Pages publie.

## Diaporama, PDF et PowerPoint

Rien à écrire : ils sortent de `lecon.yaml` (chaque langue a les siens). Le diaporama est à
`<fiche>diaporama/`. Aucun PDF ni PowerPoint n'est stocké sur le site : le bouton « PDF » de la fiche ouvre
`diaporama/?imprimer`, qui lance l'impression (choisir « Enregistrer au format PDF ») ; le bouton
« PowerPoint » fabrique le fichier dans le navigateur au clic (`<slug>.pptx`, `<slug>-en.pptx` pour
l'anglais ; caché sans JavaScript). Le PowerPoint est une sortie, jamais une source : pour corriger une
diapositive, on corrige la leçon.

Pour contrôler en local ce que fait la publication :

```
pnpm exec cross-env APERCU=1 astro build
pnpm verifier-diaporamas
```

`pnpm verifier-diaporamas` n'écrit aucun fichier. Une erreur de mise en page d'impression bloque la
publication ; un débordement (texte trop long pour sa diapositive) n'est qu'un avertissement affiché à la
fin ; la commande échoue si elle trouve un `.pdf` ou un `.pptx` dans `dist/`. Les notes de l'orateur : voir
l'étape 3.

## Ajouter une traduction

Règles : [AGENTS.md](../../AGENTS.md) § 6 bis. Une traduction est un second fichier dans le dossier de la
leçon ; les images, `images.json` et les pictogrammes sont partagés.

1. **Partir de la leçon principale, finie** (et vérifiée). Copier `lecon.yaml` en `lecon.<langue>.yaml`
   (`lecon.fr.yaml` pour une leçon NLP dont la version principale est en anglais).
2. **Régler l'en-tête** : `langue` = le suffixe du fichier. Ne pas toucher à `public`, `matiere`, `ordre`,
   `statut` : ils doivent rester identiques à ceux de la version principale.
3. **Traduire tous les textes** : `titre`, `resume`, `matiereLibelle` (le même pour toutes les traductions de
   la matière), chaque mot-clé, phrase, point, `enSavoirPlus` (formules et listes comprises), question et
   réponse, titres de chapitres, les `alt` (images et `enSavoirPlusImage`), les `etiquettes` (textes HTML
   posés sur l'image, sauf celle qui nomme un mot écrit en anglais dans le dessin), les
   `libelle` de sources (les `url` ne changent pas), les `notes` si on les traduit.
4. **Garder tel quel** : les `fichier` d'images, les `credit`, les pictogrammes, les `x` et `y` des étiquettes,
   les `type` de vue d'ensemble, la structure (une carte à points reste une carte à points). Aucun `aGenerer`.
5. **Termes** : terme français suivi du terme anglais entre parenthèses quand les deux existent, terme laissé
   en anglais quand c'est l'usage ; le texte dessiné dans les images (schémas) reste en anglais.
6. **Contrôler** : `pnpm valider` (0 erreur : il signale tout écart d'alignement avec la version principale),
   puis `pnpm check && pnpm test && pnpm build && pnpm e2e` et une capture à 390 et 1280 px de la page
   `/cours/<public>/<matiere>/<slug>/` et de `/cours/en/…`. La typographie française (espaces insécables) est
   appliquée au rendu : ne pas l'écrire dans le YAML.
7. **Vérifier par un agent distinct** (consigne du vérificateur, sens et exactitude technique, termes doubles),
   corriger, puis commiter. Une traduction ne se commite que finie.

## Plusieurs leçons d'un même cours

Ce qui a marché sur les cinq leçons NLP (après validation de la leçon pilote par l'auteur) :

- **Écrire les textes pendant que Codex dessine** : lancer les images d'une leçon en arrière-plan, écrire la
  suivante pendant ce temps. Une leçon par commit, chacune vérifiée à part.
- **Vérifier en parallèle** : un vérificateur par leçon, lancés dès que les images d'une leçon sont livrées
  (fichiers distincts, aucun conflit).
- **Compter sur le vérificateur** : 12 à 21 points par leçon, dont 1 à 3 importants (des erreurs reprises des
  diapositives d'origine, des images impossibles, des chiffres périmés). Ne pas sauter cette étape même quand
  la leçon semble propre.
- **Images refaites** : 3 à 5 par leçon sur 11 à 18. Prévoir ce second passage de Codex.
- **Contrôle des mots coupés** sur les vraies leçons, en plus du test e2e : servir l'aperçu, puis pour chaque
  légende de la vue d'ensemble vérifier qu'aucun mot n'occupe deux lignes (`Range.getClientRects()`), à 320,
  390 et 1280 px.

## Exercices et phrases analysées

Deux champs facultatifs d'une carte, pensés pour le français mais permis partout. Règle : AGENTS.md § 6 ;
conception : `docs/superpowers/specs/2026-12-07-francais-6e-design.md` (A1, A2, C). Code :
`src/lib/grammaire.ts` (découpage, étiquettes), `src/lecon/exercices.ts` (contrôles de `pnpm valider`),
`src/components/Exercices.astro` et `src/scripts/exercices.ts` (bloc « S'entraîner »).

### Les mots à retenir en sixième

Dans chaque carte illustrée, écrire `motCle: germination` puis `decoupage: "ger|mi|na|tion"` au même niveau.
Relire chaque découpage à voix haute. Pour un monosyllabe ou un sigle, reprendre le mot entier sans barre.
Les espaces, apostrophes, accents et signes de ponctuation restent identiques. La fiche et la mosaïque
partagent ce découpage et le choix de coloration. Pour le vocabulaire bilingue, garder les listes
`vocabulaire.fr` et `vocabulaire.en`.

### Les exercices (`exercices`)

Garder chaque série dans sa carte source. En primaire et au collège, la fiche les rassemble par chapitre
dans un unique volet « S'entraîner (n) », fermé après le dernier chapitre. Chaque série garde ses consignes
et son bouton « Recommencer ». Aux autres niveaux, le bloc reste sous la carte, après le « en savoir plus ». Juste : coche,
« Juste ! » et l'`explication` ; faux : croix, « Pas encore. » et l'`indice`, on réessaie ; au deuxième essai
faux, « Voir la réponse ». Un bouton « Recommencer » par bloc, un bouton « Écouter » par item (consigne puis
phrase, le blanc lu « blanc »). Rien n'est enregistré ; le diaporama, le PDF et le PowerPoint ignorent les
exercices.

Trois types, jamais plus. Champs communs : `consigne` (obligatoire au premier item ; ensuite facultative si
celle d'avant vaut encore), `indice` (obligatoire : rappelle la méthode, jamais la réponse), `explication`
(facultative, montrée après la réussite).

```yaml
exercices:
  # toucher : chaque mot est un bouton ; [des mots entre crochets] forment un seul bouton ; la ponctuation
  # n'est pas un bouton. Les bons boutons portent un * (un ou plusieurs ; réussi quand tous sont touchés).
  - type: toucher
    consigne: Touche le sujet.
    phrase: "[*Le petit chat] dort [sur le lit]."
    indice: Demande-toi « qui est-ce qui dort ? ».
    explication: C'est le petit chat qui dort.
  - type: toucher
    consigne: Touche les deux verbes.
    phrase: Le chat *mange, puis le chat *dort.
    indice: Le verbe dit ce que fait le chat.
  # choisir : deux à quatre choix ; un ___ au plus dans la phrase (rempli par le bon choix). Sans ___,
  # c'est une question à choix ; sans phrase, la consigne seule.
  - type: choisir
    consigne: Choisis le bon mot.
    phrase: Il ___ un vélo.
    choix: [a, à]
    reponse: a
    indice: Remplace par « avait » : si ça marche, c'est le verbe.
  # ecrire : un champ court à la place du ___ (un seul). Majuscules et espaces autour ignorés ; accents et
  # lettres comptent (c'est de l'orthographe). Liste si plusieurs réponses sont justes.
  - type: ecrire
    consigne: Écris le verbe au présent.
    phrase: Nous ___ (chanter) ensemble.
    reponse: chantons
    indice: Avec « nous », le verbe finit par -ons.
  - type: ecrire
    consigne: Écris le verbe aller au passé composé.
    phrase: Hier, nous ___ au parc.
    reponse: [sommes allés, sommes allées]
    indice: Avec l'auxiliaire être, le participe s'accorde avec le sujet.
```

- **Le `*` marque la place, pas le mot** : « Le chat voit *le chien » : seul le second « le » est juste, même
  si le mot revient. Pas de champ `reponse` pour `toucher`.
- `pnpm valider` refuse : un `toucher` sans `*`, une `reponse` de `choisir` absente des `choix`, plus d'un
  `___`, un `ecrire` sans `___`, un crochet non fermé, un premier item sans consigne ; il avertit au-delà de
  6 items.

### Les phrases analysées (`analyse`)

Une phrase dont les groupes sont encadrés et nommés, dessinée par le site (jamais une image : une faute serait
grave et invisible). Une chaîne, ou une liste pour comparer deux phrases ; aussi permise sous une question
(sous la réponse).

```yaml
analyse:
  - "[sujet:Le petit chat] [verbe:dort] [cc-lieu:sur le lit]."
  # Un niveau d'imbrication, pas plus : des petits cadres dans le grand.
  - "[sujet:[det:Le] [adj:petit] [nom:chat]] [verbe:dort]."
  # Leçon 1, avant les rôles : de simples groupes de mots.
  - "[groupe:Le chien] [groupe:court] [groupe:dans le jardin]."
```

Les mots hors crochets restent sans cadre. Au-delà d'un niveau, faire deux phrases analysées. Étiquettes (liste
fermée, `ETIQUETTES` de `src/lib/grammaire.ts` ; `pnpm valider` refuse les autres) et couleur de leur famille :

| Famille (couleur, forme) | Étiquettes (libellé affiché) |
| --- | --- |
| sujet (bleu, cadre plein) | `sujet` |
| verbe (rouge, trait épais) | `verbe` |
| compléments du verbe (vert) | `cod` (COD), `coi` (COI), `attribut` (attribut du sujet) |
| circonstanciel (orange, tirets : on peut le déplacer ou l'enlever) | `cc`, `cc-lieu`, `cc-temps`, `cc-cause`, `cc-maniere` (complément circonstanciel…, « CC de lieu » sur écran étroit) |
| classes de mots (violet, cadre fin) | `det`, `nom`, `adj`, `epithete`, `cdn` (complément du nom), `pronom`, `adverbe`, `preposition`, `conj-coord`, `conj-sub`, `interjection` |
| repères (gris, cadre fin) | `prop`, `principale`, `subordonnee`, `antecedent`, `mot`, `groupe` (groupe de mots) |

**Rôles ou classes, jamais mélangés** (règle tirée de la revue du parcours de français, 2026-12-07) : une phrase
analysée montre soit les rôles (sujet, verbe, COD…), soit les classes (déterminant, nom, pronom…). Pour montrer
les deux, le rôle est le grand cadre et la classe le petit : `[sujet:[pronom:Il]] [verbe:dort].` Dans une leçon
sur les rôles, un pronom sujet porte toujours `sujet`. Un verbe suivi d'un infinitif : deux cadres `verbe`
(`[verbe:aime] [verbe:nager]`), seul le premier est conjugué. Un rôle pas encore enseigné reste un `groupe`.
Exception : dans une phrase complexe, la conjonction garde son cadre (`conj-coord`, `conj-sub`) entre les
propositions, à côté des rôles.

Ajouter une étiquette : une ligne dans `ETIQUETTES` (identifiant, libellé, famille ; libellé court facultatif)
et les tests de `src/lib/grammaire.test.ts`. Le diaporama et le PDF montrent la phrase en liste
(« Le petit chat : sujet »), comme le PowerPoint.

### Règles d'écriture (spec § C)

- **Partir du sens et du concret** : une phrase d'exemple qui raconte une scène visible, souvent illustrée ;
  puis le mot de grammaire ; puis le test.
- **Une notion = une définition courte + un test** (changer le temps pour le verbe, « c'est… qui » pour le
  sujet, l'imparfait pour « a / à »). Le test est la `formule` de la carte. Définition : ce que la chose est,
  aucun mot difficile non expliqué, une quinzaine de mots au plus.
- **Progresser lentement** : une seule difficulté nouvelle par carte, les cas particuliers après le cas
  général, dans des cartes à part ; chapitres de 6 à 10 cartes ; 2 ou 3 chapitres par leçon.
- **Exercices** : la plupart des cartes de notion ont 3 à 5 items, du plus facile au plus difficile ; d'abord
  reconnaître (`toucher`, `choisir`), puis produire (`ecrire`). Phrases courtes, vocabulaire simple et concret,
  jamais piégeuses ; un seul point travaillé par item.
- **Phrase analysée** dès qu'une carte parle d'un rôle dans la phrase.
- **Images** seulement quand elles portent le sens ; jamais de texte de grammaire dans une image générée
  (phrases, conjugaisons et étiquettes sont dessinées par le site).
- **Pas de copie** des sources : exemples et phrases écrits pour le site.

### Pièges

- **Guillemets YAML** : une `phrase` ou une `analyse` qui commence par `[` ou `*`, ou qui contient « : »
  (deux-points suivi d'une espace), doit être entre guillemets doubles, sinon YAML la lit comme une liste, un
  alias ou une clé (`pnpm valider` : « expected string »). Toute `analyse` commence par `[` : toujours entre
  guillemets.
- Dans une `analyse`, le deux-points de `[sujet:…]` est collé à l'étiquette ; un « : » de ponctuation dans la
  phrase reste possible hors crochets, entre guillemets.
- Un `___` est fait de trois soulignés (ou plus) ; un seul par phrase.
