---
titre: "Quand l’IA écrit le code, qu’évalue-t-on dans un projet étudiant ?"
date: 2026-12-17
extrait: "Comment évaluer ce qu’un étudiant apprend quand l’IA peut aussi bien programmer l’application que rédiger le rapport ? Je propose de suivre ses choix avec lui, de la première idée aux essais du prototype."
categorie: article
etiquettes:
  - IA
  - Éducation
  - Enseignement supérieur
image: ./evaluer-un-projet-etudiant-avec-l-ia/vignette.webp
imageEnTete: true
vignetteEntiere: true
auteur: Thibaut Deveraux
---

Un étudiant peut aujourd’hui demander à une IA de programmer une application, de la tester et de rédiger son rapport de projet. **Si l’application fonctionne et que le rapport est excellent, qu’a appris l’étudiant ?**

En novembre 2026, [METR a publié les résultats de ses tests](https://metr.org/blog/2026-11-20-q4-2026-capability-update/) sur quinze concours de programmation. Dans ces épreuves d’optimisation, les trois meilleurs agents d’IA ont devancé, en médiane, **96 à 98 % des participants humains**.

Avec [MirrorCode](https://epoch.ai/MirrorCode), Epoch AI et METR ont demandé à des IA de recréer des logiciels entiers sans consulter leur code source. En quatorze heures, Claude Opus 4.7 a reproduit la quasi-totalité des fonctionnalités d’un logiciel d’environ 16 000 lignes.

Dans les deux cas, le problème et les critères de réussite étaient déjà définis. Or, une part importante de mon métier d’ingénieur consiste justement à les définir avec les utilisateurs. Comment enseigner ce travail dans le supérieur et évaluer les progrès de chacun ?

## Qu’est-ce qu’une spécification en langage naturel ?

Dans une **spécification en langage naturel (SLN)**, l’étudiant explique avec ses mots ce qu’il veut réaliser, pour qui et pourquoi. Il justifie ses choix et décrit comment il compte vérifier que sa solution répond au besoin.

Je propose de faire de la SLN un document de travail que l’étudiant partage avec son professeur et complète au fil des essais.

> **La première règle de Léa**
>
> Léa conçoit un service de réservation pour l’unique caméra de son école. Elle prépare un premier essai.
>
> « Je donne la priorité au premier groupe qui fait la demande. Chacun peut ainsi vérifier sa place dans la file d’attente. »
>
> « Je simule deux demandes pour lundi matin. Le groupe A fait sa demande le vendredi à 9 h, le groupe B à 9 h 10. Seul le groupe A doit recevoir la confirmation. »

## Noter une spécification, est-ce un retour en arrière ?

On pourrait le penser si la note portait uniquement sur le cahier des charges initial. Dans un projet informatique, le premier essai avec les utilisateurs peut nous amener à revoir le problème de départ.

**Le professeur et l’étudiant discutent de la SLN pendant le projet.** Une question posée à la soutenance invite l’étudiant à expliquer un choix passé. Posée plus tôt, elle peut l’amener à essayer une autre solution et à réviser sa SLN.

> **Pourquoi Léa revoit sa règle**
>
> Le professeur de Léa soulève une difficulté. Le groupe A peut décaler son tournage, mais le groupe B doit filmer pendant un cours obligatoire. Le groupe A reste-t-il prioritaire ?
>
> Léa propose une nouvelle règle dans sa SLN. Pour un prêt le lundi, les demandes restent en attente jusqu’au vendredi midi. À midi, le service attribue la caméra en donnant la priorité aux cours obligatoires.
>
> Si Léa refait le même essai, le groupe B obtient cette fois la caméra. Le groupe A a l’après-midi pour s’organiser. Reste à vérifier avec lui si ce délai suffit.

<style>
.corps-billet .sln {
  --fond: #f0f5fa; --carte: white; --bord: #ccdae8; --texte: #152b43;
  --bleu: #194f90; --vert: #006451;
  background: var(--fond); color: var(--texte); border-radius: 1rem;
  padding: clamp(.85rem, 3vw, 1.6rem); font-size: clamp(1rem, 2vw, 1.17rem); line-height: 1.45;
}
.dark .corps-billet .sln {
  --fond: #15253a; --carte: #20344b; --bord: #46627c; --texte: #f2f6fc;
  --bleu: #a7d2ff; --vert: #85edd4;
}
.sln .titre { font-size: 1.28em; font-weight: 700; line-height: 1.2; margin-bottom: 1rem }
.sln .duo { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .75rem }
.sln .carte { padding: .8em; background: var(--carte); border: 1px solid var(--bord); border-radius: .7rem }
.sln .bleu, .sln .vert { color: var(--bleu); font-weight: 700 }
.sln .vert { color: var(--vert) }
.sln .ligne { display: grid; grid-template-columns: 1fr auto auto; gap: .7em; align-items: center; padding-top: .9em; margin-top: .9em; border-top: 1px solid var(--bord) }
.sln svg { display: block; margin: auto; color: var(--bleu) }
.sln .regle { background: #123658; color: white; border-radius: .7rem; padding: 1em }
.sln .regle div:first-child { font-weight: 700; color: #93ebd4 }
.sln .regle div + div { margin-top: .45em }
.sln .essai { margin-top: .65em; border-top: 1px solid var(--bord); padding-top: .65em }
.sln .question { margin-top: 1em; font-weight: 600 }
.sln .comparaison { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; border-radius: .65rem; overflow: hidden; background: var(--bord) }
.sln .comparaison > div { background: var(--carte); padding: .65em; overflow-wrap: anywhere }
@media (max-width: 560px) {
  .sln .duo { grid-template-columns: 1fr }
  .sln .ligne { grid-template-columns: 1fr auto; gap: .3em }
  .sln .ligne svg { display: none }
  .sln .comparaison > div { padding: .5em }
}
</style>

<figure>
<div class="sln">
  <div class="titre">Qui aura la caméra lundi matin ?</div>
  <div class="duo">
    <div class="carte"><div class="bleu">Vendredi, 9 h · Groupe A</div>Horaire flexible</div>
    <div class="carte"><div class="vert">Vendredi, 9 h 10 · Groupe B</div>Cours obligatoire</div>
  </div>
  <div class="ligne"><span>Priorité au premier arrivé</span><svg aria-hidden="true" width="36" height="32" viewBox="0 0 38 32" stroke="currentColor" fill="none" stroke-width="2.5"><path d="M3 8H11L14 3H24L27 8H35V29H3Z" stroke-linejoin="round"/><circle cx="19" cy="18" r="7"/></svg><span class="bleu">Groupe A</span></div>
  <div class="ligne"><span>À midi, priorité au cours obligatoire</span><svg aria-hidden="true" width="36" height="32" viewBox="0 0 38 32" stroke="currentColor" fill="none" stroke-width="2.5"><path d="M3 8H11L14 3H24L27 8H35V29H3Z" stroke-linejoin="round"/><circle cx="19" cy="18" r="7"/></svg><span class="vert">Groupe B</span></div>
</div>
<figcaption>Les demandes sont identiques. Seule la règle a changé. Comment Léa justifie-t-elle ce changement ?</figcaption>
</figure>

## Quelle part du travail confier à l’IA ?

**Pour réaliser le projet**, le professeur fixe les limites de l’aide en fonction des compétences que les étudiants doivent acquérir.

> **Un même projet, deux objectifs**
>
> En informatique, le professeur demande aux étudiants de programmer la règle de réservation. En design de service, il leur propose de confier le code à l’IA et de comparer les effets des deux règles avec les usagers.

**Pour rédiger la SLN**, l’étudiant peut demander à l’IA d’organiser ses textes, ses explications orales, ses croquis ou ses photos. Le professeur précise la forme attendue. L’étudiant vérifie, corrige et valide ce qu’il remet.

<figure>

![Une caméra, un micro et un trépied posés côte à côte sur le comptoir de prêt.](./evaluer-un-projet-etudiant-avec-l-ia/materiel.webp)

<figcaption>À partir de cette seule photographie, quelle règle de réservation écririez-vous ?</figcaption>
</figure>

> **Une erreur dans le brouillon de l’IA**
>
> Une photo montre la caméra, le micro et le trépied côte à côte. L’IA en déduit qu’il faut les réserver ensemble. Dans ses notes, Léa retrouve la réponse du responsable des prêts. Les accessoires sont facultatifs. Elle corrige le brouillon.

## Comment évaluer la rédaction de la SLN ?

Le professeur peut évaluer séparément la qualité de l’application et la capacité de l’étudiant à rédiger et à réviser sa SLN. Il peut **noter plusieurs versions** selon des critères annoncés à l’avance.

- **Au démarrage**, le besoin est-il clair pour quelqu’un qui découvre le projet ?
- **Au premier prototype**, l’étudiant explique-t-il les options envisagées et les raisons de son choix ?
- **Après les essais**, sait-il justifier ce qu’il conserve ou modifie à partir de ses observations ?

Le professeur peut exiger de voir **les notes, croquis et enregistrements d’origine**, avant leur mise en forme par l’IA. Il peut aussi interroger l’étudiant sur un passage ou lui demander de présenter sa SLN à l’oral.

> **À l’oral, le professeur interroge Léa**
>
> « Montre-moi ce qui t’a permis de repérer l’erreur de l’IA. Si je réserve la caméra seule, comment vérifies-tu qu’un autre groupe peut réserver le trépied au même horaire ? »

## Que saura refaire l’étudiant quelques semaines plus tard ?

Le professeur peut proposer une situation nouvelle, sans que l’IA suggère de réponse. L’étudiant saura-t-il reconnaître ce qui change et adapter une règle utilisée dans son projet ?

> **Comment spécifier un algorithme d’attribution des salles ?**
>
> Quelques semaines après son projet de réservation de caméra, Léa doit concevoir un service de réservation de salles.
>
> Deux groupes demandent la salle de 25 places au même horaire. Le groupe de 8 personnes a fait sa demande avant le groupe de 20. Une salle de 10 places est libre. Chaque groupe doit rester réuni et disposer de sa propre salle.
>
> Le responsable souhaite accueillir tout le monde chaque fois que c’est possible.
>
> **Rédigez en langage naturel une spécification de l’algorithme d’attribution des salles.** Elle doit permettre à un développeur de programmer le service sans avoir à décider à votre place des règles de priorité.
>
> Décrivez les données nécessaires, les contraintes à respecter et les étapes de la décision. Précisez les situations pour lesquelles vous devez demander un arbitrage au responsable.
>
> Vérifiez votre algorithme sur cet exemple, puis recommencez avec un premier groupe de 12 personnes au lieu de 8. Pour chaque essai, indiquez la réponse que le service doit adresser à chacun des deux groupes.

<figure class="sln">
  <div class="titre">Deux essais, un seul algorithme</div>
  <div class="carte">
    <div class="bleu">1 · Les données du service</div>
    Deux salles de 25 et 10 places pour un même créneau.<br>
    Les deux groupes demandent la grande salle. A fait sa demande avant B.
    <div class="vert">Chaque groupe doit rester réuni dans une salle distincte.</div>
  </div>
  <svg aria-hidden="true" width="26" height="32" viewBox="0 0 26 32"><path d="M13 1V27M5 19L13 27L21 19" fill="none" stroke="currentColor" stroke-width="3"/></svg>
  <div class="regle">
    <div>2 · La règle à écrire en langage naturel</div>
    <div>Dans quel ordre le service examine-t-il les demandes ?</div>
    <div>Quand peut-il proposer une autre salle ?</div>
    <div>Si un seul groupe peut être accueilli, qui a priorité ?<br>Que répond le service à l’autre groupe ?</div>
  </div>
  <svg aria-hidden="true" width="26" height="32" viewBox="0 0 26 32"><path d="M13 1V27M5 19L13 27L21 19" fill="none" stroke="currentColor" stroke-width="3"/></svg>
  <div class="carte">
    <div class="bleu">3 · Les réponses attendues pour chaque essai</div>
    <div class="essai duo"><div>Essai 1 · A (8 pers.) et B (20 pers.)</div><div>Réponse à A ?<br>Réponse à B ?</div></div>
    <div class="essai duo"><div>Essai 2 · A (<span class="bleu">12 pers.</span>) et B (20 pers.)</div><div>Réponse à A ?<br>Réponse à B ?</div></div>
  </div>
  <div class="question">Un camarade qui suit votre règle obtient-il les mêmes réponses ?</div>
</figure>

Trouver une répartition satisfaisante pour le premier essai prend quelques secondes. Écrire une règle qui s’applique à d’autres situations est déjà plus difficile.

Dans le second essai, faut-il privilégier le premier groupe à avoir fait sa demande ou celui qui permettra d’accueillir le plus de personnes ? Le responsable n’a donné aucune indication à ce sujet.

Si Léa confie directement le problème à une IA, celle-ci pourrait très bien programmer l’une de ces deux solutions sans que personne ait pris le temps de discuter de ce choix.

À mes yeux, la note d’un projet devrait aussi tenir compte de cette capacité à reconnaître les limites de sa propre spécification et à identifier les décisions qui restent à prendre avec les utilisateurs.

## Pourquoi tenir une SLN à jour en entreprise ?

En entreprise, je vois ce qui arrive quand on laisse l’IA improviser sur une méthode scientifique ou sur les règles d’un service. Le jour où il faut modifier une règle, on peine à retrouver comment elle s’applique et pourquoi on l’a choisie. Même avec l’aide de l’IA, une évolution en apparence simple peut devenir très compliquée. On risque aussi d’utiliser le service à contresens.

J’ai vu passer l’expression « **dette d’intention** ». Je ne sais pas si ce sera le prochain terme à la mode, mais je trouve qu’il décrit assez bien les choses. En relisant le code, on peut retrouver ce que fait le service. Mais comment savoir ce que l’équipe cherchait à obtenir en choisissant cette règle ?

<figure>
<div class="sln">
  <div class="comparaison">
    <div class="bleu">Ce que l’on retrouve dans le code</div><div class="vert">Ce que l’on risque d’avoir perdu</div>
    <div>Les règles appliquées</div><div>Les raisons de ces règles</div>
    <div>Les seuils retenus</div><div>Les essais qui les justifient</div>
    <div>Les traitements réalisés</div><div>Les alternatives écartées</div>
    <div>Le fonctionnement du service</div><div>L’intention initiale</div>
  </div>
</div>
<figcaption>Le code peut continuer à fonctionner alors que plus personne ne sait expliquer les choix qui ont conduit à l’écrire.</figcaption>
</figure>

C’est pour éviter d’accumuler cette dette que je propose de prendre dès les études le réflexe de tenir une SLN à jour. Quand une équipe reprend le service, elle peut alors retrouver les raisons d’un choix et les essais qui l’ont justifié. Elle sait aussi quoi vérifier avant de le remettre en cause.

## Pour aller plus loin

- [Ouvrir la présentation PowerPoint](https://docs.google.com/presentation/d/1RYpPKjytrFN3rHOvs6_PaeOnozB18Zn4/edit)
- [Lire la présentation en PDF](https://drive.google.com/file/d/1MkBSh8QToGVf2eMGutuRF_ut6VJprP1y/view)
- [Voir la fiche A4 de Léa, un exemple de SLN pour le prêt de la caméra](https://drive.google.com/file/d/1qACW32mEfljHdMYHuR3d50osRsP_S7zu/view)
