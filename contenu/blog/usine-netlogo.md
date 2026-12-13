---
titre: 'Construire une petite usine dans NetLogo : où placer les contrôles qualité ?'
date: '2026-12-13T12:00:00+01:00'
extrait: >-
  Une pièce sort fissurée de la forge. Faut-il payer une inspection de chaque pièce pour éviter de polir et d’usiner celles qui finiront au rebut ? Essaie les deux options dans NetLogo.
categorie: article
etiquettes: [Simulation, NetLogo, Industrie, Qualité]
image: ./usine-netlogo/couverture.webp
auteur: Thibaut Deveraux
brouillon: false
---

Imagine que la bague au premier plan se fissure à la forge. Si personne ne l’inspecte avant la sortie du tour, l’atelier va payer pour polir cette bague, puis pour l’usiner. Au bout de la ligne, elle finira quand même au rebut.

Tu pourrais ajouter un contrôle dès la sortie de forge. La bague fissurée s’arrêterait là. Mais toutes les bonnes pièces passeraient aussi par ce poste. Dans cette petite usine, chaque inspection en sortie de forge coûte **0,30 € par pièce** et immobilise la caisse pendant deux unités de temps. Le temps libéré sur la polisseuse et le tour permettra-t-il de vendre assez de bonnes pièces en plus pour couvrir ce coût ?

J’ai construit cette usine dans NetLogo pour essayer les deux options. Suis d’abord une caisse à l’écran. Elle est verte quand son lot de pièces est bon et devient rouge dès qu’un défaut apparaît. Tu verras ainsi ce que fait l’atelier entre le moment où le lot devient défectueux et celui où il est écarté.

Puis fais tourner toute la ligne avec et sans le contrôle supplémentaire. Dans mes essais, quand le risque de défaut à la forge est de **18 % par lot**, l’atelier gagne en moyenne davantage avec ce contrôle. À **1,1 %**, le même contrôle lui fait perdre de la marge.

## Faire démarrer l’usine

1. [Télécharge la petite usine (ZIP)](https://github.com/thibaut-d/netlogo-minifactory/archive/17b7465e65b680a9dfcf172406f99237be72e6e5.zip) et décompresse le dossier.
2. Ouvre **NetLogo 6.2.0**, la version utilisée pour ce tutoriel. Dans **File → Open…**, choisis le fichier `minifactory.nlogo` du dossier. [Télécharger NetLogo 6.2.0 pour Windows 64 bits](https://downloads.netlogo.org/6.2.0/NetLogo-6.2.0-64.msi).
3. Dans l’onglet **Interface**, clique sur **setup**. Sur le fond noir, les carrés bleus sont les postes de travail. Les vingt caisses vertes sont encore dispersées dans l’atelier.
4. Clique sur **go** et regarde vers **material**, à gauche. Les caisses s’y rassemblent pour prendre de la matière. Ralentis avec le curseur de vitesse en haut de la fenêtre. Un deuxième clic sur **go** met la ligne en pause.

<figure>

![Vue de NetLogo. De gauche à droite, matière, forge, polisseuses, tours et expédition. Les postes de contrôle sont sur la rangée du bas.](./usine-netlogo/usine.webp)

<figcaption>Repère « forge ». Juste en dessous, le carré « control » est le poste que tu vas activer ou contourner.</figcaption>
</figure>

## Suivre une seule caisse

Avec vingt caisses, on en perd vite une de vue. Pendant la pause, ramène le curseur **crates** à **1**, éteins l’interrupteur **do_control_forge**, puis clique sur **setup**. Il ne reste qu’une caisse. Relance **go** et suis-la depuis **material**.

Au poste matière, on découpe la barre d’acier. La caisse prend les morceaux et les apporte à **forge**, où une presse donne aux pièces leur première forme. La caisse rejoint ensuite un poste **polisher**, où l’on polit leur surface. Au poste **lathe**, le tour fait tourner la pièce contre un outil pour enlever du métal et obtenir les dimensions voulues.

<figure>

![Trajet d’un lot accepté. Matière, forge, une polisseuse parmi trois, un tour parmi deux, expédition et vente. La caisse retourne ensuite à la matière.](./usine-netlogo/trajet.svg)

<figcaption>Suis un seul lot. Il suffit d’une polisseuse et d’un tour pour le finir.</figcaption>
</figure>

Pour un lot qui reste vert, le trajet se termine à **shipping**, puis à **sold** : les pièces ont été expédiées et leur vente est comptée. Regarde ce qui revient à **material**. C’est la même caisse, désormais vide. Les pièces que tu verras à son prochain passage appartiendront à un nouveau lot.

### Voir la forge travailler au ralenti

Mets la ligne en pause pendant que la caisse est sur **forge**. En bas de l’onglet **Interface**, repère le **Command Center**, la zone où tu peux donner une instruction à l’usine. Sélectionne **observer**, tape `go`, puis appuie sur **Entrée**. Regarde le compteur **ticks** avancer d’une unité. Tu viens de faire passer un pas de temps.

Répète la commande jusqu’à ce que la caisse reparte. Pendant plusieurs pas, la caisse reste devant le même carré bleu. C’est le temps que prend le travail de la presse. Avec les réglages d’origine, la forge est réservée pendant 23 ticks pour ce lot. Si une autre caisse arrive entre-temps, elle doit attendre.

<figure>

![La caisse se rapproche de la forge libre. Un lien la retient pendant le travail. Quand le lien disparaît, elle repart.](./usine-netlogo/occupation.svg)

<figcaption>Le trait entre le carré et la caisse représente le lien. Il disparaît quand la forge a terminé.</figcaption>
</figure>

### Suivre un lot qui sort défectueux de la forge

Laisse **go** en pause. Pour cette observation, allume **do_control_material** et **do_control_lathe**, puis éteins **do_control_polisher**. Le contrôle après le tour est ainsi actif, et aucun contrôle au polissage n’arrêtera la caisse en chemin.

**Premier trajet.** Garde **do_control_forge** éteint. Règle **defects_forge** sur **18 %** et relance **go**. Observe la caisse à chaque passage à la forge. Quand elle arrive verte et devient rouge pendant le forgeage, tu sais où le défaut est apparu.

Suis alors la caisse rouge jusqu’à la polisseuse, puis jusqu’au tour. Les deux machines travaillent sur ce lot. La caisse est toujours rouge. Au contrôle sous le tour, le lot est écarté. La caisse redevient verte et repart vers **material**.

**Deuxième trajet.** Allume **do_control_forge**. Attends qu’un autre lot devienne rouge à la forge. Cette fois, la caisse descend directement au carré **control** sous la presse. Après l’inspection, regarde dans quelle direction elle repart.

<figure>

![Deux captures NetLogo d’une même caisse entourée. Rouge, elle descend de la forge vers le contrôle. Verte après le rejet du lot, elle remonte vers le poste matière.](./usine-netlogo/lot-ecarte.webp)

<figcaption>À gauche, le lot défectueux va au contrôle forge. À droite, la même caisse, vidée, revient chercher de la matière.</figcaption>
</figure>

Dans les deux cas, les pièces du lot rouge finissent au rebut. Avec le contrôle forge actif, la polisseuse et le tour peuvent travailler sur d’autres pièces pendant ce temps. Mets **go** en pause.

## Faut-il inspecter toutes les caisses après la forge ?

Pour le lot défectueux que tu viens de suivre, le contrôle après la forge évite deux opérations. Mais imagine la caisse suivante, pleine de bonnes pièces. Elle aussi doit s’arrêter à ce poste. L’usine paie l’inspection, puis le lot repart vers la polisseuse comme prévu. Si presque toutes les caisses sont vertes, est-ce encore une bonne affaire ?

Reprends les deux trajets du schéma. **A** garde le contrôle après le tour. **B** garde ce même contrôle et en ajoute un après la forge. Choisirais-tu A ou B si chaque lot avait **18 %** de chances de devenir défectueux à la forge ? Et si ce risque tombait à **1,1 %** ?

<figure>

![Deux trajets d’une caisse rouge. Sans contrôle forge, elle passe par le polissage et le tour avant le rebut. Avec le contrôle forge, le lot est écarté avant ces deux opérations.](./usine-netlogo/controles.svg)

<figcaption>La croix marque l’endroit où le lot est écarté. En B, on évite deux opérations sur ce lot, mais chaque bonne caisse doit aussi passer au contrôle.</figcaption>
</figure>

### Préparer une ligne identique pour A et B

Tu as suivi une caisse pour comprendre son trajet. Pour savoir ce que l’atelier gagne, remets les vingt en circulation. Rouvre **minifactory.nlogo** depuis le dossier décompressé et clique sur **setup**. Laisse **go** arrêté. Vérifie les réglages : **20 caisses** (`crates`), **9 236 pièces par caisse** (`batch`), le prix de vente de **11,8 €** par pièce (`price`) et la pénalité de **50 €** par pièce défectueuse livrée (`penalty`). Conserve les coûts et les durées du fichier.

- Pour créer les défauts de forge du premier essai, règle **defects_forge** sur **18 %**.
- Pour que le contrôle après le tour fonctionne dans cette version, allume **do_control_material** et **do_control_lathe**. Laisse-les allumés dans les deux essais.
- Pour qu’aucun autre contrôle ne s’intercale entre la forge et le tour, éteins **do_control_polisher**.
- Pour qu’une pièce acceptée arrive en bon état chez le client, garde **defects_shipping** à **0 %**.

### Faire un premier essai et garder ses mesures

**Essai A.** Éteins **do_control_forge**. Tu vas faire travailler l’atelier pendant **4 000 ticks**. Dans le **Command Center**, saisis la ligne suivante et attends que le compteur indique **4 000**.

```text
random-seed 1 setup repeat 4000 [ go ]
```

Avant de relancer l’usine, note les trois réponses suivantes sur une ligne marquée **A**. Entre chaque commande séparément.

| Question | Commande |
| --- | --- |
| Après avoir payé les opérations, combien l’usine gagne-t-elle en moyenne par tick ? | `show margin` |
| Combien a-t-elle dépensé en tout depuis le départ ? | `show costs` |
| Combien de bonnes pièces a-t-elle vendues en moyenne par tick ? | `show (gains / price / ticks)` |

**Essai B.** Allume **do_control_forge**. Garde les autres réglages et relance la même ligne de commande. À **4 000 ticks**, note les trois réponses sur une ligne marquée **B**. Lis d’abord la marge. Avec le nombre 1 dans la commande, je trouve **110,6 €/tick en A** et **152,4 €/tick en B**.

Que représente cet écart sur le quai d’expédition ? Pendant ce premier essai, A a vendu **17 lots conformes** et B en a vendu **20**. Tu peux les compter avec `show round (gains / (price * batch))` : chaque lot vendu rapporte ici le prix de ses 9 236 pièces.

### Refaire la comparaison avec d’autres tirages

B gagne cette première fois. Est-ce que cela tient au contrôle ou à une série de lots particulièrement mauvaise pour A ? Le `1` après `random-seed` fixe le point de départ des tirages au sort. Ce nombre s’appelle la **graine**. Avec les mêmes réglages et la même graine, tu peux rejouer un essai.

Éteins le contrôle forge et refais A en remplaçant le **1** par **2** dans la commande. Allume le contrôle forge et refais B avec ce même **2**. Recommence par paires avec **3**, **4**, puis **5**. Tu as maintenant cinq marges pour A et cinq pour B. Fais la moyenne de chaque groupe.

Ramène ensuite **defects_forge** à **1,1 %** et rejoue les cinq paires. C’est le moment de vérifier ton second pari.

## Où placer le contrôle ?

<figure>

![À 1,1 % de défauts, la marge passe de 258,5 à 176,3 euros par tick avec le contrôle forge. À 18 %, elle passe de 140,2 à 152,9.](./usine-netlogo/marge.svg)

<figcaption>La barre la plus longue indique la meilleure marge. Le choix s’inverse quand les défauts de forge deviennent fréquents.</figcaption>
</figure>

Voici mes résultats sous NetLogo 6.2.0. Chaque ligne donne la moyenne de cinq essais de 4 000 ticks, avec les réglages ci-dessus. L’inspection en sortie de forge coûte **0,30 € par pièce** et prend **2 ticks par caisse**.

| Défauts forge | Contrôle forge | Marge en €/tick | Bonnes pièces/tick |
| --- | --- | ---: | ---: |
| 1,1 % | A · coupé | 258,5 | 52,2 |
| 1,1 % | B · actif | 176,3 | 47,1 |
| 18 % | A · coupé | 140,2 | 42,0 |
| 18 % | B · actif | 152,9 | 47,1 |

**À 1,1 %**, je garderais le contrôle après le tour et laisserais les caisses sortir directement de forge vers le polissage. Le contrôle supplémentaire arrête beaucoup de bonnes caisses pour intercepter très peu de lots défectueux. Il réduit la marge dans chacune des cinq paires d’essais.

**À 18 %**, le contrôle après la forge libère du temps de polissage et de tour pour les bonnes pièces. L’usine en vend environ **cinq de plus par tick**. Elle a aussi dépensé davantage sur ces 4 000 ticks, en moyenne **1,61 million d’euros** avec le contrôle contre **1,42 million** sans lui. Les ventes supplémentaires couvrent cette dépense, avec un gain moyen de **12,7 €/tick**. B l’emporte sur trois graines sur cinq. Pour chercher à partir de quel taux le contrôle devient intéressant, il faudrait essayer des taux intermédiaires et davantage de graines.

Reprends la bague fissurée de la photo. Si tu la trouves parmi cent bonnes bagues, tu peux la retirer à la main et garder les cent autres. Dans NetLogo, le contrôle prend une seule décision pour tout le lot rouge et envoie toutes ses pièces au rebut. Avant de déplacer un poste dans un atelier réel, je voudrais donc savoir combien de bonnes pièces on pourrait sauver et combien de temps prendrait leur tri.

## À essayer ensuite : ajouter une quatrième polisseuse

Tu as vu les lots acceptés se répartir entre trois polisseuses. Si tu ajoutes une machine à l’écart de la ligne, les caisses sauront-elles la trouver ? Laisse **go** arrêté et clique sur **setup** pour repartir de zéro. Compte les trois carrés **polisher** au centre. Tu vas en placer un quatrième sous la rangée des contrôles. Dans le **Command Center**, toujours côté **observer**, entre cette commande.

```text
ask one-of polishers [ hatch 1 [ setxy 0 -10 ] ]
```

<figure>

![Deux captures de la même colonne de l’atelier. Après la commande, un quatrième carré « polisher » apparaît sous « control », à l’endroit encadré.](./usine-netlogo/polisseuse.webp)

<figcaption>Compare le bas des deux captures. Le poste encadré à droite est celui que tu viens d’ajouter.</figcaption>
</figure>

Tape `show count polishers` pour compter les postes. NetLogo doit répondre **4**. Relance **go** et observe la nouvelle polisseuse : dès qu’une caisse la choisit, elle descend jusque-là pour faire polir son lot. Le choix se fait au hasard, il peut donc falloir plusieurs passages.

La commande que tu as tapée demande à une polisseuse de créer une copie (`hatch 1`) et de la placer au point `0 -10`, sous les contrôles. Clique à nouveau sur **go** pour arrêter la ligne.

## Retrouver dans le code ce que tu as vu à l’écran

Si tu veux modifier les règles de l’usine, ouvre l’onglet **Code** de `minifactory.nlogo`. Les caisses et les postes sont des **agents**, les éléments auxquels NetLogo donne des instructions. Les caisses s’appellent `robots` dans le fichier. Voici où retrouver les règles de leur trajet.

### Le détour sous la forge

Tu as vu la caisse descendre au contrôle quand tu as allumé **do_control_forge**. Cherche le commentaire `Step2: Forge` dans la procédure `route`. La caisse choisit sa prochaine destination au moment où la forge la prend en charge.

```text
ifelse do_control_forge
  [ set destination one-of control_forges ]
  [ set destination one-of polishers ]
```

La première ligne entre crochets donne la destination quand le contrôle est actif. La seconde envoie la caisse à une polisseuse quand il est coupé. `one-of polishers` choisit une polisseuse au hasard parmi celles qui existent. Voilà pourquoi la quatrième machine pouvait recevoir une caisse dès son installation.

### La caisse immobile devant la presse

Dans cette même section de `route`, une caisse arrivée à la forge peut commencer le travail si le poste est libre. L’instruction suivante crée un **lien** entre le poste et la caisse. Ce lien réserve la forge pour toute la durée de l’opération.

```text
create-operation-from one-of forges-here [
  set duration time_forge
  set cost cost_forge * batch
]
```

Le lien garde le temps restant, initialement **23 ticks**, et le coût pour le lot entier, soit le tarif de forge d’une pièce multiplié par le nombre de pièces dans la caisse. Cherche ensuite `to manufacture`. À chaque tick, NetLogo retire une unité au temps restant.

```text
if duration > 0 [ set duration duration - 1 ]
```

Quand le compteur arrive à zéro, le modèle ajoute le coût aux dépenses puis supprime le lien avec `die`. La caisse peut repartir et la forge peut prendre un autre lot.

### La couleur du lot et son effet sur les ventes

La caisse que tu as vue devenir rouge à la forge aurait pu rester verte. Sous `Step2: Forge`, cette ligne effectue le tirage au début de l’opération.

```text
if random 1000 < (10 * defects_forge) [ set color red ]
```

À **1,1 %**, NetLogo tire un entier de 0 à 999. Les onze valeurs de 0 à 10 font rougir la caisse. Dans la section suivante, `Step2.1: Control Forges`, le contrôle envoie une caisse rouge vers `materials` et la remet au vert pour le lot suivant. Une caisse verte garde son lot et prend la direction du polissage.

Un défaut peut aussi apparaître à la matière, au polissage, au tour et à l’expédition. Si un lot rouge atteint le client, le modèle applique une pénalité.

Dans la branche du tour, c’est **do_control_material** qui commande le détour vers le dernier contrôle. Voilà pourquoi tu as laissé le contrôle matière allumé pendant les deux essais. Ce contrôle après le tour écarte les derniers lots rouges. Avec le risque de défaut à l’expédition réglé à zéro, chaque pièce vendue est donc bonne.

Tu pouvais donc diviser les recettes par le prix d’une pièce pour compter les pièces conformes, puis par les ticks pour obtenir leur débit. Le modèle n’affiche pas de compteur de rebut.

<details>
<summary>Relire les courbes de l’interface</summary>

**Margin per tick** suit la marge moyenne depuis la mise en route. **Costs vs Gains per tick** donne les dépenses et les recettes ramenées au temps écoulé. La matière, la forge, le polissage, le tour et les contrôles ont chacun un tarif par pièce. L’expédition suit une règle à part dans le code : elle dure 3 ticks et coûte 1 € par caisse, quels que soient ses curseurs de durée et de coût.

</details>

## Sources et crédits

J’ai présenté la première version de cette usine le 7 février 2022. [Article original en français](https://thibaut-deveraux.medium.com/introduction-%C3%A0-la-simulation-avec-netlogo-comment-cr%C3%A9er-une-petite-usine-b723a87aa002) · [Version anglaise](https://thibaut-deveraux.medium.com/introduction-to-simulation-with-netlogo-how-to-create-a-small-factory-2955d45076b).

Le modèle **Minifactory**, ses extraits de code et les vues exportées sont crédités à Thibaut Deveraux, sous [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Certains mécanismes s’inspirent de **Robotic Factory**, de K. Martin et U. Wilensky (2021), Center for Connected Learning and Computer-Based Modeling, Northwestern University. Leur modèle porte la licence CC BY-NC-SA 3.0. Le logiciel NetLogo est d’Uri Wilensky (1999), au même centre. [Code et README de la version utilisée](https://github.com/thibaut-d/netlogo-minifactory/tree/17b7465e65b680a9dfcf172406f99237be72e6e5) · [Modèle Robotic Factory](https://ccl.northwestern.edu/netlogo/models/RoboticFactory).

Les schémas et le graphique sont originaux et la couverture est une illustration générée pour ce billet. Les vues de l’usine ont été exportées de NetLogo. Les captures sont recadrées et annotées pour repérer les postes et suivre la caisse. L’illustration des articles Medium porte sa propre mention CC BY-SA 3.0.
