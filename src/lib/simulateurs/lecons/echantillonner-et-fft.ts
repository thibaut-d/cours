import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

export const RAYONS = 8;
/** Fréquence la plus lente, avec son signe, qui passe par les mêmes points que `f` quand on prend `fs` points par seconde. */
export const fantome = (f: number, fs: number) => f - fs * Math.round(f / fs);
/** Cas limite : `f` tombe juste sur un multiple impair de fs/2. */
export const limite = (f: number, fs: number) => Math.abs(((2 * f) / fs) % 2) === 1;

const RAYON = 0.5; // m
/** Bout d’un rayon ; l’angle, en tours, part du haut et tourne dans le sens des aiguilles d’une montre. */
export const bout = (tour: number, r = RAYON) => ({ x: r * Math.sin(2 * Math.PI * tour), y: r * Math.cos(2 * Math.PI * tour) });
const etoile = (tour: number, dedans = 0) => Array.from({ length: RAYONS }, (_, k) => [bout(tour + k / RAYONS, dedans), bout(tour + k / RAYONS), bout(tour + k / RAYONS, dedans)]).flat();

function filmer(vitesse: number, camera: number, marque: boolean, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = (v: number, d = 2) => nombre(v, langue, d);
  const motif = RAYONS * vitesse;
  const vu = fantome(motif, camera) / RAYONS;
  const pas = 360 * vitesse / camera, pasVu = 360 * vu / camera;
  const cas = limite(motif, camera) ? 'limite' : Math.abs(vu) < 1e-9 ? 'arret' : vu > 0 ? 'avant' : 'arriere';
  const montre = marque ? (fr ? 'sans le rayon peint, le film montrerait' : 'without the painted spoke, the film would show') : fr ? 'le film montre' : 'the film shows';
  const film = {
    limite: fr ? `Chaque rayon arrive juste au milieu de deux rayons de l’image d’avant : ${marque ? 'sans le rayon peint, le film ne dirait' : 'le film ne dit'} pas dans quel sens la roue tourne.` : `Each spoke lands exactly halfway between two spokes of the previous image: ${marque ? 'without the painted spoke, the film would' : 'the film does'} not say which way the wheel turns.`,
    arret: fr ? `Chaque rayon arrive à la place d’un autre : ${marque ? 'sans le rayon peint, la roue semblerait' : 'sur le film, la roue semble'} arrêtée.` : `Each spoke lands where another one was: ${marque ? 'without the painted spoke, the wheel would seem' : 'on film, the wheel seems'} to stand still.`,
    avant: fr ? `De chaque rayon au plus proche de l’image suivante, la roue avance de ${n(pasVu)}° : ${montre} ${n(vu)} tour par seconde, en avant.` : `From each spoke to the nearest one in the next image, the wheel moves forwards by ${n(pasVu)}°: ${montre} ${n(vu)} turns per second, forwards.`,
    arriere: fr ? `De chaque rayon au plus proche de l’image suivante, la roue recule de ${n(-pasVu)}° : ${montre} ${n(-vu)} tour par seconde, en arrière.` : `From each spoke to the nearest one in the next image, the wheel moves backwards by ${n(-pasVu)}°: ${montre} ${n(-vu)} turns per second, backwards.`,
  }[cas].replace(/(\d,\d+) tour par/, (t, v: string) => (parseFloat(v.replace(',', '.')) >= 2 ? `${v} tours par` : t));
  const peint = marque ? (fr ? ` Le rayon peint, suivi seul, avance de ${n(pas)}° par image : il montre la vraie vitesse.` : ` The painted spoke, followed on its own, moves forwards by ${n(pas)}° per image: it shows the true speed.`) : '';
  const bord = Array.from({ length: 73 }, (_, k) => bout(k / 72));
  return {
    images: camera + 1,
    dessin: (i) => {
      const tour = (vitesse * i) / camera;
      return {
        egal: true,
        x: { min: -0.6, max: 0.6, pas: 0.5, nom: 'x (m)' },
        y: { min: -0.6, max: 0.6, pas: 0.5, debut: -0.5, nom: 'y (m)' },
        series: [
          { nom: fr ? 'roue' : 'wheel', genre: 'aire', points: bord },
          { nom: fr ? 'rayons, image d’avant' : 'spokes, previous image', genre: 'reference', points: i ? etoile((vitesse * (i - 1)) / camera) : [] },
          { nom: fr ? 'rayons, cette image' : 'spokes, this image', genre: 'second', points: etoile(tour) },
          ...(marque ? [{ nom: fr ? 'rayon peint' : 'painted spoke', genre: 'calcul' as const, points: [bout(tour, 0), bout(tour)] }] : []),
        ],
      };
    },
    instant: (i) => fr
      ? `Image ${i}, à ${n(i / camera, 3)} s. La vraie roue a fait ${n((vitesse * i) / camera)} tour${(vitesse * i) / camera >= 2 ? 's' : ''} en avant.`
      : `Image ${i}, at ${n(i / camera, 3)} s. The real wheel has made ${n((vitesse * i) / camera)} turns forwards.`,
    bilan: film + peint,
  };
}

const DUREE = 100; // ms
function echantillonner(f: number, fs: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const bloque = limite(f, fs);
  const g = bloque ? 0 : fantome(f, fs);
  const courbe = (h: number) => Array.from({ length: 401 }, (_, i) => { const t = (DUREE * i) / 400; return { x: t, y: Math.sin((2 * Math.PI * h * t) / 1000) }; });
  const m = Array.from({ length: Math.floor((fs * DUREE) / 1000 + 1e-9) + 1 }, (_, i) => i / fs);
  const lente = Math.abs(g);
  const texte = bloque
    ? fr ? `Avec ${fs} points par seconde, tous les points valent 0 : on dirait que rien ne vibre. Le vrai signal vibre à ${f} Hz.` : `With ${fs} points per second, every point is at 0: it looks as if nothing vibrates. The true signal vibrates at ${f} Hz.`
    : lente === f
      ? fr ? `Avec ${fs} points par seconde, la sinusoïde la plus lente qui passe par tous les points est à ${f} Hz : c’est bien le vrai signal.` : `With ${fs} points per second, the slowest sine wave through all the points is at ${f} Hz: it is indeed the true signal.`
      : fr ? `Avec ${fs} points par seconde, la sinusoïde la plus lente qui passe par tous les points est à ${lente} Hz. Le vrai signal est à ${f} Hz : c’est un fantôme.` : `With ${fs} points per second, the slowest sine wave through all the points is at ${lente} Hz. The true signal is at ${f} Hz: this is a ghost.`;
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: DUREE, pas: 20, nom: fr ? 'temps (ms)' : 'time (ms)' },
      y: { min: -1.5, max: 1.5, pas: 0.5, nom: fr ? 'vibration (mm)' : 'vibration (mm)' },
      series: [
        { nom: fr ? 'vrai signal' : 'true signal', genre: 'reference', points: courbe(f) },
        { nom: fr ? 'la plus lente par les points' : 'slowest one through the points', genre: 'second', points: courbe(g) },
        { nom: fr ? 'points mesurés' : 'measured points', genre: 'points', points: m.map((t) => ({ x: 1000 * t, y: Math.sin(2 * Math.PI * f * t) })) },
      ],
    }),
    instant: () => texte,
    bilan: texte,
  };
}

const definitions: Record<string, Definition> = {
  'roue-filmee': {
    titre: { fr: 'Filme une roue à 8 rayons', en: 'Film a wheel with 8 spokes' },
    reglages: {
      v: { nom: { fr: 'Vraie vitesse, en avant (tours par seconde)', en: 'True speed, forwards (turns per second)' }, choix: [1, 2.75, 3, 3.25].map((valeur) => ({ valeur, nom: { fr: nombre(valeur, 'fr', 2), en: nombre(valeur, 'en', 2) } })), defaut: 2.75 },
      c: { nom: { fr: 'Images par seconde', en: 'Images per second' }, choix: choix([24, 48], ''), defaut: 24 },
      p: { nom: { fr: 'Rayons', en: 'Spokes' }, choix: [{ valeur: 1, nom: { fr: 'tous pareils', en: 'all the same' } }, { valeur: 2, nom: { fr: 'un rayon peint', en: 'one painted spoke' } }], defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'À 24 images par seconde, une roue qui fait 2,75 tours par seconde semble reculer. Si elle tourne plus vite, à 3,25 tours par seconde, que montre le film ?',
        en: 'At 24 images per second, a wheel that makes 2.75 turns per second seems to go backwards. If it turns faster, at 3.25 turns per second, what does the film show?',
      },
      choix: [
        { fr: 'Elle recule encore, plus vite', en: 'It still goes backwards, faster' },
        { fr: 'Elle avance lentement', en: 'It goes forwards slowly' },
        { fr: 'Elle avance à 3,25 tours par seconde', en: 'It goes forwards at 3.25 turns per second' },
      ],
      bonne: 1,
      essai: { v: 3.25, c: 24 },
      consigne: { fr: 'Vérifie : garde 24 images par seconde, règle la vitesse sur 3,25 et va jusqu’à la fin.', en: 'Check it: keep 24 images per second, set the speed to 3.25 and run to the end.' },
      explication: {
        fr: 'Le film montre 0,25 tour par seconde, en avant. D’une image à la suivante, chaque rayon dépasse un peu la place d’un autre, de 3,75°. Essaie aussi 3 tours par seconde, puis un rayon peint.',
        en: 'The film shows 0.25 turns per second, forwards. From one image to the next, each spoke goes slightly past the place of another one, by 3.75°. Also try 3 turns per second, then a painted spoke.',
      },
    },
    calculer: (v, langue) => filmer(v['v']!, v['c']!, v['p'] === 2, langue),
  },
  'frequence-fantome': {
    titre: { fr: 'Change le nombre de points par seconde', en: 'Change the number of points per second' },
    reglages: {
      fs: { nom: { fr: 'Points par seconde', en: 'Points per second' }, choix: choix([40, 60, 80, 100, 120], ''), defaut: 60 },
      f: { nom: { fr: 'Vraie fréquence', en: 'True frequency' }, choix: choix([30, 50, 70], 'Hz'), defaut: 50 },
    },
    prediction: {
      question: {
        fr: 'La machine vibre à 50 Hz. Avec 60 points par seconde, les points dessinent une sinusoïde de 10 Hz. Et avec 80 points par seconde ?',
        en: 'The machine vibrates at 50 Hz. With 60 points per second, the points draw a 10 Hz sine wave. What about 80 points per second?',
      },
      choix: [
        { fr: '50 Hz : il y a maintenant assez de points', en: '50 Hz: there are now enough points' },
        { fr: '10 Hz encore : le fantôme ne dépend que de la machine', en: '10 Hz again: the ghost depends only on the machine' },
        { fr: '30 Hz : une autre fréquence fausse', en: '30 Hz: another wrong frequency' },
      ],
      bonne: 2,
      essai: { fs: 80, f: 50 },
      consigne: { fr: 'Vérifie : garde 50 Hz et règle les points par seconde sur 80.', en: 'Check it: keep 50 Hz and set the points per second to 80.' },
      explication: {
        fr: 'Les points dessinent 30 Hz. Le fantôme a bougé, mais il est toujours faux. Essaie 100, puis 120 points par seconde.',
        en: 'The points draw 30 Hz. The ghost has moved, but it is still wrong. Try 100, then 120 points per second.',
      },
    },
    calculer: (v, langue) => echantillonner(v['f']!, v['fs']!, langue),
  },
};
export default definitions;
