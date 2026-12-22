# Relecture « Relire pour comprendre » — Construire des agents avec LangGraph (reprise)

Date : 2026-12-22 (reprise des cours du supérieur demandée par l’auteur, sur le modèle de vision-convolutions).
Difficultés repérées à la relecture éditoriale, pas observées chez un lecteur. La leçon avait déjà été relue
le 2026-12-17 ([compte rendu](2026-12-17-langgraph.md)) : ses corrections sont gardées, le texte clair n’a pas
été réécrit. Mêmes changements dans `lecon.yaml` et `lecon.en.yaml`.

## Défauts trouvés, du plus grave au moins grave

1. **La situation ne disait pas pourquoi construire un agent.** L’introduction posait le ticket et le système,
   mais ni qui fait l’enquête aujourd’hui, ni ce que l’agent doit garantir. Elle dit maintenant que l’ingénieur
   d’astreinte fait ce travail à la main, que l’agent proposera sans rien corriger seul, et pourquoi un simple
   appel au modèle ne suffit pas (rien conclure sans preuve, ne rien modifier sans accord, survivre à une
   panne). Elle rappelle aussi l’acquis du cours précédent (le contrat d’outil) et définit le pool de connexions.
2. **L’erreur 504 n’était jamais expliquée comme une mesure.** Nouvelle carte « erreur 504 (gateway timeout) »
   en tête du chapitre 1, avec le schéma du système : le 504 dit qu’un maillon a dépassé 30 s, pas lequel.
   Le volet liste les causes possibles comme des hypothèses, illustre l’attente dans un pool trop petit par un
   péage aux voies fermées, et définit le p99, employé ensuite sans définition.
3. **Notions employées avant d’être définies au chapitre 1.** La carte create_agent parlait de « boucle
   agentique » et d’« outils » avant les cartes workflow et agent. Les cartes workflow et agent passent juste
   après « application agentique » ; « outil », « boucle agentique » et « trace » reçoivent une définition au
   premier emploi, dans le texte visible.
4. **La version 1 contredisait la définition du chapitre 1.** Le chapitre 2 l’appelait « agent » alors que
   l’ordre des étapes y est fixé par le code. Son introduction dit maintenant que c’est encore un workflow et
   pourquoi on commence par là ; celle du chapitre 3 dit pourquoi la règle de routage ne suffit plus et que le
   programme devient alors un agent.
5. **Les explications décisives restaient repliées.** Les trois besoins qui mènent au graphe (ordre, mémoire,
   règle d’arrêt) passent dans le texte de la carte « application agentique ».
6. **Le graphe de chaque version n’était jamais montré entier.** Le lecteur devait reconstruire les versions 1
   et 2 à partir des cartes. Deux schémas les montrent, avec leurs bifurcations.
7. **Le chapitre 3 chargeait son introduction de trois champs et d’une règle (add_messages) pas encore
   définie.** L’introduction renvoie maintenant chaque champ à la carte où il sert.
8. Détail : le volet « transition » citait un nœud « collecte » qui n’apparaît qu’au chapitre 5 ; il cite
   lire_logs.

Deux questions ajoutées : ce qu’une erreur 504 apprend et n’apprend pas (chapitre 1) ; la différence entre une
relance avec None et avec le ticket (chapitre 4).

## Illustrations ajoutées (onze)

- Générées par Codex, sans texte : le poste d’astreinte la nuit, courbe en pic (illustration de tête) ; le
  péage aux trois voies ouvertes (volet de l’erreur 504) ; la documentation épaisse et le papillon adhésif
  (volet du contexte isolé) ; le téléphone qui reçoit la demande d’accord (exemple de l’interruption).
- Dessinées en SVG (`schemas/57` à `63`), parce que les nœuds et les chiffres doivent être exacts : le système
  du ticket 504 ; le graphe de la version 1 ; le graphe de la version 2 ; les trois tours de boucle (14:02,
  pool 40 → 10, 412 lignes, p99 1,1 s → 30 s) ; reprendre avec None ou relancer avec le ticket ; 8 s en
  séquence contre 2 s en parallèle ; le nœud valider exécuté deux fois.

## Vérifications

- Reprise avec `invoke(None, config)` sur le même thread_id, et nœud relancé depuis son début : page
  « Fault tolerance » de la documentation LangGraph, consultée le 2026-12-22 (Context7 était hors quota).
  Les autres affirmations sur l’API viennent de la leçon et de sa fiche de faits.
- `pnpm valider` : aucune erreur ni avertissement pour la leçon.

## Point à trancher par l’auteur

- Le scénario « l’ingénieur d’astreinte fait aujourd’hui l’enquête à la main » est une mise en situation
  ajoutée, cohérente avec le chapitre 6 (équipe d’astreinte) mais absente des fiches de l’auteur.

## Vérification indépendante

Faite le 2026-12-22 par un agent distinct de celui qui a repris la leçon (AGENTS.md § 6 et § 6 bis).

Contrôlé sans changement :

- API LangGraph, contre la page « Checkpointers » de la documentation (consultée le 2026-12-22) : `invoke(None,
  config)` sur le même thread_id charge le dernier checkpoint et relance le travail inachevé ; une nouvelle
  entrée sur un fil existant s’applique à l’état sauvegardé, par ses reducers, et repart du point d’entrée
  (« New input does not clear the thread ») ; à la reprise d’une interruption, le nœud repart de son début.
  Le schéma 61 et la question ajoutée au chapitre 4 sont donc justes. Les écritures d’une tentative échouée
  sont jetées (page « Fault tolerance »). Les autres affirmations (interrupt, checkpointer, Send, create_agent,
  Deep Agents) concordent avec la fiche de faits du 2026-12-17.
- Carte « erreur 504 » : même système et mêmes chiffres que la leçon voisine automatiser-des-taches-avec-claude-
  agent-sdk (passerelle à 30 s, pool 40 → 10 à la v2.14, p99 de 1,1 s à 30 s, même définition du p99). Avec
  environ 3 % des requêtes bloquées à 30 s (chapitre 6), un p99 à 30 s est cohérent.
- Corrections de la relecture du 2026-12-17 : toujours en place (reprise sans entrée, reprise par commande
  distincte de /commandes, champs verdicts, décision, appels_outils, carte « graphe complet », correspondance
  des noms de nœuds).
- Les onze visuels regardés : aucun texte, logo ni personne dans les quatre photos ; textes des sept SVG exacts
  et repris dans les alt, chiffres conformes au texte (axe de 0 à 8 s, barres de 2 s).
- `pnpm valider` : aucune erreur ni avertissement pour la leçon.

Corrigé, dans les deux langues :

1. Schéma 62 : les 2 s par lecture étaient présentées comme un résultat dans l’exemple. L’exemple les pose
   maintenant comme une hypothèse (« Supposons que chaque lecture dure environ 2 s »), comme le volet.
2. Même exemple : « superstep » était employé avant sa carte, contre la correction du défaut 9 de 2026-12-17.
   L’exemple dit « la même étape du graphe (le superstep, carte suivante) ».
3. Introduction : la phrase sur l’ingénieur d’astreinte est posée comme un cadrage (« Dans l’équipe de ce
   cours… »), le terme est défini (« la personne de garde pour les incidents », comme dans la leçon voisine) et
   « Ses chiffres sont fictifs » devient « L’équipe, le système et les chiffres sont fictifs ».
4. Exemple du téléphone : « reprendra le fil là où le nœud valider s’est arrêté » contredisait la carte
   suivante (le nœud repart de son début). Il dit maintenant que la réponse relance le fil au nœud valider, qui
   repart de son début.
5. Volet de l’erreur 504 : le péage précise que des voies sont fermées sans que le trafic baisse ; sans cette
   condition, peu de voies ouvertes ne suffit pas à créer l’attente.
6. Alt du schéma 63 : seule la seconde « prepare question » porte la mention « executed twice » ; les deux
   blocs sont reliés par leur couleur.
7. Anglais seulement : « 99 % » devient « 99% » ; « a function the model can have called » devient « a function
   the model can ask the program to run » (introduction et carte agent).
