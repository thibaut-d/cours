---
titre: 'Comment un hypergraphe garde la trace de ce qu’une étude affirme'
date: 2026-12-13
extrait: 'Comment passer des mots « que la marche à terre » à une relation que l’on peut retrouver, regrouper et citer ? Des hypergraphes au RAG, puis au cœur de HyphaGraph.'
categorie: article
etiquettes: [Hypergraphes, RAG, Intelligence artificielle]
auteur: Thibaut Deveraux
image: ./hyphagraph/couverture.webp
vignetteEntiere: true
imageEnTete: false
brouillon: false
---

<figure>

![À gauche, la phrase de B sur la course en piscine. À droite, la relation B relie la piscine, la douleur et la marche, qui tient le rôle de comparateur.](./hyphagraph/couverture.svg)

<figcaption>Dans le document B, les cinq derniers mots suffisent pour savoir à quoi la course en piscine est comparée.</figcaption>
</figure>

**Document A** · « Après quinze semaines, la douleur a diminué chez les participants qui couraient en piscine. »

**Document B** · « Après quinze semaines, la course en piscine n’a pas davantage réduit la douleur que la marche à terre. »

Imaginez que vous prépariez une synthèse à partir de ces deux extraits fictifs. Vous avez une ligne à remplir. **Quels résultats comparent la piscine à la marche pour la douleur ?**

<figure>

![A décrit une diminution de la douleur en piscine à quinze semaines. B ajoute les mots « que la marche à terre ».](./hyphagraph/1.svg)

<figcaption>Cachez les derniers mots de B, puis relisez la question.</figcaption>
</figure>

Je recopierais B en entier. Dans A, la référence est l’état antérieur des participants. Dans B, c’est le résultat d’un autre groupe. La douleur peut très bien diminuer dans le premier groupe et diminuer autant dans le second. C’est une possibilité parmi d’autres. B ne suffit à établir ni l’équivalence des deux activités ni leur inefficacité.

À la lecture, le mot « que » suffit à me faire changer de groupe de référence. Comment garder cette information quand on découpe les documents pour les indexer ? Et comment la retrouver quand on rassemble les résultats de plusieurs études ?

## Quelle différence entre un graphe et un hypergraphe ?

« On compare la course en piscine à la marche à terre. »

On sait quelles activités sont comparées. Mais sur quoi porte la comparaison ? La douleur ? La mobilité ?

Dans un **graphe**, chaque activité peut être représentée par un **sommet**. Le lien entre les deux sommets s’appelle une **arête**. Ici, je lui donne un nom, « est comparée à ».

Dans un **hypergraphe**, je peux réunir les deux activités et la douleur dans une seule relation. C’est une **hyperarête**.

<figure>

![Une arête relie la course en piscine à la marche à terre par « est comparée à ». L’hyperarête B décrit l’effet thérapeutique étudié. L’intervention est la course en piscine, le comparateur est la marche à terre et le critère mesuré est la douleur.](./hyphagraph/2.svg)

<figcaption>La dernière ligne du cadre bleu répond à la question de départ. On compare les deux activités sur la douleur.</figcaption>
</figure>

Le nom de l’hyperarête indique **ce qu’on étudie**. Les rôles indiquent **à quoi sert chaque élément** dans cette étude.

Prenons la marche. Dans B, elle sert de référence. Elle joue donc le rôle de **comparateur**. Dans une étude qui évalue la marche, elle jouerait le rôle d’**intervention**. Le rôle dépend de la relation.

### La définition mathématique

Un graphe simple non orienté se note **G = (V, E)**. Un hypergraphe se note **H = (V, E)**. Dans les deux cas, **V** est l’ensemble des sommets.

La différence se trouve dans **E**, l’ensemble des liens.

- Dans un graphe simple, chaque arête relie **deux sommets** distincts.
- Dans un hypergraphe, chaque hyperarête réunit **un ensemble non vide de sommets**. Elle en réunit deux dans A et trois dans B.

Un graphe simple est donc un cas particulier d’hypergraphe. Toutes ses arêtes ont exactement deux sommets. On peut ensuite enrichir ces structures avec des noms, des directions et des rôles.

### Comment représenter le même résultat dans un graphe ordinaire ?

Je crée un sommet pour le résultat B lui-même. De ce sommet partent trois branches. Chacune porte le nom d’un rôle et mène à l’entité qui joue ce rôle.

C’est la **représentation en étoile**. Regardez la branche supplémentaire dans B.

<figure>

![Pour A et B, la branche intervention mène à la course en piscine et la branche critère mesuré mène à la douleur. Seul B possède une troisième branche, comparateur, qui mène à la marche à terre.](./hyphagraph/3.svg)

<figcaption>Lisez la branche orange de gauche à droite. Dans le résultat B, le comparateur est la marche à terre.</figcaption>
</figure>

Pour retrouver la comparaison, je cherche maintenant les trois rôles **sur un même résultat**. A indique ce qui a changé chez les participants qui couraient en piscine. Seul B dit comment cette évolution se compare à celle du groupe qui marchait.

## Que donner au modèle qui rédige la réponse ?

La génération augmentée par la recherche documentaire (**RAG**, retrieval-augmented generation) commence par rechercher des éléments utiles à la question. Le système les joint à cette question dans le contexte envoyé à un grand modèle de langue (**LLM**, large language model). Ce modèle rédige la réponse avec ce qu’il a reçu.

Si je recherche les passages les plus proches du sens de ma question, A et B peuvent tous deux remonter. Que gagne-t-on à demander en plus « mieux que la marche ? » en précisant le rôle de la marche ?

<figure>

![Dans cette recherche illustrée, A et B sont candidats. Seul B porte marche comme comparateur.](./hyphagraph/4.svg)

<figcaption>La sélection par rôle illustre un principe de recherche que nous pourrions programmer.</figcaption>
</figure>

Une recherche sur les relations peut écarter A. Elle risque aussi de perdre B si l’extraction a oublié le comparateur. Combiner les deux voies permet de relire les mots « n’a pas davantage », même si la représentation structurée a perdu la négation.

Comment une méthode publiée organise-t-elle cette combinaison ?

<figure>

![HyperGraphRAG retrouve A et B à partir de piscine, puis les trois participants de B à partir de la question. Les faits réunis et un passage de B entrent dans le contexte du modèle.](./hyphagraph/5.svg)

<figcaption>Les opérations viennent de la publication, la sélection de B et la réponse sont illustratives.</figcaption>
</figure>

Dans **HyperGraphRAG**, les auteurs font extraire par un LLM des faits formulés en langue naturelle et leurs entités. Ils indexent séparément les entités et les hyperarêtes sous forme de vecteurs, des listes de nombres qui permettent de mesurer une proximité de sens.

À la consultation, deux recherches se complètent.

- **En partant des entités**, on cherche les noms proches de ceux que le modèle a repérés dans la question. Depuis « piscine », on retrouve les faits auxquels cette entité participe, dont A et B.
- **En partant de la question entière**, on cherche les faits dont la formulation lui ressemble. Si B remonte, on récupère tous ses participants, même si la première recherche avait manqué « marche ».

Pour chaque recherche, les auteurs combinent la similarité des vecteurs avec une note de pertinence. Ils écartent les candidats sous un seuil et limitent le nombre de résultats **avant** de suivre les liens. Une relation écartée sur une voie peut donc revenir par l’autre.

Les deux chemins aboutissent ici à B. Leur union garde le fait une seule fois. Une recherche séparée dans les passages peut aussi retrouver les mots exacts de la comparaison. Le générateur reçoit les faits et ces passages avec la question. Si le passage pertinent manque, le lecteur peut difficilement vérifier comment le modèle a interprété « pas davantage ». [HyperGraphRAG, sections 4.1 à 4.3](https://arxiv.org/html/2503.21322v1) · [Implémentation des auteurs](https://github.com/LHRLAB/HyperGraphRAG)

## Comment HyphaGraph passe du document à une affirmation

Quand j’ouvre la fiche de la marche dans HyphaGraph, deux questions m’intéressent. **Dans quels résultats intervient-elle ?** Et, parmi ceux-là, **dans lesquels sert-elle de comparaison ?** Pour répondre à la seconde, il faut avoir conservé le rôle de la marche à chaque endroit où elle intervient.

Voici le parcours d’un résultat dans la [version de décembre 2026 d’HyphaGraph](https://github.com/thibaut-d/hyphagraph/tree/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd). On peut lire le dessin de haut en bas à l’import, puis repartir de « piscine » au moment de la consultation.

<figure>

![À l’import, le modèle propose des relations à partir du texte. Le programme contrôle et relie les entités, puis enregistre les résultats retenus dans PostgreSQL. À la consultation, le moteur filtre les relations, les regroupe et calcule les scores. La synthèse écrite est facultative.](./hyphagraph/6.svg)

<figcaption>Le modèle intervient pour lire le texte à l’entrée et, sur demande, pour rédiger une synthèse à la sortie.</figcaption>
</figure>

### Du verbe aux rôles

Dans B, « la course en piscine » est le sujet grammatical. Je peux aussi écrire la phrase ainsi. « La douleur n’a pas davantage diminué avec la course en piscine qu’avec la marche à terre. » Cette fois, la douleur est sujet. Pourtant, l’intervention, le critère et le comparateur restent les mêmes.

Lors de l’extraction, on cherche à retrouver ces trois rôles quelle que soit la formulation. Le modèle reçoit le texte et une description des relations qu’il peut proposer. Comment représenter B ?

<figure>

![Dans B, la course en piscine joue le rôle agent, la douleur le rôle target et la marche à terre le rôle control_group. « N’a pas davantage » renseigne le sens du résultat.](./hyphagraph/7.svg)

<figcaption>On pourrait inverser le sens du résultat en retirant la négation, sans changer aucun des trois rôles.</figcaption>
</figure>

Le type `treats` regroupe les résultats qui portent sur l’effet thérapeutique d’une intervention. Il faut donc renseigner au minimum **ce qu’on évalue** (`agent`) et **ce sur quoi on en mesure l’effet** (`target`). Le type reste le même quand l’étude ne rapporte aucun avantage. [Contrat des rôles](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/llm/schemas.py#L202)

Le modèle doit aussi indiquer ce que la source dit de cet effet. C’est la **polarité**. Pour un résultat d’efficacité qui ne montre pas de différence en faveur de l’intervention, la consigne prévoit `neutral`. Dire « pas davantage » et dire « moins bien » conduisent à deux lectures différentes. [Consignes données au modèle](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/llm/prompts.py#L296)

Voici une lecture simplifiée de B. Dans le schéma d’extraction, chaque ligne de rôle associe un type de rôle à une entité. J’abrège les noms des activités en `piscine` et `marche`.

```text
relation_type     treats
agent             piscine
target            douleur
control_group     marche
finding_polarity  neutral
```

Il manque encore deux informations pour pouvoir relire ce résultat. **Au bout de combien de temps ?** La durée peut être conservée dans `scope`, le contexte d’application de la relation. **Sur quels mots repose cette lecture ?** Le champ `evidence_context.assertion_text` permet de conserver la phrase qui formule le résultat.

### Comment reconnaître la même activité dans deux textes ?

A dit « participants qui couraient en piscine ». B dit « course en piscine ». Si l’on crée une entité pour chaque formulation, une recherche sur la seconde risque de passer à côté de la première.

À l’import, le programme vérifie la structure de la réponse du modèle et harmonise les relations. Par exemple, lorsqu’une même intervention est associée à deux critères, il peut séparer les deux cibles en deux relations. On pourra ainsi chercher un effet sur la douleur indépendamment d’un effet sur la mobilité. [Traitement par lots](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/batch_extraction_orchestrator.py#L165) · [Normalisation](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/extraction_canonicalizer.py#L238)

Le rapprochement des noms demande une décision supplémentaire. L’aperçu d’import propose des correspondances avec les entités du graphe. Pour notre exemple, je rattache les deux formulations à la même activité. Je voudrais en revanche garder la natation à part, même si les deux activités se pratiquent en piscine. [Suggestions de correspondance](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/document_extraction_processing.py#L679)

Lors de l’enregistrement, le programme réunit les entités nouvellement créées et les liens retenus vers celles qui existent déjà. Il peut alors remplacer chaque nom court par un identifiant. C’est à cet endroit que les chemins de A et de B se rejoignent. [Enregistrement dans le graphe](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/document_extraction_processing.py#L1182)

### Où est l’hyperarête dans PostgreSQL ?

On peut la retrouver en partant de la marche. Dans quelle table chercher pour savoir **à quel titre** elle intervient dans le document B ?

<figure>

![L’entité marche rejoint une ligne de rôle control_group. Cette ligne et celles de piscine et douleur partagent la même révision. La révision désigne une relation reliée au document B.](./hyphagraph/8.svg)

<figcaption>Les trois participations ont le même identifiant de révision, ce qui les rattache à un seul résultat.</figcaption>
</figure>

La table `relations` donne une identité au résultat et le rattache à sa source par `source_id`. Un document peut bien sûr rapporter plusieurs résultats. Chacun a sa propre relation.

La table `relation_revisions` en conserve les versions successives. Le type, la direction et le contexte appartiennent à la révision. Les lignes de `relation_role_revisions` indiquent quelles entités jouent quels rôles dans cette version. [Relation](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/models/relation.py) · [Révision](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/models/relation_revision.py) · [Rôles](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/models/relation_role_revision.py)

On retrouve ici l’étoile du début. Pour B, trois lignes partagent le même `relation_revision_id`. Si je pars de la ligne « marche », je peux retrouver les deux autres branches de l’étoile **sans associer la marche à A**.

## Que se passe-t-il quand on ouvre la fiche de la piscine ?

L’interface de programmation (**API**) accepte l’identifiant ou le nom court de l’entité. Dans notre exemple, la demande de lecture s’écrit `GET /api/inferences/entity/piscine`.

Le service commence par rechercher les relations où la piscine intervient, quel que soit son rôle. Il retient les révisions courantes confirmées et écarte les relations rejetées. À ce stade, A et B répondent tous les deux à la demande. [Lecture par entité](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/repositories/relation_repo.py#L65)

On peut restreindre la lecture au contexte voulu. Si la durée est enregistrée sous la forme `15 weeks`, le filtre `{"duration":"15 weeks"}` conserve les relations qui portent cette valeur. Le programme vérifie chaque paire demandée. Pour chercher la marche comme comparateur, il faut consulter les rôles de B. [Filtre de contexte](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/inference/read_models.py#L59)

La lecture directe suit les relations de l’entité choisie. Une lecture plus large, appelée agrégation par sous-types (roll-up), peut aussi réunir les résultats de ses sous-types. Par exemple, si la course en piscine est classée parmi les exercices aquatiques, on peut la faire remonter dans une synthèse sur cette famille d’exercices. [Service de lecture](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/inference_service.py#L58)

### Quels résultats vont ensemble ?

Jusqu’ici, on a retrouvé deux phrases. Pour les combiner, il faut décider si elles répondent à la même question. HyphaGraph appelle **affirmation** le groupe de relations que le moteur peut faire contribuer au même calcul.

<figure>

![A et B ont le même type treats, le même agent piscine et la même cible douleur. Le comparateur de A est non précisé, celui de B est actif. Ils forment deux affirmations.](./hyphagraph/9.svg)

<figcaption>La marche intervient deux fois dans le raisonnement, par sa catégorie pour regrouper et par son nom pour retrouver la comparaison précise.</figcaption>
</figure>

Voici comment le code construit la partie commune de la clé de regroupement. J’ai réparti l’expression sur plusieurs lignes. [Construction de la clé](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/inference/claims.py#L335)

```python
identity: tuple = (
    relation.kind,
    tuple(core),
    comparator_category(relation),
)
```

Pour A et B, `relation.kind` vaut `treats`. Le cœur de la clé, `core`, contient les mêmes couples de rôle et d’identifiant pour la piscine et la douleur. Le programme les trie pour que l’ordre dans lequel les entités ont été citées n’ait aucune importance.

C’est la dernière ligne qui les sépare. Dans A, aucun comparateur n’est indiqué. La catégorie vaut `unspecified`. Dans B, la marche est une autre intervention. La catégorie vaut `active`.

Pourquoi conserver aussi le nom de la marche ? Une comparaison avec une autre activité pourrait appartenir à la même catégorie. La liste `comparators` permet de savoir quelles activités figurent dans le groupe. Pour savoir **laquelle accompagne une phrase précise**, on revient à sa relation.

<details>
<summary>Quels détails peuvent encore modifier la clé ?</summary>

Une maladie renseignée dans le rôle `condition` et les précisions de sous-groupe portant sur un rôle clé peuvent séparer deux affirmations. La durée peut servir de filtre avant le regroupement.

Le moteur reconnaît également la catégorie `placebo` quand tous les comparateurs correspondent à ses motifs de contrôle inactif. Pour certains types, dont `treats`, il peut exploiter un comparateur assez précis écrit dans `scope.comparator` si le rôle `control_group` manque. [Classement des comparateurs](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/inference/claims.py#L120)

</details>

## Comment une phrase contribue-t-elle au calcul ?

Pour B, il faut distinguer deux questions. **À quel point cette information compte-t-elle ?** Et **dans quel sens va-t-elle ?** Le moteur les traite séparément.

<figure>

![La confiance dans la source et celle dans la relation donnent le poids de B. La direction neutre vaut zéro. B ajoute son poids à la couverture et zéro à la somme signée.](./hyphagraph/10.svg)

<figcaption>La phrase « n’a pas davantage réduit » apporte une information, même si elle ne donne aucun avantage à la piscine.</figcaption>
</figure>

Le moteur commence par identifier les résultats rapportés, marqués `finding`. Une phrase d’introduction peut rester disponible comme contexte avec un poids nul.

Pour un résultat comme B, le poids de départ est le produit de la confiance accordée à la source et de la confiance dans la relation extraite. La première peut avoir été renseignée lors d’une relecture ou calculée à l’import. La seconde porte sur la qualité de l’extraction. Une phrase très claire peut décrire une étude fragile. C’est une raison de conserver les deux valeurs. [Confiance dans la source](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/inference/claims.py#L417) · [Confiance dans la relation](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/bulk_creation_service.py#L251)

Le programme cherche aussi dans la phrase des indices de changement à l’intérieur d’un groupe. Lorsqu’il en reconnaît sans trouver d’indice de comparaison entre groupes, il divise le poids par deux. Les expressions recherchées dans cette version sont en anglais, par exemple « from baseline ». C’est une décision distincte du classement par comparateur. [Reconnaissance des changements dans un groupe](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/inference/claims.py#L161)

La **direction** donne le signe du vote. Un soutien vaut +1, une contradiction −1 et un résultat neutre 0. Si B est codé `neutral`, son poids entre dans la **couverture**, la somme des poids retenus. Sa contribution à la somme signée vaut zéro.

Le **score** est la moyenne pondérée des directions. Si B est seul dans son groupe et porte un poids positif, son score vaut donc zéro. On comprend maintenant pourquoi il faut garder les mots d’origine. Ce zéro ne permet pas de déduire ce qui est arrivé à la douleur dans chacun des groupes.

<details>
<summary>Que se passe-t-il si plusieurs phrases rapportent le même résultat ?</summary>

Dans une même affirmation, plusieurs résultats de la même source et de même direction forment un vote. Le moteur conserve le poids maximal et en répartit la part entre les relations concernées pour l’explication. Deux directions opposées restent distinctes. Les revues d’études font en plus l’objet d’un traitement du chevauchement des sources. [Votes par source](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/inference/claims.py#L249) · [Recouvrement des revues](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/inference/review_overlap.py)

Le **désaccord** mesure la part des contributions signées qui s’annulent. Deux votes de même poids et de signes opposés donnent un score nul avec un désaccord maximal. Un ensemble de votes neutres donne aussi un score nul, avec un désaccord nul. Si la couverture est nulle, le score est absent.

La confiance du groupe augmente avec la couverture selon la formule 1 − exp(−couverture). Elle décrit l’accumulation de poids dans le graphe. [Calcul du score](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/inference/claims.py#L286) · [Confiance et désaccord](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/inference/math.py)

</details>

## Comment retrouver la phrase qui a compté ?

Dans la fiche de la piscine, je choisis l’affirmation qui porte sur la douleur avec un comparateur actif. Comment savoir si la marche figure dans la phrase qui a contribué au score ?

<figure>

![Depuis claim_id, le service reconstitue le groupe. Chaque entrée de source_chain indique une source et un relation_id. La relation permet de retrouver le rôle de la marche et la phrase de B.](./hyphagraph/11.svg)

<figcaption>Le lien entre une source et sa relation permet de remonter du calcul aux mots de l’auteur de l’étude.</figcaption>
</figure>

Le moteur donne à l’affirmation un identifiant, `claim_id`, calculé à partir de sa clé. Quand je demande une explication, le service reprend l’entité et les filtres de la lecture, regroupe les relations et retrouve l’affirmation qui porte cet identifiant. [Recherche de l’affirmation](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/inference_service.py#L104)

La réponse contient une liste, `source_chain`. Chaque entrée associe une source, une direction, un poids effectif et un identifiant de relation. C’est ce dernier, `relation_id`, qui me permet de retrouver le rôle `control_group` de la marche et, quand il a été conservé, l’extrait dans `evidence_context.assertion_text`. [Construction de l’explication](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/explanation_service.py#L189) · [Accès à la relation](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/api/relations.py#L37)

## Que reste-t-il à rédiger pour le modèle ?

Le lecteur dispose déjà des résultats et de leurs sources. Il peut demander une synthèse en langage courant. C’est là que la question du contexte, rencontrée avec le RAG, revient dans HyphaGraph.

<figure>

![La lecture détaillée fournit au modèle une sélection d’affirmations calculées et de relations avec leurs rôles et leurs sources. Le modèle écrit la synthèse à partir de cette sélection.](./hyphagraph/12.svg)

<figcaption>La rédaction et la consultation des sources partent de la même lecture du graphe.</figcaption>
</figure>

La commande `ai-synthesis` déclenche une lecture détaillée de l’entité avec les filtres demandés. Le programme prépare ensuite un résumé structuré pour le modèle. Dans cette version, il inclut jusqu’à vingt affirmations et vingt relations représentatives, avec notamment les participants, les comparateurs, les directions et les références disponibles. [Déclenchement de la synthèse](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/api/inferences.py#L127) · [Contexte transmis au modèle](https://github.com/thibaut-d/hyphagraph/blob/630bdfe0faf55d2c28dd11db6fb29d3f1cf218bd/backend/app/services/entity_ai_synthesis_service.py#L95)

Le modèle peut alors rédiger une vue d’ensemble à partir de résultats déjà calculés. Pour la présentation de l’outil consacré aux études sur la douleur, j’ai décrit [AlgiaGraph dans un précédent billet](https://seedwy.com/blog/algiagraph/).

Je reviens à la ligne que je voulais remplir. Dans A, je peux souligner « la douleur a diminué ». Dans B, je dois aller jusqu’au bout de la phrase, « que la marche à terre ». C’est ce petit groupe de mots qui m’autorise à citer B dans une comparaison. Dans le graphe, je le retrouve sur la branche qui relie la marche à **ce résultat précis**.

**Illustrations** · Couverture et douze schémas originaux, Thibaut Deveraux, Seedwy. Documents A et B fictifs.
