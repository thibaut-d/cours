# Seconde relecture de lisibilité, lot 18 : Industrialiser des systèmes agentiques

Date : 2026-12-18. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md),
plan [relecture de lisibilité du supérieur](../superpowers/plans/2026-12-17-relecture-lisibilite-superieur.md).
Difficultés **repérées lors de la relecture éditoriale**, sans essai avec un lecteur. Pas de compte rendu de
première passe pour cette leçon. Contexte lu : TODO.md, le
[plan](../superpowers/plans/2026-12-17-industrialiser-des-systemes-agentiques.md), la
[conception](../superpowers/specs/2026-12-17-industrialiser-des-systemes-agentiques-design.md) et la
[fiche de faits](../recherche/2026-12-17-industrialisation-faits.md).

Leçon : [lecon.yaml](../../contenu/superieur/data-sciences/industrialiser-des-systemes-agentiques/lecon.yaml)
et [lecon.en.yaml](../../contenu/superieur/data-sciences/industrialiser-des-systemes-agentiques/lecon.en.yaml)
(neuf chapitres, 58 cartes). Chaque correction est faite dans les deux langues.

## Ce qui tient

- La question d’ouverture (« peut-on mettre ce service en production, et à quelles conditions ? ») est bien
  tranchée par la dernière carte. Le cours suit un seul objet, le dossier, d’un bout à l’autre.
- Tous les calculs sont justes, rejoués : budget initial = solde + essais (1 + 1 = 2 ; exercice 1 + 2 = 3) ;
  bail = min(prise + 5, date limite) (27 → 30, 5 → 10) ; chronologie t = 0, 4, 5, 6, 7 ; reprises à t = 1, 3, 6
  avec attentes 1 puis 2 s ; 3 × 3 × 3 = 27, 4 × 4 × 4 = 64, 3⁵ = 243, 4 × 4 = 16 ; 30 − 12 − 7 − 3 = 8 et
  30 − 15 − 6 − 3 = 6 ; 0,016 + 0,010 = 0,026 €, × 3 = 0,078 €, 4 000 × 2 / 10⁶ = 0,008 € ; 2 × 4 = 8,
  8 / 0,70 = 11,43 → 12, 3 × 2 = 6 ; (5 − 3) × 60 = 120, résorption 120 s, attente 120 / 3 = 40 s ; 3 × 12 = 36 ;
  10 000 × 0,01 = 100, 100 − 74 = 26 ; cinq dossiers : 1 + 1 + 2 + 1 + 1 = 6 tentatives, 6 / 5 = 1,2 et
  6 / 3 = 2 crédits ; 12 workers à 4 s = 3 sorties par seconde.
- Les deux « 30 s » (échéance de l’enquête, délai de la passerelle) sont bien séparés. Aucune carte ne laisse
  l’agent modifier le pool sans accord humain.
- Les « en savoir plus » donnent le code sans le mettre dans les cartes, comme le veut l’auteur.

## Défauts corrigés, du plus gênant au moins gênant

### 1. La demande renvoyée attendait sa réponse trois cartes plus loin

Le chapitre 1 ouvrait sur « Le client n’a pas reçu de réponse et envoie la même demande une seconde fois ».
Il passait ensuite à la négation, à la revue humaine et aux deux séries de tests, puis revenait à l’acceptation
(202) et à la consultation, qui répondent au premier problème. Le lecteur changeait deux fois de sujet sans
transition. L’introduction annonçait en plus « deux familles de tests » alors que la carte dit « deux séries ».

**Correction** : ordre des cartes du chapitre 1 = demande renvoyée, acceptation, consultation, puis négation,
revue humaine, deux séries de tests. C’est aussi l’ordre des questions de fin de chapitre. L’introduction
annonce les deux temps et dit « deux séries de tests ».

### 2. « Le lecteur » n’était jamais présenté

« Un ancien lecteur répondait 40 » : le lecteur ne sait pas que le service contient une partie qui extrait la
taille du pool de la note (le mot vient de la conception, pas du texte). **Correction** : l’introduction du
chapitre 1 présente « le lecteur, la partie du service qui extrait la taille du pool de la note », et la carte
« négation » commence par « Le lecteur extrait de la note la taille du pool ». L’introduction du chapitre 8
dit « une nouvelle version du lecteur » au lieu de « une nouvelle règle de lecture ».

### 3. Les 30 s et les 8 s de l’échéance n’apparaissaient que dans le schéma

Carte « échéance globale » : « Ces 30 s sont un réglage du service » renvoyait à un nombre absent du texte.
La carte suivante disait « les 8 qui restent » sans dire d’où ils venaient. **Correction** : « Une limite de
temps pour toute l’enquête, ici 30 s… » et « Après 12 s en file et 7 s de première lecture, en gardant 3 s pour
publier, il reste 8 s. »

### 4. Le client choisit un budget, mais le cours ne le disait pas

La carte « faux conflit » compare « le solde restant au budget demandé ». Rien de visible n’avait dit que la
demande porte un budget. La carte « clé d’idempotence » parlait seulement de « contenu différent ».
**Correction** (clé d’idempotence) : « Le contenu comprend la note, le budget initial en crédits et l’échéance
demandés. »

### 5. Le dossier : la question « qui et jusqu’à quand ? » sans les champs qui y répondent

La carte listait clé, équipe, état, budget, date limite et version, puis disait « Il répond à deux questions.
Qui traite ce dossier, et jusqu’à quand ? ». Les champs qui répondent (tentative, fin du bail) n’étaient que
dans le schéma et le complément. L’explication du crédit était glissée dans une parenthèse. **Correction** :
trois phrases, la liste complète, « Le budget se compte en crédits. Chaque prise… en consomme un. », puis « La
tentative et la fin du bail répondent à deux questions… ». La carte « acceptation » dit aussi que la demande est
enregistrée « dans un dossier », pour que le mot soit posé avant son premier emploi.

### 6. La clé d’idempotence et l’identifiant abc pouvaient se confondre

La clé K7 n’apparaissait que dans le complément de la carte « idempotence », juste après l’identifiant abc du
chapitre 1. **Correction** : la carte dit « Le client joint une clé qu’il choisit, K7, la même à chaque
renvoi ». Le complément ajoute : « Cette clé ne remplace pas l’identifiant abc rendu avec le 202. Elle sert
justement quand le client n’a pas reçu cet identifiant. »

### 7. Les cinq dossiers de la démonstration n’étaient pas présentés

« direct, negation, reprise, limite, inconnu » arrivaient sans dire ce que chacun rejoue ni avec quel budget
il part. **Correction** : la carte dit que chacun porte le nom du cas qu’il rejoue. Le complément décrit les cinq
cas et précise que les dossiers autres que limite partent avec deux crédits (vérifié : solde + essais = 2).

### 8. La réponse finale parlait d’un « prototype » et finissait sur un autre « dossier »

Le cours dit « maquette » partout, sauf dans la carte qui répond à la question : « Le prototype est
utilisable… ». Le complément finissait sur « dans un seul dossier », alors que « dossier » désigne une demande
dans la file. **Correction** : « Réponse à la question du cours. Tel que la maquette le réalise, le service est
utilisable en démonstration ou en formation… » et « dans un seul document » (en anglais, *single document*).

### 9. « Essai » pour la tentative et pour le test de charge

« Essais » désigne les tentatives d’un dossier (champ du dossier, cinq dossiers), mais la dernière carte
parlait aussi d’« essais de charge », et la carte « pointe de charge » de « test de charge ». **Correction** :
« tests de charge » partout. Le complément du dossier et la carte « numéro de tentative » disent qu’une
tentative compte comme un essai du dossier et consomme un crédit. L’anglais n’avait qu’un mot (*attempt*).

### 10. L’origine des 3 sorties par seconde était dans le complément

Carte « pointe de charge » : « 5 demandes arrivent par seconde et 3 repartent ». **Correction** : « Les 12
workers, à 4 s par dossier, en font repartir 3 par seconde. »

### 11. Des sous-agents apparaissaient sans contexte

La carte « réservation de budget » parlait de « deux sous-agents » alors que le worker décrit jusque-là
n’en lance aucun. **Correction** : « Si une enquête lance deux sous-agents en même temps, comme dans le cours
sur les systèmes multi-agents… »

### 12. Les trois couches de reprise n’étaient pas nommées

« Si trois couches font chacune trois essais, le service final… » : quelles couches, quel service ?
**Correction** : « Le client, le worker et la bibliothèque du modèle peuvent chacun réessayer… le fournisseur
peut recevoir 27 appels. » L’exercice dit aussi « le fournisseur », comme le complément.

### 13. « Sonde » et « instance » sans définition

Carte « sonde de démarrage » : « Une question posée au lancement ». **Correction** : « Une sonde est une
question que la plateforme pose régulièrement à chaque instance. » L’introduction du chapitre 7 définit
l’instance (« chaque copie du service qui tourne »).

### 14. Deux budgets dans le même chapitre

Au chapitre 8, « Ce budget aide à décider » pouvait renvoyer au budget en crédits. Le complément disait
« quand elle est épuisée » (accord faux) et « l’équipe », qui désigne ailleurs les équipes clientes.
**Correction** : « Ce budget d’erreur… », « quand il est épuisé, l’équipe qui exploite le service… ».

### 15. Le bail suggérait un signal de vie

« Si le worker se tait au-delà » laissait croire que le worker envoie des signaux. Dans la maquette, le bail
expire à heure fixe. **Correction** : « Si le worker n’a pas publié à cette heure, par exemple parce qu’il est
tombé, un autre peut reprendre le dossier. »

### 16. Petites précisions

- Introduction de la leçon : le service « consulte au besoin les traces de l’équipe ». Les traces apparaissent
  aux chapitres 5 et 6 sans avoir été annoncées. « La taille du pool applicable » devient « la taille du pool que
  fixe la note ».
- « écriture tardive » : « Le worker A… Le worker B… », pour ne pas confondre avec les notes A et B du chapitre 2.
- « image de conteneur » : « celle de la maquette » avait deux référents possibles (construction, image).
  La phrase dit aussi qu’un test qui échoue empêche la construction.
- « empreinte d’image » : l’image de base est définie (« celle dont part la construction, ici
  python:3.12-slim »).
- « trafic miroir » : le mot « candidat » est posé avant son emploi dans « petit groupe » et « retour arrière ».
- « épreuve finale » : la carte dit qu’il s’agit de l’épreuve qui clôt le parcours, ce que seul le barème du
  complément laissait deviner.
- « état de sortie » : « Deux arrêts peuvent avoir… » devant une liste de quatre devient « Les quatre arrêts ».

## Points pour l’auteur

- **Lettres A et B réutilisées.** Notes A et B (chapitre 2), workers A et B (chapitre 3), scénarios A et B
  (chapitre 9, où le scénario B n’a rien à voir avec le worker B). Le texte nomme maintenant les workers, mais les
  schémas 13, 19 et 57 portent ces lettres. Renommer les scénarios (« deux crédits », « un crédit ») demanderait
  de redessiner le schéma 57.
- **Quota et pointe de charge.** La carte « vrai plafond » fixe un quota d’une requête par seconde. La carte
  suivante calcule la pointe à 3 sorties par seconde, « sans tenir compte du quota », mais seulement dans le
  complément. Les deux hypothèses se contredisent si on lit les cartes à la suite. Faut-il le dire dans la carte,
  ou présenter la pointe comme un autre cas (fournisseur sans quota) ?
- **Épreuve finale et barème.** Le barème sur dix points vient du brouillon. Faut-il le présenter comme une
  épreuve que l’étudiant passe, et où trouve-t-il son énoncé ? Le cours n’a pas de TP (décision du
  2026-12-12, AGENTS.md § 6).
- **« Échéance » et « date limite »** désignent le même champ. Le complément du dossier les relie (« date
  limite, l’échéance absolue de l’enquête ») ; garder les deux mots ou n’en garder qu’un ?

## Images à signaler

Aucune image fausse repérée. Vus : 09 (dossier), 44 (pointe de charge), 57 (épreuve finale), cohérents avec le
texte. Le schéma 57 dit « worker 2 », le texte « le second worker » : sans gêne. Le nom de fichier
`47-marge-d-erreur.webp` ne suit pas le mot-clé « budget d’erreur », sans effet pour le lecteur.

## Contrôle

`pnpm valider` : 0 erreur. Les avertissements de la leçon sont les mêmes qu’avant (longueur des lignes de
formule), à la numérotation des cartes près dans le chapitre 1 réordonné.

## Vérification

Vérification indépendante du 2026-12-18, sur le diff des deux fichiers et ce compte rendu.

Confirmé :

- **Chapitre 1 réordonné** : demande renvoyée, acceptation, consultation, négation, revue humaine, deux séries
  de tests, dans le même ordre en français et en anglais. Les cartes déplacées gardent leur image (05, 06),
  leur texte alternatif et leur complément, inchangés. Les trois questions suivent cet ordre (202, ancien
  lecteur, doublons et justesse). Aucune carte n’emploie un objet présenté plus loin : « dossier » est posé
  dans la carte « acceptation » avant « consultation » et « revue humaine » ; le renvoi « (carte suivante) »
  de la négation désigne toujours la revue humaine.
- **Contenu comparé par la clé d’idempotence** : note, budget initial et échéance, conforme au complément
  (« compare le texte, le budget initial et l’échéance absolue »). La carte « faux conflit » qui suit s’explique
  ainsi : le budget initial fait partie du contenu, et le comparer au solde crée le faux conflit.
- **30 s et 8 s** : 30 − 12 − 7 − 3 = 8, repris dans la carte « décider avant l’appel » (« les 8 qui
  restent ») ; la distinction avec les 30 s de la passerelle est conservée.
- **Renommages** : plus de « prototype » ni d’« essais de charge » en français ; « un seul document » dans
  les deux langues ; « tests de charge » dans la carte, le complément et la question finale.
- Calculs touchés refaits : 12 workers à 4 s = 3 par seconde, (5 − 3) × 60 = 120 ; budgets initiaux des cinq
  dossiers (direct, negation, inconnu : 1 + 1 ; reprise : 0 + 2 ; limite : 0 + 1). Liste des champs du
  dossier conforme au schéma 09. Aucune image, aucun slug, aucun statut changé.

Corrigé :

- Anglais, carte « load spike » : « let 3 leave per second » devient « send 3 cases out per second ».

`pnpm valider` : 0 erreur ; sur cette leçon, seuls les avertissements anciens de longueur des lignes de formule.

## Décisions appliquées le 19 décembre

Chaque correction est faite dans `lecon.yaml` et `lecon.en.yaml`.

- **F1 et F2, fil rouge.** L’introduction de la leçon dit maintenant d’où vient le pool et pourquoi la v2.14
  le touche : « L’API commandes (route /commandes) appelle le service de paiement, qui ouvre ses connexions vers
  sa base dans un pool. La version v2.14 de l’API commandes, déployée à 14 h 02, embarquait aussi la
  configuration du service de paiement : elle a réduit ce pool de 40 à 10 connexions. Quand le pool est saturé,
  les requêtes attendent une connexion, et la passerelle coupe au bout de 30 s. » Aucune autre carte ne citait
  la v2.14 ; les notes de version fictives (« le pool passe de 40 à 10 connexions »…) ne changent pas.
- **Lettres A et B.** Notes A/B et workers A/B gardés. Les scénarios A/B du chapitre 9 deviennent « scénario à
  deux crédits » et « scénario à un crédit » (*two-credit scenario*, *one-credit scenario*) dans le complément
  et les trois exercices. Schéma 57 : les en-têtes « scenario A · 2 credits » et « scenario B · 1 credit »
  deviennent « 2 credits » et « 1 credit » ; SVG modifié, WebP régénéré et regardé ; texte alternatif mis à jour
  dans les deux langues. Le complément dit « où le worker B publiait à t = 7 » pour lever le doute.
- **Quota et pointe de charge.** Troisième phrase visible de la carte « pointe de charge » : « Ce calcul laisse
  de côté le quota d’une requête par seconde de la carte précédente. Avec ce quota, 1 dossier au plus repart par
  seconde. La file grossirait plus vite et ne se viderait jamais. » Le complément chiffre : 5 − 1 = 4 dossiers
  par seconde pendant le pic, soit 240 dossiers, puis 2 − 1 = 1 par seconde après. Calculs refaits ; les
  calculs à 3 sorties par seconde (120, 120 s, 40 s, 3 × 12 = 36) restent justes dans leur hypothèse.
- **Épreuve finale et barème.** La carte s’appelle « exercice de synthèse » (*synthesis exercise*) ; le nom du
  fichier image ne change pas. Elle commence par « Un exercice de synthèse pour clore le parcours, à faire seul.
  Son énoncé est cette carte, avec les cinq dossiers de la démonstration. » Le barème devient une grille de
  vérification : « Pour vérifier ta réponse, voici une grille sur dix points. Une réponse complète explique la
  chronologie (3 points), s’appuie sur les preuves des tests (2 points), calcule les coûts (2 points) et donne
  les conditions de déploiement et de retour arrière (3 points). » Aucun fichier à télécharger.
- **« Échéance » et « date limite ».** Un seul mot en français, « échéance », pour ce champ : liste des champs
  du dossier, complément du dossier (« échéance: l’heure absolue à laquelle l’enquête doit être finie »), bail
  (min(heure de prise + 5 s, échéance)), exercices et indices du bail, prise à l’échéance, dossier en attente
  dont l’échéance est passée, exercice du chapitre 9. Plus aucune « date limite » dans la leçon. En anglais,
  *deadline* partout ; « the absolute due time » devient « the absolute time by which the investigation must be
  finished ».

`pnpm valider` : aucune erreur sur cette leçon (les 20 erreurs du dépôt concernent d’autres leçons, images
70 à 75) ; sur cette leçon, seuls les avertissements anciens de longueur des lignes de formule. Seul WebP
modifié : `57-epreuve-finale.webp`.

### Vérification des décisions

Relecture indépendante des corrections ci-dessus, dans `lecon.yaml` et `lecon.en.yaml`.

- **Calculs refaits.** Sans quota : (5 − 3) × 60 = 120 dossiers sur la minute du pic, puis 3 − 2 = 1 dossier par
  seconde, soit 120 s pour vider la file ; le dernier arrivé attend 120 / 3 = 40 s, plus que les 12 s permises.
  Avec le quota de la carte « vrai plafond » (un appel par demande, une requête par seconde) : 5 − 1 = 4 par
  seconde, soit 240 dossiers en 60 s, puis 2 − 1 = 1 par seconde : la file ne se vide jamais. Tout est juste.
- **Ordre du complément « pointe de charge ».** La phrase sur le quota (240 dossiers) coupait le raisonnement à
  3 sorties par seconde, juste avant « servis à 3 par seconde ». Elle forme maintenant un paragraphe à part, à
  la fin : « Avec le quota, 1 dossier au plus repart par seconde. La file gagnerait 5 − 1 = 4 dossiers par
  seconde pendant la minute du pic, soit 240 dossiers, puis encore 2 − 1 = 1 par seconde après. » La phrase
  « Les 120 s sont le temps que met la file à se vider » passe avant le dernier dossier, pour que « il
  expirera » renvoie bien à ce dossier.
- **Capacité d’attente.** Le calcul 3 × 12 = 36 restait juste dans son hypothèse, mais le lecteur venait
  d’apprendre que le quota ne laisse sortir qu’un dossier par seconde. Ajout : « Avec le quota d’une requête par
  seconde, 1 seul dossier repart par seconde : la limite tombe à 1 × 12 = 12 dossiers. »
- **Contrôlé sans changement.** F1/F2 dans l’introduction ; plus aucun « scénario A/B », ni « épreuve », ni
  « barème », ni « date limite » ; en anglais, *deadline* seul (« time limit » ne sert qu’à définir le mot, comme
  « limite de temps » en français) ; carte « exercice de synthèse » claire ; schéma 57 lisible, en-têtes
  « 2 credits » et « 1 credit », sans débordement ; mêmes sens dans les deux langues.
- **Reste ouvert.** Le générateur `scripts/schemas/industrialiser-des-systemes-agentiques.mjs` (ligne 471)
  écrit encore « scenario A » et « scenario B » : relancé, il rétablirait l’ancien schéma 57. À corriger hors de
  cette relecture.

`pnpm valider` : aucune erreur sur cette leçon, seuls les avertissements anciens de longueur des lignes de
formule.
