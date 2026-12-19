# Relecture « Relire pour comprendre » — From words to numbers / Des mots aux nombres

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Version principale en anglais (`lecon.yaml`), traduction
française (`lecon.fr.yaml`) modifiée carte pour carte. Difficultés repérées à la relecture éditoriale, pas
observées chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **L’introduction promettait un fil qui n’existait pas.** Elle annonçait « this lesson follows a sentence along
   that path », mais chaque carte changeait d’exemple (« heyyyy », « the cat sat on the mat », « this film is not
   good », « bank »…) et aucune situation ne disait pourquoi transformer un texte en nombres. Ajout d’un fil rouge
   signalé comme inventé : le service client d’une boutique en ligne veut trier ses messages et retrouver la page
   d’aide qui répond. Il reprend deux exemples déjà présents dans la leçon (le message « I’m sooo happy!!! <br>
   Paid $25 at 3pm » et la question « how do I reset my password? » face à la page « Changing your login
   details »). L’introduction dit aussi ce que le lecteur sait déjà et ce qu’il saura faire.
2. **Le passage des comptages aux plongements n’était pas motivé.** Le chapitre 3 s’ouvrait sur « cat » loin de
   « carburettor », sans montrer la tâche qui échoue. Nouvel exemple placé avant la carte Word2Vec : la question
   et la bonne page n’ont aucun mot commun, leur similarité par sac de mots vaut 0. L’exemple de la carte
   « embeddings by API » boucle le fil : avec des vecteurs jouets, la page des identifiants sort en tête
   (cosinus 0,99).
3. **La promesse « choisir une représentation » n’était tenue par aucune carte.** Nouvelle carte de synthèse
   « choosing a representation » / « choisir une représentation » : sac de mots ou TF-IDF pour trier, bigrammes
   si la négation compte, plongements de phrases pour la recherche, et ce que garde chaque représentation.
4. **Le chapitre 1 juxtaposait quatre outils sans ordre ni décision.** Nouvelle carte « preprocessing pipeline » /
   « chaîne de prétraitement » qui suit le message de bout en bout (nettoyer, lemmatiser, retirer les mots vides),
   justifie l’ordre (l’étiqueteur du lemmatiseur a besoin de la phrase entière) et dit que cette chaîne sert aux
   méthodes de comptage, pas aux modèles de langage modernes. L’exemple de la carte de lemmatisation compare
   raciniseur et lemmatiseur sur quatre mots et en tire un critère de choix.
5. **Changement d’exemple entre deux cartes liées.** La carte one-hot utilisait le vocabulaire « am, art, book,
   dear » tiré des diapositives ; la carte suivante passait à [cat, mat, on, sat, the]. Le vocabulaire one-hot est
   désormais celui du sac de mots, et un exemple montre que le sac de mots est la somme des vecteurs one-hot.
6. **Transitions absentes entre les cartes.** Phrases ajoutées dans le texte visible : pourquoi raciniser après
   le nettoyage, pourquoi la lemmatisation après la racinisation (« ran »), pourquoi TF-IDF (dans le sac de mots,
   le plus grand nombre revient à « the »), pourquoi les n-grammes (TF-IDF ne rend pas l’ordre), puis les deux
   limites de Word2Vec qui amènent les jetons de sous-mots et les plongements contextuels, et le besoin d’un
   vecteur par texte avant les plongements de phrases.
7. **Notion utilisée avant d’être définie dans le texte visible.** La similarité cosinus n’était définie que dans
   un volet replié, alors que deux cartes visibles parlent de « closest vectors ». Elle est définie dans la carte
   des analogies.

Cinq questions ajoutées : l’ordre lemmatisation puis mots vides, la chaîne inutile avant un modèle de langage, le
plus grand comptage de « the cat sat on the mat », l’échec du sac de mots sur la recherche, le même modèle pour
les pages et les questions.

## Illustrations ajoutées à la demande de l’auteur (2026-12-19)

Neuf visuels, chacun regardé avant intégration :

- Générés par Codex : le poste du service client en tête de leçon (écran sans texte, colis) ; un chat et un chien
  endormis sur le même canapé, la voiture dehors (exemple de la carte d’apprentissage autosupervisé, sur les
  contextes partagés).
- Dessinés en SVG, parce que les mots et les valeurs doivent être exacts : la chaîne de prétraitement du message ;
  racine contre lemme ; la somme des vecteurs one-hot ; le calcul TF-IDF de « the » et « tokenizer » ; la question
  et la page sans mot commun ; la recherche avec des vecteurs jouets et leurs cosinus ; le choix d’une
  représentation.

## Points que l’auteur peut trancher

- Le fil rouge de la boutique est inventé (signalé comme tel dans l’introduction et en commentaire du YAML).
- Les sorties de racinisation et de lemmatisation des schémas reprennent celles déjà citées dans la leçon ou ses
  sources (« running » → « run », « ran » inchangé, « happiness » → « happi ») ; « paid » → « pay » et « am » →
  « be » sont des lemmes attendus, non vérifiés avec spaCy sur ce poste. L’appartenance de « i », « am », « so »,
  « at » et « be » à la liste de scikit-learn a été vérifiée dans son code source.
- Les vecteurs de la recherche sont des vecteurs jouets à deux dimensions, présentés comme tels.

## Vérification indépendante (2026-12-20)

Agent distinct de celui qui a repris la leçon ; vérifie aussi la traduction française (AGENTS.md § 6 bis).

Contrôles refaits :

- **Lemmes et racines**, exécutés avec spaCy 3.8 (`en_core_web_sm`) et NLTK : « paid » → « pay » (verbe), « am » →
  « be », « saw » → « see » dans « I saw a bird » et « saw » (nom) dans « the saw is sharp », « ran » et
  « running » → « run », « mice » → « mouse », « was » → « be ». Porter (NLTK) : « working », « worked »,
  « works » → « work » ; « happiness » et « happy » → « happi » ; « university » et « universe » → « univers » ;
  « generous » et « generation » → « gener » ; « running » → « run » ; « ran » et « saw » inchangés. Le
  lemmatiseur WordNet de NLTK, sans contexte, laisse « saw » (verbe) à « saw » : la leçon s’appuie bien sur
  spaCy, qui lit la phrase.
- **Liste de scikit-learn** (318 mots) : contient « i », « am », « be », « so », « at », « not », « no », « the »,
  « of », « is » ; ne contient pas « happy », « pay », « money », « time », « price », « house », « high ». La
  chaîne « happy pay money time » et l’exemple « price house high » sont justes.
- **Calculs** : TF-IDF de « the » (0) et de « tokenizer » (6) avec log décimal et log(N / df), formule dite sur
  l’image et dans le « en savoir plus » ; somme des vecteurs one-hot [1, 1, 1, 1, 2] ; cosinus 8 / √65 ≈ 0,992,
  5 / √50 ≈ 0,707 et 0 ; 4 bigrammes ; 400 millions de bigrammes ; moyenne [2, 1]. Les flèches de l’image
  21-toy-search sont aux bonnes coordonnées.
- **Images** : les neuf visuels regardés. Textes exacts, sans faute ; les deux photos sans texte, sans logo ni
  personne, anatomie du chat et du chien correcte.

Corrections faites (dans les deux langues) :

1. **Tutoiement.** La traduction vouvoyait le lecteur (« On suppose que vous connaissez… », « gardez »,
   « utilisez », « ajoutez », « votre machine ») tout en le tutoyant ailleurs (« Regarde », « Écris », « Mets »).
   Le dépôt tutoie (AGENTS.md § 8, « tutoiement ») et les leçons françaises du supérieur aussi : tout est passé
   au tutoiement. Le titre fictif de la page d’aide devient « Changer ses identifiants ».
2. **Ordre de la chaîne présenté comme un choix raisonné.** La carte dit « Ici, on choisit… Cet ordre est un
   choix raisonné, pas une loi ». Le « en savoir plus » ne prétend plus que le lemmatiseur attend un texte sans
   majuscules ni ponctuation (c’est l’inverse : un étiqueteur est entraîné sur des phrases ordinaires) ; il
   précise que, sur ce message, l’ordre inverse donne les mêmes quatre mots (la liste contient aussi « am », et
   spaCy lemmatise encore « paid » en « pay » sans les petits mots), que la différence apparaît sur des phrases
   plus longues, et que certaines chaînes lemmatisent un texte légèrement nettoyé avant de passer en minuscules.
3. **Négation.** Le « en savoir plus » de la chaîne dit pourquoi garder « not » et « no » : la liste de
   scikit-learn les contient, et « not happy » deviendrait « happy ».
4. **TF-IDF de scikit-learn chiffré.** Ajout de l’effet du lissage sur le même exemple : « the » vaut 10 × 1 = 10
   avant normalisation (et non 0), « tokenizer » 3 × (ln(1 001 / 11) + 1) ≈ 16,5. Le mot rare reste en tête.
5. **Cosinus calculé sous les yeux du lecteur.** L’exemple de la recherche donnait 8 / √65 sans dire d’où
   venait ce nombre ; il donne maintenant la règle (produit scalaire divisé par le produit des longueurs) et le
   calcul pour A.
6. **`alt` de 21-toy-search** : la légende « q question » manquait.
7. **`images.json`** : les `alt` de 17 à 21 contenaient, par erreur de recopie, les phrases de l’exemple
   (« phrases: - … ») ; ils sont recopiés depuis `lecon.yaml`.

`pnpm valider` : 0 erreur, aucun avertissement pour cette leçon.

Point pour l’auteur : la traduction française de « Text analysis » (`nlp-text-analysis/lecon.fr.yaml`, reprise
par une autre session) vouvoie encore le lecteur dans son introduction.
