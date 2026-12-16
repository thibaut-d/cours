# Seconde relecture de lisibilité — lot 5, études de cas LLM

Date : 2026-12-17. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md).
Plan : [relecture de lisibilité du supérieur](../superpowers/plans/2026-12-17-relecture-lisibilite-superieur.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur. Chaque leçon a été lue
comme par un étudiant qui la découvre, avec les prérequis annoncés. Les corrections sont faites dans
`lecon.yaml` et reportées dans `lecon.en.yaml`. Les corrections de la première passe
([lot D](2026-12-15-lot-d.md)) ne sont pas refaites.

Leçons (ordres 20 à 26, dans `contenu/superieur/data-sciences/`) : `integrer-un-llm`, `retrouver-la-preuve`,
`integrer-des-outils`, `prouver-le-retablissement-du-service`, `engager-deux-equipes-sur-un-service`,
`evaluer-un-agent-avant-deploiement`, `evaluer-la-fiabilite-des-ecritures-d-un-agent`.

Après correction, `pnpm valider` ne signale aucune erreur et aucun avertissement nouveau dans ces sept leçons
(sortie identique à celle d’avant les changements pour ces dossiers).

---

## 1. Intégrer un LLM à une application (`integrer-un-llm`)

### Ce qui tient

- Calculs refaits : schéma 3/3 pour V1 et V2 sur A–C, exactitude 2/3 puis 3/3 ; sur six demandes, conformité
  4/6, exactitude 3/6 (A, C, D) puis 4/6 ; trois brouillons ; échéance 5 − 2 − 1 = 2 s.
- Le fil M7 → appel → contrat → statut → registre → idempotence se suit bien. Le cas D (extraction exacte,
  machine absente du registre) est un très bon exemple.

### Défauts corrigés, du plus gênant au moins gênant

1. **V1 et V2 arrivaient sans être annoncées.** L’introduction disait « L’étude compare six demandes et deux
   versions » ; les noms V1 et V2 surgissaient au chapitre 3. **Correction** : « L’étude compare deux versions
   du service, V1 et V2, sur les six mêmes demandes. » (Ce qui distingue V1 de V2 reste à préciser : voir les
   points pour l’auteur.)
2. **E et F échouaient sans prévenir.** E et F sont des messages ordinaires dans la liste. Au chapitre 2, « Pour
   E, incomplete » obligeait à deviner que l’échec était simulé. **Ajout** dans l’introduction : « E et F
   simulent deux échecs du modèle : la réponse à E est interrompue, celle à F est un refus. »
3. **Deux taux se contredisaient sur la carte « exactitude de bout en bout ».** La première phrase disait que
   le taux « représente ce que le service livre aux opérateurs » ; la dernière annonçait un « taux de livraison »
   de 3 sur 6, alors que l’exactitude vaut 4/6. Le lecteur ne savait plus quel chiffre était l’exactitude.
   **Correction** : le taux « mesure ce que le modèle fournit vraiment, échecs compris » ; les brouillons sont
   « proposés à l’opérateur » ; « D est exacte mais attend une vérification du parc » ; « Le service livre donc
   3 brouillons pour 6 demandes ».
4. **La question d’ouverture (« décider si les résultats méritent un pilote ») n’était pas tranchée.** La carte
   « pilote en parallèle » donnait la méthode sans conclusion. **Ajout** : « V2 fait mieux que V1, mais six
   messages ne suffisent pas pour conclure. Le rejeu justifie un pilote, pas encore l’écriture automatique. »
5. **« Dans instructions »** : le lecteur devait deviner qu’il s’agit d’un champ de la requête. **Correction** :
   « Dans le champ instructions ».
6. **« Le registre de l’atelier »** (complément de « file de relecture ») : partout ailleurs, « le registre du
   site ». **Correction** : « registre du site » (l’anglais disait déjà *site registry*).

### Points pour l’auteur

- **Qu’est-ce qui distingue V1 de V2 ?** La leçon ne le dit nulle part, même dans les versions antérieures du
  fichier. On lit seulement que « la seconde version gère le témoignage indirect ». Or la consigne du chapitre 1
  contient déjà la règle « constatés par l’auteur… renvoie null ». Un lecteur peut donc croire que V1 l’avait
  aussi. Une phrase suffirait (par exemple « V2 ajoute à la consigne la règle sur les défauts rapportés »), si
  c’est bien la différence.

### Images à signaler

Aucune. `18.webp` (« exact 3/6 → 4/6 ») concorde avec le texte corrigé.

---

## 2. Retrouver la preuve utile (`retrouver-la-preuve`)

### Ce qui tient

- RRF : 1/62 + 1/64 ≈ 0,03175 et 1/61 ≈ 0,01639. Mesure par étape : 1/3 et 3/5, 2/3 et 4/5, 3/3 et 5/5,
  conformes au détail des cinq demandes autorisées et à `13.webp`.
- La séparation recherche / sélection du contexte / lecture / contrôle de citation est claire, et la trace de
  midi montre bien où D disparaît.

### Défauts corrigés, du plus gênant au moins gênant

1. **Les six demandes du bilan n’étaient présentées que dans un complément replié.** La carte « mesure par
   étape » parle de « trois demandes avec une réception vérifiable » et de « cinq demandes autorisées » sans
   que le lecteur sache lesquelles. **Ajout** dans l’introduction du chapitre 3 : la demande de midi (standard)
   et sa reformulation (paraphrase) attendent 09:47 ; les autres portent sur un autre colis (other), une
   question posée trop tôt (early), une référence absente (missing) et un autre site (denied).
2. **« Catalogue » n’était jamais défini.** La carte « recherche par catalogue » parlait seulement du registre ;
   le complément et les cartes suivantes disaient ensuite « le catalogue ». **Ajout** : « Cette recherche par
   clés, sans passer par les mots, s’appelle ici le catalogue. »
3. **Le lecteur témoin n’était pas rattaché à la « règle reproductible » de l’introduction.** **Correction** :
   « Le lecteur témoin est la règle reproductible annoncée au début. »
4. **« Un agent doit corriger »** (décision de pilote) : dans une série sur les agents LLM, le mot désignait ici
   une personne du support. **Correction** : « celles que le support doit corriger ».

### Points pour l’auteur

- Question CR-27 (maintenue de la première passe) : la signature à 17:20 et le dépôt à 09:12 tombent-ils le
  même jour ?

### Images à signaler

- `13.webp` nomme la troisième ligne « register · k = 2 », alors que le texte dit « catalogue ». Le lien est
  maintenant fait dans la carte (le catalogue interroge le registre) ; pas besoin de refaire l’image, mais le
  mot diffère.

---

## 3. Brancher des outils métier à un agent (`integrer-des-outils`)

### Ce qui tient

- 120 + 120 + 500 = 740 ms ; coût de D05 : 0,08 € et 0,24 € ; 60 €, 67,50 € et 177,50 € pour mille visites ;
  p95 au rang 8 ; seul le workflow avec secours passe les seuils dans les deux études.
- Le chapitre 1 suit bien un appel complet (arguments, identifiant d’appel, droits, MCP).

### Défauts corrigés, du plus gênant au moins gênant

1. **« Le workflow initial » n’était jamais défini.** Il apparaissait au chapitre 3 (« ne justifie que 3
   dossiers sur 8 ») ; le chapitre 2 ne montrait que le workflow avec secours. **Ajout** dans l’introduction du
   chapitre 3 : « Le workflow initial lit seulement les sources principales. Le workflow avec secours lit aussi
   les secours quand une pièce manque. L’agent choisit lui-même ses lectures. »
2. **« Le désaccord entre les deux résultats de D06 »** : on ne savait pas quels deux résultats. **Correction** :
   le contrôle « explique pourquoi le correcteur refuse le « à vérifier » du workflow initial sur D06 et
   accepte celui du workflow avec secours ».
3. **La carte « latence p95 » n’avait aucun exemple visible** : seulement « Trie les durées » et « la huitième
   durée ». **Ajout** : « Dans la seconde simulation, le workflow avec secours donne trois durées de 620 ms et
   cinq de 740 ms. Son p95 vaut donc 740 ms. » (conforme à `latence.webp`).
4. **Le verdict « à vérifier » n’était pas nommé dans la règle métier**, alors qu’il revient ensuite comme un
   verdict. **Correction** : « Une preuve manquante donne le verdict « à vérifier ». »
5. **Terme double** : « Un workflow suit une règle écrite à l’avance » devient « Un parcours prédéfini
   (workflow)… », comme dans la leçon 25.

### Points pour l’auteur

- p95 de l’agent à 2 980 ms (maintenu) : la durée d’un appel au modèle n’est pas donnée, le chiffre ne se
  recalcule pas.

### Images à signaler

Aucune.

---

## 4. Prouver le rétablissement du service (`prouver-le-retablissement-du-service`)

### Ce qui tient

- 180 + 20 = 200 ; 19/20 = 95 %, 14/20 = 70 %, −25 points ; 14 + 5 + 1 = 20 ; p95 au rang 19 :
  1 600 + 18 × 20 = 1 960 ms.
- Le diagnostic du cache (route=S0, cache=hit, origin=S1) est très bien amené, avec prédiction à froid et à
  chaud.

### Défauts corrigés, du plus gênant au moins gênant

1. **« Réponse étayée » n’était définie que dans le complément**, alors que le seuil de suspension repose
   dessus. **Déplacement** sur la carte : « Une réponse est étayée si elle cite la révision C et demande les deux
   photos. »
2. **S0 et S1 avaient trois noms** : « version », « livraison » et « réglages ». **Correction** : « version »
   partout en français, « version (release) » à l’endroit où le terme anglais est donné.
3. **« L’incident de M16 »** (introduction du chapitre 1) n’était pas décrit. **Ajout** : « où S1 a cité la
   révision B ».
4. **V20** : la carte ne disait pas que c’est la formulation rare (seule la réponse finale le disait).
   **Ajout** : « Pour V20, la formulation rare, … ».

### Points pour l’auteur

- Valeur `served` (maintenue) : aucun champ cité ne la porte.

### Images à signaler

Aucune.

---

## 5. Répartir la capacité d’un LLM (`engager-deux-equipes-sur-un-service`)

### Ce qui tient

Rejoué : FIFO 0/20 et fin à 12 s ; priorité 6/20 ; réservation permanente 20/20 et 24 s ; bascule à 11 s,
fin à 18 s ; trace tardive : A21 TTFT 2,01 s et 2,30 s, délais 2,3 / 2,2 / 2,1 / 1,8 s, p95 au rang 23 = 2,2 s,
fin à 18,4 s ; bascule à 14,5 s : 24/24, L06 à 14,5 s, L07 à 15 s, L08 à 17,5 s, fin à 20,5 s ; borne
48 + 7,6 = 55,6 > 50. La question d’ouverture est tranchée (bascule à 14,5 s, report partiel pour seize bons).

### Défauts corrigés, du plus gênant au moins gênant

1. **« L’agent consulte un assistant »** : dans une série sur les agents LLM, « agent » désignait ici la
   personne de l’accueil. **Correction** : « Un employé de l’accueil consulte un assistant ».
2. **« Même prioritaire »** (chapitre 1) : la règle de priorité n’est présentée qu’au chapitre 2.
   **Correction** : « Même si l’accueil a la priorité ».
3. **« Plage de permanence », « plusieurs permanences »** : mot jamais défini. **Correction** : « ses horaires
   d’ouverture », « plusieurs journées » (anglais : *opening hours*, *several days*).

### Points pour l’auteur

- Noms de champs de la trace (`start_ms`, `first_ms`, `ttft_ms`, `arrival_ms`, `latency_ms`), maintenu : la leçon
  ne montre aucune ligne de trace.

### Images à signaler

Aucune.

---

## 6. Évaluer un agent LLM avant son déploiement (`evaluer-un-agent-avant-deploiement`)

### Ce qui tient

- 30 + 4 = 34 ; 29 + 8 = 37 ; 0,32 / 34 ≈ 0,0094 € ; 0,84 / 37 ≈ 0,0227 € ; 38e valeur sur 40 ; parcours
  initial 5/7 (échecs N4 et N6) ; décision finale (aucun des trois services) bien justifiée.

### Défauts corrigés, du plus gênant au moins gênant

1. **Le deuxième service avait six noms** : « le deuxième », « deuxième workflow », « workflow conditionnel »,
   « troisième parcours » (dans une question), « secours programmé », « workflow avec secours ». La question
   « Pourquoi comparer l’agent à un troisième parcours ? » désignait même le deuxième service. **Correction** :
   « parcours avec secours » partout ; les trois services sont nommés dès l’introduction (parcours initial,
   parcours avec secours, agent).
2. **« Parcours de référence » et « référence humaine »** : le même mot désignait le service de base et la
   réponse attendue. **Correction** : le mot-clé devient « parcours initial » ; la phrase dit « Le parcours
   initial est un parcours prédéfini (workflow). »
3. **« L’équipe » avait deux sens** : les personnes de la serre (« l’équipe ignore si… ») et celles qui
   construisent le service (« L’équipe hésite entre programmer son appel… », « L’équipe reporte le pilote »).
   **Correction** : « personne ne sait encore si », « Tu hésites », « Le chef de culture reporte le pilote ».
4. **Réponse « Rejouer avec secours conditionnel »** : reformulée avec le nom unique (« sur le parcours avec
   secours »).

### Points pour l’auteur

Aucun nouveau.

### Images à signaler

Aucune (les libellés anglais *baseline* / *fallback* des schémas restent cohérents).

---

## 7. Évaluer la fiabilité d’un agent qui peut modifier un registre (`evaluer-la-fiabilite-des-ecritures-d-un-agent`)

### Ce qui tient

- 18/24 pour A et B ; 2 et 6 dossiers stables ; pass@2 100 % et pass^2 50 % pour A, 75 % et 75 % pour B ;
  avec le verrou, 21/24 et sept dossiers stables ; révision minimale 42.

### Défauts corrigés, du plus gênant au moins gênant

1. **Le résultat du verrou devait se déduire des chiffres.** La carte « verrou de lecture » demande de prédire
   l’effet sur D08 et D07 ; la décision donnait seulement « 21 essais sur 24 » et « trois confirmations ».
   **Correction** : « Après le verrou, D08 réussit ses trois essais… Sur D07, les trois essais confirment encore
   une réservation refusée par le registre. »
2. **B était cité avant que A et B soient présentés** (complément de « trace d’écriture »). **Ajout** dans
   l’introduction du chapitre 1 : « Deux versions de l’assistant, A et B, sont candidates. La responsable n’en
   retiendra qu’une. »
3. **« P42 »** désignait une pièce du registre, alors que P42 est le colis de la leçon 21, deux leçons plus tôt.
   **Correction** : « une pièce à la révision 42 ».
4. **« B réserve pour le client »** : le client est Mina. **Correction** : « pour Mina ».
5. **« D07 tente de réserver ce créneau occupé »** : « ce » renvoyait au créneau de D05. **Correction** : « un
   créneau pris par un tiers ».

### Points pour l’auteur

- « Si la pièce manque dans le délai » (maintenu) : quel délai ? Seul l’exemple 49 / 50 ms est donné.

### Images à signaler

Aucune. `9.webp` (*false confirmations — 3 trials*) concorde avec la phrase corrigée.

---

## Noms d’une leçon à l’autre (ordres 20 à 26)

Tenus : « lecteur » (composant qui rédige), « passage », « instantané », « secours », « rejeu », p95 au rang
supérieur, « pièce » pour la preuve.

Corrigé : « P42 » (colis en 21, pièce de registre en 26), « agent » pour une personne (21 et 24), « workflow »
introduit comme « parcours prédéfini (workflow) » en 22 comme en 25.

### Points pour l’auteur

- Les leçons 22 et 25 comparent les mêmes trois architectures sous deux noms : « workflow initial / workflow
  avec secours » (22) et « parcours initial / parcours avec secours » (25). Choisir un seul nom pour les deux
  leçons demanderait de toucher une vingtaine de phrases : je ne l’ai pas tranché.
- Mêmes lettres pour des objets différents d’une leçon à l’autre : D est une pièce du dossier (21), D05 et D06
  des visites (22), D01 à D08 des dossiers de réservation (26) ; M7 est une machine (20), M16 un lot (23). Chaque
  leçon reste cohérente, mais un lecteur qui enchaîne les études peut hésiter.

---

## Bilan

31 défauts corrigés : 6 + 4 + 5 + 4 + 3 + 4 + 5.

---

## Vérification

Relecture indépendante du diff des sept leçons, français et anglais, le 2026-12-17.

### Confirmé

- `integrer-un-llm` : décompte refait sur la carte « exactitude de bout en bout ». V2 donne quatre objets
  conformes (A à D), quatre extractions exactes (A à D : 2, null, 0, 1), trois brouillons (A, B, C ; D reste
  en relecture car M99 est absente du registre). L’exactitude 4/6 et les 3 brouillons sur 6 ne se
  contredisent plus. V1 exacte sur A, C et D : 3/6. Introduction (V1, V2, échecs simulés E et F) et conclusion
  du pilote alignées dans les deux langues.
- `retrouver-la-preuve` : les six demandes présentées en introduction du chapitre 3 correspondent au
  complément (cinq autorisées, trois avec réception vérifiable) ; « catalogue » et « lecteur témoin »
  désormais définis ; « le support » au lieu d’« un agent ».
- `integrer-des-outils` : définitions du workflow initial et du workflow avec secours cohérentes avec D06
  (« à vérifier » après une seule lecture, refusé) ; exemple de p95 (3 × 620 ms, 5 × 740 ms, rang 8 → 740 ms)
  conforme à `latence.webp`.
- `prouver-le-retablissement-du-service` : plus aucun « livraison » ni « réglages » pour S0/S1 ; « version
  (release) » à l’endroit du terme anglais ; définition de « réponse étayée » sur la carte ; 19/20 et 14/20.
- `engager-deux-equipes-sur-un-service` : plus aucun « agent » pour une personne ; « horaires d’ouverture »,
  « journées » ; anglais aligné.
- `evaluer-un-agent-avant-deploiement` : « parcours initial » et « parcours avec secours » repris dans
  l’introduction, les cartes, les questions et les réponses ; libellés d’image *baseline* / *fallback* /
  *agent* compatibles.
- `evaluer-la-fiabilite-des-ecritures-d-un-agent` : B passe de 111 sur D01–D06 et 000 sur D07–D08 (18/24, six
  dossiers stables) à 111 sur D08 avec le verrou (21/24, sept stables) ; les trois échecs restants sont les
  trois fausses confirmations de D07, conformes à `9.webp`. Plus aucun « P42 » dans les deux langues.

### Corrigé

1. `integrer-un-llm` : l’`alt` de `18.webp` reprenait l’ancienne phrase (« le taux obtenu représente ce que
   le service livre aux opérateurs »), qui contredisait la carte corrigée. Aligné sur la nouvelle phrase
   (« mesure ce que le modèle fournit vraiment, échecs compris »), en français et en anglais.
2. `evaluer-un-agent-avant-deploiement` : « Les deux parcours avec secours réussissent les sept nuits »
   (anglais *Both designs with backup*) désignait le parcours avec secours **et** l’agent, ce qui brouillait le
   nouveau nom unique. Remplacé par « Le parcours avec secours et l’agent réussissent les sept nuits » ;
   même correction dans l’`alt` de `7.webp` (« contre sept pour le parcours avec secours et pour l’agent »).
3. `prouver-le-retablissement-du-service` : « Pour V20, la formulation rare, la procédure actuelle arrive
   cinquième » se lisait mal (deux appositions). Remplacé par « V20 porte la formulation rare. Pour elle, la
   procédure actuelle arrive cinquième. » (anglais : *V20 uses the rare wording. For it, …*).

`pnpm valider` : 0 erreur ; seuls les avertissements anciens (titres longs, lignes de formule) apparaissent
pour ces sept leçons.
