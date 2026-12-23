import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Six relevés inventés de « Construire un modèle » : heures 0 à 5, températures en °C. */
export const RELEVES = [20.1, 18.7, 17.3, 15.9, 15.2, 14.2];
/** Pièce qui refroidit de 20 °C vers les 5 °C du dehors ; t et tau en heures. */
export const temperature = (t: number, tau: number) => 5 + 15 * Math.exp(-t / tau);
const somme = (f: (y: number, t: number) => number) => RELEVES.reduce((s, y, t) => s + f(y, t), 0);
/** Somme des carrés des résidus, en °C². */
export const S = (tau: number) => somme((y, t) => (y - temperature(t, tau)) ** 2);
/** Effet de tau sur chaque prévision, en °C par heure : la jacobienne. */
export const effet = (t: number, tau: number) => ((15 * t) / tau ** 2) * Math.exp(-t / tau);
const courbe = (t: number, tau: number) => 15 * Math.exp(-t / tau) * (t ** 2 / tau ** 4 - (2 * t) / tau ** 3);
export const pente = (tau: number) => -2 * somme((y, t) => effet(t, tau) * (y - temperature(t, tau)));
/** Courbure de Gauss-Newton : 2 JᵀJ. */
export const courbureGN = (tau: number) => 2 * somme((_, t) => effet(t, tau) ** 2);
/** Vraie courbure de S. */
export const courbure = (tau: number) => courbureGN(tau) - 2 * somme((y, t) => (y - temperature(t, tau)) * courbe(t, tau));

export type Essai = { tau: number; S: number; garde: boolean; retenu: number };
export type Methode = 0 | 1 | 2;
export const PLAFOND = 12;
/** Newton (0), Gauss-Newton (1), Levenberg-Marquardt (2). Le départ est l’essai 0. */
export function suivre(methode: Methode, depart: number): Essai[] {
  const essais: Essai[] = [{ tau: depart, S: S(depart), garde: true, retenu: depart }];
  let retenu = depart;
  let frein = 1;
  while (essais.length <= PLAFOND) {
    const d = -pente(retenu) / (methode === 0 ? courbure(retenu) : courbureGN(retenu) * (1 + (methode === 2 ? frein : 0)));
    const tau = retenu + d;
    const garde = methode < 2 || (tau > 0 && S(tau) < S(retenu));
    if (garde) retenu = tau;
    essais.push({ tau, S: S(tau), garde, retenu });
    frein = garde ? frein / 10 : frein * 10;
    if (garde && (tau <= 0 || Math.abs(d) < 0.01)) break;
  }
  return essais;
}

const NOMS: Record<Langue, string[]> = { fr: ['Newton', 'Gauss-Newton', 'Levenberg-Marquardt'], en: ['Newton', 'Gauss–Newton', 'Levenberg–Marquardt'] };

function calculer(depart: number, methode: Methode, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const essais = suivre(methode, depart);
  const fin = essais.at(-1)!;
  const n = (v: number, c = 2) => nombre(v, langue, c);
  const ligne = (tau: number) => Array.from({ length: 61 }, (_, i) => ({ x: i / 5, y: temperature(i / 5, tau) }));
  const tours = essais.length - 1;
  const refus = essais.filter((e) => !e.garde).length;
  const nom = NOMS[langue][methode]!;
  const bilan = fin.tau <= 0
    ? fr
      ? `Tour 1 : ${nom} propose τ = ${n(fin.tau, 1)} h. Une constante de temps négative est impossible ici : la courbe monterait, chauffage coupé. Le calcul s’arrête.`
      : `Round 1: ${nom} proposes τ = ${n(fin.tau, 1)} h. A negative time constant is impossible here: the curve would rise with the heating off. The calculation stops.`
    : fin.tau > 1000
      ? fr
        ? `Après ${tours} tours, ${nom} n’est pas arrivé : τ grandit à chaque tour, et la courbe devient presque plate. S vaut ${n(fin.S, 1)} °C², contre ${n(essais[0]!.S, 1)} au départ.`
        : `After ${tours} rounds, ${nom} has not arrived: τ grows every round, and the curve becomes almost flat. S is ${n(fin.S, 1)} °C², against ${n(essais[0]!.S, 1)} at the start.`
      : fr
        ? `${nom} arrive à τ = ${n(fin.tau)} h en ${tours} tours${methode === 2 ? `, dont ${refus} ${refus > 1 ? 'refusés' : 'refusé'}` : ''}. S vaut ${n(fin.S)} °C². On s’arrête quand la correction passe sous 0,01 h.`
        : `${nom} reaches τ = ${n(fin.tau)} h in ${tours} rounds${methode === 2 ? `, ${refus} of them rejected` : ''}. S is ${n(fin.S)} °C². We stop when the correction falls below 0.01 h.`;
  return {
    images: essais.length,
    dessin: (i) => ({
      x: { min: 0, max: 12, pas: 2, nom: fr ? 'temps (h)' : 'time (h)' },
      y: { min: 0, max: 30, pas: 5, nom: fr ? 'température (°C)' : 'temperature (°C)' },
      series: [
        { nom: fr ? 'courbe de départ' : 'starting curve', genre: 'reference', points: ligne(depart) },
        { nom: fr ? 'courbe essayée' : 'curve tried', genre: 'calcul', points: ligne(essais[i]!.tau) },
        { nom: fr ? 'six relevés' : 'six readings', genre: 'points', points: RELEVES.map((y, x) => ({ x, y })) },
      ],
    }),
    instant: (i) => {
      const e = essais[i]!;
      const suite = i === 0 || methode < 2 ? '' : e.garde ? (fr ? ' Gardé.' : ' Kept.') : fr ? ` Refusé : on reste à ${n(e.retenu)} h.` : ` Rejected: we stay at ${n(e.retenu)} h.`;
      const debut = i === 0 ? (fr ? 'Départ' : 'Start') : fr ? `Tour ${i}` : `Round ${i}`;
      return `${debut}${fr ? ' :' : ':'} τ = ${n(e.tau)} h${fr ? ' ; ' : ', '}S = ${n(e.S)} °C².${suite}`;
    },
    bilan,
  };
}

const definitions: Record<string, Definition> = {
  'depart-et-methode': {
    titre: { fr: 'Le bon τ, depuis n’importe où ?', en: 'The right τ, from anywhere?' },
    reglages: {
      d: { nom: { fr: 'Départ τ₀', en: 'Start τ₀' }, choix: choix([2, 5, 20, 30], 'h'), defaut: 2 },
      m: { nom: { fr: 'Méthode', en: 'Method' }, choix: [0, 1, 2].map((valeur) => ({ valeur, nom: { fr: NOMS.fr[valeur]!, en: NOMS.en[valeur]! } })), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Depuis 2 h, cinq fois trop court, Gauss-Newton arrive à 10,10 h en 5 tours. Et depuis 30 h, trois fois trop long ?',
        en: 'From 2 h, five times too short, Gauss–Newton reaches 10.10 h in 5 rounds. What about from 30 h, three times too long?',
      },
      choix: [
        { fr: 'Il arrive aussi, avec quelques tours de plus', en: 'It gets there too, in a few more rounds' },
        { fr: 'Il descend trop bas, puis remonte vers 10,10 h', en: 'It drops too low, then climbs back to 10.10 h' },
        { fr: 'Il propose une valeur de τ impossible', en: 'It proposes an impossible value of τ' },
      ],
      bonne: 2,
      essai: { d: 30, m: 1 },
      consigne: { fr: 'Vérifie : choisis le départ 30 h et Gauss-Newton, puis va jusqu’à la fin.', en: 'Check it: choose the 30 h start and Gauss–Newton, then go to the end.' },
      explication: {
        fr: 'Dès le premier tour, τ passe de 30 à −21,93 h. Loin du but, la tangente envoie beaucoup trop loin. Depuis 20 h, le saut est trop long aussi, mais il reste du bon côté de zéro : le calcul se rattrape. Essaie maintenant Levenberg-Marquardt depuis 30 h.',
        en: 'In the very first round, τ goes from 30 to −21.93 h. Far from the target, the tangent overshoots badly. From 20 h the jump is too long as well, but it stays on the right side of zero, so the calculation recovers. Now try Levenberg–Marquardt from 30 h.',
      },
    },
    calculer: (v, langue) => calculer(v['d']!, v['m']! as Methode, langue),
  },
};
export default definitions;
