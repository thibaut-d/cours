# Industrialiser des systèmes agentiques — conception

Décisions de l’auteur du 17 décembre 2026. Un cours du supérieur, parcours LLM, en français puis en anglais.
Source de départ : le brouillon de l’auteur, 24 fiches A4 « Industrialiser des systèmes agentiques », projet de
fin de parcours (copie locale non versionnée : `sources/cours/industrialiser-des-systemes-agentiques/brouillon-A4.pdf`).

Cours voisins conçus le même jour, dont celui-ci reprend la méthode :
[LangGraph](2026-12-17-langgraph-design.md), [Claude Agent SDK](2026-12-17-claude-agent-sdk-design.md),
[MCP](2026-12-17-mcp-design.md), [systèmes multi-agents](2026-12-17-systemes-multi-agents-design.md),
[agents de connaissance](2026-12-17-agents-connaissance-design.md).

## Intention

Le lecteur est un ingénieur IA. Il sait ce qu’est un agent et a suivi l’enquête sur les 504 dans les cours
précédents. Ce cours lui apprend ce qui change quand l’agent devient un **service** : une demande peut arriver
deux fois, un traitement peut être interrompu, deux processus peuvent prendre le même travail, un appel peut
échouer, le temps et l’argent sont limités, les droits doivent être séparés, et la nouvelle version doit
arriver sans casse et pouvoir repartir. Il est peu probable qu’il écrive le code lui-même : il doit comprendre
le mécanisme, savoir le demander, relire ce qui est produit et vérifier qu’il tient.

Message central du brouillon, gardé : la fiabilité du traitement (doublons, bail, reprises, échéance, budget)
et la justesse du diagnostic se testent séparément ; et un contrôle local n’annule jamais une action déjà faite
ailleurs.

Cette intention guide la manière d’enseigner ; elle n’est pas dite au lecteur.

## Décisions de l’auteur

- **Même méthode que les cours en conception du jour** (« reprends les instructions lancées pour les cours en
  conception dans les autres sessions ») : une seule grande leçon découpée en chapitres ; français puis anglais ;
  publiée en brouillon.
- **Le visuel de chaque carte est un schéma SVG dessiné par Claude**, « qui soit parlant ». Même exception à
  AGENTS.md § 7 que les cours jumeaux.
- **Le texte sous le schéma fait comprendre le concept** : la carte se comprend sans rien ouvrir.
- **Le « en savoir plus » replié porte les détails et le code. Aucun code avant.** « Plus aucun étudiant ne
  code à la main. Ce qu’il faut comprendre en premier, c’est comment ça marche. »
- **Incident commun** des cours du jour (réponse donnée pour les jumeaux : « Prends l’incident commun et
  lance-toi » ; proposition approuvée le 17 décembre : « Oui, lance-toi »). Le cas du proxy à 5 s est transposé.
- **Ordre des notions du brouillon**, en neuf chapitres (proposition approuvée).
- L’atelier `Atelier_industrialisation.zip` (moteur.py, demo.py, test_moteur.py) n’est pas repris comme TP :
  le fil rouge est un cas d’usage illustratif (AGENTS.md § 6). Ses résultats (chronologie du bail, cinq dossiers,
  épreuve finale) deviennent des choses à comprendre et à vérifier ; la fiche 21 « Exécuter le projet final »
  n’est pas reprise telle quelle.

## Objectifs, non-objectifs, anti-objectifs

**Objectifs.** À la fin, le lecteur sait :
- séparer l’acceptation d’un travail de sa réalisation (202 et identifiant, consultation de l’état) ;
- dire ce qu’une file durable et un worker apportent, et quelles données un dossier doit garder ;
- donner un sens à chaque état (transitoire, de sortie) et choisir l’état d’arrêt selon la cause ;
- reconnaître un doublon par une clé d’idempotence (équipe, clé) et refuser un conflit ;
- réserver un travail par une transaction courte, puis le protéger par un bail et un numéro de tentative ;
- refuser l’écriture tardive d’un worker hors bail, et savoir que ce contrôle n’annule pas une action distante ;
- traiter une action externe incertaine (clé d’opération, recherche, vérification humaine) ;
- borner les reprises (espacement, jitter, une seule couche qui relance, 3 × 3 × 3 = 27) ;
- fixer une échéance globale et décider avant un appel s’il tient dans le temps restant ;
- calculer un coût par appel et par dossier résolu, réserver un budget avant une délégation ;
- séparer lecture et action sensible ; isoler le processus (utilisateur non privilégié, réseau coupé, lecture
  seule) ;
- choisir les sondes startup, readiness, liveness ; dimensionner les workers ; absorber une pointe ;
- définir un objectif de service et sa marge ; déployer progressivement ; préparer le retour arrière ;
- compter séparément demandes, dossiers et tentatives, et soutenir une décision de mise en service.

**Non-objectifs.** Pas d’installation ni de tutoriel de code. Pas de courtier de messages ni de distribution
entre machines (le brouillon les laisse de côté). Pas de manifeste Kubernetes complet. Pas de répétition des
cours « Déployer, observer et revenir en arrière » (canari, signal avant promotion), « Servir et dimensionner
avec Hugging Face » (où tourne le modèle, chronomètre du client) et LangGraph (persistance, reprise d’un graphe) :
y renvoyer en une phrase dans le « en savoir plus ».

**Anti-objectifs** (le cours échoue même s’il est complet) :
- du code dans le texte visible d’une carte, ou une notion qu’on ne comprend qu’en lisant du code ;
- un chiffre incohérent d’une carte à l’autre (chronologie du bail, crédits, échéance, coûts, débits, marge) ;
- un nom d’API ou un comportement inventé (SQLite, Docker, Kubernetes) : chaque nom est vérifié dans la
  documentation officielle, un nom introuvable est retiré ;
- un exemple où l’agent modifie le système (taille du pool) sans accord humain ;
- laisser croire qu’un redémarrage, une image restaurée ou un contrôle local défait une action externe.

## Approches envisagées

1. **Retenue** : l’ordre du brouillon, chaque fiche devenant deux à quatre cartes, schéma puis texte puis
   « en savoir plus ». Code seulement dans `enSavoirPlus`, en lignes plates `= …` (le format n’a pas de bloc
   indenté), au plus quatre lignes par carte, seulement des noms de la fiche de faits. Les calculs (budget de
   temps, coûts, dimensionnement, pointe, marge) vont dans les mêmes blocs `= …`. Schémas SVG générés par
   `scripts/schemas/industrialiser-des-systemes-agentiques.mjs` dans `schemas/`, convertis en WebP par
   `scripts/svg-en-webp.mjs`, `credit: originale`. Cohérent avec les jumeaux.
2. **Écartée** : regrouper par couche (données, exécution, plateforme, exploitation). Plus systématique, mais
   s’écarte du brouillon et sépare la chronologie du bail de sa transaction.
3. **Écartée** : partir de l’épreuve finale et remonter. Accrocheur, mais le lecteur rencontre bail et crédits
   avant de les avoir compris.

## Place dans le site

- Dossier `contenu/superieur/data-sciences/industrialiser-des-systemes-agentiques/`, `lecon.yaml` puis
  `lecon.en.yaml`. Titre « Industrialiser des systèmes agentiques » / « Industrialising agentic systems ».
  `matiere: data-sciences`, `matiereLibelle: Science des données`, `sujets: [llm, mlops]`, `statut: brouillon`.
- `ordre: 28`, après les agents de connaissance (27). Pas de décalage des leçons suivantes ici (le site tolère
  des ordres égaux ; la dernière session à commiter fait un seul décalage).
- Sources : le brouillon (libellé seul), puis les références de la fiche 24 avec URL vérifiée, et celles de la
  fiche de faits.

## Le fil rouge

Repris des cours jumeaux, sans changer leurs faits. Ticket : « Depuis le dernier déploiement, notre API retourne
parfois une erreur 504. Identifie les causes possibles et propose des vérifications. » Données fictives, dit une
fois. Faits communs : déploiement v2.14 de l’API commandes à 14 h 02 ; pool de connexions du service de paiement
de 40 à 10 ; délai de la passerelle 30 s ; R1 504 après 30 002 ms, R2 200 en 210 ms, R3 504 après 30 006 ms ;
aucun agent ne modifie le système sans validation humaine.

Ce qui devient un service (transposition, choix de Claude) : l’**agent de diagnostic** reçoit des demandes
d’enquête des équipes. Chaque dossier contient une note de version ; le **lecteur** du service en extrait la
taille du pool de paiement applicable, en connexions. Le brouillon extrayait un délai en millisecondes ; ici, une
taille de pool.

Transpositions fiche par fiche :
- fiche 1 : le diagnostic prend plusieurs secondes, le client perd la connexion et renvoie la demande ; qui
  publiera le résultat ?
- fiche 2 : « Le pool ne repasse pas à 40. Il reste fixé à 10. » Ancien lecteur : 40 ; lecteur du service : 10.
  Il reconnaît quatre formes de phrase ; un texte inconnu part en revue humaine. Le cours ne renvoie pas à une
  « variante C » d’un cours précédent ;
- fiche 3 : `POST /diagnostics → 202 et identifiant` ; `GET /diagnostics/abc → actif` puis `terminé, 10
  connexions` ;
- fiches 5 et 6 : états `attente`, `actif`, `termine`, `revue`, `budget`, `expire`, `echec` ; tableau des
  doublons ops/K7/note A… inchangé ; l’erreur de faux conflit (solde comparé au budget) gardée comme panne ;
- fiches 7 et 8 : `BEGIN IMMEDIATE` ; bail de 5 s ; chronologie t = 0 à 7 s inchangée ;
- fiche 9 : l’agent ouvre un ticket d’astreinte dans l’outil de tickets ; la réponse se perd ;
- fiche 10 : essais à t = 1, 3, 6, attentes 1 puis 2 s ; 27 appels ;
- fiche 11 : échéance de l’enquête 30 s (12 + 7 + 3, reste 8) ; la carte dit une fois que cette échéance est un
  réglage du service, distinct du délai de 30 s de la passerelle ;
- fiche 12 : tarifs fictifs inchangés (0,016 + 0,010 = 0,026 € ; 0,078 €) ;
- fiche 13 : lire les traces de son équipe contre **modifier la taille du pool** ; une consigne trouvée dans une
  note de version reste une donnée ;
- fiche 14 : Dockerfile du brouillon dans le « en savoir plus » (fichiers renommés seulement si besoin) ;
- fiches 15 à 18 : chiffres inchangés (2 × 4 = 8, 8 / 0,70 = 11,43 → 12 ; 120 dossiers, 120 s ; 10 000, 100,
  74, 26) ;
- fiches 19 et 20 : rejeu local, trafic miroir, petit groupe ; suspendre, vérifier les données, restaurer ;
- fiche 22 : cinq dossiers `direct`, `negation`, `reprise`, `limite`, `inconnu`, valeur 10 au lieu de 5000 ;
  dix soumissions, cinq dossiers, six tentatives ;
- fiche 23 : épreuve finale et barème sur dix points inchangés.

Vérification interne des chiffres (à rejouer par le relecteur) : budget initial = solde + essais ; bail =
min(prise + 5, date limite) ; à la seconde exacte d’expiration le bail est fini ; avec un seul crédit, la prise
à t = 5 échoue (état `budget`).

## Structure de la leçon

Introduction visible : le ticket devenu service, les connaissances supposées (cours de l’enquête), ce que le
lecteur saura faire, la question qui suit le cours : « peut-on mettre ce service en production, et à quelles
conditions ? ». Chaque chapitre a une `introduction`, une vue d’ensemble (`mosaique`), au moins une panne et son
diagnostic, un exercice vérifiable (interactif ou question), et des questions qui peuvent tomber. Environ 45
cartes, à titre indicatif.

1. **Du script au service** (fiches 1 à 3) — interruption, demande renvoyée, deux séries de tests, lecteur et
   négation, revue humaine, acceptation et réalisation, 202, consultation. Panne : la négation lue « 40 ».
2. **File, états et doublons** (fiches 4 à 6) — API, file durable, worker, données d’un dossier, états
   transitoires et de sortie, idempotence, clé (équipe, clé), conflit. Panne : le faux conflit après une prise.
3. **Réserver et reprendre** (fiches 7 et 8) — transaction indivisible, `BEGIN IMMEDIATE`, transaction courte,
   bail, numéro de tentative, contrôle à la publication, limite du contrôle. Panne : l’écriture tardive de A.
4. **Effets externes et reprises** (fiches 9 et 10) — réponse perdue, clé d’opération, vérification, reprise,
   espacement, jitter, amplification. Panne : deux tickets d’astreinte ; 27 appels.
5. **Temps et argent** (fiches 11 et 12) — échéance globale, décision avant l’appel, réponse partielle,
   coût par appel, réservation avant délégation, crédit, coût par dossier résolu.
6. **Droits et isolement** (fiches 13 et 14) — périmètre déduit de l’identité, action sensible validée, consigne
   comme donnée, image, utilisateur non privilégié, réseau coupé, lecture seule, empreinte.
7. **Tenir la charge** (fiches 15 à 17) — sondes startup, readiness, liveness, worker qui lit une file,
   dimensionnement, vrai plafond (quota), pointe, capacité d’attente, signaux. Panne : redémarrer toutes les
   instances quand le fournisseur ralentit.
8. **Livrer sans casser** (fiches 18 à 20) — objectif de service, dénominateur, marge, délai et qualité, rejeu,
   trafic miroir, petit groupe, critères d’arrêt, retour arrière, versionner schéma et consignes. Panne : une
   image restaurée qui ne restaure pas les données migrées.
9. **Décider de la mise en service** (fiches 21 à 24) — temps simulé, cinq dossiers, trois compteurs, épreuve
   finale corrigée, barème, avis sur le prototype.

## Images

- Un schéma SVG par carte, 4:3 (viewBox 800 × 600), fond blanc opaque, texte anglais en minuscules (sauf
  sigles, identifiants et noms propres), sans empattement, au moins 28 unités, dix éléments texte au plus, tout
  le texte repris dans l’`alt`. Couleurs des jumeaux : bleu nuit pour l’entrée et l’API, vert-bleu pour le
  résultat et le contrôle réussi, gris-bleu pâle pour les dossiers et workers, orange pour les refus, conflits
  et pannes.
- Schémas du brouillon redessinés et enrichis, pas copiés : un schéma parlant montre ce qui se passe dans le
  temps (frise du bail, essais espacés) ou ce qui est refusé.
- WebP 1600 × 1200 produits par `scripts/svg-en-webp.mjs`. Chaque WebP est regardé avant d’être accepté.

## Vérification et langues

- Fiche de faits `docs/recherche/2026-12-17-industrialisation-faits.md` : nom exact, une phrase, URL. Au
  minimum : AWS Builders’ Library (délais, reprises, backoff, jitter), Python `sqlite3` (transactions,
  `BEGIN IMMEDIATE`, `timeout`), en-tête Idempotency-Key (brouillon IETF) ou clés d’idempotence d’un
  fournisseur, Docker (`USER`, `docker run --network none --read-only --tmpfs`, empreinte d’image),
  Kubernetes (sondes, Deployment, HorizontalPodAutoscaler), Google SRE (SLO, budget d’erreur).
- Relecture par un agent distinct (faits, chiffres rejoués, langue, schémas), puis skill « Relire pour
  comprendre ».
- Traduction anglaise complète, vérifiée par un agent distinct.
- Contrôles `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e`, captures 390 et 1280 px,
  publication directe en brouillon.

## Laissé au builder

Découpage exact des cartes, mots-clés, quatre formes de phrase du lecteur, exercices interactifs, texte des
questions de fin de chapitre, dessin de chaque schéma dans le cadre ci-dessus.
