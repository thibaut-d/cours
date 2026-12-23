import type { Langue } from '../../libelles.ts';
import type { Dessin } from '../dessin.ts';
import { nombre, type Definition, type Resultat, type Valeurs } from '../types.ts';

// La salle vue de dessus : 6 m sur 4 m, son à 343 m/s, saute-mouton sur une grille de 10 cm, Co = 0,7, 100 ms.
export const [V, CO, LX, LY, MURS] = [343, 0.7, 6, 4, 39]; // MURS : impédance sans unité des murs ordinaires
export const [AUCUN, A, B, LES_DEUX] = [0, 1, 2, 3];
const P0 = 2e-5; // Pa, pression de référence des décibels
const TOUS = 10; // pas de temps entre deux images

export type Salle = { x: number; panneaux: number; f: number; z?: number; m?: number; murs?: number };
/**
 * Une bouffée de fréquence `f` part de la machine, en (x ; 1). `carres` : somme des p² par nœud ; `films` : états gardés ;
 * `bureau` : p² moyen des neuf points d’écoute, cumulé.
 */
export function propager({ x, panneaux, f, z = 3, m = 10, murs = MURS }: Salle, garder = false) {
  const [nx, ny, n] = [LX * m + 1, LY * m + 1, 49 * m];
  // Une bordure d’un nœud porte les nœuds fantômes : la boucle de calcul n’a aucun test à faire.
  const [L, N] = [ny + 2, (nx + 2) * (ny + 2)];
  const [divise, garde] = [new Float64Array(N), new Float64Array(N)]; // 1 / (1 + a) et 1 − a, avec a = Co / z
  const face = (bout: boolean, panneau: boolean) => (bout ? CO / (panneau ? z : murs) : 0);
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      const a = face(i === 0, (panneaux & A) > 0 && j <= 2 * m) + face(i === nx - 1, (panneaux & B) > 0 && j >= 2 * m) + face(j === 0 || j === ny - 1, false);
      divise[(i + 1) * L + j + 1] = 1 / (1 + a);
      garde[(i + 1) * L + j + 1] = 1 - a;
    }
  }
  const noeud = (u: number, w: number) => (Math.round(u * m) + 1) * L + Math.round(w * m) + 1;
  const ecoute = [4, 4.5, 5].flatMap((u) => [2.5, 3, 3.5].map((w) => noeud(u, w)));
  const source = noeud(x, 1);
  let [p, q] = [new Float64Array(N), new Float64Array(N)]; // q : un pas avant p, puis la nouvelle pression
  const cumuls = new Float64Array(N);
  const sansBord = (grille: Float64Array) => {
    const sortie = new Float64Array(nx * ny);
    for (let i = 0; i < nx; i++) sortie.set(grille.subarray((i + 1) * L + 1, (i + 1) * L + 1 + ny), i * ny);
    return sortie;
  };
  const films = garder ? [sansBord(p)] : [];
  const bureau = [0];
  const [c2, centre] = [CO * CO, 2 - 4 * CO * CO];
  let cumul = 0;
  for (let t = 0; t < n; t++) {
    for (let k = L; k < N - L; k += L) {
      p[k] = p[k + 2]!;
      p[k + ny + 1] = p[k + ny - 1]!;
    }
    p.copyWithin(0, 2 * L, 3 * L);
    p.copyWithin((nx + 1) * L, (nx - 1) * L, nx * L);
    const u = (f * t * CO) / (m * V) - 3;
    // La source entre comme un reste en plus de l’ancienne pression : le nœud de la machine n’est jamais au bord (a = 0).
    q[source]! -= c2 * 10 * Math.exp(-u * u) * Math.sin(2 * Math.PI * u);
    for (let i = 1; i <= nx; i++) {
      for (let k = i * L + 1, fin = k + ny; k < fin; k++) {
        const brut = (centre * p[k]! - garde[k]! * q[k]! + c2 * (p[k - L]! + p[k + L]! + p[k - 1]! + p[k + 1]!)) * divise[k]!;
        const h = brut + 1e-25 - 1e-25; // efface les nombres presque nuls, en avant de l’onde, qui ralentiraient beaucoup le calcul
        q[k] = h;
        cumuls[k]! += h * h;
      }
    }
    [p, q] = [q, p];
    let somme = 0;
    for (const k of ecoute) somme += p[k]! * p[k]!;
    cumul += somme / 9;
    if ((t + 1) % TOUS === 0) {
      bureau.push(cumul);
      if (garder) films.push(sansBord(p));
    }
  }
  const carres = sansBord(cumuls);
  return { carres, films, bureau, niveau: 10 * Math.log10(cumul / n / P0 ** 2) };
}
/** La salle sans panneau sert de référence à chaque réglage : on la garde. */
const memoire = new Map<string, ReturnType<typeof propager>>();
function salleVide(x: number, f: number) {
  const cle = `${x} ${f}`;
  const r = memoire.get(cle) ?? propager({ x, panneaux: AUCUN, f }, true);
  memoire.set(cle, r);
  return r;
}
/** Baisse au bureau (dB) par rapport à la même salle sans panneau. */
export const baisse = (s: Salle) => propager({ ...s, panneaux: AUCUN }).niveau - propager(s).niveau;

type Points = { x: number; y: number }[];
/** Un point dessiné tous les 20 cm, là où la condition est vraie. */
function pointsOu(vrai: (k: number) => boolean): Points {
  const sortie: Points = [];
  for (let i = 0; i <= LX * 10; i += 2) for (let j = 0; j <= LY * 10; j += 2) if (vrai(i * (LY * 10 + 1) + j)) sortie.push({ x: i / 10, y: j / 10 });
  return sortie;
}
const cadre = (x0: number, x1: number, y0: number, y1: number): Points => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }, { x: x0, y: y0 }];
function plan(fr: boolean, x: number, panneaux: number, points: Points, nom: string): Dessin {
  const panneau = fr ? 'panneau' : 'panel';
  return {
    egal: true,
    x: { min: 0, max: LX, pas: 1, nom: fr ? 'salle vue de dessus (m)' : 'room seen from above (m)' },
    y: { min: 0, max: LY, pas: 1, nom: 'm' },
    series: [
      { nom, genre: 'points', points },
      { nom: 'machine', genre: 'second', points: [...cadre(x - 0.2, x + 0.2, 0.8, 1.2), { x: x + 0.2, y: 1.2 }] },
      { nom: fr ? 'bureau' : 'desk', genre: 'reference', points: cadre(4, 5, 2.5, 3.5) },
      ...(panneaux & A ? [{ nom: panneau, genre: 'aire' as const, points: cadre(0, 0.15, 0, 2) }] : []),
      ...(panneaux & B ? [{ nom: panneaux & A ? '' : panneau, genre: 'aire' as const, points: cadre(5.85, 6, 2, 4) }] : []),
    ],
  };
}

const SEUIL = 0.3; // Pa
function film(v: Valeurs, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const [f, z] = [v['f']!, v['z']!];
  const n = (x: number, c = 1) => nombre(x, langue, c);
  const vide = salleVide(1, f);
  const r = z ? propager({ x: 1, panneaux: A, f, z }, true) : vide;
  const total = vide.bureau.at(-1)!;
  const [sans, moins] = [n(vide.niveau), n(vide.niveau - r.niveau)];
  return {
    images: r.films.length,
    dessin: (i) => plan(fr, 1, z ? A : AUCUN, pointsOu((k) => r.films[i]![k]! > SEUIL), fr ? 'pression à plus de 0,3 Pa au-dessus du repos' : 'pressure more than 0.3 Pa above rest'),
    instant: (i) => {
      const [t, part] = [n((i * TOUS * CO * 100) / V), n((100 * r.bureau[i]!) / total, 0)];
      return fr
        ? `Après ${t} ms : le bureau a reçu ${part} % de l’énergie qu’il reçoit en 100 ms sans panneau.`
        : `After ${t} ms: the desk has received ${part}% of the energy it gets in 100 ms without a panel.`;
    },
    bilan: z
      ? fr
        ? `Au bureau, sur 100 ms : ${sans} dB sans panneau. Le panneau fait baisser ce niveau de ${moins} dB.`
        : `At the desk, over 100 ms: ${sans} dB without a panel. The panel lowers this level by ${moins} dB.`
      : fr
        ? `Au bureau, sur 100 ms, sans panneau : ${sans} dB. C’est la référence.`
        : `At the desk, over 100 ms, without a panel: ${sans} dB. This is the reference.`,
  };
}

/** Part de la salle (%) où la baisse atteint 3 dB, et le test pour chaque nœud (grille de 10 cm). */
export function zoneCalme(s: Omit<Salle, 'm'>) {
  const [vide, r] = [salleVide(s.x, s.f), propager(s)];
  const calme = (k: number) => 10 * Math.log10(vide.carres[k]! / r.carres[k]!) >= 3;
  const ny = LY * 10 + 1;
  let [dedans, tout] = [0, 0];
  r.carres.forEach((_, k) => {
    const [i, j] = [Math.floor(k / ny), k % ny];
    const poids = (i % (LX * 10) ? 1 : 0.5) * (j % (LY * 10) ? 1 : 0.5); // un nœud du bord n’a qu’une demi-case
    tout += poids;
    if (calme(k)) dedans += poids;
  });
  return { avant: vide.niveau, baisse: vide.niveau - r.niveau, part: (100 * dedans) / tout, calme };
}
function carte(v: Valeurs, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const [x, panneaux] = [v['x']!, v['p']!];
  const r = zoneCalme({ x, panneaux, f: v['f']! });
  const [sans, moins] = [r.avant, r.baisse].map((c) => nombre(c, langue, 1));
  const part = nombre(r.part, langue, 0);
  return {
    images: 1,
    dessin: () => plan(fr, x, panneaux, pointsOu(r.calme), fr ? 'baisse de 3 dB ou plus' : 'drop of 3 dB or more'),
    instant: () => (fr ? 'Bilan sur 100 ms, par rapport à la salle sans panneau.' : 'Result over 100 ms, compared with the room without a panel.'),
    bilan: fr
      ? `Au bureau : ${sans} dB sans panneau, puis une baisse de ${moins} dB. La baisse atteint 3 dB sur ${part} % de la salle.`
      : `At the desk: ${sans} dB without a panel, then a drop of ${moins} dB. The drop reaches 3 dB over ${part}% of the room.`,
  };
}

const frequence = {
  nom: { fr: 'Fréquence de la bouffée', en: 'Frequency of the burst' },
  choix: [125, 250].map((valeur) => ({ valeur, nom: { fr: `${valeur} Hz`, en: `${valeur} Hz` } })),
  defaut: 250,
};
const definitions: Record<string, Definition> = {
  'bouffee-et-panneau': {
    titre: { fr: 'Suis la bouffée pendant 100 ms', en: 'Follow the burst for 100 ms' },
    reglages: {
      z: {
        nom: { fr: 'Panneau A, derrière la machine', en: 'Panel A, behind the machine' },
        choix: [
          { valeur: 0, nom: { fr: 'aucun', en: 'none' } },
          { valeur: 3, nom: { fr: 'absorbe 75 % de face', en: 'absorbs 75% head-on' } },
          { valeur: 1, nom: { fr: 'absorbe 100 % de face', en: 'absorbs 100% head-on' } },
        ],
        defaut: 0,
      },
      f: frequence,
    },
    prediction: {
      question: {
        fr: 'Bouffée de 250 Hz. On pose derrière la machine un panneau de 2 m qui absorbe 75 % de l’énergie arrivant de face. Au bureau, sur 100 ms, le niveau baisse d’environ…',
        en: 'A 250 Hz burst. Behind the machine, we put up a 2 m panel that absorbs 75% of the energy arriving head-on. At the desk, over 100 ms, the level drops by about…',
      },
      choix: [
        { fr: '12 dB', en: '12 dB' },
        { fr: '6 dB', en: '6 dB' },
        { fr: '2 dB', en: '2 dB' },
      ],
      bonne: 2,
      essai: { z: 3, f: 250 },
      consigne: { fr: 'Vérifie : panneau à 75 %, 250 Hz, puis lance la lecture jusqu’au bout.', en: 'Check it: 75% panel, 250 Hz, then play it through to the end.' },
      explication: {
        fr: 'La baisse n’est que de 2,2 dB. Ne garder que 25 % de l’énergie ferait 6 dB de moins, mais cela ne concerne que le son qui touche le panneau de face. Même le panneau qui absorbe 100 % de face ne donne que 2,9 dB. Essaie-le.',
        en: 'The drop is only 2.2 dB. Keeping just 25% of the energy would mean 6 dB less, but that only applies to sound that hits the panel head-on. Even the panel that absorbs 100% head-on gives only 2.9 dB. Try it.',
      },
    },
    calculer: film,
  },
  'ou-placer-le-panneau': {
    titre: { fr: 'Déplace la machine et le panneau', en: 'Move the machine and the panel' },
    reglages: {
      x: {
        nom: { fr: 'Machine, à 1 m du mur du bas', en: 'Machine, 1 m from the bottom wall' },
        choix: [
          { valeur: 1, nom: { fr: 'à gauche', en: 'left' } },
          { valeur: 3, nom: { fr: 'au milieu', en: 'middle' } },
          { valeur: 5, nom: { fr: 'à droite', en: 'right' } },
        ],
        defaut: 1,
      },
      p: {
        nom: { fr: 'Panneau', en: 'Panel' },
        choix: [
          { valeur: A, nom: { fr: 'A, mur de gauche', en: 'A, left wall' } },
          { valeur: B, nom: { fr: 'B, mur de droite', en: 'B, right wall' } },
          { valeur: LES_DEUX, nom: { fr: 'les deux', en: 'both' } },
        ],
        defaut: A,
      },
      f: frequence,
    },
    prediction: {
      question: {
        fr: 'Machine à gauche, 250 Hz : A fait baisser le niveau au bureau de 2,2 dB, et B de 1,6 dB. On pousse la machine au milieu. Quel panneau, seul, le fait alors le plus baisser ?',
        en: 'Machine on the left, 250 Hz: A lowers the level at the desk by 2.2 dB, and B by 1.6 dB. We push the machine to the middle. Which panel, on its own, now lowers it the most?',
      },
      choix: [
        { fr: 'A, comme avant', en: 'A, as before' },
        { fr: 'B', en: 'B' },
        { fr: 'même baisse, à 0,2 dB près', en: 'same drop, to within 0.2 dB' },
      ],
      bonne: 1,
      essai: { x: 3, p: B, f: 250 },
      consigne: { fr: 'Vérifie : machine au milieu, 250 Hz, panneau A, puis panneau B.', en: 'Check it: machine in the middle, 250 Hz, panel A, then panel B.' },
      explication: {
        fr: 'B fait baisser le niveau au bureau de 2,0 dB, contre 1,2 dB pour A : l’ordre s’est inversé. Essaie maintenant 125 Hz, puis la machine à droite, puis les deux panneaux.',
        en: 'B lowers the level at the desk by 2.0 dB, against 1.2 dB for A: the order has reversed. Now try 125 Hz, then the machine on the right, then both panels.',
      },
    },
    calculer: carte,
  },
};
export default definitions;
