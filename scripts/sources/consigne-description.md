# Consigne : décrire des fiches visuelles

Tu décris des images de fiches de cours (produites avec ChatGPT). Pour chaque image de ton lot, tu l'ouvres, tu
la lis, et tu écris un fichier JSON qui dit ce qu'elle montre. Cette description sera la seule trace lisible de
la fiche : elle servira plus tard à ranger les fiches, choisir la meilleure version de chacune et fabriquer des
cartes pour un site de cours.

Public visé par le site : un lecteur dyslexique et, plus largement, tout lecteur visuel. Des cours très
visuels, très peu de texte, une idée à la fois. Une fiche qui fait voir le concept le plus vite vaut mieux
qu'une fiche chargée.

## Ce que tu reçois

- Une liste d'images (ou un fichier de lot) avec, pour chacune : son empreinte `sha256`, son chemin, son nom,
  son format, sa date de génération, et le cours proposé par le préclassement.
- Le cours proposé n'est qu'une hypothèse.

## Règles absolues

1. **Ouvre chaque image en taille réelle** avec ton outil de lecture d'images. Ne décide jamais d'après le nom
   du fichier, ni d'après la vignette, ni d'après les fiches voisines. `visual_reviewed` vaut `true` seulement
   si tu as réellement ouvert l'image.
2. **Ne déplace, ne renomme, ne modifie aucune image.** Tu n'écris que des fichiers JSON.
3. **Un fichier par image** : `sources/_suivi/descriptions/<sha256>.json` (nom = empreinte de l'image, 64
   caractères hexadécimaux minuscules, suivi de `.json`). Le champ `sha256` du JSON est identique. UTF-8, JSON
   valide uniquement : pas de commentaire, pas de virgule finale, pas de texte autour.
4. N'écris pas de description pour une image dont tu n'as pas l'empreinte dans ton lot.

## Deux formes de description

### Nature `fiche` ou `illustration` : forme complète

- `fiche` : une fiche de cours (texte et images organisés pour enseigner quelque chose).
- `illustration` : une image sans texte pédagogique (photo, dessin, scène) destinée à illustrer.

Tous les champs sont présents ; mets `""`, `[]` ou `null` quand il n'y a rien.

- `fichier_origine`, `chemin_origine`, `sha256` : recopie ceux de ton lot.
- `dimensions` : `[largeur, hauteur]` en pixels (entiers), ou `null` si tu ne les as pas.
- `format` : `A4-portrait`, `A5-portrait`, `16:9`, `carré`, `mobile` ou `autre` (recopie celui du lot).
- `date_generation` : `AAAA-MM-JJTHH:MM:SS` ou `null` ; `source_date` : `c2pa`, `tIME` ou `aucune` (recopie).
- `visual_reviewed` : `true`.
- `rangement.cours` : le cours auquel la fiche appartient vraiment, d'après ce que tu vois. `serie` : texte ou
  `null`. `groupe_versions` : mets `""` (le groupement est fait plus tard). `rang_version` : `null`.
  `retenue` : `false`. `raison` : `""`.
- `rangement.remarque_rangement` (facultatif, `""` par défaut) : si l'image te semble appartenir à un autre
  cours que celui proposé, mets ton meilleur jugement dans `rangement.cours` et explique en une phrase ici.
- `contenu` :
  - `langue` : `fr`, etc.
  - `titre`, `sous_titre` : transcription exacte.
  - `sections` : dans l'ordre de lecture ; chacune a `titre`, `elements` (`picto`, `mot_cle`, `valeur`) et
    `notes` (remarque de mise en page).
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

- `apercu` : planche regroupant plusieurs fiches ; `graphique` : schéma ou image sans texte à lire ;
  `hors-cours` : sans rapport avec un cours (capture d'écran, logo, test…).
- Seulement ces champs : `fichier_origine`, `sha256`, `format`, `date_generation`, `nature`,
  `visual_reviewed`, `rangement` (avec `cours`, et `remarque_rangement` si utile) et `description` : une ou
  deux phrases. Pas de transcription, pas de `contenu`, pas de `qualite`.

## Écrire en pratique

1. Ouvre l'image, lis-la en entier, puis écris le JSON.
2. Écris le fichier au bon nom dans `sources/_suivi/descriptions/`.
3. Une fois le lot fini, lance (depuis la racine du dépôt) :

```
node scripts/sources/valider-fiches.mjs --dossier sources/_suivi/descriptions --manifeste <manifeste-fourni-avec-ton-lot> --lot <fichier-du-lot>
```

4. Corrige chaque erreur signalée (et décris chaque image `MANQUANTE`), puis relance jusqu'à zéro erreur. Ne
   rends ta réponse qu'après.
5. Réponds par : le nombre de fichiers écrits, le résultat du validateur, et la liste des images qui te
   semblent appartenir à un autre cours que celui proposé (avec une phrase chacune).

## Exemple : une fiche

```json
{
  "fichier_origine": "Reformuler pour se comprendre.png",
  "chemin_origine": "sources/a_trier/Reformuler pour se comprendre.png",
  "sha256": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
  "dimensions": [1024, 1536],
  "format": "A4-portrait",
  "date_generation": "2026-11-20T22:40:43",
  "source_date": "c2pa",
  "nature": "fiche",
  "visual_reviewed": true,
  "rangement": {
    "cours": "comprendre-et-agir-college-a4",
    "serie": null,
    "groupe_versions": "",
    "rang_version": null,
    "retenue": false,
    "raison": "",
    "remarque_rangement": ""
  },
  "contenu": {
    "langue": "fr",
    "titre": "Reformuler pour se comprendre",
    "sous_titre": "Trois gestes simples",
    "sections": [
      {
        "titre": "1. Écouter",
        "elements": [{ "picto": "oreille", "mot_cle": "Écouter", "valeur": "Je laisse l'autre finir sa phrase" }],
        "notes": "bandeau bleu en haut, pictogramme à gauche"
      },
      {
        "titre": "2. Redire",
        "elements": [{ "picto": "bulle", "mot_cle": "Reformuler", "valeur": "Si j'ai bien compris, tu dis que..." }],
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
  "rangement": { "cours": "comprendre-et-agir-college-a4", "remarque_rangement": "" },
  "description": "Planche de six miniatures de fiches sur la communication. Aucune n'est lisible en détail."
}
```
