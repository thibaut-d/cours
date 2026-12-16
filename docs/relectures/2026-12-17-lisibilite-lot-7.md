# Seconde relecture de lisibilité — lot 7 (NLP : agents, RAG, projet réel)

Date : 2026-12-17. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md),
selon le [plan de la seconde passe](../superpowers/plans/2026-12-17-relecture-lisibilite-superieur.md).
Difficultés **repérées par relecture éditoriale**, sans essai avec un lecteur.
Leçons : `nlp-llm-agents`, `nlp-rag`, `nlp-real-project`. Dans ces trois leçons, la version principale est
`lecon.yaml` en anglais, et la traduction est `lecon.fr.yaml`. Chaque correction est faite dans les deux
langues, sauf mention contraire. La première passe est dans le [compte rendu du lot F](2026-12-15-lot-f.md) :
ses corrections ne sont pas refaites ici.

## 1. LLMs and agents today (`nlp-llm-agents`)

### Ce qui tient

- Les introductions ajoutées par la première passe annoncent bien le parcours. La promesse finale est tenue :
  estimer une requête en jetons, choisir un type de modèle et juger si une tâche demande un agent (carte
  « agent », « When to use one »).
- Calculs refaits : 3 000 / 0,75 = 4 000 jetons ; 200 000 × 0,75 = 150 000 mots ≈ 500 pages ;
  σ(1,5) ≈ 0,82 ; −log σ(0,11) ≈ 0,64 et log 2 ≈ 0,69 ; 13/47 ≈ 28 % ; 7 × 16 / 8 = 14 Go et 3,5 Go à
  4 bits ; 10 200 / 200 ≈ 50 ; 0,95²⁰ ≈ 36 % ; 250 × 0,86 = 215 ; 5 × 20 = 100 contre 5 + 20 = 25 ;
  0,6³ ≈ 22 %.
- Le schéma ReAct et l'exemple du complément suivent les mêmes six lignes.

### Défauts corrigés, du plus gênant au moins gênant

1. **La formule du chapitre emploie un mot absent des cartes.** « pretrain, tune, align, then think before
   answering » (« préentraîner, ajuster, aligner… »). Aucune carte ne parle d'« aligner ». Le lecteur devait
   deviner que « tune » vise l'ajustement sur des consignes et « align » l'ajustement sur des préférences.
   **Correction** : « pretrain, tune on instructions, tune on preferences, then think before answering »
   (« préentraîner, ajuster sur des consignes, ajuster sur des préférences, puis réfléchir avant de
   répondre »), les noms des étapes de la carte « from pretrained model to assistant ».
2. **« Beat a single agent by 90.2% »** (système multi-agents). Le lecteur peut lire un score de 90,2 %.
   Il s'agit d'un gain relatif. **Correction** : « scored 90.2% higher than a single agent (a relative
   gain) » (« obtenait un score supérieur de 90,2 % à celui d'un agent seul (un gain relatif) »).
3. **DPO : « just under log 2 ≈ 0.69 at the start ».** Le lecteur doit retrouver seul pourquoi la perte
   de départ vaut log 2. **Correction** : « At the start, Δ = 0 and the loss is −log σ(0) = log 2 ≈ 0.69:
   the loss has gone down. »
4. **OWASP n'est pas présenté** (carte « guardrails »). Le sigle tombe sans explication. **Correction** :
   « OWASP is a non-profit foundation for software security. In its 2026 list… » (« L'OWASP est une
   fondation à but non lucratif consacrée à la sécurité des logiciels. »).
5. **« Test-time compute » non expliqué en anglais.** L'intertitre n'était pas expliqué, alors que le
   français le traduisait (« Calcul au moment de répondre »). **Correction**, en anglais seulement : « Test
   time is when the model answers, as opposed to training time. »
6. **« Accuracy and recall degrade »** (fenêtre de contexte). Ici, « recall » veut dire retrouver un fait.
   La leçon suivante emploie le même mot pour la mesure recall@k. **Correction** : « accuracy, and the ability
   to find a given fact again, degrade » (« l'exactitude, et la capacité à retrouver un fait précis, se
   dégradent »).

### Points pour l'auteur

Aucun nouveau. Les faits datés signalés par la première passe (niveaux d'effort, tailles de fenêtre en 2026)
restent non revérifiés.

### Images à signaler

Rien de nouveau. `16-model-context-protocol-m.webp` dessine toujours un client MCP par application (signalé
au lot F).

## 2. Retrieval-augmented generation (`nlp-rag`)

### Ce qui tient

- La chaîne suit l'ordre annoncé dans l'introduction du chapitre 1. La promesse finale est tenue :
  concevoir la chaîne, choisir la recherche et vérifier la fidélité.
- Calculs refaits : ⌈9 950 / 450⌉ = 23 ; 10 × 1/5 = 2 ; 1/61 ≈ 0,0164 et 1/63 + 1/62 ≈ 0,0320 ;
  recall@5 = 3/4 = 0,75 ; precision@5 = 3/5 = 0,6 ; fidélité 3/4 = 0,75. A possède 60 % de B, et B 70 % de
  C : la réponse « A » à la question à deux sauts est juste.

### Défauts corrigés, du plus gênant au moins gênant

1. **La lettre k a deux sens.** Partout dans la leçon, k est le nombre de morceaux gardés (formule de Lewis,
   recall@k, precision@k). Dans la fusion RRF, « k: a constant, usually 60 » est une autre grandeur. Le
   lecteur peut croire qu'on garde 60 morceaux. **Correction** : « k: a smoothing constant, usually 60; it
   is not the number k of chunks kept » (« une constante de lissage… ce n'est pas le nombre k de morceaux
   gardés »).
2. **Le même objet s'appelle « summary » puis « report », et « report » a deux sens.** La carte GraphRAG dit
   « a summary of each community », son complément puis la recherche locale disent « reports ». La recherche
   globale reparle de « community summaries ». Le mot « report » désigne aussi un rapport annuel
   d'entreprise (découpage, RAG agentique). En français, « rapport » avait les mêmes deux sens. **Correction** :
   « summary » / « résumé » partout. Le nom propre à GraphRAG est donné une fois : « (GraphRAG calls them
   community reports) » / « (GraphRAG les appelle rapports de communauté) ».
3. **« Contextual embeddings » arrivent sans avoir été présentés** (carte « reranking ») : le chiffre de
   2,9 % à 1,9 % s'ajoute à une méthode que la carte « chunking » décrit sans la nommer. **Correction** : la
   carte « chunking » donne le nom d'Anthropic (« contextual retrieval », « recherche contextuelle ») ; la
   carte « reranking » renvoie à « the added context of each chunk (see chunking) » (« du contexte ajouté à
   chaque morceau (voir le découpage) »). Le français disait « plongements contextuels », expression
   absente du reste de la leçon.
4. **HNSW travaille « dans des graphes » juste avant un chapitre sur les graphes de connaissances.** Le
   lecteur peut croire que la base vectorielle utilise déjà un graphe de connaissances. **Correction** :
   « (graphs of vectors, not the knowledge graphs of the next chapter) ».
5. **« 2 searches and 1 answer make 3 calls to the model »** (RAG agentique). Le lecteur doit comprendre
   seul que c'est le modèle qui lance chaque recherche. **Correction** : « the model is called once to
   launch each of the 2 searches, then once to answer: 3 calls instead of 1 ».
6. **« ELI5 forum » sans explication** (carte « citations »). **Correction** : « (Explain Like I'm Five,
   where people ask for simple explanations) ».

### Points pour l'auteur

- La carte « query rewriting » arrive après « reranking », alors que la réécriture a lieu avant la
  recherche. Elle ne peut pas monter plus haut sans perdre son renvoi à la fusion RRF de la carte
  « hybrid retrieval ». Le texte dit bien « before the search ». Je n'ai rien déplacé.

### Images à signaler

Rien de nouveau.

## 3. A real-world project (`nlp-real-project`)

### Ce qui tient

- Calculs refaits : 8 800 / 1 100 / 1 100 ; 80 000 × 20 = 1,6 million de poids ≈ 6,4 Mo ; 20 × 20 = 400 ;
  −ln 0,8 ≈ 0,22 et −ln 0,1 ≈ 2,30 ; ln 20 ≈ 3,0 et ln 2 ≈ 0,69 ; 769 et 6 152 poids ; 2/7 < 1/3 ;
  100 000 × 300 = 30 millions de jetons, soit 30 $ par jour ; 16 × 15 / 2 = 120 paires ; MAE = 1 ;
  250 caractères → 3 unités, 420 → 5 unités.
- La phrase de Lea est suivie de l'écran jusqu'à la réécriture.

### Défauts corrigés, du plus gênant au moins gênant

1. **« Weights » désigne deux choses dans le même chapitre.** La carte « light model » parle d'« a vector of
   about 80,000 n-gram weights » (« 80 000 poids de n-grammes »). Deux cartes plus loin, « 1.6 million
   weights » désigne les poids du réseau. Le lecteur peut confondre l'entrée et les paramètres appris.
   **Correction** : « n-gram values » (« valeurs de n-grammes »), comme dans le complément de la même carte.
2. **« Score » désigne deux choses.** Les sorties zₖ de la classification s'appellent « scores », sur la
   carte qui annonce une autre sortie, « a non-violence score ». **Correction** : « one raw value zₖ per
   class, not to be confused with the non-violence score » (« une valeur brute zₖ par classe, à ne pas
   confondre avec le score de non-violence »).
3. **Le score et le niveau ne sont jamais reliés.** Le chapitre 1 parle d'un « niveau de 0 à 5 ». Le
   chapitre 2 parle d'un « non-violence score ». **Correction** sur la carte « light model » : « a
   non-violence score, the predicted level from 0 to 5 » (« le niveau prédit de 0 à 5 »).
4. **Le conseil est pris pour la classe.** La sortie de classification prédit un type de problème, et le
   conseil en découle. Pourtant, l'exemple de perte dit « if the correct advice gets p = 0.8 ».
   **Correction** : « if the correct kind of problem gets p = 0.8 ».
5. **« Regression head » employé avant la définition d'une tête** (carte « light model results »). La tête
   n'est définie qu'à la carte BERT, et le modèle léger a des « outputs ». **Correction** : « the score
   output, a regression, against the target level given by people » (« la sortie du score, une régression,
   par rapport au niveau cible donné par des personnes »).
6. **Lea surgit sans présentation** (carte « the app ») : « When Lea writes… ». **Correction** : « When
   Lea, a user of the app, writes… » (« Lea, une utilisatrice de l'application »).

### Points pour l'auteur

- **Sens de l'échelle de 0 à 5** : la leçon ne dit jamais si 5 est la phrase la plus non violente ou la
  plus violente. Le nom « niveau de non-violence » laisse supposer 5 = non violente. L'image du jeu de
  données (onglets du vert au rouge) ne tranche pas. Une demi-phrase suffit dans la carte « the dataset ».
- **Ce qui fait passer une phrase au rouge** : est-ce le niveau, sous un seuil, ou la présence d'un type de
  problème ? La carte « the app » dit seulement « a sentence that does not follow Nonviolent
  Communication ».
- **La question de 2026 reste ouverte** : l'introduction promet de « choisir le plus petit modèle qui fait
  le travail », et le chapitre 3 donne la méthode. Il ne dit pas quel modèle l'équipe livrerait aujourd'hui
  pour cette application. Exemple : un prompt pour préétiqueter, puis plongements et petit classifieur sur
  le téléphone si son erreur approche celle de BERT. C'est un choix de fond.
- Rappel des questions du lot F, toujours ouvertes : unité des erreurs de 7 % et 2 % (part de l'échelle ?
  le test les exprime en niveaux, MAE = 1) et taille de BERT, de 1 à 2 Go, alors que BERT-base fait environ
  440 Mo.

### Images à signaler

- `10-prototype-with-a-prompt.webp` : le modèle répond toujours « judgement » pour une phrase que le jeu de
  données classe en « interpretation » (signalé au lot F, non corrigé).

## Contrôle

`pnpm valider` avant et après les corrections : aucune erreur ni aucun avertissement sur les six fichiers du
lot. L'erreur affichée après coup (« Implicit keys need to be on a single line ») concerne
`automatiser-fabrication-modele/lecon.en.yaml` (lot 2), modifiée en parallèle par une autre session.

## Vérification

Vérification indépendante des corrections ci-dessus (diff des six fichiers relu ligne à ligne).

### Confirmé

- **Faits techniques ajoutés** : la constante k = 60 de la fusion RRF est bien la valeur usuelle (Cormack et
  al., 2009) et la précision « ce n'est pas le nombre k de morceaux gardés » lève l'ambiguïté ; les 90,2 % du
  système multi-agents d'Anthropic sont bien un gain relatif sur l'agent seul ; la perte DPO vaut
  −log σ(β·Δ), donc −log σ(0) = log 2 ≈ 0,69 au départ, et 0,64 < 0,69 confirme la baisse ; « test time »
  désigne bien le moment où le modèle répond, par opposition à l'entraînement ; GraphRAG appelle bien ses
  résumés « community reports » (sources de la leçon : documentation Microsoft GraphRAG) ; « contextual
  retrieval » est bien le nom donné par Anthropic, et les chiffres 35 % puis 2,9 % → 1,9 % restent cohérents
  avec la source ; l'OWASP est bien une fondation à but non lucratif consacrée à la sécurité des logiciels.
- **Clarté et cohérence des noms** : « summary » / « résumé » est désormais employé partout dans le texte de
  `nlp-rag` (les seules occurrences de « community reports » restantes sont dans les sources, ce qui est
  normal) ; plus de « recall » au sens de « retrouver un fait » dans les cartes de `nlp-llm-agents` ;
  « n-gram values » rejoint le complément de la même carte.
- **Alignement** : chaque correction existe dans les deux langues, sans écart de sens, sauf l'ajout sur
  « test time », volontairement anglais seul (le titre français « Calcul au moment de répondre » s'explique
  déjà).
- **Fidélité** : aucune image, aucun statut, aucun slug touché ; rien hors des trois leçons et du compte rendu.

### Corrigé

- `nlp-real-project`, carte « the trade-off » : « (regression head, against the target value) » devenait
  incohérent avec la carte « light model results », qui parle désormais de « score output » et de « target
  level ». Remplacé par « (score output, against the target level) » / « (sortie du score, par rapport au
  niveau cible) ».
- `nlp-real-project`, carte du jeu de test (« Measuring a score ») : « measured against the target score »
  / « mesurées par rapport au score cible » remplacé par « target level » / « niveau cible », pour suivre le
  lien score = niveau prédit posé par la correction 3.

### Contrôle

`pnpm valider` après vérification : 158 leçons, 0 erreur ; aucun avertissement sur les six fichiers du lot.
