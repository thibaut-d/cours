# Seconde relecture de lisibilité — lot 4 (LLMOps)

Date : 2026-12-17. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur.
Chaque correction est faite dans `lecon.yaml` et reportée dans `lecon.en.yaml` (mêmes cartes, même niveau de
détail). Les corrections de la première passe ([lot C](2026-12-15-lot-c.md)) ne sont pas reprises.

Leçons relues, dans `contenu/superieur/data-sciences/` :

1. `servir-et-dimensionner-avec-hugging-face` (ordre 39)
2. `deployer-observer-et-revenir-en-arriere` (ordre 40)
3. `maintenir-systeme-llm` (ordre 43)

Contrôle : `pnpm valider` affiche 0 erreur sur tout le dépôt. Pour ces trois leçons, le seul avertissement est
l'ancien « Titre : 7 mots » de `servir-et-dimensionner-avec-hugging-face/lecon.en.yaml`.

---

## 1. Servir et dimensionner avec Hugging Face

### Ce qui tient

- Calculs refaits, tous justes. Lot : 1 h + 10 min + 2 400 ÷ 24 = 100 min, fin à 2 h 50. À 20 par minute, fin
  à 3 h 10. Profil : 80 + 20 = 100 tickets. Répliques : 6 ÷ 4 = 1,5, arrondi à 2, et (6 − 4) × 60 = 120.
  Débit : 40 ÷ 2 = 20 tokens/s, 4 000 ÷ 100 = 40 tokens/s. p95 : au plus 94 à l'heure sur A. Coûts :
  4,50 ÷ 75 = 0,060 €, 5,40 ÷ 96 = 0,05625 €, 10,80 ÷ 96 = 0,1125 €. Croisement : 100 − 5 − 4 = 91.
- La question d'ouverture (« Choisis comment servir le même modèle pour ces deux usages ») est tranchée à la
  carte « choix de capacité » : B en journée, Jobs la nuit.
- La leçon sépare bien le délai avant le premier texte, le débit et le coût par résumé utilisable.

### Défauts corrigés, du plus gênant au moins gênant

1. **On ne sait pas pourquoi lire la carte « révision du Hub », ni pourquoi garder R1.** La carte commence par
   « Un commit identifie une version figée des fichiers dans un dépôt du Hub ». Le Hub n'est pas présenté et le
   lien avec le choix d'un service n'est pas dit. Puis « Conserve … l'identifiant complet du commit R1 » :
   le lecteur doit deviner que ses essais de lundi utilisent R1 (seule la question finale le dit). Correction :
   « Pour comparer des services, il faut savoir quels fichiers du modèle chacun exécute. Ils sont rangés dans
   un dépôt du Hub, la plateforme de Hugging Face qui héberge les modèles. » et « Tes essais de lundi
   utilisent R1. »
2. **Le service A change de nom.** La carte s'appelle « API fournisseur », mais l'introduction du chapitre 3
   dit « A, une route fournisseur », et l'`alt` de `api.webp` « cette route ». Le lecteur peut croire à un
   troisième objet. Correction : « A, l'API fournisseur » ; « cette API » dans l'`alt`.
3. **« p95 » employé sans être défini dans le texte visible.** La carte « choix de capacité » écrit « son p95
   vaut 1,8 s ». La notation n'apparaissait que dans des compléments repliés. Correction, carte « 95e
   centile » : « la 95e valeur, appelée 95e centile ou p95, est 1,8 s ».
4. **Le démarrage à froid n'est expliqué que dans le complément replié.** La question « garder une copie du
   modèle chargée entre les appels » et la carte « temps inactif » en dépendent. Ajout d'une phrase à la carte
   « point de terminaison dédié » : « Sans réplique prête, la demande suivante attend le chargement du modèle.
   C'est un démarrage à froid. »
5. **La raison de garder la machine de nuit allumée arrive au chapitre 4.** « Garde le programme en marche
   pour contrôler les résultats » : le lecteur ne sait pas pourquoi. La cause (dix minutes de redémarrage)
   n'est donnée que dans la carte « choix de capacité ». Correction : « Garde la machine active … Un
   redémarrage consommerait les dix minutes restantes. » Le texte dit aussi que Jobs « exécute [le
   programme] sur une machine distante », car « la machine distante » surgissait sans antécédent.
6. **« prêts entre 1 h et 3 h » est ambigu.** On peut comprendre que les résumés doivent être livrés dans
   cette plage. Le calcul suppose un départ à 1 h et une échéance à 3 h. Correction : « le traitement des
   2 400 tickets commence à 1 h, et le dernier résumé doit être prêt à 3 h » (phrase et `alt`).
7. **« les cinq retards possibles » renvoie à un fait resté implicite.** Correction : « Les cinq délais
   au-delà du rang 95 peuvent dépasser 2 s. S'ils touchent tous cette pointe, seuls 15 sur 20 sont à
   l'heure. » La même carte rappelle que B est « le point de terminaison dédié », pour trancher la question
   d'ouverture avec le nom de l'offre.
8. **Le chiffre de 6 arrivées par seconde tombe sans origine.** « une future période à 6 arrivées par
   seconde » devient « Si le trafic montait un jour à 6 arrivées par seconde ». Le lecteur comprend que c'est
   une hypothèse, pas une mesure.
9. **La raison de la pointe de 20 demandes manquait dans la carte.** Elle n'était que dans l'`alt`. Ajout :
   « Cette pointe peut créer une file d'attente. »
10. **« l'équipe » apparaît sans avoir été présentée, et « reprendre des archives » reste vague.**
    Introduction du chapitre 1 : « pour résumer les tickets archivés. Ton équipe exploite ce modèle. »

### Points pour l'auteur

- L'échéance de 3 h n'a pas de raison visible (qui lit les résumés de nuit, et quand ?). Un fait du cas,
  par exemple l'arrivée de l'équipe du matin, rendrait l'enjeu concret. Je ne l'ai pas inventé.
- La réponse de 41 tokens (cartes « délai avant le premier token » et « débit de sortie ») n'est rattachée
  ni à A ni à B. Cela ne gêne pas le calcul. Préciser le service rendrait le lien avec le p95 plus net.

### Images à signaler

Aucune. `revision.webp` (main → R2, R1 épinglé) correspond au texte corrigé.

---

## 2. Déployer, observer et revenir en arrière

### Ce qui tient

- Calculs refaits, tous justes : 9/450 = 2 %, 5/50 = 10 %, écart de 8 points au-delà de 5 ; 14/500 = 2,8 %
  sous 3 %, moyenne simple 6 % ; 450/50 = 9 ; 49 + 2 = 51 ordres pour 50 demandes ; 10/500 = 2 % et
  12/500 = 2,4 %.
- Le résumé (« faut-il arrêter la nouvelle version ? ») et la question du chapitre 1 (« Faut-il lui confier
  tout le trafic ? ») sont tranchés : arrêt à 10 h 10, retour à A, nouveau pilote limité pour B corrigée.
- La leçon distingue bien la clôture opérationnelle du verdict métier différé.

### Défauts corrigés, du plus gênant au moins gênant

1. **« Renvoi » désigne deux mécanismes différents.** B modifie « la façon de renvoyer un appel à l'outil ».
   Mais la carte « déploiement canari » parle du client qui renvoie la demande, et la carte « rapprochement »
   dit « B a déjà renvoyé la demande ». Le lecteur ne sait pas qui renvoie quoi. Or le doublon de R17 vient
   justement du renvoi de l'appel à l'outil par B. Corrections : « Si l'application du technicien renvoie R17
   pendant le pilote, ce renvoi va aussi vers B » (canari, complément et question) ; « B a déjà renvoyé son
   appel à l'outil » (rapprochement).
2. **« client » a trois sens.** Le programme qui envoie la demande, la personne qui attend (« si le client
   attend plus de deux secondes », « protéger les clients ») et le « client de l'outil » dans la livraison.
   Corrections : « le technicien attend », « protéger les techniciens », « l'appelant n'a pas reçu la
   confirmation », et « le code qui appelle l'outil ».
3. **Le registre et la livraison apparaissent sans présentation.** « simule la création dans un registre
   isolé » est la première mention du registre. Ajout dans l'introduction du chapitre 1 : « L'outil qui crée
   les ordres les inscrit dans le registre de l'atelier. » Pour le retour arrière, « la livraison A archivée »
   devient « Dirige les nouvelles demandes vers A. Sa livraison archivée réunit … ».
4. **« doublon » et « promouvoir » ne sont pas définis.** Ils portent la règle d'arrêt et le titre du
   chapitre 2. Ajout à l'introduction du chapitre 2 : « un doublon, un deuxième ordre ouvert pour la même
   demande. Promouvoir B, c'est lui confier tout le trafic. »
5. **« la même clé de demande » introduit un nouveau nom pour l'identifiant.** Le texte visible disait partout
   « identifiant de demande ». Correction : « avec le même identifiant de demande ». Le complément replié
   garde « clé » au sens technique.
6. **Un troisième « technicien ».** Dans la carte « trafic miroir », « Un technicien peut comparer les deux
   propositions » : on ne sait pas si c'est le demandeur. Correction : « On peut comparer ».
7. **L'introduction du chapitre 1 commençait par l'exemple avant le système.** R17 et l'ordre de travail
   arrivaient avant l'assistant qui les traite. Les phrases sont remises dans l'ordre : l'atelier et son
   assistant, l'ordre de travail, le registre, puis R17 comme exemple.
8. **Anglais seulement : « team » a deux sens.** « select the right team » (les équipes d'intervention) et
   « The team must protect new requests » (les personnes qui déploient). Corrections : « You must protect »,
   « you would need to extend ».

### Points pour l'auteur

- La règle d'arrêt prévoit « un doublon confirmé impose un arrêt immédiat ». Le doublon de R17 existe avant
  10 h 10, mais on ne le découvre qu'au rapprochement de 10 h 12. Un lecteur attentif peut demander pourquoi
  la règle n'a pas joué plus tôt. La réponse probable : personne ne rapprochait le registre en continu
  pendant le pilote. Une phrase de l'auteur suffirait à le dire et à en tirer la leçon.

### Images à signaler

Aucune. `canari.webp` (« first call », « retry ») illustre bien le renvoi de l'application, désormais nommé
dans le texte.

---

## 3. Maintenir un système LLM en production

### Ce qui tient

- Calculs refaits, tous justes : 1 × 1 + 0 × 0 = 1 et 0 × 1 + 1 × 0 = 0 ; 120 − 1 + 1 = 120 ;
  3 × 2 × 2 = 12 ; 31 + 1 + 6 + 2 = 40, 32/40 = 80 %, 37/40 = 92,5 %, gain net 6 − 1 = 5 ; variante
  31 + 4 = 35 < 36 ; 9/450 = 2 %, 4/50 = 8 %, 4 > 2.
- La question du résumé (la consigne retirée qui revient) est tranchée au chapitre 3 : la copie en cache.
  Celle de l'introduction est tranchée à la fin : pilote arrêté, E1 et I1 gardés.

### Défauts corrigés, du plus gênant au moins gênant

1. **« équipe » désigne à la fois les personnes qui maintiennent l'assistant et les équipes Ouest et Est.**
   « L'équipe copie les 120 passages » côtoie « l'équipe Ouest perd son accès ». Dans « Ici, l'équipe retire
   les copies concernées », on peut lire Ouest. Correction, comme dans la leçon 42 : « l'équipe de
   l'assistant » pour les personnes qui maintiennent le service ; « l'atelier tolère » pour la règle du
   pilote. En anglais, « the assistant team ».
2. **Pronom ambigu dans la question d'ouverture.** « L'équipe prépare justement un changement du moteur de
   recherche. Peut-elle le mettre en service ? » : « elle » peut renvoyer à la technicienne de la phrase
   précédente. Correction : « Peut-on mettre ce nouveau moteur en service ? »
3. **L'assistant et ses ordres de travail ne sont jamais présentés.** La leçon exige ensuite « aucun ordre
   créé » et un pilote qui « ne peut créer aucun ordre de travail ». Ajout à l'introduction : « L'assistant
   de l'atelier répond à partir de ce manuel et peut ouvrir un ordre de travail, la fiche qui déclenche une
   intervention. » L'introduction dit aussi que la technicienne est de l'équipe Ouest, ce que le chapitre 3
   supposait.
4. **« la garantie » surgit sans antécédent.** « L'ancien moteur privilégie parfois la garantie. »
   Correction : « place parfois en tête le passage sur la garantie ».
5. **Le « moteur » de l'introduction devient « encodeur » sans transition.** Carte « couple encodeur et
   index » : « Changer de moteur, c'est ici remplacer l'ancien encodeur E1, qui a produit l'index I1. »
6. **On ne sait pas pourquoi la carte « instantané » parle de Q et de S.** Ajout : « La copie de 9 h ignore
   ces deux changements. » La carte répond ainsi au titre du chapitre (« Que manque-t-il à la copie ? »).
7. **Les entrées du journal changent de nom.** La carte dit « changement 43 », les questions et le retour
   arrière disent « événement 43 ». Correction : « Le journal numérote les changements, appelés aussi
   événements. »
8. **Les trois cas des 12 contrôles se lisaient mal.** « Ouest demande Q. … R existe toujours. … Est y a
   encore accès. » Le lecteur doit reconstituer les trois cas. Correction : « Premier cas, Ouest pose la
   question sur le nettoyage … Deuxième cas, Ouest demande R … Troisième cas, Est demande R et l'obtient. »
   Les lignes du schéma `essais.webp` suivent maintenant le texte.
9. **« ticket » et « cache de test » sont des objets non présentés.** « retire le nom et le texte du ticket »
   devient « le nom de la technicienne et le texte de sa demande ». « En vidant le cache de test » devient
   « Dans une copie de test du service, en vidant le cache ».

### Points pour l'auteur

- Dernier complément : « L'équipe chargée de la plateforme devra savoir … ». S'agit-il de l'équipe de
  l'assistant ou d'une autre équipe (celle de la leçon sur la gouvernance MLOps) ? Je n'ai pas tranché.

### Images à signaler

Aucune. `essais.webp` (West / Q, West / R, East / R ; empty, saved) correspond au texte corrigé.

---

## Bilan

27 défauts corrigés : 10 dans `servir-et-dimensionner-avec-hugging-face`, 8 dans
`deployer-observer-et-revenir-en-arriere` (dont un propre à l'anglais) et 9 dans `maintenir-systeme-llm`.
Quatre points restent à trancher par l'auteur. Aucune image à refaire.

---

## Vérification

Relecture indépendante des 27 corrections, sur le `git diff` des six fichiers.

### Confirmé

- **Calculs** refaits sur les passages touchés : 2 400 ÷ 24 = 100 min, fin à 2 h 50, dix minutes de marge ;
  6 ÷ 4 = 1,5 arrondi à 2 ; cinq délais au-delà du rang 95, donc 15 sur 20 au pire dans la pointe ;
  49 + 2 = 51 ordres ; 3 × 2 × 2 = 12 contrôles.
- **Définitions ajoutées exactes** : p95 au sens du rang entier supérieur (95e valeur sur 100 triées),
  cohérent avec le complément ; démarrage à froid (sans réplique prête, la demande attend le chargement du
  modèle), cohérent avec le schéma `dedie.webp` et la carte « temps inactif » ; Hub présenté comme la
  plateforme de Hugging Face qui héberge les modèles.
- **Renommages appliqués partout**, questions comprises : « API fournisseur » (plus aucune « route »
  dans le texte, seuls restent des libellés anglais d'images) ; « identifiant de demande » dans le texte
  visible, « clé » seulement dans le complément technique ; « renvoi » réservé à l'application du technicien
  (canari, complément, question) et à l'appel de B à l'outil (rapprochement) ; « client » remplacé par
  technicien, appelant ou code qui appelle l'outil ; « l'équipe de l'assistant » pour les personnes qui
  maintiennent le service, « l'atelier tolère » dans le pilote.
- Français et anglais alignés ; aucune image, aucun statut, aucun slug modifiés.
- `pnpm valider` : 0 erreur ; sur ces leçons, seul l'ancien avertissement « Titre : 7 mots ».

### Corrigé

1. `deployer-observer-et-revenir-en-arriere/lecon.en.yaml`, introduction du chapitre 1 : « how the
   application retries a call to the tool » devient « how it retries ». « The application » pouvait se
   confondre avec l'application du technicien, désormais nommée dans le canari.
2. Même leçon, français, carte « rapprochement du registre » : « au lieu de renvoyer le numéro d'O81 »
   devient « au lieu de rendre le numéro d'O81 », pour garder « renvoyer » au seul sens de renvoi d'un appel.
3. Même leçon, anglais, carte « rollback » et son `alt` : « the model, instruction and the code » devient
   « the model, the instruction and the code ».
4. Lignes YAML très longues laissées par la relecture, remises à la largeur du fichier (sans changer le
   texte) : cartes « révision du Hub » et « traitement par lot » (servir), introduction du chapitre 1
   (déployer), carte des douze contrôles en français et en anglais (maintenir).

### Remarque non corrigée

- Dans `servir-et-dimensionner-avec-hugging-face`, le complément replié de la carte « nombre de
  répliques » emploie encore « p95 » avant la carte « 95e centile » qui le définit. Le texte visible est
  dans le bon ordre ; je n'ai pas réécrit le complément.
