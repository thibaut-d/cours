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
        fr: 'Des angles à la position de la pince, puis l’inverse, jusqu’à entrer dans la machine sans la toucher.',
        en: 'From joint angles to the gripper position, then the other way round, until the arm enters the machine without touching it.',
      },
      cours: ['modele-geometrique-direct', 'degres-de-liberte', 'pilotage-articulaire-ou-cartesien', 'limites-articulaires', 'planification-evitement-obstacles'],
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
      titre: { fr: 'Apprendre un geste et doser la force', en: 'Learn a motion and control force' },
      but: {
        fr: 'Quand la règle écrite ne suffit plus, et quand il faut toucher sans casser. Le cours sur les objets souples est une variante : la suite n’en dépend pas.',
        en: 'When written rules are not enough, and when the robot must touch without breaking. The course on soft objects is a variant: the rest does not depend on it.',
      },
      cours: ['robots-qui-apprennent', 'dynamique-et-commande-en-effort', 'objets-souples-et-collants'],
    },
    {
      titre: { fr: 'Produire chaque jour', en: 'Run every day' },
      but: {
        fr: 'Passer de la démonstration à la production, puis décider toi-même si la cellule peut démarrer.',
        en: 'Go from a demonstration to production, then decide for yourself whether the cell can start.',
      },
      cours: ['cellule-en-exploitation', 'mise-en-service-cellule'],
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
