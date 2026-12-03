# Base de sources : ranger et décrire les fiches par cours

Date : 2026-12-01. Statut : à valider par l'auteur.

## 1. Pourquoi

L'auteur a produit avec ChatGPT plusieurs milliers de fiches visuelles (A4, A5, diapositives 16:9), pour
plusieurs cours et plusieurs publics. Elles sont aujourd'hui en vrac dans `sources/a_trier/` (3 018 images,
5,5 Go) et, pour une partie, encore dans le dossier Téléchargements de l'auteur. On ne sait pas quelle
image appartient à quel cours, ni quelle version d'une fiche est la bonne.

Le système de cours a trois étages :

1. **Une base de sources** rangée par cours : les fiches, toutes leurs versions, et les notes Markdown qui
   les accompagnent. **C'est l'objet de ce document.**
2. **Des cours papier** assemblés à partir de ces fiches (PDF, impression). L'auteur choisira plus tard ce
   qu'il en tire ; ChatGPT a déjà produit certains PDF, que l'auteur fournira dans leur dernière version.
3. **Le site** (téléphone d'abord), reconstruit ensuite à partir des informations extraites des fiches :
   beaucoup moins d'information par unité graphique qu'une fiche A4, donc une fiche devient plusieurs
   cartes.

Toute fiche devra un jour être ouverte et lue pour en tirer un cours. On le fait **une seule fois**, pendant
le rangement : chaque fiche reçoit à côté d'elle un JSON qui décrit ce qu'elle montre.

Rappel de la direction de tout le site : des cours **très visuels, avec très peu de texte, adaptés au
micro-apprentissage**, accessibles à un lecteur dyslexique et utiles à tout lecteur visuel. Une fiche qui
fait voir le concept le plus vite vaut mieux qu'une fiche chargée.

## 2. Objectifs, non-objectifs, anti-objectifs

**Objectifs**
- Chaque image a **un seul emplacement principal** : un dossier de cours, puis une série graphique.
- Toutes les versions successives d'une fiche sont gardées, rangées ensemble, dans l'ordre de leur
  génération ; une version est désignée comme retenue, avec sa raison.
- Chaque fiche a un JSON de description, issu d'une lecture réelle de l'image.
- Les fiches Markdown individuelles des Téléchargements rejoignent le cours qu'elles accompagnent.
- Les illustrations utiles aux cours qui traînent dans Téléchargements (douleur notamment) sont versées.
- Le travail se reprend d'une session à l'autre et d'un agent à l'autre sans rien refaire ni déplacer deux
  fois.

**Non-objectifs**
- Fabriquer des PDF ou des leçons du site.
- Rapatrier les cours complets en PDF et PowerPoint des Téléchargements : l'auteur fournira les dernières
  versions plus tard.
- Vérifier les faits de chaque fiche : on signale seulement les doutes visibles ; la vérification se fait
  cours par cours, avant un PDF ou une leçon.
- Ranger les documents personnels ou professionnels des Téléchargements (travail, CV, factures, santé,
  scolarité) : ils restent où ils sont.
- Sauvegarder la base (voir § 9).

**Anti-objectifs** (ce qui ferait échouer le chantier même si tout est « rangé »)
- Une image classée sur la foi de son nom seul : les titres de ChatGPT sont trompeurs (« Comparer
  plusieurs solutions » existe dans plusieurs cours).
- Deux cours de même titre mais de publics différents mélangés (§ 4).
- Deux séries graphiques d'un même cours mélangées dans un même dossier : un futur PDF mélangerait les
  styles.
- Un fichier perdu, écrasé ou supprimé sans trace.
- Un détail personnel de l'auteur ou de sa famille dans un fichier versionné (AGENTS.md § 4).

## 3. Ce qui existe

- `sources/a_trier/` : 2 799 PNG à la racine, deux sous-dossiers déjà triés par l'auteur ou une session
  précédente (`apercus-de-fiches/<cours>/`, `illustrations/<theme>/`), deux aperçus JPG, un JSON
  (`manifeste-contre-revue-novembre-2026.json`, issu du tri Capsicum).
- `sources/chatgpt-6e/` : les fiches d'histoire de 6e d'origine (déjà en place, ne pas déplacer).
- Téléchargements de l'auteur (`~/Downloads`), au 2026-12-01 :
  - environ 210 images complètes absentes de `sources/` (contrôle par empreinte) : surtout du travail
    (hors périmètre), des illustrations médicales pour le cours sur la douleur, quelques visuels de cours
    (matrices de multiplication en SVG, schéma SSLN, fiche jardin de la glycine) ;
  - 2 172 `.crdownload` : 1 312 vides, 854 tronqués, 6 complets ; chaque nom a une copie complète
    ailleurs. À traiter seulement avec l'accord de l'auteur ;
  - une centaine de Markdown : dossiers de recherche du jardin (matières premières, substrats), plan du
    guide de la douleur, chartes et suivis de « Comprendre et agir » et des relations humaines…
- **Dates de génération** : 2 495 PNG sur 3 018 portent une signature C2PA de ChatGPT avec la date et
  l'heure de génération (bloc `caBX`, motif `AAAA-MM-JJTHH:MM:SS`) ; 161 ont un bloc `tIME` (fiches
  retravaillées, par exemple les A5 à 300 dpi) ; 362 n'ont aucune date. La date de modification du
  fichier est celle du téléchargement : elle ne sert qu'en dernier recours.
- Modèle à suivre : le tri de novembre du projet voisin `C:\code\capsicum` (manifeste figé, description
  JSON par fiche avec `visual_reviewed`, table de routage auditée, script de rangement à essai à blanc qui
  refuse tout écrasement et vérifie les copies par SHA-256 ; contrat dans
  `capsicum/docs/content/draft-cards/README.md`).

## 4. Qu'est-ce qu'un cours

Un cours, c'est un **sujet + un public + un format**. Le même titre peut désigner deux cours :
« Le monde de demain » en fiches A4 est pour des collégiens ; en diapositives 16:9, pour des étudiants de
fac, avec quelques années d'écart, donc pas le même monde de demain. Ce sont deux dossiers.

Le format de l'image est un premier indice (portrait A4 ou A5 : fiche papier ; paysage 16:9 :
diapositive), le contenu tranche.

Cours déjà repérés (liste à compléter et faire valider par l'auteur pendant le tri) : Comprendre et agir,
Comprendre les relations humaines, Le monde de demain (collège A4), Le monde de demain / IA et
programmation (fac 16:9), Atlas des LLM, Agents de codage, Initiation à la douleur chronique, Français
(grammaire, conjugaison), Multiplications et calcul, Sciences et objets du quotidien, Espagnol, Dessiner à
dessein, Réflexes de travail, Histoire 6e.

**Précisions de l'auteur sur les cours (2026-12-02)**
- **Réflexes de travail** et **Comprendre et agir** sont deux cours distincts, mais qui se recoupent
  largement. Réflexes de travail : aider un élève à se mettre au travail et à travailler avec méthode ; il
  a dérivé vers les sujets de Comprendre et agir. Comprendre et agir : les approches pratiques à apprendre,
  qui resteront valides quand les IA feront l'essentiel du travail technique. Dans la base, chacun garde
  son dossier ; la réorganisation se fera quand on refera ces cours pour le site.
- **Noé face au Déluge** : un cours de français à part, de compréhension de texte sur le roman *Noé face au
  Déluge* (Flore Talamon, Nathan). Garder **toutes** ses fiches. Pas prioritaire pour le site.
- Il n'y a pas de cours séparé « pour les professeurs » : les fiches « Dossier enseignants » ou
  « Enseignants et adultes » appartiennent au cours sur les relations humaines (volet adultes) ou au Monde
  de demain. La « Charte du projet, fiches de cours visuelles » est un document de fabrication : elle va
  dans `notes/` du cours concerné.
- **Multiplications** est un cours à part : des mathématiques classiques avec exercices dédiés sur les
  multiplications **et les fractions** (tables, mémorisation des tables, « à bien retenir », matrice des
  multiplications, fractions), même quand les fiches portent le bandeau « Mathématiques visuelles ».
  **Ce qui sépare Multiplications et Cognition mathématique est la charte graphique, pas le bandeau** : la
  charte « Mathématiques visuelles » (bandeau à touches de calculatrice ou fond blanc à chiffres bleus) est
  celle des exercices de Multiplications et fractions, y compris ses problèmes, budgets et divisions avec
  reste ; la Cognition mathématique a une charte nettement plus épurée et moderne.
- **SVT** : un petit cours à part pour les deux fiches de classification du vivant.
- **Illustrations** : une illustration sans texte peut servir dans plusieurs cours ; elle garde un seul
  emplacement principal dans la base, et sa réutilisation se décide au moment de faire un cours.
- **Cognition mathématique** : un cours qui réunit les fiches « Mathématiques visuelles », « Mathématiques /
  mesurer et calculer, statistiques, résoudre un problème » et « Sciences / penser comme un scientifique,
  penser en systèmes, tester et évaluer ».
- Les fiches « FICHE MÉTHODE » se répartissent par style : fond de montagne → Réflexes de travail (plusieurs
  séries successives, régénérées pour leur qualité graphique) ; bandeau sarcelle et photos → Comprendre et
  agir ; fond blanc et dessin vectoriel → Cognition mathématique.

**Le jardin n'est pas un cours de ce dépôt (décision de l'auteur, 2026-12-02).** Tout ce qui relève du jardin
et du pimentier (fiches, dossiers Markdown sur les substrats et matières premières, Plant Doctor) va dans
le projet voisin `capsicum`, dossier `sources/a_trier/`. Les 87 fichiers des Téléchargements y ont été
déplacés le 2026-12-02 (registre `_registre-2026-12-02.json`, empreintes vérifiées). En revanche, les
fiches de Cours qui prennent un potager ou un pimentier comme **exemple** (Comprendre et agir, Le monde de
demain, Réflexes de travail, Dessiner à dessein) restent dans Cours, et « La glycine freine un neurone »
(le neurotransmetteur) relève du cours sur la douleur.

**Cadrage du cours sur la douleur (décision de l'auteur, 2026-12-01).** Ce n'est pas un cours académique
mais une **initiation aux concepts biologiques et médicaux derrière la douleur chronique**, pour des
scientifiques qui ont de bonnes bases de biologie du lycée, connaissent déjà la douleur et les médicaments
par expérience, et veulent comprendre la complexité de ce qui se cache derrière. Une utilité pour des
étudiants en médecine ne doit **pas** être annoncée tant qu'un médecin n'a pas vérifié le contenu.

## 5. Arborescence cible

```
sources/
  cours/
    <cours>/                       # slug : sujet + public + format, ex. monde-de-demain-college-a4
      INDEX.md                     # fiches du cours, groupes de versions, version retenue et raison
      notes/                       # Markdown d'accompagnement (plans, chartes, dossiers de recherche)
      complet/                     # cours complet assemblé (PDF, PowerPoint), ex. Introduction to NLP
      <serie-graphique>/           # ex. serie-1-photo-bandeaux, serie-2-vectorielle
        <date>_<nom d'origine>.png # date de génération AAAA-MM-JJTHHMM, ou « sans-date »
        <date>_<nom d'origine>.json
      apercus/                     # planches, comparatifs avant/après, contrôles d'impression
      illustrations/               # visuels sans texte, utilisables dans plusieurs fiches
  _a-classer/                      # cas douteux, montrés à l'auteur : illisibles (sans JSON), cours incertain (avec JSON)
  _hors-cours/                     # images de `a_trier` qui ne relèvent d'aucun cours
  _doublons-exacts/                # copies identiques bit à bit (une seule reste dans le cours)
  _suivi/                          # manifeste, planches de vignettes, table de routage, rapports
  chatgpt-6e/                      # inchangé
```

- La date en tête du nom fait apparaître l'ordre des versions dans l'explorateur de fichiers ; le nom
  d'origine est gardé (après la date) et recopié dans le JSON.
- Un cours qui n'a qu'une série graphique a quand même son dossier de série (un nouveau style peut
  arriver).
- `sources/` reste entièrement hors Git (`.gitignore`) : manifestes et index compris, car les noms de
  fichiers peuvent porter des détails personnels.

## 6. Le JSON de chaque fiche

Inspiré du contrat Capsicum, adapté aux cours. Tous les champs sont présents (`""`, `[]` ou `null` si
rien).

```jsonc
{
  "fichier_origine": "D’un désaccord à plusieurs solutions(1).png",
  "chemin_origine": "sources/a_trier/D’un désaccord à plusieurs solutions(1).png", // ou ~/Downloads/…
  "sha256": "…",
  "dimensions": [1024, 1536],
  "format": "A4-portrait",       // A4-portrait | A5-portrait | 16:9 | carré | mobile | autre
  "date_generation": "2026-11-20T22:40:43", // C2PA, sinon tIME, sinon null
  "source_date": "c2pa",         // c2pa | tIME | aucune
  "nature": "fiche",             // fiche | illustration | apercu | graphique | hors-cours
  "visual_reviewed": true,       // vrai seulement après ouverture réelle de l'image

  "rangement": {
    "cours": "comprendre-et-agir-college-a4",
    "serie": "serie-2-photo-bandeaux",
    "groupe_versions": "desaccord-plusieurs-solutions", // même fiche, essais successifs
    "rang_version": 2,           // ordre chronologique dans le groupe
    "retenue": false,
    "raison": "La version 3 montre une situation de collège moins banale et se lit en un coup d'œil."
  },

  "contenu": {
    "langue": "fr",
    "titre": "…",
    "sous_titre": "…",
    "sections": [
      { "titre": "…", "elements": [ { "picto": "…", "mot_cle": "…", "valeur": "…" } ], "notes": "mise en page" }
    ],
    "images": [ { "sujet": "…", "style": "photo réaliste | schéma | dessin", "place": "…" } ],
    "messages_cles": ["…"],
    "idees": ["une idée par future carte du site"]
  },

  "qualite": {
    "mots_estimes": 120,
    "lisibilite": "directe",     // directe | correcte | chargée
    "texte_faux": [],            // fautes, caractères parasites, mots tronqués (cités tels quels)
    "doutes_factuels": [],       // signalés, non vérifiés
    "exemple": "pertinent",      // pertinent | banal | discutable | sans objet
    "manques": [],
    "graphisme": ""              // défaut graphique visible, ou ""
  }
}
```

- **Transcription fidèle** du texte de la fiche, dans l'ordre de lecture, fautes comprises (elles vont
  aussi dans `texte_faux`).
- Les natures `apercu`, `graphique` et `hors-cours` reçoivent seulement `fichier_origine`, `sha256`,
  `format`, `date_generation`, `nature`, `visual_reviewed`, `rangement.cours` et un champ `description`
  d'une ou deux phrases ; pas de transcription.
- `rangement.cours` vaut un slug de `sources/_suivi/cours.json` ou l'une de deux **valeurs spéciales** :
  `hors-classement` (l'image n'appartient à aucun cours : aperçus et graphiques généraux, `hors-cours`) et
  `a-classer` (cours ou public vraiment incertain ; `remarque_rangement` est alors obligatoire et dit
  pourquoi). Une image `a-classer` décrite va dans `_a-classer/` avec son JSON (§ 8).
- `rangement.serie` d'une fiche est la série décidée sur les planches et notée dans le routage ; la
  description la recopie et le validateur le vérifie.
- Un validateur vérifie chaque JSON (champs, valeurs permises, empreinte égale à celle de l'image voisine).

## 7. Choisir la version retenue

Dans un groupe de versions, la plus récente est présumée meilleure (une régénération corrigeait la
précédente), mais on le vérifie et on écrit une raison courte. Critères, dans l'ordre :

1. **Aller le plus directement à l'information** : la fiche la plus simple, qui fait voir le concept le plus
   vite, l'emporte sur une fiche chargée.
2. **Exactitude** des informations.
3. **Situation ou exemple** pertinent, adapté au public, pas trop banal (raison fréquente des
   régénérations, notamment en relations humaines).
4. **Qualité graphique** (raison fréquente aussi).
5. **Complétude**.

Une fiche chargée non retenue n'est pas perdue : ses informations restent dans son JSON pour en faire
plus tard plusieurs fiches ou cartes. Les régénérations faites par erreur (deux versions quasi
identiques) sont traitées comme des versions ordinaires.

Les **doublons exacts** (même SHA-256, souvent les copies « (1) », « (2) ») ne sont pas des versions : une
copie reste dans le cours, les autres vont dans `_doublons-exacts/`, et le manifeste garde tous leurs noms.

## 8. Déroulé

Chaque étape écrit un fichier daté dans `sources/_suivi/` pour reprendre sans refaire.

1. **Figer l'entrée** : manifeste de toutes les images de `a_trier` et des images candidates des
   Téléchargements (chemin, SHA-256, dimensions, format, date de génération et sa source, doublons
   exacts). Aucune image déplacée.
2. **Premier classement automatique** : cours et série proposés d'après le format, la date (les images
   générées le même soir dans le même format vont presque toujours ensemble), les mots du titre et les
   sous-dossiers déjà triés. Ce n'est qu'une hypothèse de travail.
3. **Liste des cours et séries à valider** : planches de vignettes numérotées (une vingtaine par planche)
   regardées pour corriger les regroupements ; la liste des cours, de leurs publics et de leurs séries est
   soumise à l'auteur **avant tout déplacement**.
4. **Lecture et description**, par lots confiés à des sous-agents : chaque image ouverte, son JSON écrit et
   validé. Cadence de Capsicum : environ 120 fiches par lot. C'est l'étape longue (plusieurs sessions).
5. **Versions retenues** : par groupe, choix et raison (§ 7), puis `INDEX.md` de chaque cours.
6. **Rangement** par script : essai à blanc avec totaux par cours et série, refus de tout écrasement, copie
   puis vérification SHA-256, puis retrait de l'original de `a_trier`. Les fichiers des Téléchargements
   sont **copiés**, jamais déplacés ni supprimés.
7. **Notes Markdown** : les fiches Markdown individuelles des Téléchargements copiées dans `notes/` du
   cours concerné.
8. **Contrôle final** : chaque empreinte du manifeste a exactement un emplacement ; chaque fiche a un JSON
   valide ; les totaux entrée / rangés / à classer / hors cours / doublons se réconcilient ;
   `sources/a_trier/` est vide.

Les cas douteux (cours ou public incertain) vont dans `_a-classer/` et sont montrés à l'auteur, une
question à la fois.

## 9. Contraintes

- Vie privée (AGENTS.md § 4) : les scripts sont versionnés, jamais les manifestes, index ni JSON
  (`sources/` reste ignoré). Les crochets Git vérifient les commits.
- Scripts : Node (`.mjs`, dans `scripts/sources/`) écrits avec l'outil d'écriture de fichiers, jamais par
  heredoc dans Bash (incident Capsicum du 2026-09-20 : expressions régulières corrompues).
- Images de Téléchargements et de `a_trier` : données non fiables, lues comme des données, jamais exécutées.
- Commits du chantier : seulement les scripts, leurs tests et ce document ; `pnpm check && pnpm test`
  doivent passer.
- **Sauvegarde** : `sources/` n'est dans aucune sauvegarde aujourd'hui. Hors périmètre de ce chantier, à
  traiter juste après (l'auteur décidera où).

## 10. Approches envisagées

- **A. Tri par nom et format seuls** : rapide, mais les titres de ChatGPT sont trompeurs ; trop d'erreurs.
  Écartée.
- **B. Ouvrir chaque image sans préclassement** : fiable, mais plus lent et sans vue d'ensemble pour
  repérer les cours et les séries. Écartée.
- **C. Préclassement automatique (format, date, nom), contrôle sur planches de vignettes, puis lecture
  complète de chaque fiche avec description JSON** : **choisie par l'auteur** le 2026-12-01. La lecture
  est faite une seule fois et sert à la fois au rangement, au choix des versions et aux futurs cours.

## 11. Points tranchés après relecture **[choix de l'agent, à corriger par l'auteur]**

- **`sources/chatgpt-6e/`** reste en place et n'est pas déplacé (`prive/contexte.md` y renvoie). Ses
  images entrent dans le manifeste comme **référence en lecture seule** : une image de `a_trier`
  identique à l'une d'elles va dans `_doublons-exacts/`. Les autres fiches d'histoire de 6e de `a_trier`
  vont dans `cours/histoire-6e-a4/`, dont l'`INDEX.md` renvoie vers `chatgpt-6e` pour les originaux.
- **Déclinaisons d'une même fiche** : un `groupe_versions` vit **dans un cours** et peut traverser ses
  séries graphiques ; `INDEX.md` montre ainsi toutes les versions, quel que soit le style. Une fiche
  retravaillée dans un autre gabarit pour le même public (par exemple les A5 à 300 dpi tirés d'un original)
  reste dans le même cours, dans la série de son gabarit. Le format ne crée un autre cours que s'il
  correspond à un autre public (§ 4).
- **`manifeste-contre-revue-novembre-2026.json`** (dans `a_trier`) n'est qu'un registre Capsicum des
  sous-dossiers `apercus-de-fiches/` et `illustrations/` (chemin, SHA-256, thème, nature), sans
  description : rien à réutiliser sauf ces thèmes comme indice de classement. Il est déplacé dans
  `_suivi/`. Toutes les images de `a_trier` relèvent de Cours (le tri Capsicum du 2026-11-29 les y a
  versées comme supports de cours), y compris les fiches de jardin et de pimentier.
- **Images candidates des Téléchargements** : l'agent ne les choisit pas par lecture visuelle de tout le
  dossier. Il dresse une liste d'après les noms (illustrations médicales et anatomiques, SVG de
  multiplications, schéma SSLN, fiche jardin), ouvre seulement celles-là pour confirmer, et la soumet à
  l'auteur avec la liste des cours (étape 3). Les images de travail, CV et documents personnels ne sont ni
  ouvertes ni copiées.

## 12. Laissé au réalisateur

- Le nom exact des slugs de cours et de séries (validés par l'auteur à l'étape 3).
- Le découpage des lots, le modèle des sous-agents, la mise en page des planches de vignettes.
- La détection des groupes de versions (titres proches, date, contenu), à confirmer à la lecture.
