# Parcours de simulation : feuille de route

[Conception](../specs/2026-12-22-simulation/README.md) · [Suivi](../../../todo/2026-12-22-parcours-simulation.md).
Architecture validée par l’auteur le 22 décembre 2026. Pilote validé le même jour, vague 1 le 23 décembre.
Vagues 2 et 3 faites. Suite en autonomie à la demande de l’auteur, sans validation entre les vagues ; vagues 4 à 6 faites, vagues 7 à 9 en cours.

## Vagues

Les leçons de chaque vague sont dans le [syllabus](../specs/2026-12-22-simulation/syllabus.md#vagues-de-production).

| Vague | Leçons | Ce que le lecteur y gagne |
| --- | ---: | --- |
| 0. Pilote | 2 | Une leçon facile et une difficile, pour juger la forme |
| 1. Les bases | 16 | Maths, physique et Python pour démarrer |
| 2. Modéliser et calculer | 14 | Écrire un modèle, maîtriser l’erreur |
| 3. Simuler | 14 | Équations différentielles, EDP, hasard, signal |
| 4. Ajuster et valider | 13 | **Tronc commun complet**, avec quatre études de cas |
| 5. Mesure et incertitude | 12 | Premier itinéraire spécialisé |
| 6. Signal, estimation et images | 14 | Kalman, problèmes inverses, tomographie |
| 7. Simulation physique | 14 | Éléments finis, solides, fluides |
| 8. Commande, énergie et hasard | 8 | Commande prédictive, files, réseau d’énergie |
| 9. IA scientifique | 8 | PINN, opérateurs, jumeaux |
| 10. Calcul haute performance | 3 | Processeurs multicœurs, GPU, calcul distribué |

Après la vague 4, l’ordre peut changer si le script l’accepte.

## Vague 0 : le pilote

Leçons **D1** (première simulation) et **E2** (chaleur dans un mur). E2 arrive avant ses prérequis : elle reste en
brouillon et l’annonce au lecteur.

- [x] Ajouter le sujet « Simulation et calcul scientifique ».
- [x] Moteur de simulation, testé contre Python. Un seul dessin de courbes suffit pour les deux leçons.
- [x] Extrait de code avec sortie vérifiée.
- [x] Compléter AGENTS.md § 7 pour les schémas.
- [x] Écrire D1 et E2 en français, les faire relire par un agent distinct, puis les traduire.
- [x] Vérifier au clavier, sans JavaScript, sur téléphone et ordinateur.
- [x] Noter le nombre de cartes et les défauts trouvés : [mesures du pilote](#mesures-du-pilote).
- [x] **Validation de l’auteur sur le site avant la vague 1.**

La forme est revue si une erreur de fond passe les relectures, si une simulation est inutilisable sur téléphone, ou si
l’auteur trouve les cartes trop chargées.

### Mesures du pilote

| | D1, le ballon | E2, le mur |
| --- | ---: | ---: |
| Cartes et schémas | 24 | 27 |
| Programmes vérifiés | 4 | 4 |
| Simulateurs | 2 | 2 |
| Points relevés à la relecture scientifique | 21 | 20 |

Une troisième relecture, des deux langues, a relevé 24 autres points. Presque tous ont été corrigés. Le temps passé n’a pas été mesuré.

Ce que les relectures ont appris, à appliquer dès l’écriture des leçons suivantes :

- Aucun nombre recopié d’un programme n’était faux. Les erreurs étaient dans les **phrases** : « rien ne se voit pendant une
  heure » (les dents se voient dès 45 minutes), une conclusion plus forte que la preuve, une erreur très petite due en
  partie à une compensation. Calculer aussi ce que disent les phrases.
- Définir chaque symbole d’une formule dans le texte visible, pas seulement dans « en savoir plus ».
- Placer le simulateur avant la carte qui donne le résultat, sinon la prédiction ne sert à rien.
- Faire varier le pas avant d’annoncer une précision.

### Mesures de la vague 1

| Lot | Leçon | Cartes | Programmes | Simulateurs | Points relevés à la relecture |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | M1, fonctions et échelles | 26 | 4 | 2 | 13 |
| 1 | M2, cercle et sinusoïdes | 27 | 4 | 2 | 16 |
| 1 | P1, grandeurs et unités | 26 | 4 | 1 | 12 |
| 1 | I1, Python pour calculer | 27 | 6 | 2 | 13 |
| 2 | M3, dériver et intégrer | 28 | 4 | 2 | 26 |
| 2 | M4, vecteurs, matrices et systèmes | 27 | 4 | 2 | 12 |
| 2 | M5, bases, rang et projections | 26 | 4 | 2 | 13 |
| 2 | I2, tableaux NumPy et figures | 27 | 6 | 2 | 12 |
| 3 | M6, nombres complexes | 27 | 4 | 2 | 10 |
| 3 | M7, Taylor et séries | 27 | 4 | 2 | 12 |
| 3 | I3, nombres de la machine | 27 | 6 | 1 | 15 |
| 3 | M8, valeurs propres | 27 | 4 | 2 | 19 |
| 4 | M9, plusieurs variables | 27 | 4 | 2 | 13 |
| 4 | P2, mouvement, forces et énergie | 30 | 3 | 2 | 17 |
| 4 | P3, oscillations et ondes | 27 | 4 | 2 | 14 |
| 4 | P4, chaleur et diffusion | 27 | 4 | 2 | 9 |

Lot 1 : une erreur de raisonnement (M2, le rôle d’une troisième mesure), une affirmation fausse (P1, « une erreur d’unité
se verrait ») et une règle que la leçon ne suivait pas elle-même (M1, deux décades de données). Les nombres étaient justes, à
deux arrondis près. Ces pièges sont ajoutés à la [consigne d’auteur](../../recettes/consigne-auteur-simulation.md).

Lot 2 : aucun nombre faux, mais une définition incomplète (M5, une base prise hors de son sous-espace), une histoire que les
cartes contredisaient (M5, les colis de moins de 10 kg), un contrôle qui ne pouvait pas échouer (M4, remettre x dans l’équation
ne prouve pas l’unicité), une panne annoncée silencieuse alors que NumPy s’arrête (I2), et des résultats admis sans le dire (M3).

Lot 3 : aucun résultat de programme faux, mais une phrase démentie par son propre exemple (M8), une formule visible qui ne redonnait
pas les nombres de la carte (M7), un chiffre juste peint en rouge (M7), une introduction qui confondait durée et amplitude (M6), et un
fait historique mêlé à notre calcul (I3). L’examen des pages a aussi montré des formules coupées au téléphone, dans deux leçons du lot
et quatre déjà en ligne : elles tiennent maintenant sur plusieurs lignes.

Lot 4 : aucun résultat de programme faux, mais des fautes de calcul citées sans avoir été essayées (P2, deux sur le contrôle par
l’énergie), une cause fausse dans l’explication d’un simulateur (P3, la vitesse au lieu de la distance), une méthode qui ne prouve pas ce
qu’elle annonce (M9, une coupe pour reconnaître une cuvette), une source citée qui dit autre chose que la leçon sans que ce soit signalé
(P3, la place du pic) et une promesse d’une leçon en ligne oubliée (P4, les 17,9 h).

### Mesures de la vague 2

| Lot | Leçon | Cartes | Programmes | Simulateurs | Points relevés à la relecture |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | M10, champs, divergence, rotationnel | 27 | 4 | 2 | 16 |
| 1 | M11, hasard et lois | 34 | 4 | 2 | 20 |
| 1 | I4, algorithmes et coût | 27 | 6 | 2 | 15 |
| 1 | N1, erreur et convergence | 27 | 4 | 1 | 16 |
| 2 | M12, du hasard aux données | 34 | 4 | 2 | 16 |
| 2 | P5, des bilans aux équations locales | 26 | 4 | 2 | 15 |
| 2 | I5, un code scientifique fiable | 27 | 6 | 1 | 14 |
| 2 | O1, construire un modèle | 27 | 4 | 1 | 15 |
| 3 | P6, électricité et circuits | 27 | 4 | 1 | 12 |
| 3 | L1, résoudre un système linéaire | 28 | 4 | 1 | 10 |
| 3 | N2, trouver une racine | 27 | 4 | 1 | 15 |
| 3 | N3, interpoler et approcher | 27 | 4 | 1 | 12 |
| 3 | O2, adimensionner et changer d’échelle | 27 | 3 | 1 | 12 |
| 4 | N4, intégrer numériquement | 27 | 4 | 1 | 7 |
| | **Total** | **392** | **59** | **19** | **195** |

Lot 1 : aucun résultat de programme faux, mais une règle plus forte que sa définition (I4, le O qui « annonce le gagnant »), des
« partout » et des « rien ne bouge » démentis par le calcul ou par l’image (M10, I4), une cause affirmée sans preuve (I4, un temps
mesuré), un simulateur contredit par ses propres points au réglage de départ (N1) et des conditions absentes (M11, la loi normale n’est
qu’un modèle ; N1, une portée sans air). Les axes des simulateurs acceptent une première graduation, `debut` (M11, « −1 client »).

Lot 2 : les programmes étaient justes. Un contrôle conseillé validait un résultat faux de 1 °C (I5, resserrer la tolérance jusqu’à ce
que « rien ne bouge »), des commandes Git échouaient dans l’ordre donné (I5), une fiche finale concluait sans ses conditions (O1), une
comparaison partait gagnée sans le dire (O1), une graine avait été choisie pour tomber sur la théorie (M12), et des phrases donnaient un
intervalle de confiance comme un fait (M12).

Lot 3 : presque tous les nombres étaient justes. Un exemple de critère d’arrêt trompeur ne trompait pas ce critère (N2), des méthodes
étaient comparées depuis des départs différents (N2), un contrôle vérifiait le pas double et non le pas utilisé (N3), une règle sur les
chiffres perdus manquait de sa condition (L1), une conclusion contredisait une leçon en ligne (O2, le modèle à une température n’est bon
que de 4 à 10 h), et la réponse à la question de la leçon restait cachée ou absente (L1, N3, O2).

Lot 4 : aucun nombre faux. Une division régulière de l’erreur tenait à l’instant choisi pour le saut, et une marge d’erreur venait de la
valeur exacte, que le lecteur n’a pas (N4).

### Mesures de la vague 3

| Lot | Leçon | Cartes | Programmes | Simulateurs | Points relevés |
| --- | --- | --- | --- | --- | --- |
| 1 | L2, moindres carrés et QR | 27 | 4 | 1 | 11 |
| 1 | F1, Fourier et la convolution | 27 | 4 | 2 | 13 |
| 1 | S1, simuler une équation différentielle | 27 | 4 | 1 | 7 |
| 1 | A1, tirer au hasard | 27 | 4 | 1 | 11 |
| 2 | L3, SVD et ACP | 26 | 4 | 1 | 10 |
| 2 | F2, échantillonnage et FFT | 27 | 4 | 2 | 14 |
| 2 | S3, espace de phase et équilibres | 27 | 4 | 1 | 13 |
| 2 | E1, comprendre une EDP | 28 | 4 | 2 | 9 |
| 3 | L4, grandes matrices creuses | 26 | 4 | 2 | 15 |
| 3 | S2, systèmes raides | 27 | 4 | 2 | 12 |
| 3 | A3, marches et chaînes de Markov | 27 | 4 | 2 | 11 |
| 3 | E3, transport et ondes | 25 | 4 | 1 | 9 |
| 3 | Q1, chaîne de mesure | 27 | 4 | 2 | 11 |
| 4 | Q2, étalonner et exprimer une incertitude | 27 | 4 | 2 | 9 |
| | **Total** | **375** | **56** | **22** | **155** |

Lot 1 : un nombre visible faux, un rebond à 29 m donné pour un pas de 12 ms (17,7 m en réalité, S1). Sinon, des précisions chanceuses
(S1), une marge qui oubliait l’erreur sur τ (L2), une lettre à deux sens (A1), un simulateur qui décrivait un sommet hors du dessin (F1).

Lot 2 : un théorème énoncé sans une de ses conditions, que la leçon contredisait elle-même (S3), un résultat du système linéarisé
attribué au vrai système (S3), un seuil juste atteint donné pour suffisant (F2), un exemple trop favorable non signalé (E1), un
nombre de causes déduit d’un nombre de motifs (L3).

Lot 3 : un ordre de grandeur bâti avec deux substances différentes (A3), un gain annoncé sans dire qu’il dépend de la tolérance
(S2), une méthode conseillée sans sa condition de stabilité (E3), un conseil final que les comptes ne soutenaient pas (L4), une
formule appliquée hors de son hypothèse (Q1).

Lot 4 : aucun nombre faux, mais deux séries dites indépendantes tirées avec la même graine, un tirage écarté sans le dire sur la
carte, une donnée inventée non signalée, et une règle du simulateur qui laissait la même erreur que celle qu’elle évitait (Q2).

### Mesures de la vague 4

| Lot | Leçon | Cartes | Programmes | Simulateurs | Points relevés |
| --- | --- | --- | --- | --- | --- |
| 1 | T1, descendre une pente | 26 | 4 | 1 | 15 |
| 1 | V1, vérifier et valider | 27 | 4 | 1 | 11 |
| 1 | V2, propager des incertitudes | 28 | 4 | 2 | 11 |
| 1 | H1, mesurer la performance | 27 | 4 | 2 | 11 |
| 2 | T2, Newton et ajustement non linéaire | 25 | 4 | 1 | 15 |
| 2 | T3, optimiser sous contraintes | 28 | 4 | 1 | 16 |
| 2 | T4, différentiation automatique et adjoint | 26 | 4 | 1 | 10 |
| 2 | K1, estimer des paramètres | 27 | 4 | 1 | 13 |
| 2 | J5, projet d’onde acoustique | 29 | 4 | 2 | 12 |
| 3 | J1, projet de trajectoire | 28 | 5 | 1 | 12 |
| 3 | J2, projet d’oscillateur | 26 | 5 | 1 | 15 |
| 3 | J3, projet de bâtiment | 30 | 8 | 1 | 12 |
| 3 | R1, problèmes inverses | 28 | 4 | 1 | 16 |
| | **Total** | **355** | **58** | **16** | **169** |

Lot 1 : une réponse du simulateur que le dessin contredisait (T1), une validation sur des mesures fabriquées avec le modèle jugé (V1),
deux formules affichées fausses (V1), un schéma dessiné avec un autre tirage que ses nombres (V2), un risque annuel sans son hypothèse
(V2), un nombre de défauts de cache donné pour cause unique d’un temps (H1).

Lot 2 : un « ± » qui voulait dire deux choses dans la même leçon (K1), un contrôle conseillé qui ne voit rien avec peu de mesures (K1),
une décision qui dépend de la durée d’écoute et du matériau sans le dire sur la carte (J5). Le script de référence de J5 prenait
1 min 40 s ; réécrit, il donne les mêmes nombres en 12 s. Les lettres ℒ et 𝔼 des formules s’affichaient « L » et « E » dans Chrome :
corrigé pour tout le site (`src/lib/lettres-math.ts`).

Lot 3 : une valeur donnée à 1 W/K près alors qu’elle reposait sur une hypothèse tue (J3), une probabilité tirée 1 000 fois et annoncée
à 3 points près, fausse de 3,6 points (J3), une limite dépassée au démarrage et dite seulement dans un volet (J2), un exemple de faute
« commune aux trois calculs » qui les mettait en désaccord (J2), une question d’ouverture sans réponse visible (R1).

La publication du 23 décembre a échoué une fois : une valeur de référence proche de l’arrondi (S2) changeait d’un processeur à l’autre.

### Mesures de la vague 5

| Lot | Leçon | Cartes | Programmes | Simulateurs | Points relevés |
| --- | --- | --- | --- | --- | --- |
| 1 | S5, intégrateurs géométriques | 28 | 4 | 1 | 13 |
| 1 | F3, Laplace et transformée en Z | 28 | 4 | 2 | 11 |
| 1 | P8, optique | 28 | 4 | 1 | 13 |
| 1 | A2, réduire la variance | 28 | 4 | 1 | 12 |
| 1 | Q3, valider un moyen de mesure | 28 | 3 | 1 | 17 |
| 2 | F4, filtrer un signal et une image | 27 | 4 | 1 | 11 |
| 2 | Q4, plans d’expériences | 28 | 4 | 1 | 17 |
| 2 | K2, explorer une loi avec MCMC | 27 | 4 | 1 | 13 |
| 3 | V3, modèles de substitution et processus gaussiens | 28 | 4 | 1 | 13 |
| 3 | J8, projet de contrôle dimensionnel | 30 | 8 | 1 | 10 |
| 3 | V4, analyse de sensibilité | 28 | 4 | 1 | 18 |
| 3 | V5, calibrer un modèle avec son défaut | 27 | 4 | 1 | 12 |
| | **Total** | **335** | **51** | **13** | **160** |

Lot 1 : un exemple de chaos calculé avec un pas trop grand (S5), un conseil final qui oubliait des méthodes meilleures (S5), une
énergie « divisée par 10 000 » fausse pour la masse de la leçon (F3), un geste conseillé qui ne marche pas (F3), des seuils à nous
présentés comme une loi (P8), un gain de 340 dû à un essai chanceux, plutôt 270 à 280 (A2), un contrôle conseillé qui laissait passer
les fautes de la leçon (A2), des repères de 10 et 30 % rattachés au mauvais pourcentage (Q3). Première publication refusée : une valeur de 98,05, donnée avec une
décimale, s’arrondissait autrement sur le serveur (F3).

Lot 2 : un filtre jugé mauvais à cause d’un décalage mal choisi (F4), un écart annoncé « avec un choc » et calculé sans (F4), une marge
de ± 2,0 mm due à un bruit estimé par chance trop petit, plutôt ± 3,6 (Q4), un contrôle de domaine par axe qui acceptait une
extrapolation (Q4), une méthode comparée avec une information que l’autre n’avait pas (K2), un résultat chaotique dans la référence, qui
changeait avec le dernier bit d’une exponentielle (K2).

Lot 3 : un progrès attribué à la méthode avancée alors qu’une descente ordinaire fait presque aussi bien (V3), un « oui » sans ses
conditions (J8), un classement inversé par des prix inventés et attribué à la décision (V4), une mesure conseillée qui ne mesure pas
ce que le modèle suppose (V4), des réglages choisis en connaissant la vérité sans le dire (V5), des murs dits froids à 15 °C (V5).

### Mesures de la vague 6

| Lot | Leçon | Cartes | Programmes | Simulateurs | Points relevés |
| --- | --- | --- | --- | --- | --- |
| 1 | S4, bifurcations et chaos | 28 | 4 | 1 | 20 |
| 1 | F5, temps-fréquence et ondelettes | 26 | 4 | 1 | 12 |
| 1 | A7, simuler une foule d’agents | 27 | 4 | 1 | 15 |
| 1 | K3, observabilité et filtre de Kalman | 27 | 4 | 1 | 14 |
| 2 | X1, apprendre à partir de données scientifiques | 28 | 4 | 1 | 13 |
| 2 | K4, EKF, UKF et filtres particulaires | 27 | 4 | 1 | 18 |
| 2 | K5, identifier un système | 26 | 4 | 1 | 17 |
| 3 | R2, parcimonie et variation totale | 27 | 3 | 1 | 19 |
| 3 | R3, déconvolution et restauration | 25 | 4 | 1 | 21 |
| 3 | R4, tomographie | 27 | 4 | 1 | 17 |
| 3 | J6, projet de localisation d’un robot | 27 | 6 | 1 | 15 |
| 4 | K6, assimilation de données | 27 | 4 | 1 | 13 |
| 4 | R5, reconstruction 3D et imagerie computationnelle | 27 | 4 | 1 | 16 |
| 5 | J7, projet de tomographie | 28 | 9 | 1 | 17 |
| | **Total** | **377** | **62** | **14** | **227** |

Lot 1 : une médiane chaotique qui pouvait s’afficher 21 ou 22 selon la machine (S4), une durée typique présentée comme une garantie (S4),
une marge de ± 1,3 ms trop étroite, tirée de 200 essais seulement (F5), une méthode simple meilleure, citée seulement dans un volet (F5),
un accord dû en partie à la chance entre deux vitesses de bouchon (A7), une bonne méthode simple absente du duel (K3), des programmes
qui s’importent entre eux sans que la page donne leur nom (K3).

Lot 2 : un réseau de neurones gagnant contre un rival mal réglé (X1), un duel dit « à armes égales » où certains filtres connaissaient déjà
les deux couloirs (K4), un réglage courant de l’UKF qui donne une variance négative dès quatre nombres (K4), une victoire attribuée à la
physique alors qu’elle venait de la façon d’ajuster (K5), un essai dit sans danger qui passait à 0,03 °C de la limite (K5).

Lot 3 : une méthode qui connaissait le signe des valeurs alors que ses rivales l’ignoraient, ce qui changeait le gagnant (R4), un anneau
annoncé là où un demi-tour ne dessine qu’un demi-anneau (R4), un essai du détail inventé présenté comme sûr, alors qu’il se trompe dans
les deux sens quand le flou est mal connu (R3), une promesse « jamais au-delà » contredite par la seule positivité (R3), le grand
filtre classique absent du duel (J6).

Lot 4 : une méthode simple et peu coûteuse, absente du duel, qui fait aussi bien que les grandes sur un petit modèle (K6), une plaque
conçue par le calcul qui avait surtout appris le sens des barres de ses exemples (R5), une erreur attribuée à la méthode alors que le
calcul s’arrêtait trop tôt (R5).

Lot 5 : un remède conseillé qui échoue quand on l’essaie, un contrôle quotidien qui ne voit la panne qu’un jour sur quatre, un choix
final dont la raison n’était pas dite alors qu’une autre méthode fait aussi bien (J7).

### Mesures de la vague 7

| Lot | Leçon | Cartes | Programmes | Simulateurs | Points relevés |
| --- | --- | --- | --- | --- | --- |
| 1 | E4, volumes finis, lois de conservation et chocs | 27 | 4 | 1 | 15 |
| 1 | E5, éléments finis | 30 | 4 | 1 | 18 |
| 2 | P7, électromagnétisme | 28 | 4 | 1 | 16 |
| 2 | E6, mécanique des solides | 30 | 4 | 1 | 15 |
| 2 | E7, mécanique des fluides | 29 | 3 | 1 | 16 |
| 3 | L5, calculer des valeurs propres | 27 | 4 | 1 | 15 |
| 3 | E9, coupler plusieurs physiques | 28 | 4 | 1 | 19 |
| 3 | E11, méthodes spectrales | 27 | 4 | 1 | 14 |
| 4 | E8, simuler des particules | 28 | 4 | 1 | 19 |
| 4 | E10, multigrille et sous-domaines | 27 | 4 | 1 | 17 |
| 4 | J11, projet : astronomie | 28 | 5 | 1 | 13 |
| 5 | H2, C++ pour le calcul | 28 | 6 | 1 | 14 |
| 6 | H3, code compilé, SIMD et Numba | 28 | 6 | 1 | 8 |
| 7 | J4, projet : écoulement derrière une tige | 28 | 4 | 1 | 11 |

Lot 1 : un schéma où une bosse de voitures semblait grossir (E4), une comparaison flattée par un maillage taillé pour la solution (E5).

Lot 2 : deux champs présentés comme cause l’un de l’autre (P7), un essai qui ratait une faute parce qu’il était mal choisi (E6), une
marge qui ne couvrait que l’erreur de maillage (E6), une réponse finale qui confondait deux seuils (E7), l’énoncé d’un problème célèbre
cité de mémoire et dépassé (E7).

Lot 3 : une méthode conseillée qui peut oublier une valeur double sans prévenir (L5), un effet physique oublié qui déplace la réponse de
69 à 55 °C, bien au-delà de la marge annoncée (E9), un gain de dix chiffres tiré d’un exemple choisi, contre deux d’habitude (E11), une
explosion attribuée au repliement seul alors qu’elle dépend de la place de la vague entre les points (E11).

Lot 4 : un conseil de contrôle donné sans avoir été essayé tel quel (E8), un temps de calcul annoncé sans la préparation et sans la méthode
plus simple qui gagne dans ce cas (E10), une marge de dix ans présentée comme calculée alors qu’elle était choisie (J11), une extrapolation
montrée au-delà de la limite où la règle cesse de valoir (J11).

Lot 6 : un programme montré comptait des instructions de Python par leur nom, qui change avec la version : juste sur le poste, faux sur le
serveur (H3). La publication s’est arrêtée, sans toucher au site.

Lot 7 : une marge de maillage prise avec le facteur des schémas d’ordre 2 alors que l’ordre observé vaut 1, une réponse à ± 0,01 Hz qui
supposait l’eau à 20 °C sans le dire, un calcul dit « régulier » là où il explose (J4).

### Mesures de la vague 8

| Lot | Leçon | Cartes | Programmes | Simulateurs | Points relevés |
| --- | --- | --- | --- | --- | --- |
| 1 | S6, commander un système | 28 | 5 | 1 | 16 |
| 1 | T5, programmes linéaires et quadratiques | 28 | 4 | 1 | 14 |
| 1 | A5, équations différentielles stochastiques | 28 | 4 | 1 | 19 |
| 1 | A6, événements discrets et files d’attente | 28 | 5 | 1 | 15 |
| 2 | T6, optimisation combinatoire et globale | 28 | 4 | 1 | 11 |
| 2 | J10, projet : trafic et files d’attente | 28 | 6 | 1 | 10 |
| 3 | T7, commande optimale et prédictive | 28 | 4 | 1 | 10 |
| 4 | J9, projet : système énergétique | 28 | 4 | 1 | 13 |

Lot 1 : une promesse de moins de 1 °C qui tenait à l’heure favorable du froid, et un duel perdu faute d’avoir essayé une bonne valeur
(S6), une médiane tirée d’une seule graine (T5), une zone à 95 % valable à un instant, lue comme valable tout le temps (A5), une réponse
laissée dans un volet fermé (A6).

Lot 2 : un feu recommandé au-delà du débit qu’il supporte vraiment, et un gain annoncé sans la durée de la pointe dont il dépend (J10).

Lot 3 : une heure de départ et un seuil de prix qui venaient du pas d’une heure, présentés comme des propriétés de la pièce (T7).

### Mesures de la vague 9

| Lot | Leçon | Cartes | Programmes | Simulateurs | Points relevés |
| --- | --- | --- | --- | --- | --- |
| 1 | X2, réduire un modèle | 27 | 4 | 1 | 14 |
| 1 | X5, opérateurs neuronaux | 27 | 4 | 1 | 15 |
| 2 | X3, simulation différentiable | 27 | 4 | 1 | 14 |
| 2 | X4, réseaux informés par la physique | 28 | 4 | 1 | 11 |
| 2 | X7, jumeaux numériques scientifiques | 28 | 3 | 1 | 17 |
| 3 | J12, projet : jumeau numérique | 28 | 3 | 1 | 19 |
| 3 | J13, projet : solveur contre modèle neuronal | 28 | 3 | 1 | 17 |
| 4 | X6, découvrir des lois | 28 | 4 | 1 | 13 |

Lot 1 : une « pire erreur » jugée sur trop peu de cas (X2, X5), un gain de temps mesuré contre un rival trop lent (X2). Même défaut
dans H2 (vague 7, lot 5) : C++ comparé à une version NumPy qui n’était pas la meilleure.

Lot 2 : 120 entraînements faits avec un amortisseur deux fois trop fort (X3), une alarme réglée dans un monde plus simple que celui
du duel, et un rival simple mal réglé, qui égale le filtre une fois corrigé (X7).

Lot 3 : un gagnant désigné par un arrondi, et une réponse qui ne valait pas pour une maison dont les murs gardent la chaleur (J12) ; 278
essais du solveur faits d’avance et non comptés, qui changent le gagnant à 10 000 journées (J13).

Lot 4 : un essai plus loin était censé révéler toute fausse loi, ce qui est faux quand la loi trouvée a un terme en trop (X6).

### Mesures de la vague 10

| Lot | Leçon | Cartes | Programmes | Simulateurs | Points relevés |
| --- | --- | --- | --- | --- | --- |
| 1 | H4, parallélisme sur processeur | 28 | 7 | 1 | 17, en deux relectures |
| 1 | H5, calcul sur GPU | 26 | 4 | 1 | 14 |
| 1 | H6, calcul distribué et MPI | 26 | 6 | 1 | 13 |

Durées : celles de H2 et H3, déjà en ligne, avaient été mesurées sur un poste chargé et étaient jusqu’à six fois trop longues. Une
durée publiée se mesure au calme, à deux moments différents, un seul programme à la fois. H4 mélangeait deux règles, la plus courte
durée et la durée habituelle. H6 tirait une conclusion d’un essai qui changeait à chaque lancement, et confondait aller plus vite et
bien employer chaque machine. La première version de H5, corrigée avant publication, donnait des durées provisoires jamais mesurées ; elle
montrait aussi l’échec d’une méthode avec un seuil que la méthode de comparaison manquait également.

## Circuit d’une leçon

1. Relire la fiche du syllabus. Vérifier que chaque prérequis est vraiment enseigné ; corriger `programme.yaml` si besoin.
2. Ouvrir les sources primaires.
3. Calculer les nombres en Python et écrire les tests.
4. Écrire la leçon en français, avec schémas et simulation.
5. Relecture scientifique par un agent distinct : unités, hypothèses, calculs refaits, sources ouvertes.
6. Relecture de lisibilité, chaque image regardée.
7. Traduction anglaise complète, relue par un agent distinct.
8. `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e`, puis captures aux deux largeurs.
9. Publication en brouillon. L’auteur valide, puis `statut: publie`.

## Fin d’une vague

- Toutes les leçons ont passé le circuit et le script passe.
- Les leçons proches du site renvoient vers les nouvelles.
- Le suivi et TODO.md sont à jour.
- L’auteur décide de la suite.

## Rythme et risques

En robotique, 21 leçons ont été écrites en brouillon en une journée. **Le frein attendu est la relecture par l’auteur**,
pas l’écriture. Aucune date n’est donnée avant les mesures du pilote.

| Risque | Parade |
| --- | --- |
| Volume trop grand à relire | Vagues courtes ; arrêt possible après la vague 4, avec un parcours complet |
| Erreur scientifique | Calculs testés, relecture distincte, sources ouvertes |
| Cartes trop chargées | Démonstrations et code long dans « en savoir plus » |
| Doublons avec vision et trigonométrie | [Table de correspondance](../../audits/2026-12-22-simulation/README.md#leçons-communes-avec-le-parcours-de-vision) |
| Code CUDA ou MPI non exécutable | Vérifier le matériel avant la vague 10 |
| Temps de construction du site | Le mesurer à chaque vague |
