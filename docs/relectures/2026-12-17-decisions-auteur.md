# Décisions de l’auteur sur les questions des relectures

Réponses données le 17 décembre 2026 aux questions laissées ouvertes par les relectures des 15 et 17 décembre
(`docs/relectures/2026-12-15-lot-*.md`, `2026-12-17-lisibilite-lot-*.md`). Chaque décision est appliquée aux
cours concernés, dans les deux langues, après la série de questions.

## Vocabulaire commun au supérieur

1. **Token** : en français, écrire « jeton (token) » au premier emploi dans une leçon, puis « jeton ». La règle
   vaut pour **tous les cours du supérieur**, y compris les noms de métriques (par exemple « F1 sur les jetons
   (token F1) ») et les leçons publiées. Les versions anglaises gardent « token ».
2. **Fine-tuning** : en français, écrire « affinage (fine-tuning) » au premier emploi, puis « affinage » ; le
   verbe est « affiner ». Même portée : tous les cours du supérieur.

## nlp-real-project

3. **Échelle de 0 à 5** : 5 est la phrase la plus non violente, 0 la plus violente. Le dire dans la carte
   « the dataset ».
4. **Rouge dans l’application** : la couleur vient du niveau prédit, pas d’un type de problème. Chaque niveau
   arrondi a sa teinte, du rouge foncé à 0 jusqu’à aucune couleur à 5. Le dire dans la carte « the app ».
5. **Taille de BERT** : le projet utilisait **BERT multilingue** (BERT-base multilingual, environ 178 millions de
   paramètres, soit environ 710 Mo de poids en float32). « 1 à 2 Go » est la taille de l’image déployée avec
   PyTorch et les bibliothèques. Corriger l’exemple de la carte « BERT with a new head » et « the trade-off » en
   conséquence (BERT-base reste cité comme repère : 110 M, environ 440 Mo).
6. **Erreurs de 7 % et 2 %** : ce sont des MAE rapportées à l’étendue de l’échelle (MAE ÷ 5). 7 % ≈ 0,35 niveau,
   2 % ≈ 0,1 niveau. Donner les deux formes dans « light model results » et relier à l’exemple en niveaux.
7. **Modèle livré en 2026** : la leçon ne tranche pas. Elle donne la méthode et laisse l’étudiant conclure.

## nlp-domains (publiée)

8. **Introductions** : ajouter l’introduction de la leçon et celle de chaque chapitre, à partir des faits déjà
   présents, dans les deux langues. Ouverture proposée : « Tu utiliseras des modèles de langage au travail.
   Avant de choisir un outil, il faut savoir ce qu’un modèle de NLP peut produire : un score, une catégorie, un
   texte ou un vecteur. »
9. **Parole** : remplacer « Speech adds one step… » par « Speech is either turned into text first, or the
   model works on the sound directly », et l’équivalent français.

## nlp-architectures

10. **Dessins sous CC BY-SA 4.0** (neurone, réseau convolutif) : l’auteur a répondu « garder les dessins ». La
    question était mal posée : la leçon n’utilise déjà plus ces dessins, ses visuels sont régénérés. Rien n’est
    changé, la mention « à confirmer » reste dans l’en-tête, et la question sera reposée : remettre les dessins
    d’origine avec leur crédit, ou garder les visuels régénérés ?

## diagnostiquer-un-assistant-rag

11. **Consigne de A et B** (tranché par Claude à la demande de l’auteur) : A tournait avec la consigne actuelle,
    B avec l’ancienne. Le dire dès le chapitre 1 et le rappeler dans la carte « consigne de génération ».
    Sinon, le rejeu de A (P2, X, Y, même consigne) reproduirait l’entrée de B et ferait de sa réponse grise un
    simple tirage.

## Choix tranchés par Claude (l’auteur l’a demandé le 17 décembre)

Ces questions portent sur la cohérence interne des cas fictifs. Chaque choix garde les calculs existants.

### Règles communes

12. **Lettres réutilisées d’une carte à l’autre** (A et C dans `metriques-ia`, A au chapitre 2 de
    `vision-annotations`) : on les garde. Chaque carte définit sa lettre et plusieurs schémas la dessinent ; la
    seule confusion réelle (ARI) est déjà corrigée.
13. **Termes français dans les `synonymes` des versions anglaises** : on les garde, ils servent la recherche
    bilingue du sommaire.
14. **« workflow » et « parcours »** (leçons 22 et 25) : en français, « parcours (workflow) » au premier emploi,
    puis « parcours », comme le veut le § 6 bis.
15. **« équipe »** dans l’atelier des rondelles : « l’équipe données » désigne les personnes ; pour l’horaire,
    écrire « production de nuit » ou « par horaire », y compris dans `detecter-comprendre-derives` et
    `decider-quand-reentrainer`.
16. **Licence `Schéma du cours`** (`controle-visuel-incremental`) : remplacer par `Schéma original`, comme dans
    les autres leçons.

### MLOps

17. **Nombre de pompes** (200 décisions sur sept matins ; 200 décisions du 1er au 30 mai) : dire que les
    200 lignes sont un échantillon tiré au hasard dans les décisions de la période. Les calculs ne changent pas.
18. **« Journal de confiance »** : le définir comme le journal de l’orchestrateur, qui enregistre l’empreinte de
    chaque fichier qu’il produit, sauf si la leçon désigne déjà un autre registre.
19. **Test de A1 face à la course entre deux appels** : préciser que A1 n’envoie qu’un appel par demande et
    attend la réponse avant toute reprise. Le test prouve donc que A1 ne déclenche pas la course. L’unicité
    imposée ensuite au registre reste une défense contre les autres clients.
20. **V1/V2 et L1/L2** (carte « plan de contrôle ») : garder L1 et L2, le nom de la carte précédente.
21. **Matins entre validation et test** (sept, du 19 au 25 août) : les présenter comme un écart volontaire, pour que les variables
    calculées sur plusieurs jours ne mêlent pas validation et test. Si la leçon n’a pas de telles variables,
    dire que c’est le délai pour figer le candidat.
22. **Graine 11 « choisie à l’avance »** : l’annoncer dans la carte « critère de sélection ».
23. **A coûte encore exactement 190 sur le lot du canari** : vérifier le calcul ; si les données sont justes,
    écrire que le coût est identique, sans en tirer de conclusion.
24. **T passe de 106 à 190 fausses alertes au même seuil** (`decider-quand-reentrainer`) : l’expliquer par la
    dérive de la série. En août, davantage de pièces saines à finition mate reçoivent un score entre 0,40 et
    0,50. Une phrase dans la carte « charge d’inspection ».

### LLMOps et études de cas LLM

25. **Échéance de 3 h** : la relier au moment où l’équipe du matin lit les résumés de nuit. Si la leçon ne
    donne pas cet horaire, écrire « avant la prise de poste de l’équipe du matin ».
26. **Réponse de 41 tokens** : la rattacher au service A.
27. **Doublon de R17 découvert à 10 h 12** : préciser que personne ne rapprochait le registre en continu
    pendant le pilote, et que c’est la leçon à en tirer.
28. **« L’équipe chargée de la plateforme »** : c’est l’équipe de l’assistant.
29. **V1 et V2** (`integrer-un-llm`) : V2 ajoute à la consigne la règle sur les défauts rapportés par un tiers.
    Retirer cette règle de la consigne montrée pour V1.
30. **Champs de trace** (`start_ms`, `first_ms`, `ttft_ms`, `arrival_ms`, `latency_ms`) : remplacer les noms
    par leur sens dans le texte.
31. **« Si la pièce manque dans le délai »** : écrire le délai, 50 ms.
32. **p95 de l’agent à 2 980 ms** : dire que c’est une valeur mesurée sur le pilote, qu’on ne recalcule pas.
33. **Valeur `served`** : la rattacher au champ `status` de la trace, ou la décrire sans nom de champ.
34. **CR-27** : renommer le journal en « autre dossier », pour ne pas le confondre avec la pièce D de P42 ; le
    rapport signé à 17 h 20 est déposé le lendemain à 9 h 12.

Les décisions 14 (leçon 25), 30 à 32 et toute application de la règle 1 et 2 aux fichiers en cours d’écriture
par une autre session (`engager-deux-equipes-sur-un-service`, `evaluer-la-fiabilite-des-ecritures-d-un-agent`,
`evaluer-un-agent-avant-deploiement`, `prouver-le-retablissement-du-service`, nouveaux cours sur les agents)
attendent que cette session ait commité son travail.

### NLP et vision

35. **Faits datés** (OWASP 2026, niveaux d’effort, fenêtres de contexte, chiffres du Hub) : on les garde. Ils
    sont sourcés en décembre 2026 et le rang OWASP a été vérifié le 15 décembre.
36. **Swin contre DeiT-S sur ADE20K** (`vit-after-vit`) : garder les chiffres de l’article et préciser que 49,3
    est mesuré en test multi-échelle, comme l’article le rapporte (47,6 en une seule échelle, d’après le dépôt
    officiel).
37. **Roue et chaussure** devant la fissure 7 : on garde les deux, les scènes sont distinctes.
38. **Messages A et B** (`variables-entrainement-production`) : on garde les lettres. Chaque leçon les définit,
    et les changer obligerait à redessiner `doublon.webp`.
39. **Pas de 4 à 5 pixels** (`vision-suivi-video`) : pas de changement, la règle donnée suffit à calculer.
40. **Carte « query rewriting »** : elle reste après « reranking » pour garder son renvoi à la fusion RRF.
41. **« Révision de pièce »** (`controle-visuel-incremental`, publiée) : ajouter une phrase qui dit que la
    nouvelle finition est une révision de la pièce, et que la mémoire reçoit alors une nouvelle version.

### Métriques des systèmes ML et IA

42. **Panneaux à flouter** (chapitre 4) : justifier par des panneaux de chantier qui portent le nom et le
    téléphone d’une entreprise privée.
43. **Chapitre 20, équité** : situer les décisions dans l’attribution d’une aide au logement.
44. **TTFT, question 2 du chapitre 21** : remplacer « si le premier fragment est un token » par « si le premier
    fragment contient du texte », pour exclure un fragment vide.
45. **Pas de changement** : panneau retiré de la fiche CER (le chapitre porte sur la parole) ; IQM présenté comme
    quatre entraînements ; valeurs h et c de la mesure V fournies ; « un colis par commande » ; « le magasin
    vend une pièce » ; seuil de 2 m de nuScenes (vérifié dans le code) ; étiquettes des images homogénéité et
    NMI ; exemple de P@k ; « aucun frais fictif ».
