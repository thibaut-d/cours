---
titre: 'Des molécules au dossier patient, que font les graphes et le RAG en médecine ?'
date: 2026-12-12
extrait: 'Du choix d’un médicament au message envoyé à son médecin, huit familles d’usages des graphes et du RAG. Qu’a-t-on mesuré chez les patients et leurs proches ?'
categorie: article
etiquettes: [Médecine, Graphes de connaissances, RAG]
auteur: Thibaut Deveraux
image: ./graphes-rag-medecine/couverture.webp
---

« Ce patient a-t-il déjà reçu ce médicament ? » et « Ce médicament pourrait-il traiter cette maladie ? » Les deux questions citent le même produit. Pour répondre à la première, il faut retrouver une trace datée dans un dossier. Pour la seconde, on peut rapprocher les protéines sur lesquelles agit le médicament de celles qui interviennent dans la maladie. On obtient alors une piste à tester.

Et si c’était le patient qui posait la question ? « Depuis que je prends ce médicament, je me sens mal. Que faut-il préciser à mon médecin ? » À [Vanderbilt](https://news.vumc.org/2026/05/11/ai-assistant-to-help-vh-patients-ask-better-questions-of-care-teams/), un assistant aide déjà à rédiger ce genre de message. Pour savoir s’il est utile, on peut mesurer le temps que met l’équipe à répondre. Pour savoir s’il est sûr, il faut aussi chercher les situations où attendre une réponse exposerait la personne à un risque.

Ces questions traversent huit familles d’usages, de la recherche sur les médicaments à [l’accompagnement des patients et de leurs proches](#8-informer-orienter-et-accompagner-les-patients-et-leurs-proches). Trois gestes permettent de comprendre ce qu’apportent les graphes et la **génération augmentée par recherche** (RAG, pour *retrieval-augmented generation*).

- **Relier.** Dans un graphe de connaissances, chaque nœud représente un objet, par exemple un médicament ou une protéine. Le lien porte un sens précis, comme « se lie à ». On peut suivre plusieurs liens pour rapprocher deux objets.
- **Retrouver puis rédiger.** Un RAG documentaire cherche des passages pertinents, les fournit à un modèle de langage, puis lui fait rédiger une réponse. Le lecteur peut vérifier si le passage cité soutient la phrase produite.
- **Suivre des liens pour mieux chercher.** Dans un RAG guidé par un graphe, souvent appelé [**GraphRAG**](https://microsoft.github.io/graphrag/), les relations orientent la recherche. Pour une question sur un séjour, on peut partir du patient, suivre le lien vers la bonne hospitalisation, puis récupérer les événements associés et les notes qui les décrivent.

Pour suivre une relation entre deux publications, encore faut-il reconnaître le même concept sous deux noms. Le métathésaurus d’[**UMLS**](https://www.nlm.nih.gov/research/umls/about_umls.html) rapproche les termes employés dans différents vocabulaires médicaux. À une autre échelle, le programme [**Biomedical Data Translator**](https://ncats.nih.gov/research/research-activities/translator) du NIH vise à interroger ensemble des sources sur les symptômes, les mécanismes biologiques et les médicaments.

D’où vient un lien dans un graphe ? Dans [**SNOMED CT**](https://docs.snomed.org/snomed-ct-practical-guides/snomed-ct-starter-guide/5-snomed-ct-logical-model), la relation « est un type de » situe un concept clinique dans une classification. [**SemMedDB**](https://pubmed.ncbi.nlm.nih.gov/23044550/), présenté en 2012, extrait automatiquement des relations à partir des notices de PubMed. Pour interpréter un lien extrait, on peut revenir à la phrase d’origine et vérifier si les auteurs rapportaient une observation ou proposaient une hypothèse.

## 1. Chercher un nouvel usage ou un effet indésirable d’un médicament

En recherche pharmacologique, [**Hetionet**](https://het.io/) a réuni 29 ressources publiques dans un graphe. Un chemin peut relier un médicament à un gène, puis ce gène à une maladie. Himmelstein et ses collègues ont cherché quels types de chemins revenaient parmi 755 traitements connus. Ils ont ensuite classé plus de 200 000 couples médicament–maladie et confronté les prédictions à deux jeux externes de traitements. Leur analyse de l’épilepsie illustre la sortie du système, une liste de molécules à examiner. [Himmelstein et al., eLife, 2017](https://elifesciences.org/articles/26726)

<figure>

![Le composé est relié au gène par « binds » et à la maladie par « treats ». Le gène est aussi relié à la maladie.](./graphes-rag-medecine/het.webp)

<figcaption>Suivez le détour par le gène bleu. Un composé qui se lie à un gène associé à une maladie fournit une piste à examiner. La relation directe « traite » a un autre sens. Himmelstein et al., <a href="https://elifesciences.org/articles/26726/figures#fig1">figure 1A</a> (extrait), <a href="https://creativecommons.org/licenses/by/4.0/deed.fr">CC BY 4.0</a>.</figcaption>
</figure>

[**Decagon**](https://snap.stanford.edu/decagon/) pose une autre question. Deux médicaments pris ensemble sont-ils associés à un effet indésirable particulier ? Le modèle distingue 964 types d’effets et tente de retrouver des associations laissées de côté pendant l’apprentissage. [**TxGNN**](https://www.nature.com/articles/s41591-024-03233-x) s’intéresse pour sa part aux maladies pour lesquelles on connaît peu de traitements. Il s’appuie sur les ressemblances entre leurs réseaux biologiques pour classer des médicaments candidats sur 17 080 maladies. Dans les deux cas, retrouver une association connue permet de tester le classement. Établir la causalité d’un effet indésirable ou le bénéfice d’un traitement demande d’autres observations. [Decagon, Bioinformatics, 2018](https://cs.stanford.edu/~jure/pubs/drugcomb-ismb18.pdf) · [TxGNN, Nature Medicine, 2024](https://www.nature.com/articles/s41591-024-03233-x)

En amont du choix d’un médicament, une équipe peut chercher **sur quelle cible biologique agir**. [**Open Targets**](https://opentargets.org/) rassemble notamment des données génétiques et cliniques pour hiérarchiser les cibles associées à une maladie. Autre ressource ouverte, [**PrimeKG**](https://pubmed.ncbi.nlm.nih.gov/36732524/) a réuni 20 sources dans un graphe de plus de quatre millions de relations. Pour choisir une cible à tester, il reste à regarder quelles observations soutiennent la relation qui intéresse l’équipe.

Que faire quand il y a des millions de pistes ? Le projet [**MATRIX d’Every Cure**](https://docs.dev.everycure.org/getting_started/first_steps/matrix_pipeline/) réunit plusieurs graphes biomédicaux et attribue un score à chaque couple médicament–maladie de sa base. L’équipe médicale peut partir d’une maladie, examiner les médicaments en tête de liste et revenir aux données qui justifient de poursuivre une piste. [Présentation du projet et rôle des médecins](https://docs.dev.everycure.org/)

**Comment passe-t-on d’un candidat à une preuve clinique ?** En 2020, des chercheurs ont utilisé le graphe de [**BenevolentAI**](https://pmc.ncbi.nlm.nih.gov/articles/PMC7137985/) pour proposer le baricitinib, médicament déjà connu, comme piste contre la COVID-19. L’essai [**RECOVERY**](https://pubmed.ncbi.nlm.nih.gov/35908569/) a ensuite comparé deux groupes tirés au sort parmi **8 156 patients hospitalisés**. À 28 jours, 514 des 4 148 patients recevant le baricitinib en plus des soins habituels étaient décédés (12 %), contre 546 des 4 008 patients recevant les soins habituels seuls (14 %). Le graphe a servi à choisir une piste. La comparaison entre groupes a permis d’estimer l’effet du médicament dans cette population.

La provenance d’un lien compte aussi pour les effets indésirables. Le projet français [**PGxO/PGxLOD**](https://pubmed.ncbi.nlm.nih.gov/30999867/) rapproche des observations sur une variation génétique, un médicament et la réponse au traitement. Il conserve leur origine. Quand deux sources signalent le même effet, on peut ainsi vérifier si l’une reprend une publication ou si elle apporte une observation indépendante.

## 2. Orienter l’enquête diagnostique dans les maladies rares

Une équipe de génétique dispose d’une liste de gènes candidats après séquençage. **Lequel examiner en premier ?** [**SHEPHERD**](https://www.nature.com/articles/s41746-025-01749-1) part des signes observés chez la personne, son **phénotype**. Son graphe relie ces signes à des maladies et à des gènes. Deux signes qui, pris séparément, orientent vers de nombreuses maladies peuvent, ensemble, rapprocher le dossier d’un petit groupe de candidats.

<figure>

![Les signes observés et les gènes candidats alimentent SHEPHERD. Le graphe permet de classer les gènes à examiner.](./graphes-rag-medecine/shepherd.svg)

<figcaption>Les deux entrées viennent du dossier. À la sortie, l’équipe de génétique dispose d’un ordre dans lequel examiner les candidats. Schéma de synthèse du billet.</figcaption>
</figure>

Alsentzer et ses collègues ont constitué une cohorte de 465 personnes déjà dotées d’un diagnostic moléculaire dans le réseau américain des maladies non diagnostiquées. Ce choix permet de regarder à quel rang remonte le gène en cause. Pour savoir si l’outil raccourcit l’errance diagnostique, il faudrait aussi suivre des personnes au moment où la réponse est encore inconnue et mesurer le délai jusqu’à confirmation. [SHEPHERD, npj Digital Medicine, 2025](https://www.nature.com/articles/s41746-025-01749-1)

Que se passe-t-il si le séquençage a déjà eu lieu et que la première analyse est restée sans réponse ? Les connaissances sur les maladies rares évoluent. Le module [**HOOM d’Orphanet**](https://sciences.orphadata.com/hoom/) relie des maladies aux signes décrits dans un vocabulaire partagé. L’initiative [**Monarch**](https://pmc.ncbi.nlm.nih.gov/articles/PMC10767791/) rassemble aussi des liens entre gènes et signes observés chez différentes espèces.

[**Exomiser**](https://www.nature.com/articles/s41525-024-00456-2) permet de réexaminer les variations de l’ADN d’une personne à la lumière de ses signes cliniques et des connaissances actualisées. Dans le projet britannique *100,000 Genomes*, les chercheurs ont repris **24 015 dossiers restés sans diagnostic**. Après réanalyse et examen des résultats, ils ont identifié **463 diagnostics supplémentaires**, soit environ 2 % des dossiers repris. On connaît ici le nombre de diagnostics retrouvés. Le délai qu’aurait gagné une personne si son dossier avait été réexaminé plus tôt reste une autre question.

[**DeepRare**](https://www.nature.com/articles/s41586-025-10097-9) propose, pour chaque diagnostic envisagé, un raisonnement que le clinicien peut confronter aux publications citées. Il combine la description des signes, les résultats génétiques et plusieurs outils spécialisés. Sur **168 cas** de l’hôpital Xinhua disposant de données cliniques et génétiques, le diagnostic de référence arrivait en tête dans **69,1 %** des cas avec DeepRare et **55,9 %** avec Exomiser. Les 463 diagnostics britanniques et ces pourcentages répondent à deux questions différentes. Combien de dossiers a-t-on pu résoudre ? À quel rang retrouve-t-on une réponse déjà connue ? [Comparaison des deux systèmes](https://pubmed.ncbi.nlm.nih.gov/41708847/)

## 3. Répondre à une question médicale avec des sources

Quand un soignant interroge la littérature, deux erreurs sont possibles dès le départ. Le moteur peut manquer le bon document. Le modèle peut aussi disposer du bon passage et en tirer une conclusion trop large. [**MIRAGE**](https://aclanthology.org/2024.findings-acl.372/) permet d’étudier ces deux étapes en faisant varier le corpus, le moteur de recherche et le modèle sur 7 663 questions issues de cinq jeux d’évaluation. [**Almanac**](https://pubmed.ncbi.nlm.nih.gov/38343631/) se rapproche d’une question formulée en pratique. Sur 314 questions de neuf spécialités, un panel médical a mieux classé ses réponses que celles des assistants comparés pour l’exactitude et la complétude. L’objet évalué reste la réponse écrite. [MIRAGE, Findings of ACL, 2024](https://aclanthology.org/2024.findings-acl.372/) · [Almanac, NEJM AI, 2024](https://pubmed.ncbi.nlm.nih.gov/38343631/)

Que peut aller chercher le modèle si la connaissance existe déjà sous forme de graphe ? Dès 2024, [**KG-RAG**](https://pmc.ncbi.nlm.nih.gov/articles/PMC11441322/) utilisait [**SPOKE**](https://pubmed.ncbi.nlm.nih.gov/36759942/), un graphe biomédical préexistant. À partir d’une maladie reconnue dans la question, le système retrouve son voisinage dans SPOKE, sélectionne les faits pertinents et les transmet au modèle pour qu’il rédige sa réponse. Les auteurs ont évalué le résultat sur des questions biomédicales. Un lien utile écarté à la recherche manque ensuite au modèle.

Comment faire quand le point de départ est un ensemble de documents à exploiter ? [**MedGraphRAG**](https://aclanthology.org/2025.acl-long.1381/) relie les termes d’un document à des publications médicales et à des définitions. Il peut ainsi retrouver à la fois un élément mentionné dans la question et une source qui l’éclaire. Les auteurs ont évalué cette approche sur neuf jeux de questions médicales, deux jeux de vérification d’affirmations et une épreuve de rédaction longue. [Wu et al., ACL, 2025](https://aclanthology.org/2025.acl-long.1381/)

<figure>

![Des traits relient les entités des livres et articles médicaux, en bleu, aux entrées des vocabulaires médicaux, en vert.](./graphes-rag-medecine/medgraphrag.webp)

<figcaption>La couche bleue rassemble les publications et les ouvrages. La couche verte relie leurs termes à un vocabulaire commun. On peut ainsi remonter d’une définition au texte qui emploie le terme. Wu et al., <a href="https://aclanthology.org/2025.acl-long.1381.pdf#page=3">figure 1</a> (extrait), <a href="https://creativecommons.org/licenses/by/4.0/deed.fr">CC BY 4.0</a>.</figcaption>
</figure>

Une étude sur les questions postopératoires offre une comparaison directe. Trois cliniciens ont évalué à l’aveugle les réponses à **250 questions**. Ils ont jugé correctes 237 réponses du RAG documentaire et 242 du système hybride. L’écart de cinq réponses reste statistiquement incertain après correction. De plus, le système hybride élargit aussi la requête et effectue une seconde recherche. Quelle part du gain attribuer au graphe seul ? L’expérience laisse la question ouverte. Sur les questions relevant d’une urgence, les deux systèmes obtiennent seulement 75 % de réponses correctes. [Comparaison postopératoire, Bioengineering, 2026](https://www.mdpi.com/2306-5354/13/10/1097)

En cancérologie, une même anomalie génétique peut se rencontrer dans plusieurs types de tumeurs. **Pour quel cancer le traitement a-t-il été autorisé ?** À Dana-Farber, une équipe a relié un RAG au [**Molecular Oncology Almanac (MOAlmanac)**](https://www.nature.com/articles/s43018-021-00243-3). L’outil recherche les associations documentées entre type de cancer, anomalie et traitement. Les auteurs ont testé ses réponses sur des questions construites pour l’étude et sur celles d’oncologues en exercice. [Évaluation du RAG en oncologie de précision](https://pubmed.ncbi.nlm.nih.gov/41544626/)

Des cliniciens peuvent aussi interroger des services comme [**OpenEvidence**](https://www.openevidence.com/). Une [comparaison de huit assistants](https://pubmed.ncbi.nlm.nih.gov/42845635/) a porté sur douze questions cliniques générées pour le test. Elle renseigne sur les éléments présents dans les réponses. Pour observer ce qui se passe au moment d’une décision, il faut entrer dans le service où l’outil est utilisé.

## 4. Exploiter le dossier et repérer les messages urgents

« Quel traitement figure dans la note de sortie de ce séjour ? » Ici, la bonne source est locale. Une recherche peut retrouver le bon médicament tout en citant une hospitalisation antérieure. Le graphe sert à conserver le lien entre **la personne, le séjour et l’événement**. Les notes en texte libre apportent les détails que les champs structurés laissent de côté.

<figure>

![Dans le graphe, le patient est relié à une admission. Le diagnostic, le compte rendu radiologique et la note de sortie dépendent de cette admission.](./graphes-rag-medecine/ehr.webp)

<figcaption>Partez du patient en haut, descendez vers son séjour, puis suivez la branche de droite jusqu’à sa note de sortie. Le séjour intermédiaire permet de retrouver la note qui concerne la question. Thio, Lewis, Denaxas et Dobson, <a href="https://doi.org/10.3389/fdgth.2026.1780700">figure 1</a> (extrait), <a href="https://creativecommons.org/licenses/by/4.0/deed.fr">CC BY 4.0</a>.</figcaption>
</figure>

Avec [**MediGRAF**](https://www.frontiersin.org/journals/digital-health/articles/10.3389/fdgth.2026.1780700/full), une équipe a testé cette combinaison sur dix dossiers dépersonnalisés de la base hospitalière américaine [MIMIC-IV](https://physionet.org/content/mimiciv/3.1/). Sur les 31 questions de difficulté intermédiaire, la recherche par requête dans le graphe seul a retrouvé la réponse attendue dans 51,6 % des cas. Le système hybride l’a retrouvée dans les 31 cas. Les auteurs précisent que leur mesure ne permettait pas de calculer la précision de tout le texte ajouté. Le chiffre de 31 sur 31 dit donc que le fait attendu a été retrouvé. La justesse de chaque détail supplémentaire et le transfert à un autre hôpital restent à établir. [Étude sur les dossiers MIMIC-IV, Frontiers in Digital Health, 2026](https://www.frontiersin.org/journals/digital-health/articles/10.3389/fdgth.2026.1780700/full)

Aux urgences de Haïfa, [**SHAKED**](https://www.nature.com/articles/s41591-026-04601-5) a été évalué **pendant la prise en charge**. Cet assistant combine plusieurs modèles, des données du dossier et un module RAG pour répondre avec des sources. Des experts ont jugé appropriées **99 des 100 sorties examinées**. Dans le même temps, la durée de passage aux urgences était de **4,9 heures dans chacune des deux unités comparées**. La première mesure porte sur les suggestions, la seconde sur le parcours des patients. L’étude évalue le système complet et laisse ouverte la contribution propre du RAG.

Avec [**ChatRWD**](https://journals.sagepub.com/doi/10.1177/20552076251348850), la question change d’échelle. Une équipe veut connaître les résultats observés **chez un groupe de patients**. L’outil traduit la question en critères de sélection, forme la cohorte, lance une analyse et en résume les résultats. Avant d’interpréter un chiffre, il faut vérifier qui a été inclus. Une erreur sur la date du traitement peut, par exemple, changer le groupe étudié.

Le dossier permet aussi de poser une question tournée vers l’avenir : **quels signes précèdent un diagnostic documenté ?** Dès 2017, [**GRAM**](https://www.kdd.org/kdd2017/papers/view/gram-graph-based-attention-model-for-healthcare-representation-learning) utilisait la hiérarchie des concepts médicaux pour prédire les diagnostics codés lors de visites ultérieures. Un diagnostic rare pouvait ainsi bénéficier des informations apprises sur sa catégorie plus générale.

[**SPOKEsigs**](https://pubmed.ncbi.nlm.nih.gov/34915552/) a relié les dossiers de **5 752 personnes** au graphe SPOKE. Les chercheurs sont remontés trois ans avant le diagnostic documenté de sclérose en plaques et ont comparé les scores des futurs cas à ceux des témoins. L’aire sous la courbe était de **0,83** : pour une paire cas–témoin tirée au hasard, le modèle attribuait le score le plus élevé au futur cas environ 83 fois sur 100. Pour savoir si une alerte avancerait réellement le diagnostic, il faudrait la présenter aux soignants puis suivre les patients.

D’autres outils interviennent à la clôture ou à la reprise d’un dossier. Aux urgences, un [**RAG d’aide au codage**](https://pubmed.ncbi.nlm.nih.gov/42932607/) s’est appuyé sur plus d’un million de passages antérieurs pour proposer un code de diagnostic. Des évaluateurs ont comparé à l’aveugle les codes proposés et ceux initialement saisis. En France, un [**prototype de l’AP-HP et du Limics**](https://sante.sorbonne-universite.fr/actualites/vers-une-medecine-mieux-personnalisee-grace-lia) cherche dans les documents d’un patient les éléments nécessaires à un résumé. L’équipe décrit un usage envisagé pour les transmissions et les réunions de spécialistes. Le gain de temps en service reste à mesurer.

**Quel message lire en premier ?** À Vanderbilt, des chercheurs ont repris **1 020 messages** envoyés par des patients. Ils ont construit un graphe à partir de **225 protocoles** de triage infirmier. La version du GraphRAG qui cherchait dans des résumés de groupes de notions liées a repéré 98 % des messages classés comme urgents dans l’évaluation. Reste à mesurer le délai de prise en charge quand l’équipe reçoit effectivement une alerte. [Étude rétrospective sur le tri des messages](https://pubmed.ncbi.nlm.nih.gov/40220286/)

## 5. Décrire ce que montre une image médicale

« Opacité à droite » et « absence d’opacité à droite » ont presque tous leurs mots en commun. En radiologie, perdre la négation change pourtant le résultat. [**RadGraph**](https://www.physionet.org/content/radgraph/1.0.0/) représente les observations d’un compte rendu, leur localisation anatomique et leur degré de certitude. Il devient possible de vérifier si deux textes attribuent la même observation au même endroit. Cette première opération porte sur le texte du radiologue. [RadGraph, jeu de données et protocole d’annotation, PhysioNet, 2021](https://www.physionet.org/content/radgraph/1.0.0/)

<figure>

![Dans « absence d’opacité à droite », l’observation est une opacité, son statut est absent et la localisation mentionnée est le côté droit.](./graphes-rag-medecine/radgraph.svg)

<figcaption>Le mot « opacité » suffit pour retrouver la phrase. Pour en restituer le sens, il faut aussi conserver « absence » et « à droite ». Exemple fictif du billet, inspiré des catégories de RadGraph.</figcaption>
</figure>

Un RAG multimodal utilise aussi l’image. Dans une étude sur des radiographies thoraciques, un modèle extrait d’abord des indices du cliché. Ils servent à retrouver des comptes rendus proches dans les données d’entraînement. Un modèle de langage rédige ensuite un compte rendu pour le cliché examiné. Sur seize configurations expérimentales, les auteurs rapportent de meilleurs scores avec la recherche que sans elle, y compris selon RadGraph. Une difficulté subsiste dès qu’un compte rendu voisin mentionne une anomalie absente du cliché actuel. Pour vérifier ce détail, il faut revenir à l’image. [Étude de génération de comptes rendus, Procedia Computer Science, 2026](https://www.sciencedirect.com/science/article/pii/S1877050926000967)

En anatomopathologie, le médecin examine au microscope un prélèvement de tissu. À quoi comparer la forme des cellules qu’il observe ? [**Patho-AgenticRAG**](https://ojs.aaai.org/index.php/AAAI/article/download/40239/44200) retrouve des pages de manuels où l’illustration et le texte qui l’explique restent ensemble. Les tests portent sur des questions à choix multiple et des questions posées à partir d’images. Pour mesurer l’aide apportée au médecin, il faudrait aussi comparer ses lectures de prélèvements avec et sans ces pages de référence.

## 6. Apparier un dossier aux critères d’un essai clinique

Une personne a le diagnostic recherché par un essai. Le protocole exige aussi un traitement antérieur précis. Si la note médicale ne le mentionne pas, l’équipe a une information à rechercher avant de se prononcer. [**TrialGPT**](https://www.ncbi.nlm.nih.gov/research/trialgpt/) décompose ce travail. Il retrouve les essais candidats, examine leurs critères un par un, indique les phrases pertinentes du dossier, puis classe les essais.

<figure>

![Pour chaque critère d’un essai, TrialGPT produit une explication, les éléments du dossier qui la soutiennent et une appréciation de l’éligibilité.](./graphes-rag-medecine/trial.webp)

<figcaption>Lisez une colonne à la fois. Pour vérifier le jugement porté sur un critère, la personne qui présélectionne les dossiers peut relire le passage retenu comme preuve. Jin et al., <a href="https://www.nature.com/articles/s41467-024-53081-z/figures/1">figure 1b</a> (extrait), <a href="https://creativecommons.org/licenses/by/4.0/deed.fr">CC BY 4.0</a>.</figcaption>
</figure>

L’évaluation principale porte sur 183 patients synthétiques. Dans une expérience pilote distincte, des médecins ont examiné des couples patient–essai en oncologie avec ou sans assistance. Le temps de présélection a diminué de 42,6 % avec l’outil. C’est une mesure du travail de lecture. Pour connaître l’effet sur le recrutement, il faudrait suivre les personnes effectivement incluses et celles qu’une première sélection aurait écartées à tort. [Jin et al., Nature Communications, 2024](https://www.nature.com/articles/s41467-024-53081-z)

Une [**étude prospective sur OncoGraph et OncoAgents**](https://pubmed.ncbi.nlm.nih.gov/42004487/) a suivi la présélection de **3 804 patients**. Des logiciels spécialisés extraient les informations du dossier et s’appuient sur le graphe pour les rapprocher des critères des essais. Les oncologues ont confirmé **17 912 correspondances**. Une même personne peut en avoir plusieurs.

À Dana-Farber, [**MatchMiner**](https://www.nature.com/articles/s41698-022-00312-5) traduit les critères cliniques et génétiques en règles que le logiciel peut appliquer aux dossiers. En cinq ans, les auteurs ont relié son utilisation à **166 consentements à un essai, pour 159 patients**. On suit ici la démarche jusqu’à la signature. Il reste encore à vérifier l’admission définitive dans l’essai et le début du traitement.

En oncologie, la question arrive parfois avec un résultat de séquençage tumoral. [**OncoKB**](https://faq.oncokb.org/) aide à interpréter une altération génétique selon le type de cancer et le niveau de preuve disponible. Le [**Molecular Tumor Board Portal**](https://www.nature.com/articles/s43018-022-00332-x) de Cancer Core Europe met ces connaissances structurées à disposition d’une réunion de spécialistes. Dans la cohorte décrite, le comité a recommandé à 36 % des patients l’un des groupes de traitement de l’essai *Basket of Baskets*. Pour savoir combien ont effectivement rejoint l’essai et avec quel résultat, il faut suivre les étapes après cette réunion.

## 7. Rassembler les études qui répondent à une même question

Pour préparer une revue sur un traitement, la première difficulté arrive avant le résumé. Deux études peuvent employer des mots proches mais mesurer des résultats différents, ou observer les patients à des échéances différentes. Les réunir dans un même calcul peut changer le sens du chiffre obtenu.

[**Cochrane Linked Data**](https://data.cochrane.org/concepts/) décrit les revues et les études qu’elles incluent sous forme de graphes. La grille [**PICO**](https://data.cochrane.org/ontologies/) relie quatre éléments. Reprenons l’exemple de [RECOVERY](https://pubmed.ncbi.nlm.nih.gov/35908569/).

- **Population** — les personnes hospitalisées pour la COVID-19.
- **Intervention** — le baricitinib ajouté aux soins habituels.
- **Comparateur** — les soins habituels seuls.
- **Résultat mesuré** — la mortalité à 28 jours.

Une étude sur les mêmes patients et le même médicament peut mesurer le délai avant la sortie de l’hôpital. Si la revue porte sur la mortalité, il faut retrouver dans cette étude le nombre de décès à la bonne échéance avant de l’inclure dans le calcul.

[**TrialMind**](https://www.nature.com/articles/s41746-025-01840-7) aide l’équipe à chercher les études, à les trier selon les critères de la revue, puis à en extraire les résultats. Son évaluation repose sur **100 revues systématiques publiées en oncologie**, regroupant **2 220 études**. Les chercheurs peuvent ainsi vérifier si l’outil retrouve les études retenues par les auteurs et s’il extrait les mêmes valeurs. Une étude pertinente manquée à la recherche restera absente de la synthèse, même si toutes les valeurs extraites ensuite sont exactes.

<figure>

![Une question de revue conduit à chercher les études, à appliquer les critères de sélection, puis à vérifier les valeurs extraites dans chaque article.](./graphes-rag-medecine/trialmind.svg)

<figcaption>À chaque étape de TrialMind, le lecteur dispose d’un point de contrôle. Pour un résultat chiffré, revenir à l’article permet de vérifier ce qui a été mesuré et à quelle échéance. Schéma de synthèse du billet.</figcaption>
</figure>

## 8. Informer, orienter et accompagner les patients et leurs proches

**Que faut-il dire à mon médecin ?** Revenons au message du début. Dans le portail [**My Health at Vanderbilt**](https://news.vumc.org/2026/05/11/ai-assistant-to-help-vh-patients-ask-better-questions-of-care-teams/), le patient peut demander de l’aide avant l’envoi. Le RAG recherche les consignes de triage adaptées au problème, pose quelques questions et propose un message que la personne peut corriger. Vanderbilt suit le délai de réponse des équipes. L’étude des 1 020 messages présentée plus haut portait sur une autre étape, le tri à la réception.

**Où retrouver les explications de l’équipe ?** À Genève, [**confIAnce**](https://www.hug.ch/base-connaissance-chatbot-smpr/faq-chatbot-confiance) cherche dans les recommandations de médecine générale des Hôpitaux universitaires de Genève et dans leurs pages d’information. Il reformule ces contenus en langage courant. Les HUG ont lancé une [évaluation avec des patients et des professionnels](https://recherche.hug.ch/etudes/etude-sur-levaluation-du-chatbot-confiance-des-hug).

**Une explication claire suffit-elle à rassurer ?** Avant un scanner, 43 patients ont d’abord reçu les explications de l’assistant [**PIA**](https://pubmed.ncbi.nlm.nih.gov/40119020/) et 43 celles d’un médecin. Les deux groupes ont donné des notes élevées et proches à la clarté des informations et à leur propre compréhension. En revanche, les patients ont jugé que le médecin apaisait mieux leurs inquiétudes. Sur ce point, la note moyenne était de **8,30 sur 10** pour la consultation médicale et de **6,46** pour l’assistant.

En oncologie, l’université de Californie à San Francisco étudie [**OpenEvidence CareConnect**](https://clinicaltrials.ucsf.edu/trial/NCT07512271) auprès de patientes atteintes d’un cancer du sein. L’essai en cours examine notamment la sécurité et l’exactitude des réponses aux questions des patientes.

**Qu’est-ce que la personnalisation change ?** Pour une personne en dialyse, une question sur l’alimentation peut dépendre de sa dernière prise de sang. Dans un [**essai pilote randomisé en Corée du Sud**](https://www.i-jmr.org/2026/1/e96501), deux assistants cherchaient dans les mêmes recommandations de néphrologie. À la question « Puis-je manger des bananes ? », l’un donnait une réponse générale. L’autre demandait le dernier taux de potassium du patient si cette valeur manquait. Les chercheurs montrent les deux versions dans leurs [captures d’interface](https://www.i-jmr.org/2026/1/e96501#figure2).

Un troisième groupe recevait les soins habituels. **42 personnes ont terminé les quatre semaines de suivi**, soit 14 par groupe. Les chercheurs leur ont demandé dans quelle mesure elles avaient encore besoin d’informations.

<figure>

![Besoin d’information sur les médicaments à quatre semaines, de 1 à 5. Moyennes déclarées : RAG personnalisé 2,93 ; RAG généraliste 3,86 ; soins habituels 3,71. Un score plus bas indique un besoin moindre.](./graphes-rag-medecine/dialyse.svg)

<figcaption>Chaque point représente la moyenne de 14 personnes. L’écart entre les deux assistants est statistiquement significatif. La comparaison avec les soins habituels reste incertaine dans ce petit essai. Graphique du billet d’après le <a href="https://www.i-jmr.org/2026/1/e96501#table3">tableau 3 de Hwang et al.</a></figcaption>
</figure>

Les utilisateurs du RAG personnalisé ont déclaré moins de besoins d’information sur les médicaments et l’alimentation que ceux du RAG généraliste. À quatre semaines, les chercheurs n’ont toutefois pas observé de différence significative entre groupes sur les connaissances ou l’adhésion au traitement.

**Qu’a-t-on appris à la sortie de l’hôpital ?** Dans un [**essai sur le diabète de type 2**](https://doi.org/10.1002/nop2.71006), Peng et Cao ont réparti au hasard **123 patients** entre deux groupes. Tous recevaient l’éducation habituelle de l’équipe infirmière. Un groupe pouvait aussi interroger un RAG. Parmi les **120 personnes évaluées à la sortie**, ce groupe avait de meilleurs scores de connaissances et des glycémies plus basses à jeun et deux heures après un repas. La durée de cet effet après le retour à domicile reste à établir.

**Et quand c’est un proche qui cherche de l’aide ?** Une personne qui accompagne un proche atteint de démence peut se demander comment réagir lorsqu’il refuse un soin. [**CareBuddy**](https://aging.jmir.org/2025/1/e78759) cherche des éléments de réponse dans une base de questions et de conseils. L’application propose aussi une ligne d’aide et des échanges entre proches. Les deux phases pilotes ont évalué la facilité d’utilisation et l’acceptation de l’ensemble. Pour isoler l’effet du chatbot sur la charge des aidants, il faudrait comparer deux versions de l’application.

**Quand consulter ?** En Afrique du Sud, le service de santé maternelle [**MomConnect**](https://www.nature.com/articles/s44360-026-00125-x) donne accès sur WhatsApp à l’outil d’orientation [**Ada**](https://pmc.ncbi.nlm.nih.gov/articles/PMC12004029/). Ici, le graphe est un réseau bayésien. Il relie signes et maladies et permet de réviser les probabilités à mesure que la personne répond. Après l’échange, **266 répondantes sur 596** ont changé d’intention concernant le recours aux soins. Pour juger la pertinence de chaque changement, il faudrait connaître la situation clinique et les soins effectivement reçus.

**Qui relit les échanges jugés rassurants ?** En Allemagne, les chercheurs ont suivi **2 035 conversations** pendant les 129 premiers jours d’ouverture au public de [**jAImes**](https://pubmed.ncbi.nlm.nih.gov/42761851/), un RAG d’information sur la maladie de Parkinson. Ils ont fait relire par des experts des échanges signalés par le contrôle automatique. Puis ils ont tiré au sort 100 conversations que ce contrôle avait jugées bonnes.

**Quatre de ces 100 conversations contenaient une erreur cliniquement critique.** L’enquête a notamment révélé qu’un appel à l’aide pouvait passer sans déclencher l’orientation prévue vers les urgences. Le chiffre de quatre sur cent concerne le seul échantillon tiré parmi les échanges jugés bons. Pour connaître la fréquence des erreurs dans l’ensemble du service, il faut aussi tenir compte des autres catégories de conversations.

## Que faut-il regarder dans le prochain article ?

Commencer par **l’unité que les auteurs ont comptée**. Chez SHEPHERD, un gène bien classé oriente la prochaine investigation. Dans l’étude postopératoire, une réponse correcte est un texte validé par des cliniciens. Chez TrialGPT, une minute gagnée mesure le temps de présélection. Ces trois résultats répondent à trois questions différentes. [SHEPHERD](https://www.nature.com/articles/s41746-025-01749-1) · [Étude postopératoire](https://www.mdpi.com/2306-5354/13/10/1097) · [TrialGPT](https://www.nature.com/articles/s41467-024-53081-z)

<figure>

![SHEPHERD mesure un rang, le test postopératoire un nombre de réponses correctes et le pilote de TrialGPT un temps de présélection.](./graphes-rag-medecine/mesures.svg)

<figcaption>Pour comparer deux résultats, regardez d’abord ce qui a été compté. Schéma de synthèse du billet.</figcaption>
</figure>

Puis demander **quelle erreur le protocole aurait pu laisser passer**. Une présélection peut aller plus vite tout en écartant un candidat. Dans une messagerie médicale, chronométrer la réponse de l’équipe laisse de côté le cas du patient qui aurait dû être orienté immédiatement. La prochaine fois qu’une étude annoncera que son assistant sait repérer les situations urgentes, je chercherai dans la méthode qui a relu les conversations pour lesquelles aucune alerte n’a été déclenchée.

**Périmètre de la revue.** Cette revue narrative repose sur une recherche ciblée en français et en anglais, arrêtée au 12 décembre 2026. Les recherches ont croisé « biomedical knowledge graph », « retrieval-augmented generation » et « medical GraphRAG » avec les tâches des huit familles. La recherche consacrée aux patients et aux proches a inclus les portails hospitaliers, l’éducation thérapeutique, l’orientation, l’aide aux aidants et la surveillance des échanges après déploiement.

Une [revue de portée publiée dans le JMIR](https://www.jmir.org/2026/1/e90046) a recensé **140 études sur 157** dont toute l’évaluation se déroulait hors des conditions réelles d’utilisation. Pour repérer les travaux qui vont plus loin, j’ai recherché dans les publications originales qui avait utilisé chaque outil et ce que les équipes avaient mesuré. Les registres d’essais et les pages des institutions précisent aussi ce qui est en cours d’évaluation. La sélection couvre les graphes de connaissances, les réseaux probabilistes d’orientation et les systèmes de recherche documentaire associés. Les réseaux de contacts épidémiologiques et l’analyse géométrique des images appelleraient une autre revue.
