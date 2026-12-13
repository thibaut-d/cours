---
titre: 'Vision par ordinateur à plusieurs étages : de la segmentation au diagnostic'
date: '2026-12-13T12:00:02+01:00'
extrait: >-
  Une architecture proposée pour le diagnostic des plantes.
  DINO encode la photo, PMT délimite la lésion, puis deux têtes combinent le détail et le contexte pour la situer et la décrire.
  Les indices visuels sont ensuite croisés avec les relevés d’une sonde d’humidité.
categorie: article
etiquettes: [Vision par ordinateur, Jardin, Segmentation]
image: ./lire-une-tache/vignette.webp
imageEnTete: false
vignetteEntiere: true
auteur: Thibaut Deveraux
brouillon: false
---

Imaginons que nous voulions créer une application qui analyse la santé des plantes et conseille le jardinier en fonction de ce qu’elle observe. Comme dans [Plant Doctor, le guide de Brindilo](https://brindilo.com/fr/guide/mon-plant-a-un-probleme/), partons de ce que le jardinier voit sur un fruit, une feuille ou une tige.

Une tache sombre sur un fruit peut avoir plusieurs causes. Où se trouve-t-elle ? Quel aspect a la peau à cet endroit ? Un **système expert** croiserait ces indices et s’appuierait sur les connaissances agronomiques pour proposer le diagnostic le plus plausible. S’il manque un indice pour départager deux causes, il pourrait indiquer au jardinier quoi regarder.

Prenons ce piment. Son bout noircit. Est-ce que je dois changer ma façon d’arroser ?

![Un pédoncule vert et courbé relie le piment à la branche. À l’autre bout du fruit, la peau porte une plaque brune.](./lire-une-tache/couverture.webp)

Sur cette illustration générée par Brindilo, repérez le pédoncule, la petite tige verte qui tient le fruit à la branche. La plaque sombre est à l’autre bout, là où se trouvait la fleur. Sa couleur et sa position évoquent une **pourriture apicale**.

Dans ce cas, le bout du fruit reçoit trop peu de calcium pendant sa croissance, même quand la terre en contient assez. Le calcium voyage avec l’eau que les racines absorbent. Je chercherais donc d’abord à savoir si le terreau a souvent séché pendant que le piment grossissait. [La pourriture apicale, Université de Floride (PDF)](https://ask.ifas.ufl.edu/publication/SS497.pdf)

Maintenant, cachez le reste du piment avec la main. Vous voyez toujours la plaque. Comment savoir si elle est au bout du fruit ou sur le flanc ? C’est l’indice qu’on risque de perdre en envoyant seulement un gros plan à l’application.

## Comment analyser plusieurs taches en une seule lecture ?

Pour chaque tache, je voudrais pouvoir montrer son contour, dire où elle se trouve et décrire sa surface. Je proposerais un **modèle à plusieurs têtes (multi-head)**. Chaque tête apprend à répondre à une de ces questions. Toutes partagent une première lecture de la photo.

**DINO lirait la photo une seule fois.** Cet encodeur commun transforme l’image en une représentation numérique, appelée **embedding**. On garderait à la fois un résumé de l’image entière, qui donne le contexte, et une grille de descriptions locales. Chaque case de cette grille correspond à une petite zone de la photo.

**Délimiter la lésion avec PMT.** Imaginez que vous coloriez la plaque brune jusqu’à son bord et que vous donniez à cette zone l’étiquette « lésion ». C’est le travail de **segmentation** que je confierais à PMT. À partir de la grille de DINO, il produirait un **masque** qui indique quels pixels de la photo appartiennent à cette lésion.

**Retrouver sa vignette.** Traçons le plus petit rectangle qui entoure le masque. Ce rectangle est la **boîte englobante** (bounding box, ou BBox). Ses coordonnées indiquent où prélever, dans la grille déjà calculée, les descriptions des cases couvertes par ce rectangle. En les regroupant, on obtient l’**embedding de détail** de cette vignette. Si une deuxième tache apparaît sur le fruit, son rectangle donnera un autre détail, tiré de la même grille.

Le rectangle contient aussi un peu de peau verte. Pour mesurer la tache, on gardera donc le masque. Pour la décrire, on peut déjà faire travailler deux **classifieurs** en parallèle. Chacun choisirait dans sa propre liste de réponses à partir du contexte, du détail et de la position du rectangle dans la photo.

- **La tête de position** doit choisir entre « au bout, côté fleur » et « ailleurs ». Sur notre piment, le contexte permet de repérer le pédoncule et le rectangle désigne la plaque à l’autre extrémité. Si la photo coupe le pédoncule, l’application pourrait demander une vue du fruit entier.
- **La tête d’aspect** peut cocher plusieurs caractères pour la même vignette. Sur l’illustration, je cocherais « sombre » pour la couleur et « irrégulier » pour le bord. Pour cocher « peau ouverte », il faudrait voir les bords s’écarter. Si ce détail est trop petit dans la photo initiale, un gros plan apporterait de l’information.

![Schéma de l’architecture proposée. DINO lit la photo une fois. Le masque de PMT donne le rectangle de la lésion, ou BBox. Les cases de la grille DINO dans ce rectangle fournissent le détail. Les deux têtes le croisent avec le contexte de l’image entière pour situer la plaque au bout du fruit et décrire sa couleur sombre et son bord irrégulier.](./lire-une-tache/etages.svg)

**Un appel pour toute la photo.** Le service d’analyse garderait la grille et le résumé de DINO en mémoire le temps de traiter toutes les taches. On économiserait ainsi le calcul d’un nouvel embedding pour chaque découpe. En regroupant ces étapes côté serveur, on économiserait aussi des échanges avec le téléphone. Un seul appel à l’API du service suffirait pour envoyer la photo et recevoir, pour chaque tache, son masque, sa position et son aspect.

Il y a une limite à cette économie. Si les deux bords d’une fente tiennent dans une seule case de la grille, le détail qui permettrait de les distinguer risque d’avoir disparu. Agrandir la vignette à l’écran ne le fera pas réapparaître. Voilà pourquoi je voudrais pouvoir demander **une deuxième photo, prise de plus près**, tout en gardant la première pour situer la lésion.

## Que mesure-t-on avec le contour de la tache ?

Le masque de la lésion permet de compter les pixels qu’elle occupe. Pour savoir quelle part du fruit elle représente à l’image, il faut un deuxième masque, celui du piment entier, sans le pédoncule.

Imaginons que la tache occupe **240 pixels** sur les **4 800 pixels** de la silhouette. En divisant 240 par 4 800, on obtient **5 % de la silhouette sur cette vue**. Cela ne dit pas que 5 % de la peau est atteinte. Le dos du piment est caché et, si l’on tourne le fruit, la même plaque vue de biais paraît plus étroite.

Pour situer la plaque au bout du fruit, une photo d’ensemble suffit si les deux extrémités sont visibles. Pour suivre l’évolution de sa largeur en **millimètres** sur une peau bombée, il faudrait retrouver le relief et son échelle. J’envisagerais plusieurs solutions selon la précision utile et le matériel disponible.

- **Une caméra stéréo** verrait le fruit depuis deux objectifs dont on connaît l’écartement. Le décalage d’un même détail entre les deux vues permet de calculer sa distance.
- **Une autre caméra 3D**, par exemple à temps de vol, mesurerait les distances grâce au temps que met la lumière à revenir du fruit. Il faudrait vérifier qu’à cette distance le capteur distingue bien les bords de la petite plaque.
- **Avec une seule caméra**, on pourrait prendre plusieurs images en s’approchant et en se décalant légèrement. Un modèle de profondeur monoculaire comme Depth Anything pourrait estimer le relief de chaque vue. Pour passer d’un relief relatif à une mesure en millimètres, il resterait à faire correspondre les mêmes points d’une vue à l’autre et à établir l’échelle, par exemple grâce à un déplacement connu de la caméra.

Une fois le relief connu à l’échelle, on pourrait reporter le contour de la plaque sur la peau et en estimer la surface en millimètres carrés. Pour la comparer à toute la peau du piment, il faudrait aussi observer les faces cachées.

## Faut-il changer l’arrosage ?

Revenons à mon piment. Même si je connais la surface de la plaque au millimètre carré près, j’ignore encore si le plant a manqué d’eau. Je pourrais demander au jardinier comment il a arrosé. Mais s’il me dit « tous les matins », est-ce que je sais jusqu’à quelle heure le terreau est resté humide ?

Imaginons qu’une sonde d’humidité placée près des racines ait relevé plusieurs épisodes de sécheresse à cet endroit pendant la croissance du fruit. En rapprochant ces relevés de la photo, l’application ferait de la **fusion de données de capteurs**. La caméra situe la lésion sur le fruit. La sonde indique quand le terreau a séché.

Si le reste de la motte sèche aussi entre deux arrosages, je chercherais à maintenir une humidité plus régulière pour les prochains fruits. Si la motte reste humide et que le plant flétrit, je regarderais d’abord l’état des racines. Des racines abîmées peuvent avoir du mal à absorber l’eau disponible.

### Et si la plaque était sur le flanc ?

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
- **Racines.** Sur la motte sortie du pot, des racines brunes côtoient des pointes claires. Des racines brunes peuvent être saines. Sont-elles encore fermes ? Si elles sont molles et se défont sous les doigts, je soupçonnerais une pourriture. [Racines brunes](https://brindilo.com/fr/guide/page/racines-brunes/)

Voilà ce que j’attendrais d’un tel outil devant un pimentier. Je voudrais pouvoir suivre du doigt ce qu’il a repéré, comprendre sur quel détail repose sa suggestion et savoir quelle observation lui manque. Si je lui envoie seulement un gros plan de la tache, « Montrez-moi le piment entier, avec son pédoncule » me serait plus utile qu’un nom de maladie affiché avec deux décimales de confiance.

**Crédits des illustrations.** La vignette panoramique de la liste du blog a été générée pour ce billet. Brindilo a fourni les deux illustrations générées, le piment de l’ouverture et le piment fendu. Le schéma pédagogique a été dessiné pour ce billet.

La photographie du coup de soleil est de Don Ferrin, Louisiana State University Agricultural Center, Bugwood.org. La version WebP provient de Brindilo. [Photographie originale](https://commons.wikimedia.org/wiki/File:5411486-PPT-Suncald_on_exposed_bell_pepper_fruit.jpg) · [Licence CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)

La photographie des jalapeños est d’Auno3, dans le domaine public. La version WebP provient de Brindilo. [Photographie originale](https://commons.wikimedia.org/wiki/File:JalapenoPeppers.JPG)
