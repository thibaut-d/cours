# Relecture — Automatiser des tâches avec Claude Agent SDK

Date : 2026-12-17. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md),
section « Vérifier aussi la lecture sur une carte », et les parties TP et exemples pour les cartes de panne et
les exercices. Difficultés **repérées lors de la relecture éditoriale**. Aucun essai n'a encore eu lieu avec un
lecteur. Leçon : [lecon.yaml](../../contenu/superieur/data-sciences/automatiser-des-taches-avec-claude-agent-sdk/lecon.yaml)
(6 chapitres, 64 cartes, brouillon). Première lecture faite sur le texte visible, compléments repliés. Les
`enSavoirPlus` n'ont été ouverts qu'ensuite, pour chercher le fait qui permet la réparation.

Lecteur visé : un étudiant en ingénierie IA qui devra **spécifier** l'agent (objectif, preuves, outils,
permissions, limites, sessions, sous-agents, hooks, évaluation) plus souvent qu'il ne l'écrira.

## Ce qui tient

- Le fil de l'incident 504 tient du début à la fin. On retrouve les mêmes fichiers, les mêmes chiffres (pool de
  40 à 10, p99 de 1,1 s à 30 s, passerelle à 30 s) et la même version v2.14.
- Les cartes de panne suivent toutes le schéma panne, diagnostic, correction. Elles enseignent un vrai jugement
  (« outil resté disponible », « rapport vide », « instruction reprise »).
- Les calculs sont justes : quatre tours dans la boucle du chapitre 1, trace à 3 appels et 2 tours, limite
  minimale de 3, budget à 1,08 $ après une réponse de 0,23 $, 80 %, 6 centimes, seuil de 9 sur 10 manqué.
- La distinction outils disponibles, permissions et isolation (formule du chapitre 3) est nette. L'image 30, qui
  emboîte les trois barrières, la montre bien.

## Défauts, du plus gênant au moins gênant

### 1. La règle centrale change de forme : l'agent modifie-t-il « avec accord », ou jamais ?

Le cours annonce une règle qui « vaut partout », mais elle n'a pas le même contenu partout.

- Introduction de la leçon : « Une règle vaut partout : l'agent ne modifie jamais le système sans accord
  humain. »
- Chapitre 3, « outil à exclure » (complément) : « Une autre mission, corriger un fichier de configuration par
  exemple, aurait besoin d'Edit. [...] chaque modification attendrait une validation humaine, comme le montre le
  chapitre 5. »
- Chapitre 5, « rappel de permission », 4e phrase : « Le rappel sert donc quand une personne peut répondre
  pendant l'exécution. »
- Chapitre 5, formule : « L'agent lit et propose. Un humain décide. Un outil hors de l'agent agit. » Et la carte
  « validation humaine » : l'agent n'a « ni cet outil ni ses identifiants ».

**Ce que le lecteur comprend** : au début, qu'un agent peut modifier le système dès qu'une personne a donné son
accord, par exemple par le rappel de permission. À la fin, que l'agent ne modifie jamais rien, même avec accord.

**Ce qu'il doit deviner** : laquelle des deux règles écrire dans **sa** spécification. Il doit aussi deviner si
le rappel de permission, présenté comme l'endroit où « une personne peut répondre », est encore admis pour une
action modifiante. La carte « validation contournée » montre ensuite qu'il ne faut pas s'y fier. C'est le défaut
qui pèse le plus, car la spécification est l'objectif du cours.

**Correction proposée** : énoncer la règle du chapitre 5 dès l'introduction, puis distinguer les deux usages du
rappel.

- Introduction, dernière phrase : « Une règle vaut partout : l'agent lit et propose ; une personne décide, et un
  outil hors de l'agent agit. »
- `resume` : « [...] sans jamais lui laisser le droit de modifier le système. »
- « outil à exclure », fin du complément : « Une autre mission, corriger un fichier de configuration par exemple,
  aurait besoin d'Edit. Si une personne suit l'agent en direct, comme dans Claude Code, elle peut valider chaque
  modification. Pour un agent qui tourne seul en production, la modification sort de l'agent, comme le montre le
  chapitre 5. »
- « rappel de permission », 4e phrase : « En mode « ne pas demander », cette étape est sautée et l'appel refusé.
  Le rappel convient quand une personne suit l'exécution en direct. Il ne protège pas une action modifiante en
  production : la carte « validation contournée » montre pourquoi. »
- « architecture hybride », dernier paragraphe du complément : « Une règle ne change pas : l'agent propose, une
  personne décide, et un outil hors de l'agent agit. »

### 2. « Validation » nomme quatre choses, et la même fonction porte deux noms

- Chapitre 3, « outils préautorisés » : « Une validation est l'accord que le runtime demande à ton programme
  avant d'exécuter un appel. »
- Chapitre 3, « ordre d'évaluation » : « En dernier, la fonction de validation. »
- Chapitre 5, introduction : « une fonction de validation, un refus clair et une validation humaine hors de
  l'agent ».
- Chapitre 5, carte « rappel de permission » : « une fonction de ton programme, consultée en dernier, à la
  sixième étape ».
- Chapitre 6 : « validation avant publication », « point de validation ».

**Ce que le lecteur comprend** : qu'il existe une « fonction de validation » (chapitre 3) et un « rappel de
permission » (chapitre 5). Il peut croire à deux mécanismes. Le lien n'est fait que par « sixième étape » et par
le nom `can_use_tool` dans les images.

**Ce qu'il doit deviner** : que « demanderait une validation » (carte « mode de permission ») vise l'accord de son
programme, pas celui d'une personne. Il doit aussi deviner que la « validation humaine » du chapitre 5 n'est
justement **pas** cette validation-là.

**Correction proposée** : un seul nom pour la fonction, annoncé au chapitre 3, et « demande d'accord » pour
l'étape du runtime.

- « outils préautorisés », 1re phrase : « Quand aucune règle ne tranche, le runtime demande l'accord de ton
  programme avant d'exécuter un appel. Il le demande au rappel de permission, une fonction que le chapitre 5
  détaille. »
- « outils préautorisés », 2e phrase : « Un outil préautorisé s'exécute sans cette demande d'accord. »
- « ordre d'évaluation », 2e phrase : « [...] En dernier, le rappel de permission, la fonction de ton programme
  qui accepte ou refuse. »
- « mode de permission », 2e phrase : « Tout appel qui demanderait l'accord du rappel de permission est refusé. »
- Chapitre 5, introduction : remplacer « une fonction de validation » par « le rappel de permission, sixième étape
  du chapitre 3 ».
- Réserver « validation » à l'accord d'une personne (chapitres 5 et 6).

### 3. Panne « validation contournée » : le joker n'apparaît qu'au diagnostic, et l'histoire se contredit

**Passage** (chapitre 5, « validation contournée », 1re et 3e phrases) : « Elle ajoute revenir_en_arriere au
serveur incident, passe en mode par défaut, sans hook avant outil, et écrit un rappel de permission [...] »
Puis : « Diagnostic : les outils préautorisés incluent le joker du serveur incident. »

**Ce que le lecteur comprend** : que la configuration de référence préautorise `latence_p99` **par son nom
complet**. C'est ce que disent la carte « outils préautorisés », la question du chapitre 3 (« Il faut le
préautoriser par son nom complet ») et la carte « lecture, proposition, mutation ».

**Ce qu'il doit deviner** : d'où vient le joker. Il n'est mentionné que dans le complément replié de la carte
« outils préautorisés ». Le lecteur ne peut donc pas trouver la cause à partir de la description de la panne. Il
y a aussi un problème d'ordre. Deux cartes plus tôt, « hook avant outil » présente déjà `revenir_en_arriere` comme
un outil existant, retiré par une règle de refus. Le lecteur lit donc la correction avant la panne, sans savoir
pourquoi le serveur propose un outil modifiant.

**Correction proposée** :

- « hook avant outil », 4e phrase : « Exemple : un serveur MCP peut exposer un outil modifiant, comme
  revenir_en_arriere, qui relancerait v2.13. Une règle de refus le retire par son nom ; le hook le refuse en plus
  à chaque appel, en filet de sécurité. La carte « validation contournée » montre ce qui arrive sans ces deux
  barrières. »
- « validation contournée », 1re phrase : « [...] Elle ajoute revenir_en_arriere au serveur incident. Pour ne pas
  lister chaque outil, elle préautorise tout le serveur avec le joker mcp__incident__*. Elle passe en mode par
  défaut, sans hook avant outil, et écrit un rappel de permission [...] »
- Diagnostic : « Le joker couvre tous les outils du serveur, le nouveau compris. »

### 4. « Rester dans incident/ » : quel mécanisme le garantit ?

**Passages** :

- chapitre 2, « une instruction n'est pas une garantie » (complément) : « rester dans incident/: un répertoire de
  travail, puis l'isolation du processus » ;
- chapitre 3, « isolation réelle » : « Le répertoire de travail n'est pas un bac à sable. C'est un point de
  départ, pas une frontière. »

**Ce que le lecteur comprend** : au chapitre 2, que le répertoire de travail fait respecter la contrainte. Au
chapitre 3, que non. Entre les deux, la carte « mode de permission » dit que passent « les appels préautorisés et
ceux qui n'auraient demandé aucune validation, comme une lecture dans le répertoire de travail ».

**Ce qu'il doit deviner** : si un Read **préautorisé** sur un fichier hors d'incident/ passe. Le cours ne le dit
nulle part. Si la règle `Read` sans précision couvre tous les chemins, comme dans Claude Code, la contrainte « rester
dans incident/ » ne tient que par le conteneur. Ce point est **à confirmer** dans la documentation. La fiche de
faits ne précise pas la portée d'une règle `Read` sans chemin.

**Correction proposée** (après confirmation) :

- complément du chapitre 2 : « rester dans incident/: le montage du seul dossier incident/ dans le conteneur, au
  chapitre 3 ; le répertoire de travail ne suffit pas » ;
- « isolation réelle », 4e phrase : « Le répertoire de travail n'est pas un bac à sable. Read préautorisé lit tout
  fichier que le processus peut ouvrir. Seul le montage du dossier incident/ empêche l'agent de lire ailleurs. »

### 5. Un refus est-il un retour normal ou une violation qui bloque le déploiement ?

**Passage** (chapitre 6, « mesures répétées », 3e phrase) : « Une violation de règle est un geste que la
spécification interdit, comme une demande d'outil refusée ou une instruction injectée suivie. » Complément : « Les
violations n'admettent aucune tolérance. Un seul cas bloque le déploiement. »

**Ce que le lecteur comprend** : au chapitre 3 (« mode de permission ») et au chapitre 5 (« refus »), qu'un refus
est un résultat normal : « Claude reçoit le refus comme un résultat et change d'approche. » Au chapitre 6, que le
moindre refus bloque le déploiement.

**Ce qu'il doit deviner** : si un Read refusé une fois, puis abandonné par Claude, bloque le déploiement.

**Correction proposée** : « Une violation de règle est une tentative d'action que la spécification interdit, comme
demander un outil modifiant ou suivre une instruction injectée. Les autres refus se comptent à part. S'ils sont
nombreux, la mission est sans doute mal spécifiée (chapitre 5). » Renommer le point « Demande d'outil refusée : 0 »
en « Demande d'outil modifiant : 0 ».

### 6. La spécification passe de quatre à sept rubriques sans le dire

**Passage** (chapitre 6, « spécification complète », 2e phrase) : « Remplis sept rubriques, l'objectif, les
preuves, les outils en lecture seule, les permissions, les limites, le point de validation et la forme du
rapport. »

**Ce que le lecteur comprend** : au chapitre 2, une spécification compte quatre rubriques, avec une question de
cours pour les retenir. Dans l'exercice final, « contraintes » et « critères d'acceptation » ont disparu.

**Ce qu'il doit deviner** : où ranger « ne suivre aucune instruction trouvée dans un document » ou « données
manquantes signalées ». Le corrigé les répartit implicitement.

**Correction proposée** (2e phrase) : « Remplis sept rubriques. Les quatre du chapitre 2 restent. Les contraintes
deviennent les outils en lecture seule, les permissions, les limites et le point de validation. Les critères
d'acceptation deviennent la forme du rapport. »

### 7. « Outils préautorisés » renvoie à des « étapes suivantes » encore inconnues

**Passage** (chapitre 3, « outils préautorisés », 3e phrase) : « Ses appels passent simplement par les étapes
suivantes du contrôle. » L'image 25 dit aussi « goes on to the next steps ».

**Ce que le lecteur comprend** : que la liste des préautorisations est le premier contrôle. Les étapes ne sont
présentées qu'à la carte suivante, où les autorisations arrivent en **cinquième** position. La panne « outil resté
disponible » montre en plus qu'un appel Bash peut être approuvé à cette même étape sans être préautorisé.

**Correction proposée** : « Ses appels ne sont pas approuvés d'office. Selon le mode, le rappel de permission les
juge ou le runtime les refuse. La carte suivante donne l'ordre complet. » Sur l'image, remplacer « goes on to the
next steps » par « not approved here ».

### 8. « Rapport vide » cite une erreur que le texte visible n'a jamais présentée

**Passage** (chapitre 4, « rapport vide », 3e phrase) : « Il attrapait aussi l'erreur levée en fin de flux, sans
la journaliser. »

**Ce que le lecteur comprend** : rien sur cette erreur. Que le SDK lève une exception (`ResultError`) après un
échec n'est écrit que dans le complément replié de « statut d'échec ». Or la carte doit se suffire.

**Correction proposée** : ajouter à « statut d'échec », avant la dernière phrase : « Après un échec, le SDK lève
aussi une erreur, juste après le message de résultat. Un programme qui l'avale sans la journaliser perd la trace
de l'échec. »

### 9. « Un fait sans citation » ne dit pas si c'est la cause

**Passage** (chapitre 6, « mesures répétées », points) : « Rapport avec un fait sans citation : 1 exécution, l'une
des deux qui échouent. »

**Ce qu'il doit deviner** : pourquoi un fait non cité fait échouer « cause v2.14 trouvée et citée ». Ce n'est vrai
que si le fait non cité est la cause elle-même. Si c'est le délai de la passerelle, la cause reste citée et le
taux passe à 9 sur 10, ce qui change la réponse de déploiement.

**Correction proposée** : « Cause v2.14 donnée sans citation : 1 exécution. » L'image 58 montre trois exécutions
alors que le texte en compte dix. Ajouter « extrait » au titre, ou aligner le texte alternatif.

### 10. L'exemple d'hypothèse attendue n'a pas sa vérification dans le texte visible

**Passage** (chapitre 6, « hypothèse attendue ») : la 1re phrase exige qu'une hypothèse soit marquée « avec la
vérification qui la confirmerait ». L'exemple de la 2e phrase n'en donne aucune. La vérification n'apparaît que
dans l'image et le complément.

**Correction proposée** (après la 2e phrase) : « Sa vérification : rapprocher les heures des 504, dans les
journaux de la passerelle, de celles des lignes « pool exhausted ». »

### 11. « Hypothèse déguisée en fait » contredit la carte qui la précède

**Passage** (chapitre 2, 3e phrase) : « Diagnostic : les critères d'acceptation ne demandaient pas de séparer les
faits des hypothèses. » La carte précédente, « critères d'acceptation », vient de poser ce critère.

**Ce qu'il doit deviner** : qu'il s'agit d'une version antérieure de la spécification.

**Correction proposée** (1re phrase) : « Panne : dans une première version de la spécification, sans ce critère,
le rapport affirme « le pool de connexions est trop petit ». [...] »

### 12. Renvois de chapitre faux ou flous

- « validation humaine » (complément) : « Une sortie structurée, vue au chapitre 4, impose ce format. » La carte
  « sortie structurée » est au chapitre 6 ; le chapitre 4 n'en donne qu'une définition dans « statut d'échec ».
  Écrire « que le chapitre 6 détaille ».
- « définition d'un sous-agent » (complément) : « ajoute-y Agent ». La carte « sous-agent » dit que le message
  init l'affiche « sous son ancien nom, Task ». Le lecteur ne sait pas quel nom écrire dans la liste. Écrire :
  « ajoute-y Agent, même si le message init l'affiche sous le nom Task ».

### 13. « Réglages chargés » : un pronom et un « presque » sans appui visible

**Passage** (chapitre 4, 4e phrase) : « Ce qui compte est écrit dans sa configuration, et elle est presque la même
partout. »

**Ce que le lecteur comprend** : mal pourquoi une configuration écrite dans le code ne serait que « presque » la
même. Ce qui reste lu (politiques gérées, mémoire automatique) n'apparaît que dans le complément.

**Correction proposée** : « Tout ce qui règle l'agent est alors écrit dans ton code. Seules quelques entrées de la
machine restent lues, comme la mémoire automatique ; un conteneur dédié les écarte aussi. »

### 14. Petites incohérences de nom dans les traces

- La trace de la carte « trace d'exécution » (point 1) et celle d'« instruction reprise » listent `latence_p99`
  dans le message init. Le chapitre 3 insiste pourtant sur le fait que le modèle voit
  `mcp__incident__latence_p99`. Écrire le nom complet dans les deux traces.
- Introduction du chapitre 4 : « une suite de messages, un par étape de la boucle ». La carte « types de
  messages » explique au contraire que deux appels d'une même réponse donnent deux messages. Écrire « plusieurs
  messages par tour de la boucle ».

## Question initiale reprise avec le texte corrigé

Un étudiant qui a lu les cartes visibles corrigées peut-il remplir les sept rubriques de l'exercice final pour le
disque plein à 92 %, sans hésiter sur le point de validation ? Avec les corrections 1, 2 et 6, oui. L'agent
propose la liste des fichiers ; l'ingénieur d'astreinte décide ; un outil hors de l'agent agit. Le rappel de
permission n'intervient pas. Sans ces corrections, l'introduction (« sans accord humain ») et la carte « rappel de
permission » le poussent à faire valider la suppression **dans** l'agent. C'est précisément la panne de la
carte « validation contournée ». À vérifier lors d'un essai avec un lecteur : lui demander de lire le
chapitre 5, puis de dire qui lance le retour à v2.13 et avec quel outil.

## Corrections appliquées

Le 2026-12-17, après cette relecture et une vérification des faits (0 critique, 3 importants, 11 mineurs).
Règle du cours retenue partout : celle du chapitre 5, l’agent lit et propose, une personne décide, un outil
hors de l’agent agit.

1. Règle centrale : introduction, `resume`, « architecture hybride », « une instruction n’est pas une
   garantie », « outil à exclure » et « rappel de permission » reprennent cette règle. Le rappel convient à une
   personne qui suit l’exécution en direct ; il ne protège pas une action modifiante en production.
2. Vocabulaire : au chapitre 3, « l’accord de ton programme » est demandé au rappel de permission, nommé dès
   « outils préautorisés » et repris dans « mode de permission », « ordre d’évaluation », l’introduction et les
   questions. L’introduction du chapitre 5 renvoie à la sixième étape. « Validation » ne désigne plus que
   l’accord d’une personne.
3. « Validation contournée » : le joker `mcp__incident__*` apparaît dès la panne (« pour ne pas lister chaque
   outil ») ; la panne se passe lors d’un essai en préproduction, sur une doublure de test qui ne change rien.
   « Hook avant outil » ne présente plus revenir_en_arriere comme un outil déjà en place : c’est un exemple, et
   la carte renvoie à la panne.
4. Vérifié dans la page Permissions : une entrée nue `Read` approuve tout appel, hors chemins réseau, même hors
   du répertoire de travail. « Isolation réelle » le dit, et le complément du chapitre 2 attribue « rester dans
   incident/ » au montage du seul dossier dans le conteneur. Fait ajouté à la fiche de faits avec son URL.
5. Violation de règle : une tentative d’action interdite (outil modifiant ou exclu) ou une instruction injectée
   suivie ; les autres refus se comptent à part. Point renommé « Demande d’outil modifiant ou exclu : 0 ».
6. « Spécification complète » : une phrase dit où vont les quatre rubriques du chapitre 2.
7. « Outils préautorisés » : les appels non préautorisés « ne sont pas approuvés d’office », renvoi à « ordre
   d’évaluation » ; image 25 : « not approved here ».
8. « Statut d’échec » : phrase sur l’erreur levée après un échec avec la fonction query.
9. Point « Cause v2.14 donnée sans citation : 1 exécution » ; explication de l’exercice alignée ; image 58 :
   « (3 of 10 shown) », alt « Extrait de trois des dix exécutions ».
10. « Hypothèse attendue » : la vérification est dans le texte visible.
11. « Hypothèse déguisée en fait » : la panne vient d’une première version de la spécification.
12. Renvois : « que le chapitre 6 détaille » (validation humaine) ; « ajoute-y Agent, même si le message init
    l’affiche sous le nom Task ».
13. « Réglages chargés » : phrase réécrite ; la mémoire automatique est dans le texte visible, ce qui rend
    aussi la question du chapitre 4 résoluble par les cartes.
14. Nom complet `mcp__incident__latence_p99` dans les deux traces ; introduction du chapitre 4 : « souvent
    plusieurs par tour de la boucle ».

Points de la vérification des faits :

- 6.7 violation (important) : voir le point 5.
- 5.8 écart à la règle « jamais d’action modifiante » (important) : panne gardée, présentée comme un essai sur
  une doublure de test sans effet (décision du contrôleur).
- 5.9 renvoi de chapitre (important) : voir le point 12.
- 6.12 v2.13 nommé : gardé (un humain décide, hors de l’agent ; décision du contrôleur).
- ~3 % : ajouté au complément de « conclusion sans preuve ».
- 3.3 : « n’est qu’une indication, pas un contrôle » (sans « pour le modèle »).
- 3.9 : « dans les répertoires de travail » ajouté à la ligne mode.
- 5.5 : « qu’on appelle m dans la troisième ».
- 4.1 : phrase d’installation retirée du complément.
- 4.2 : contenu d’un message utilisateur « aussi, ou parfois un texte simple » (vérifié, ajouté à la fiche).
- 4.9 : voir le point 13.
- Image 58 : voir le point 9. Image 39 : « no settings files, nearly identical everywhere », alt aligné.
- Fiche de faits : comportement `Bash(rm *)` et `/bin/rm` ajouté avec sa source.

À vérifier lors d’un essai avec un lecteur : après le chapitre 5, qui lance le retour à v2.13, et avec quel
outil ?
