// Données des boîtes de l'accueil (portail seedwy.com). Les textes viennent de la conception
// (docs/superpowers/specs/2026-12-06-seedwy-astrowind-design.md, § Accueil).
import type { ImageMetadata } from 'astro';
import { lien, lienSite } from '../lib/lien';
import algiagraph from './images/algiagraph.webp';
import roboontask from './images/roboontask.webp';
import peseMots from './images/pese-mots.webp';
import brindilo from './images/brindilo.webp';
import cours from './images/cours.webp';
import blog from './images/blog.webp';

export type Boite = {
  titre: string;
  description: string;
  etiquettes: string[];
  image: ImageMetadata;
  /** Description de l'image si elle porte un sens (capture) ; vide pour une illustration décorative. */
  alt?: string;
  liens: { libelle: string; href: string }[];
  /** Un fait vérifiable (nombre de leçons, date du dernier article), affiché sous la description. */
  resultat?: string;
};

const dateFrancaise = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** « 6 décembre 2026 », avec « 1er » pour le premier du mois. */
export const enFrancais = (d: Date) => dateFrancaise.format(d).replace(/^1 /, '1er ');

/** `nbLecons` : leçons visibles dans la construction ; `dernierBillet` : date du billet le plus récent, s'il y en a un. */
export function boitesAccueil(nbLecons: number, dernierBillet?: Date): Boite[] {
  return [
    {
      titre: 'Blog',
      description: 'Des articles de fond, de courtes introductions, des cours en PDF ou PowerPoint.',
      etiquettes: ['Articles', 'Introductions', 'Cours à télécharger'],
      image: blog,
      liens: [{ libelle: 'Lire le blog', href: lienSite('blog/') }],
      ...(dernierBillet ? { resultat: `Dernier article : ${enFrancais(dernierBillet)}` } : {}),
    },
    {
      titre: 'Cours',
      description:
        'Des leçons courtes et illustrées, du collège au master, pensées pour apprendre par petites séquences et rester lisibles pour les enfants dyslexiques.',
      etiquettes: ['Leçons illustrées', 'Du collège au master', 'Dyslexie'],
      image: cours,
      liens: [{ libelle: 'Parcourir les cours', href: lien('') }],
      resultat: `${nbLecons} ${nbLecons > 1 ? 'leçons' : 'leçon'}, en français et en anglais`,
    },
    {
      titre: 'Algiagraph',
      description:
        'Un graphe de connaissances construit à partir de documents sourcés : les contradictions restent visibles, chaque conclusion remonte à sa source en deux clics.',
      etiquettes: ['Graphe de connaissances', 'IA encadrée', 'Code ouvert'],
      image: algiagraph,
      alt: "Page d'accueil d'Algiagraph",
      liens: [
        { libelle: 'Visiter Algiagraph', href: 'https://algiagraph.com' },
        { libelle: 'Voir le code sur GitHub', href: 'https://github.com/thibaut-d/hyphagraph' },
      ],
    },
    {
      titre: 'RoboOnTask',
      description:
        'Une IA peut-elle guider un robot pour cueillir un fruit ou bâtir un mur ? Explorez les missions en simulation et regardez la vidéo de référence de chacune.',
      etiquettes: ['Robotique', 'Intelligence artificielle', 'Code ouvert'],
      image: roboontask,
      alt: 'Accueil de RoboOnTask avec le robot mobile et les premières missions en simulation',
      liens: [
        { libelle: 'Explorer les missions', href: 'https://roboontask.seedwy.com/' },
        { libelle: 'Voir le code sur GitHub', href: 'https://github.com/thibaut-d/robobench' },
      ],
    },
    {
      titre: 'Brindilo',
      description: 'Le compagnon du piment : des fiches de variétés documentées et un guide pour semer.',
      etiquettes: ['Jardin', 'Fiches', 'Guide'],
      image: brindilo,
      alt: "Page d'accueil de Brindilo",
      liens: [{ libelle: 'Visiter Brindilo', href: 'https://brindilo.com' }],
    },
    {
      titre: 'Le pèse-mots',
      description:
        'Un message délicat à envoyer ? De petits modèles montrent la phrase qui peut coincer et expliquent pourquoi, dans votre navigateur. Une expérience pour voir ce qu’ils savent faire avant d’avoir besoin d’un LLM.',
      etiquettes: ['Langage', 'IA sobre', 'Code ouvert'],
      image: peseMots,
      alt: 'Le pèse-mots relit un message à un collègue : deux phrases sont colorées, dont « Tu arrives toujours en retard aux réunions. »',
      liens: [
        { libelle: 'Essayer Le pèse-mots', href: 'https://pesemots.seedwy.com/' },
        { libelle: 'Voir le code sur GitHub', href: 'https://github.com/thibaut-d/MotMiroir' },
      ],
    },
  ];
}
