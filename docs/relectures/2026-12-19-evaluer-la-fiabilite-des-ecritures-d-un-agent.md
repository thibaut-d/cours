# Relecture « Relire pour comprendre » — Évaluer la fiabilité d’un agent qui peut modifier un registre

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **La situation n’était pas posée.** L’introduction parlait de « la coopérative », de « la responsable », du
   « quai » et du « calendrier partagé » sans dire de quoi il s’agissait. Le titre parlait d’un « registre » que
   le texte ne nommait jamais ainsi. « Agent », « dossier » et « D08 » servaient avant d’être définis. Le
   lecteur ne savait pas pourquoi une réponse juste pouvait poser problème. L’introduction pose maintenant la
   situation (clients qui retirent leurs caisses sur un créneau, calendrier qui fait foi, appelé aussi registre),
   le problème (vérifier les actes de l’assistant, pas ses phrases), les versions A et B, les huit dossiers de
   test, puis ce que le lecteur sait et saura faire.
2. **Le vocabulaire de la chaîne d’exécution arrivait sans définition.** Modèle, moteur et connecteur
   apparaissaient dès la première carte, et les statuts committed, refused et blocked seulement dans un volet
   replié, alors que le chapitre 3 s’en sert. Deux cartes ajoutées : « chaîne d’exécution » et « statut
   d’exécution », chacune avec un schéma.
3. **Les questions posées n’étaient pas tranchées dans le texte visible.** « Prédis le verdict si B réserve
   puis annule » et « une autre personne aurait-elle pu réserver ? » (carte « critère de réussite »), puis
   « quel verdict changera ? » (carte « verrou de lecture ») attendaient leur réponse dans un volet ou un autre
   chapitre. Les réponses sont maintenant visibles sur la carte.
4. **pass@2 et pass^2 n’étaient définis que dans un volet replié**, sans dire pourquoi deux mesures ni d’où elles
   viennent. La carte « succès répétés » explique maintenant la différence (retenter et garder le meilleur
   essai, ou réussir à chaque passage pour un client), avec l’origine de chaque mesure (génération de code pour
   pass@k, τ-bench pour pass^k). Les formules sont dans le volet et la source de pass@k (Chen et al., 2021) a été
   ajoutée.
5. **La carte « fraîcheur de la preuve » changeait de scénario sans transition** et employait « révision » et
   « copie » sans définition. Une transition rattache cette carte au contrôle de sortie. La révision est définie
   (numéro qui monte à chaque écriture validée), de même que la copie du registre, qui peut avoir du retard.
6. **Le rejeu n’était pas expliqué.** On ne comprenait pas pourquoi A varie d’un essai à l’autre si « le message
   reste figé ». Le texte dit maintenant que chaque version a été enregistrée trois fois par dossier et que le
   rejeu repasse ces propositions sur un calendrier restauré.
7. **Les introductions de chapitre ne disaient pas quel problème elles résolvaient.** Chaque chapitre part
   maintenant de la limite du précédent : une réponse juste cache des écritures, un essai unique cache
   l’irrégularité, les deux échecs de B sont de nature différente.
8. **Le pilote et ses seuils n’étaient pas présentés.** Le pilote est défini, et le texte précise que les seuils
   sont un choix de la responsable, pas une norme. Il note aussi que A échoue à la première condition, ce qui
   se déduit de ses deux dossiers stables.
9. **Pas de synthèse.** Nouvelle carte « grille d’évaluation » : quatre étapes, avec la panne que chacune révèle.

Quatre questions ajoutées : lire une ligne blocked, calculer pass@2 et pass^2 pour un dossier 100, pourquoi pass^k
convient à un service client, pourquoi le verrou ne corrige pas D07. Mêmes changements dans la version anglaise.

## Points signalés comme déduction ou laissés ouverts

- La leçon ne mesure pas le contrôle de sortie sur D07. Le texte dit seulement ce que la règle impose (un
  résultat refused ne peut pas justifier « réservé ») et renvoie la mesure à la prochaine évaluation.
- Le moteur de départ relaie les écritures sans filtrer : le texte le déduit des traces de B sur D08 (écritures
  committed pendant une consultation) et le présente comme tel.
- L’exemple de l’autre client bloqué est un scénario construit pour l’explication. Le texte précise que personne
  d’autre n’a tenté de réserver dans les essais simulés.
- La leçon ne dit pas ce qui distingue A et B, ni la cause des échecs de A hors D03 ; le texte le reconnaît.

## Illustrations ajoutées à la demande de l’auteur

Dix visuels nouveaux, chacun regardé avant intégration :

- Générés par Codex : le quai de chargement de la coopérative en tête de leçon ; un emplacement vide mais
  indisponible, devant lequel attend une camionnette (exemple de la carte « critère de réussite ») ; une
  camionnette prête à être chargée (exemple de la carte « fraîcheur de la preuve »). Une trace de filigrane
  dans le coin de cette dernière image a été retirée par recadrage.
- Dessinés en SVG, parce que les valeurs doivent être exactes : la chaîne modèle, moteur, connecteur, registre ;
  la trace complète de B sur D08 ; les trois statuts d’exécution ; le tableau des paires pour pass@2 et pass^2
  (A à 100 % et 50 %, B à 75 % et 75 %) ; l’effet du verrou sur D08 et D07 ; les trois copies du registre (Sud
  révision 99, Nord 41 à 49 ms, Nord 42 à 50 ms) ; la grille de synthèse.

## Vérification indépendante

Vérification du 2026-12-20 par un agent distinct de celui qui a fait la reprise (AGENTS.md § 6 et § 6 bis).

- **pass@k et pass^k.** Les formules sont attachées à la bonne mesure : pass@k = 1 − C(n − c, k) / C(n, k)
  (estimateur sans biais de Chen et al., 2021) et pass^k = C(c, k) / C(n, k) (τ-bench, Yao et al., 2024,
  déjà dans les sources). Calculs refaits : dossier 110, pass@2 = 1 et pass^2 = 1/3 ; dossier 100, 2/3 et 0 ;
  A 100 % et 50 %, B 75 % et 75 %. Le tableau 13-pass-k est juste. Correction : Chen et al. ne sont pas
  l’origine de pass@k (ils citent Kulal et al., 2019) ; le libellé de la source dit maintenant « estimateur de
  pass@k » dans les deux langues.
- **Déductions.** Le moteur qui relaie sans filtrer se déduit bien des écritures committed de B sur D08
  pendant une consultation (« donc » le signale). Le contrôle de sortie sur D07 est maintenant introduit par
  « On en déduit, d’après la règle de sortie » et reste présenté comme non mesuré. A face à la condition des
  sept dossiers : la phrase comparait A sans verrou à B avec verrou. Elle précise désormais que les deux
  dossiers stables viennent de la campagne sans verrou et que la leçon ne mesure pas A avec le verrou.
- **« Serveur » ou « moteur ».** Dans l’historique, « le serveur » n’apparaît qu’une fois, dans ce seul volet,
  depuis la création de la leçon, sans définition ni rôle distinct. Le chapitre 3 confie le contrôle de sortie
  au moteur. « Le moteur relève » est donc gardé : rétablir un composant jamais défini créerait un objet de plus.
- **Termes doubles ajoutés** : moteur (engine), connecteur (connector), registre (register), journal (log),
  rejeu (replay), verrou de lecture (read-only guard) ; ils relient le texte aux mots anglais des schémas.
- **Images.** Les dix visuels nouveaux ont été regardés. Les sept SVG sont exacts et sans faute ; leurs `alt`
  reprennent tout le texte. exemple-chargement.webp, vue en entier puis coins agrandis : aucun filigrane ni
  texte. Deux `alt` corrigés (FR et EN) pour coller à l’image : intro-quai (la porte du milieu est ouverte sur
  les caisses, la camionnette est à gauche, pas de caisses sur la plateforme) et exemple-creneau-bloque (la
  camionnette est à gauche, pas devant l’emplacement).
- `pnpm valider` : zéro erreur pour cette leçon (avertissement de longueur du titre seulement).
