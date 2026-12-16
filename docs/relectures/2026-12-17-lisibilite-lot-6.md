# Relecture de lisibilité — lot 6 (NLP, leçons 1 à 4)

Date : 2026-12-17. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md),
plan : [seconde relecture du supérieur](../superpowers/plans/2026-12-17-relecture-lisibilite-superieur.md).
Difficultés **repérées par relecture éditoriale**, sans essai avec un lecteur.

Leçons (`contenu/superieur/data-sciences/`) : `nlp-domains` (publiée, statut inchangé), `nlp-words-to-numbers`,
`nlp-text-analysis`, `nlp-architectures`. Version principale en anglais (`lecon.yaml`), traduction en français
(`lecon.fr.yaml`). Chaque correction est faite dans les deux langues. La première passe
([lot E du 15 décembre](2026-12-15-lot-e.md)) avait déjà ajouté les introductions et aligné textes et schémas :
rien de cela n'est refait ici.

Lecture faite au niveau annoncé : bases de data science, pas de maths sur les cartes. Le défaut le plus
fréquent du lot est le même partout : **un terme, un sigle ou une notation employé dans un « en savoir plus »
sans avoir été présenté**, alors que la carte qui le définit vient plus tard ou dans une autre leçon.

---

## 1. NLP: what for? (`nlp-domains`, publiée)

### Ce qui tient

- La question d'ouverture (que produit un modèle de NLP ?) est tranchée par la formule du chapitre 1 et la
  première question : score, catégorie, texte ou vecteur.
- Calculs refaits : MAE = (2 + 0 + 3) / 3 ≈ 1,7 ; précision 6 / 8 = 0,75, rappel 6 / 10 = 0,6, 90 %
  d'exactitude pour le modèle muet ; WER = 2 / 4 = 50 %.
- Les renvois aux leçons « Text analysis » et « LLMs and agents today » pointent vers des leçons qui existent
  sous ces titres.

### Défauts corrigés

1. **« Préentraîné » employé sans définition** (carte « one model, many tasks ») : « fine-tuned (a pretrained
   model trained a little more) ». Le lecteur ne sait pas ce qu'est un modèle préentraîné ; le mot revient
   dans la carte « your own use case ». **Correction** : deux phrases, « Fine-tuning starts from a pretrained
   model, already trained on a large amount of general text, and trains it a little more on the task. »
   (« Affiner, c'est partir d'un modèle préentraîné, déjà entraîné sur une grande quantité de textes
   généraux, et l'entraîner encore un peu sur la tâche. »)

### Points pour l'auteur

- Toujours ouverts depuis le lot E : l'introduction de leçon et de chapitres (leçon validée avant la règle du
  2026-12-11), et la phrase « Speech adds one step: it is turned into text, or the model works on the sound
  directly », qui annonce une étape puis la rend facultative. Non tranchés ici.

### Images à signaler

Aucune.

---

## 2. From words to numbers (`nlp-words-to-numbers`)

### Ce qui tient

- L'introduction annonce le chemin (nettoyer, compter, donner un vecteur porteur de sens) et la leçon le suit
  dans l'ordre ; la dernière carte répond au choix promis (sac de mots ou TF-IDF pour un classifieur,
  plongements tout faits pour la recherche sémantique).
- Calculs refaits : sac de mots [1, 1, 1, 1, 2] ; 10 × log(1 000 / 1 000) = 0 et 3 × log(1 000 / 10) = 6 ;
  5 − 2 + 1 = 4 bigrammes ; 20 000² = 400 millions ; paires du skip-gram autour de « sat » ; moyenne
  [(2 + 0 + 4) / 3, (0 + 2 + 1) / 3] = [2, 1].

### Défauts corrigés, du plus gênant au moins gênant

1. **« Les vecteurs d'entrée gardent le sens »** (carte « self-supervised training ») : la phrase finale ne
   dit pas quels vecteurs on garde ni leur lien avec la carte Word2Vec. Le lecteur doit deviner que les v
   sont les lignes de W, donc les vecteurs des mots. **Correction** : « After training, the input vectors v
   are kept: they are the rows of W from the Word2Vec card, the word vectors. »
2. **« Its first layer has no activation »** (carte « Word2Vec ») : la fonction d'activation n'est présentée
   que deux leçons plus loin. **Correction** : « Its first layer only multiplies by a weight matrix W, with one
   row per word and one column per number of the vector. » (« dimension » devient « number of the vector »,
   le mot employé partout ailleurs dans la carte.)
3. **« ##ing » jamais expliqué** (carte « subword tokens ») : la carte et son schéma montrent « play + ##ing »
   sans dire ce que marquent les dièses. **Correction** : « In WordPiece, "##" marks a piece that continues the
   word: "play" + "##ing" gives "playing". »
4. **« Part of speech » sans exemple** (carte « lemmatization ») : la notion n'est définie que dans la leçon
   suivante. **Correction** : « (noun, verb, adjective…) ».
5. **« Window of 2 » ambigu** (même carte que le défaut 1) : deux mots en tout ou de chaque côté ? Les quatre
   paires le disent, mais il faut les compter. **Correction** : « Window of 2 (two words on each side) ».
6. **« Dot product » sans définition** (carte « one-hot encoding ») : la carte en tire que « cat » est aussi
   loin de « dog » que de « carburettor ». **Correction** : « (multiply position by position, then add up) ».
7. **20 000 positions tombées du ciel** (carte « bag of words ») : la carte précédente parlait d'un vocabulaire
   de 50 000 mots. **Correction** : « with a vocabulary of 20,000 words, a 100-word text uses at most 100 of
   the 20,000 positions ».

### Points pour l'auteur

Aucun nouveau. La question « token » ou « jeton » du lot E reste ouverte (cette leçon écrit « token »).

### Images à signaler

Aucune. Le schéma des sous-mots montre « ##ing » : le texte l'explique désormais.

---

## 3. Text analysis (`nlp-text-analysis`)

### Ce qui tient

- Les questions de l'introduction (quels documents se ressemblent, quelle page répond, quelles entités, quels
  liens) sont toutes traitées, dans cet ordre.
- Calculs refaits : cos((3, 4), (6, 8)) = 50 / (5 × 10) = 1 ; cos((3, 4), (4, 3)) = 24 / 25 = 0,96 ;
  10⁶ × 768 = 768 millions ; P = 8 / 10, R = 8 / 12 ≈ 0,67, F1 = 2 × 0,8 × 0,667 / 1,467 ≈ 0,73 ;
  4 × 3 = 12 paires ordonnées.

### Défauts corrigés, du plus gênant au moins gênant

1. **Raisonnement de contrôle sous-entendu** (carte « knowledge graph ») : « A owns 60% of B and B owns 70% of
   C … A controls C ». Le lecteur doit deviner que tout tient au seuil de la moitié. **Correction** : « A holds
   more than half of B, which holds more than half of C. »
2. **« Edge » et « two hops » non reliés aux flèches de la carte** : les points parlent de flèches, le
   complément d'arêtes et de sauts. **Correction** : « an edge, the arrow between two nodes » et « a query that
   follows two edges in a row (two hops) ».
3. **« Structured outputs » et « JSON » non présentés** (carte « extraction with a language model »).
   **Correction** : « With structured outputs, an option of many model APIs, the model must answer in JSON, a
   text format of named fields and values, that follows this schema. »
4. **PER et LOC jamais lus** (carte « named entities ») : la carte explique B, I, O, pas le suffixe.
   **Correction** : « The label also gives the type of entity, PER for a person and LOC for a place. »
5. **Sigles non développés** (carte « dimensionality reduction », anglais) : PCA et SVD. **Correction** :
   « PCA (principal component analysis) », « truncated SVD (singular value decomposition) » ; en français,
   l'ACP était déjà développée, la SVD l'est désormais. « Without centring them » est précisé : « without
   subtracting the mean μ », la notation de la formule juste au-dessus.
6. **Pronom ambigu** (même carte) : « tells how much is lost, and for text it can be small » ; « it » peut
   renvoyer à la perte ou à la part conservée. **Correction** : « For text, this share can be small. »

### Points pour l'auteur

Aucun.

### Images à signaler

Aucune.

---

## 4. From neurons to transformers (`nlp-architectures`)

### Ce qui tient

- Chaque chapitre annonce le défaut que la suite corrige (ordre perdu, mémoire courte, lenteur et goulot du
  vecteur unique), et la carte « prompting » tranche la question de l'introduction : essayer d'abord un prompt,
  affiner si les exemples et le calcul le permettent.
- Calculs refaits : 0,5 + 0 + 0,5 − 0,2 = 0,8 ; sigmoïde(2) ≈ 0,88, tanh(2) ≈ 0,96 ; 64 064 et 130 ;
  −ln 0,8 ≈ 0,22, −ln 0,1 ≈ 2,30 ; 0,5 − 0,1 × 2 = 0,3 ; 2 560 128 ; 7 − 3 + 1 = 5, 3 × 300 + 1 = 901 ;
  0,9⁵⁰ ≈ 0,005 ; softmax(4, 1, 2) ≈ 0,84, 0,04, 0,11 ; 1 000² et 2 000² ; 768 × 2 + 2 = 1 538 ;
  −ln 0,3 ≈ 1,20 ; 12 × 9/5 + 32 = 53,6 °F.

### Défauts corrigés, du plus gênant au moins gênant

1. **ReLU utilisée avant d'être présentée** (carte « artificial neuron ») : « With ReLU as activation, the
   output is 0.8 ». Le lecteur ne sait pas pourquoi la sortie égale la somme. **Correction** : « which keeps a
   positive sum unchanged and turns a negative one into 0 (next card) ».
2. **« + 64 » non expliqué** (carte « feed-forward network ») : le décompte des paramètres ajoute un terme que
   rien n'annonce. **Correction** : « Each neuron has one weight per input plus one bias. »
3. **« Head » sans référent** (carte « fine-tuning ») : « train only this small new head » alors que le
   paragraphe précédent parle d'une couche de sortie. **Correction** : « this new output layer, called the
   head ».
4. **« 0.8 gives a loss of 0.22 »** (carte « training ») : on ne sait pas d'emblée que 0,8 est la probabilité
   de la bonne réponse. **Correction** : « a probability of 0.8 gives a loss of 0.22, a probability of 0.1
   gives 2.30 ».

### Points pour l'auteur

- **Trois noms français pour le fine-tuning dans la même leçon** : le résumé dit « ajustés (fine-tuning) »,
  l'introduction « l'affiner (fine-tuning) », le mot-clé « ajustement fin », et le complément « le
  fine-tuning ». Je n'ai rien changé, parce que le choix du terme pour toute la série est déjà posé à l'auteur
  (lot E, question 1, avec « token » ou « jeton »). Une fois le terme choisi, l'aligner aussi dans le résumé et
  l'introduction de cette leçon.
- Toujours ouverte depuis le lot E : la confirmation du remplacement des dessins sous CC BY-SA 4.0.

### Images à signaler

Aucune.

---

## Contrôle

`pnpm valider` : aucune erreur ni aucun avertissement pour ces quatre leçons, avant comme après les
corrections. La seule erreur du dépôt au moment du contrôle vient d'une autre leçon
(`automatiser-fabrication-modele/lecon.en.yaml`), modifiée en parallèle par une autre session.

---

## Vérification

Vérification indépendante du 2026-12-17, faite sur `git diff` des quatre leçons et sur ce compte rendu.

Confirmé :

- **Juste** : chaque ajout est exact et cohérent avec la leçon. ReLU (garde une somme positive, ramène une
  somme négative à 0) correspond bien à la carte suivante, max(0, z) ; 1 000 × 64 + 64 et 64 × 2 + 2 suivent
  la règle « un poids par entrée, plus un biais » ; −ln 0,8 ≈ 0,22 et −ln 0,1 ≈ 2,30 ; 60 % et 70 % sont bien
  au-dessus de la moitié ; μ est la notation de la formule de l'ACP juste au-dessus ; les vecteurs v(c) du
  skip-gram sont bien les lignes de W, v(w) = x(w)ᵀ · W, de la carte Word2Vec ; PER et LOC correspondent aux
  étiquettes de l'exemple et du texte alternatif du schéma.
- **Plus clair** : chaque correction présente le terme là où il est employé (préentraîné, ReLU, tête, « ## »,
  produit scalaire, arête, JSON, sigles) sans annoncer de notion plus loin ; les noms restent ceux des autres
  cartes (« number of the vector », « edge », « head »).
- **Fidèle** : aucune image, aucun statut, aucun slug touché ; seules les huit `lecon*.yaml` du lot changent.
- **Aligné** : les dix-huit corrections (1 + 7 + 6 + 4) existent dans `lecon.yaml` et `lecon.fr.yaml`, avec le même sens.
- **Valide** : `pnpm valider` donne 158 leçons, 0 erreur ; aucun avertissement ne porte sur ces quatre leçons.
- **Compte rendu** : il décrit exactement les modifications faites, sans correction promise absente.

Corrigé : rien.
