# Relecture pour comprendre — Construire des agents avec LangGraph

Date : 2026-12-17. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md).
Difficultés **repérées lors de la relecture éditoriale, sans essai avec un lecteur**.
Leçon : [lecon.yaml](../../contenu/superieur/data-sciences/construire-des-agents-avec-langgraph/lecon.yaml),
version française seulement, six chapitres. Public : ingénieurs IA, lecteurs dyslexiques ; une idée par carte ;
compléments repliés ; schémas lus par leurs textes alternatifs.

Aucun fichier de leçon n'a été modifié. Les faits techniques ont été vérifiés par un autre agent contre
[la fiche de faits](../recherche/2026-12-17-langgraph-faits.md) ; ils ne sont pas repris ici. La relecture porte
sur la compréhension : ce que le lecteur doit deviner pour savoir écrire la spécification d'un agent en phrases
ou en schéma.

## Ce qui tient

- Le fil rouge est solide et chiffré de bout en bout : déploiement v2.14 à 14 h 02, premières 504 à 14 h 07,
  pool passé de 40 à 10, 412 lignes « pool exhausted », p99 de 1,1 s à 30 s, délai de passerelle de 30 s,
  fil INC-2291. Les chiffres concordent d'un chapitre à l'autre.
- Chaque chapitre s'ouvre sur un problème situé et se ferme sur une panne racontée en trois temps (symptôme,
  diagnostic, correction). C'est exactement le geste « lire une trace pour diagnostiquer » annoncé.
- Le code reste dans les compléments, en deux ou trois lignes. Les cartes parlent en phrases de spécification.
- Le critère workflow / agent (qui choisit l'action suivante) est clair et repris dans les questions.
- La règle « aucune modification sans accord humain » est posée dans l'introduction, tenue par les outils en
  lecture seule (chapitre 3), puis prouvée par la trace et le jeu d'incidents (chapitre 6). L'enjeu n'arrive
  pas tard.
- Les exercices de règle de fusion et de preuve identifiée donnent un indice de méthode, jamais la réponse.

## Défauts, du plus important au moins important

### 1. L'architecture de l'agent change trois fois sans être dite

**Où.** Chapitre 2 (transition conditionnelle), chapitre 3 (toutes les cartes), chapitre 5 (sous-graphe,
découpage en modules), chapitre 6 (spécification complète).

**Passages.** Chapitre 2 : « Après l'analyse, une règle choisit les sources à consulter. » Chapitre 3 : « Au
premier tour, le modèle reçoit le ticket. » Chapitre 5, schéma du découpage : « START → analyze → collect →
verify → write report → END ». Chapitre 6, liste de contrôle : « nœuds: analyser, une collecte en parallèle,
verifier, rediger, valider » puis « arrêt: un budget d'appels d'outils, […] une sortie de boucle vers
verifier ».

**Ce que le lecteur doit supposer.** Au chapitre 3, la boucle remplace-t-elle le routage et les nœuds de
collecte du chapitre 2 ? Le nœud analyser existe-t-il encore, puisque le modèle « reçoit le ticket » ? Au
chapitre 5, la collecte redevient quatre lectures parallèles fixes, sans modèle ni nœud outils : où est passée
la boucle ? La liste finale mélange les deux architectures. Le lecteur ne voit jamais le graphe entier, alors
que c'est précisément ce qu'il doit savoir dessiner.

**Correction proposée.** À la fin de l'introduction du chapitre 3 :

> La boucle remplace la règle de routage et les nœuds de collecte du chapitre 2. Le graphe devient : START →
> analyser → modèle ⇄ outils → verifier → rediger → END. L'analyse propose les hypothèses. La boucle cherche
> les preuves. verifier peut renvoyer vers le modèle s'il manque une source.

À la fin de l'introduction du chapitre 5 (choix à confirmer par l'auteur, voir point 1 ci-dessous) :

> La collecte change de rôle. Un sous-graphe lit d'abord les quatre sources en parallèle, sans boucle, pour une
> première vue d'ensemble. La boucle du chapitre 3 sert ensuite aux lectures ciblées.

Dans la liste de contrôle du chapitre 6, remplacer la ligne des nœuds par :

> - nœuds: analyser, la collecte en parallèle, la boucle modèle-outils, verifier, rediger, valider, plus le
>   nœud d'action.

### 2. Hypothèse, cause, fait : un même objet sous trois noms, et deux règles de preuve

**Où.** Chapitre 2 (spécification d'état, sortie structurée), chapitre 3 (vérification des preuves),
chapitre 5 (Send, découpage en modules).

**Passages.** Chapitre 2 : « hypothèses: liste de causes possibles » ; « Chaque fait cite au moins une preuve
de l'état » ; le fait « le pool du service de paiement est saturé depuis v2.14 ». Chapitre 3 : « un nœud
imposé contrôle chaque cause retenue » ; « Il faut deux preuves de sources différentes ». Chapitre 5 : « Les
résultats reviennent dans le champ hypotheses » ; « sortie les causes retenues ou écartées ».

**Ce que le lecteur doit supposer.** Que « pool saturé » est à la fois un fait (chapitre 2) et une cause à
vérifier (chapitre 3). Qu'une hypothèse devient une cause, puis un fait, sans savoir à quel moment ni qui le
décide. Si la règle est « une preuve » ou « deux sources ». Où sont rangées les causes retenues : aucun champ
de l'état ne les porte, et renvoyer les verdicts dans « hypothèses » avec la règle « ajouter » doublerait la
liste.

**Correction proposée.** Dans la spécification d'état (chapitre 2), remplacer la ligne des hypothèses par :

> - hypothèses: liste de causes possibles, proposées par l'analyse. verifier en retient une si deux preuves de
>   sources différentes la soutiennent. Il l'écarte si une preuve la contredit.

Seconde phrase de la carte « sortie structurée » :

> Chaque fait cite au moins une preuve. Une cause n'y entre qu'une fois retenue par verifier.

Première phrase de la carte « vérification des preuves » : « Après la boucle, un nœud imposé contrôle chaque
hypothèse. »

Complément de Send, seconde phrase du deuxième paragraphe :

> Chaque copie rend un verdict : retenue, écartée ou à compléter. Les verdicts reviennent dans un champ
> verdicts du parent, avec la règle « ajouter ».

### 3. « Vérification » désigne trois choses différentes

**Où.** Chapitre 2 (spécification d'état, sortie structurée, exercices de règle de fusion), chapitre 3
(vérification des preuves), chapitre 4 (erreur d'outil), chapitre 5 (Send).

**Passages.** « vérifications: liste d'actions à mener par un humain » ; « le graphe passe par un nœud de
vérification avant de rédiger » ; « La sortie mène à la vérification » ; « le rapport le dit dans sa partie
vérifications » ; « verifier_hypothese ».

**Ce que le lecteur doit supposer.** Que le champ « vérifications » (des tâches pour un humain) n'a rien à voir
avec le nœud verifier (une règle automatique sur les preuves). À l'exercice « Quelle règle de fusion pour ce
champ ? vérifications », il peut croire qu'il s'agit des résultats du nœud. Un lecteur dyslexique s'appuie sur
la forme du mot : ici la même forme porte trois sens.

**Correction proposée.** Renommer le champ et la partie du rapport « vérifications humaines » partout. Dans la
spécification d'état :

> - vérifications humaines: liste d'actions qu'un humain devra mener, par exemple « relancer la mesure du
>   p99 ». À ne pas confondre avec le nœud verifier, qui contrôle les preuves sans humain.

Première phrase de la carte « sortie structurée » : « Le rapport a trois parties : faits observés, hypothèses et
vérifications humaines. »

### 4. Le système en panne n'est jamais présenté

**Où.** Introduction de la leçon ; premières apparitions au chapitre 2 (sortie structurée), au chapitre 3
(observation) et au chapitre 5 (sous-agent).

**Passages.** « le pool du service de paiement est saturé » ; « il interroge le p99 de /commandes, qui passe de
1,1 s à 30 s » ; « 30 s, page Délais de la passerelle ».

**Ce que le lecteur doit supposer.** Que /commandes est une route de l'API, que l'API appelle un service de
paiement, que ce service tire ses connexions d'un pool, et que la passerelle coupe à 30 s. Sans ce schéma,
l'observation du chapitre 3 (« taille du pool de paiement passée de 40 à 10 » conduit à lire les logs de
paiement) est un raisonnement à deviner. Le p99 n'est pas défini.

**Correction proposée.** Après la deuxième phrase de l'introduction de la leçon :

> Le système est simple. Les clients appellent la route /commandes de l'API, à travers une passerelle. Pour
> chaque commande, l'API appelle le service de paiement. Ce service prend ses connexions à la base dans un pool
> de taille fixe. La passerelle attend au plus 30 s ; au-delà, elle renvoie 504.

Dans le complément « observation », après « il interroge le p99 de /commandes » : « (la durée sous laquelle
passent 99 % des requêtes) ».

### 5. L'heure du déploiement : trouvée par l'analyse, absente du ticket

**Où.** Introduction de la leçon, introduction du chapitre 2, spécification d'état, preuve écrasée.

**Passages.** Le ticket : « Depuis le dernier déploiement, notre API retourne parfois une erreur 504. »
Spécification : « preuves […] ajoutés par l'analyse (ce que dit le ticket) ». Preuve écrasée : « le rapport
ne cite plus l'heure du déploiement, pourtant trouvée par l'analyse ».

**Ce que le lecteur doit supposer.** Le nœud analyser ne lit que le ticket, et le ticket ne donne aucune heure.
L'introduction du chapitre 2 donne 14 h 02 comme un fait du narrateur, pas comme une donnée du ticket. Le
lecteur doit deviner d'où l'analyse tire « déploiement v2.14 à 14 h 02 », alors que toute la panne du chapitre 2
repose sur cette preuve.

**Correction proposée.** Après le ticket, dans l'introduction de la leçon :

> Le ticket porte aussi deux horaires : déploiement v2.14 à 14 h 02, premières erreurs 504 à 14 h 07.

Dernière phrase de l'introduction du chapitre 2 : « Le ticket donne deux horaires : le déploiement v2.14 à
14 h 02 et les premières erreurs 504 à 14 h 07. » Première phrase de la carte « preuve écrasée » : « Panne : le
rapport ne cite plus l'heure du déploiement, relevée dans le ticket par l'analyse. »

### 6. La preuve dupliquée ne peut pas tromper la règle des deux sources

**Où.** Chapitre 4, carte « preuve dupliquée ».

**Passages.** « le rapport annonce « deux preuves indépendantes » de la saturation, alors qu'il s'agit de la
même ligne de log » ; « Le compteur de sources du nœud verifier a donc été trompé. »

**Ce que le lecteur doit supposer.** Au chapitre 3, verifier exige deux preuves de **sources différentes**. Deux
copies de la même ligne viennent de la même source, les logs de paiement. Un lecteur attentif conclut que la
règle n'est pas trompée, et ne comprend plus la panne. Il doit supposer que verifier compte des preuves, pas des
sources, ce qui contredit le chapitre 3.

**Correction proposée.** Complément, symptôme : « Symptôme : le rapport cite deux fois la même ligne « pool
exhausted », comme s'il s'agissait de deux constats. » Remplacer le dernier paragraphe par :

> La règle de verifier, deux sources différentes, n'est pas trompée : les deux lignes viennent des mêmes logs.
> Mais le rapport l'est. Et toute règle qui compte des preuves le serait aussi. Deux corrections : reprendre
> sans nouvelle entrée, et identifier chaque preuve.

### 7. La carte « reprise » tait la condition dont dépend la panne suivante

**Où.** Chapitre 4, carte « reprise » (et carte « preuve dupliquée »).

**Passages.** « Après une panne, on relance le même fil et le graphe repart du dernier checkpoint. » La
précision « sans nouvelle entrée » n'est que dans le complément.

**Ce que le lecteur doit supposer.** Que relancer le fil suffit, quelle que soit l'entrée. Trois cartes plus
loin, la panne vient justement d'une relance avec le ticket en entrée. Le texte visible ne permet pas de la
prévoir.

**Correction proposée.** Phrases de la carte :

> Après une panne, relance le même fil sans nouvelle entrée : le graphe repart du dernier checkpoint.
> Avec une nouvelle entrée, il repartirait de START. Le nœud interrompu, lui, recommence depuis son début.

### 8. La vérification annonce deux issues, il y en a trois

**Où.** Chapitre 3, carte « vérification des preuves ».

**Passages.** Carte : « Il faut deux preuves de sources différentes, sinon on repart chercher. » Complément :
« « Requête lente en base » n'a qu'une mesure, et elle la contredit […] : la cause est écartée. »

**Ce que le lecteur doit supposer.** D'après la carte, une seule source fait repartir chercher. Le complément
écarte pourtant « base lente », qui n'a qu'une source. Le lecteur doit deviner une troisième issue, la preuve
contraire. « elle la contredit » a deux pronoms dont il faut chercher les référents.

**Correction proposée.** Seconde phrase de la carte :

> Deux preuves de sources différentes : retenue. Une preuve contraire : écartée. Sinon, retour à la boucle si
> le budget le permet.

Dans le complément : « « Requête lente en base » n'a qu'une mesure, la durée des requêtes SQL. Cette durée est
restée stable : la mesure contredit l'hypothèse, qui est écartée. »

### 9. « Étape » a quatre sens

**Où.** Chapitres 1 à 5 : nœud, transition, budget, checkpointer, exécution durable, superstep.

**Passages.** « Chaque étape de l'enquête devient un nœud » ; « un champ etapes compte les appels d'outils » ;
« recursion_limit plafonne le nombre d'étapes d'une exécution » ; « Le checkpointer enregistre l'état à la fin
de chaque étape du graphe » ; au chapitre 5 seulement : « Un superstep est une étape où tous les nœuds prêts
tournent ensemble ».

**Ce que le lecteur doit supposer.** Que le champ etapes ne compte pas les mêmes étapes que recursion_limit. Que
« l'étape du graphe » du chapitre 4 est le superstep défini au chapitre suivant. Avec le budget à 8 et la
limite à 40, il ne peut pas savoir ce que chaque nombre compte.

**Correction proposée.** Renommer le champ du budget appels_outils : « Le premier est dans l'état : un champ
appels_outils compte les appels d'outils […] ». Seconde phrase du complément « budget » : « recursion_limit
plafonne le nombre d'étapes du graphe, pas le nombre d'appels d'outils. » Première phrase de la carte
« checkpointer » :

> Le checkpointer enregistre l'état entre deux étapes du graphe. Une étape du graphe est un tour où tournent
> tous les nœuds prêts ; le chapitre 5 la nomme superstep.

Carte « nœud » (chapitre 1), seconde phrase : « Chaque geste de l'enquête devient un nœud : analyser, chercher
dans la documentation, lire les logs, rédiger. » (Le schéma montre quatre nœuds, la carte en citait trois.)

### 10. Checkpointer et exécution durable se contredisent

**Où.** Chapitre 4, cartes « checkpointer » et « exécution durable ».

**Passages.** « Le checkpointer enregistre l'état à la fin de chaque étape du graphe. » Puis : « exit: sauvegarde
seulement à la fin » ; « Le mode sync sauvegarde chaque étape avant de lancer la suivante. »

**Ce que le lecteur doit supposer.** Si le checkpointer sauvegarde déjà chaque étape, à quoi servent les modes ?
Le lecteur ne voit pas que le mode décide du moment de la sauvegarde, et que le mode exit supprime les
sauvegardes intermédiaires.

**Correction proposée.** Phrases de la carte « exécution durable » :

> Le mode de durabilité choisit quand la photo de l'état est écrite : à la fin seulement (exit), pendant
> l'étape suivante (async) ou avant elle (sync).
> Pour une enquête longue, choisis sync : une panne ne fait perdre que l'étape en cours.

### 11. Aucun modèle de spécification complète avant l'exercice final

**Où.** Chapitre 6, carte « spécification complète ».

**Passages.** « Exercice : spécifie l'agent pour un nouvel incident […]. Compare ta réponse à la liste de
contrôle ». La liste ne contient pas de ligne « transitions » ; le texte alternatif non plus (« spec · state ·
nodes · read-only tools · stop rule · interrupt · report »).

**Ce que le lecteur doit supposer.** La forme d'une spécification entière. Le but de la leçon est de savoir
l'écrire, mais les morceaux sont dispersés sur six chapitres et jamais réunis pour le ticket 504. La liste de
contrôle oublie les transitions, l'un des trois mots qui « décrivent tout graphe » au chapitre 1.

**Correction proposée.** Au début du complément, avant l'alerte disque (à aligner sur le choix du défaut 1) :

> ## Modèle : l'agent du ticket 504
>
> - état: incident (remplacer) ; preuves identifiées par source, horodatage et texte (ajouter sans doublon) ;
>   hypothèses (ajouter) ; verdicts (ajouter) ; vérifications humaines (ajouter) ; erreurs (ajouter) ; messages
>   (add_messages) ; appels_outils (compteur) ; rapport (remplacer) ; décision (remplacer).
> - nœuds: analyser (modèle) ; collecte (sous-graphe, quatre lectures en parallèle) ; modèle et outils
>   (boucle) ; verifier (règle écrite) ; rediger (modèle, sortie structurée) ; valider (interruption) ;
>   revenir_en_arriere (seule action qui modifie).
> - transitions: START → analyser → collecte → modèle. Modèle → outils tant qu'il demande un outil et que le
>   budget le permet, sinon → verifier. verifier → modèle s'il manque une source, sinon → rediger. rediger →
>   valider. valider → revenir_en_arriere si « approuvé », sinon → END. revenir_en_arriere → END.
> - outils: lire_logs, interroger_metriques, chercher_docs, lister_deploiements, tous en lecture seule.
> - arrêt: huit appels d'outils, recursion_limit à 40.
> - exécution: PostgresSaver, thread_id égal au numéro d'incident, durabilité sync.

Dans la liste de contrôle, ajouter après la ligne des nœuds :

> - transitions: chaque chemin de START à END, la sortie de boucle vers verifier, un seul chemin vers l'action,
>   à travers valider.

### 12. La décision « ajoutée au rapport » contredit la règle « remplacer »

**Où.** Chapitre 6, carte « validation humaine » ; chapitre 2, règle de fusion.

**Passages.** « Un refus est enregistré dans le rapport » ; « Le nœud valider ajoute la décision au rapport ».
Chapitre 2 : rapport « remplace » ; « Un piège fréquent : choisir « ajouter » pour le rapport. »

**Ce que le lecteur doit supposer.** Comment valider ajoute quelque chose à un champ qui remplace : réécrit-il
tout le rapport ? Le rapport est rédigé avant la validation. Le lecteur qui a bien retenu le chapitre 2 bute ici.

**Correction proposée.** Seconde phrase de la carte : « Un refus est enregistré dans le champ décision, et aucune
action n'a lieu. » Dans le complément, remplacer la phrase sur le rapport par :

> Le nœud valider écrit la décision dans un champ décision, qu'elle soit approuvée ou refusée. Le rapport, déjà
> rédigé, ne change pas. La fiche remise à l'équipe montre les deux.

### 13. Des champs entrent dans l'état sans ligne de spécification

**Où.** Chapitre 2 (spécification d'état), chapitre 3 (nœud modèle, budget), chapitre 4 (erreur d'outil).

**Passages.** Chapitre 2 : « Si un champ n'a pas de ligne dans la spécification, aucun nœud ne devrait
l'écrire. » Puis, sans ligne ajoutée : « l'état reçoit un champ de plus : messages » (complément seulement) ;
« un champ etapes compte les appels d'outils » ; « une entrée dans un champ erreurs ». La carte visible dit
seulement « Le nœud modèle envoie au LLM l'historique des messages ».

**Ce que le lecteur doit supposer.** Que la règle du chapitre 2 ne vaut plus. Que « l'historique des messages »
est un champ de l'état. Le texte visible du nœud modèle ne le dit pas.

**Correction proposée.** Fin de l'introduction du chapitre 3 : « L'état gagne deux champs : messages, la
conversation avec le modèle, et appels_outils, le compteur du budget. » Première phrase de la carte « nœud
modèle » : « Le nœud modèle envoie au LLM le champ messages, nouveau dans l'état, et la liste des outils. »
Dans le complément « erreur d'outil », après la première phrase du premier paragraphe : « Ajoute la ligne à la
spécification : erreurs, liste des sources indisponibles, règle « ajouter ». »

### 14. Les schémas nomment les nœuds en anglais, le texte en français

**Où.** Tous les chapitres ; textes alternatifs des schémas 10, 17, 18, 39, 46, 49, 51, 54 ; carte Send.

**Passages.** Texte : analyser, lire_logs, verifier, rediger, valider, revenir_en_arriere, collecte.
Schémas : « analyze », « read logs », « check », « write report », « validate », « roll back », « collect ».
Send : « dans le champ hypotheses du parent ». Chapitre 1 : « après « collecter », toujours « vérifier » ».

**Ce que le lecteur doit supposer.** Que check et verifier, write report et rediger, roll back et
revenir_en_arriere sont les mêmes nœuds. Pour un lecteur dyslexique, apparier deux formes écrites différentes à
chaque schéma est un coût réel, surtout quand le schéma doit montrer la spécification.

**Correction proposée.** Dans le complément « START et END » (chapitre 2), ajouter un dernier bloc :

> Sur les schémas, les nœuds portent un nom anglais. Correspondance :
>
> - analyser: analyze
> - lire_logs: read logs
> - verifier: check
> - rediger: write report
> - valider: validate
> - revenir_en_arriere: roll back

Dans Send : « dans le champ verdicts du parent » (voir défaut 2). Au chapitre 1 : « après « collecte »,
toujours « verifier » ».

### 15. Deux reprises différentes sous le même mot

**Où.** Chapitre 4, carte « reprise » ; chapitre 6, carte « reprise par commande ».

**Passages.** Chapitre 4 : « on relance le même fil » sans nouvelle entrée. Chapitre 6 : « on invoque le graphe
sur INC-2291 avec une commande de reprise qui porte la décision ».

**Ce que le lecteur doit supposer.** Si la reprise après une interruption est la même que la reprise après une
panne. Le chapitre 4 vient d'apprendre qu'une entrée à la relance crée un doublon ; le chapitre 6 en donne une.
« Commande » croise aussi la route /commandes du fil rouge.

**Correction proposée.** Seconde phrase de la carte « reprise par commande » :

> Ce n'est pas la reprise après panne du chapitre 4 : la relance porte ici la réponse de l'humain, et cette
> réponse devient la valeur que renvoie l'interruption.

Dans le complément : « une commande de reprise (Command), sans rapport avec la route /commandes ».

## Suite donnée

Toutes les corrections sont faites dans les deux langues ([lecon.en.yaml](../../contenu/superieur/data-sciences/construire-des-agents-avec-langgraph/lecon.en.yaml)).

- Défaut 1 : décision de l’auteur du 17 décembre, l’agent final fait une collecte en parallèle puis une
  boucle ciblée. Les chapitres 3 et 5 annoncent la version de l’agent qu’ils construisent. La boucle ciblée
  part de verifier quand une source manque et y revient : le chemin principal des schémas 39 et 46 reste
  juste, sans les redessiner.
- Défauts 2, 12 et 13 : nouveaux champs verdicts, décision, messages et appels_outils, chacun avec sa
  ligne de spécification ; une hypothèse ne devient un fait qu’une fois retenue.
- Défaut 3 : le champ s’appelle « vérifications humaines » (« human checks » sur les schémas 14, 15, 19 et
  21, redessinés).
- Défaut 9 : le champ du budget s’appelle appels_outils ; le superstep n’est pas nommé avant le chapitre 5.
- Défaut 11 : nouvelle carte « graphe complet » au chapitre 6, avec le graphe final (schéma 55) et la
  spécification complète du ticket 504 ; la liste de contrôle reçoit la ligne des transitions (schéma 56,
  redessiné avec « edges »).
- Défaut 14 : correspondance des noms dans le complément « START et END », en français seulement (la
  version anglaise emploie déjà les noms des schémas).
- Défauts 4 à 8, 10 et 15 : corrigés comme proposé, avec des formulations raccourcies là où la carte devait
  garder deux phrases.
