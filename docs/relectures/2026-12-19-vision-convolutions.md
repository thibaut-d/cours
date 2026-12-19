# Relecture « Relire pour comprendre » — Comment un réseau convolutif lit-il une image ?

Date : 2026-12-19. Leçon pilote de la reprise des cours du supérieur demandée par l’auteur : situations mal
posées, sauts de sujet non expliqués, explications importantes absentes. Difficultés repérées à la relecture
éditoriale, pas observées chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **La question d’ouverture n’était jamais tranchée.** L’introduction demandait comment repérer un bord quand
   la fissure se déplace, mais aucune carte n’expliquait pourquoi un même petit filtre répond à ce problème. Le
   lecteur devait deviner l’idée centrale de la convolution, le partage des poids. Ajout d’une carte
   « partage des poids » (couche dense à 50 176 poids contre filtre à 9 poids), avec un schéma.
2. **La situation n’était pas posée.** « La photo gardée en pleine résolution » et « la fissure 7 »
   supposaient le parcours connu. L’introduction rappelle désormais le véhicule de voirie, la fiche 7 et la
   conclusion de la leçon précédente, puis ce que le lecteur sait déjà et saura faire.
3. **Saut d’image au milieu d’une carte.** La carte « tenseur d’image » passait sans transition de l’image en
   couleur à une autre image en gris. La grille en gris est maintenant présentée là où on s’en sert, dans la
   carte du noyau, comme un modèle du bord de la fissure.
4. **Le choix des poids [−1, 0, 1] n’était pas justifié.** La carte dit maintenant que ces poids calculent
   « droite moins gauche », nuls sur une zone uniforme, et qu’un vrai réseau les apprend.
5. **Le chapitre 2 empilait trois outils sans dire quel problème chacun résout.** L’introduction pose les deux
   problèmes (coût, portée) ; la carte du pas conclut sur le risque pour une fissure d’un pixel ; la raison
   d’être de ReLU (deux convolutions sans activation n’en font qu’une) passe du volet replié au texte visible.
6. **Le remplissage apparaissait dans une formule sans avoir été défini.** Il est expliqué dans le volet de la
   carte de caractéristiques.
7. **Pas de synthèse.** Nouvelle carte « couche de convolution » : image, 16 filtres, 16 cartes, ReLU, et le
   compte de 448 paramètres indépendant de la taille de l’image ; elle annonce la leçon suivante.

Trois questions ajoutées : la couche dense qui manque la fissure ailleurs, le compte de paramètres d’une
seconde couche (4 640), l’empilement sans activation. Mêmes changements dans la version anglaise.

## Illustrations ajoutées à la demande de l’auteur (2026-12-19)

L’auteur a demandé plus d’illustrations, y compris dans l’introduction, pour fixer les idées. Huit visuels
ajoutés, chacun regardé avant intégration :

- Générés par Codex : la camionnette de voirie et sa caméra en tête de leçon ; la fissure qui se déplace entre
  deux images et sa réponse qui se déplace d’autant (exemple de la carte « partage des poids ») ; la réponse d’un
  filtre de bord sur une vraie photo (exemple de la carte de caractéristiques) ; le pas en deux dimensions, 64
  puis 16 positions (exemple de la carte du pas) ; le champ réceptif sur une fourche (volet du champ réceptif) ;
  ce que reconnaissent les couches successives (exemple de la carte de synthèse).
- Dessinés en SVG, parce que les valeurs doivent être exactes : le remplissage, avec le faux bord −3 créé par le
  zéro ajouté, désormais expliqué dans le texte ; la courbe de ReLU.
