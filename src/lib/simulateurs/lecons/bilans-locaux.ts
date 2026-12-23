import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

// Le mur de « Chaleur, échanges et diffusion » : 20 cm de béton, 20 m², 1,6 W/(m·K), 2 MJ/(m³·K).
export const MUR = { L: 0.2, S: 20, lambda: 1.6, rhoC: 2e6 };
const N = 20; // tranches de 1 cm
const DT = 30; // s ; α·Δt/Δx² = 0,24

/** Températures (°C) des 20 tranches toutes les 10 minutes pendant 6 h ; entrée, sortie et source en watts, départ à 20 °C. */
export function tranches(entree: number, sortie: number, source: number): number[][] {
  const dx = MUR.L / N;
  const [capacite, conductance] = [MUR.rhoC * MUR.S * dx, (MUR.lambda * MUR.S) / dx];
  let T = Array.from({ length: N }, () => 20);
  const sorties = [T];
  for (let k = 1; k <= 720; k++) {
    // flux[i] traverse la face gauche de la tranche i, compté positif vers la droite.
    const flux = Array.from({ length: N + 1 }, (_, i) => (i === 0 ? entree : i === N ? sortie : conductance * (T[i - 1]! - T[i]!)));
    T = T.map((v, i) => v + (DT * (flux[i]! - flux[i + 1]! + (i === N / 2 - 1 || i === N / 2 ? source / 2 : 0))) / capacite);
    if (k % 20 === 0) sorties.push(T);
  }
  return sorties;
}
const moyenne = (t: number[]) => t.reduce((a, b) => a + b, 0) / t.length;
/** Première tranche, milieu (deux tranches centrales), dernière tranche. */
export const reperes = (t: number[]) => [t[0]!, (t[N / 2 - 1]! + t[N / 2]!) / 2, t[N - 1]!] as const;

function mur(entree: number, sortie: number, source: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const T = tranches(entree, sortie, source);
  const n1 = (v: number, c = 1) => nombre(v, langue, c);
  const fin = T[T.length - 1]!;
  const reste = entree - sortie + source;
  const [avant, apres] = [n1(20), n1(moyenne(fin))];
  const heures = (i: number) => (i % 6 ? `${Math.floor(i / 6)} h ${i % 6}0` : `${i / 6} h`);
  return {
    images: T.length,
    dessin: (i) => ({
      x: { min: 0, max: 20, pas: 5, nom: fr ? 'profondeur depuis la pièce (cm)' : 'depth from the room (cm)' },
      y: { min: 0, max: 40, pas: 10, nom: fr ? 'température (°C)' : 'temperature (°C)' },
      series: [
        { nom: fr ? 'au départ : 20 °C partout' : 'at the start: 20 °C everywhere', genre: 'reference', points: [{ x: 0, y: 20 }, { x: 20, y: 20 }] },
        { nom: fr ? 'les 20 tranches de 1 cm' : 'the 20 slices of 1 cm', genre: 'calcul', points: T[i]!.map((y, k) => ({ x: k + 0.5, y })) },
      ],
    }),
    instant: (i) => {
      const [a, b, c] = reperes(T[i]!).map((v) => n1(v));
      return fr ? `Après ${heures(i)} : ${a} °C côté pièce, ${b} °C au milieu, ${c} °C côté dehors.` : `After ${heures(i)}: ${a} °C on the room side, ${b} °C in the middle, ${c} °C on the outer side.`;
    },
    bilan: fr
      ? `Bilan du mur : ${n1(entree, 0)} − ${n1(sortie, 0)} + ${n1(source, 0)} = ${n1(reste, 0)} W. Sa température moyenne ${reste ? `passe de ${avant} à ${apres} °C en 6 h` : `reste à ${avant} °C`}.`
      : `Balance of the wall: ${n1(entree, 0)} − ${n1(sortie, 0)} + ${n1(source, 0)} = ${n1(reste, 0)} W. Its mean temperature ${reste ? `goes from ${avant} to ${apres} °C in 6 h` : `stays at ${avant} °C`}.`,
  };
}

const [X0, CAPTEUR, SIGMA0, ECART0] = [2, 7, 0.3, 10]; // m, m, m, °C
/** Écart-type (m) de la bouffée après `t` secondes, pour une diffusivité `alpha` (m²/s). */
export const etalement = (alpha: number, t: number) => Math.sqrt(SIGMA0 ** 2 + 2 * alpha * t);
/** Écart de température (°C) avec l’air de la gaine : la bouffée part de x = 2 m, avance à `v` m/s et s’étale. */
export function bouffee(x: number, t: number, v: number, alpha: number): number {
  const s = etalement(alpha, t);
  return ((ECART0 * SIGMA0) / s) * Math.exp(-((x - X0 - v * t) ** 2) / (2 * s * s));
}
/** Largeur à mi-hauteur d’une bosse de Gauss. */
export const largeur = (s: number) => 2 * Math.sqrt(2 * Math.log(2)) * s;

function gaine(v: number, alpha: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const duree = (CAPTEUR - X0) / v;
  const n = 40;
  const n1 = (x: number, c = 1) => nombre(x, langue, c);
  const etat = (t: number) => {
    const s = etalement(alpha, t);
    return fr ? `${n1(largeur(s), 2)} m de large à mi-hauteur, ${n1((ECART0 * SIGMA0) / s)} °C au sommet` : `${n1(largeur(s), 2)} m wide at half height, ${n1((ECART0 * SIGMA0) / s)} °C at the top`;
  };
  return {
    images: n + 1,
    dessin: (i) => ({
      x: { min: 0, max: 12, pas: 2, nom: fr ? 'position dans la gaine (m)' : 'position in the duct (m)' },
      y: { min: 0, max: 10, pas: 2, nom: fr ? 'écart avec l’air de la gaine (°C)' : 'gap with the air of the duct (°C)' },
      series: [
        { nom: fr ? 'bouffée au départ' : 'puff at the start', genre: 'reference', points: Array.from({ length: 121 }, (_, k) => ({ x: k / 10, y: bouffee(k / 10, 0, v, alpha) })) },
        { nom: fr ? 'bouffée maintenant' : 'puff now', genre: 'calcul', points: Array.from({ length: 121 }, (_, k) => ({ x: k / 10, y: bouffee(k / 10, (i * duree) / n, v, alpha) })) },
        { nom: fr ? 'capteur' : 'sensor', genre: 'second', points: [{ x: CAPTEUR, y: 0 }, { x: CAPTEUR, y: 10 }] },
      ],
    }),
    instant: (i) => {
      const t = (i * duree) / n;
      return fr ? `Après ${n1(t)} s : centre à ${n1(X0 + v * t, 2)} m ; ${etat(t)}.` : `After ${n1(t)} s: centre at ${n1(X0 + v * t, 2)} m; ${etat(t)}.`;
    },
    bilan: fr ? `Le centre passe au capteur après ${n1(duree, 0)} s. La bouffée fait alors ${etat(duree)}.` : `The centre passes the sensor after ${n1(duree, 0)} s. The puff is then ${etat(duree)}.`,
  };
}

const watts = () => choix([0, 1200, 2400], 'W');
const definitions: Record<string, Definition> = {
  'tranches-du-mur': {
    titre: { fr: 'Fais entrer, sortir ou naître la chaleur', en: 'Let heat in, let it out or produce it' },
    reglages: {
      e: { nom: { fr: 'Entrée, côté pièce', en: 'In, room side' }, choix: watts(), defaut: 0 },
      s: { nom: { fr: 'Sortie, côté dehors', en: 'Out, outer side' }, choix: watts(), defaut: 0 },
      q: { nom: { fr: 'Source au milieu', en: 'Source in the middle' }, choix: watts(), defaut: 2400 },
    },
    prediction: {
      question: {
        fr: 'Il entre 2 400 W par la face de la pièce. Il sort 2 400 W par la face du dehors. Pas de source. Le mur part de 20 °C partout. Après 6 h, la première tranche, côté pièce, sera…',
        en: '2,400 W come in through the room face. 2,400 W go out through the outer face. There is no source. The wall starts at 20 °C everywhere. After 6 h, the first slice, on the room side, will be…',
      },
      choix: [
        { fr: 'plus froide', en: 'colder' },
        { fr: 'encore à 20 °C', en: 'still at 20 °C' },
        { fr: 'plus chaude', en: 'warmer' },
      ],
      bonne: 2,
      essai: { e: 2400, s: 2400, q: 0 },
      consigne: { fr: 'Vérifie : entrée 2 400 W, sortie 2 400 W, source 0 W.', en: 'Check it: 2,400 W in, 2,400 W out, source at 0 W.' },
      explication: {
        fr: 'Elle est à 27,0 °C, et la dernière à 13,0 °C. Le mur entier ne gagne rien : sa moyenne reste à 20,0 °C. Mais au départ, la première tranche reçoit 2 400 W et n’en transmet presque rien à la suivante, car elles sont à la même température. Elle garde donc cette énergie.',
        en: 'It is at 27.0 °C, and the last one at 13.0 °C. The whole wall gains nothing: its mean stays at 20.0 °C. But at the start, the first slice receives 2,400 W and passes almost nothing on to the next one, because they are at the same temperature. So it keeps this energy.',
      },
    },
    calculer: (v, langue) => mur(v['e']!, v['s']!, v['q']!, langue),
  },
  'bouffee-dans-la-gaine': {
    titre: { fr: 'Pousse la bouffée, ou laisse-la s’étaler', en: 'Push the puff, or let it spread' },
    reglages: {
      v: { nom: { fr: 'Vitesse de l’air v', en: 'Air speed v' }, choix: choix([0.05, 0.1, 0.2], 'm/s', 2), defaut: 0.1 },
      a: {
        nom: { fr: 'Diffusivité α', en: 'Diffusivity α' },
        choix: [
          { valeur: 0.000019, nom: { fr: '0,000019 m²/s, air sans remous', en: '0.000019 m²/s, air without swirls' } },
          { valeur: 0.005, nom: { fr: '0,005 m²/s, remous faibles', en: '0.005 m²/s, weak swirls' } },
          { valeur: 0.01, nom: { fr: '0,010 m²/s, remous plus forts', en: '0.010 m²/s, stronger swirls' } },
        ],
        defaut: 0.01,
      },
    },
    prediction: {
      question: {
        fr: 'À 0,10 m/s, avec α = 0,010 m²/s, la bouffée fait 2,46 m de large quand son centre passe au capteur. Tu doubles la vitesse de l’air, sans changer α. Au capteur, elle sera…',
        en: 'At 0.10 m/s, with α = 0.010 m²/s, the puff is 2.46 m wide when its centre passes the sensor. You double the air speed, without changing α. At the sensor, it will be…',
      },
      choix: [
        { fr: 'plus large', en: 'wider' },
        { fr: 'aussi large', en: 'just as wide' },
        { fr: 'moins large', en: 'narrower' },
      ],
      bonne: 2,
      essai: { v: 0.2, a: 0.01 },
      consigne: { fr: 'Vérifie : vitesse 0,20 m/s, α = 0,010 m²/s.', en: 'Check it: speed 0.20 m/s, α = 0.010 m²/s.' },
      explication: {
        fr: 'Elle ne fait plus que 1,81 m. Dans ce modèle, la vitesse déplace la bouffée sans l’étaler. C’est le temps qui l’étale, et elle n’a eu que 25 s au lieu de 50 s.',
        en: 'It is only 1.81 m wide. In this model, the speed moves the puff without spreading it. Time does the spreading, and the puff had only 25 s instead of 50 s.',
      },
    },
    calculer: (v, langue) => gaine(v['v']!, v['a']!, langue),
  },
};
export default definitions;
