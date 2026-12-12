---
titre: 'Des molécules au dossier patient, que font les graphes et le RAG en médecine ?'
date: 2026-12-12
extrait: 'Retrouver un résultat dans un dossier, suggérer un gène à examiner, repérer un essai clinique. Six familles d’usages pour comprendre ce que ces outils apportent et ce que les études ont réellement mesuré.'
categorie: article
etiquettes: [Médecine, Graphes de connaissances, RAG]
auteur: Thibaut Deveraux
image: ./graphes-rag-medecine/couverture.webp
---

« Ce patient a-t-il déjà reçu ce médicament ? » et « Ce médicament pourrait-il traiter cette maladie ? » Les deux questions citent le même produit. Pour répondre à la première, il faut retrouver une trace datée dans un dossier. Pour la seconde, on peut rapprocher les protéines sur lesquelles agit le médicament de celles qui interviennent dans la maladie. On obtient alors une piste à tester.

Cette différence traverse les travaux sur les graphes et la **génération augmentée par recherche** (RAG, pour *retrieval-augmented generation*). Trois gestes permettent de s’y retrouver.

- **Relier.** Dans un graphe de connaissances, chaque nœud représente un objet, par exemple un médicament ou une protéine. Le lien porte un sens précis, comme « se lie à ». On peut suivre plusieurs liens pour rapprocher deux objets.
- **Retrouver puis rédiger.** Un RAG documentaire cherche des passages pertinents, les fournit à un modèle de langage, puis lui fait rédiger une réponse. Le lecteur peut vérifier si le passage cité soutient la phrase produite.
- **Suivre des liens pour mieux chercher.** Dans un RAG guidé par un graphe, souvent appelé [**GraphRAG**](https://microsoft.github.io/graphrag/), les relations orientent la recherche. Pour une question sur un séjour, on peut partir du patient, suivre le lien vers la bonne hospitalisation, puis récupérer les événements associés et les notes qui les décrivent.

Les travaux se sont développés dans cet ordre sur une partie du terrain médical. En 2017, [Hetionet](https://het.io/) explorait déjà les liens entre maladies et médicaments. En 2024, des équipes comparaient les textes qu’un modèle devait lire avant de répondre. En 2025 et 2026, d’autres ont testé la combinaison des deux approches. Les six familles ci-dessous suivent la question posée par l’utilisateur. [Hetionet, 2017](https://pubmed.ncbi.nlm.nih.gov/28936969/) · [MIRAGE, 2024](https://aclanthology.org/2024.findings-acl.372/) · [Medical Graph RAG, 2025](https://aclanthology.org/2025.acl-long.1381/)

## 1. Chercher un nouvel usage ou un effet indésirable d’un médicament

En recherche pharmacologique, [**Hetionet**](https://het.io/) a réuni 29 ressources publiques dans un graphe. Un chemin peut relier un médicament à un gène, puis ce gène à une maladie. Himmelstein et ses collègues ont cherché quels types de chemins revenaient parmi 755 traitements connus. Ils ont ensuite classé plus de 200 000 couples médicament–maladie et confronté les prédictions à deux jeux externes de traitements. Leur analyse de l’épilepsie illustre la sortie du système, une liste de molécules à examiner. [Himmelstein et al., eLife, 2017](https://elifesciences.org/articles/26726)

<figure>

![Le composé est relié au gène par « binds » et à la maladie par « treats ». Le gène est aussi relié à la maladie.](./graphes-rag-medecine/het.webp)

<figcaption>Suivez le détour par le gène bleu. Un composé qui se lie à un gène associé à une maladie fournit une piste à examiner. La relation directe « traite » a un autre sens. Himmelstein et al., <a href="https://elifesciences.org/articles/26726/figures#fig1">figure 1A</a> (extrait), <a href="https://creativecommons.org/licenses/by/4.0/deed.fr">CC BY 4.0</a>.</figcaption>
</figure>

[**Decagon**](https://snap.stanford.edu/decagon/) pose une autre question. Deux médicaments pris ensemble sont-ils associés à un effet indésirable particulier ? Le modèle distingue 964 types d’effets et tente de retrouver des associations laissées de côté pendant l’apprentissage. [**TxGNN**](https://www.nature.com/articles/s41591-024-03233-x) s’intéresse pour sa part aux maladies pour lesquelles on connaît peu de traitements. Il s’appuie sur les ressemblances entre leurs réseaux biologiques pour classer des médicaments candidats sur 17 080 maladies. Dans les deux cas, retrouver une association connue permet de tester le classement. Établir la causalité d’un effet indésirable ou le bénéfice d’un traitement demande d’autres observations. [Decagon, Bioinformatics, 2018](https://cs.stanford.edu/~jure/pubs/drugcomb-ismb18.pdf) · [TxGNN, Nature Medicine, 2024](https://www.nature.com/articles/s41591-024-03233-x)

## 2. Orienter l’enquête diagnostique dans les maladies rares

Une équipe de génétique dispose d’une liste de gènes candidats après séquençage. **Lequel examiner en premier ?** [**SHEPHERD**](https://www.nature.com/articles/s41746-025-01749-1) part des signes observés chez la personne, son **phénotype**. Son graphe relie ces signes à des maladies et à des gènes. Deux signes qui, pris séparément, orientent vers de nombreuses maladies peuvent, ensemble, rapprocher le dossier d’un petit groupe de candidats.

<figure>

![Les signes observés et les gènes candidats alimentent SHEPHERD. Le graphe permet de classer les gènes à examiner.](./graphes-rag-medecine/shepherd.svg)

<figcaption>Les deux entrées viennent du dossier. À la sortie, l’équipe de génétique dispose d’un ordre dans lequel examiner les candidats. Schéma de synthèse du billet.</figcaption>
</figure>

Alsentzer et ses collègues ont constitué une cohorte de 465 personnes déjà dotées d’un diagnostic moléculaire dans le réseau américain des maladies non diagnostiquées. Ce choix permet de regarder à quel rang remonte le gène en cause. Pour savoir si l’outil raccourcit l’errance diagnostique, il faudrait aussi suivre des personnes au moment où la réponse est encore inconnue et mesurer le délai jusqu’à confirmation. [SHEPHERD, npj Digital Medicine, 2025](https://www.nature.com/articles/s41746-025-01749-1)

## 3. Répondre à une question médicale avec des sources

Quand un soignant interroge la littérature, deux erreurs sont possibles dès le départ. Le moteur peut manquer le bon document. Le modèle peut aussi disposer du bon passage et en tirer une conclusion trop large. [**MIRAGE**](https://aclanthology.org/2024.findings-acl.372/) permet d’étudier ces deux étapes en faisant varier le corpus, le moteur de recherche et le modèle sur 7 663 questions issues de cinq jeux d’évaluation. [**Almanac**](https://pubmed.ncbi.nlm.nih.gov/38343631/) se rapproche d’une question formulée en pratique. Sur 314 questions de neuf spécialités, un panel médical a mieux classé ses réponses que celles des assistants comparés pour l’exactitude et la complétude. L’objet évalué reste la réponse écrite. [MIRAGE, Findings of ACL, 2024](https://aclanthology.org/2024.findings-acl.372/) · [Almanac, NEJM AI, 2024](https://pubmed.ncbi.nlm.nih.gov/38343631/)

Qu’apporte le graphe dans cette famille ? [**MedGraphRAG**](https://aclanthology.org/2025.acl-long.1381/) relie les termes d’un document à des publications médicales et à des définitions. Il peut ainsi retrouver à la fois un élément mentionné dans la question et une source qui l’éclaire. Les auteurs ont évalué cette approche sur neuf jeux de questions médicales, deux jeux de vérification d’affirmations et une épreuve de rédaction longue. [Wu et al., ACL, 2025](https://aclanthology.org/2025.acl-long.1381/)

<figure>

![Des traits relient les entités des livres et articles médicaux, en bleu, aux entrées des vocabulaires médicaux, en vert.](./graphes-rag-medecine/medgraphrag.webp)

<figcaption>La couche bleue rassemble les publications et les ouvrages. La couche verte relie leurs termes à un vocabulaire commun. On peut ainsi remonter d’une définition au texte qui emploie le terme. Wu et al., <a href="https://aclanthology.org/2025.acl-long.1381.pdf#page=3">figure 1</a> (extrait), <a href="https://creativecommons.org/licenses/by/4.0/deed.fr">CC BY 4.0</a>.</figcaption>
</figure>

Une étude sur les questions postopératoires offre une comparaison directe. Trois cliniciens ont évalué à l’aveugle les réponses à **250 questions**. Ils ont jugé correctes 237 réponses du RAG documentaire et 242 du système hybride. L’écart de cinq réponses reste statistiquement incertain après correction. De plus, le système hybride élargit aussi la requête et effectue une seconde recherche. Quelle part du gain attribuer au graphe seul ? L’expérience laisse la question ouverte. Sur les questions relevant d’une urgence, les deux systèmes obtiennent seulement 75 % de réponses correctes. [Comparaison postopératoire, Bioengineering, 2026](https://www.mdpi.com/2306-5354/13/10/1097)

## 4. Retrouver un fait dans le dossier d’une personne

« Quel traitement figure dans la note de sortie de ce séjour ? » Ici, la bonne source est locale. Une recherche peut retrouver le bon médicament tout en citant une hospitalisation antérieure. Le graphe sert à conserver le lien entre **la personne, le séjour et l’événement**. Les notes en texte libre apportent les détails que les champs structurés laissent de côté.

<figure>

![Dans le graphe, le patient est relié à une admission. Le diagnostic, le compte rendu radiologique et la note de sortie dépendent de cette admission.](./graphes-rag-medecine/ehr.webp)

<figcaption>Partez du patient en haut, descendez vers son séjour, puis suivez la branche de droite jusqu’à sa note de sortie. Le séjour intermédiaire permet de retrouver la note qui concerne la question. Thio, Lewis, Denaxas et Dobson, <a href="https://doi.org/10.3389/fdgth.2026.1780700">figure 1</a> (extrait), <a href="https://creativecommons.org/licenses/by/4.0/deed.fr">CC BY 4.0</a>.</figcaption>
</figure>

Avec [**MediGRAF**](https://www.frontiersin.org/journals/digital-health/articles/10.3389/fdgth.2026.1780700/full), une équipe a testé cette combinaison sur dix dossiers dépersonnalisés de la base hospitalière américaine [MIMIC-IV](https://physionet.org/content/mimiciv/3.1/). Sur les 31 questions de difficulté intermédiaire, la recherche par requête dans le graphe seul a retrouvé la réponse attendue dans 51,6 % des cas. Le système hybride l’a retrouvée dans les 31 cas. Les auteurs précisent que leur mesure ne permettait pas de calculer la précision de tout le texte ajouté. Le chiffre de 31 sur 31 dit donc que le fait attendu a été retrouvé. La justesse de chaque détail supplémentaire et le transfert à un autre hôpital restent à établir. [Étude sur les dossiers MIMIC-IV, Frontiers in Digital Health, 2026](https://www.frontiersin.org/journals/digital-health/articles/10.3389/fdgth.2026.1780700/full)

## 5. Décrire ce que montre une image médicale

« Opacité à droite » et « absence d’opacité à droite » ont presque tous leurs mots en commun. En radiologie, perdre la négation change pourtant le résultat. [**RadGraph**](https://www.physionet.org/content/radgraph/1.0.0/) représente les observations d’un compte rendu, leur localisation anatomique et leur degré de certitude. Il devient possible de vérifier si deux textes attribuent la même observation au même endroit. Cette première opération porte sur le texte du radiologue. [RadGraph, jeu de données et protocole d’annotation, PhysioNet, 2021](https://www.physionet.org/content/radgraph/1.0.0/)

<figure>

![Dans « absence d’opacité à droite », l’observation est une opacité, son statut est absent et la localisation mentionnée est le côté droit.](./graphes-rag-medecine/radgraph.svg)

<figcaption>Le mot « opacité » suffit pour retrouver la phrase. Pour en restituer le sens, il faut aussi conserver « absence » et « à droite ». Exemple fictif du billet, inspiré des catégories de RadGraph.</figcaption>
</figure>

Un RAG multimodal utilise aussi l’image. Dans une étude sur des radiographies thoraciques, un modèle extrait d’abord des indices du cliché. Ils servent à retrouver des comptes rendus proches dans les données d’entraînement. Un modèle de langage rédige ensuite un compte rendu pour le cliché examiné. Sur seize configurations expérimentales, les auteurs rapportent de meilleurs scores avec la recherche que sans elle, y compris selon RadGraph. Une difficulté subsiste dès qu’un compte rendu voisin mentionne une anomalie absente du cliché actuel. Pour vérifier ce détail, il faut revenir à l’image. [Étude de génération de comptes rendus, Procedia Computer Science, 2026](https://www.sciencedirect.com/science/article/pii/S1877050926000967)

## 6. Apparier un dossier aux critères d’un essai clinique

Une personne a le diagnostic recherché par un essai. Le protocole exige aussi un traitement antérieur précis. Si la note médicale ne le mentionne pas, l’équipe a une information à rechercher avant de se prononcer. [**TrialGPT**](https://www.ncbi.nlm.nih.gov/research/trialgpt/) décompose ce travail. Il retrouve les essais candidats, examine leurs critères un par un, indique les phrases pertinentes du dossier, puis classe les essais.

<figure>

![Pour chaque critère d’un essai, TrialGPT produit une explication, les éléments du dossier qui la soutiennent et une appréciation de l’éligibilité.](./graphes-rag-medecine/trial.webp)

<figcaption>Lisez une colonne à la fois. Pour vérifier le jugement porté sur un critère, la personne qui présélectionne les dossiers peut relire le passage retenu comme preuve. Jin et al., <a href="https://www.nature.com/articles/s41467-024-53081-z/figures/1">figure 1b</a> (extrait), <a href="https://creativecommons.org/licenses/by/4.0/deed.fr">CC BY 4.0</a>.</figcaption>
</figure>

L’évaluation principale porte sur 183 patients synthétiques. Dans une expérience pilote distincte, des médecins ont examiné des couples patient–essai en oncologie avec ou sans assistance. Le temps de présélection a diminué de 42,6 % avec l’outil. C’est une mesure du travail de lecture. Pour connaître l’effet sur le recrutement, il faudrait suivre les personnes effectivement incluses et celles qu’une première sélection aurait écartées à tort. [Jin et al., Nature Communications, 2024](https://www.nature.com/articles/s41467-024-53081-z)

## Que faut-il regarder dans le prochain article ?

Commencer par **l’unité que les auteurs ont comptée**. Chez SHEPHERD, un gène bien classé oriente la prochaine investigation. Dans l’étude postopératoire, une réponse correcte est un texte validé par des cliniciens. Chez TrialGPT, une minute gagnée mesure le temps de présélection. Ces trois résultats répondent à trois questions différentes. [SHEPHERD](https://www.nature.com/articles/s41746-025-01749-1) · [Étude postopératoire](https://www.mdpi.com/2306-5354/13/10/1097) · [TrialGPT](https://www.nature.com/articles/s41467-024-53081-z)

<figure>

![SHEPHERD mesure un rang, le test postopératoire un nombre de réponses correctes et le pilote de TrialGPT un temps de présélection.](./graphes-rag-medecine/mesures.svg)

<figcaption>Pour comparer deux résultats, regardez d’abord ce qui a été compté. Schéma de synthèse du billet.</figcaption>
</figure>

Puis demander **quelle erreur le protocole aurait pu laisser passer**. Un gène peut remonter dans le classement sans que le diagnostic soit confirmé plus tôt. Une phrase peut citer le bon séjour et y ajouter un détail erroné. Une présélection peut aller plus vite tout en écartant un candidat. C’est souvent en formulant cette erreur concrète que l’on comprend quelle étude devrait venir ensuite.

**Périmètre de la revue.** Cette revue narrative repose sur une recherche web ciblée en anglais, arrêtée au 12 décembre 2026. Les recherches ont croisé les termes « biomedical knowledge graph », « retrieval-augmented generation » et « medical GraphRAG » avec les tâches étudiées, notamment « drug repurposing », « rare disease diagnosis », « electronic health records », « radiology reports » et « clinical trial matching ». La sélection privilégie les travaux originaux et les ressources de leurs auteurs qui décrivent les données, la tâche et le mode d’évaluation. Elle couvre les graphes de connaissances biomédicales et les systèmes de recherche documentaire associés. Les réseaux de contacts épidémiologiques et l’analyse géométrique des images appelleraient une autre revue.
