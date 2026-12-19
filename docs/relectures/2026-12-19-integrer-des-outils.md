# Relecture « Relire pour comprendre » — Brancher des outils métier à un agent

Date : 2026-12-19. Reprise demandée par l’auteur pour les cours du supérieur : situations mal posées, sauts de
sujet non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas
observées chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **Le problème qui justifie la leçon n’était jamais dit.** L’introduction parlait d’une coordinatrice et
   d’une visite D05, mais pas de l’assistant fondé sur un LLM, ni du fait que ce modèle ne voit pas les
   registres et inventerait une réponse. La notion d’outil n’était définie nulle part : la première carte
   technique parlait déjà de « contrat d’outil ». L’introduction pose maintenant la situation (deux registres,
   chacun avec une source principale et une source de secours, l’assistant voulu, le risque d’une équipe qui se
   déplace pour rien) ; une carte « outil (tool) » est ajoutée, avec un schéma « sans outil / avec outil ».
2. **Le chapitre 3 empilait deux études et trois architectures sans les présenter.** Son introduction citait
   d’emblée deux plafonds, deux tarifs et des parcours non définis ; le p95 et la notion de dossier « justifié »
   arrivaient plus tard. L’introduction dit maintenant pourquoi on rejoue huit visites (une seule ne suffit pas
   à trancher), présente les trois architectures et les trois critères, puis les deux études. Nouvelle carte
   « jeu d’évaluation », qui explique aussi pourquoi le parcours initial n’obtient que 3/8 (il échoue
   exactement sur les cinq visites qui demandent un secours).
3. **Le passage du parcours à l’agent n’était pas motivé.** Rien ne disait ce que l’agent apporte ni ce qu’il
   coûte. La carte « boucle d’agent » donne l’intérêt (pas besoin d’écrire chaque cas) et le prix (un appel au
   modèle par choix, cinq au lieu d’un sur D05) ; la décision finale le reprend en synthèse.
4. **Le chapitre 2 commençait sur des faits nouveaux sans lien avec le chapitre 1.** « La convention a expiré »
   tombait sans transition. L’introduction rattache maintenant D05 à l’appel 42 du chapitre 1 et pose la
   question du chapitre : qui choisit la lecture suivante ?
5. **Les sources de secours apparaissaient dans les arguments (source = backup) avant d’être présentées.**
   Elles sont introduites dans l’introduction et dans la carte du contrat.
6. **Ordre inversé exemple / principe.** La carte « session » montrait le refus de D06 avant que la carte
   « autorisation » énonce le principe. Les deux cartes sont permutées ; la session explique maintenant d’où le
   serveur tient l’identité (jamais des arguments écrits par le modèle).
7. **MCP arrivait sans dire quel problème il résout.** La carte dit maintenant pourquoi un protocole commun
   (ne pas recâbler les registres pour chaque assistant) et ce qui reste à l’application.
8. **Incohérences et termes non définis.** « Elle peut partir » (chapitre 1) alors que ce sont les techniciens
   qui partent ; « rédaction » et « restitution » employés sans définition ; « délai dépassé » et « p95 » non
   définis au premier emploi ; un volet du chapitre 2 renvoyait au « corrigé indépendant » du chapitre 3. Tous
   corrigés dans le texte visible.

Questions ajoutées : pourquoi le modèle ne lit pas l’agenda lui-même ; role = admin dans les arguments ; cinq
appels au modèle contre un ; quelles visites le parcours initial réussit ; pourquoi l’agent est plus lent à
lectures égales. Mêmes changements dans la version anglaise. Les deux lignes JSON trop longues du volet
« appel d’outil » ont été recoupées.

## Chiffres vérifiés

Tous les chiffres existants ont été recalculés et sont cohérents entre eux (seconde simulation) : coût moyen du
parcours avec secours 67,50 € pour mille visites = 22 lectures (16 principales, 6 de secours) et 8 appels au
modèle ; agent 177,50 € = mêmes 22 lectures et 30 appels au modèle ; 3 durées de 620 ms (une vague) et 5 de
740 ms (deux vagues). La décomposition de la latence de l’agent, 4 × (500 + 120) + 500 = 2 980 ms, est une
reconstruction : elle suppose que chaque choix du modèle dure autant que la restitution, et la carte le dit.

## Visuels ajoutés (10)

- Générés par Codex : le bureau de coordination et la camionnette prête à partir, en tête de leçon ; deux
  lecteurs de badge, vert et rouge (exemple de la carte « autorisation ») ; un boîtier à prises identiques
  reliant quatre appareils (exemple de la carte MCP) ; un tiroir ouvert et vide à côté d’un tiroir fermé
  (exemple de la carte « délai dépassé »).
- Dessinés en SVG, parce que les étiquettes et les chiffres doivent être exacts : sans outil / avec outil
  (image de la nouvelle carte « outil ») ; les quatre verdicts (exemple de la règle métier) ; le contrat de
  read_room (exemple du contrat) ; parcours contre agent, un appel au modèle contre cinq (exemple de la boucle
  d’agent) ; les huit visites, 3 + 5, et les scores 3/8, 8/8, 8/8 (image de la carte « jeu d’évaluation ») ;
  la décomposition des 740 ms et des 2 980 ms (exemple de la carte « latence p95 »).

## Points à trancher par l’auteur

- La comparaison de MCP à une prise universelle reprend une image courante ; la formulation reste prudente
  (« on compare souvent »).
- La décomposition 500 ms par choix de l’agent n’est pas écrite dans les sources : à confirmer avec le carnet
  de progression, ou à retirer.

## Vérification indépendante

Faite le 2026-12-19 par un agent distinct de celui qui a repris la leçon (AGENTS.md § 6 et 6 bis). Les deux
points à trancher ci-dessus sont réglés comme suit.

1. **Décomposition 4 × (500 + 120) + 500 = 2 980 ms retirée.** Les 500 ms par choix du modèle ne figurent ni
   dans les sources de la leçon, ni dans l’ancienne version publiée, ni dans les comptes rendus. Surtout, la
   décision 32 de l’auteur ([2026-12-17-decisions-auteur.md](2026-12-17-decisions-auteur.md)) demande de dire
   que les 2 980 ms sont une valeur mesurée qu’on ne recalcule pas. L’exemple « Pourquoi l’agent est-il quatre
   fois plus lent ? » garde ce qui se déduit des chiffres publiés : 740 ms = 120 + 120 + 500 pour le parcours
   avec secours ; mêmes quatre lectures pour l’agent, mais chacune attend un choix du modèle, soit cinq appels
   au modèle enchaînés au lieu d’un ; 2 980 ms mesurés au p95 ; durée d’un choix non donnée. Le schéma
   `06-latence-agent` est redessiné en conséquence (suite d’appels et de lectures « order only, not to
   scale », sans durée pour l’appel au modèle), avec ses deux `alt`. La question de fin de chapitre ne dit
   plus « il lit une source à la fois », qui n’est pas dans les sources.
2. **Comparaison à l’USB-C attribuée.** La page d’introduction officielle de MCP (modelcontextprotocol.io,
   « What is the Model Context Protocol (MCP)? ») compare MCP à un port USB-C pour les applications d’IA. La
   carte le dit maintenant et la page est ajoutée aux sources. La spécification Tools (2025-06-18) confirme
   tools/list, tools/call, et impose au serveur de valider les entrées et de contrôler les accès ; le volet
   MCP le cite.
3. **Carte « appel d’outil ».** Le JSON montré est le format simplifié du scénario. Le volet le dit et
   précise le format de l’API d’OpenAI citée en source : élément function_call, identifiant call_id,
   arguments en chaîne JSON, retour dans function_call_output avec le même call_id.
4. **Décomptes vérifiés.** 67,50 € pour mille visites = 0,54 € pour huit visites ; 8 rédactions à 0,04 € font
   0,32 €, reste 0,22 € = 22 lectures à 0,01 €, dont 16 principales (2 par visite) et 6 de secours. Avec trois
   durées à 620 ms (une vague) et cinq à 740 ms (deux vagues), chiffres déjà publiés dans `latence.webp`,
   cinq visites lisent un secours : deux lectures pour D05, une pour chacune des quatre autres. Agent :
   177,50 € = 1,42 € ; 1,42 − 0,22 = 1,20 € = 30 appels au modèle = 22 choix + 8 rédactions. Tout concorde.
5. **Visuels.** Les dix images ont été regardées. Justes, sans texte parasite, sans personne ni logo.
   `alt` de `05-huit-visites` : « fixed workflow » est rattaché au parcours initial et les durées au parcours
   avec secours. `alt` de `tiroirs` : le classeur de gauche n’a qu’un tiroir visible, la description est
   corrigée.
6. **Anglais.** Un seul nom par architecture : « workflow with backup » devient « fallback workflow »
   partout, « basic workflow » devient « initial workflow ».

`pnpm valider` : 0 erreur pour cette leçon (un avertissement sur la longueur du titre).

Reste pour l’auteur : la décision 32 parle d’une valeur « mesurée sur le pilote » ; la leçon la présente comme
mesurée par la seconde simulation (horloge virtuelle), ce que disent ses sources. À confirmer.
