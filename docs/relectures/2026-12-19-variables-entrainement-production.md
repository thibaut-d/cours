# Relecture « Relire pour comprendre » — Produire les mêmes variables à l’entraînement et en production

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **La situation n’était pas posée.** L’introduction parlait du « service de 8 h », du « programme
   d’entraînement », de « l’essai de juin » et d’une alerte sans dire ce qu’étaient le site, les capteurs, la
   passerelle, le modèle ni la décision du matin. Elle présente maintenant la centaine de pompes, les relevés
   toutes les dix minutes, la passerelle, le service qui interroge le modèle à 8 h, le programme d’entraînement,
   le résultat de juin (objectif de 80 % non atteint, d’après la leçon précédente) et l’essai en parallèle,
   défini dès ce moment (il ne l’était qu’à la dernière carte).
2. **L’enjeu de l’écart restait implicite.** Rien ne disait pourquoi un écart entre entraînement et production
   est grave au-delà de l’alerte de P17. La carte « écart entre entraînement et production » explique dans le
   texte visible que tout ce que l’on mesure sur les archives vaut pour les valeurs du calcul historique, et que
   le modèle reçoit le matin des valeurs jamais testées ; un exemple et une question le fixent.
3. **Le chapitre 3 changeait de sujet sans dire pourquoi.** Après la correction du zéro, un message en double
   surgissait, puis un contrat. L’introduction dit désormais que la correction à la main ne protège pas du
   prochain écart ; la carte du doublon définit le message et son identifiant, et dit qu’un programme qui compte
   les messages diverge de celui qui compte les mesures ; la carte du contrat explique pourquoi écrire la règle
   et définit le contrat de variable, qui n’était jamais nommé.
4. **Le chapitre 4 introduisait le magasin de variables sans le problème qu’il résout.** Le délai de trois
   secondes n’apparaissait qu’à la dernière carte. Il est posé dans l’introduction du chapitre, avec la raison
   du calcul anticipé et le risque qu’il crée (lire une ligne pas encore à jour).
5. **La couverture minimale arrivait sans transition.** La carte dit maintenant que diviser par le nombre de
   mesures reçues pose la question du cas à un seul relevé, qui ramène à la mesure isolée que la nouvelle règle
   voulait éviter.
6. **Phrase sans contexte dans la carte « imputation ».** « L’équipe suspend les propositions automatiques »
   devient la conséquence de la découverte (les propositions du journal sont faussées), ce qui prépare la
   reprise du chapitre 5, dont l’introduction est reliée à cette suspension.
7. **Pas de synthèse.** Nouvelle carte « liste de contrôle d’une variable » : les cinq contrôles, l’erreur que
   chacun a arrêtée, et la limite (ils prouvent la cohérence, pas l’utilité de la variable).

Deux questions ajoutées : pourquoi un bon score sur les archives ne dit rien du service tant que l’écart existe
(chapitre 1) ; un message A reçu deux fois après la perte de son accusé de réception (chapitre 3). Mêmes
changements dans la version anglaise.

## Illustrations ajoutées (2026-12-19)

Neuf visuels, chacun regardé avant intégration :

- Générés par Codex : la salle de pompage avec ses capteurs et la passerelle, en tête de leçon (remplace
  `ouverture.webp`, supprimé) ; la passerelle avec un voyant rouge et un câble débranché (exemple de la carte
  « fenêtre de calcul ») ; une pompe consignée à l’arrêt, cas d’un vrai zéro (exemple de la carte « zéro
  mesuré ») ; le chariot d’inspection de la tournée habituelle (exemple de la carte « critère de reprise »).
- Dessinés en SVG (`schemas/`), parce que les valeurs ou les étapes doivent être exactes : le chemin du matin,
  des capteurs au journal (exemple de la carte « calcul historique et calcul en ligne ») ; même modèle, deux
  entrées, 7,5 testé contre 5 jamais testé (exemple de la carte de l’écart) ; le renvoi d’un message après la
  perte de l’accusé de réception (exemple de la carte du doublon) ; le rapprochement par ordre ou par
  identifiant (volet de la carte « taux de désaccord ») ; les cinq contrôles (carte de synthèse).

## Vérification indépendante (2026-12-19)

Faite par un agent distinct de celui qui a repris la leçon. Calculs refaits (7, 7,5, 5, 8, 4,67, 7, 2 %, 0 %) :
tous justes. Faits rattachés à la leçon précédente (seuil de 80 %, 15 pannes sur 20 en juin, dernier relevé
comme variable) vérifiés dans `pourquoi-mon-modele-connait-il-l-avenir`. Les neuf images ont été regardées :
sujets justes, textes sans faute, aucun logo ni personne ; les `alt` reprennent tout le texte. Aucun fichier ne
cite plus l’ancienne `ouverture.webp` de cette leçon (pas d’`images.json` dans le dossier ; les autres
mentions de `ouverture.webp` du dépôt désignent les images propres à d’autres leçons).

Corrections, dans les deux langues :

- Carte de synthèse : « chaque contrôle a arrêté une erreur de la leçon » était faux, cinq contrôles pour
  quatre erreurs. Le premier (même fenêtre, données connues à 8 h) vient de la leçon précédente ; la carte le
  dit maintenant.
- Introduction du chapitre 5 : « chaque correction répond à une panne déjà vue » devient « une erreur déjà
  vue », car dans cette leçon « panne » désigne la panne d’une pompe.
- Pronoms ambigus : « ce que chaque programme lui a transmis » (chapitre 1) devient « les valeurs d’entrée
  que chaque programme a calculées » ; « le matin, il reçoit » (carte de l’écart) devient « le modèle reçoit ».
- Carte du doublon : « un message de la passerelle, qui porte un identifiant » (la passerelle ou le message ?)
  est scindé en deux phrases.
- Termes doubles ajoutés : « contrat de variable (feature contract) », « accusé de réception
  (acknowledgement) ».
- `alt` de 01-matinee, 02-validation et 05-synthese : titres cités en minuscules, comme dans l’image.
