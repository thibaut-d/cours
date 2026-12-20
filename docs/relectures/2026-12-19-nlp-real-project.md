# Relecture « Relire pour comprendre » — A real-world project (Un projet réel)

Date : 2026-12-20 (lot de reprise du 2026-12-19). Reprise des cours du supérieur demandée par l’auteur :
situations mal posées, sauts de sujet non expliqués, explications importantes absentes. Version principale en
anglais (`lecon.yaml`), traduction française (`lecon.fr.yaml`), alignées carte pour carte. Difficultés repérées
à la relecture éditoriale, pas observées chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **La décision de l’équipe manquait.** Le chapitre 2 comparait les deux modèles puis concluait « le bon choix
   dépend de ce qui compte le plus ». L’étudiant ne savait pas ce que l’équipe avait fait ni pourquoi. Le
   billet de l’auteur (`contenu/blog/analyser-une-phrase.md`) le dit : le sac de mots a été retenu pour le
   téléphone, parce que l’incertitude d’annotation était de l’ordre de 25 % et qu’un gain de cinq points ne
   justifiait pas un téléchargement de 1 à 2 Go. Nouvelle carte « the team’s choice » (« le choix de
   l’équipe »), avec le prototype BERT en React Native comme piste écartée.
2. **Les 7 % et 2 % étaient lus comme une mesure de la qualité des conseils.** Ils portent sur le score. Le
   conseil vient du type de problème. La carte de l’application sépare désormais les deux sorties (niveau =
   force de l’avertissement, type = conseil). Le compromis le rappelle dans le texte visible, et le volet du
   choix de l’équipe décrit la mesure qui manque : comparer les conseils des deux modèles sur les mêmes
   phrases de test. Le projet ne la donne pas.
3. **La situation n’était pas posée.** L’introduction disait « les leçons précédentes ont présenté les
   méthodes une à une » sans scène ni enjeu ; « l’équipe » et Lea surgissaient sans présentation, et rien ne
   disait que ce projet, contrairement aux fils rouges de « Des mots aux nombres » et « Analyse de textes »,
   était réel. Nouvelle introduction : la scène de Lea (signalée fictive), le projet réel, le problème (un
   modèle qui tourne sur le téléphone à chaque phrase) et le lien explicite avec chaque leçon précédente.
4. **Les contraintes qui décident arrivaient après les modèles.** Vitesse, confidentialité et taille du
   téléchargement n’apparaissaient qu’à la carte du compromis. Nouvelle carte « the constraints » (« les
   contraintes ») en fin de chapitre 1, avec l’ordre de grandeur du billet (3 millions d’analyses par mois),
   repris ensuite pour justifier les 100 000 phrases par jour de la carte du prompt.
5. **La question de 2026 restait ouverte** (déjà signalée au lot 7). Nouvelle carte de synthèse « the 2026
   plan » (« le plan de 2026 ») d’après le billet : test réservé à d’autres participants, variantes difficiles
   proposées par un LLM, vérifiées par des personnes, petit modèle sur le téléphone, conseils comparés avant
   et après. Son intérêt est présenté comme non mesuré, ainsi que le dit le billet.
6. **Notions utilisées avant d’être définies ou justifiées** : n-gramme (défini sur la carte du modèle léger),
   MAE (définie dans le texte visible des résultats, et non plus seulement au chapitre 3), tête d’un modèle,
   raison d’essayer BERT, raison de l’augmentation de données et de l’arrêt précoce, raison d’un niveau prédit
   par régression plutôt que par six classes.
7. **Introductions de chapitre sans problème posé** : les quatre ont été réécrites (ce que le chapitre résout,
   pourquoi maintenant, ce qui suit). Le chapitre 4 relie chaque outil au projet (Transformers et BERT, Hub,
   services cloud peu adaptés à l’application de Lea).
8. **Vouvoiement dans la traduction française** : passé au tutoiement partout (AGENTS.md § 8).

Corrigé aussi : la taille de BERT. La leçon attribuait les 1 à 2 Go à « l’image déployée avec PyTorch », ce que
la source ne dit pas (le prototype utilisait TensorFlow.js). Le texte dit maintenant « la version évaluée par
l’équipe pesait 1 à 2 Go », poids float32 seuls ≈ 710 Mo, « la source ne détaille pas le reste ».

Cinq questions ajoutées : niveau en régression plutôt qu’en classes ; rôle du téléphone dans le choix ; ce que
les 2 % ne prouvent pas sur les conseils ; raisons du choix de l’équipe ; provenance des phrases de test dans le
plan de 2026. Trois sources ajoutées : le billet de l’auteur, la documentation Android sur la taille des
applications, Self-Instruct (Wang et al., ACL 2023).

## Illustrations ajoutées (2026-12-20)

Dix visuels, chacun regardé avant intégration :

- Générés par Codex (sans texte) : le brouillon de Lea sur une table de cuisine, en tête de leçon
  (`intro-draft.webp`) ; les trois contraintes autour d’un téléphone (`phone-constraints.webp`) ; le téléphone
  en mode avion dans un train, pour le choix de l’équipe (`team-choice-offline.webp`).
- Dessinés en SVG (`schemas/18` à `24`), parce que les valeurs doivent être exactes : un message en quatre
  étapes de CNV ; de la phrase à la teinte et au conseil (niveau d’exemple 1,2 → 1) ; une phrase dans le modèle
  léger (5 valeurs non nulles sur 80 000) ; l’écart moyen sur l’échelle (0,35 et 0,1 niveau) ; la taille
  (1,6 million de poids ≈ 6,4 Mo, 178 millions ≈ 710 Mo, 1 à 2 Go en tout) ; le plan de 2026 ; une variante
  difficile (« you told me you were in a bad mood »).

## Points pour l’auteur

- **Unité des 25 %** : le billet donne l’incertitude d’annotation « de l’ordre de 25 % » sans dire en quoi.
  La leçon ne la convertit pas en niveaux et ne la compare pas chiffre à chiffre aux 7 % ; si c’est la même
  mesure (part de l’échelle), on pourrait écrire « environ 1,25 niveau ».
- **Le reste des 1 à 2 Go de BERT** (au-delà des 710 Mo de poids) n’est pas expliqué par les sources.
- **La comparaison des conseils** entre les deux modèles n’existe pas dans le matériau : elle est présentée
  comme la mesure à faire.
- L’image `13-python.webp` (voiture de sport) reste une métaphore peu parlante ; non modifiée.

## Vérification indépendante (2026-12-20)

Agent distinct de celui qui a repris la leçon et sa traduction.

- **Billet de l'auteur** (`contenu/blog/analyser-une-phrase.md`) : chaque élément attribué au billet y figure
  tel quel (sac de mots retenu pour le téléphone, incertitude d'annotation « de l'ordre de 25 % » entre deux
  experts, moins de 100 Mo contre 1 à 2 Go, « au moins dix fois », cinq points d'erreur, 10 000 × 10 × 30 =
  3 millions d'analyses par mois, prototype BERT en React Native, plan de 2026 et son intérêt non mesuré,
  Self-Instruct, cas d'un LLM pour une conversation ouverte). Rien d'autre ne lui est prêté. Adresse
  `https://seedwy.com/blog/analyser-une-phrase/` conforme à la route `src/pages/blog/[billet].astro`
  (`/blog/<nom du fichier>/`).
- **Confidentialité** : rien sur l'auteur ou sa vie privée au-delà du billet public.
- **Calculs refaits, justes** : 5 valeurs non nulles sur 80 000 (3 mots + 2 paires) ; 80 000 × 20 = 1,6 million
  × 4 o = 6,4 Mo ; 7 % × 5 = 0,35 et 2 % × 5 = 0,1 niveau, présentés comme des écarts de score et non comme une
  qualité des conseils ; BERT multilingue cased ≈ 119 547 × 768 (plongements) + 12 × 7,08 M (couches) + pooler
  ≈ 178 millions × 4 o ≈ 711 Mo ; BERT-base 110 M × 4 o = 440 Mo ; 769 et 6 152 poids des têtes ; ln 20 ≈ 3,0 et
  ln 2 ≈ 0,69 ; −ln 0,8 ≈ 0,22 ; 100 000 × 300 = 30 M jetons, 30 $ par jour ; unités Comprehend 3 et 5.
- **Sources ajoutées** : la documentation Android sur la taille des applications et Self-Instruct (ACL 2023,
  génération puis filtrage) disent bien ce que la leçon leur attribue.
- **Corrigé** :
  - traduction française : « Lea » devient « Léa » partout, comme dans le billet (sauf dans la citation du texte
    anglais dessiné de `24-hard-variant.webp`, qui garde « Lea ») ; l'anglais garde « Lea » de façon constante ;
  - traduction française : le calcul des 3 millions disait « d'analyses » sans « par mois » (l'anglais dit « a
    month ») ; corrigé et ligne de formule raccourcie sous 28 caractères ;
  - introduction, deux langues : « les chiffres de cette leçon viennent d'un projet réel » couvrait aussi les
    valeurs d'illustration (niveau 1,2, prix par jeton, découpage 80/10/10) ; la phrase nomme maintenant ce
    qui vient du projet : jeu de données, erreurs mesurées, taille des modèles, choix de l'équipe, d'après le
    cours et le blog.
- **Traduction** relue carte par carte : complète, alignée, tutoiement partout, termes doubles présents.
- **Visuels** : les dix nouveaux regardés ; textes exacts et repris dans les `alt`, chiffres justes, aucune
  personne ni logo.
- `pnpm valider` : aucune erreur ni avertissement pour cette leçon.

Point ajouté pour l'auteur : la lecture « 7 % = erreur absolue moyenne ÷ 5 » (déjà présente avant la reprise)
n'est pas écrite dans le billet, qui dit seulement « erreur moyenne sur le
score » (diapositives non consultées). À confirmer, comme l'unité des 25 %.
