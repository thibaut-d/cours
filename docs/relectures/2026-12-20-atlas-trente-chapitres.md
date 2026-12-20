# Atlas · relecture des trente chapitres, 20 décembre 2026

## Ce que le lecteur doit pouvoir vérifier

On a repris les deux langues avec « Relire pour comprendre ». Les observations sont éditoriales et techniques. Aucun essai étudiant n’a été réalisé. Une relecture distincte a porté sur les versions française et anglaise, les figures, les calculs, les références et les blocs de code.

Au chapitre 5, l’ancienne consigne « Allonge la suite de zéros. Que reste-t-il de la première mesure au décodage ? » permettait de commencer avec une mesure nulle. Dans ce cas, rien ne changeait à l’écran. Le lecteur pouvait croire que la longueur de la suite n’avait aucune influence.

La consigne de Seq2Seq donne désormais une mesure de départ de 1. Chaque zéro divise par deux la trace conservée. Après trois zéros, cette trace vaut 1/8. Après huit, elle vaut 1/256. La probabilité affichée pour B se rapproche de 0,5. Recommencer à partir de zéro permet alors de comprendre pourquoi ce second essai reste à 0,5.

| Chapitre | Point d’arrêt et vérification |
| --- | --- |
| 1 | « La décision ne change pas encore » laissait attendre un basculement. Pour la cible de score nulle et ce seul exemple, le facteur 0,94375 conserve le signe positif. |
| 2 | « Élargis la cloche » ne changeait rien au centre. Comparer les largeurs 1 et 2 à x = 1 puis au centre. |
| 3 | Y[0,1] couvre les colonnes 2 et 3 de la photo. Deux réponses égales à 1 au coude interdisent de trancher par le seul maximum. |
| 4 | Trois lectures aux cases 1, 4 et 7 sautent la case 5. Il reste quinze départs dans le signal de 21 cases. |
| 5 | Le signal nul cachait l’oubli. Initialiser la mémoire avec 1, puis comparer trois et huit zéros. Le code et le dessin partent du même état. |
| 6 | Repartir de V = [2,8,0] pour vérifier le masque puis le quiz. La première sortie masquée reste 2. |
| 7 | Donner le maximum soustrait et les deux exponentielles. Deux scores égaux donnent la moyenne 4. |
| 8 | Une secousse unitaire laisse 0,64 après deux lectures à gain 0,8. Une seconde expérience compare des pas fixes et dépendants du signal. |
| 9 | Sur le circuit partagé, une presse atteint les autres en un tour. La chaîne demande trois tours si la transmission est positive. |
| 10 | Garder les intensités des deux pixels tout au long de la reconstruction. Moyennés, −1 et 1 deviennent indiscernables. |
| 11 | Les trois images produites montrent le même motif. Contrôler positions et orientations à type de défaut fixé. |
| 12 | Réserver k à l’amplitude et i au pas courant. L’erreur d’Euler est k/x. |
| 13 | La boîte prédite et la référence concernent le même disque. Vérifier toute l’empreinte de la ventouse dans le masque. |
| 14 | Le pas des trames diffère de leur durée. Dans le modèle simplifié, 16 ms de demi-fenêtre plus 20 ms de contexte donnent 36 ms. |
| 15 | Le résidu du refroidissement dépend du temps. Vérifier le départ avant de conclure sur une valeur tardive. |
| 16 | Une lecture de 7 peut mélanger deux caractéristiques de 4 et 10. Garder l’identifiant du rapport original. |
| 17 | Deux minima d’énergie à −6 ne désignent pas un damier unique. |
| 18 | Distinguer la reconstruction de pixels et le classement du mot masqué. |
| 19 | Un lot de 16 donne 800 images/s mais exige 20 ms. Avec un budget de 15 ms, quatre images passent en 8 ms hors file. |
| 20 | La citation reste à vérifier. Les poids de DistMult ne départagent jamais les deux sens dans cet exemple. |
| 21 | Conserver la [vérification du palet](2026-12-19-atlas-monde.md) et la distinguer du calcul interne des actions au chapitre 30. |
| 22 | À 90 % de confiance, 70 bonnes réponses sur 100 indiquent une surestimation de 20 points. Le lot entier est réservé. |
| 23 | Dix couches de gain 0,8 transmettent environ 0,107. Avec 1,2 on obtient environ 6,19. |
| 24 | Quatre sorties et huit entrées donnent 10 paires causales et 32 croisées. Une cinquième sortie en ajoute 13. |
| 25 | La feuille laisse 60 ms au logiciel. Avec 20 ms en file, les partitions doivent tenir dans 40 ms. |
| 26 | Une sonde à x = 0,7 et k = 0,4 est sur la frontière. Le calcul utilise les unités du curseur pour éviter un faux signe. |
| 27 | Le témoin sans panne observée passe de 1/12 à 5/20. La comparaison avec TabPFN nécessite des exemples étiquetés. |
| 28 | Le planning est connu lors de la prévision. Il peut changer. Une vibration observée demain ne l’est pas. |
| 29 | De 8 à 16 tuiles par côté avec 32 jetons de texte, le nombre de cases par tête passe de 9 216 à 82 944. |
| 30 | L’intégration change une commande sans déplacer le palet. La réussite se mesure sur les mêmes départs une fois les gestes exécutés. |

## Limites des vérifications

La simulation isole un mécanisme ou un indicateur. Les 27 blocs complémentaires et les trois exemples de base s’exécutent indépendamment sur processeur. Les assertions portent sur des tailles, des invariants ou des résultats numériques. Les modèles industriels, entraînements à grande échelle et performances publiées ne sont pas reproduits. Les scènes et budgets chiffrés sont fictifs.

Les 144 calculs ont été confrontés à PyTorch sur 20 couples de valeurs chacun (2 880 comparaisons). Les 30 exemples autonomes ont été exécutés. Dans Chromium, les contrôles des deux langues couvrent les curseurs, les retours à l’état initial, les quiz, la progression locale et les liens vers cinq autres cours. Les quatre largeurs testées sont 320, 390, 768 et 1 280 px. Les 567 diapositives françaises et 537 anglaises tiennent dans le cadre prévu pour l’impression. Le contrôle automatisé d’accessibilité ciblé sur le chapitre 24 ne relève aucune violation des règles testées.

La validation de l’auteur et un essai de compréhension auprès du public visé restent ouverts.
