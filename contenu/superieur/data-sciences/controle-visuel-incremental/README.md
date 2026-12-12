# Contrôler une présérie de rondelles avec l’équipe qualité

Cinquante rondelles usinées attendent le montage. Le plan exige une surface de contact lisse et fixe une hauteur maximale pour tout relief au bord du trou. Sur la rondelle n° 17, un trait brille près du trou. Peux-tu la laisser partir au montage ?

Garde la rondelle immobile et déplace seulement la lampe. Une bande brillante suit la lumière, mais un trait fin reste au même endroit sur le métal. Examine-le à la loupe. Pour observer une autre face, fixe d’abord la lampe, puis tourne la rondelle.

Sur la n° 17, la loupe ne suffit pas pour décider si le relief dépasse la tolérance. Isole la rondelle en attendant la mesure. Sur une autre pièce, tu pourras accepter un reflet si le bord est intact ou consigner une rayure si la strie entame une surface que le plan exige lisse.

À la relève, montre la zone à ton collègue. Indique ce que tu as observé sous deux éclairages, l’exigence du plan et la décision prise. Il pourra retrouver cet exemple pour examiner la rondelle suivante.

Le poste de vision aide l’équipe à retrouver ces précédents. Dans cet atelier de master, tu vas vérifier pourquoi il rapproche deux marques, corriger une suggestion et décider quand conserver la revue humaine. Le lot et les chiffres du TP sont fictifs. Il suffit de savoir calculer une distance entre deux points.

**English lab.** Extract the whole archive, open [the lab and worked answers](WORKSHOP.md), then open [the simulator](interface.html) and select English.

**Parcours.** Extrais toute l’archive. Lis le cas ci-dessous, puis ouvre [le TP et son corrigé](TP.md) et [le poste de contrôle simulé](interface.html) dans un navigateur. Les références scientifiques, les implémentations et les choix propres à ce scénario figurent dans [les sources commentées](SOURCES.md).

## Constituer les premiers exemples conformes

Le contrôleur dispose des premières pièces d’une nouvelle référence. Il peut vérifier leur conformité avec le plan et ses moyens de contrôle habituels. Il ignore encore quels défauts surviendront au cours de la production. Une bavure sur le bord du trou peut être visible dès la première série. Une rayure peut apparaître bien plus tard avec l’usure d’un outil.

La n° 17 reste à part pendant la mesure. Pour amorcer le contrôle, il choisit deux ou trois autres pièces vérifiées conformes et prend plusieurs vues de chacune. À chaque orientation, il immobilise la pièce pour photographier le bord sous les éclairages prévus au poste et conserve l’identité de chaque pièce. Ces quelques pièces permettent un **premier essai**. Vingt photos de la même rondelle décrivent sa diversité d’apparence, mais ne renseignent pas sur la dispersion d’usinage de vingt rondelles. On réserve donc d’autres pièces physiques et, plus tard, d’autres lots pour vérifier ce que le système généralise.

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
| Le bord présente une seconde rayure | Confirmer ou corriger le nom suggéré | La région enrichit la mémoire des défauts **étiquetés**. Le critère de conformité reste indépendant. |
| Sur P3, la loupe confirme la première strie interdite par le plan | Enregistrer le nom « rayure » | P3 devient le premier exemple nommé auquel P4 pourra être comparée. |
| Sur P5, le bord dépasse et sa hauteur reste à mesurer | Réserver à l’expertise | La décision figure au journal. Les deux mémoires gardent leurs références précédentes. |

La seconde recherche de voisins intervient **après** la localisation. On compare la région signalée aux régions de défaut déjà nommées. Une référence autorise une première suggestion avec un seul voisin. À mesure que les exemples s’accumulent, on peut comparer plusieurs voisins et pondérer leur vote par la distance. Si le voisin est trop loin, ou si des voisins proches portent des noms contradictoires, on demande un avis. Un amas de points proches peut suggérer une famille. Le k-NN calcule des voisinages ; un regroupement explicite et un nom validé par le métier sont deux opérations supplémentaires. Cette mémoire étiquetée et les gestes de révision sont l’extension pédagogique de PatchCore. [Recherche et vote des voisins](https://scikit-learn.org/stable/modules/neighbors.html)

Déplacer l’éclairage aide à distinguer un reflet d’une marque dans la matière. Le référent examine aussi le bord à la loupe et vérifie la finition prescrite avant de valider la région. Une photo peut porter à la fois un reflet acceptable et une rayure. Ajouter l’image entière au normal risquerait de faire disparaître les prochaines alertes de rayure. Pour une nouvelle révision de pièce, on prépare une mémoire associée à sa référence, on ajoute les vues conformes de la révision, puis on rejoue des cas connus. On peut ainsi vérifier qu’un ancien défaut reste visible là où il demeure interdit et retrouver l’état précédent si la correction élargit trop le normal.

Le TP suit cinq autres pièces de la présérie, de P1 à P5. Après P5, le résultat de mesure de la n° 17 arrive. Le relief de la n° 17 mesure 0,03 mm pour une limite de 0,05 mm sur le plan fictif. Les autres contrôles sont bons. La contrôleuse inscrit le résultat sur sa fiche et autorise son départ au montage. Cette décision concerne la n° 17. Dans le parcours du TP, P5 reste en attente de sa propre expertise.

## Le contrôleur règle l’autonomie

Au départ, le système montre les zones à examiner et l’équipe prend chaque décision. En comparant la carte, le cas voisin et la pièce en main, le contrôleur apprend aussi **quand l’outil se trompe**. Par exemple, un reflet peut déclencher une alerte, tandis qu’une rayure à peine visible peut lui échapper. L’équipe échantillonne des pièces passées sans alerte pour découvrir ces omissions. Elle examine les désaccords, corrige les références et choisit les situations où la suggestion devient assez fiable pour alléger la revue. Un changement de finition ou une remontée des erreurs justifie un retour au contrôle intégral. La confiance se construit sur des erreurs observées et corrigées. [Recommandations de conception pour l’interaction humain–IA](https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/)

## Que veut dire « en temps réel » au poste ?

Une annotation validée peut servir à la **prochaine recherche** dès que le nouveau vecteur devient interrogeable. Les poids du réseau restent fixes. En revanche, la prise de vue, l’extraction, la recherche et la mise à jour de l’index prennent du temps. Un index compact peut aussi être reconstruit en différé. Pour parler de contrôle à cadence réelle, on mesure le délai de bout en bout sur le matériel du poste et l’âge de la mémoire effectivement utilisée. Le convoyeur fournit ici des images successives ; la décision pédagogique porte sur l’apprentissage.

Dans un détecteur supervisé de type YOLO entraîné sur le catalogue de l’atelier, on apprend à localiser et nommer des catégories annotées. Cette approche est intéressante pour des défauts récurrents bien documentés. En début de moyenne série, l’atelier peut déjà décrire le normal alors qu’il manque encore des exemples de défauts. La comparaison par voisinage rend cet ordre d’arrivée des données exploitable. PatchCore est un repère historique publié à CVPR 2022. Le principe transférable est l’organisation des mémoires et du dialogue avec le métier. [Article YOLO](https://arxiv.org/abs/1506.02640) · [Article PatchCore](https://arxiv.org/abs/2106.08265)
