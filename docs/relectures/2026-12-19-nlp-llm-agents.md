# Relecture « Relire pour comprendre » — LLMs and agents today (nlp-llm-agents)

Date : 2026-12-22, dans la reprise des cours du supérieur demandée par l'auteur (situations mal posées, sauts de
sujet non expliqués, explications importantes absentes). Version principale en anglais (`lecon.yaml`),
traduction française (`lecon.fr.yaml`) reprise carte pour carte. Difficultés repérées à la relecture
éditoriale, pas observées chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **Aucune situation, aucun fil rouge.** Le parcours NLP suit une petite boutique en ligne (nlp-domains,
   nlp-words-to-numbers, nlp-architectures, nlp-rag), mais cette leçon l'oubliait : l'introduction annonçait
   « une boussole » sans problème à résoudre, et chaque carte prenait un exemple sans lien (taux de change,
   tour Eiffel, vélos électriques, factures fournisseurs). L'introduction pose maintenant l'e-mail du lundi
   (commande 4471 perdue, tasse de la 4402 cassée avec photo, réponse par e-mail ; cas inventé, signalé), la
   question qu'il soulève (que savoir d'un modèle, que construire autour de lui avant de lui confier cet
   e-mail ?), ce que le lecteur sait déjà et ce qu'il saura faire. Le même e-mail revient dans les cartes.
2. **La question d'ouverture n'était jamais tranchée.** L'introduction promettait d'« estimer une requête en
   jetons » et de « juger si une tâche demande un agent », mais aucune carte ne le faisait sur un cas. Ajouts :
   le calcul d'un appel de l'assistant (2 000 jetons, 1 % d'une fenêtre de 200 000, tout renvoyé au message
   suivant) ; la décision workflow ou agent sur deux e-mails de la boutique ; une carte de synthèse
   « the shop's agent, end to end » qui suit l'e-mail du début à la fin et répond à la question de départ.
3. **Le premier chapitre sautait du coq à l'âne.** Douze cartes mêlaient ce qu'un modèle lit, son
   entraînement, et le choix d'un modèle, sans dire pourquoi l'on passait du DPO au mélange d'experts. Il est
   coupé en deux chapitres : « What a model reads and learns » (jetons, fenêtre, trois étapes d'entraînement,
   RLHF, DPO, hallucinations) et « Choosing a model » (raisonnement, mélange d'experts, multimodal, ouvert ou
   fermé, petits modèles, évaluation), chacun avec une introduction qui dit quel problème il résout. Les
   hallucinations passent à la fin du premier chapitre, où l'introduction les annonçait.
4. **Le chapitre des agents ne disait pas quand un agent est utile.** La carte « agent » montre maintenant
   qu'un « où en est ma commande ? » reste un workflow et que l'e-mail du lundi justifie un agent ; l'appel
   d'outils distingue la consultation (exécutée tout de suite) du remboursement (mis en attente pour une
   personne), ce qui relie l'appel d'outils, les garde-fous et l'humain dans la boucle.
5. **Notion utilisée avant d'être définie.** L'apprentissage par renforcement n'était expliqué que dans le
   volet replié de la carte RLHF ; une phrase visible le définit. Le chiffre « 47 milliards, 13 actifs » est
   relié à ce qu'il change pour l'équipe (calcul par jeton, mémoire).
6. **Transitions et raisons absentes.** Phrases ajoutées sur les cartes : pourquoi un modèle seulement
   préentraîné prolongerait l'e-mail au lieu d'y répondre, pourquoi un effort de raisonnement faible suffit
   aux questions simples, ce que deviennent les données du client avec un modèle fermé ou ouvert, ce que
   ReAct, MCP, la mémoire, le plan donnent sur l'e-mail. Pour les systèmes multi-agents, la phrase « un seul
   agent suffit probablement » est signalée comme un jugement, pas une mesure.
7. **Traduction au vouvoiement.** La version française vouvoyait le lecteur (introduction, volets « modèles
   ouverts et fermés », « évaluer les LLM », « agent », « humain dans la boucle », « évaluer les agents ») :
   passée au tutoiement (AGENTS.md § 8). Le vouvoiement ne reste que dans les paroles citées d'un client ou
   d'un modèle.

Cinq questions ajoutées : le coût croissant d'une conversation, l'effort de raisonnement pour une question
simple, les données du client avec un modèle fermé ou ouvert, workflow ou agent pour « où en est ma
commande ? », et pass^3 ≈ 73 % pour un agent à 90 %. Les chiffres de la boutique (64 euros, 2 000 jetons,
50 demandes, 90 %) sont inventés pour l'exemple et présentés comme tels.

## Illustrations ajoutées (2026-12-22)

Dix visuels, chacun regardé avant intégration :

- Générés par Codex (sans texte) : le poste du service client avec l'e-mail, la livraison interrompue et la
  tasse cassée, en tête de leçon ; la photo de la tasse envoyée par le client (exemple de la carte
  multimodale) ; la coche « livré » face au colis resté en entrepôt (exemple de la carte hallucinations) ; le
  remboursement en attente dans la file de l'équipe (exemple de la carte humain dans la boucle).
- Dessinés en SVG (`schemas/23` à `28`), parce que chiffres et libellés doivent être exacts : un appel de
  l'assistant en jetons ; workflow ou agent ; les deux outils de la boutique ; la ligne cachée dans un e-mail
  et les garde-fous ; le jeu de test et pass^3 ; l'agent de la boutique de bout en bout (carte de synthèse).

## Point à trancher par l'auteur

- Le découpage du premier chapitre en deux chapitres change la structure de la leçon (trois chapitres au lieu
  de deux) ; les anciennes cartes sont toutes conservées, dans le même ordre hormis les hallucinations.

## Vérification indépendante (2026-12-22)

Agent distinct de celui qui a fait la reprise (AGENTS.md § 6 et § 6 bis). Relu : l'introduction, les trois
chapitres dans les deux langues, le diff avec HEAD, les introductions de nlp-domains, nlp-words-to-numbers,
nlp-architectures et nlp-rag (non modifiées), les dix visuels nouveaux.

Contrôlé sans correction :

- Coupure du chapitre 1 : les 13 cartes et les 5 questions de HEAD sont toutes présentes (6 dans « What a model
  reads and learns », 6 dans « Choosing a model », les hallucinations déplacées à la fin du premier) ; aucun
  « en savoir plus » raccourci. Chaque introduction de chapitre pose le problème qu'il résout.
- Calculs refaits : 1 000 + 200 + 600 + 30 + 170 = 2 000 jetons, soit 1 % de 200 000 ; 1 000 jetons ≈ 750 mots ;
  e-mail anglais de 22 mots ≈ 22 / 0,75 ≈ 29, environ 30 jetons (présenté comme ordre de grandeur) ;
  0,9³ = 0,729 ≈ 73 % ; 0,6³ ≈ 22 % ; 0,95²⁰ ≈ 36 % ; σ(1,5) ≈ 0,82 ; DPO −log σ(0,11) ≈ 0,64 ; 13 / 47 ≈ 28 % ;
  7 × 16 / 8 = 14 Go ; 200 000 × 0,75 = 150 000 mots = 500 pages de 300 mots ; 10 200 / 200 ≈ 50. Les chiffres de
  la boutique (64 euros, 2 000 jetons, 50 demandes, 90 %) sont dits inventés pour l'exemple.
- Faits techniques (jetons, fenêtre, trois étapes, RLHF, DPO, raisonnement, mélange d'experts, ouvert ou fermé)
  conformes aux sources citées ; valeurs d'effort « none » à « max » de l'API d'OpenAI vérifiées sur sa
  documentation le 2026-12-22.
- Fil rouge : même boutique fictive, titres des leçons justes ; aucune règle de retour citée, donc pas de
  conflit avec nlp-rag (30 jours, soldes échangés sous 14 jours par la poste).
- Visuels : aucun texte dans les quatre photos ; textes des six SVG exacts, repris dans les `alt` (anglais et
  français) et dans `images.json`.

Corrigé :

1. Version française : l'introduction renvoyait à « Le TAL, pour quoi faire ? », la leçon s'appelle « Le NLP,
   pour quoi faire ? ».
2. Version française, carte « jetons » : « une vingtaine de mots, environ 30 jetons en anglais » parlait d'un
   e-mail que le lecteur lit en français. Remplacé par le compte du texte français (27 mots, une trentaine de
   jetons selon l'ordre de grandeur établi pour l'anglais, souvent davantage en français).
3. Carte « reasoning models » : « niveau d'effort » était employé sur la carte sans être défini (seulement dans
   l'« en savoir plus ») ; une phrase visible le définit maintenant.
4. Carte « human in the loop » : la définition range les e-mails parmi les actions à valider, mais l'exemple
   faisait envoyer la réponse sans validation. L'agent rédige la réponse, la même personne la relit avant
   l'envoi.
5. Carte de synthèse : « recalls that the customer prefers email » contredisait la carte mémoire (la préférence
   est dite dans l'e-mail du lundi et notée pour la semaine suivante). L'agent répond par e-mail comme demandé
   et enregistre la note.
6. Schéma 28 : « plan, act, observe » devient « think, act, observe », comme la boucle raisonner-agir et la
   formule du chapitre ; SVG, webp, `alt` des deux langues et `images.json` mis à jour.
7. Version anglaise, introduction du chapitre 1 : « the instructions "answer this customer politely" » au
   singulier.
8. Version française, termes doubles au premier emploi : fenêtre de contexte (context window), modèles de
   raisonnement (reasoning models), mélanges d'experts (mixture of experts) et garde-fous (guardrails) dans
   l'introduction ; planification (planning) sur sa carte.

`pnpm valider` : 0 erreur, aucun avertissement pour cette leçon.

Restent pour l'auteur : le découpage en trois chapitres (point ci-dessus) ; les faits datés de 2026 hérités de
la version précédente (fenêtres des modèles OpenAI et Gemini 4, classement OWASP 2026) n'ont pas été revérifiés
sur leurs pages.
