# Illustrer les leçons d’histoire et de géographie de 6e

Les 18 leçons de 6e totalisent 512 commandes `aGenerer`. Les deux leçons pilotes, « Les premiers humains » et « Vivre au Paléolithique », en comptent 35. Les commandes et les textes alternatifs déjà écrits dans les leçons définissent le contenu de chaque visuel.

Les photos et les reconstitutions sont générées avec l’outil d’images intégré, en paysage 4:3 et sans texte. Les étiquettes restent dans le YAML et sont recalées d’après l’image livrée. Une carte géographique doit conserver la forme et la position des lieux qu’elle enseigne.

À partir de six étiquettes, la fiche affiche des repères numérotés sur l’image et leur légende en dessous. Les noms restent en texte HTML lisible même sur téléphone.

Quatre fonds sont dessinés à partir des contours de [Natural Earth](https://www.naturalearthdata.com/downloads/50m-physical-vectors/) et de coordonnées géographiques. Il s’agit des villes du christianisme ancien, des quartiers durables dans le monde, des routes maritimes et des lieux étudiés en géographie. Les routes et les plages de peuplement sont schématiques. Les données cartographiques sont dans le [domaine public](https://www.naturalearthdata.com/about/terms-of-use/).

Chaque image retenue est vérifiée à l’œil, puis livrée en WebP de 1600 × 1200 px dans le dossier de sa leçon. Le YAML indique le crédit de l’outil d’images ou celui du fond cartographique. Un manifeste `images.json` par leçon conserve le chemin, le texte alternatif et le prompt réellement utilisé ou la source du fond de carte.

Chaque lot passe les contrôles du dépôt et une relecture des pages concernées à 390 et 1280 px. La publication sur GitHub Pages permet à l’auteur de relire les leçons en brouillon.
