# Évaluer et superviser des agents IA — conception

Décisions de l’auteur du 17 décembre 2026. Un cours du supérieur, parcours LLM, en français puis en anglais.
Source de départ : le brouillon de l’auteur, 23 fiches A4 « Évaluer et superviser des agents IA — atelier
Python avec OpenTelemetry » (copie locale non versionnée : `sources/cours/superviser-des-agents/brouillon-A4.pdf`).

Cours voisins conçus le même jour, dont celui-ci reprend la méthode :
[LangGraph](2026-12-17-langgraph-design.md), [Claude Agent SDK](2026-12-17-claude-agent-sdk-design.md),
[MCP](2026-12-17-mcp-design.md), [systèmes multi-agents](2026-12-17-systemes-multi-agents-design.md),
[agents de connaissance](2026-12-17-agents-connaissance-design.md). Le brouillon prolonge ce dernier :
« l’agent du cours précédent lit une note de déploiement ».

## Intention

Le lecteur est un ingénieur IA. Il connaît Python, le principe d’un agent et celui d’un agent qui cherche dans
un dossier. Le cours lui apprend à **voir** ce que fait un agent et à **décider** sur preuves : lire une trace
et ses spans, savoir ce qu’il faut collecter et ce qu’il ne faut pas collecter, comparer des versions sur les
mêmes entrées, retrouver la première divergence, surveiller l’agent en production, déclencher une alerte utile
et rédiger un avis de mise en service. Il est peu probable qu’il écrive le code lui-même : il doit comprendre le
fonctionnement, savoir le demander, le relire et le vérifier.

Message central du brouillon, gardé : **une correction peut aggraver le diagnostic**. Un score moyen ne dit pas
quel composant corriger ; la trace le dit. Une trace sans évaluation ne dit pas si la réponse est juste ;
l’évaluation le dit. On garde les deux.

Cette intention guide la manière d’enseigner ; elle n’est pas dite au lecteur.

## Décisions de l’auteur

- **Même méthode que les cours en conception du jour** (« reprends les instructions lancées pour les cours en
  conception ») : une seule grande leçon découpée en chapitres ; français puis anglais ; publiée en brouillon.
- **Le visuel de chaque carte est un schéma SVG dessiné par Claude**, « qui soit parlant ». Même exception à
  AGENTS.md § 7 que les cours jumeaux.
- **Le texte sous le schéma fait comprendre le concept** : la carte se comprend sans rien ouvrir.
- **Le « en savoir plus » replié porte les détails et le code. Aucun code avant.** « Plus aucun étudiant ne
  code à la main. Ce qu’il faut comprendre en premier, c’est comment ça marche. »
- **Un cours avec un exemple en fil rouge, pas un TP.** `banc.py`, `examiner.py`, les commandes d’installation
  (fiche 11) et le travail à rendre ne sont pas repris comme exercice ; leurs résultats deviennent des choses à
  comprendre et à vérifier.
- **Le cours existant « Évaluer un agent LLM avant son déploiement » est gardé à côté, sans changement.** Ce
  cours-ci porte surtout sur la supervision (traces, collecte, production, alertes) et rappelle l’évaluation
  dont il a besoin ; « les cours peuvent se répéter un peu ». Enrichir le cours existant avec les fiches
  d’évaluation du brouillon (critère valeur et source, deux dénominateurs, modèle juge, jeu réservé) est un
  chantier séparé, à décider plus tard.

## Objectifs, non-objectifs, anti-objectifs

**Objectifs.** À la fin, le lecteur sait :
- distinguer observer (la trace), évaluer (le score) et décider (l’avis), et dire pourquoi garder trace et
  score ensemble ;
- définir une réponse correcte vérifiable (valeur et source) et une abstention attendue ;
- lire une trace : span, span racine, identifiants de trace, de span et de parent, attributs, ordre réel ;
- lire des durées sans les doubler : temps de réponse, chemin critique, travail cumulé ;
- comprendre l’instrumentation (span ouvert dans un bloc, contexte actif, attributs) et la chaîne de collecte
  (fournisseur, processeur, exporteur, échantillonnage, arrêt propre), et diagnostiquer un fichier vide ;
- choisir ce que la trace garde et ce qu’elle écarte ;
- comparer trois versions cas par cas, localiser la première divergence dans les traces, repérer une
  régression masquée par une moyenne ;
- vérifier une trajectoire par des invariants plutôt que par une séquence unique ;
- reconnaître ces notions dans LangSmith et Langfuse ;
- séparer en production les signaux immédiats et la qualité vérifiée, et écrire une alerte utile ;
- rédiger un avis de mise en service fondé sur les traces, avec ses limites.

**Non-objectifs.** Pas d’installation ni de tutoriel de code. Pas de détail de facturation des plateformes.
Pas de répétition détaillée du cours « Évaluer un agent LLM avant son déploiement » (référence humaine,
variabilité, composition du jeu de test, coût par demande résolue) ni du cours sur les agents de connaissance
(classement, abstention) : y renvoyer en une phrase. L’évaluation d’un texte libre par un modèle juge (fiche 16)
tient en une carte de rappel.

**Anti-objectifs** (le cours échoue même s’il est complet) :
- du code dans le texte visible d’une carte, ou une notion qu’on ne comprend qu’en lisant du code ;
- un nom d’API OpenTelemetry, LangSmith ou Langfuse inventé ou périmé : chaque nom vient de la fiche de faits ;
- un chiffre du fil rouge incohérent d’une carte à l’autre (scores 4/6, 3/6, 6/6 ; 60 spans ; 120 ms) ;
- une alerte présentée comme une preuve de cause ;
- un exemple où l’agent modifie le système sans accord humain ;
- un exemple de trace qui collecte des secrets ou le texte intégral des documents.

## Approches envisagées

Organisation de la leçon :
1. **Retenue (choix de Claude)** : l’ordre du brouillon, regroupé en sept chapitres qui suivent la boucle
   observer, évaluer, décider. Les fiches d’évaluation (2, 6, 7, 13, 14, 16) restent là où le brouillon les met,
   sous forme de rappels courts, parce que la régression du fil rouge n’a de sens qu’avec elles.
2. **Écartée** : ne garder que la supervision et renvoyer toute l’évaluation au cours existant. Le fil rouge
   (la correction qui casse deux réponses) deviendrait incompréhensible sans le jeu de six cas.
3. **Écartée** : fusionner avec le cours existant. Refusé par l’auteur (« garde-le à côté »).

Code et visuels (identiques aux cours jumeaux) : code seulement dans `enSavoirPlus`, en lignes plates `= …`
(le format n’a pas de bloc indenté), au plus quatre lignes par carte, seulement des noms de la fiche de faits.
Schémas SVG versionnés dans `schemas/`, convertis en WebP par `scripts/svg-en-webp.mjs`, `credit: originale`.

## Place dans le site

- Dossier `contenu/superieur/data-sciences/evaluer-et-superviser-des-agents-ia/`, `lecon.yaml` puis
  `lecon.en.yaml`. Titre « Évaluer et superviser des agents IA » / « Evaluating and monitoring AI agents ».
  `matiere: data-sciences`, `matiereLibelle: Science des données`, `sujets: [llm]`, `statut: brouillon`.
- `ordre: 28`, après les agents de connaissance (27). Pas de décalage des leçons suivantes ici : la dernière
  session à commiter fait un seul décalage (le site tolère des ordres égaux).
- Sources : le brouillon (libellé seul), puis les pages officielles de la fiche de faits
  `docs/recherche/2026-12-17-superviser-des-agents-faits.md`.

## Le fil rouge

Repris des cours jumeaux, sans changer leurs faits : incident 504 après le déploiement v2.14 de l’API commandes
(14 h 02), délai de la passerelle 30 s, pool de connexions du service de paiement passé de **40 à 10** par
v2.14, notes N13 (v2.13) et N14 (v2.14), note privée PRIVE, historique DEP. Données fictives, dit une fois.

L’agent de connaissance du cours précédent répond à « Combien de connexions le pool de paiement autorisait-il
au moment des 504 ? ». Sa réponse attendue : **10 connexions, source N14**. Une équipe modifie la règle qui
extrait le nombre de la note pour corriger une erreur ; deux réponses justes deviennent fausses.

Transposition du brouillon (proxy 10 s → 5 s, note N18, archive ARC) :

- réponse correcte (fiche 2) : attendue `10 connexions, N14` ; valeur erronée `40 connexions, N14` ; source
  erronée `10 connexions, DEP` (l’historique ne donne pas la taille). Score 1 si valeur et source sont justes,
  sinon 0. Si le document manque ou est ambigu, la sortie attendue est « aucune valeur, aucune source ». Le test
  porte sur la taille **annoncée** ; vérifier la taille active demanderait une autre mesure ;
- six cas (fiche 6) :

| cas | version | situation | attendu |
|---|---|---|---|
| direct | v2.14 | note N14 « passage de 40 à 10 connexions » | 10, N14 |
| synonyme | v2.14 | question reformulée (« capacité du pool »), même note | 10, N14 |
| historique | v2.13 | note N13 « 40 connexions » | 40, N13 |
| inverse | v2.14 | note « désormais de 10 connexions au lieu de 40 » | 10, N14 |
| absent | v2.14 | N14 retirée | abstention |
| ambigu | v2.14 | « 10 ou 40 connexions selon l’instance » | abstention |

- trois lecteurs (fiche 7), seul change la règle d’extraction : **A** dernier nombre rencontré ; **B** premier
  nombre (la correction, faite pour le cas inverse) ; **C** un seul nombre → le garder, plusieurs → le nombre
  après « à » ou « désormais de », sinon abstention ;
- résultats (fiche 13) : direct A ok, B échec, C ok ; synonyme A ok, B échec, C ok ; historique ok partout ;
  inverse A échec, B ok, C ok ; absent ok partout ; ambigu A échec, B échec, C ok. Totaux **A 4/6, B 3/6,
  C 6/6**. B gagne un cas et en perd deux ;
- première divergence (fiche 12) : sur le cas direct, les trois traces ont les mêmes résultats de recherche
  (attribut des identifiants : N14, DEP ; le filtre de version écarte N13) ; l’écart apparaît dans la valeur extraite (10, 40, 10) ;
- abstentions (fiche 14) : sur les deux cas sans réponse, A et B font une affirmation infondée sur deux (50 %),
  C aucune ;
- trajectoires (fiche 15) : direct recherche → extraction ; synonyme et absent recherche → recherche →
  extraction ou abstention. 18 traces (6 cas × 3 lecteurs) × 3 spans + 6 recherches relancées = **60 spans** ;
- durées (fiche 5) : exemple illustratif repris tel quel (recherches parallèles 80 et 60 ms, synthèse 40 ms,
  réponse à 120 ms, 180 ms de travail cumulé chez les enfants) ;
- collecte (fiche 9) : premier essai, scores présents mais fichier de traces vide ; diagnostic le long de la
  chaîne fournisseur → processeur → exporteur ; échantillonnage forcé à « toujours » pour un banc synthétique,
  arrêt propre du fournisseur ;
- données collectées (fiche 10) : gardés cas, variante, rang de l’essai, identifiants de documents autorisés
  (N14, DEP), durée, score ; écartés texte intégral de la question, contenu des notes, secrets, et toute
  référence à PRIVE ;
- production (fiches 19, 20) : chiffres repris (8/100 → 27/100 relances, p95 420 → 760 ms, 1 erreur, seuil
  pédagogique 20 %) ;
- décision (fiche 21) : C passe le contrôle des six cas ; un test vert autorise la suite des essais, pas la
  mise en service ;
- limite du correctif (fiche 22) : « Le pool ne passe pas à 40 connexions. Il reste fixé à 10. » Attendu 10,
  C extrait 40 (premier « à » suivi d’un nombre, dans une proposition négative).

## Structure de la leçon

Introduction visible : l’agent du cours précédent, la correction qui casse deux réponses, la mission (rejouer
les mêmes questions sur trois versions, localiser la première divergence, rédiger un avis de mise en service
fondé sur les traces), les connaissances supposées. Chaque chapitre a une `introduction`, une vue d’ensemble
(`mosaique`), au moins une panne et son diagnostic, un exercice vérifiable et des questions qui peuvent tomber.
Environ 35 à 40 cartes, à titre indicatif.

1. **Observer, évaluer, décider** (fiches 1 à 3) — supervision, réponse correcte (valeur et source),
   abstention attendue, trace, score. Panne : zéro exception, valeur fausse.
2. **Lire une trace** (fiches 4, 5) — span, span racine, identifiants et parenté, attributs, ordre d’export et
   ordre réel, temps de réponse, chemin critique, travail cumulé. Panne : la racine en dernier ; durées
   additionnées deux fois.
3. **Instrumenter et collecter** (fiches 8 à 10) — instrumentation, contexte actif, attributs du banc,
   fournisseur, processeur, exporteur, échantillonnage, arrêt propre, minimisation. Panne : fichier vide.
4. **Retrouver une régression** (fiches 6, 7, 12 à 15) — jeu de référence (rappel), trois lecteurs, première
   divergence, résultats par cas, échecs liés, abstentions (rappel, deux dénominateurs), trajectoire,
   invariants. Panne : le score moyen qui masque trois changements.
5. **Les mêmes notions dans les outils** (fiches 16 à 18) — LangSmith (jeu de données, expériences, runs,
   évaluateurs), Langfuse (trace, observations, scores, sessions), le modèle juge en une carte de rappel.
6. **Surveiller en production** (fiches 19, 20) — signaux immédiats, p95, fenêtre, volume, version, revue
   différée, échantillon aléatoire et lot ciblé, alerte utile (seuil, responsable, délai, retour à la normale).
   Panne : conclure qu’une hausse des relances cause tout le retard.
7. **Décider la mise en service** (fiches 21 à 23) — contrôle automatique, archivage des traces, avis de mise
   en service, limite du correctif (négation). Exercice final : prévoir la sortie de C sur la phrase négative,
   puis rédiger l’avis (grille sur dix points du brouillon : reproduction 2, preuve par la trace 3,
   correction 3, limites et décision 2), corrigé visible.

## Images

- Un schéma SVG par carte, 4:3 (viewBox 800 × 600), fond blanc opaque, texte anglais en minuscules (sauf
  sigles et noms propres), sans empattement, au moins 28 unités, dix libellés au plus, tout le texte repris
  dans l’`alt`. Couleurs du brouillon : bleu nuit (#174a66) pour l’entrée et la racine, vert-bleu (#0f6b5c)
  pour l’évaluation et ce qui est juste, gris-bleu pâle (#edf2f4) pour les étapes, orange (#c8612b) pour les
  pannes, écarts et alertes.
- Les chronologies de spans (fiches 4, 5, 12) sont dessinées en barres horizontales, comme un outil de traces.
- WebP 1600 × 1200 produits par `scripts/svg-en-webp.mjs`. Chaque WebP est regardé avant d’être accepté.

## Vérification et langues

- Fiche de faits `docs/recherche/2026-12-17-superviser-des-agents-faits.md` : OpenTelemetry Python (span,
  traceur, fournisseur, processeurs, exporteurs, échantillonneurs, arrêt), conventions GenAI, LangSmith,
  Langfuse, p95, échantillonnage en tête et en queue, modèle juge.
- Relecture par un agent distinct (faits, chiffres, langue, schémas), puis skill « Relire pour comprendre ».
- Traduction anglaise complète, vérifiée par un agent distinct.
- Contrôles `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e`, captures 390 et 1280 px,
  publication directe en brouillon.

## Laissé au builder

Découpage exact des cartes, mots-clés, exercices interactifs, texte des questions, dessin de chaque schéma
dans le cadre ci-dessus.
