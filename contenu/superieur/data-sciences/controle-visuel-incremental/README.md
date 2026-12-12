# Contrôler une présérie de rondelles avec l’équipe qualité

Cinquante rondelles attendent le montage. Sur la n° 17, une ligne brillante traverse la face plate où appuiera la tête de la vis. Le plan interdit les rayures visibles sur cette face de contact. Peux-tu laisser partir la rondelle ?

Garde la rondelle immobile et déplace seulement la lampe. La bande claire suit la lumière, mais une strie reste au même endroit sur le métal. À la loupe, tu vois un sillon à cet endroit. La contrôleuse identifie une rayure et écarte la n° 17 du montage.

Pour la relève, elle entoure la zone sur la photo et remplit la fiche : « N° 17, face de contact. Sillon visible à la loupe. Rayure interdite sur cette face. Pièce écartée. » Sa collègue pourra comparer une nouvelle marque à cet exemple.

Le poste de vision aide l’équipe à retrouver ces précédents. Dans cet atelier de master, tu vas vérifier pourquoi il rapproche deux marques, corriger une suggestion et décider quand conserver la revue humaine. Le lot et les chiffres du TP sont fictifs. Il suffit de savoir calculer une distance entre deux points.

**English lab.** Extract the whole archive, open [the lab and worked answers](WORKSHOP.md), then open [the simulator](interface.html) and select English.

**Parcours.** Extrais toute l’archive. Lis le cas ci-dessous, puis ouvre [le TP et son corrigé](TP.md) et [le poste de contrôle simulé](interface.html) dans un navigateur. Les références scientifiques, les implémentations et les choix propres à ce scénario figurent dans [les sources commentées](SOURCES.md).

## Constituer les premiers exemples conformes

Le contrôleur dispose des premières pièces d’une nouvelle référence. Il peut vérifier leur conformité avec le plan et ses moyens de contrôle habituels. La n° 17 porte déjà une rayure. Le contrôleur ignore quels autres défauts apparaîtront sur les prochaines pièces.

La n° 17, écartée du montage, reste disponible comme exemple de rayure. Pour amorcer la mémoire du normal, le contrôleur choisit deux ou trois autres pièces vérifiées conformes et prend plusieurs vues de chacune. À chaque orientation, il immobilise la pièce pour photographier le bord sous les éclairages prévus au poste et conserve l’identité de chaque pièce. Ces quelques pièces permettent un **premier essai**. Vingt photos de la même rondelle décrivent sa diversité d’apparence, mais ne renseignent pas sur la dispersion d’usinage de vingt rondelles. On réserve donc d’autres pièces physiques et, plus tard, d’autres lots pour vérifier ce que le système généralise.

## Ce que contient un patch

Sur la photo d’une rondelle, regarde la transition entre le fond sombre et le bord usiné. Une bavure ne change parfois que quelques pixels le long de ce contour. Une description globale de l’image peut diluer cette différence. PatchCore garde une grille de descriptions locales. Un réseau convolutif préentraîné, dont les poids restent fixes, calcule des cartes de caractéristiques intermédiaires. À chaque position, on agrège un voisinage de ces cartes. Des couches de résolutions différentes apportent texture et contexte. Leur alignement permet d’associer un vecteur, ou **descripteur**, à une région de la pièce. Deux vecteurs proches représentent des motifs que cet extracteur juge similaires. [Article de Roth et al.](https://arxiv.org/abs/2106.08265)

La mémoire du normal contient ces vecteurs. Elle grossirait vite si on gardait chaque vue presque identique. Un **coreset** conserve une sélection qui couvre l’espace des descripteurs. Imagine cent vues d’un bord mat et trois d’un chanfrein brillant. Garder des exemples éloignés de ceux déjà sélectionnés aide à représenter les deux apparences. Il reste essentiel de vérifier les images sources : un défaut admis parmi les références pourrait ensuite masquer le même défaut sur d’autres pièces. [Implémentation des auteurs](https://github.com/amazon-science/patchcore-inspection)

## De la distance à la carte d’anomalie

Pour chaque descripteur observé, on cherche son voisin le plus proche dans la mémoire conforme. Dans le TP, le score local est la distance euclidienne **s(q) = minₘ ‖q − m‖₂**. Un score élevé indique une apparence mal couverte par les références. On remet les scores à leur position dans la grille, puis on agrandit la carte aux dimensions de la photo. Une zone chaude invite à examiner cet endroit. Sa taille dépend de la résolution du réseau et de l’interpolation. Pour mesurer la largeur réelle d’une rayure, il faudrait une mesure géométrique étalonnée.

Sur la carte du cours, le maximum des distances locales sert de score de pièce. Le simulateur isole un seul patch par passage. Dans la publication, une pondération tient aussi compte du voisinage de la référence conforme la plus proche du patch le plus atypique. Un seuil choisi sur des pièces indépendantes transforme ce score en alerte. On peut signaler une bavure inconnue dès sa première apparition : le seul apprentissage requis jusque-là porte sur les aspects conformes. [Méthode et calcul du score image](https://arxiv.org/abs/2106.08265)

## Quelle mémoire modifier après l’examen ?

| Ce que constate le contrôleur | Geste dans l’interface | Ce qui change pour la pièce suivante |
| --- | --- | --- |
| L’éclat suit la lumière, le bord est intact et la finition respecte le plan | Valider le motif comme conforme | Le descripteur rejoint la mémoire du normal. Une vue proche aura une distance plus faible. |
| À P3, on revoit la rayure déjà constatée sur la n° 17 | Enregistrer le nom « rayure » | P3 devient le premier exemple nommé auquel P4 pourra être comparée. |
| Sur P4, la face de contact porte une seconde rayure | Confirmer ou corriger le nom suggéré | La région enrichit la mémoire des défauts **étiquetés**. Le critère de conformité reste indépendant. |
| Sur P5, le bord dépasse et sa hauteur reste à mesurer | Réserver à l’expertise | La décision figure au journal. Les deux mémoires gardent leurs références précédentes. |

La seconde recherche de voisins intervient **après** la localisation. On compare la région signalée aux régions de défaut déjà nommées. Une référence autorise une première suggestion avec un seul voisin. À mesure que les exemples s’accumulent, on peut comparer plusieurs voisins et pondérer leur vote par la distance. Si le voisin est trop loin, ou si des voisins proches portent des noms contradictoires, on demande un avis. Un amas de points proches peut suggérer une famille. Le k-NN calcule des voisinages ; un regroupement explicite et un nom validé par le métier sont deux opérations supplémentaires. Cette mémoire étiquetée et les gestes de révision sont l’extension pédagogique de PatchCore. [Recherche et vote des voisins](https://scikit-learn.org/stable/modules/neighbors.html)

Déplacer l’éclairage aide à distinguer un reflet d’une marque dans la matière. Le référent examine aussi le bord à la loupe et vérifie la finition prescrite avant de valider la région. Une photo peut porter à la fois un reflet acceptable et une rayure. Ajouter l’image entière au normal risquerait de faire disparaître les prochaines alertes de rayure. Pour une nouvelle révision de pièce, on prépare une mémoire associée à sa référence, on ajoute les vues conformes de la révision, puis on rejoue des cas connus. On peut ainsi vérifier qu’un ancien défaut reste visible là où il demeure interdit et retrouver l’état précédent si la correction élargit trop le normal.

Le poste travaille à blanc sur les photos de cinq rondelles. P1 à P5 désignent les passages. La n° 17 revient à P3 : sa fiche papier est déjà renseignée, mais aucun défaut nommé n’a été importé dans le poste. À P3, la contrôleuse enregistre donc sa première référence de rayure. À P4, une autre pièce porte un sillon semblable. À P5, le relief au bord du trou demande une mesure de hauteur. Seule P5 reste en attente.

## Le contrôleur règle l’autonomie

Au départ, le système montre les zones à examiner et l’équipe prend chaque décision. En comparant la carte, le cas voisin et la pièce en main, le contrôleur apprend aussi **quand l’outil se trompe**. Par exemple, un reflet peut déclencher une alerte, tandis qu’une rayure à peine visible peut lui échapper. L’équipe échantillonne des pièces passées sans alerte pour découvrir ces omissions. Elle examine les désaccords, corrige les références et choisit les situations où la suggestion devient assez fiable pour alléger la revue. Un changement de finition ou une remontée des erreurs justifie un retour au contrôle intégral. La confiance se construit sur des erreurs observées et corrigées. [Recommandations de conception pour l’interaction humain–IA](https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/)

## Que veut dire « en temps réel » au poste ?

Une annotation validée peut servir à la **prochaine recherche** dès que le nouveau vecteur devient interrogeable. Les poids du réseau restent fixes. En revanche, la prise de vue, l’extraction, la recherche et la mise à jour de l’index prennent du temps. Un index compact peut aussi être reconstruit en différé. Pour parler de contrôle à cadence réelle, on mesure le délai de bout en bout sur le matériel du poste et l’âge de la mémoire effectivement utilisée. Le convoyeur fournit ici des images successives ; la décision pédagogique porte sur l’apprentissage.

Dans un détecteur supervisé de type YOLO entraîné sur le catalogue de l’atelier, on apprend à localiser et nommer des catégories annotées. Cette approche est intéressante pour des défauts récurrents bien documentés. En début de moyenne série, l’atelier peut déjà décrire le normal alors qu’il manque encore des exemples de défauts. La comparaison par voisinage rend cet ordre d’arrivée des données exploitable. PatchCore est un repère historique publié à CVPR 2022. Le principe transférable est l’organisation des mémoires et du dialogue avec le métier. [Article YOLO](https://arxiv.org/abs/1506.02640) · [Article PatchCore](https://arxiv.org/abs/2106.08265)
