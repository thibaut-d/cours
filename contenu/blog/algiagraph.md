---
titre: 'AlgiaGraph : retrouver ce que disent vraiment les études sur la douleur chronique'
date: 2026-12-07
extrait: >-
  Un outil open source qui rassemble les études sur la douleur chronique en gardant chaque résultat attaché à
  ses conditions (qui, contre quoi, mesuré comment, pendant combien de temps), et calcule des synthèses
  vérifiables jusqu'à la publication.
categorie: article
etiquettes: [AlgiaGraph, RAG, Graphes, Douleur chronique]
image: ./algiagraph/couverture.webp
auteur: Thibaut Deveraux
telechargements:
  - libelle: AlgiaGraph, présentation et annexes
    format: pdf
    href: https://drive.google.com/file/d/1L7MmuXOmCN2l861vjUGVSY9NItrMTv9V/view?usp=sharing
---

La douleur chronique fait l'objet de milliers d'études : traitements, exercices, thérapies, symptômes. Rien
que pour l'exercice et la lombalgie chronique, une revue Cochrane réunit 249 essais. Ces essais sont souvent
petits, et tous un peu différents les uns des autres. Pour savoir ce qu'ils montrent, il faut les relire un
par un. [AlgiaGraph](https://algiagraph.com/) relie ce que disent les études sur la douleur chronique sans
séparer un résultat de sa population, de son comparateur et de sa source.

## À quoi sert AlgiaGraph

C'est d'abord un outil pour la recherche. Il peut servir à trois choses :

- **préparer une revue systématique** : retrouver vite les essais qui portent sur une question ;
- **repérer un signal faible** : rapprocher de petites études indépendantes qui vont dans le même sens, en
  montrant aussi celles qui divergent ;
- **explorer une piste** : suivre des liens sourcés entre concepts pour formuler une hypothèse à tester. Une
  piste n'est jamais présentée comme une preuve.

Il s'adresse à toute personne qui veut comprendre ce que dit la recherche : ce qui a été étudié, chez qui,
comparé à quoi, et là où les études se contredisent. Il ne pose pas de diagnostic, ne dit pas quel traitement
convient, et ne remplace pas l'avis d'un médecin.

## Une phrase qui trompe sans mentir

Prenons un essai sur la fibromyalgie : 60 femmes sédentaires, les unes font de la course en eau profonde,
les autres marchent ou courent à terre. Au bout de 15 semaines, les deux groupes ont moins mal. Résumé en
une phrase, cela devient « l'exercice aquatique soulage la douleur ». La phrase n'est pas fausse, mais elle
perd l'essentiel : l'eau n'a montré **aucun avantage** sur l'exercice à terre.

![Deux groupes de femmes : l'un court dans un bassin, l'autre marche sur une piste.](./algiagraph/eau-ou-terre.webp)

## Graphes et IA en médecine : ce qui existe

La médecine se sert déjà beaucoup des graphes de connaissances. SemMedDB recense les relations que décrivent
les textes biomédicaux. DisGeNET relie des gènes à des maladies, en citant les publications. Monarch
rapproche des symptômes observés chez l'humain et chez l'animal. Dans UniProt, une requête suffit pour
sélectionner les protéines humaines qui interviennent dans un processus biologique donné. Des modèles
apprennent même sur ces graphes : TxGNN (*Nature Medicine*, 2024) propose de nouveaux usages pour des
médicaments existants.

Côté IA, la génération augmentée par la recherche (RAG) donne au modèle des documents à consulter avant de
répondre, au lieu de le laisser répondre de mémoire. Le banc d'essai MedRAG l'a mis à l'épreuve sur 7 663
questions médicales : la justesse des réponses dépend beaucoup des documents disponibles et de la façon de les
retrouver. Le GraphRAG va plus loin : il suit les liens d'un graphe et regroupe des thèmes à l'échelle d'un
corpus entier.

Ces deux approches ont le même angle mort pour comparer des essais cliniques :

- **la recherche par extraits** donne à l'IA les passages les plus proches de la question, et un passage
  peut parler d'exercice aquatique sans mentionner le groupe de comparaison ;
- **un graphe classique** relie deux éléments à la fois (« exercice aquatique — douleur ») : le comparateur,
  la durée et la population disparaissent du lien.

## L'idée nouvelle : une hyperarête par résultat

AlgiaGraph relie chaque résultat à **toutes** ses conditions à la fois : population, intervention,
comparateur, critère mesuré, durée et passage source. C'est ce qu'on appelle une hyperarête : un lien qui
réunit plusieurs éléments, chacun dans son rôle. La comparaison reste entière. On sait que la course en eau a
été comparée à un exercice à terre, et non à l'absence d'exercice.

![Un nœud central relié à six objets : des personnes, une goutte d'eau, une chaussure, une jauge, un sablier et une page.](./algiagraph/hyperarete.webp)

Des travaux récents vont dans le même sens. Sur des questions portant sur des recommandations pour
l'hypertension, HyperGraphRAG obtient un score nettement meilleur qu'un RAG par extraits. Pour des essais
cliniques, le gain reste à mesurer.

## Le calcul avant la rédaction

Le moteur ne laisse pas l'IA résumer librement :

1. l'IA **extrait** chaque résultat d'une publication, avec ses rôles et le passage qui le justifie ;
2. le moteur **calcule**, avec des règles explicites et sans IA : le sens de chaque résultat est pondéré
   selon la confiance accordée à la source et à l'extraction. Les comparaisons à un traitement actif, à un
   groupe inactif ou à un comparateur non précisé sont calculées à part, et le désaccord entre études est
   mesuré ;
3. l'IA **rédige** une seule fois, à partir de ce calcul, en gardant les désaccords et les sources.

Chaque score se remonte. Pour le Ba-Duan-Jin (une gymnastique chinoise) et la douleur, trois sources vont dans
le même sens, et l'on voit que la première pèse 36,4 % du total. On peut ouvrir l'article et vérifier.

## L'architecture actuelle (décembre 2026)

AlgiaGraph est la première application de [HyphaGraph](https://github.com/thibaut-d/hyphagraph), un moteur
open source pensé pour d'autres domaines plus tard.

- **Une base PostgreSQL** est la seule source de vérité. Elle stocke les sources, les entités (traitements,
  maladies, populations, critères) et les relations, c'est-à-dire les hyperarêtes, avec leurs rôles et leur
  portée (durée, dose, voie…). Chaque modification crée une nouvelle révision : rien n'est écrasé.
- **L'import** lit PubMed, le texte intégral de PubMed Central quand il est en libre accès, un PDF ou une page
  web. L'extraction vérifie que le passage cité figure bien dans le texte.
- **Le moteur d'inférence** regroupe les résultats comparables en « affirmations ». Une affirmation se définit
  par le type de relation, les entités qui tiennent les rôles clés et le type de comparateur. Il additionne
  les sous-types (une lombalgie chronique est une sorte de lombalgie) en montrant toujours le détail par
  sous-type. Il lit les critères par domaine, d'après les grilles de référence OMERACT et IMMPACT : douleur,
  sommeil, fatigue, fonction…
- **Une API FastAPI et une interface React** donnent une fiche par sujet, avec quatre onglets : vue
  d'ensemble, synthèse, désaccords et preuves.
- **Le nettoyage du graphe** suit une règle simple : un modèle léger propose, un modèle plus puissant
  vérifie, et dans le doute rien ne change. Chaque fusion est enregistrée et peut être annulée.

## La suite : fiabiliser les hyperarêtes

La qualité d'une synthèse dépend d'une question simple : deux résultats parlent-ils bien de la même chose ?
C'est là que portent les efforts.

- **Un meilleur dictionnaire de synonymes.** Après chaque import, les nouvelles entités sont comparées au
  graphe, pour que « Ba-Duan-Jin » et « Baduanjin » ne fassent qu'une. Il faut aussi savoir ne pas fusionner :
  le Baduanjin est une sorte de qigong, pas un synonyme. Il doit rester distinct, relié au qigong par « est une
  sorte de ».
- **Des entités plus simples.** L'extraction produit souvent des noms composés, comme « consommation postopératoire
  d'opioïdes ». Le moteur ramène ces noms à l'entité de base et range le modificateur dans la portée du
  résultat (ici, le moment : « postopératoire »). Une même notion ne se retrouve plus éclatée sous plusieurs noms.
- **Des rôles et des critères mieux normalisés.** « Sommeil », « qualité du sommeil » et « troubles du
  sommeil » relèvent d'un même domaine sans être synonymes. Un questionnaire comme le FIQ mêle douleur,
  fonction et fatigue : il doit être lu à part. Il faut aussi relier les publications d'un même essai, pour
  ne compter chaque essai qu'une fois.
- **Des embeddings, pour aller plus loin que le dictionnaire.** Aujourd'hui, les candidats synonymes sont
  repérés par des mots en commun. Une représentation des termes par vecteurs (des embeddings) rapprocherait
  des formulations qui ne partagent aucun mot. Elle permettrait aussi d'analyser la proximité de sens entre
  concepts à l'échelle du graphe. Mais proche ne veut pas dire identique : un médicament et sa classe
  thérapeutique sont très proches sans être synonymes. Ces rapprochements resteraient donc des propositions, vérifiées avant
  toute fusion.

![Un nuage de points lumineux où des grappes se rapprochent, examinées à la loupe.](./algiagraph/embeddings.webp)

Le PDF ci-dessus détaille la démarche. Il a trois annexes : des méthodes RAG aux choix de conception, une
feuille de route, et une visite du prototype en treize écrans.
