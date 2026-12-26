# Écrire une leçon du parcours de simulation

Consigne commune à tous les auteurs du parcours, humains ou agents. Elle complète [AGENTS.md § 6 et § 7](../../AGENTS.md)
et la [recette générale](creer-une-lecon.md), qui priment. Modèle à égaler : les deux leçons du pilote,
[premiere-simulation](../../contenu/superieur/simulation/premiere-simulation/lecon.yaml) (facile) et
[differences-finies-et-diffusion](../../contenu/superieur/simulation/differences-finies-et-diffusion/lecon.yaml) (difficile).

## Avant d’écrire

1. Lire la fiche de la leçon dans `programme.yaml` et ses objectifs de chapitre dans `objectifs.yaml`
   ([conception](../superpowers/specs/2026-12-22-simulation/README.md)). La leçon enseigne **toutes** les notions de
   `enseigne`, et rien de ce qu’enseigne une leçon suivante. Une notion absente d’`utilise` et du début du parcours ne sert
   pas sans être expliquée.
2. Ouvrir les leçons du site citées en `appuis`, et les leçons du parcours déjà écrites qui servent de prérequis :
   mêmes mots, mêmes symboles.
3. Ouvrir trois à cinq sources fiables et stables : manuel universitaire en accès libre, article, documentation officielle,
   norme. Ne citer que ce qui a été ouvert, et dire dans le libellé ce que la source apporte.
4. **Calculer d’abord.** Tous les nombres de la leçon, y compris ceux des phrases, sortent d’un script lancé.

## Construire la leçon

- Cinq chapitres, ceux de la fiche. 20 à 27 cartes en tout, une idée par carte.
- L’introduction pose la situation concrète de la fiche, dit ce qu’il faut savoir et ce que le lecteur saura faire. Elle
  signale les données inventées. Chaque chapitre s’ouvre sur le problème qui rend la première carte nécessaire.
- Progression : problème, intuition, image, modèle, formule, exemple chiffré, programme, essai, limites. Une
  démonstration va dans « en savoir plus » ; la carte dit pourquoi le résultat est vrai.
- **La carte seule suffit** : trois phrases courtes environ, tutoiement, mots simples. Chaque symbole d’une formule visible est
  défini dans le texte visible, avec son unité. Chaque terme technique est expliqué à son premier emploi.
- « En savoir plus » : 60 à 150 mots, un exemple chiffré ou une démonstration, blocs courts. Jamais une définition
  nécessaire à la carte.
- Deux à quatre questions par chapitre. La réponse se déduit des cartes et montre le raisonnement.
- Dire quand la méthode ne marche pas. Vérifier les hypothèses d’un théorème avant de l’appliquer, les unités de chaque
  formule.
- Un nom par objet, le même dans le texte, la figure, le programme et le simulateur.
- Aucun TP de code (demande de l’auteur du 26 décembre 2026). Un programme se montre, s’explique et se lit avec son résultat ;
  ni la leçon ni ses questions ne demandent au lecteur d’écrire, de compléter, d’installer ou de lancer du code.
- Un comptage de réussites ou d’échecs d’un calcul itératif peut dépendre du processeur. Le refaire avec OPENBLAS_CORETYPE = Nehalem, Haswell, Zen
  et SkylakeX : la sortie doit être identique, et le texte ne donne que ce qui tient sur tous.

## Pièges relevés au pilote

- **Les nombres étaient justes, les phrases fausses.** « Rien ne se voit pendant une heure » : le défaut se voyait à 45 minutes.
  Vérifier par le calcul ce que disent les phrases, et ce que l’œil verrait sur la courbe.
- Une précision très flatteuse peut être une compensation : faire varier le pas avant de l’annoncer.
- Une conclusion ne dit pas plus que la preuve. « Compatible avec » n’est pas « démontré ».
- Le simulateur vient **avant** la carte qui donne le résultat.
- Une carte utile à elle seule ne suppose pas la leçon du ballon : elle redit en une phrase ce qu’elle en reprend.
- Une formule visible ne donne pas la réponse du simulateur de la même carte, le volet et l’introduction du chapitre non plus.
- Un contrôle proposé au lecteur doit pouvoir échouer : le vérifier sur un cas faux.
- L’unité accompagne le nombre à chaque fois (« 0,001 million », pas « 0,001 »).
- Un renvoi nomme la carte (« la carte “module” »), jamais « la carte précédente ».
- « Pas » désigne le pas de temps ou le pas d’espace, rien d’autre.

## Notations

| Objet | Écriture |
| --- | --- |
| Nombres | français `1 234,5` ; anglais `1,234.5` ; signe moins `−`, produit `×` ou `·` |
| Vecteur, matrice | dire « le vecteur u », « la matrice A » ; coordonnées `(3 ; 4)` en français, `(3, 4)` en anglais |
| Norme, produits, transposée | `‖u‖`, `u · v`, `u × v`, `Aᵀ`, `A⁻¹`, `det A` |
| Dérivées | `f′(x)`, `dy/dt`, `∂f/∂x`, `∇f` |
| Logarithmes | `ln` et `log₁₀`, jamais `log` seul |
| Oscillation | amplitude `A`, pulsation `ω` (rad/s), fréquence `f` (Hz), période `T` (s), phase `φ` |
| Complexes | `z = a + ib`, module `\|z\|`, argument `arg z`, conjugué `z̄` |
| Temps et pas | `t`, `Δt`, `Δx` ; constante de temps `τ` |
| Pesanteur | `g = 9,81 m/s²` |

Cas suivis, à reprendre à l’identique ([valeurs vérifiées](../superpowers/specs/2026-12-22-simulation/README.md#les-quatre-cas-suivis)) :
la pièce (40 W/K, 1,44 MJ/K, 600 W, dehors 5 °C, départ 20 °C, τ = 10 h), l’oscillateur (1 kg, 100 N/m, 2 kg/s), le ballon
(0,43 kg, 22 cm, 25 m/s sous 40°, air 1,2 kg/m³, coefficient de traînée supposé 0,25).

## Écrire les textes dans les deux langues

Écrire la leçon dans un fichier de travail **hors du dépôt**, `<leçon>.mjs`, où chaque texte est un couple `[français, anglais]`.
`node scripts/ecrire-lecon-simulation.mjs <fichier.mjs>` produit `lecon.yaml` et `lecon.en.yaml` alignés, et signale les
défauts de forme. L’anglais est complet, naturel et britannique (*metres*, *neighbour*). Forme du fichier :

```js
export default {
  slug: 'fonctions-et-echelles', ordre: 2,
  entete: `# Leçon en brouillon (vague 1, leçon M1).\n# Public, frontière, origine des nombres.\n`,
  titre: ['…', '…'], resume: ['…', '…'], introduction: [`…`, `…`],
  sources: [[['libellé fr', 'label en'], 'https://…']],
  chapitres: [{
    titre: ['…', '…'], introduction: ['…', '…'],
    cartes: [{
      fig: '01-mot', mot: ['mot-clé', 'key term'],
      p: [['Phrase.', 'Phrase.'], ['Sentence.', 'Sentence.']],
      formule: ['texte lisible', 'plain text'], tex: ['LaTeX', 'LaTeX'], // facultatifs, ensemble
      simulation: 'identifiant', code: 'code/01-mot.py',                  // facultatifs
      alt: ['tout ce que montre la figure, textes compris', '…'],
      plus: [`en savoir plus`, `learn more`],
    }],
    questions: [[['question', 'question'], ['réponse', 'answer']]],
  }],
};
```

Dans `plus` : paragraphes séparés par une ligne vide, `## intertitre`, liste `- terme: sens` (terme de 30 caractères au plus),
formule `= …`. Une formule sur plusieurs lignes ne porte `= ` qu’à la première, sauf si la suivante prolonge le calcul. Viser
28 caractères par ligne. Du code Python à plusieurs lignes va dans un programme ou un schéma, pas dans `plus` : il y perdrait ses retraits. Apostrophes typographiques. Ni emoji, ni italique, ni mot en capitales pour insister.

Corriger ensuite le fichier `.mjs` et relancer, pas les YAML, tant que la leçon n’est pas publiée.

## Schémas

`scripts/figures-simulation/<leçon>.mjs` exporte un objet `{ '01-mot': corpsSvg }`, avec les briques de `outils.mjs`.

```
node scripts/figures-simulation.mjs <leçon>
node scripts/svg-en-webp.mjs contenu/superieur/simulation/<leçon>
```

- Un schéma par carte. Il **porte l’idée** : un lecteur qui ne regarde que lui doit apprendre quelque chose.
- 800 × 600, textes d’au moins 28, dix textes au plus, en anglais (nombres avec un point). Courbes calculées, jamais dessinées à
  l’œil ; le script peut importer les calculs du simulateur (`../../src/lib/simulateurs/lecons/<leçon>.ts`). Repère à échelles égales dès qu’il y a un angle ou une longueur.
- Couleur constante pour un même objet dans la leçon, et jamais seule à porter l’information : une étiquette l’accompagne.
- Le premier script signale les textes superposés ou coupés. Il ne voit pas un trait qui barre un texte : **regarder chaque image**.

## Pièges trouvés au lot 2

- Une définition se teste avec un contre-exemple : cherche un objet absurde qui la vérifie quand même.
- L’histoire du début borne tous les nombres de la suite : relis cartes, volets et questions avec ses limites en tête.
- Un résultat admis s’annonce (« on l’admet ici »). Une condition nécessaire (inversible, continue, a < 0) reste visible sur la carte.
- Un contrôle proposé au lecteur s’essaie sur un cas faux : s’il répond « juste », il ne contrôle rien.
- Une panne ou un silence annoncé s’exécute, avec exactement le fichier ou la commande de la carte.
- Une lettre ne sert qu’à un objet dans le parcours : E est l’erreur, C la capacité thermique ; un équilibre s’écrit y_éq.
- Une matrice en texte s’écrit [1 2 ; 3 4], dans les deux langues.
- Dans une liste de volet, « terme: sens » : le sens ne commence jamais par « : », « ; », « ! » ou « ? ».

## Pièges trouvés au lot 3

- Applique la formule visible de la carte, telle quelle : elle doit redonner les nombres du texte.
- Au téléphone, une formule tient dans environ 300 pixels. Au-delà, coupe-la avec `\begin{gathered} … \\ … \end{gathered}`.
- Dans un calcul de volet, chaque ligne se lit seule : le script retire le « = » de tête d’une ligne qui en contient un autre.
- « Négatif » et « positif » admettent 0 en français : écris « strictement » quand la condition l’exige.
- Un fait réel et grave se limite à ce que dit la source ; ce que nous en calculons s’annonce « notre calcul ».
- Un calcul très sensible aux arrondis change d’une machine à l’autre : dans la référence, garde la conclusion (« plus de 1 »), pas le nombre.
- Un zéro peut s’afficher « -0.0 » sur une machine et « 0.0 » sur une autre : format `z` (`{x:z6.1f}`), ou `+ 0.0` après l’arrondi.
- N’invente pas le titre anglais d’une leçon à venir : « une autre leçon, sur … » suffit.

## Pièges trouvés au lot 4

- « Ce contrôle voit telle faute, pas telle autre » : exécute chaque faute avec le programme de la leçon avant de l’écrire.
- Une source citée qui dit autre chose que la leçon : le signaler dans le volet et dire pourquoi.
- Cherche dans les leçons en ligne ce qu’elles promettent à la tienne, et reprends leurs valeurs pour les mêmes objets.
- Un essai favorable n’est pas une preuve : dis ce que la méthode peut réfuter et ce qu’elle peut établir.
- Une lettre garde le même sens sur la carte, dans le programme et dans l’image.
- Écris le fichier source de la leçon avec un outil d’écriture : un très long heredoc est refusé sous Windows.

## Programmes

Un à quatre par leçon (six pour les leçons de Python), dans `contenu/…/<leçon>/code/NN-mot.py`, vingt lignes au plus. Python 3.13, NumPy et
SciPy seulement si la leçon le suppose. Noms de variables courts et sans accent, communs aux deux langues ; la sortie
n’écrit que des nombres, des unités et des symboles. La carte dit ce qu’il faut y lire. `pnpm verifier-code --ecrire <leçon>`
écrit les sorties.

## Simulateurs

Un ou deux par leçon, dans `src/lib/simulateurs/lecons/<leçon>.ts` (types : `../types`, dessins : `../dessin`).

- Une question dont la réponse surprend, trois choix, des erreurs plausibles. L’essai demandé change au moins un réglage.
- Un à trois réglages, deux à cinq valeurs chacun. Au plus 120 images ; une seule si le temps n’a pas de sens.
- `instant` et `bilan` disent en mots et en nombres ce que montre le dessin : c’est tout ce qu’entend un lecteur aveugle.
- L’explication ne contient que des nombres que le simulateur affiche. Un test `lecons/<leçon>.test.ts` le vérifie, et compare les calculs
  à Python : `scripts/simulation/<leçon>.py` imprime un JSON, écrit dans `references/<leçon>.json` par
  `pnpm verifier-code --ecrire <leçon>`.
- Calculs purs, sans aléa, en moins de 50 ms. Imports relatifs avec leur extension (`../types.ts`), sauf dans les tests.
- `nombre()` écrit le vrai signe moins. Un axe `log` de trois décades au plus montre aussi les traits 2 à 9.

- Le texte reste vrai devant ce que voit le lecteur, à tous les réglages, d’abord à celui de départ. S’il vient d’un modèle ou d’un
  plafond, il le dit (« Dans le modèle, … »). Pour un comptage, `debut: 0` évite une graduation négative.

## Avant d’affirmer

- « Partout », « aucun », « toujours », « rien ne bouge » : à vérifier par calcul, bords et cas rares compris, puis sur l’image.
- Une cause n’est écrite que si elle est vérifiée ; sinon, « a pu ».
- Un résultat admis est annoncé comme admis. Un nombre sans air, avant arrondi, au pire ou en moyenne le dit sur la carte.
- Un contrôle conseillé au lecteur est essayé sur la faute qu’il doit attraper, et sur un cas où il pourrait la laisser passer.
- Les étapes données au lecteur sont suivies depuis zéro, dans l’ordre écrit.
- Une graine n’est jamais choisie pour tomber juste sur la théorie. Si un tirage d’image est choisi, la leçon le dit.
- Une conclusion rappelle ses conditions sur la carte ; une comparaison où un modèle part gagnant le dit aussi.

- Un exemple qui doit piéger une méthode est exécuté avec cette méthode, à la tolérance annoncée.
- Des méthodes se comparent au même départ et à la même tolérance. Sinon, la carte le dit.
- La question qui ouvre la leçon reçoit sa réponse sur une carte visible, avec son incertitude.
- Un résultat repris d’une autre leçon garde aussi son domaine de validité.
- Une régularité vue sur un exemple se teste avec d’autres valeurs avant de devenir une règle.
- Une très bonne précision se teste avec des réglages voisins : elle peut être un coup de chance.
- Une marge dit ce qu’elle suppose connu exactement, et ce que coûte une erreur sur cette valeur.
- Une formule visible, avec les nombres visibles, redonne le résultat annoncé.
- Un théorème s’essaie sur les cas de la leçon : si l’un d’eux remplit les conditions écrites sans donner la conclusion, il en manque une.
- Un résultat du modèle simplifié (linéarisé, par exemple) le dit, sur la carte et sur l’image.
- Un choix fait après avoir vu les données se lit sur la carte, pas seulement dans un volet.
- Un gain mesuré (« trois fois moins ») dit ses réglages : tolérance, durée, taille. Il se teste avec un réglage plus sévère.
- Deux erreurs se comparent au même instant et sur la même grandeur.
- Deux séries tirées avec la même graine partagent le même hasard : une graine par série dite indépendante. Un tirage écarté se dit
  sur la carte.
- Une méthode conseillée à la fin de la leçon a sa condition d’emploi sur la carte.
- Une sortie qui tombe juste entre deux arrondis (0,125 avec deux décimales) prend une décimale de plus. Le cas se cache dans un rapport
  de nombres ronds : 98,05 a bloqué une publication. Un tirage chaotique, lui, ne laisse dans le JSON que des conclusions.
- Une marge d’erreur annoncée au lecteur se calcule avec ce qu’il possède, pas avec la valeur exacte.
- Des mesures fabriquées avec l’équation du modèle ne prouvent rien sur ce modèle : la carte le dit.
- Une image qui montre des tirages montre ceux du programme.
- Un pourcentage de risque dit ce qui est tiré à nouveau à chaque essai (le mois, le logement, notre ignorance).
- Un compte (opérations, défauts de cache) n’explique pas seul un temps mesuré.
- Une formule de volet sur plusieurs lignes ne contient aucune ligne affichée fausse : pas de suite « = + … ».
- Dans le JSON de référence, une valeur sous 10⁻⁶ garde trois chiffres au plus : les suivants changent d’un processeur à l’autre.
- Chaque « ± » dit son niveau (écart type ou 95 %), et garde le même sens dans toute la leçon. Sinon, écrire « écart type » en toutes lettres.
- Une limite inventée pour le cahier des charges se lit dès le début de la leçon, avec le cas où elle s’applique. Si elle est dépassée ailleurs,
  la carte de réponse le dit.
- Une décision dit de quoi elle dépend : durée observée, matériau, place, et ce qui la renverse.
- Deux calculs qui partagent le même code ne se confirment pas l’un l’autre.
- Une valeur ajustée dit les hypothèses fixées pendant l’ajustement, et ce qu’elle devient si l’une d’elles bouge un peu.
- Une probabilité obtenue par tirages dit leur nombre et sa marge ; un essai bien plus long vérifie que la valeur affichée est dans la marge.
- Une faute donnée en exemple est mise dans le programme : on affiche ce qu’il répond, pas ce qu’on attend.
- Deux réponses d’accord peuvent être fausses ensemble : la leçon le dit quand elle s’appuie sur un accord.
- Un gain mesuré par tirages peut être chanceux lui aussi : le refaire avec dix fois plus de tirages, et le dire s’il change.
- Un seuil tiré de nos calculs est dit nôtre, avec la grandeur et le cas pour lesquels il vaut.
- Un duel cherche d’abord la meilleure méthode simple, bien réglée. Si elle fait mieux ou presque, c’est sur la carte, pas dans un volet.
- Une marge à 95 % se vérifie sur au moins mille tirages, et sur le cas exact de la leçon.
- Une durée ou une valeur typique n’est pas une garantie : la carte dit la part des cas qui font moins bien.
- Un accord entre un calcul et une simulation se teste avec d’autres réglages de mesure, et chaque hypothèse du calcul se contrôle à part.
- « Le contrôle ne voit pas la faute » dit la durée observée et les contrôles essayés.
- Quand un programme en importe un autre, le nom de chaque fichier à enregistrer se lit sur la carte.
- Dans un duel, chaque concurrent part avec la même information. Sinon, la carte et l’image le disent.
  Une condition comme « x ≥ 0 » donnée à un seul camp peut changer le gagnant.
- Une méthode réglée sur des exemples s’essaie sur des cas qui n’ont pas leurs particularités (sens, taille, contraste).
- L’état d’une question ouverte se vérifie à la source le jour de l’écriture, et la phrase porte sa date.
- Un remède ou un contrôle conseillé s’essaie sur la panne même : il doit la voir ou la réparer, avec un taux.
- Un gain spectaculaire se donne avec un cas ordinaire à côté, et la règle qui sépare les deux.
- La marge annoncée dit ce qu’elle ne couvre pas : les effets physiques laissés de côté, chiffrés si possible.
- Un duel compte aussi « ne rien faire » et la méthode classique que le lecteur connaît déjà.
- Un maillage ou une grille taillés pour la solution flattent la méthode : essayer aussi un découpage quelconque.
- Après chaque changement de schéma, relancer `svg-en-webp` : la page montre l’image, pas le SVG.
- Quand deux méthodes diffèrent par deux choses, un troisième essai n’en change qu’une avant de dire laquelle fait gagner.
- Un réglage courant se teste sur la taille de problème où la leçon le conseille.
- Un essai qui respecte une limite de peu le dit, avec ce qui la ferait dépasser.
- Si la carte donne une médiane et l’image un seul essai, chacune dit ce qu’elle montre.
- Pour un mouvement chaotique, on ne montre que ce qui résiste à un pas plus petit et à une autre méthode.
- Avant de conseiller une méthode, la comparer aux méthodes connues qui font mieux, ou dire entre lesquelles on choisit.
- Deux méthodes se comparent avec la même information, le même budget, et chacune à son meilleur réglage.
- Un script qui tire au hasard se relance avec le dernier bit de `np.exp` changé : le JSON doit rester identique.
- Un réglage choisi en connaissant la vérité se dit au lecteur.
- Si des prix ou des seuils inventés font la conclusion, la carte le dit.
- Un contrôle conseillé s’essaie sur les fautes montrées dans la leçon : s’il les laisse passer, le dire.
- Un repère en pourcentage dit de quel pourcentage il parle.
- Une courbe de simulateur qui sort du cadre le signale.
- Le script de référence tient en moins de 20 secondes : il est relancé à chaque publication.
- En anglais, « announce » ne traduit pas « annoncer un résultat » : écrire « report » ou « give ».
- En anglais, « admit » ne traduit pas « admettre » : écrire « we accept this without proof ».

## Contrôles de l’auteur

Pour la leçon écrite : figures sans défaut et regardées, `pnpm check`, `pnpm vitest run src/lib/simulateurs`, `pnpm valider`,
`pnpm verifier-code`. Puis relire les deux versions du début à la fin, comme un lecteur qui n’a pas le contexte.

Ensuite, un relecteur distinct refait les calculs, ouvre les sources et relit les deux langues
([consigne du vérificateur](consigne-verificateur.md)).
