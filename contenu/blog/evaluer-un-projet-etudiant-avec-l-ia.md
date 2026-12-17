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
imageEnTete: false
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

## Quelle part du travail confier à l’IA ?

**Pour réaliser le projet**, le professeur fixe les limites de l’aide en fonction des compétences que les étudiants doivent acquérir.

> **Un même projet, deux objectifs**
>
> En informatique, le professeur demande aux étudiants de programmer la règle de réservation. En design de service, il leur propose de confier le code à l’IA et de comparer les effets des deux règles avec les usagers.

**Pour rédiger la SLN**, l’étudiant peut demander à l’IA d’organiser ses textes, ses explications orales, ses croquis ou ses photos. Le professeur précise la forme attendue. L’étudiant vérifie, corrige et valide ce qu’il remet.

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

> **Deux salles pour deux groupes**
>
> Deux groupes demandent la salle de 25 places au même horaire. Le groupe de 8 personnes a fait sa demande avant le groupe de 20. Une salle de 10 places est libre. Chaque groupe doit rester réuni.
>
> Quelle règle proposeriez-vous pour accueillir tout le monde ? Fonctionne-t-elle encore si le premier groupe passe de 8 à 12 personnes ?

À mes yeux, la note d’un projet devrait aussi tenir compte de cette capacité à reconnaître les limites de sa propre solution et à la faire évoluer.

## Pourquoi tenir une SLN à jour en entreprise ?

Imaginons que l’école achète une deuxième caméra. Faut-il encore faire attendre les deux groupes jusqu’au vendredi midi pour confirmer leur réservation ?

En entreprise, je vois ce qui arrive quand on laisse l’IA improviser sur une méthode scientifique ou sur les règles d’un service. Le jour où il faut modifier une règle, on peine à retrouver comment elle s’applique et pourquoi on l’a choisie. Même avec l’aide de l’IA, une évolution en apparence simple peut devenir très compliquée. On risque aussi d’utiliser le service à contresens.

J’ai lu sur LinkedIn une expression qui décrit bien ce risque : la **dette d’intention**.

Pour éviter de l’accumuler, on peut prendre dès ses études le réflexe de tenir une SLN à jour. La personne qui reprendra le projet de Léa y retrouvera la raison de l’attente : laisser aux groupes qui ont un cours obligatoire le temps de se manifester. Avec deux caméras, elle pourra alors poser une question plus précise. Peut-on confirmer un premier prêt tout de suite et garder la seconde caméra disponible jusqu’au vendredi midi ?

## Pour aller plus loin

- [Ouvrir la présentation PowerPoint](https://docs.google.com/presentation/d/1RYpPKjytrFN3rHOvs6_PaeOnozB18Zn4/edit)
- [Lire la présentation en PDF](https://drive.google.com/file/d/1MkBSh8QToGVf2eMGutuRF_ut6VJprP1y/view)
- [Voir la fiche A4 de Léa, un exemple de SLN pour le prêt de la caméra](https://drive.google.com/file/d/1qACW32mEfljHdMYHuR3d50osRsP_S7zu/view)
