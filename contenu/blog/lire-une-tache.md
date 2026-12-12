---
titre: 'Que signifie cette tache sur mon piment ?'
date: 2026-12-12
extrait: >-
  Une application pourrait-elle aider un jardinier à comprendre ce qui arrive à sa plante ?
  Prenons une tache sur un piment et suivons les indices jusqu’au conseil.
categorie: article
etiquettes: [Vision par ordinateur, Jardin, Segmentation]
image: ./lire-une-tache/vignette.webp
imageEnTete: false
vignetteEntiere: true
auteur: Thibaut Deveraux
brouillon: false
---

Imaginons que nous voulions créer une application qui aide le jardinier à évaluer la santé d’une plante et à choisir quoi faire. Comme dans le guide de Brindilo, partons de ce qu’on observe sur un fruit, une feuille ou une tige. [Ouvrir Plant Doctor — Mon plant a un problème](https://brindilo.com/fr/guide/mon-plant-a-un-probleme/)

Une tache sombre sur un fruit peut avoir plusieurs causes. Où se trouve-t-elle ? Quel aspect a la peau à cet endroit ? Un **système expert** croiserait ces indices et s’appuierait sur les connaissances agronomiques pour proposer le diagnostic le plus plausible. S’il manque un indice pour départager deux causes, il pourrait indiquer au jardinier quoi regarder.

Prenons un seul exemple, celui du bout noir sur un piment.

![Un pédoncule vert et courbé relie le piment à la branche. À l’autre bout du fruit, la peau porte une plaque brune.](./lire-une-tache/couverture.webp)

Sur cette illustration de Brindilo, suivez du doigt le pédoncule, la petite tige verte qui tient le fruit à la branche. La plaque sombre est à l’autre bout, là où se trouvait la fleur. En gros plan, vous verriez mieux la peau abîmée. Pourriez-vous encore dire où elle se trouve ?

## Un modèle multi-têtes pour lire une seule photo

Je proposerais un **modèle à plusieurs têtes (multi-head)**. Une tête est la partie du modèle qui apprend à répondre à une question précise. Pour situer la tache et décrire son aspect, les deux têtes auraient besoin de regarder le même fruit. On peut leur épargner une bonne partie du travail en partageant la première lecture de la photo.

**DINO lirait la photo une seule fois.** Cet encodeur commun transforme l’image en une représentation numérique, appelée **embedding**. On garderait à la fois un résumé de l’image entière, qui donne le contexte, et une grille de descriptions locales. Chaque case de cette grille correspond à une petite zone de la photo.

![Architecture proposée. DINO encode une fois la photo. PMT délimite la plaque. Son rectangle indique où prélever le détail dans la grille DINO. Les têtes de position et d’aspect partagent le contexte et le détail. Le masque sert à mesurer.](./lire-une-tache/etages.svg)

**Délimiter la lésion avec PMT.** À partir de la grille de DINO, le segmenteur PMT dessinerait un **masque** sur la plaque brune. Imaginez que vous coloriez la tache jusqu’à son bord, sans déborder sur la peau verte. Le masque désigne les petits carrés de l’image, les pixels, qui appartiennent à cette lésion.

**Retrouver sa vignette.** Traçons le plus petit rectangle qui entoure le masque. Ce rectangle est la **boîte englobante** (bounding box, ou BBox). Ses coordonnées indiquent où prélever, dans la grille déjà calculée, les descriptions des cases couvertes par ce rectangle. En les regroupant, on obtient l’**embedding de détail** de cette vignette. Si une deuxième tache apparaît sur le fruit, son rectangle donnera un autre détail, tiré de la même grille.

Les deux têtes de classification reçoivent le **contexte du fruit**, le **détail de la vignette** et sa position dans l’image. Elles peuvent travailler en parallèle.

- **La tête de position** doit choisir entre « au bout, côté fleur » et « ailleurs ». Sur notre piment, le contexte permet de repérer le pédoncule et le rectangle désigne la plaque à l’autre extrémité. Si la photo coupe le pédoncule, l’application pourrait demander une vue du fruit entier.
- **La tête d’aspect** peut cocher plusieurs caractères pour la même vignette. Sur l’illustration, je cocherais « sombre » pour la couleur et « irrégulier » pour le bord. Pour cocher « peau ouverte », il faudrait voir les bords s’écarter. Si ce détail est trop petit dans la photo initiale, un gros plan apporterait de l’information.

**Un appel pour toute la photo.** Le téléphone pourrait envoyer l’image au service d’analyse et recevoir, dans la même réponse, le masque, la position et les caractères de chaque tache. Le service garderait les représentations de DINO en mémoire pendant cet appel. Il économiserait ainsi un nouvel encodage par vignette et par tête. Côté téléphone, on éviterait aussi les appels API successifs pour envoyer les découpes, attendre leurs descriptions et les rattacher au bon fruit.

## Des pixels aux dimensions du fruit

Reprenons le masque dessiné par PMT et traçons aussi la silhouette du fruit entier, sans le pédoncule. Imaginons que la tache contienne **240 pixels**, et la silhouette du fruit **4 800 pixels**. En divisant 240 par 4 800, on obtient **5 % de la silhouette sur cette vue**. Cela ne dit pas que 5 % de la peau est atteinte. Le dos du piment est caché et, si l’on tourne le fruit, la même plaque vue de biais paraît plus étroite.

Pour situer la plaque au bout du fruit, une photo d’ensemble suffit si les deux extrémités sont visibles. Pour suivre l’évolution de sa largeur en **millimètres** sur une peau bombée, il faudrait retrouver le relief et son échelle. J’envisagerais plusieurs solutions selon la précision utile et le matériel disponible.

- **Une caméra stéréo** verrait le fruit depuis deux objectifs dont on connaît l’écartement. Le décalage d’un même détail entre les deux vues permet de calculer sa distance.
- **Une autre caméra 3D**, par exemple à temps de vol, mesurerait les distances grâce au temps que met la lumière à revenir du fruit. Il faudrait vérifier qu’à cette distance le capteur distingue bien les bords de la petite plaque.
- **Avec une seule caméra**, on pourrait prendre plusieurs images en s’approchant et en se décalant légèrement. Un modèle de profondeur monoculaire comme Depth Anything pourrait estimer le relief de chaque vue. Pour passer d’un relief relatif à une mesure en millimètres, il resterait à faire correspondre les mêmes points d’une vue à l’autre et à établir l’échelle, par exemple grâce à un déplacement connu de la caméra.

Une fois le relief connu à l’échelle, on pourrait reporter le contour de la plaque sur la peau et en estimer la surface en millimètres carrés. Pour la comparer à toute la peau du piment, il faudrait aussi observer les faces cachées.

## Au bout ou sur le flanc ?

Sur le premier piment, c’est la combinaison de deux indices qui évoque une **pourriture apicale** : la plaque est sombre et elle se trouve à l’extrémité où poussait la fleur. Pour comprendre pourquoi le fruit reçoit trop peu de calcium pendant sa croissance, je regarderais aussi l’alimentation en eau et l’état des racines.

Imaginons que le pot soit équipé d’une sonde d’humidité. Pendant que le fruit grossissait, la sonde a enregistré plusieurs périodes où le terreau était sec à l’endroit de la mesure. L’application pourrait rapprocher ces relevés de la lésion visible sur la photo. C’est un exemple de **fusion de données de capteurs** : la caméra montre où la peau est abîmée, la sonde renseigne sur ce qui s’est passé dans le terreau. Ensemble, ces indices orienteraient le conseil vers un arrosage plus régulier pour les prochains fruits. [La pourriture apicale, fiche de l’Université de Floride (PDF)](https://ask.ifas.ufl.edu/publication/SS497.pdf)

![Sur le flanc d’un piment rouge et vert, une large plaque beige et ridée descend depuis l’épaule, près du pédoncule.](./lire-une-tache/flanc.webp)

Sur la photographie de Don Ferrin, cherchez le pédoncule. La plaque claire et ridée commence juste à côté, sur le flanc. Cet aspect évoque un **coup de soleil**. Sur mon plant, j’irais voir si cette face reçoit le soleil direct aux heures chaudes ou si une feuille lui fait encore de l’ombre. [Comparer les deux aspects dans Brindilo](https://brindilo.com/fr/guide/page/fruit-noir-au-bout/)

### La peau s’est-elle ouverte ?

![Deux jalapeños verts sur une planche. Sur celui du bas, de minces traits pâles courent côte à côte sur la peau.](./lire-une-tache/stries.webp)

Sur la photographie d’Auno3, regardez le jalapeño du bas. Plusieurs lignes claires suivent sa longueur. Elles évoquent des fissures superficielles déjà cicatrisées, ces **stries liégeuses** fréquentes chez les jalapeños. Sur le fruit en main, regardez si les traits restent secs et refermés. À elles seules, ces marques n’altèrent pas sa qualité.

![Près du pédoncule d’un piment rouge et vert, les deux bords de la peau s’écartent et laissent voir des graines claires.](./lire-une-tache/fente.webp)

Dans cette illustration générée par Brindilo, on voit des graines entre les deux bords rouges. Ici, la **fente est ouverte**. Une même étiquette « marque allongée » pourrait servir à la segmentation dans les deux exemples. Dans la liste de la tête d’aspect, on pourrait ici cocher « peau ouverte ». Pour chercher ce qui a pu faire éclater la peau, je demanderais si une forte pluie ou un arrosage abondant a suivi une période sèche. [Les fruits fendus dans Brindilo](https://brindilo.com/fr/guide/page/fruits-fendus/) · [Fentes et liège des jalapeños, Université du Maryland](https://extension.umd.edu/resource/cracking-vegetables)

## Et ailleurs sur le pimentier ?

Selon l’organe touché, je demanderais une autre vue, un souvenir du jardinier ou simplement un geste.

- **Feuille.** Le tissu jaunit entre des nervures encore vertes. Un manque de fer est une piste si les jeunes feuilles pâlissent en premier. Une photo du plant entier aiderait à voir si le jaune touche surtout les pousses du haut ou les vieilles feuilles du bas. [Feuilles jaunes](https://brindilo.com/fr/guide/page/feuilles-jaunes/)
- **Tige.** Une zone sombre apparaît au ras du terreau, là où se trouve le collet. Si le plant flétrit aussi, je soupçonnerais une pourriture du pied. La tige a-t-elle ramolli à cet endroit ? Le jardinier peut le vérifier au toucher. [Tige noire ou molle](https://brindilo.com/fr/guide/page/tige-noire-ou-molle/)
- **Fleur.** Des fleurs fanées jonchent le terreau. Pour savoir si le plant perd ses fleurs avant de produire un fruit, je photographierais le même rameau à quelques jours d’intervalle. Un petit fruit grossit-il à la place de la fleur ? Si les fleurs tombent entières, une chaleur forte ou un manque d’eau les jours précédents donneraient une piste. [Fleurs qui tombent](https://brindilo.com/fr/guide/page/fleurs-qui-tombent/)
- **Racines.** Sur la motte sortie du pot, des racines brunes côtoient des pointes claires. Le brun fait penser à une pourriture. Les racines brunes sont-elles fermes ou molles ? Un tissu qui se défait sous les doigts renforce ce soupçon. [Racines brunes](https://brindilo.com/fr/guide/page/racines-brunes/)

Voilà ce que j’attendrais d’un tel outil devant un pimentier : pouvoir suivre du doigt ce qu’il a repéré, comprendre sur quel détail repose sa suggestion et savoir quelle observation lui manque. « Montrez-moi la feuille sur le plant » est parfois une réponse plus utile qu’un nom de maladie affiché avec deux décimales de confiance.

**Crédits des illustrations.** La vignette panoramique de la liste du blog a été générée pour ce billet. Brindilo a fourni les deux illustrations générées, le piment de l’ouverture et le piment fendu. Le schéma pédagogique a été dessiné pour ce billet.

La photographie du coup de soleil est de Don Ferrin, Louisiana State University Agricultural Center, Bugwood.org. La version WebP provient de Brindilo. [Photographie originale](https://commons.wikimedia.org/wiki/File:5411486-PPT-Suncald_on_exposed_bell_pepper_fruit.jpg) · [Licence CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)

La photographie des jalapeños est d’Auno3, dans le domaine public. La version WebP provient de Brindilo. [Photographie originale](https://commons.wikimedia.org/wiki/File:JalapenoPeppers.JPG)
