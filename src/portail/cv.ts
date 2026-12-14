import { lien, lienSite } from '../lib/lien';

export const langues = ['fr', 'en'] as const;
export type Langue = (typeof langues)[number];

export function parcours(langue: Langue) {
  const t = (fr: string, en: string) => langue === 'fr' ? fr : en;
  return {
    titre: t('Responsable IA & ingénieur senior', 'AI Lead & Senior Engineer'),
    profil: t(
      'Après sept ans en R&D industrielle, j’ai rejoint Logiroad pour développer des systèmes de vision par ordinateur. J’y ai dirigé une équipe de quatre personnes et déployé des agents LLM. J’ai aussi créé AlgiaGraph, un outil open source pour explorer la littérature médicale sur la douleur chronique.',
      'After seven years in industrial R&D, I joined Logiroad to build computer vision systems. I went on to lead a team of four and deploy LLM agents. I also built AlgiaGraph, an open-source tool for exploring medical research on chronic pain.',
    ),
    competences: [
      [t('Vision et robotique', 'Computer vision and robotics'), t('Segmentation, suivi d’objets, reconstruction 3D, ROS 2', 'Segmentation, object tracking, 3D reconstruction, ROS 2')],
      [t('Traitement du langage (NLP)', 'Natural language processing'), t('Classification de textes, agents LLM, graphes de connaissances', 'Text classification, LLM agents, knowledge graphs')],
      [t('Ingénierie IA et MLOps', 'AI engineering and MLOps'), 'Python, PyTorch, FastAPI, PostgreSQL, Kubernetes, Azure'],
    ],
    postes: [
      {
        date: '2021 – 2026', entreprise: 'Logiroad',
        role: t('Ingénieur IA, Product Owner, puis responsable IA', 'AI Engineer, Product Owner, then AI Lead'),
        faits: [
          [t('Vision par ordinateur', 'Computer vision'), t('Développement et mise en production d’un système qui suit les fissures d’une image à l’autre et cartographie les dégradations routières.', 'Built and deployed a system that tracks cracks across video frames and maps road damage.')],
          [t('Agents LLM', 'LLM agents'), t('Avec les experts routiers, j’ai réduit le temps de vérification et de correction des annotations à environ 5 s par image, contre 10 à 20 s auparavant.', 'Worked with road engineers to build agents that cut annotation review and correction time from 10–20 seconds to about 5 seconds per image.')],
          [t('Robotique', 'Robotics'), t('Programmation des trajectoires 3D d’un robot autonome pour Michelin, avec ROS 2 et un jumeau numérique.', 'Used ROS 2 and a digital twin to program 3D trajectories for an autonomous robot at Michelin.')],
          [t('Contrôle qualité', 'Quality inspection'), t('Conception et test d’IAprenti, un prototype qui signale à un expert les anomalies détectées sur des pièces industrielles.', 'Built and tested IAprenti, a prototype that flags anomalies on industrial parts for expert review.')],
        ],
        resume: t('Les trois postes chez Logiroad', 'Three roles at Logiroad'),
        details: [
          t('Responsable IA (2024–2026). J’ai défini les priorités de l’équipe et formé les annotateurs. Pour adapter la détection et la segmentation à de nouvelles caméras, j’ai évalué les modèles sur des images de référence validées par les experts. J’ai déployé les services Python sur Azure Kubernetes Service.', 'AI Lead (2024–2026). I set team priorities and trained annotators. To adapt detection and segmentation models to new cameras, I evaluated them against reference images reviewed by road engineers. I deployed Python services on Azure Kubernetes Service.'),
          t('Product Owner (2023). Pour Logiroad Center, j’ai traduit les besoins des utilisateurs en priorités de développement et contrôlé la qualité des résultats en production.', 'Product Owner (2023). I prioritised features for Logiroad Center based on user needs and reviewed results after release.'),
          t('Ingénieur IA (2021–2023). J’ai travaillé un an sur la perception et la planification de trajectoires avec ROS 2 pour Michelin. Pour IAprenti, chaque défaut validé enrichissait la base de référence sans réentraîner le modèle.', 'AI Engineer (2021–2023). I spent a year working on robot perception and trajectory planning with ROS 2 for Michelin. In IAprenti, each confirmed defect became a reference example without the need to retrain the model.'),
        ],
      },
      {
        date: '2021 – 2022', entreprise: 'Sereniiti', role: t('Cofondateur', 'Co-founder'),
        description: t('J’ai conçu un assistant mobile qui aide à reformuler les messages susceptibles d’envenimer un échange. Son modèle, entraîné sur 11 000 phrases annotées en français et en anglais, analyse le texte directement sur le téléphone.', 'Built a mobile writing assistant to help people rephrase messages that might escalate a conflict. The model runs on the phone and was trained on 11,000 annotated sentences in French and English.'),
        resume: t('Comment fonctionne l’assistant sur mobile', 'How the mobile assistant works'),
        details: [
          t('Dans « Tu ne m’écoutes jamais », le mot « jamais » transforme une observation en généralisation. Le modèle classe la phrase pour proposer un conseil de reformulation.', 'In “You never listen to me”, the word “never” turns an observation into a generalisation. The model classifies the sentence to suggest how to rephrase it.'),
          t('Le modèle fondé sur BERT estimait plus précisément le score attribué par les annotateurs. Pour analyser les messages sur le téléphone, j’ai retenu un modèle de moins de 100 Mo fondé sur la fréquence des mots.', 'The BERT-based model predicted the annotators’ scores more accurately. For on-device analysis, I chose a model that uses word frequencies and takes up less than 100 MB.'),
        ],
      },
      {
        date: '2014 – 2021', entreprise: 'Wichard Group', role: t('Responsable de projets R&D', 'R&D Project Manager'),
        description: t('Pilotage de projets mécaniques, des essais utilisateurs à la mise en fabrication.', 'Led mechanical product development from user testing through to manufacturing.'),
      },
      {
        date: '2012 – 2014', entreprise: 'Alten / Airbus', role: t('Gestion de projet', 'Project management'),
        description: t('Coordination sur le programme A350 et amélioration des méthodes du bureau d’études.', 'Coordinated work on the A350 programme and improved engineering workflows.'),
      },
      {
        date: '2009 – 2012', entreprise: 'Bricks Studio & Snap’n See', role: t('Conception produit et UX', 'Product and UX design'),
        descriptionWeb: true,
        description: t('Conception et développement d’interfaces utilisateur.', 'Designed and developed user interfaces.'),
      },
    ],
    recherche: t('HyphaGraph extrait les résultats des études à l’aide de LLM. AlgiaGraph permet de les comparer par population et par traitement, puis de vérifier chaque résultat dans la publication d’origine.', 'HyphaGraph uses LLMs to extract findings from research papers. AlgiaGraph lets readers compare pain studies by population and treatment, then check each finding against the original text.'),
    enseignement: t('Enseignement du traitement automatique du langage (NLP) en master à l’Université Clermont Auvergne.', 'Taught natural language processing (NLP) to master’s students at Université Clermont Auvergne.'),
    projets: [
      [t('Cours Seedwy', 'Seedwy courses'), t('Leçons visuelles du collège au master, pensées pour les lecteurs dyslexiques.', 'Visual lessons from middle school to graduate level, designed with dyslexic readers in mind.'), lien(t('', 'en/'))],
      [t('Publications', 'Writing'), t('Articles sur l’IA, la recherche et la transmission des connaissances.', 'Articles on AI, research and teaching, in French.'), lienSite('blog/')],
      ['Brindilo', t('Fiches documentées sur les variétés de piments et guide de semis.', 'A reference guide to chilli pepper varieties and growing from seed.'), 'https://brindilo.com'],
    ],
    diplomes: [
      ['2021', 'MSc Data Science & Artificial Intelligence', 'Data ScienceTech Institute'],
      ['2009', t('Mastère spécialisé Marketing, Design et Création', 'Specialised Master in Marketing, Design and Creation'), 'Audencia / EDNA / Centrale Nantes'],
      ['2008', t('Diplôme d’ingénieur en conception de produits et systèmes industriels', 'Engineering degree in Industrial Product and Systems Design'), 'SIGMA Clermont'],
    ],
    langues: t('Français natif · Anglais professionnel', 'Native French · Professional proficiency in English'),
  };
}
