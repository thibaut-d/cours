# Relecture « Relire pour comprendre » — From neurons to transformers

Date : 2026-12-20 (série de reprises du 2026-12-19). Version principale en anglais (`lecon.yaml`), traduction
française (`lecon.fr.yaml`) alignée carte pour carte, tutoiement. Difficultés repérées à la relecture
éditoriale, pas observées chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **Aucune situation, aucun problème à résoudre.** L’introduction disait seulement que les leçons précédentes
   avaient fait des vecteurs et que celle-ci « ouvre les modèles ». Le lecteur ne savait pas pourquoi passer
   d’un sac de mots à un réseau, puis à un réseau récurrent et à l’attention. La leçon reprend maintenant le fil
   rouge de « From words to numbers » (la boutique en ligne qui trie ses messages, cas illustratif) : son
   classifieur à sac de mots et bigrammes rate « the blender is not at all good » (bigrammes « not at »,
   « at all », « all good ») et « I can’t say this blender is good ». Chaque chapitre répond à une partie de cet
   échec, et la leçon se termine sur une carte de synthèse qui tranche pour la boutique.
2. **Les chapitres s’enchaînaient sans dire quel problème chacun résout.** Introduction du chapitre 1 : on
   construit le réseau sur l’entrée déjà disponible, pour voir ce qu’il apporte et pourquoi la négation lui
   échappe encore. Chapitre 2 : la liste des réseaux et de la faiblesse que chacun corrige. Chapitre 3 : les deux
   problèmes restants (lenteur, goulot du vecteur unique) et un troisième, propre à la boutique (peu de
   messages étiquetés), qui justifie le préentraînement.
3. **Notions clés seulement dans les volets repliés.** Pourquoi l’activation est indispensable (deux couches
   linéaires n’en font qu’une), pourquoi le RNN oublie, pourquoi le LSTM retient plus longtemps (mise à jour par
   addition), pourquoi le transformer a besoin des positions : ces raisons passent dans le texte visible.
4. **Changement d’exemple sans transition.** La carte « sequence to sequence » passait du tri de textes à la
   traduction : une phrase dit maintenant que trier demande une étiquette, traduire ou répondre un texte entier.
   L’exemple few-shot (critiques de films) est remplacé par des messages de la boutique.
5. **D’où viennent les « bonnes réponses » de l’entraînement** n’était jamais dit : messages triés à la main,
   vérification sur des messages jamais vus.
6. **Pas de synthèse.** Nouvelle carte « choosing an approach » (mots-clés → sac de mots et régression
   logistique ; pas d’étiquettes → prompt few-shot ; étiquettes et ordre important → affiner un encodeur), avec,
   en volet, ce que chaque étape de la leçon a corrigé et le coût. La carte se présente comme des règles
   pratiques tirées de la leçon, pas comme des faits mesurés.
7. **Traduction au vouvoiement** dans l’introduction : passée au tutoiement.

Cinq questions ajoutées : le bigramme manquant (chapitre 1), pourquoi le LSTM retient plus longtemps
(chapitre 2), les encodages de position et le choix prompt ou affinage sans étiquettes (chapitre 3).

## Illustrations ajoutées (10)

- Générées par Codex, sans texte : le poste du service client avec une bulle rangée dans la mauvaise colonne
  (illustration de la leçon) ; deux bacs de messages triés à onglets verts et rouges (exemple de la carte
  « training ») ; une bibliothèque sans fin face à un petit bac de fiches étiquetées (exemple de la carte
  « pretraining »).
- Dessinées en SVG (`schemas/19` à `25`), parce que les valeurs doivent être exactes : un neurone qui calcule
  un score de réclamation (0,5 + 0 + 0,5 − 0,2 = 0,8) ; les bigrammes de « not at all good » ; la décroissance
  du signal d’erreur (0,9 puissance 1, 10, 25, 50 : 0,90, 0,35, 0,07, 0,005) ; le softmax des scores 4, 2, 1
  (0,84, 0,11, 0,04) ; le coût n × n de l’attention (volet du transformer) ; BERT et sa nouvelle tête de
  1 538 poids ; le choix d’une approche (carte de synthèse).

## Points à trancher par l’auteur

- Le message « Late again! Two weeks late. I want a refund. » et les poids de la carte « artificial neuron »
  sont inventés pour l’exemple (signalé en commentaire en tête des fichiers) ; les chiffres techniques viennent
  des sources.
- La carte de synthèse est une déduction tirée des cartes de la leçon, présentée comme telle.

## Vérification indépendante

Agent distinct de celui qui a repris la leçon (AGENTS.md § 6 et § 6 bis), y compris pour la traduction française.

- **Calculs refaits, tous justes** : neurone 1 × 0,5 + 0 × (−1) + 2 × 0,25 − 0,2 = 0,8 (ReLU → 0,8 ; avec un
  « love », −0,2 → 0) ; 0,9¹ = 0,90, 0,9¹⁰ = 0,349, 0,9²⁵ = 0,072, 0,9⁵⁰ = 0,0052 ; bigrammes de « not at all
  good » ; softmax de 4, 2, 1 : e^score 54,6, 7,4, 2,7, somme 64,7, poids 0,844, 0,114, 0,042 ; n × n (1 et
  4 millions) ; tête 768 × 2 + 2 = 1 538 ; pertes −ln 0,8 = 0,22, −ln 0,1 = 2,30, −ln 0,3 = 1,20 ; paramètres
  LSTM et GRU (570 368 et 427 776 avec un seul biais) ; « can't » cinq positions avant « good ».
- **Régression logistique** : précisé « avec deux classes » ; avec plus de classes, un neurone par classe et un
  softmax.
- **ReLU** était employée dans l'exemple visible du neurone avant d'être définie : l'exemple dit maintenant ce
  qu'elle fait.
- **Gradient qui s'évanouit** : le facteur dépend des poids et de la pente de tanh ; il fait disparaître le
  signal s'il reste sous 1, exploser s'il dépasse 1 (Hochreiter et Schmidhuber 1997 traitent les deux cas).
- **LSTM, affirmation trop forte corrigée** : « mise à jour par addition au lieu d'être multipliée à chaque
  mot » est faux pour le LSTM moderne, où l'ancienne mémoire est multipliée par la porte d'oubli. Texte visible,
  volet et réponse disent maintenant : addition, ancienne mémoire seulement pondérée par la porte d'oubli (qui
  peut rester proche de 1), au lieu de repasser par les mêmes poids et tanh. Le volet précise que le LSTM de
  1997 n'avait pas de porte d'oubli (mémoire reportée telle quelle) et que Gers et al. l'ont ajoutée en 2000.
- **Portes du LSTM** : « quoi garder, quoi ajouter, quoi oublier » nommait deux fois la porte d'oubli et
  omettait la porte de sortie ; remplacé par « quoi oublier, quoi ajouter, quelle part transmettre » (carte,
  volet, question).
- **Coût quadratique** : c'est le nombre de scores d'attention et leur calcul qui quadruplent ; la partie à
  propagation avant ne fait que doubler.
- **Préentraînement** : la carte ne parlait que du jeton suivant alors que la boutique affine BERT, préentraîné
  sur des mots cachés ; le texte visible nomme les deux objectifs.
- **Prompting** : « fonctionne sans aucun entraînement » → « sur de nombreuses tâches sans modifier les poids
  du modèle » (le modèle reste préentraîné).
- **Carte « choosing an approach »** : le texte visible annonce des règles pratiques tirées de la leçon, pas des
  faits mesurés ; « usually », « a good candidate », et « seule une mesure tranche ».
- **Traduction** : alignée et tutoyée ; ajout des termes anglais au premier emploi visible (neurone artificiel,
  fonction d'activation, portes, disparition du gradient, encodeur, décodeur), « sans encore aucun message
  étiqueté » rétabli. Alt du schéma 20 complété (« not » et « good » en rouge) dans les deux langues.
- **Images** : les 10 regardées. Schémas 19 à 25 : texte exact, chiffres justes, alt complets. Photos
  générées : aucun texte lisible, aucune personne, aucun logo ; sujets conformes aux alt.
- **Vérifié contre Vaswani et al. 2017** : encodages de position ajoutés aux plongements ; modèle base meilleur
  que tous les systèmes publiés en anglais-allemand après 12 heures sur 8 GPU P100.
- `pnpm valider` : aucune erreur ni avertissement pour cette leçon (les 2 erreurs restantes concernent
  vision-choisir-une-methode, hors périmètre).
