# Relecture « Relire pour comprendre » — Retrouver la preuve utile

Date : 2026-12-19. Reprise d’une leçon du supérieur écrite avec le modèle Astra, à la demande de l’auteur :
situations mal posées, sauts de sujet non expliqués, explications importantes absentes. Difficultés repérées à la
relecture éditoriale, pas observées chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **L’idée centrale de la leçon n’était jamais énoncée.** Le résumé promet de distinguer une erreur de recherche
   d’une erreur de lecture, mais aucune carte ne donnait la règle. Le lecteur devait la reconstruire à partir de la
   trace et du tableau de mesure. Nouvelle carte de synthèse « erreur de recherche, erreur de lecture » en fin de
   chapitre 2 : une seule question (la preuve était-elle dans le contexte ?), un exemple de chaque erreur tiré du
   cas P42, et les trois endroits où une erreur de recherche peut naître (admis, candidats, contexte).
2. **La situation ne posait aucun problème.** L’introduction disait qu’une simple recherche dans le registre
   suffisait, puis justifiait le LLM par une phrase vague ; l’erreur restait hypothétique (« si l’heure est
   fausse »). Elle raconte désormais les deux essais ratés sur P42 (aucune heure alors que le registre contient D ;
   08:20 avec le bon signé), pose la question de la collègue (peut-on confier les réclamations à l’assistant ?),
   définit les deux erreurs et dit ce que le lecteur saura faire.
3. **Les pièces A à F n’étaient présentées que dans une phrase d’introduction**, et E et F surgissaient plus loin.
   Nouvelle carte « pièce justificative » en tête du chapitre 1, avec le dossier complet dessiné.
4. **Les chapitres ne disaient pas quel problème ils résolvent.** Chapitre 1 : savoir ce qui compte comme preuve
   avant de juger l’assistant. Chapitre 2 : D existe, pourtant l’assistant n’a rien répondu, où s’est-elle perdue ?
   Chapitre 3 : un contrôle avant l’écran et une mesure sur plusieurs demandes. La question d’ouverture du chapitre 1
   (« Qu’as-tu appris en ouvrant D ? ») est tranchée dans la carte « événement métier ».
5. **Cartes sans transition.** « Périmètre autorisé » et « instantané » arrivaient sans dire pourquoi : elles sont
   maintenant présentées comme les deux autres conditions d’une preuve utilisable. La paraphrase « handover
   timestamp », qui motive le catalogue, passe du volet replié au texte visible. La recherche hybride répond à une
   question annoncée (et sans référence connue ?), et son exemple est signalé comme un calcul sur papier distinct de
   la simulation.
6. **Choix non justifiés.** Pourquoi limiter k (coût, temps, pièces trompeuses à écarter) ; pourquoi le rappel A
   arrive premier (le score mesure des mots, pas une preuve) ; pourquoi 60 dans la fusion RRF (constante par défaut
   d’Elasticsearch, effet sur l’écart entre rangs).
7. **Notions utilisées avant d’être définies.** Les trois verdicts supported, unknown et rejected (supported
   n’apparaissait que dans une réponse) sont définis dans la carte du contrôle de citation ; « pilote » et « mode
   fantôme » sont définis dans la carte de décision, qui répond enfin explicitement à la collègue.

Trois questions ajoutées : la pièce F du dépôt sud, le classement d’une panne du lecteur first, l’abstention exacte
de la demande trop précoce. Mêmes changements dans la version anglaise.

## Illustrations ajoutées (dix visuels, chacun regardé avant intégration)

- Générés par Codex : le quai de réception avec le bon signé et le registre surligné (illustration de tête) ; la
  signature dans la camionnette et la réception au dépôt (exemple « Signer n’est pas recevoir ») ; les deux dépôts
  et leurs colis P42, l’un autorisé, l’autre refusé (exemple du périmètre) ; le poste du support en mode fantôme
  (exemple de la décision de pilote).
- Dessinés en SVG, parce que les valeurs doivent être exactes : le dossier A à F ; l’arbre de diagnostic ; les trois
  endroits où D peut se perdre ; le détail des six demandes par réglage (3/5, 4/5, 5/5) ; les trois verdicts de la
  demande de midi ; la réponse à la variante D et H (image de la question correspondante).

## Point à trancher par l’auteur

Le dossier dessiné ne donne ni le colis de A ni celui de C, ni l’heure de C, faute de source versionnée : les
données exactes de la simulation (manuel, p. 126–132) permettraient de compléter le schéma.

## Vérification indépendante

Faite le 2026-12-19 par un agent distinct de celui qui a repris la leçon (AGENTS.md § 6 et § 6 bis). Les deux langues
ont reçu les mêmes corrections.

- **Constante 60 de la fusion des rangs (RRF)** : la valeur est juste. La documentation Elastic citée en source donne
  `rank_constant` à 60 par défaut ; l’article d’origine (Cormack, Clarke et Büttcher, SIGIR 2009) fixe k = 60 lors
  d’essais préliminaires, presque optimal sans que le choix soit critique. Le volet « Pourquoi 60 ? » donnait
  seulement la valeur par défaut d’Elasticsearch, appelée à tort « constante de lissage » : il cite maintenant
  l’origine de la valeur, puis le paramètre Elasticsearch. L’article de Cormack et al. est ajouté aux sources.
- **Image deux-depots.webp** : elle affichait « north », « south », « P42 », « allowed » et « denied ». Codex l’a
  régénérée sans aucun texte : porte ouverte et éclairage vert avec une coche à gauche, porte cadenassée, barrière
  rouge et blanche et panneau de sens interdit à droite, mêmes cartons à étiquette blanche. Alt réécrit dans les
  deux langues ; la première phrase de l’exemple dit désormais quel dépôt est à gauche et lequel à droite. Pas
  d’images.json dans cette leçon.
- **Schéma 16-dossier** : rien de faux ni de contradictoire avec le texte (A rappel, C arrivée prévue, F dépôt sud
  non autorisé, deux pièces seulement portent une heure pour P42). Rien n’a été ajouté, faute de donnée dans le
  texte. Le point à trancher par l’auteur ci-dessus reste ouvert.
- **Calculs refaits** : 1/62 + 1/64 = 0,031754 ≈ 0,03175 ; 1/61 = 0,016393 ≈ 0,01639. Sur les cinq demandes
  autorisées : mots k = 2, other juste, early et missing en abstention juste, standard et paraphrase manquées, 3/5 ;
  k = 4, standard juste en plus, 4/5 ; catalogue, paraphrase aussi, 5/5. Preuve transmise : 1/3, 2/3, 3/3. Variante
  D et H : k = 1 supported, k = 2 unknown. Tout concorde entre texte, alt et schémas.
- **Contradiction corrigée** : le volet de la carte « erreur de recherche, erreur de lecture » annonçait trois
  endroits où « une erreur de recherche » peut naître, puis disait juste l’abstention de 09:45. Il parle maintenant
  des trois endroits où la preuve peut manquer au lecteur, et précise qu’à l’étape « admis » ce n’est une erreur
  que si un mauvais filtre écarte une pièce déjà consultable.
- **Terme non défini** : le lecteur first apparaissait au chapitre 2 avant sa définition du chapitre 3 ; la carte
  de diagnostic le définit au passage.
- **Anglais** : le pronom ambigu de l’introduction (« give her a time she can back up ») est levé.
- **Visuels** : les dix nouveaux regardés. Les six schémas SVG sont justes et leurs alt reprennent tout leur texte ;
  les trois photos générées (quai de réception, signature et réception, mode fantôme) ne contiennent ni texte
  lisible, ni logo, ni personne.

Point restant pour l’auteur : dans 16-dossier, A est résumée « reminder: check arrivals » alors que le chapitre 2
dit que A partage les mots « parcel intake » ; le libellé exact de A (manuel, p. 126–132) permettrait de dessiner ses
vrais mots.

`pnpm valider` : 0 erreur ; un seul avertissement pour la leçon (titre anglais de 7 mots).
