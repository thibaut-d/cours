# Relecture « Relire pour comprendre » — Les maths des réseaux de neurones

Date : 2026-12-22 (reprise des cours du supérieur, même série que vision-convolutions). Difficultés repérées à la
relecture éditoriale, pas observées chez un lecteur. Les corrections de la relecture du 2026-12-19 et du 2026-12-20
(référence de 2 mm/s, sens des nombres de X, poids de sortie, départ à 50 %) sont gardées telles quelles.

## Défauts trouvés, du plus grave au moins grave

1. **Le chapitre 4 calculait des dérivées sans dire pourquoi.** Le symbole ∂ apparaissait dans une formule sans
   définition, et l’idée qui donne son sens à toute la rétropropagation (le signe d’une dérivée dit dans quel sens
   tourner un réglage) n’arrivait qu’au chapitre 6, dans un volet replié. L’introduction du chapitre 4 nomme
   maintenant les neuf paramètres et la question à laquelle répondent les dérivées. Nouvelle carte « dérivée
   partielle » sur un cas qu’on peut tracer : L en fonction du seul poids v₁, pente −0,25 en v₁ = 2.
2. **Le moteur B n’était jamais présenté.** L’introduction ne parlait que du moteur A ; B, ses crêtes et les deux
   diagnostics apparaissaient d’un coup au chapitre 1. L’introduction pose désormais les deux moteurs, le seuil de
   60 %, le départ à 50 % qui laisse passer A, le plan de la leçon et ce que le lecteur saura faire. La première carte
   reçoit un exemple chiffré des deux moteurs.
3. **Notions utilisées avant d’être définies.** La carte « couche dense » appliquait la ReLU une carte avant sa
   définition (phrase réécrite, qui annonce la carte suivante). Vecteur et produit scalaire n’étaient jamais nommés
   (ajoutés aux cartes « matrice d’entrée » et « neurone artificiel »). Le taux d’apprentissage n’était défini que
   dans le volet replié (passé dans le texte visible, avec la raison de soustraire et le risque d’un pas trop grand).
   Le gradient comme vecteur des neuf dérivées n’avait pas de carte (nouvelle carte « gradient » en tête du
   chapitre 6).
4. **Chapitres sans problème posé.** Le chapitre 2 ne disait pas pourquoi il fallait un seul nombre entre 0 et 1 ;
   le chapitre 3 ne disait pas pourquoi une perte plutôt qu’un compte d’erreurs (un compte ne bouge pas entre 50 % et
   55 %) ; le chapitre 6 ne disait pas pourquoi vérifier une dérivée. Introductions complétées.
5. **Calcul sauté.** σ′(s) = p(1 − p) était donné sans démonstration ; la dérivation est ajoutée au volet de la
   règle de la chaîne, avec la courbe de σ′. Les trois pentes de la chaîne sont justifiées dans le texte visible.
6. **Explications restées repliées.** La raison d’être de la ReLU (sans elle, deux couches se ramènent à une) et le
   comportement de l’entropie croisée (nulle pour 100 %, sans limite vers 0 %) passent dans le texte visible.
7. **Pas de synthèse.** Nouvelle carte « boucle d’apprentissage » : propagation avant, perte, rétropropagation,
   mise à jour, puis recommencer ; le volet relie chaque étape à son chapitre et chiffre le pas suivant.

Calculs refaits (script de contrôle) : pertes initiales, différence centrée (0,70325 et 0,68325), les neuf dérivées
par différences finies, mise à jour, scores et probabilités après le pas (78,2 %, 39,5 %, L ≈ 0,374), et chaque
nombre ajouté (L(2,1) ≈ 0,66877, ΔL ≈ 0,0525 pour v₂ = 1,1, −ln 0,55 ≈ 0,598, σ′(2) ≈ 0,105).

Cinq questions ajoutées : moteur D et produit scalaire (chapitre 1), compter les erreurs contre la perte (3), ∂ et d
(4), η = 10 (6), deuxième pas (7). Un exercice sur la dérivée partielle. Mêmes changements dans la version anglaise.

## Illustrations ajoutées

Dix visuels, chacun regardé avant intégration :

- Générés par Codex, sans texte : neuf boutons dont un seul tourné (exemple de la carte « dérivée partielle ») ; un
  train d’engrenages (exemple de la règle de la chaîne) ; un sentier qui descend dans le brouillard (exemple de la
  descente de gradient) ; une étagère d’autres moteurs (exemple de la carte de décision, sur la validation).
- Dessinés en SVG (`schemas/`), parce que les valeurs doivent être exactes : les crêtes des moteurs A et B et leurs
  diagnostics ; L en fonction de v₁ avec sa tangente ; la courbe de σ′ ; le tableau des neuf dérivées ; un pas trop
  grand sur L = (θ − 1)² ; la boucle d’apprentissage.

L’illustration d’introduction (moteur A et ses deux courbes) est gardée : le texte d’introduction la décrit pas à pas.

## Point à trancher par l’auteur

Les crêtes de B (0 mm/s à gauche) et le lien entre défaut et côté qui vibre restent ceux de l’exemple fictif ;
la leçon ne prétend pas qu’ils décrivent une panne réelle.

## Vérification indépendante

Agent distinct de celui qui a fait la reprise, le 2026-12-22. Relecture éditoriale des deux langues, sans essai auprès
d’un lecteur.

Calculs refaits par un script indépendant (propagation avant, rétropropagation et différences centrées de pas 0,00001) :
les neuf dérivées concordent (W₁₁ −1, W₂₁ −0,5, W₁₂ 0, W₂₂ 0,5, b₁ −0,5, b₂ 0,25, v₁ −0,25, v₂ 0,5, c 0). Sont justes
aussi : 0,70325 et 0,68325 ; les nouveaux paramètres et les scores 1,28 et −0,425 ; 78,2 % et 39,5 % ; les pertes
0,245 et 0,503 et L ≈ 0,374 (ΔL ≈ −0,319) ; L(v₁ = 2,1) ≈ 0,66877 (baisse 0,02438) ; ΔL ≈ 0,0525 pour v₂ = 1,1 ;
−ln 0,55 ≈ 0,598 ; σ′(2) ≈ 0,105 ; L(v₁) de 1,41 à 0,41 sur [0, 4] ; p − y ≈ −0,218 au pas suivant. Les courbes des
schémas 20, 21 et 23 ont été contrôlées point par point dans le SVG (tangente de pente −0,25 passant par (2 ; 0,693),
σ′ en 0 et 2, parabole et points θ = 3, 2 et −2 aux hauteurs 4, 1 et 9).

Corrections faites, dans les deux langues :

1. Carte « différence centrée » : la ligne `motCle` était dupliquée, ce qui créait une carte vide sans image. Doublon
   retiré.
2. Schéma 22 : les étiquettes « W₁₁ = −1 », « v₂ = 0.5 »… se lisaient comme les valeurs des paramètres (W₁₁ vaut 1).
   Elles portent maintenant « ∂L/∂W₁₁ = −1 », etc. SVG redessiné, image reconvertie, `alt` mis à jour.
3. Démonstration de σ′ : le passage à e⁻ˢ/(1 + e⁻ˢ)² et l’identification de 1 − σ(s) étaient sautés. Ajout de la
   dérivée de 1/u avec u = 1 + e⁻ˢ, de la factorisation en deux facteurs et du calcul de 1 − σ(s).
4. Dérivée partielle : la formule ΔL/Δθ n’était qu’une approximation. Le volet précise que la dérivée partielle est la
   limite de ce rapport quand Δθ tend vers 0.
5. Carte « gradient » : « ne change pas L » était faux pour c (L bouge au second ordre). Remplacé par « ne change
   presque pas L, au premier ordre ».
6. Généralités sans source reformulées prudemment : « en pratique, on initialise le plus souvent un réseau avec de
   petites valeurs tirées au hasard » ; « des milliers et bien davantage dans les grands modèles » au lieu de
   « souvent des millions ».
7. Ordre des notions : le volet de « couche dense » nommait la ReLU avant sa carte ; il l’annonce désormais comme
   l’activation de la carte suivante.
8. Termes doubles : « boucle d’apprentissage (training loop) » ; `alt` du schéma 21 complété par les graduations de
   l’axe s.

Points vérifiés sans changement : le moteur B et ses crêtes sont présentés comme un exemple fictif (« Dans cet
atelier fictif ») ; les corrections du 18 au 20 décembre (référence de 2 mm/s, sens des nombres de X, poids de
sortie, départ à 50 %) sont présentes ; tutoiement en français ; l’exercice de la carte « dérivée partielle » est posé
avec consigne, indice et explication ; chaque question a sa réponse ; les quatre images Codex ne contiennent aucun
texte, aucun logo ni personne, et correspondent à leur `alt` ; les six schémas correspondent à leur `alt`.

`pnpm valider` : aucune erreur pour cette leçon (un avertissement de longueur de formule sur la règle de la chaîne,
inchangé). Les deux erreurs restantes concernent `metriques-ia`, vérifiée par une autre session.
