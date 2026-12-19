# Relecture « Relire pour comprendre » — Automatiser la fabrication d’un modèle

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **L’introduction ne posait ni la situation ni l’incident.** « L’atelier attend le bilan » supposait connus
   les pompes, le modèle B et l’essai hebdomadaire. Le débat « cinquante ou cinq minutes » arrivait sans que le
   lecteur sache qu’une machine s’était arrêtée pendant l’évaluation, et rien ne disait pourquoi automatiser.
   L’introduction rappelle maintenant l’atelier, la méthode B retenue à la leçon précédente et gardée à l’essai,
   le risque d’erreur d’une chaîne refaite à la main, puis la coupure du 16 septembre et la question posée.
2. **Pas de règle générale pour décider quoi relancer.** Le chapitre 3 traitait quatre cas (coupure, T2, A2,
   et deux questions) sans les rassembler. Nouvelle carte « règle de reprise » : repartir du premier résultat
   perdu ou faux, relancer tout l’aval, rien d’autre ; tableau des cas avec 5, 45 et 50 minutes recalculés.
3. **Deux « A » et deux « registres ».** L’instantané A se confondait avec la méthode A de la leçon
   précédente ; « le registre est complet » (registre des pannes) se confondait avec le registre des modèles du
   chapitre 4. La carte d’instantané le précise ; « registre des pannes » est écrit en toutes lettres.
4. **Outils introduits sans dire quel problème ils résolvent.** Instantané (pourquoi figer : la table change
   toute la journée), contrat (personne ne relit les sorties d’une chaîne automatique), graphe (savoir ce qui
   dépend du résultat perdu), cache (éviter quarante minutes d’entraînement) : la raison est passée dans le
   texte visible.
5. **Même objet, deux noms.** « Le logiciel » du chapitre 1 devenait « l’orchestrateur » au chapitre 2 sans
   lien. La carte de la chaîne nomme l’orchestrateur et renvoie au chapitre 2.
6. **Termes non définis** : « identité » du code et de l’environnement (définie : instantané, commit, empreinte
   de l’image logicielle), « fermer T », « travailleurs ».
7. **Chapitres sans annonce et leçon sans synthèse.** Chaque introduction de chapitre dit désormais quel
   problème il résout ; nouvelle carte finale « chaîne automatisée » qui relie chaque notion à l’erreur qu’elle
   évite et annonce la leçon suivante (CI/CD).

Quatre questions ajoutées : pourquoi figer A, le cache face à de nouvelles lignes, une nouvelle version du code
d’entraînement (45 minutes), la clé K42 pour le modèle de la semaine suivante. Termes anglais ajoutés aux
mots-clés français. Mêmes changements dans la version anglaise.

## Illustrations ajoutées à la demande de l’auteur (2026-12-19)

Huit visuels ajoutés, chacun regardé avant intégration :

- Générés par Codex : la pompe et son capteur de vibrations (exemple de la carte de la chaîne) ; la baie de
  serveurs dont la machine du bas s’est éteinte (exemple de l’orchestrateur) ; les dominos tombés dans une
  branche et debout dans l’autre (exemple de l’invalidation en cascade) ; le bouton d’appel d’ascenseur déjà
  allumé (exemple de l’idempotence).
- Dessinés en SVG, parce que les valeurs doivent être exactes : la clé de cache de B9 (exemple) ; un fichier
  tronqué qui change d’empreinte (volet de l’empreinte) ; le tableau de la règle de reprise ; la synthèse « ce
  que protège chaque étape ».

## Points à trancher par l’auteur

- La clé de cache cite la graine 11 et les 100 arbres de la fiche du candidat (leçon précédente) ; le commit
  3f2c et l’image 7d1e sont des valeurs fictives abrégées.
- L’illustration d’ouverture existante (serveurs devant une pompe) a été gardée : elle montre déjà la situation.

## Vérification indépendante (2026-12-19)

Faite par un agent distinct de celui qui a repris la leçon. Calculs refaits (5, 45 et 50 minutes ; 85 % ;
68 % ; 17 + 3 + 8 + 172 = 200), les huit nouveaux visuels regardés, `pnpm valider` sans erreur.

- **Kubeflow Pipelines, vérifié sur la page « Use caching »** : la page dit que KFP réutilise les sorties
  d’un composant relancé avec les mêmes entrées et paramètres, si la sortie est encore disponible, et que le
  cache est activé par défaut. Elle ne parle pas de « définition ». Le volet de la règle de reprise suit
  désormais la page, et explique pourquoi l’aval est recalculé (ses entrées changent).
- **Airflow, vérifié sur la page « Best practices »** : la page demande que les tâches produisent le même
  résultat à chaque relance, déconseille INSERT (lignes en double) et recommande UPSERT. L’affirmation était
  juste ; reformulée pour nommer INSERT et décrire l’UPSERT exactement (insérer si absent, mettre à jour si
  présent), et « ainsi » / « therefore », qui suggéraient une déduction, remplacés par « par exemple ».
- Introduction française : la fin du bloc contenait « fictifs.sources: » (clé YAML collée au texte, visible
  sur la page) ; corrigé.
- « travailleurs (workers) » : terme double ajouté ; « numéro de version (commit) » devient « identifiant de
  version (commit) », un commit étant désigné par une empreinte, pas un numéro.
- `alt` de `coupure.webp` (deux langues) : la lumière de secours annoncée n’apparaît pas sur l’image ;
  retirée.
- `lecon.en.yaml` avait été réécrit en fins de ligne CRLF (tout le fichier) ; remis en LF comme dans le dépôt.

Images regardées et acceptées : les quatre SVG (valeurs conformes au texte, aucune faute) et les quatre
photos générées (capteur bien sur le palier entre pompe et moteur, serveur du bas éteint, dominos tombés
d’un côté seulement, bouton d’appel allumé ; ni texte, ni logo, ni personne).
