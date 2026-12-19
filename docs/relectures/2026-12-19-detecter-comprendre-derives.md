# Relecture « Relire pour comprendre » — Détecter et comprendre les dérives

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **Le rappel, mesure au cœur de la leçon, n’était défini nulle part avant le chapitre 4.** L’introduction
   donnait « 108 des 120, soit 90 % » sans nommer la mesure ; le mot « rappel » apparaissait en passant au
   chapitre 3. Le lecteur ne voyait donc pas pourquoi une baisse des alertes ne répond pas à la question posée.
   Nouvelle carte « rappel » au chapitre 1 (108 ÷ 120, différence avec le taux d’alerte, deux histoires
   possibles derrière une baisse d’alertes), avec un schéma et l’exemple de la rondelle fissurée qui part au bac.
2. **La situation supposait le parcours connu.** « L’atelier du premier cours » et « le classifieur A » n’étaient
   pas présentés. L’introduction nomme la leçon « Décider si on déploie un classifieur », rappelle ce que fait A,
   ce que coûte une fissure qui passe, puis définit la dérive et distingue d’emblée dérive des données et dérive
   de performance, ce qui annonce le fil de la leçon.
3. **Les deux dérives n’étaient jamais mises face à face.** La carte « dérive de performance » dit maintenant
   ce qui la sépare de la dérive des données du chapitre 2 (visible sans inspection ou seulement avec des pièces
   inspectées) ; une question de fin de chapitre le teste. La dérive de concept est nommée prudemment dans le volet.
4. **Pas de synthèse.** Nouvelle carte « diagnostic d’une dérive » : les cinq étapes de la semaine, la réponse
   à la question d’ouverture (autant de fissures, moins d’alertes à cause de la nuit, rappel de nuit à 66,7 %),
   les trois mesures à garder en routine et le lien vers « Décider quand et comment réentraîner ».
5. **Les introductions de chapitre ne disaient pas quel problème elles résolvent.** Chapitre 1 : interpréter le
   seul chiffre du tableau de bord. Chapitre 2 : vérifier que la ligne envoie les mêmes pièces avant de soupçonner
   le modèle. Chapitre 3 : le chapitre 2 explique les alertes, pas le rappel ; deux pièges annoncés (rapports en
   retard, choix des pièces), ce qui justifie la carte « délai de retour » en tête de chapitre. Chapitre 4 :
   l’estimation repose sur deux fissures. Chapitre 5 : les deux questions restantes.
6. **Raisons et transitions manquantes.** Pourquoi tirer au hasard (probabilité connue, identique pour toutes
   les pièces) ; pourquoi l’atelier retarde l’expédition (un rappel possible de 59 %) ; pourquoi le taux de nuit
   plus faible ne signifiait pas un modèle moins bon la semaine de référence (rappel de 90 % dans les deux
   horaires, 16 fausses alertes contre 182) ; fin du chapitre 2 qui dit pourquoi il faut maintenant regarder les
   pièces.
7. **Fait douteux corrigé.** « Les mille premières pièces du matin écarteraient toute la nuit » ne tenait pas :
   les 3 400 pièces de jour de la semaine actuelle sont réparties sur plusieurs jours, si bien que les mille
   premières pièces débordent probablement sur la première nuit. Reformulé en « seulement les pièces du lundi
   matin ».

Vérifications : bornes de l’intervalle (3 à 69) recalculées avec la loi hypergéométrique : P(X ≥ 2) = 2,8 % pour
3, P(X ≤ 2) = 2,6 % pour 69, 1,0 % et 2,4 % pour 2 et 70 ; ces valeurs sont ajoutées au volet. Deux questions
ajoutées (taux d’alerte remonté à 3 % et rappel ; deux dérives). Mêmes changements dans la version anglaise.

## Illustrations ajoutées

Neuf visuels nouveaux, chacun regardé avant intégration, et la photo d’ouverture réutilisée comme exemple de la
carte « rappel » :

- Générés par Codex : le poste caméra et le bac de sortie avec une rondelle fissurée sur le tas (illustration de
  la leçon) ; le lecteur de codes au bas de la goulotte (exemple du contrôle de collecte) ; une rondelle polie de
  jour et une rondelle mate de nuit (exemple de la dérive des données) ; le petit plateau d’alertes examiné face
  aux bacs jamais regardés (exemple du biais de sélection) ; la table de contrôle de nuit (exemple de la mesure de
  protection).
- Dessinés en SVG, parce que les valeurs doivent être exactes : le rappel de la semaine de référence (108 sur
  120, objectif 85 %) ; le tirage au hasard face aux pièces du lundi matin ; l’intervalle 3 à 69 et ses deux
  probabilités limites (volet de l’intervalle de confiance) ; les cinq étapes du diagnostic (carte de synthèse).

## Vérification indépendante

Faite par un agent distinct de celui qui a repris la leçon (AGENTS.md § 6 et § 6 bis). Calculs refaits :
bornes 3 et 69 de l’intervalle (P(X ≥ 2) = 2,8 % pour 3, P(X ≤ 2) = 2,6 % pour 69 ; 1,0 % et 2,4 % pour 2 et
70), rappels 100 ÷ 169 ≈ 59 %, 100 ÷ 103 ≈ 97 %, 100 ÷ 117 ≈ 85,5 %, 100 ÷ 118 ≈ 84,7 %, 100 ÷ 122 ≈ 82 %,
28 ÷ 42 ≈ 66,7 %, décomposition jour et nuit (90 + 182 = 272, 18 + 16 = 34, 72 + 28 = 100). Tout est juste.
Les neuf images nouvelles ont été regardées ; les schémas SVG sont exacts (85 % à sa place, 20 au bon endroit
entre 3 et 69).

Corrections, dans les deux langues :

1. **Capacité de contrôle et expédition retardée.** Le chapitre 3 annonçait 1 000 contrôles « avant
   expédition », puis le chapitre 4 en faisait 9 000 de plus. Le chapitre 3 dit maintenant « avant la date
   d’expédition prévue » ; le chapitre 4 dit que l’atelier repousse l’expédition et garde le lot le temps que les
   inspecteurs examinent les 9 000 pièces restantes. L’ajout est gardé : il explique pourquoi le contrôle complet
   du chapitre 5 devient possible.
2. **Lundi matin.** « Le lundi matin » n’écarte la nuit que si le matin appartient à l’équipe de jour, ce que la
   leçon ne dit pas (une équipe de nuit peut finir le lundi à 6 h). Remplacé par « l’équipe de jour du lundi »,
   vrai par définition, dans le volet, le titre et le texte de l’exemple ; libellé du schéma 05 changé en
   « Monday day shift only » et image régénérée ; `alt` mis à jour.
3. **Code gravé.** Gardé : le lecteur de codes du bac figurait déjà dans la carte « contrôle de collecte », et le
   code gravé explique comment ce lecteur identifie la pièce 814 sans passer par le modèle, ce qui fonde le
   contrôle par deux sources indépendantes. En anglais, « barcode scanner » devient « code scanner », comme dans
   l’exemple (le code est un code carré gravé, pas un code-barres).
4. **Objet qui change de nom.** L’introduction disait « la caméra laisse passer des fissures » ; c’est A qui
   décide, et la carte de synthèse reprend la question avec A. Corrigé en « A laisse passer des fissures »
   (« A is letting cracks through »).
5. Deux phrases nouvelles contenant « : » mises entre guillemets (sinon YAML les lisait comme un objet).

`pnpm valider` : zéro erreur pour cette leçon (avertissements de longueur de titre seulement).
