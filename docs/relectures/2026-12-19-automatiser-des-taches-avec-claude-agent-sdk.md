# Relecture « Relire pour comprendre » — Automatiser des tâches avec Claude Agent SDK

Date : 2026-12-22 (reprise des cours du supérieur demandée le 2026-12-19). Leçon déjà relue le 2026-12-19
(commit « Situer le pool du paiement… ») : ces corrections sont gardées, le texte clair n’est pas réécrit.
Difficultés repérées à la relecture éditoriale, pas observées chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **La situation n’était pas posée.** L’introduction donnait le ticket 504 sans dire qui le reçoit, quels
   services une commande traverse, ce que l’équipe a réuni pour enquêter, ni pourquoi confier l’enquête à un
   agent. La passerelle, /commandes, le service de paiement, le dossier incident/ et l’ingénieur d’astreinte
   apparaissaient plus tard, souvent dans un volet. L’introduction pose maintenant la scène (équipe plateforme,
   ingénieur d’astreinte, chemin d’une commande, délai de 30 s, sources réunies), le problème (enquête à la
   main ; un modèle seul devine, un agent muni d’un terminal peut aussi modifier) et le rôle de chaque
   chapitre, dit comme l’obstacle qu’il lève.
2. **La cause de l’incident n’était expliquée que dans un volet replié.** Tout le cours juge les rapports de
   l’agent contre le pool passé de 40 à 10, les 3 % de requêtes en attente et le p99 de 1,1 s à 30 s, mais ces
   faits n’étaient visibles que dans le « en savoir plus » de la carte « conclusion sans preuve ». Ajout d’un
   exemple visible sur cette carte, avec un schéma de la chaîne de la requête.
3. **Le chapitre 1 passait de la boucle aux produits sans dire pourquoi.** La carte « client API » commençait
   sans transition et quatre produits se succédaient sans comparaison. L’introduction du chapitre annonce ses
   trois temps ; la carte du client API ouvre sur la question « qui fait tourner cette boucle ? » ; une carte
   de synthèse « quatre façons d’utiliser Claude » compare qui fait tourner la boucle et où, et justifie le
   choix du SDK pour l’agent d’incident (vérifié contre la page Overview de la documentation).
4. **Notions utilisées avant d’être définies dans le texte visible.** Le contexte (défini au chapitre 5
   seulement) l’est désormais sur la carte du runtime ; le graphe sur la carte « qui décide » ; le répertoire
   de travail sur la carte du mode de permission ; le conteneur sur la carte de l’isolation ; le message init
   est annoncé quand la panne du chapitre 3 s’y réfère.
5. **Pas de synthèse au chapitre 3.** Les réglages étaient répartis sur huit cartes. Nouvelle carte
   « configuration verrouillée » qui les réunit, relie chacun à l’ordre d’évaluation et dit comment vérifier le
   résultat sur le message init.
6. **Deux sauts de sujet sans transition.** La carte « réglages chargés » arrivait au milieu du chapitre 4
   sans lien avec la trace ; la carte du hook passait des sous-agents aux contrôles. Une phrase de transition
   ouvre chacune.
7. **Nuance manquante.** Le client API propose aussi un exécuteur d’outils (tool runner) en bêta ; le volet le
   dit maintenant (documentation Overview).

Deux questions ajoutées : le choix du SDK plutôt que le client API ou Managed Agents (chapitre 1) ; le doublon
entre liste des outils et règle de refus (chapitre 3). Mêmes changements dans la version anglaise.

## Illustrations ajoutées

Neuf visuels nouveaux, chacun regardé avant intégration ; les 64 schémas existants restent inchangés.

- Dessinés en SVG, parce que les valeurs doivent être exactes : la chaîne client → passerelle → /commandes →
  paiement → pool → base, avec 40 → 10, 30 s, 1,1 s → 30 s et 3 % (exemple de « conclusion sans preuve ») ;
  le tableau des quatre façons d’utiliser Claude (nouvelle carte) ; la configuration verrouillée (nouvelle
  carte) ; les dix exécutions face aux seuils de déploiement (volet de « mesures répétées »).
- Générés par Codex, sans texte : le bureau d’astreinte de nuit et son pic de latence (illustration de la
  leçon) ; la boîte à gants de laboratoire (exemple de « isolation réelle ») ; l’interrupteur sous capot et sa
  serrure (exemple de « validation humaine ») ; le tableau de liège avec deux fiches identiques (exemple de
  « pas de relance à l’aveugle ») ; l’enregistreur de vol (volet de « trace d’exécution »).

## Points à trancher par l’auteur

- Les trois photos-analogies (boîte à gants, interrupteur protégé, enregistreur de vol) illustrent une idée par
  comparaison, pas l’objet lui-même ; à retirer si l’auteur les juge décoratives.
- Le schéma des seuils, dans le volet de « mesures répétées », montre la ligne « needed: 9 of 10 » au-dessus de
  l’exercice qui demande la décision : il donne un indice visuel de la réponse.

## Vérification indépendante

Faite le 2026-12-22 par un agent distinct de celui qui a repris la leçon (AGENTS.md § 6 et § 6 bis). Les faits
sur les produits ont été relus dans la page Overview de l’Agent SDK (code.claude.com/docs/en/agent-sdk/overview,
section « Compare the Agent SDK to other Claude tools ») et dans la page Tool runner de platform.claude.com
(statut bêta confirmé).

Corrections faites, dans les deux langues :

1. **Carte « quatre façons d’utiliser Claude ».** La colonne « where » mêlait deux choses : pour Managed Agents,
   la boucle tourne chez Anthropic, mais les sessions peuvent tourner dans un bac à sable chez soi. Colonne
   renommée « where tools run » dans le schéma 66 ; Claude Code y passe de « a terminal » à « your machine ».
   La phrase « Claude Code, Agent SDK et Managed Agents fournissent le même genre de runtime ; seul change… »
   affirmait plus que la documentation : elle dit maintenant que Claude Code et le SDK partagent le même
   runtime, que Managed Agents en fournit un, hébergé par Anthropic. Le volet précise que les deux colonnes
   sont une lecture de la comparaison officielle, pas un tableau de la documentation. Le texte visible relie
   « Client SDK » (schéma, documentation) au « client API » du cours. Alt mis à jour.
2. **Exécuteur d’outils (tool runner).** « Les permissions, les sessions… restent alors à construire » est
   maintenant écrit comme une déduction : la comparaison officielle range ces capacités du côté de l’Agent
   SDK, et la page du tool runner renvoie à la boucle manuelle pour une approbation humaine ou une exécution
   conditionnelle.
3. **Question « pourquoi le SDK ».** La réponse ne laisse plus croire que Managed Agents interdit de garder les
   logs chez soi (bac à sable auto-hébergé possible) : choix d’exploitation, processus que l’équipe exploite.
4. **Cause de l’incident.** L’exemple visible (pool 40 → 10 à la v2.14, 3 %, p99 1,1 s → 30 s, délai de 30 s)
   est cohérent avec le volet et l’introduction (3 % > 1 %, donc le p99 tombe dans les requêtes qui attendent
   le délai). Mais trois passages plus anciens plaçaient encore le pool « vers le service de paiement », contre
   la correction « Situer le pool du paiement… » : complément de « preuves attendues », extrait de rapport de
   « critères d’acceptation » et carte « hypothèse déguisée en fait ». Les trois disent maintenant « du service
   de paiement vers sa base ». « La base est moins accessible » devient « ce sont les connexions vers elle qui
   manquent ».
5. **Schéma 68 (seuils).** La ligne « needed: 9 of 10 », juste au-dessus de l’exercice « 9 sur 10 exigés,
   déploiement ? », donnait la réponse. Ligne et texte retirés ; le schéma montre les dix exécutions et le seuil
   de zéro violation du volet. Alt mis à jour.
6. **Photos-analogies gardées.** Boîte à gants, interrupteur sous capot et enregistreur de vol : le texte de
   l’exemple ou du volet dit chaque fois ce que l’objet représente et la limite de la comparaison (le conteneur
   borne ce qu’un appel atteint ; la clé est chez l’ingénieur d’astreinte ; on relit après coup ce qui a été
   enregistré). Aucune ne contient de texte, ni de logo ni de personne.
7. Les neuf visuels regardés : textes SVG exacts et repris dans les alt ; photos sans texte. Corrections de la
   relecture des 17-18 décembre toutes présentes. Alignement FR/EN carte pour carte contrôlé par `pnpm valider`.

Reste pour l’auteur : rien de bloquant. La colonne « where tools run » est une simplification pédagogique (Claude
Code peut aussi tourner sur un serveur, sans personne, avec `-p`) ; le volet de Claude Code le laisse de côté.

`pnpm valider` : zéro erreur pour cette leçon (avertissements de longueur de formule et de titre seulement).
