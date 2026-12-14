import { lien, lienSite } from '../lib/lien';

export const langues = ['fr', 'en'] as const;
export type Langue = (typeof langues)[number];

export function parcours(langue: Langue) {
  const t = (fr: string, en: string) => langue === 'fr' ? fr : en;
  return {
    titre: t('Responsable IA & ingénieur senior', 'AI Lead & Senior Engineer'),
    profil: t(
      'En cinq ans chez Logiroad, j’ai développé des systèmes de vision qui transforment des vidéos en cartes de dégradations routières. Mon parcours en R&D industrielle m’a aussi conduit à travailler sur la robotique et le contrôle qualité.',
      'Over five years at Logiroad, I developed computer vision systems that turn road footage into maps of pavement damage. My background in industrial R&D also led me to work on robotics and quality inspection.',
    ),
    competences: [
      [t('Vision par ordinateur', 'Computer vision'), t('Détection, segmentation, suivi d’objets, reconstruction 3D', 'Detection, segmentation, object tracking, 3D reconstruction')],
      [t('IA générative et langage', 'Generative AI and NLP'), t('Agents LLM, BERT, graphes de connaissances', 'LLM agents, BERT, knowledge graphs')],
      [t('Mise en production (MLOps)', 'Production engineering (MLOps)'), 'Python, FastAPI, PostgreSQL, Kubernetes, CVAT'],
    ],
    postes: [
      {
        date: '2021 – 2026', entreprise: 'Logiroad',
        role: t('Ingénieur IA, Product Owner, puis responsable IA', 'AI Engineer, Product Owner, then AI Lead'),
        faits: [
          t('Encadrement d’une équipe de quatre personnes. Définition des priorités et évaluation des modèles avec les experts routiers.', 'Led a team of four. Set priorities and evaluated models with road engineers.'),
          t('Conception de la chaîne de traitement vidéo, de la détection des défauts à leur localisation sur la chaussée.', 'Designed the video pipeline to detect defects and locate them on the road surface.'),
          t('Robotique et jumeau numérique pour Michelin. Contrôle visuel de pièces industrielles en collaboration avec un expert métier dans le cadre du projet IAprenti.', 'Worked on robotics and a digital twin with Michelin, and on visual inspection of industrial parts with domain experts on the IAprenti project.'),
        ],
        details: [
          t('Responsable IA (2024–2026). Organisation de l’annotation dans CVAT et déploiement des modèles sur Kubernetes. Des agents de revue ont ramené le temps de vérification d’une image de 10 à 20 secondes à environ 5 secondes.', 'AI Lead (2024–2026). Organised data annotation in CVAT and deployed models on Kubernetes. Review agents cut the time needed to check an image from 10–20 seconds to about 5 seconds.'),
          t('Product Owner (2023). Pour Logiroad Center, traduction des demandes métier en priorités de développement, suivi de production et contrôle qualité.', 'Product Owner (2023). Turned user needs into development priorities for Logiroad Center and oversaw production and quality reviews.'),
          t('Ingénieur IA (2021–2023). Détection et segmentation des dégradations routières. Un an de recherche en robotique avec ROS 2 pour Michelin.', 'AI Engineer (2021–2023). Detected and segmented road defects. Spent a year working on robotics with ROS 2 for Michelin.'),
        ],
      },
      {
        date: '2021 – 2022', entreprise: 'Sereniiti', role: t('Cofondateur', 'Co-founder'),
        faits: [t('Comparaison de modèles de traitement du langage sur 11 000 phrases. Après essai de BERT, choix d’un modèle plus léger.', 'Compared language models on 11,000 sentences and selected a smaller model after testing BERT.')],
      },
      {
        date: '2014 – 2021', entreprise: 'Wichard Group', role: t('Responsable de projets R&D', 'R&D Project Manager'),
        faits: [t('Pilotage de projets industriels, de l’analyse des usages à la mise en fabrication, en passant par la conception assistée par ordinateur.', 'Led industrial projects from user research through computer-aided design to manufacturing.')],
      },
      {
        date: '2012 – 2014', entreprise: 'Alten / Airbus', role: t('Gestion de projet', 'Project management'),
        faits: [t('Coordination sur le programme A350 et amélioration des méthodes de travail du bureau d’études.', 'Coordinated work on the A350 programme and improved engineering workflows.')],
      },
      {
        date: '2009 – 2012', entreprise: 'Bricks Studio & Snap’n See', role: t('Conception produit et UX', 'Product and UX design'),
        faits: [t('Conception et développement d’interfaces utilisateur.', 'Designed and developed user interfaces.')],
      },
    ],
    enseignement: t('Cours de traitement automatique du langage en master à l’Université Clermont Auvergne.', 'Taught natural language processing to master’s students at Université Clermont Auvergne.'),
    projets: [
      ['HyphaGraph', t('Moteur open source qui relie chaque affirmation aux passages qui la justifient ou la contredisent.', 'Open-source engine that links claims to passages that support or contradict them.'), 'https://github.com/thibaut-d/hyphagraph'],
      ['Algiagraph', t('Exploration des études sur la douleur à partir du graphe de connaissances de HyphaGraph.', 'An application of HyphaGraph for exploring scientific evidence on pain.'), 'https://algiagraph.com'],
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
