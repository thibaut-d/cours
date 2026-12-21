# Parcours robotique : références vérifiées et comparaison avec les cours reconnus

22 décembre 2026. Demande de l’auteur : vérifier les références, chercher de meilleures explications et repérer les
oublis. Trois relectures distinctes, puis contrôle des erreurs signalées. L’auteur a retenu le même jour les 14 cartes de
priorité 1 et les dix reprises. Suivi : [plan du parcours](../../todo/2026-12-19-parcours-robotique-intelligente.md).

Beaucoup de pages ont été lues à travers un outil qui les résume. Rouvrir la source avant d’écrire une carte. Les
calculs marqués « à refaire » doivent passer par un script avant publication.

## Références

| Point | Résultat |
| --- | --- |
| Convention de Denavit-Hartenberg (cours 8) | Lynch et Park, annexe C : convention modifiée, lu. Craig : modifiée, par source secondaire. Siciliano : classique, livre non ouvert. |
| « Dextrous workspace » (cours 8) | Terme et définition concordants dans des sources secondaires ; livre de Craig non ouvert. |
| Annexes L, M, N de l’ISO 10218-2:2025 (cours 13) | Confirmées par le sommaire officiel du DIN : L normative, M et N informatives. |
| Cases inconnues d’Octomap (cours 12) | Lu dans le code de FCL et de MoveIt : une case jamais vue ne bloque pas le trajet. Bullet non examiné. |
| Normes du cours 22 | Objet et édition confirmés pour la plupart ; texte détaillé payant, non lu. |
| Articles du cours 21 | Rien de contredit ; Colgate et Schenkel, Whitney 1982, Nguyen, Hogan, Raibert et Craig, Ott 2010 lus en résumé seulement. |

Restent sans comparaison détaillée : ISO 9283, Kritzinger, une partie des sources des cours 4, 5, 14 et 15.

Erreurs corrigées : zéro du contrôleur et axes de vis (cours 8, calcul refait) ; `tool0` confondu avec le point outil
(cours 1 et 16) ; singularité et mouvement articulaire (cours 10) ; mémoire de la RTX PRO 6000 (cours 18) ; liens morts
ou déplacés.

## Oublis

### Priorité 1 : un entretien peut buter dessus

| Notion | Place proposée | Cartes | Source de départ |
| --- | --- | --- | --- |
| Machine à états et arbre de comportement, nommés mais jamais expliqués | Cours 16, nouveau chapitre « Décider quoi faire ensuite » | 3 | [BehaviorTree.CPP](https://www.behaviortree.dev/docs/learn-the-basics/BT_basics), [MIT, chap. clutter](https://manipulation.csail.mit.edu/clutter.html) |
| Statique : τ = Jᵀ·F, ellipse de force, torseur d’effort | Cours 21, avant l’impédance | 3 | [Modern Robotics 5.2](https://modernrobotics.northwestern.edu/nu-gm-book-resource/5-2-statics-of-open-chains/), [3.4](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-4-wrenches/) |
| Mesurer le point outil, puis étalonner le bras | Cours 8, après le point outil oublié | 2 | Manuel de constructeur à trouver ; Khalil et Dombre, chap. 11 |
| États de la machine et modes de marche (PackML) | Cours 22, avant le mode dégradé | 2 | [OPC 30050](https://reference.opcfoundation.org/specs/OPC-30050/6.3.8), [OMAC](https://www.omac.org/packml) |
| Mode manuel à vitesse réduite et mode automatique | Cours 13, près des catégories d’arrêt | 1 | [INRS](https://www.inrs.fr/risques/robots-collaboratifs/mesures-prevention-fonctionnement-collaboratif.html) ; [DGUV 209-074](https://publikationen.dguv.de/widgets/pdf/download/article/3150) pour les modes T1 et T2 |
| Raccordement des points de passage (blending) | Cours 10, après le profil en S | 1 | [Pilz dans MoveIt](https://moveit.picknik.ai/main/doc/how_to_guides/pilz_industrial_motion_planner/pilz_industrial_motion_planner.html) |
| Filtre de Bayes, et prédiction du filtre de Kalman | Cours 15, avant l’EKF | 2 | [Bonn](https://www.ipb.uni-bonn.de/online-training-robotics/index.html), [bzarg](https://www.bzarg.com/p/how-a-kalman-filter-works-in-pictures/) |

Total : 14 cartes, sans nouveau cours.

### Priorité 2 : utile

- Commande dans l’espace opérationnel, cours 21, 2 cartes.
- Chemin global (A*) et contrôleur local de la base, cours 15, 2 cartes.
- Valeur, avantage et critique (PPO), cours 20, 1 carte et un renvoi vers l’atlas des réseaux.
- Modèle inverse sous contraintes, cours 10, 1 carte.
- Consignation avant maintenance, cours 22, 1 carte ; source dédiée à trouver.
- Exécuteurs et groupes de rappels ROS 2, cours 16, 1 carte.
- Asservissement visuel, cours 14, 1 carte.
- Champs de potentiel et minimum local, cours 12, 1 carte.
- LeRobot, et état de l’art de 2026, cours 20, 2 cartes.
- Commande prédictive (MPC), courbe couple-vitesse, base et bras coordonnés, tâches et mouvements (TAMP), flotte et
  VDA 5050 : 1 carte chacun, seulement si le parcours s’étend.

### Écarté

Marche et robots sous-actionnés, chaînes fermées, Paden-Kahan, graphes de facteurs, robots souples : aucun usage dans la
cellule du fil rouge.

## Meilleures explications

Sans ajouter de carte, par ordre d’utilité :

1. **Manipulabilité (cours 10)** : montrer l’ellipse de vitesses qui s’aplatit, au lieu d’une courbe.
   [Modern Robotics 5.4](https://modernrobotics.northwestern.edu/nu-gm-book-resource/5-4-manipulability/).
2. **Produit d’exponentielles (cours 8)** : bouger la dernière articulation d’abord ; les axes précédents n’ont pas encore
   bougé. [Modern Robotics 4.1.1](https://modernrobotics.northwestern.edu/nu-gm-book-resource/4-1-1-product-of-exponentials-formula-in-the-space-frame/).
3. **Demi-angle des quaternions (cours 4)** : deux produits, chacun apporte la moitié de l’angle (0°, 45°, 90°).
4. **AMCL (cours 15)** : trois vignettes, avec des poteaux identiques et des paquets de particules qui disparaissent.
5. **Vitesse et séparation (cours 13)** : chiffrer la distance pour deux vitesses du bras ; calcul à refaire.
   [NIST IR 7851](https://nvlpubs.nist.gov/nistpubs/ir/2012/NIST.IR.7851.pdf).
6. **Matrice d’inertie (cours 21)** : la masse ressentie quand on secoue le bout du bras ; calcul à refaire.
   [Modern Robotics 8.1.3](https://modernrobotics.northwestern.edu/nu-gm-book-resource/8-1-3-understanding-the-mass-matrix/).
7. **Détection de prises (cours 14)** : dire d’où vient le score (normales opposées, puis collision).
8. **Exponentielle d’une rotation (cours 5)** : même équation que ẋ = a·x.
   [Modern Robotics 3.2.3](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-2-3-exponential-coordinates-of-rotation-part-1-of-2/).
9. **Espace des configurations (cours 12)** : deux angles forment un tore, dont le carré est une carte découpée.
10. **Niveau de performance (cours 13)** : dérouler un exemple complet du graphe.

À garder tel quel : les cartes de panne, les calculs d’erreur et d’incertitude, le chapitre d’évaluation du cours 20 et
la passivité du cours 21. Les relecteurs les jugent au niveau des cours consultés, ou plus clairs.
