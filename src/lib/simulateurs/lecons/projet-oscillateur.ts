import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** La machine du projet : masse (kg), raideur des appuis (N/m), balourd (kg·m), frottement des appuis selon leur fiche (kg/s). */
export const MASSE = 100, RAIDEUR = 1e6, BALOURD = 0.02, FICHE = 2000;
/** Limites du cahier des charges : mouvement (mm), force au sol (N), et vitesses de travail (tr/min). */
export const LIMITE_MM = 0.6, LIMITE_N = 500, LENT = 1500, RAPIDE = 3000;
/** Pulsation (rad/s) pour une vitesse en tours par minute. */
export const pulsation = (n: number) => (n * Math.PI) / 30;

/** Régime établi à `n` tr/min avec le frottement total `c` : amplitude du mouvement (mm). */
export function mouvement(c: number, n: number): number {
  const w = pulsation(n);
  return (1000 * BALOURD * w * w) / Math.hypot(RAIDEUR - MASSE * w * w, c * w);
}
/** Régime établi : amplitude de la force transmise au sol (N), ressorts et amortisseur ensemble. */
export const forceSol = (c: number, n: number) => (mouvement(c, n) / 1000) * Math.hypot(RAIDEUR, c * pulsation(n));

/** Plus grande valeur de `f` entre deux vitesses entières, et la vitesse où elle est atteinte. */
export function sommet(f: (n: number) => number, de: number, a: number): Point {
  let s = { x: de, y: f(de) };
  for (let n = de + 1; n <= a; n++) if (f(n) > s.y) s = { x: n, y: f(n) };
  return s;
}

/** Machine écartée de `x0` puis lâchée sans vitesse : position et vitesse à l’instant `t` (s), pour ζ < 1. */
export function lacher(c: number, x0: number, t: number): { x: number; v: number } {
  const a = c / (2 * MASSE), b = Math.sqrt(RAIDEUR / MASSE - a * a), e = x0 * Math.exp(-a * t);
  return { x: e * (Math.cos(b * t) + (a / b) * Math.sin(b * t)), v: -e * ((a * a + b * b) / b) * Math.sin(b * t) };
}

/** RK4 depuis le repos ; `force(t)` en newtons. Rend la position (mm) à chaque pas. */
export function calculer(c: number, force: (t: number) => number, duree: number, h = 0.0005): Point[] {
  const f = (t: number, x: number, v: number) => (force(t) - c * v - RAIDEUR * x) / MASSE;
  let x = 0, v = 0;
  const sortie = [{ x: 0, y: 0 }];
  for (let i = 0; i < Math.round(duree / h); i++) {
    const t = i * h;
    const a = f(t, x, v), b = f(t + h / 2, x + (h / 2) * v, v + (h / 2) * a);
    const d = f(t + h / 2, x + (h / 2) * (v + (h / 2) * a), v + (h / 2) * b), e = f(t + h, x + h * (v + (h / 2) * b), v + h * d);
    x += h * v + ((h * h) / 6) * (a + b + d);
    v += (h / 6) * (a + 2 * b + 2 * d + e);
    sortie.push({ x: t + h, y: 1000 * x });
  }
  return sortie;
}
/** Démarrage régulier de 0 à 3 000 tr/min en `duree` secondes : la force du balourd, accélération comprise. */
export function balourdQuiAccelere(duree: number) {
  const al = pulsation(RAPIDE) / duree;
  return (t: number) => BALOURD * ((al * t) ** 2 * Math.cos((al * t * t) / 2) + al * Math.sin((al * t * t) / 2));
}

const VITESSES = Array.from({ length: 151 }, (_, i) => i * 20);

function regler(ajout: number, n: number, force: boolean, langue: Langue): Resultat {
  const fr = langue === 'fr', e = (v: number, d = 0) => nombre(v, langue, d);
  const c = FICHE + ajout, f = force ? forceSol : mouvement;
  const courbe = (q: number) => VITESSES.map((x) => ({ x, y: f(q, x) }));
  const s = sommet((x) => mouvement(c, x), 1, RAPIDE), t = sommet((x) => forceSol(c, x), LENT, RAPIDE);
  const [a, b] = [s.y <= LIMITE_MM, t.y <= LIMITE_N];
  const limite = force ? [{ x: LENT, y: LIMITE_N }, { x: RAPIDE, y: LIMITE_N }] : [{ x: 0, y: LIMITE_MM }, { x: RAPIDE, y: LIMITE_MM }];
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: RAPIDE, pas: 500, nom: fr ? 'vitesse (tr/min)' : 'speed (rpm)' },
      y: force ? { min: 0, max: 1200, pas: 200, nom: fr ? 'force au sol (N)' : 'force on the floor (N)' } : { min: 0, max: 1.2, pas: 0.2, nom: fr ? 'mouvement (mm)' : 'motion (mm)' },
      series: [
        { nom: fr ? 'limite' : 'limit', genre: 'reference', points: limite },
        ...(ajout ? [{ nom: fr ? 'sans amortisseur ajouté' : 'no damper added', genre: 'second' as const, points: courbe(FICHE) }] : []),
        { nom: fr ? 'ton réglage' : 'your setting', genre: 'calcul', points: courbe(c) },
        { nom: '', genre: 'points', points: [{ x: n, y: f(c, n) }] },
      ],
    }),
    instant: () => fr
      ? `À ${e(n)} tr/min, avec c = ${e(c)} kg/s : mouvement ${e(mouvement(c, n), 2)} mm, force au sol ${e(forceSol(c, n))} N.`
      : `At ${e(n)} rpm, with c = ${e(c)} kg/s: motion ${e(mouvement(c, n), 2)} mm, force on the floor ${e(forceSol(c, n))} N.`,
    bilan: fr
      ? `Dans le modèle, à vitesse constante : le mouvement va jusqu’à ${e(s.y, 2)} mm, vers ${e(s.x)} tr/min (${a ? 'accepté' : 'refusé'}, limite 0,6 mm). De 1 500 à 3 000 tr/min, la force au sol va jusqu’à ${e(t.y)} N (${b ? 'acceptée' : 'refusée'}, limite 500 N).`
      : `In the model, at constant speed: the motion goes up to ${e(s.y, 2)} mm, near ${e(s.x)} rpm (${a ? 'accepted' : 'rejected'}, limit 0.6 mm). From 1,500 to 3,000 rpm, the force on the floor goes up to ${e(t.y)} N (${b ? 'accepted' : 'rejected'}, limit 500 N).`,
  };
}

const definitions: Record<string, Definition> = {
  'amortisseur-et-sol': {
    titre: { fr: 'Ajoute un amortisseur sous la machine', en: 'Add a damper under the machine' },
    reglages: {
      ajout: {
        nom: { fr: 'Amortisseur ajouté', en: 'Damper added' },
        choix: [
          { valeur: 0, nom: { fr: 'aucun', en: 'none' } },
          { valeur: 1000, nom: { fr: 'A : 1 000 kg/s', en: 'A: 1,000 kg/s' } },
          { valeur: 3000, nom: { fr: 'B : 3 000 kg/s', en: 'B: 3,000 kg/s' } },
          { valeur: 5000, nom: { fr: 'C : 5 000 kg/s', en: 'C: 5,000 kg/s' } },
          { valeur: 10000, nom: { fr: 'D : 10 000 kg/s', en: 'D: 10,000 kg/s' } },
        ],
        defaut: 0,
      },
      n: { nom: { fr: 'Vitesse de rotation', en: 'Rotation speed' }, choix: choix([600, 950, 1350, 2000, 3000], '').map((q) => ({ valeur: q.valeur, nom: { fr: `${q.nom.fr} tr/min`, en: `${q.nom.en} rpm` } })), defaut: 3000 },
      quoi: { nom: { fr: 'Courbe montrée', en: 'Curve shown' }, choix: [{ valeur: 1, nom: { fr: 'force au sol', en: 'force on the floor' } }, { valeur: 0, nom: { fr: 'mouvement', en: 'motion' } }], defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'À 3 000 tr/min, sans amortisseur ajouté, la machine envoie 262 N au sol. On monte le plus fort du catalogue, D. Que devient cette force ?',
        en: 'At 3,000 rpm, with no damper added, the machine sends 262 N into the floor. We fit the strongest one in the catalogue, D. What happens to this force?',
      },
      choix: [
        { fr: 'Elle tombe vers 90 N : il absorbe les secousses', en: 'It drops to about 90 N: the damper absorbs the shaking' },
        { fr: 'Elle reste vers 260 N : la vitesse n’a pas changé', en: 'It stays at about 260 N: the speed has not changed' },
        { fr: 'Elle monte vers 800 N : il pousse sur le sol', en: 'It rises to about 800 N: the damper pushes on the floor' },
      ],
      bonne: 2,
      essai: { ajout: 10000, n: 3000 },
      consigne: { fr: 'Vérifie : garde 3 000 tr/min et choisis l’amortisseur D.', en: 'Check it: keep 3,000 rpm and choose damper D.' },
      explication: {
        fr: 'La force monte à 799 N. L’amortisseur touche la machine et le sol : quand il freine l’une, il pousse sur l’autre. Essaie 950 tr/min, sans amortisseur puis avec D : 1 013 N, puis 258 N. Cette fois, il aide.',
        en: 'The force rises to 799 N. The damper touches both the machine and the floor: when it brakes one, it pushes on the other. Try 950 rpm, with no damper and then with D: 1,013 N, then 258 N. This time, it helps.',
      },
    },
    calculer: (v, langue) => regler(v['ajout']!, v['n']!, v['quoi'] === 1, langue),
  },
};
export default definitions;
