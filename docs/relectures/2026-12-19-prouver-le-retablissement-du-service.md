# Relecture « Relire pour comprendre » — Prouver le rétablissement du service

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur (situations mal posées, sauts de sujet
non expliqués, explications importantes absentes), sur le modèle de vision-convolutions. Difficultés repérées à
la relecture éditoriale, pas observées chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **La question du titre n’était jamais posée.** L’introduction annonçait « suspendre S1, suivre ce que voit la
   contrôleuse, remettre une consigne », sans dire pourquoi un retour à S0 ne suffit pas à prouver le
   rétablissement. L’introduction le dit maintenant ; le chapitre 2 pose que le retour se juge sur l’écran de la
   contrôleuse et pas sur la configuration du routage ; le chapitre 3 s’ouvre sur « peut-on clore l’incident ?
   Pas encore », puis annonce ses deux questions.
2. **L’« assistant documentaire » n’était pas présenté.** Recherche, passages, lecteur et contexte arrivaient
   au milieu du chapitre 1 sans qu’on sache comment marche le service. L’introduction décrit la chaîne (RAG) ;
   la carte « profondeur du contexte » suit M16 pas à pas et dit pourquoi S1 est plus rapide (deux passages au
   lieu de quatre), ce qui relie la vitesse à l’erreur.
3. **Chronologie confuse.** L’introduction du chapitre 1 commençait par « Avant l’incident de M16, où S1 a cité
   la révision B », alors que l’incident n’avait pas été raconté. Le chapitre part maintenant du pilote, puis
   situe M16 dedans.
4. **Les raisons des choix restaient dans les volets repliés ou absentes.** Passent dans le texte visible : à
   quoi sert un instantané (I12) pour la comparaison ; pourquoi suspendre une version plus rapide (un critère
   raté suffit) ; pourquoi l’ancienne clé de cache mélangeait les versions et pourquoi la partitionner plutôt
   que vider le cache ; pourquoi deux lectures, à froid et à chaud ; pourquoi tester la révocation (le cache
   contient désormais une bonne réponse) ; pourquoi une fenêtre de demandes neuves ; pourquoi mesurer le p95
   maintenant (retour à la version lente, recalcul après la séparation du cache) et plutôt que la moyenne.
5. **Une prédiction demandée sans réponse visible.** La carte « relecture à froid et à chaud » demandait de
   prédire le producteur et la citation ; le résultat n’apparaissait que dans une question de fin de chapitre.
   Un exemple montre maintenant les deux traces.
6. **Notion clé sans carte.** « Réponse étayée » portait toute la décision du pilote mais n’était définie qu’en
   passant. Nouvelle carte, avec la photo des deux pièces exigées (vue d’ensemble, gros plan).
7. **Définitions manquantes au premier emploi** : routeur, trace, instantané, rejeu, révocation, témoin ;
   termes anglais ajoutés aux mots-clés (canary release, paired comparison, rollback, cache namespace).
8. **Bilan non chiffré.** La fenêtre V01–V20 donnait 19/20 sans le comparer au seuil ni au pilote ; la consigne
   de relève omettait le résultat de la fenêtre et le p95. Les deux sont complétés.

Quatre questions ajoutées : pourquoi suspendre S1 malgré sa vitesse, pourquoi ajouter la version à la clé
plutôt que vider le cache, pourquoi vérifier les droits avant le cache, pourquoi le p95 plutôt que la moyenne.
Mêmes changements dans la version anglaise. Aucun chiffre existant modifié ; chiffres nouveaux recalculés
(moyenne des vingt délais 1,79 s, dix délais sur vingt au-dessus ; 95 − 70 = 25 points).

## Illustrations ajoutées

Dix visuels, chacun regardé avant intégration :

- Générés par Codex : le poste de contrôle (brides, tablette de l’assistant, appareil photo) en tête de leçon ;
  la vue d’ensemble et le gros plan d’une bride (carte « réponse étayée ») ; le bureau d’astreinte à la relève
  (volet de la consigne).
- Dessinés en SVG, parce que les valeurs doivent être exactes (`schemas/13` à `19`) : le classement des
  passages et les deux coupures ; les trois critères du pilote ; les deux traces après séparation du cache ;
  l’ordre droits puis cache face à l’ordre inverse ; les vingt délais classés avec moyenne, p95 et plafond ; les
  réponses étayées par formulation (pilote S0, pilote S1, nouvelle fenêtre) ; la liste des preuves de la relève.

## Points à trancher par l’auteur

- Les images 01 à 12 existantes sont des tableaux simples marqués `credit: generee` ; leurs `alt` recopient le
  texte de la carte. Elles sont gardées telles quelles.
- La phrase « la relire est presque instantané, la rédiger prend plus d’une seconde » (carte « provenance du
  cache ») s’appuie sur les délais simulés de S0 (1,6 à 2 s) ; la durée d’une lecture de cache n’est pas chiffrée
  dans la source.

## Vérification indépendante

Faite le 2026-12-19 par un agent distinct de celui qui a repris la leçon. Corrections appliquées dans les deux
langues.

- **Prérequis RAG** : la leçon « Retrouver la preuve utile » (`ordre: 21`, même parcours) consacre une carte à la
  génération augmentée par la recherche, avec les mots « contexte » et « lecteur » repris ici. La phrase « tu
  connais le principe du RAG » est donc gardée, avec le renvoi à cette leçon.
- **Affirmations sans appui retirées.** « S1 est plus rapide parce que son lecteur a moins de texte à lire » : les
  chiffres de la leçon montrent que S1 est plus rapide et qu’elle transmet moins de passages, pas que l’un cause
  l’autre. La phrase est retirée de la carte « profondeur du contexte » ; la carte p95 ne dit plus « quatre
  passages, donc plus lente » mais donne les p95 mesurés du pilote (1,96 s contre 1,56 s). « Relire le cache est
  presque instantané, rédiger prend plus d’une seconde » : aucune durée de lecture du cache dans la leçon ; la
  phrase devient une définition (resservir une réponse sans refaire la recherche ni la rédaction).
- **Images 01 à 12** : chacune regardée (tableaux simples, texte en anglais, sans faute). Leurs `alt` recopiaient
  le texte de la carte ; ils décrivent maintenant le tableau, citent tout son texte et en donnent le sens. Les deux « points à trancher » ci-dessus (alt des images 01 à 12, phrase sur le cache) sont donc réglés.
- **Alt des schémas nouveaux** : 14 cite désormais le texte exact (« 70% », « −25 pts », « 1.56 s ») ; 18 ajoute
  l’en-tête « wording » qui manquait.
- **Carte « provenance du cache »**, volet : « cache le résultat de la recherche dans le cache » se lisait comme
  le verbe cacher ; remplacé par « le champ cache dit si une réponse a été trouvée dans le cache (hit) ou non
  (miss) ». Terme double ajouté : « témoin (shadow) ».
- **Calculs refaits** : délais de 1 600 à 1 980 ms par pas de 20 ms, soit 20 valeurs ; moyenne (1 600 + 1 980) / 2
  = 1 790 ms ; dix valeurs (1 800 à 1 980 ms) au-dessus ; rang ⌈0,95 × 20⌉ = 19, 1 600 + 18 × 20 = 1 960 ms ;
  19/20 = 95 %, 14/20 = 70 %, recul de 25 points. Les barres du schéma 17 sont à l’échelle (la 11e est la
  première au-dessus de la moyenne).
- **Visuels nouveaux** : les dix regardés. Schémas 13 à 19 conformes au texte. Photos : aucune personne, aucun
  logo, aucun texte lisible ; la rayure du gros plan est visible ; la liste de la relève a bien quatre cases
  cochées et une vide.
- `pnpm valider` : aucune erreur ni avertissement pour cette leçon (les deux erreurs restantes concernent
  `engager-deux-equipes-sur-un-service`, en cours dans une autre session).
