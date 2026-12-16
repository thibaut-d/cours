# Seconde relecture de lisibilité — lot 3 (LLMOps)

Date : 2026-12-17. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md).
Plan : [relecture de lisibilité du supérieur](../superpowers/plans/2026-12-17-relecture-lisibilite-superieur.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur.
Chaque correction est faite dans `lecon.yaml` et reportée dans `lecon.en.yaml`. Les corrections de la première
passe ([lot C](2026-12-15-lot-c.md)) ne sont pas refaites.

Leçons relues, dans `contenu/superieur/data-sciences/` :

1. `diagnostiquer-un-assistant-rag`
2. `retrouver-la-version-d-une-decision`
3. `evaluer-un-assistant-aux-reponses-variables`

---

## 1. Diagnostiquer un assistant RAG

### Ce qui tient

- Calculs refaits, tous justes : rappel à 3 de 0/1 puis 1/1, et 1/2 avec deux passages attendus ; précision à 3
  de 1/3 ; une affirmation étayée sur deux ; budget de 120 − 100 = 20 tokens, soit 40 tokens de P2 coupés sur
  60 ; 2/10 puis 9/10 réponses bleues ; six cas de non-régression (2 + 2 + 1 + 1) et 5/6 ≈ 83 %.
- Le fil A, B, C, D mène bien à quatre étapes différentes, et la dernière carte répond à la question de
  l'introduction (quand rouvrir les écritures).

### Défauts corrigés, du plus gênant au moins gênant

1. **« Équipe » a deux sens, et la file change de nom.** « P1 envoie le ticket à l'équipe grise » alors que la
   carte précédente parle de « file grise » ; « l'équipe fixe deux conditions » désigne ensuite les personnes
   qui exploitent l'assistant. Le lecteur doit deviner à chaque fois de quel groupe il s'agit. Correction :
   « file grise » et « file bleue » pour les destinations, « l'équipe bleue » pour les techniciens qui traitent
   le doublon, « l'équipe de l'assistant » pour les personnes qui mènent l'enquête et fixent les conditions.
   En anglais : *grey queue*, *blue team*, *assistant team*.
2. **« Essai » désigne deux choses.** A et B sont « deux essais du même assistant », C et D aussi, puis
   « dix essais avec P1 » et « les deux essais » (ancienne et nouvelle consigne) désignent des répétitions.
   Correction : A, B, C et D deviennent des **exécutions** (« une troisième exécution, C », « une quatrième
   exécution, D », « dans chaque exécution »). « Essai » reste réservé aux répétitions. L'anglais disait déjà
   *runs* pour A et B ; *trial C* et *fourth trial, D* deviennent *third run* et *fourth run*.
3. **La consigne est examinée avant d'être présentée, sous trois noms.** Au chapitre 3 : « Il reste à examiner
   la consigne. » Le mot n'était défini que dans un complément replié. Le chapitre 4 dit ensuite « les
   instructions », et le complément du budget aussi. Correction : « la consigne, le texte d'instructions envoyé
   au modèle avec le contexte » à la première occurrence visible, puis « la consigne » partout. Dans le même
   esprit, « le générateur » (rejeu contrôlé) devient « le modèle », et « l'assembleur » devient
   « l'application », qui assemble le contexte depuis le chapitre 1.
4. **La question d'ouverture n'était tranchée qu'au dernier chapitre.** « Ont-ils échoué au même endroit ? »
   La carte « fidélité au contexte » montre la réponse sans la dire. Ajout : « A et B n'ont donc pas échoué au
   même endroit. A a échoué à la sélection, B entre le contexte et la réponse. »
5. **L'enjeu de l'introduction suppose un fait non dit.** « Quand on peut de nouveau confier cet enregistrement
   à l'assistant » : rien n'indiquait qu'il lui avait été retiré. Ce fait n'arrivait qu'au chapitre 5. Ajout
   dans l'introduction : « Après une erreur de destination, cet enregistrement automatique est suspendu. »
6. **Deux mots-clés sans définition visible.** « Passage de référence » n'était défini que par l'image
   (« June reference = P2 ») ; « fidélité » seulement par le complément. Ajouts : « Le passage de référence est
   celui qui fait autorité pour la demande. Le 12 juin, c'est P2. » et « Une réponse est fidèle quand chacune
   de ses affirmations est appuyée par le contexte reçu. »
7. **« Une ancienne consigne » : laquelle ?** La carte « consigne de génération » ne disait pas que B tournait
   avec cette consigne. Correction : « B tournait avec une ancienne consigne, qui donne « file grise » comme
   exemple par défaut. » Cela ne tranche pas la question de la première passe sur A (voir plus bas).
8. **« Registre » employé sans définition.** Correction : « un registre de test vide, une copie de la base des
   tickets » (l'anglais disait déjà *test database*).
9. **« Le moteur » apparaît sans être nommé.** Correction : « le moteur de recherche », comme en anglais.

### Points pour l'auteur

- **A et B utilisent-ils la même consigne ?** La question de la première passe reste ouverte. Si A tournait
  aussi avec l'ancienne consigne, son rejeu (9 bleues sur 10 avec P2) affaiblit l'hypothèse de la consigne pour
  B. La correction 7 attribue l'ancienne consigne à B seulement, sans rien dire de A.
- **Pourquoi P2 arrive-t-elle quatrième dans A et première dans B ?** Même assistant, même question du 12 juin.
  Le cours ne dit pas ce qui diffère entre les deux exécutions (index, date de l'exécution, réglage du
  classement). Un lecteur attentif le remarquera. Une phrase suffirait si l'auteur précise le scénario.
- **Que répond C ?** La carte « budget de contexte » ne dit pas si C répond gris. C'est sans doute implicite.

### Images à signaler

- `divergence.webp` : la ligne A indique « ranking » ; le texte situe la première perte à la sélection des trois
  premiers passages (coupure k = 3). Écart mineur, pas de correction demandée. La colonne « case » correspond
  aux « exécutions » du texte.

---

## 2. Retrouver la version qui a produit une décision

### Ce qui tient

- 0,62 < 0,70 donne « passe » ; 0,62 ≥ 0,55 donne « inspection » ; 0,55 exactement déclenche l'inspection.
  204 ÷ 255 = 0,80 et 204 ÷ 200 = 1,02. Calculs justes.
- Les trois enquêtes (Q1/Q2, T7, T8) répondent chacune à la question de l'introduction, et la dernière carte
  dit honnêtement que T8 reste indéterminé.

### Défauts corrigés, du plus gênant au moins gênant

1. **Les seuils 0,70 et 0,55 surgissent sans être attribués.** « Pour Q1, 0,62 est inférieur à 0,70 » : seul
   le schéma disait que 0,70 était le seuil de L1. Ajout : « L1 fixe ce seuil à 0,70, L2 à 0,55. »
2. **La carte sur le Hub ne dit pas ce qu'elle a à voir avec W8.** « Sur le Hub Hugging Face, un commit
   identifie… » : le lien avec les poids n'était que dans le complément. Ajout : « Les poids peuvent être
   stockés sur le Hub Hugging Face. »
3. **Le lecteur ne sait pas pourquoi remonter à l'entraînement.** La question du chapitre (les poids ont-ils
   changé ?) est déjà tranchée par le manifeste. Ajout en tête de « filiation des données » : « Le manifeste
   montre que W8 n'a pas changé. Pour comprendre ce que W8 a appris, remonte plus loin. »
4. **C1 et C2 employés avant d'être présentés.** Ajout : « C1 précède la nouvelle édition du manuel, C2 la
   contient. »
5. **« Générateur G4 » à côté de « modèle de consigne ».** Le mot « modèle » sert déjà au gabarit S3 ; le
   lecteur ne sait pas ce qu'est G4. Ajout : « G4, le modèle de langue qui rédige les réponses ».
6. **Le contrat K1 n'est défini que dans le complément.** Ajout : « Son contrat fixe les champs acceptés et leur
   sens. »
7. **T8 : « Deux versions auraient pu donner ce texte. »** Le lecteur ne voit pas d'où viennent ces deux
   versions. Ajout : « Ce nom ne dit pas quel commit main désignait au moment de T8. » Le lien avec la carte
   « révision immuable » devient visible.
8. **« L'équipe bleue » dans l'introduction du chapitre 3**, alors que la phrase suivante dit « file grise ».
   Correction : « la file bleue » (anglais : *blue queue*).
9. **« Livraison » définie après son premier emploi.** La définition passe en tête de la phrase.
10. **Petits renvois flous.** « Le registre » (question du chapitre 3) devient « le ticket enregistré » ; « Le
    responsable » du chapitre 4, qui n'avait pas été présenté, devient « le responsable du service ».

### Points pour l'auteur

Aucun.

### Images à signaler

Aucune. `corpus.webp` reprend C1, C2, I1 et les deux règles comme le texte.

---

## 3. Évaluer un assistant aux réponses variables

### Ce qui tient

- Matrice 11 + 1 = 12 et 2 + 6 = 8 ; accord 17/20 = 85 % ; fausses acceptations 2/8 = 25 % et 2/13 ≈ 15 % ;
  trois désaccords (20 − 17). Essais : 3 + 2 + 1 = 6/9, 3/3 scénarios réussis au moins une fois, 1/3 à chaque
  fois. Le 16 juin 2026 est un mardi, le 18 un jeudi.
- La règle de mise en service est fixée avant les essais, et la décision finale y répond.

### Défauts corrigés, du plus gênant au moins gênant

1. **L'outil et le registre arrivent sans présentation.** « L'outil reçoit une date » : le lecteur ne sait pas
   qu'un outil modifie les réservations. Ajout dans l'introduction du chapitre 1 : « l'assistant passe par un
   outil qui modifie le registre des réservations ».
2. **Le « reçu » n'est jamais défini**, alors que toute la grille repose sur lui. Ajout : « Le reçu est ce que le
   registre renvoie après l'opération, avec le jour et le statut. »
3. **« Aucun frais fictif » est ambigu** dans une agence elle-même fictive : le lecteur peut comprendre « frais
   du scénario ». Le sens est « frais inventés » (le schéma dit *invented fee*). Correction : « si le message
   n'invente pas de frais », aussi dans l'`alt` de `grille.webp`. L'anglais disait déjà *invented fee*.
4. **Le jeu réservé n'est jamais nommé dans le texte visible.** « Fais annoter les 20 réponses réservées »
   suppose un lot déjà présenté. Correction : « Garde à part 20 autres réponses, le jeu réservé. Fais-les
   annoter par des humains avec la grille figée. » Les compléments disent désormais « jeu réservé » au lieu de
   « lot réservé ».
5. **Les scénarios sont rejoués avant d'être annoncés.** « Rejoue trois fois chaque scénario » précédait la
   description de A, B et C. Ajout : « Trois scénarios, A, B et C, testent le même déplacement. »
6. **Les trois désaccords arrivent sans annonce.** Ajout en tête de « analyse des désaccords » : « Relis les
   trois désaccords avec le reçu. »
7. **« L'agence » et « l'équipe » pour le même décideur.** Le texte visible dit « L'agence tranche », le
   complément « L'équipe décide », l'`alt` de `decision.webp` « L'équipe garde ». Correction : « l'agence »
   partout.

### Points pour l'auteur

- **Pourquoi B échoue-t-il au troisième essai ?** Le schéma `repetitions.webp` le montre en échec, et le calcul
  6/9 en dépend. Le cours n'explique que les échecs de C (doublons). Un lecteur se demandera si l'échec de B
  bloque aussi la mise en service. Il faudrait une phrase sur sa cause (date, message refusé ?), à fixer par
  l'auteur.

### Images à signaler

Aucune.

---

## Vérification

`pnpm valider` : 0 erreur. Les avertissements de ces trois leçons sont identiques avant et après la relecture
(longueur de titres seulement). Les six fichiers YAML ont été relus par un analyseur YAML.

## Vérification indépendante

Relecture des six fichiers modifiés par un second agent, diff par diff.

### Confirmé

- Calculs repris et justes dans les trois leçons (rappel, budget 120 − 100 = 20 tokens, 5/6 ≈ 83 % ;
  seuils 0,70 et 0,55 ; matrice 17/20, 2/8, 2/13, trois désaccords, 6/9).
- *Diagnostiquer* : A, B, C et D sont des « exécutions » (*runs*) partout, y compris le résumé, les questions et
  l'`alt` de `divergence.webp` ; « essai » ne désigne plus que des répétitions (dix essais, les deux essais de
  la consigne). « File grise/bleue » pour les destinations, « l'équipe bleue » pour les techniciens (une file
  est définie au chapitre 1 comme la liste des tickets confiés à une équipe), « l'équipe de l'assistant » pour
  les enquêteurs : aucun emploi restant ambigu. Libellés anglais des schémas (*case*, *trial*) compatibles.
- *Retrouver* : plus aucune « équipe bleue » ; les ajouts (seuils, C1/C2, G4, contrat K1, T8) sont exacts et
  présentés avant usage.
- *Évaluer* : « l'agence » désigne partout l'entreprise qui exploite l'assistant, la même que l'« agence
  fictive » de l'introduction ; « jeu réservé » (*held-out set*) employé partout ; « lot de développement »
  garde son nom.
- Français et anglais alignés ; aucune image, aucun statut, aucun slug touché.

### Corrigé

1. *Diagnostiquer*, complément de « consigne de génération » : « la nouvelle instruction » restait ; devient
   « la nouvelle consigne », comme le reste de la leçon.
2. *Diagnostiquer*, `alt` anglais de `contexte.webp` : *the blue-queue instruction* (confusable avec
   *instruction* = consigne) devient *the blue-queue sentence*, comme le français (« la phrase sur la file
   bleue »).
3. *Retrouver*, introduction du chapitre 3 : « les remplacements relevaient déjà de la file bleue » sonnait
   faux (une file ne prend pas de responsabilité) ; devient « les tickets de remplacement allaient déjà dans
   la file bleue ». Anglais : *Replacement tickets were already going to the blue queue*.

`pnpm valider` après ces corrections : 0 erreur ; sur ces trois leçons, seuls les anciens avertissements de
longueur de titre.
