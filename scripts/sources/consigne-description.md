# Consigne : décrire des fiches visuelles

Tu décris des images de fiches de cours (produites avec ChatGPT). Pour chaque image de ton lot, tu l'ouvres, tu
la lis, et tu écris un fichier JSON qui dit ce qu'elle montre. Cette description sera la seule trace lisible de
la fiche : elle servira plus tard à ranger les fiches, choisir la meilleure version de chacune et fabriquer des
cartes pour un site de cours.

Public visé par le site : un lecteur dyslexique et, plus largement, tout lecteur visuel. Des cours très
visuels, très peu de texte, une idée à la fois. Une fiche qui fait voir le concept le plus vite vaut mieux
qu'une fiche chargée.

## Ce que tu reçois

- Un **fichier de lot** : une empreinte `sha256` par ligne.
- Le **manifeste** (JSON) : pour chaque empreinte, une entrée avec `chemin`, `nom`, `largeur`, `hauteur`,
  `format`, `dateGeneration`, `sourceDate`.
- Le **routage** `sources/_suivi/routage.json` : pour chaque empreinte, le cours proposé (une hypothèse) et,
  pour une fiche, sa série graphique (décidée en regardant les planches).
- La liste des cours permis : `sources/_suivi/cours.json` (tableau de slugs).

Pour chaque empreinte du lot, retrouve son entrée dans le manifeste et recopie **exactement** :

| Champ du JSON | Valeur du manifeste |
| --- | --- |
| `chemin_origine` (forme complète seulement) | `chemin` : chemin absolu, recopié du manifeste |
| `fichier_origine` | `nom` |
| `dimensions` (forme complète seulement) | `[largeur, hauteur]`, ou `null` si absentes |
| `format` | `format` |
| `date_generation` | `dateGeneration` (`null` si absente) |
| `source_date` (forme complète seulement) | `sourceDate` |

Le validateur compare ces champs au manifeste : une faute de recopie est signalée.

## Règles absolues

1. **Ouvre chaque image en taille réelle** avec ton outil de lecture d'images. Ne décide jamais d'après le nom
   du fichier, ni d'après la vignette, ni d'après les fiches voisines. `visual_reviewed` vaut `true` seulement
   si tu as réellement ouvert l'image.
2. **Ne déplace, ne renomme, ne modifie aucune image.** Tu n'écris que des fichiers JSON.
3. **Un fichier par image** : `sources/_suivi/descriptions/<sha256>.json` (nom = empreinte de l'image, 64
   caractères hexadécimaux minuscules, suivi de `.json`). Le champ `sha256` du JSON est identique. UTF-8, JSON
   valide uniquement : pas de commentaire, pas de virgule finale, pas de texte autour.
4. N'écris pas de description pour une image dont tu n'as pas l'empreinte dans ton lot.
5. Une image qui ne s'ouvre pas ou reste illisible : **n'écris aucun JSON** et cite-la dans ta réponse finale.
   Le validateur la signalera `MANQUANTE` : c'est attendu pour elle seulement.

## Choisir la nature

Parcours cette liste dans l'ordre et arrête-toi à la première réponse « oui » :

1. Planche ou montage de plusieurs fiches, comparaison avant/après, épreuve de contrôle d'impression
   → `apercu`.
2. Graphique de données (courbes, barres, `chart-*`) sans mise en page pour enseigner → `graphique`.
3. Image avec du texte destiné à enseigner (un titre et un contenu), même peu fourni → `fiche`.
4. Image avec un sujet mais sans texte pédagogique (photo, scène, visuel 3D décoratif, planche
   d'autocollants) → `illustration`.
5. Rien qui relève d'un cours (travail, personnel, sans rapport) → `hors-cours`.

Hésitation entre `fiche` et `illustration` : choisis `fiche`.

## Deux formes de description

### Natures `fiche` et `illustration` : forme complète

Tous les champs sont présents ; mets `""`, `[]` ou `null` quand il n'y a rien.

- `fichier_origine`, `chemin_origine`, `dimensions`, `format`, `date_generation`, `source_date` : recopiés du
  manifeste (tableau ci-dessus). `format` : `A4-portrait`, `A5-portrait`, `16:9`, `carré`, `mobile` ou
  `autre`. `date_generation` : `AAAA-MM-JJTHH:MM:SS` ou `null`. `source_date` : `c2pa`, `tIME` ou `aucune`.
- `sha256` : l'empreinte de l'image.
- `visual_reviewed` : `true`.
- `rangement.cours` : recopie le slug proposé par le routage, sauf s'il est clairement faux d'après ce que tu
  vois. Seuls les slugs de `sources/_suivi/cours.json` sont permis, ou deux valeurs spéciales :
  - `hors-classement` : l'image n'appartient à aucun cours ;
  - `a-classer` : le cours est **vraiment** incertain (même en regardant l'image, tu ne peux pas trancher) ;
    `remarque_rangement` est alors obligatoire et dit pourquoi en une phrase.
- `rangement.serie` : recopie exacte de la `serie` du routage pour cette empreinte (même règle que le cours : ne
  la change que si elle est clairement fausse, et explique-le dans `remarque_rangement`). Une fiche a toujours
  une série ; `null` est réservé aux illustrations (et aux fiches `a-classer` sans série au routage).
- `groupe_versions` : mets `""` (le groupement est fait plus tard). `rang_version` : `null`. `retenue` :
  `false`. `raison` : `""`.
- `rangement.remarque_rangement` (`""` par défaut, obligatoire pour `a-classer`) : si l'image te semble
  appartenir à un autre cours ou une autre série que ceux proposés, mets ton meilleur jugement dans
  `rangement.cours` (ou `serie`) et explique en une phrase ici.
- `contenu` :
  - `langue` : `fr`, etc.
  - `titre`, `sous_titre` : transcription exacte.
  - `sections` : dans l'ordre de lecture ; chacune a `titre`, `elements` et `notes`.
    - `picto` : le pictogramme ou petit dessin associé, décrit en un mot (`""` s'il n'y en a pas).
    - `mot_cle` : le mot ou la courte étiquette mise en avant.
    - `valeur` : le texte qui accompagne ce mot-clé.
    - `notes` : remarque de mise en page de la section (couleur, place, encadré).
  - `images` : `sujet`, `style` (`photo réaliste`, `schéma`, `dessin`…), `place`.
  - `messages_cles` : les idées à retenir, en peu de mots.
  - `idees` : **une idée par future carte de site mobile** (une carte = une idée, un geste, un exemple).
- **Transcription fidèle** : tout le texte visible, dans l'ordre de lecture, **fautes comprises** (orthographe,
  caractères parasites, mots tronqués). Ne corrige rien. Chaque faute est aussi recopiée telle quelle dans
  `qualite.texte_faux`.
- `qualite` :
  - `mots_estimes` : nombre approximatif de mots sur la fiche.
  - `lisibilite` : `directe` (le concept se voit en quelques secondes), `correcte`, ou `chargée` (trop de texte
    ou de blocs). La fiche la plus simple, qui montre le concept le plus vite, est la meilleure.
  - `texte_faux` : fautes et défauts de texte, cités tels quels.
  - `doutes_factuels` : affirmations qui te semblent fausses ou douteuses. **Signale-les sans les vérifier**
    (pas de recherche, pas de correction).
  - `exemple` : `pertinent` (situation adaptée au public, pas trop banale), `banal`, `discutable`, ou
    `sans objet`.
  - `manques` : ce qui manque à la fiche pour enseigner son sujet.
  - `graphisme` : défaut graphique visible (texte coupé, pictos illisibles, contraste faible…), sinon `""`.

### Natures courtes : `apercu`, `graphique`, `hors-cours`

- `rangement.cours` : le slug du routage ; pour un `hors-cours`, et pour un `apercu` ou `graphique` qui
  n'appartient à aucun cours en particulier, mets `hors-classement` ; si le cours est vraiment incertain,
  `a-classer` avec une `remarque_rangement`.
- Seulement ces champs : `fichier_origine`, `sha256`, `format`, `date_generation`, `nature`,
  `visual_reviewed`, `rangement` (avec `cours`, et `remarque_rangement` si utile) et `description` : une ou
  deux phrases. Pas de transcription, pas de `contenu`, pas de `qualite`.

## Écrire en pratique

1. Ouvre l'image, lis-la en entier, puis écris le JSON.
2. Écris le fichier au bon nom dans `sources/_suivi/descriptions/`.
3. Une fois le lot fini, lance (depuis la racine du dépôt) :

```
node scripts/sources/valider-fiches.mjs --dossier sources/_suivi/descriptions --manifeste <manifeste-fourni-avec-ton-lot> --cours sources/_suivi/cours.json --lot <fichier-du-lot>
```

4. Corrige chaque erreur signalée (et décris chaque image `MANQUANTE`, sauf celles que tu n'as pas pu ouvrir), puis relance jusqu'à zéro erreur. Ne
   rends ta réponse qu'après.
5. Réponds par : le nombre de fichiers écrits, le résultat du validateur, la liste des images illisibles, et la liste des images qui te
   semblent appartenir à un autre cours ou une autre série que ceux proposés, ou mises `a-classer` (avec une
   phrase chacune).

## Exemple : une fiche

```json
{
  "fichier_origine": "Reformuler pour se comprendre.png",
  "chemin_origine": "C:/code/cours/sources/a_trier/Reformuler pour se comprendre.png",
  "sha256": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
  "dimensions": [1024, 1536],
  "format": "A4-portrait",
  "date_generation": "2026-11-20T22:40:43",
  "source_date": "c2pa",
  "nature": "fiche",
  "visual_reviewed": true,
  "rangement": {
    "cours": "exemple-cours",
    "serie": "serie-1-bandeaux",
    "groupe_versions": "",
    "rang_version": null,
    "retenue": false,
    "raison": "",
    "remarque_rangement": ""
  },
  "contenu": {
    "langue": "fr",
    "titre": "Reformuler pour se comprendre",
    "sous_titre": "Deux gestes simples",
    "sections": [
      {
        "titre": "1. Écouter",
        "elements": [{ "picto": "oreille", "mot_cle": "Écouter", "valeur": "Je laisse l'autre finir sa phrase" }],
        "notes": "bandeau bleu en haut, pictogramme à gauche"
      },
      {
        "titre": "2. Redire",
        "elements": [{ "picto": "bulle", "mot_cle": "Reformullez", "valeur": "Si j'ai bien compris, tu dis que..." }],
        "notes": "encadré central"
      }
    ],
    "images": [{ "sujet": "deux élèves face à face dans une cour", "style": "photo réaliste", "place": "bandeau du bas" }],
    "messages_cles": ["Redire avec mes mots avant de répondre"],
    "idees": ["Laisser l'autre finir", "Commencer par « Si j'ai bien compris »"]
  },
  "qualite": {
    "mots_estimes": 60,
    "lisibilite": "directe",
    "texte_faux": ["Reformullez"],
    "doutes_factuels": [],
    "exemple": "pertinent",
    "manques": ["pas d'exemple de réponse"],
    "graphisme": ""
  }
}
```

## Exemple : un aperçu

```json
{
  "fichier_origine": "Planche de fiches.png",
  "sha256": "fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210",
  "format": "16:9",
  "date_generation": null,
  "nature": "apercu",
  "visual_reviewed": true,
  "rangement": { "cours": "exemple-cours", "remarque_rangement": "" },
  "description": "Planche de six miniatures de fiches sur la communication. Aucune n'est lisible en détail."
}
```
