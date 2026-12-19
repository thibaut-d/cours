# Relecture « Relire pour comprendre » — Architecture et gouvernance d’une plateforme MLOps

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur. Mêmes changements dans la version anglaise.

## Défauts trouvés, du plus grave au moins grave

1. **La situation n’était pas posée.** L’introduction commençait par « En préproduction, le programme de tri vient
   de créer un ordre de maintenance » : ni l’usine, ni les trois programmes, ni les trois équipes, ni la
   plateforme commune, ni la préproduction, ni l’ordre de travail n’étaient présentés. Elle décrit maintenant
   l’atelier, les trois services et leurs équipes, ce qui est partagé, l’incident, la question qu’il pose, ce que
   le lecteur sait et ce qu’il saura faire.
2. **Le doublon du chapitre 5 n’était pas expliqué.** L’introduction disait que deux appels « arrivent ensemble »
   et que chacun « peut lire aucun ordre », sans dire pourquoi ni nommer le mécanisme ; la réparation (un seul
   ordre par identifiant, imposé par le registre) n’apparaissait qu’au détour de la carte du retrait. Nouvelle
   carte « condition de course » : pourquoi le test séquentiel ne pouvait pas la voir, les deux gestes lire puis
   écrire, la réparation en une seule opération, avec deux schémas. Une question de fin de chapitre la teste.
3. **Les questions des titres n’étaient pas tranchées en clair.** « Qu’est-ce qu’on peut partager ? » trouvait sa
   réponse dans un volet replié ; « Qui autorise une version ? » et « Qui peut autoriser la reprise ? » restaient
   implicites ; la question d’ouverture (pourquoi le tri a pu ouvrir un ordre) n’était jamais reprise. Nouvelle
   carte de synthèse « mutualisation » au chapitre 1 ; réponses explicites en tête des cartes « identité de
   service », « séparation des responsabilités » et « autorisation de reprise » ; la revue d’architecture revient
   à la question de départ.
4. **Sauts de sujet sans transition.** Le chapitre 3 (la facture) suivait la sécurité sans lien ; il dit
   maintenant que les comptes distincts du chapitre 2 rendent seuls possible l’attribution des coûts. Le chapitre 4
   dit pourquoi on passe à une nouvelle version et ce que change A2 ; la carte d’isolation dit qu’après les
   écritures on traite la lecture ; le chapitre 5 annonce l’ordre des gestes.
5. **Notions utilisées avant d’être définies.** Livraison, aiguillage, vitesse de vibration, mode miroir, outil
   d’un modèle de langue, registre des ordres et journal de décision (définis seulement dans les volets), trace,
   place de calcul, encodeur et index, consigne, client, pilote, signature, doublon, rapprochement. Chacune est
   définie dans le texte visible au premier emploi.
6. **Un même objet changeait de nom.** Le schéma du plan de contrôle portait V1 et V2 alors que le texte disait L1
   et L2 (une phrase le signalait) ; le « catalogue de versions » du chapitre 1 était le « registre de versions » du
   chapitre 4. Schéma redessiné avec L2 ; un seul nom, « registre de versions ».
7. **Choix non justifiés.** Pourquoi un registre de test vide, pourquoi un cas témoin autorisé, pourquoi réserver
   des places à 8 h, pourquoi séparer plan de contrôle et plan de données, pourquoi reprendre avec A1 : chaque
   raison est donnée.

Questions ajoutées : suivi commun contre compte commun (chapitre 1), droit résiduel du tri après séparation des
comptes (chapitre 2), ce que rend impossible un compte unique dans la facture (chapitre 3), pourquoi le test
séquentiel a manqué le doublon (chapitre 5).

Faits techniques ajoutés, vérifiés dans la documentation officielle le 2026-12-19 : le compte de service
« default » de chaque espace de noms Kubernetes, attribué aux programmes qui n’en précisent pas ; le
ResourceQuota de Kubernetes, plafond par espace de noms et non réservation ; la numérotation des versions et les
alias réaffectables du registre de modèles MLflow.

## Illustrations ajoutées

Dix visuels nouveaux, chacun regardé avant intégration :

- Générés par Codex : la ligne de tri avec caméra et aiguillage (exemple du chemin de prédiction) ; le capteur de
  vibration sur le palier d’une pompe (volet du chemin de prédiction) ; une clé commune contre trois badges
  (exemple de l’identité de service) ; le bureau d’astreinte la nuit (exemple du responsable d’astreinte) ; deux
  fiches identiques au planning (exemple du rapprochement des écritures).
- Dessinés en SVG : partager ou séparer (carte « mutualisation ») ; plan de contrôle et plan de données avec L2,
  qui remplace l’ancien schéma en V2 ; la condition de course sur R52 ; la clé unique qui renvoie O110 ; le pilote
  à 10 % sur 100 demandes.

## Points à trancher par l’auteur

- A2 est présentée comme la version qui renvoie elle-même la demande quand la confirmation se perd, et le client 2
  comme celui d’A1 : c’est la lecture la plus cohérente du texte d’origine, mais elle n’y était pas écrite.
- L’illustration de tête (baie de serveurs, rondelles, pompes) est conservée : elle montre déjà la plateforme
  commune.

## Vérification indépendante

Faite le 2026-12-19 par un agent distinct de celui qui a repris la leçon. Les dix images nouvelles ont été
regardées. Les calculs ont été refaits : coûts, clé de répartition, budgets, places de calcul, taux de retard,
moyenne de P17. Tous sont justes. Les mêmes corrections ont été faites dans la version anglaise.

- **plans.webp** : plus aucun fichier suivi du dépôt ne le cite. Il ne reste aucune mention de V1 ni de V2.
- **Faits ajoutés**, revus dans la documentation officielle. Le compte de service « default » existe dans
  chaque espace de noms, et Kubernetes l’attribue à un pod qui n’en précise aucun. ResourceQuota est un
  plafond : quand la somme des quotas dépasse la capacité, la règle est « premier arrivé, premier servi ».
  MLflow numérote les versions à partir de 1 et ses alias sont des références modifiables. Correction :
  trois services ne partagent le compte « default » que s’ils sont dans le **même** espace de noms. La
  phrase le précise désormais.
- **Nom unique** : il restait « le catalogue » dans le volet du plan de contrôle. Il devient « le registre de
  versions ».
- **Un mot pour deux objets** : « consigne » désignait aussi l’instruction envoyée à l’aiguillage, alors
  qu’au chapitre 4 la consigne est le texte donné au modèle de langue. Au chapitre 1, le service
  « actionne l’aiguillage » (« triggers the diverter » en anglais).
- **Nouveauté d’A2** : la carte du registre disait que le client 3 « change la façon de renvoyer » une
  demande. Or, selon l’introduction du chapitre 4, A1 ne renvoie rien elle-même. La carte dit maintenant que
  le client 3 « ajoute le renvoi automatique ». La carte « condition de course » précise que le client 3
  « croit la confirmation perdue » quand l’outil tarde. C’est ce qui relie la lenteur au renvoi.
- **Reprise avec A1** : on ne voyait pas comment A1 évite le doublon pendant le test des deux appels
  simultanés. La carte précise qu’A1 ne traite la seconde demande qu’après la réponse à la première. La
  seconde trouve alors l’ordre existant.
- **Alt des schémas SVG** : les libellés cités reprennent maintenant exactement les minuscules du dessin.

La condition de course et sa réparation ont été vérifiées. L’explication est juste : deux lectures ont lieu
avant la première écriture. La réparation est une contrainte d’unicité sur l’identifiant de demande,
vérifiée et écrite par le registre en une seule opération. Elle est cohérente avec la carte « appel
d’outil » (même identifiant d’une tentative à l’autre, O94 retrouvé) et avec la carte « retrait de version ».
`node scripts/svg-en-webp.mjs` passe les cinq SVG. `pnpm valider` donne 0 erreur et aucun avertissement pour
cette leçon.

Point qui reste à l’auteur : la lecture d’A2 et du client 2 (voir plus haut) est maintenant cohérente dans
toute la leçon, mais c’est une interprétation. Elle n’était pas écrite dans le texte d’origine.
