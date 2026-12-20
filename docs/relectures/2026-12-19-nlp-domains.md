# Relecture « Relire pour comprendre » — NLP: what for? / Le NLP, pour quoi faire ?

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Version principale en anglais (`lecon.yaml`), traduction
française (`lecon.fr.yaml`) alignée carte pour carte. Difficultés repérées à la relecture éditoriale, pas
observées chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **Aucune situation.** L’introduction commençait par « Tu utiliseras des modèles de langage au travail » : pas
   de cas concret, pas de problème qui bloque. Ajout d’un fil rouge illustratif, une petite boutique en ligne
   dont l’équipe a une liste de souhaits (satisfaction, aiguillage des messages, brouillons de réponse, page
   d’aide, appels, langues étrangères, chatbot). Il prépare la leçon suivante, qui suit le service client d’une
   boutique en ligne, et l’introduction l’annonce.
2. **Le chapitre 2 ne reliait jamais les usages aux quatre sorties du chapitre 1.** L’étudiant devait deviner que
   la reconnaissance vocale, la traduction, le chatbot, le code et l’agent sont de la génération. Chaque carte dit
   maintenant sa sortie, la mesure de sa qualité et où une personne vérifie (ce que l’introduction du chapitre
   promettait, mais qui restait dans les volets repliés). Nouvelle carte de synthèse « from use to output ».
3. **La question de fin d’introduction (prompt ou modèle à soi ?) n’était tranchée que dans les volets.** Les
   critères (coût, vitesse, confidentialité, tâche rare) et le conseil « essayer d’abord un prompt » passent dans
   le texte visible des cartes « one model, many tasks » et « your own use case », avec un logigramme présenté
   comme une règle pratique tirée de la leçon.
4. **Notions utilisées avant d’être définies dans le visible.** L’ambiguïté et les jetons (tokens) n’existaient
   que dans les volets, alors que la carte génération parle de « un jeton à la fois ». Ils sont définis dans le
   texte visible des deux premières cartes.
5. **Pas de synthèse au chapitre 1.** Nouvelle carte « choosing the output » qui trie les souhaits de la boutique
   (score, catégorie, texte, vecteur) et signale les cas mixtes (sentiment en catégorie ou en score, chatbot qui
   cherche par vecteurs puis répond en texte).
6. **Le piège de l’exactitude et le mécanisme de la génération restaient repliés.** Ils sont résumés dans le
   visible (filtre à 90 % qui n’attrape aucun spam ; probabilités du jeton suivant et texte fluide mais faux).
7. **Vouvoiement dans la traduction française** : passée au tutoiement (AGENTS.md § 8), mot-clé « ton propre cas
   d’usage ».

Six questions ajoutées (trois par chapitre) : sortie de la recherche de page d’aide, raison du découpage en
jetons, exactitude trompeuse, sortie de la reconnaissance vocale, calcul d’un WER (20 %), prompt avant
entraînement. Réponse de « When is it worth training your own model? » complétée. « The owner » remplacé par
« the team » pour éviter un genre imposé en français.

## Illustrations ajoutées (2026-12-19)

Dix visuels, chacun regardé avant intégration :

- Générés par Codex : l’arrière-boutique et ses messages, avis et messages vocaux (illustration de tête) ; une
  scène qui porte les deux sens de « I saw her duck » (exemple de la carte NLP) ; un tableau de bord d’avis dont
  la dernière barre bondit (exemple de la carte analyse de sentiment).
- Dessinés en SVG, parce que les libellés ou les chiffres doivent être exacts : l’ordre des mots et le découpage
  de « unhappiness » ; le tri des souhaits par sortie ; les probabilités du jeton suivant (0,40 / 0,25 / 0,15 /
  0,20 pour le reste, déduit de la somme à 1) ; le calcul du WER sur « turn the lights off » ; les étapes de
  l’agent ; la correspondance usages-sorties ; le logigramme prompt ou modèle à soi.

## Points à trancher par l’auteur

- La boutique de cette leçon est présentée comme la même que celle de la leçon suivante (« stays with the shop’s
  support messages ») ; la leçon suivante la présente comme un cas nouveau. Harmoniser si besoin.
- Le logigramme simplifie : un modèle généraliste à poids ouverts hébergé en interne peut aussi régler la
  confidentialité. Le texte le présente comme une règle pratique, pas comme une loi.

## Vérification indépendante (2026-12-20)

Agent distinct de celui qui a repris la leçon, vérification de la version anglaise et de la traduction française.

Contrôles refaits, sans correction nécessaire :

- WER du schéma 18 : « turn the lights off » contre « turn the light of », deux substitutions (lights → light,
  off → of), aucune suppression ni insertion, N = 4, WER = (2 + 0 + 0) / 4 = 50 %. Formule (S + D + I) / N, N
  étant le nombre de mots de la référence, juste dans le texte, l'approfondissement et l'image ; question de fin
  (0 + 1 + 1) / 10 = 20 % juste.
- Schéma 17 : 0,40 + 0,25 + 0,15 + 0,20 = 1 ; longueurs des barres proportionnelles aux probabilités.
- MAE (5 / 3 ≈ 1,7), précision 6 / 8 = 0,75 et rappel 6 / 10 = 0,6 : justes.
- « I saw her duck » : les deux sens sont expliqués dans le texte (EN et FR) ; l'image porte la femme qui baisse
  la tête sous une branche et le canard colvert, sans aucun texte ni visage identifiable.
- L'introduction présente la boutique comme un cas nouveau et illustratif (« not a real company ») et ne renvoie
  à aucune leçon antérieure ; elle annonce seulement la leçon suivante. Le premier point à trancher ci-dessus est
  donc réglé depuis l'ajustement de « From words to numbers ».
- Traduction relue carte par carte : complète, alignée, tutoiement, termes doubles en place.
- Les dix visuels regardés : textes exacts, sans faute, aucun logo, aucune personne identifiable.

Corrections faites (EN, FR et `images.json` quand l'alt change) :

- Logigramme 21 : nouvelle phrase visible dans l'exemple qui le présente comme une simplification et dit qu'un
  modèle généraliste à poids ouverts, hébergé sur les serveurs de l'entreprise, règle aussi la confidentialité
  sans entraînement (le second point à trancher ci-dessus est ainsi traité dans le texte).
- Affinage (fine-tuning) défini dans le texte visible de cet exemple : il n'était défini que dans un volet replié
  du chapitre 1. En français, « affine (fine-tune) ».
- Alt de `exemple-alerte-avis.webp` : l'image montre neuf barres grises, pas dix.
- Alt de `exemple-ambiguite.webp` : la femme est vue de profil, le visage caché par ses cheveux, pas de dos.

`pnpm valider` : aucune erreur ni avertissement pour cette leçon (les deux erreurs restantes concernent
vision-choisir-une-methode, en cours dans une autre session).
