# Seconde relecture de lisibilité — lot 15, systèmes multi-agents

Date : 2026-12-18. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md),
selon le [plan de la seconde passe](../superpowers/plans/2026-12-17-relecture-lisibilite-superieur.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur.

Leçon : `concevoir-des-systemes-multi-agents` (brouillon, 7 chapitres, 48 cartes). Pas de compte rendu de première
passe : contexte pris dans [TODO.md](../../TODO.md), la
[conception](../superpowers/specs/2026-12-17-systemes-multi-agents-design.md) et la
[fiche de faits](../recherche/2026-12-17-systemes-multi-agents-faits.md). Chaque correction est faite dans
`lecon.yaml` et reportée dans `lecon.en.yaml`, sans changement de chapitre, de carte, d’image ni de statut.

Fil rouge vérifié contre les cours LangGraph, Claude Agent SDK et MCP (lus sans être modifiés) : v2.14 à 14 h 02,
pool de 40 à 10, environ 3 % des requêtes jusqu’au délai de 30 s, 412 lignes « pool exhausted » entre 14 h 05 et
14 h 40, p99 de /commandes de 1,1 s à 30 s, R-1042 (504, 30 004 ms, attente 29 960 ms), R-1043 (200, 180 ms),
R-1044 (504, 30 001 ms, attente 29 985 ms), outils `chercher_logs`, `latence_p99`, `lister_deploiements`,
`trace_requete` et champs `statut`, `duree_ms`. Tout concorde avec le cours MCP.

`pnpm valider` : 0 erreur. Les avertissements de cette leçon (longueur des lignes de formule) sont identiques à
l’état de départ.

## Ce qui tient

- Calculs refaits : écarts +4, −29 820 et +1 ms ; délai porté à 31 s, 30 004 − 31 000 = −996 ms ; R-1046,
  29 940 − 30 000 = −60 ; série 4 + 3 + 2 = 9 s, parallèle max(4, 3) + 2 = 6 s, gain 3 s sur 9 ; lecture des
  déploiements à 1 s, toujours 6 s ; file d’attente, retour à 9 s ; grille 3 + 2 + 2 + 2 + 1 = 10 ; 6 essais
  acceptés sur 10.
- La question d’ouverture (« faut-il répartir l’analyse ? ») est posée dans l’introduction et tranchée par la
  carte « recommandation », avec la condition qui ferait changer d’avis.
- Chaque chapitre a sa panne, son diagnostic et sa correction. Les deux contrôles (forme, puis faits) restent
  bien séparés d’un bout à l’autre.

## Défauts corrigés, du plus gênant au moins gênant

1. **Carte « délégation supervisée »** : « La délégation supervisée s’implémente donc souvent avec des
   sous-agents […], la carte suivante. » La carte suivante est le transfert, le sous-agent vient deux cartes plus
   loin. Le lecteur cherche le lien entre délégation et transfert. Dans la même carte, le « superviseur » réunit
   les résultats, comme le « coordinateur » défini une carte plus tôt : il faut deviner ce qui les distingue.
   **Correction** : « présentés deux cartes plus loin » et « Contrairement au coordinateur de la carte
   « dépendance », qui est du code, le superviseur est un agent : le modèle choisit quoi demander, à qui, et quand
   redemander. »
2. **Carte « transfert de la conversation »** : « poser des questions à l’ingénieur d’astreinte ». Le lecteur ne
   sait pas qui est l’utilisateur, ni qui est « l’accueil », nommé dans le schéma puis dans la panne des renvois
   sans être présenté. L’exercice (« L’interlocuteur de la personne change-t-il ? ») suppose qu’il le sait.
   **Correction** : « l’utilisateur est l’ingénieur d’astreinte. Il parle d’abord à l’accueil, l’agent qui reçoit
   les demandes. L’accueil transfère la conversation à l’expert du paiement… »
3. **Carte « contradiction »** : « Un lecteur annonce un pool de 40 connexions, un autre résultat suppose 10. »
   Seul le lecteur des déploiements lit la taille du pool : quel « autre résultat » ? La question du chapitre
   parle pourtant de « deux lecteurs », et la carte suivante d’un vote entre lecteurs. **Correction** : « Le
   lecteur des déploiements annonce un pool de 40 connexions ; un second lecteur du même historique en
   rapporte 10. » Puis « Le premier lecteur a bien lu… ».
4. **Carte « recommandation »** : « Des essais avec des sorties simulées vérifient la coordination ». Ces
   sorties simulées viennent de l’atelier du brouillon, non repris : le cours ne les a jamais présentées, et le
   lecteur cherche les résultats du banc d’essai, qui ne sont donnés nulle part. **Correction** : « le cours ne
   donne pas de résultats d’essais, ils restent à mesurer. Des essais où les lecteurs sont remplacés par des
   sorties fixées à l’avance vérifient la coordination… »
5. **Carte « mesure manquante »** : « R-1043 ne fournit aucun historique avant la mise à jour ». Une requête
   n’a pas d’historique : le lecteur doit deviner qu’il manque des traces d’avant le déploiement. **Correction** :
   « les trois requêtes témoins datent d’après la mise à jour. Aucune trace d’avant ne montre comment une
   requête comme R-1043 se comportait avec 40 connexions. » La grille suit : « l’absence de traces d’avant la mise
   à jour ». Le cours MCP dit la même chose (« Trois requêtes tracées après le déploiement ne permettent pas d’estimer son effet causal »).
6. **Carte « workflow à rôles »** : « Dans le parcours réparti de ce cours » : ce parcours n’est présenté qu’au
   chapitre 7. **Correction** : « Dans le parcours réparti que le chapitre 7 compare à un agent seul ».
7. **Carte « contrat de tâche »** : le contrat exige « la ligne de log d’où vient chaque valeur », mais l’exemple
   JSON ne la montre pas, alors que la carte « vérification des faits » s’appuie sur elle. **Correction** :
   « Pour rester lisible, l’exemple ci-dessous omet le champ qui cite la ligne de log. »
8. **Carte « processus hiérarchique »** : « Il demande un modèle ou un agent responsable… enregistre ses
   décisions » : « il » peut désigner le processus ou le responsable. **Correction** : « Ce processus exige un
   modèle ou un agent pour le rôle de responsable […] : enregistre les décisions du responsable… »
9. **Carte « agents de workflow »** : « Google ADK compose des agents […], sans consulter de modèle » peut se
   lire comme des agents sans modèle. **Correction** : « cet enchaînement ne consulte aucun modèle ».
10. **Mot-clé « écart au seuil »** : partout ailleurs, et dans l’exercice du même chapitre, on parle d’« écart au
    délai ». **Correction** : mot-clé « écart au délai » (*gap to the timeout*).
11. **Carte « essais rejetés »** : le schéma oppose « system A » et « system B », alors que A et B désignent les
    deux lecteurs depuis le chapitre 3. **Correction** : « Dans le schéma, system A est l’agent seul et system B
    le parcours réparti. »
12. **Carte « retour à la source »** : « rendre la note fausse », « voter sur la même note » : la « note » n’a
    pas été présentée, il s’agit de l’historique des déploiements. **Correction** : « l’historique ».
13. **Introduction et carte « dossier d’enquête »** : le pool de connexions et le p99 ne sont pas définis, alors
    que les cours voisins le font. **Correction** : « c’est-à-dire le nombre de connexions disponibles en même
    temps » ; « le p99 de la route /commandes, la durée sous laquelle passent 99 % des requêtes » ; « de l’API
    commandes » ajouté au déploiement v2.14, comme dans le cours MCP.
14. **Petites précisions** : exercice du chapitre 3, « 30.002 au lieu de 30002 » ne correspond à aucune requête,
    remplacé par R-1042 et 30.004 ; « les lignes de log » (calcul déterministe) ; « son budget, par exemple dix
    étapes » (condition d’arrêt) ; « un agent responsable » (trop d’agents) ; « Le lecteur A / B » (isolation) ;
    le rapport de « l’agent de l’équipe paiement (carte suivante) » (A2A).

## Points pour l’auteur

- **Le parcours « seul » du banc d’essai n’est pas celui que le cours recommande.** Le chapitre 7 compare un
  agent seul, qui « transmet tout le dossier à un seul appel », à un parcours réparti. La recommandation finale
  est une troisième architecture, le calcul déterministe suivi d’une synthèse, la « référence à battre » du
  chapitre 1. Le lecteur peut se demander pourquoi on ne compare pas cette référence. Le brouillon fait la même
  chose (« Le parcours solo transmet les deux documents au modèle »). Faut-il dire que le parcours seul calcule
  lui aussi les écarts par programme (la carte « processus hiérarchique » demande que seule l’organisation
  change), ou garder la comparaison telle quelle ?
- **Mesure manquante sur R-1043** : la correction 5 interprète la phrase du brouillon (« A13 ne fournit aucun
  historique avant mise à jour ») comme l’absence de traces d’avant le déploiement. À confirmer.
- **Ce que relie le pool, d’un cours à l’autre** (hors de cette leçon, non corrigé) : le cours MCP et le cours
  LangGraph disent que le service de paiement prend ses connexions vers sa base ; le cours Claude Agent SDK
  parle de connexions « vers le service de paiement ». Cette leçon reste neutre (« connexions disponibles en
  même temps »).
- Question déjà ouverte dans TODO.md : un seul nom pour « workflow » / « parcours » entre les leçons 22 et 25.
  Cette leçon emploie « workflow à rôles » pour le motif et « parcours » pour les deux architectures comparées.
  Elle n’est pas modifiée sur ce point.

## Images à signaler

- `46-rejets.webp` : « system A » et « system B » entrent en conflit avec les lecteurs A et B du reste du cours.
  Le texte précise désormais lequel est lequel ; des libellés « solo » et « split » seraient plus clairs.
- `35-output-key.webp` : les clés s’appellent `waits` et `pool_size`, alors que le chapitre 4 et
  `22-cle.webp` emploient `logs` et `deploys`. Ce n’est pas faux (ce sont deux outils), mais c’est le même
  exemple sous deux noms.
- Les autres schémas suivent le texte. `05-workflow.webp` montre les deux lectures en série, ce qui convient au
  motif du workflow (le chapitre 2 les met ensuite en parallèle).

## Vérification

Relecture indépendante du diff (`lecon.yaml` et `lecon.en.yaml`) et de ce compte rendu, le 2026-12-18.

Confirmé :

- **Superviseur / coordinateur** : la carte « dépendance » définit le coordinateur comme « la partie du
  programme qui lance les branches et réunit leurs résultats » ; tous ses autres emplois (vérification des faits,
  état partagé, A2A, banc d’essai) restent du code. Le superviseur décrit comme un agent dont le modèle choisit
  quoi demander correspond au motif subagents de LangChain cité juste après. Ordre des cartes vérifié : le
  sous-agent comme outil vient bien deux cartes après la délégation supervisée, et la carte qui suit A2A parle
  bien du rapport de l’agent de l’équipe paiement.
- **R-1043 et traces d’avant le déploiement** : cohérent avec le cours MCP (rapport final et question sur
  « trois requêtes tracées après le déploiement ») ; la grille de notation suit la même formulation, total
  toujours 3 + 2 + 2 + 2 + 1 = 10.
- **Exercice 30.004** : R-1042 dure 30 004 ms partout dans la leçon (témoins, contrat JSON, écarts, délai porté
  à 31 s) ; un nombre décimal viole la « durée entière en millisecondes » du contrat, donc la validation de la
  structure reste la bonne réponse.
- **Pool et p99** : définitions justes, identiques en sens à celles du cours MCP (« de l’API commandes », « la
  durée sous laquelle passent 99 % des requêtes ») ; la définition du pool reste volontairement neutre sur la
  cible des connexions.
- Autres corrections : justes, alignées entre français et anglais, sans image, slug ni statut changés. Le
  mot-clé « écart au seuil » n’était repris nulle part ailleurs.
- `pnpm valider` : 0 erreur ; les seuls avertissements de la leçon portent sur la longueur de lignes de formule
  non touchées.

Corrigé : dans ce compte rendu, la citation du cours MCP (défaut 5), qui ne reprenait pas son texte exact.

## Décisions appliquées le 19 décembre

Chaque changement est fait dans `lecon.yaml` et reporté dans `lecon.en.yaml`.

1. **Fil rouge F1 et F2 (pool et v2.14)** : décision appliquée dans l’introduction. Elle disait seulement que la
   v2.14 « a réduit de 40 à 10 le pool de connexions du service de paiement ». Elle dit désormais : « L’API
   commandes, qui sert la route /commandes, appelle le service de paiement. Ce service ouvre vers sa base de
   données un pool de connexions […]. Le déploiement v2.14 de l’API commandes, à 14 h 02, a réduit ce pool de 40
   à 10 : ce déploiement embarquait aussi la configuration du service de paiement. Quand le pool est saturé, les
   requêtes attendent une connexion libre, et la passerelle coupe à 30 s avec une erreur 504. » Aucun autre
   passage de la leçon ne dit vers quoi vont les connexions ; rien d’autre à aligner.
2. **Banc d’essai du chapitre 7** : comparaison et chiffres gardés, aucun résultat ajouté. Carte « banc
   d’essai » : « La référence à battre du chapitre 1, un calcul déterministe puis une synthèse, n’entre pas dans
   ce banc. Le banc mesure seulement ce que change la répartition du travail entre plusieurs appels au modèle, à
   dossier égal. » Carte « recommandation » : « Pourquoi revenir à la référence du chapitre 1, absente du banc ?
   Le banc mesure ce que gagne la répartition entre plusieurs appels au modèle. Or la référence n’a pas besoin de
   ce gain : les écarts se calculent sans modèle, et un seul appel suffit pour la synthèse. »
3. **Mesure manquante sur R-1043** : interprétation confirmée (absence de traces d’avant le déploiement), rien
   changé.
4. **Schéma `46-rejets`** : libellés « system A » / « system B » remplacés par « solo » / « split », comme dans
   `41-banc`. Alt : « L’agent seul et le parcours réparti font dix essais chacun ; le parcours réparti en rejette
   quatre […]. solo 10 runs 0 rejected · split 10 runs 4 rejected ». Carte : « Dans le schéma, solo désigne
   l’agent seul et split le parcours réparti. »
5. **Schéma `35-output-key`** : la carte décrit les mêmes lecteurs que le chapitre 4 (logs et déploiements), donc
   clés alignées sur `22-cle` : `waits` → `logs`, `pool_size` → `deploys`, dans le schéma, l’alt et le code
   (`output_key="logs"`, `"Attentes : {logs}. Pool : {deploys}."`). Phrase ajoutée : « C’est la règle « une clé
   par branche » du chapitre 4, avec les mêmes clés : logs pour les attentes, deploys pour la taille du pool. »
6. **« workflow » / « parcours »** : rien changé (question traitée ailleurs).

Seuls `46-rejets.webp` et `35-output-key.webp` ont changé à la reconversion ; les deux images ont été
regardées (libellés lisibles, rien ne déborde). `pnpm valider` : aucune erreur pour cette leçon ; les seuls
avertissements restent ceux, anciens, sur la longueur des lignes de formule (mêmes cartes, mêmes nombres).

### Vérification des décisions

Vérification indépendante du 19 décembre (diff de la leçon, deux langues, schémas regardés).

- **F1 et F2** : l’introduction dit vers quoi va le pool (la base du service de paiement), qui appelle qui
  (l’API commandes appelle le service de paiement), pourquoi la v2.14 de l’API commandes change ce pool (le
  déploiement embarquait la configuration du service de paiement), et la coupure à 30 s avec un 504. Même sens en
  anglais. Aucun document fictif ni calcul touché.
- **Banc d’essai** : les deux paragraphes ajoutés (cartes « banc d’essai » et « recommandation ») ne donnent
  aucun chiffre et ne contredisent ni les écarts (+4, −29 820, +1 ms) ni l’exemple des 4 essais rejetés sur 10.
  La référence du chapitre 1 reste la recommandation ; le banc compare l’agent seul et le parcours réparti.
- **Schéma `46-rejets`** : « solo » / « split », comme dans `41-banc` ; alt et carte alignés dans les deux
  langues ; image regardée, rien ne déborde.
- **Schéma `35-output-key`** : clés `logs` et `deploys`, comme `22-cle` et la carte « une clé par branche » du
  chapitre 4 ; le code (`output_key="logs"` pour `lecteur_logs`, consigne `{logs}` / `{deploys}`) et l’alt
  concordent avec le dessin ; image regardée, rien ne déborde.
- YAML valide ; `pnpm valider` : aucune erreur sur cette leçon, seulement les avertissements anciens de longueur
  des lignes de formule (la ligne de la consigne de synthèse est plus courte qu’avant).

Verdict : conforme, aucune correction nécessaire.
