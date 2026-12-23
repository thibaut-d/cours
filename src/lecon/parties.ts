import type { Langue } from '../lib/libelles';
import type { SujetId } from './sujets';

// Parties d'un parcours long : elles découpent sa page en étapes et disent à quoi chacune sert.
// Un cours absent de la liste reste affiché, sans partie, à la fin (`decouper`).
export interface Partie {
  titre: Record<Langue, string>;
  but: Record<Langue, string>;
  cours: readonly string[];
}

export const PARTIES: Partial<Record<SujetId, readonly Partie[]>> = {
  robotique: [
    {
      titre: { fr: 'Décrire où sont les choses', en: 'Describe where things are' },
      but: {
        fr: 'La caméra voit la pièce, le bras doit y aller. Lis les deux premiers cours en entier. Les trois suivants comparent d’autres façons d’écrire une orientation : tu peux passer aux robots et y revenir quand un cours les utilise.',
        en: 'The camera sees the part and the arm must reach it. Read the first two courses in full. The next three compare other ways to write an orientation: you can move on to the robots and come back when a course uses them.',
      },
      cours: ['reperes-et-poses', 'matrices-de-transformation', 'angles-euler-rpy', 'quaternions', 'vecteur-de-rotation'],
    },
    {
      titre: { fr: 'Choisir le robot', en: 'Choose the robot' },
      but: {
        fr: 'Quel robot pour cette tâche, et que se passe-t-il dans ses articulations quand il porte une charge ?',
        en: 'Which robot suits the task, and what happens in its joints when it carries a load?',
      },
      cours: ['architectures-de-robots', 'actionneurs-et-transmissions'],
    },
    {
      titre: { fr: 'Déplacer le bras', en: 'Move the arm' },
      but: {
        fr: 'Des angles à la position de la pince, puis l’inverse : c’est la cinématique inverse. Le cours au-delà de six axes sert pour un bras à sept axes ou un bras sur une base mobile.',
        en: 'From joint angles to the gripper position, then the other way round: this is inverse kinematics. The course beyond six axes is for a seven-axis arm or an arm on a mobile base.',
      },
      cours: ['modele-geometrique-direct', 'degres-de-liberte', 'pilotage-articulaire-ou-cartesien', 'cinematique-inverse-six-axes', 'cinematique-inverse-redondante', 'limites-articulaires'],
    },
    {
      titre: { fr: 'Passer sans toucher', en: 'Get through without touching' },
      but: {
        fr: 'Décrire le robot et son décor au calculateur, puis chercher un chemin jusque dans la machine. Le dernier cours va plus loin, pour les endroits étroits.',
        en: 'Describe the robot and its surroundings to the computer, then search for a path into the machine. The last course goes further, for tight spaces.',
      },
      cours: ['modeliser-un-robot', 'planification-evitement-obstacles', 'collisions-milieu-contraint'],
    },
    {
      titre: { fr: 'Protéger, voir et se repérer', en: 'Protect people, see and navigate' },
      but: {
        fr: 'Des personnes travaillent à côté. Le robot doit les protéger, trouver les pièces et savoir où il est.',
        en: 'People work nearby. The robot must protect them, find the parts and know where it is.',
      },
      cours: ['securite-humaine', 'capteurs-et-perception', 'localisation-et-navigation'],
    },
    {
      titre: { fr: 'Relier et simuler', en: 'Connect and simulate' },
      but: {
        fr: 'Faire travailler les logiciels ensemble, puis savoir ce qu’une simulation prouve et ce qu’elle ne prouve pas.',
        en: 'Make the software work together, then learn what a simulation proves and what it does not.',
      },
      cours: ['ros-2', 'gazebo-et-alternatives', 'isaac-sim', 'jumeau-numerique'],
    },
    {
      titre: { fr: 'Apprendre et prévoir', en: 'Learn and predict' },
      but: {
        fr: 'Quand la règle écrite ne suffit plus. Lis le premier cours. Les quatre suivants sont la partie avancée : tu peux les choisir selon ton projet.',
        en: 'When written rules are not enough. Read the first course. The next four are the advanced part: pick the ones your project needs.',
      },
      cours: ['robots-qui-apprennent', 'apprentissage-par-renforcement', 'simuler-avant-d-agir', 'modeles-du-monde', 'llm-aux-commandes'],
    },
    {
      titre: { fr: 'Saisir et doser la force', en: 'Grasp and control force' },
      but: {
        fr: 'Toucher sans casser et choisir où poser les doigts. Les cours sur les objets souples et sur deux bras sont des variantes : la suite n’en dépend pas.',
        en: 'Touch without breaking and choose where to place the fingers. The courses on soft objects and on two arms are variants: the rest does not depend on them.',
      },
      cours: ['dynamique-et-commande-en-effort', 'choisir-une-prise', 'objets-souples-et-collants', 'deux-bras-et-humanoides'],
    },
    {
      titre: { fr: 'Produire chaque jour', en: 'Run every day' },
      but: {
        fr: 'Passer de la démonstration à la production, puis décider toi-même si la cellule peut démarrer. Le cours sur plusieurs robots se passe si tu n’en as qu’un.',
        en: 'Go from a demonstration to production, then decide for yourself whether the cell can start. You can skip the course on several robots if you only have one.',
      },
      cours: ['cellule-en-exploitation', 'plusieurs-robots', 'mise-en-service-cellule'],
    },
  ],
};

export interface Tranche<T> { partie?: Partie; elements: { element: T; etape: number }[] }

/** Range des cours déjà triés dans les parties d'un parcours ; les étapes suivent l'ordre d'affichage. */
export function decouper<T extends { slug: string }>(cours: readonly T[], parties: readonly Partie[] = []): Tranche<T>[] {
  const ranges = new Set(parties.flatMap((p) => p.cours));
  const groupes: { partie?: Partie; cours: T[] }[] = [
    ...parties.map((partie) => ({ partie, cours: cours.filter((c) => partie.cours.includes(c.slug)) })),
    { cours: cours.filter((c) => !ranges.has(c.slug)) },
  ];
  let etape = 0;
  return groupes
    .filter((g) => g.cours.length > 0)
    .map(({ partie, cours: liste }) => ({ ...(partie ? { partie } : {}), elements: liste.map((element) => ({ element, etape: ++etape })) }));
}
