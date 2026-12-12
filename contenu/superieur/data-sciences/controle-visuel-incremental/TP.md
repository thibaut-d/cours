# TP · Contrôler des rondelles avant montage

Cinquante rondelles usinées attendent le montage. Le plan exige un bord de trou lisse. Sur la rondelle n° 17, un trait brille près du trou. Peux-tu la laisser partir au montage ?

Garde la rondelle immobile et déplace seulement la lampe. Une bande brillante suit la lumière, mais un trait fin reste au même endroit sur le métal. Examine-le à la loupe. Pour observer une autre face, fixe d’abord la lampe, puis tourne la rondelle.

Sur la n° 17, la loupe ne suffit pas pour décider si le relief dépasse la tolérance. Isole la rondelle en attendant la mesure. Sur une autre pièce, tu pourras accepter un reflet si le bord est intact ou consigner une rayure si la strie entame une surface que le plan exige lisse.

À la relève, montre la zone à ton collègue. Indique ce que tu as observé sous deux éclairages, l’exigence du plan et la décision prise. Il pourra retrouver cet exemple pour examiner la rondelle suivante.

**45 minutes.** Télécharge l’atelier depuis la leçon. Extrais tous les fichiers dans un même dossier, puis ouvre [interface.html](interface.html) dans un navigateur. Les cinq passages fonctionnent hors ligne. Garde ce guide ouvert à côté. Le script Python permet ensuite de vérifier les calculs.

Le poste t’aide à retrouver ces décisions antérieures. La n° 17 attend sa mesure. Le simulateur isole ensuite une région, ou patch, sur chacune de cinq autres pièces de la présérie fictive.

La position en pixels te dit où regarder sur la rondelle. Le descripteur contient deux nombres qui représentent l’aspect local. C’est entre ces vecteurs que tu calcules les distances. Ici, les motifs et les vecteurs sont fournis, et leur position est dessinée.

Le halo signale le dépassement du seuil sur ce patch. Sur un vrai poste, le réseau fournirait un descripteur pour chaque case d’une grille. Un patch validé enrichit la mémoire pour cette région. La décision sur toute la pièce exige aussi l’examen des autres régions.

## 1. Préparer les vues

La n° 17 attend sa mesure. Le responsable choisit trois autres rondelles dont il a vérifié la conformité pour amorcer la mémoire. Combien de vues obtiens-tu avec quatre angles et deux éclairages pour chacune ? Propose une répartition des cinquante pièces pour amorcer, régler puis évaluer le contrôle. Note la référence, l’identifiant physique, l’angle et la lumière de chaque vue.

**Corrigé possible.** Les 24 vues documentent trois surfaces sous des conditions différentes. Utilise cinq autres pièces pour les passages P1 à P5. Règle ensuite les seuils sur douze pièces distinctes dont le contrôle qualité a établi le statut. La n° 17 peut rejoindre ce groupe dès que sa mesure est connue. Examine les fausses alertes et, si des défauts sont disponibles, les défauts manqués. Réserve les trente pièces restantes pour une première évaluation de la mémoire et des seuils figés. Toutes les vues d’une même pièce restent ensemble. Un lot ultérieur permettra de vérifier la dispersion entre lots.

## 2. Jouer les cinq passages

Les 24 vues du plan de capture ne sont pas fournies. Le simulateur commence après l’extraction et la sélection des références. La mémoire conforme contient A = (0 ; 0) et B = (1 ; 0). La mémoire des défauts est vide.

Avant chaque clic, relève le voisin le plus proche et prédis la suggestion. Le poste alerte quand la distance euclidienne au normal dépasse 0,60. En cas d’alerte, il propose le nom du défaut le plus proche jusqu’à une distance de 0,50 incluse.

1. **P1 · Reflet.** Masque puis réaffiche la carte pour examiner le motif. La rondelle P1 est immobile. Déplacer seulement la lampe fait disparaître son éclat. Lis aussi le résultat de l’examen du bord à la loupe et la conclusion du contrôleur avant d’ajouter ce patch au normal. Pour (2 ; 0), calcule les distances à A et B. Clique sur **Valider comme conforme**.
2. **P2 · Reflet suivant.** Pour (2,1 ; 0), quel exemple explique la baisse du score ? Vérifie ce patch sans alerte et clique sur **Valider comme conforme**.
3. **P3 · Première rayure.** L’examen à la loupe identifie une strie. Saisis **rayure** et clique sur **Enregistrer ce nom**.
4. **P4 · Seconde rayure.** Relève les deux distances. Compare la suggestion à la marque et clique sur **Confirmer la suggestion**.
5. **P5 · Bavure possible.** Un relief dépasse au bord du trou. Il faut une mesure pour statuer. Clique sur **Réserver à l’expertise**. Quelles mémoires ont changé ?

**Corrigé.** Les distances sont arrondies après la décision. Les effectifs indiqués sont ceux qui suivent le clic.

| Passage | Voisin conforme et score | Défaut le plus proche | Suggestion | Conformes / défauts |
| --- | --- | --- | --- | --- |
| P1 | B · 1,00 | aucun | à qualifier | 3 / 0 |
| P2 | P1 · 0,10 | aucun | conforme | 4 / 0 |
| P3 | A · 3,00 | aucun | à qualifier | 4 / 1 |
| P4 | A · 3,00 | P3 · 0,10 | rayure | 4 / 2 |
| P5 | P2 · 3,55 | P4 · 3,90 | à qualifier | 4 / 2 |

Les distances comparent deux aspects de surface. Une valeur de 0,10 ne représente ni une largeur de rayure ni une probabilité. Pour P1, les distances à A et B valent 2 et 1. Le minimum vaut 1. Pour P4, √(0,1² + 3²) ≈ 3,002 déclenche une alerte alors que sa distance à P3 vaut 0,10. À P5, le score par rapport au normal déclenche une alerte. La distance de 3,90 au défaut nommé le plus proche dépasse 0,50. Le poste laisse donc le nom en suspens. Son report apparaît au journal et laisse les mémoires disponibles pour la prochaine pièce.

Après P5, le résultat de mesure de la n° 17 arrive. Le relief respecte la tolérance du plan et les autres contrôles sont bons. La contrôleuse inscrit le résultat sur sa fiche et autorise son départ au montage. Cette décision concerne la n° 17. Dans le parcours du TP, P5 reste en attente de sa propre expertise.

## 3. Réparer une erreur de nom

Clique sur **Recommencer le lot**. Vérifie le retour à P1, aux deux références conformes et au journal vide. Rejoue P1 et P2, mais saisis **tache** à P3. À P4, observe la suggestion erronée. Sous **Exemple enregistré à corriger**, sélectionne P3, saisis **rayure** dans **Nom corrigé** et clique sur **Corriger le nom en mémoire**. Termine comme au premier essai.

**Corrigé.** La suggestion passe de « tache » à « rayure » sur P4. Le voisin reste P3, à 0,10. La correction est tracée et le nombre d’exemples reste identique. Pour corriger seulement la suggestion de la pièce courante, le contrôleur peut aussi saisir son propre nom dans **Nom du défaut observé**.

## 4. Vérifier avec Python

Dans le dossier extrait, ouvre un terminal. Avec Python 3.8 ou ultérieur, lance les deux commandes ci-dessous. Sous Windows, tu peux remplacer `python` par `py -3` et sous macOS ou Linux par `python3`.

```text
python voisins.py
python voisins.py --correction
```

**Corrigé.** Chaque ligne donne le passage, le voisin conforme et sa distance, le voisin nommé et sa distance, la suggestion puis ta décision, enfin les effectifs. Compare au tableau. Le second essai montre en plus la correction sur P3 pendant l’examen de P4. Chaque lancement repart de A et B.

## 5. Rendre une décision au responsable qualité

**Toutes les valeurs suivantes sont fictives.** Le responsable évalue le poste sur un nouveau lot de 100 pièces, distinct de la présérie de cinquante rondelles. Un contrôle indépendant trouve huit pièces défectueuses. Parmi les 10 alertes, 7 sont justifiées. Le délai de bout en bout au 95e centile serait de 110 ms pour une fenêtre disponible de 100 ms. Calcule rappel et précision. Que doit faire l’équipe avant de déléguer le tri ?

**Corrigé.** Le rappel vaut 7/8 = 87,5 %. La précision vaut 7/10 = 70 %. Il reste un défaut manqué et trois fausses alertes. Le 95e centile dépasse la fenêtre. Maintiens la revue humaine, examine le défaut manqué et chronomètre la chaîne sur le poste réel, de la capture à la commande. Après un changement de finition, prépare une nouvelle version de la mémoire, ajoute les aspects conformes vérifiés, puis rejoue des défauts connus et des pièces conformes tenues à part avant de décider de son emploi.

**À rendre.** Le relevé des cinq passages, le voisin avant et après correction, le cas différé et une décision d’autonomie justifiée par les calculs. Rédige pour la relève une note sur P3 avec la zone, le constat à la loupe, le critère du plan et la décision. Indique une variation à vérifier sur un autre lot.

**Prolongement facultatif sur images.** Avec l’implémentation des auteurs et une catégorie de MVTec AD, prépare la mémoire sur les images normales d’entraînement. Règle les seuils sur des pièces distinctes et réserve le test final. Utilise des régions expertisées d’un lot de développement séparé pour simuler le retour humain. Compare la carte, le score et les suggestions sur d’autres pièces. [Implémentation de PatchCore](https://github.com/amazon-science/patchcore-inspection) · [MVTec AD](https://www.mvtec.com/research-teaching/datasets/mvtec-ad)
