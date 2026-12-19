# Relecture « Relire pour comprendre » — Répartir la capacité d’un LLM entre requêtes interactives et traitement par lots

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur. Tous les chiffres de la leçon ont été recalculés par une simulation des quatre règles (profil
nominal, trace tardive, bascules à 11 s, 13,5 s et 14,5 s) ; aucun n’a changé.

## Défauts trouvés, du plus grave au moins grave

1. **Le conflit n’était pas posé.** L’introduction annonçait deux équipes et « deux places de calcul » sans dire
   ce qu’est une place ni pourquoi leur partage pose problème. Elle définit maintenant le moteur d’inférence et
   la place (un appel à la fois), puis pose le conflit : un bon occupe une place 3 s, une question 0,4 s ; si les
   archives prennent tout, l’accueil attend. Elle annonce le chemin de la leçon et la question finale (que
   promettre, quand reporter).
2. **Le résultat du rejeu restait caché.** La carte « rejeu de charge » demandait de prédire l’effet d’une
   bascule à 14,5 s, mais la réponse n’était que dans le volet replié, et le choix de 14,5 s n’était jamais
   justifié. Nouvelle carte « heure de bascule » : résultat visible (24/24, fin à 20,5 s), raison de 14,5 s
   (dernière question tardive à 13,6 s, finie à 14 s, plus une marge), contre-exemple d’une bascule à 13,5 s.
3. **Le p95 était utilisé sans être défini.** Le volet du rejeu calculait un « p95 » jamais présenté, et le lien
   avec l’objectif « 95 % en une seconde » restait implicite. Nouvelle carte « percentile 95 (p95) » : rang le
   plus proche, 23e délai sur 24, équivalence avec l’objectif, et pourquoi la moyenne (environ 0,7 s) trompe.
4. **La réservation était justifiée après coup.** Le texte constatait 20/20 et 24 s sans dire pourquoi une place
   suffit à chaque équipe. La carte le dit (0,4 s de calcul pour une arrivée toutes les 0,5 s ; 8 × 3 = 24 s
   sous 25 s). La fenêtre à 11 s est présentée comme un pari, que le chapitre 3 teste.
5. **Notion utilisée avant d’être définie.** La question de fin du chapitre 1 parlait de « premier jeton » ; le
   jeton est maintenant défini dans la carte « objectif de service ». Les champs de la trace (arrival_ms,
   start_ms, first_ms, latency_ms, on_time) sont présentés au chapitre 1 avant d’être cités ensuite.
6. **Chapitres sans raison d’être.** Les introductions disent désormais quel problème chacun résout : mesurer
   avant d’agir ; deux leviers (ordre de départ, limite de bons en cours) ; deux hypothèses de la fenêtre à
   tester. La priorité sans interruption, difficile à suivre en texte seul, a une frise complète.
7. **Pas de synthèse.** Nouvelle carte « engagement de service » : compter le travail, rejouer, vérifier p95 et
   dernier bon, puis s’engager ou négocier ; le volet compare le coût des trois leviers.
8. **Textes alternatifs inutilisables.** Les `alt` des douze tableaux recopiaient les phrases de la carte suivies
   de « Repères du schéma ». Ils décrivent maintenant chaque image et reprennent son texte.

Quatre questions ajoutées : génération deux fois plus rapide (2,7 s, toujours en retard), une place suffit à
l’accueil, bascule à 13,5 s, moyenne contre p95. Mêmes changements dans la version anglaise.

## Illustrations ajoutées à la demande de l’auteur

Neuf visuels, chacun regardé avant intégration :

- Générés par Codex : l’accueil de la coopérative, avec les quais et la salle d’archives, en tête de leçon ; une
  pile d’anciens bons à côté d’un scanner (pourquoi un bon occupe la place plus longtemps) ; deux quais occupés
  par des semi-remorques et une camionnette qui attend (analogie du temps en file et de la non-interruption) ;
  deux piles de bons, huit admis et huit reportés (contrôle d’admission).
- Dessinés en SVG, parce que les valeurs doivent être exactes : la frise de la priorité sans interruption
  (6/20, fin du lot à 16,4 s) ; une place pour chaque équipe (24 s sous 25 s) ; les 24 délais rangés et le p95 ;
  la comparaison des bascules à 11 s et 14,5 s sur la trace tardive ; l’organigramme de décision.

## Point à trancher par l’auteur

Les douze tableaux d’origine (01 à 12) portent `credit: generee` mais ressemblent à des tableaux dessinés par
code ; le crédit n’a pas été modifié.

## Vérification indépendante

Faite par un agent distinct de celui qui a repris la leçon. Simulation refaite de zéro (événements en
millisecondes, quatre règles, profil nominal, trace tardive, seize bons) : tous les chiffres de la leçon se
retrouvent, en particulier fin du lot à 16,4 s avec priorité et 6/20 (A08 à A10, A18 à A20) ; 24/24 et fin à
20,5 s avec bascule à 14,5 s ; 20/24, p95 = 2,2 s (23e délai sur 24), moyenne 0,683 s et fin à 18,4 s avec
bascule à 11 s ; fin à 20 s, 20,5 s et 21 s pour des bascules à 14, 14,5 et 15 s (la phrase « chaque
demi-seconde de marge retarde la fin d’une demi-seconde » est juste).

Corrections, dans les deux langues :

1. **Bascule à 13,5 s présentée comme un échec.** La simulation donne 23 réponses sur 24 à temps (96 %),
   p95 = 0,4 s et fin à 19,5 s : selon le critère de la leçon, l’objectif tient encore. Le volet de la carte
   « heure de bascule » et la réponse de la question correspondante le disent maintenant : l’objectif tient de
   justesse, sans marge (une seule autre question en retard donnerait 22/24, soit 92 %), pour un gain d’une
   seconde côté archives. « Trop tôt » devient « risquée », et la justification de 14,5 s parle de servir à
   temps toutes les arrivées observées.
2. **Organigramme 17-decider trompeur.** La flèche « no » de l’étape 3 menait à « négocier » après un seul
   essai, alors que le texte dit de négocier seulement si aucune heure de bascule ne tient. SVG corrigé :
   « 2. replay the trace for several switch times » et « 3. a time with p95 ≤ 1 s and last slip ≤ 25 s? » ;
   texte de la carte et `alt` alignés.
3. **Frise 16-bascule incomplète.** Les questions A18 et A19 (9 à 9,4 s et 9,5 à 9,9 s), dans la fenêtre
   dessinée, manquaient sur la place 2 ; ajoutées dans les deux frises. `alt` réécrit place par place. Attributs
   `y="undefined"` retirés du SVG.
4. **`alt` de 13-priorite faux.** La place 1 porte cinq questions, non six, après L04 (6 + 5 + 4 + 5 = 20).
5. **Définition du p95.** « Le délai qui laisse 95 % des demandes en dessous » devient « le plus petit délai tel
   qu’au moins 95 % des demandes durent autant ou moins », avec l’arrondi au rang supérieur dit dans la carte
   (méthode du rang le plus proche, courante). Le volet précise que cette méthode rend « p95 ≤ 1 s »
   exactement équivalent à l’objectif, et que l’interpolation par défaut des tableurs et de numpy donnerait
   2,185 s sans changer la conclusion. `alt` de 15-p95 : couleurs des quatre barres précisées.

Images regardées : les quatre images générées (accueil, anciens bons, quais, report) sont justes, sans texte
lisible, sans personne ni logo ; les cinq schémas SVG ont été vérifiés contre la simulation ; les `alt` des
douze tableaux d’origine reprennent bien leur texte. `pnpm valider` : aucune erreur pour cette leçon.
