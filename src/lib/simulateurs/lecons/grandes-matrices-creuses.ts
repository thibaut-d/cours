import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import type { Dessin } from '../dessin.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

export type Methode = 'jacobi' | 'gauss-seidel' | 'gradient';
export type Preconditionneur = 'aucun' | 'diagonal' | 'cholesky';
/** Tolérance commune : résidu divisé par la taille de b. */
export const TOL = 1e-6;

/**
 * Plaque de N × N points, bord tenu à 0. `est[i]` et `sud[i]` : conductances (W/K) vers le voisin de droite et du
 * dessous (0 s’il n’y en a pas) ; `diag[i]` : somme des conductances du point, bord compris.
 * Moitié gauche en acier (1 W/K), moitié droite `droite` fois moins conductrice si `droite` < 1.
 */
export function plaque(N: number, droite = 1) {
  const n = N * N;
  const k = (c: number) => (c < N / 2 ? 1 : droite);
  const g = (a: number, b: number) => (2 * a * b) / (a + b); // deux demi-cases en série
  const [est, sud, diag] = [new Float64Array(n), new Float64Array(n), new Float64Array(n)];
  for (let i = 0; i < n; i++) {
    const c = i % N, l = (i - c) / N, ici = k(c);
    if (c < N - 1) est[i] = g(ici, k(c + 1));
    if (l < N - 1) sud[i] = ici;
    diag[i] = 2 * ici + (c > 0 ? g(ici, k(c - 1)) : ici) + (c < N - 1 ? g(ici, k(c + 1)) : ici);
  }
  return { N, n, est, sud, diag, nz: 5 * n - 4 * N };
}
export type Plaque = ReturnType<typeof plaque>;
/** 1 W sur chaque point du quart où la ligne et la colonne sont petites, 0 ailleurs. */
export const chauffer = (N: number) => Float64Array.from({ length: N * N }, (_, i) => (i % N < N / 2 && i < (N * N) / 2 ? 1 : 0));

const scalaire = (u: Float64Array, v: Float64Array) => {
  let s = 0;
  for (let i = 0; i < u.length; i++) s += u[i]! * v[i]!;
  return s;
};
/** y = A · x, sans jamais écrire les zéros. */
export function produit({ N, n, est, sud, diag }: Plaque, x: Float64Array, y = new Float64Array(n)) {
  for (let i = 0; i < n; i++) {
    let s = diag[i]! * x[i]!;
    if (i >= N) s -= sud[i - N]! * x[i - N]!;
    if (i > 0) s -= est[i - 1]! * x[i - 1]!;
    if (i < n - 1) s -= est[i]! * x[i + 1]!;
    if (i < n - N) s -= sud[i]! * x[i + N]!;
    y[i] = s;
  }
  return y;
}

/** `residus[k]` : taille du résidu après k tours, divisée par celle de b. */
export type Suivi = { x: Float64Array; residus: number[] };

/** Jacobi, ou Gauss-Seidel si `frais`, depuis x = 0. */
export function corriger({ N, n, est, sud, diag }: Plaque, b: Float64Array, frais: boolean, tol = TOL, max = 1e5): Suivi {
  // Deux rangées de zéros autour de x, et les conductances vers la gauche et le haut : la boucle n’a plus de cas à part.
  const x = new Float64Array(n + 2 * N), r = new Float64Array(n), ouest = new Float64Array(n), haut = new Float64Array(n);
  ouest.set(est.subarray(0, n - 1), 1);
  haut.set(sud.subarray(0, n - N), N);
  const inverse = diag.map((v) => 1 / v), taille = Math.sqrt(scalaire(b, b)), residus: number[] = [];
  for (;;) {
    let s = 0;
    for (let i = 0, j = N; i < n; i++, j++) {
      const v = b[i]! - diag[i]! * x[j]! + haut[i]! * x[j - N]! + ouest[i]! * x[j - 1]! + est[i]! * x[j + 1]! + sud[i]! * x[j + N]!;
      r[i] = v;
      s += v * v;
    }
    residus.push(Math.sqrt(s) / taille);
    if (!(residus.at(-1)! > tol) || residus.length > max) return { x: x.slice(N, N + n), residus };
    if (!frais) for (let i = 0, j = N; i < n; i++, j++) x[j] = x[j]! + r[i]! * inverse[i]!;
    else
      for (let i = 0, j = N; i < n; i++, j++)
        x[j] = (b[i]! + haut[i]! * x[j - N]! + ouest[i]! * x[j - 1]! + est[i]! * x[j + 1]! + sud[i]! * x[j + N]!) * inverse[i]!;
  }
}

/** Cholesky incomplet : G garde seulement les places non nulles de A. Rend la fonction r → (G · Gᵀ)⁻¹ · r. */
export function choleskyIncomplet({ N, n, est, sud, diag }: Plaque) {
  const [d, o, h] = [new Float64Array(n), new Float64Array(n), new Float64Array(n)]; // diagonale, ouest, haut
  for (let i = 0; i < n; i++) {
    if (i > 0) o[i] = -est[i - 1]! / d[i - 1]!;
    if (i >= N) h[i] = -sud[i - N]! / d[i - N]!;
    d[i] = Math.sqrt(diag[i]! - o[i]! ** 2 - h[i]! ** 2);
  }
  return (r: Float64Array) => {
    const z = new Float64Array(n);
    for (let i = 0; i < n; i++) z[i] = (r[i]! - (i > 0 ? o[i]! * z[i - 1]! : 0) - (i >= N ? h[i]! * z[i - N]! : 0)) / d[i]!;
    for (let i = n - 1; i >= 0; i--) z[i] = (z[i]! - (i < n - 1 ? o[i + 1]! * z[i + 1]! : 0) - (i < n - N ? h[i + N]! * z[i + N]! : 0)) / d[i]!;
    return z;
  };
}

/** Gradient conjugué, depuis x = 0, avec ou sans préconditionneur. */
export function gradientConjugue(A: Plaque, b: Float64Array, quoi: Preconditionneur = 'aucun', tol = TOL, max = 1e4): Suivi {
  const { n, diag } = A;
  const resoudre = quoi === 'aucun' ? (r: Float64Array) => r : quoi === 'diagonal' ? (r: Float64Array) => r.map((v, i) => v / diag[i]!) : choleskyIncomplet(A);
  const x = new Float64Array(n), r = b.slice(), q = new Float64Array(n), taille = Math.sqrt(scalaire(b, b)), residus = [1];
  let z = resoudre(r);
  const p = z.slice();
  let rz = scalaire(r, z);
  while (residus.at(-1)! > tol && residus.length <= max) {
    produit(A, p, q);
    const a = rz / scalaire(p, q);
    for (let i = 0; i < n; i++) {
      x[i] = x[i]! + a * p[i]!;
      r[i] = r[i]! - a * q[i]!;
    }
    residus.push(Math.sqrt(scalaire(r, r)) / taille);
    z = resoudre(r);
    const suivant = scalaire(r, z), beta = suivant / rz;
    for (let i = 0; i < n; i++) p[i] = z[i]! + beta * p[i]!;
    rz = suivant;
  }
  return { x, residus };
}

/** Opérations d’un tour de gradient conjugué, calcul du résidu et préconditionneur compris. */
export function operations({ n, nz }: Plaque, quoi: Preconditionneur = 'aucun') {
  const base = 2 * nz - n + 10 * n - 2; // A · p, deux produits scalaires, trois mises à jour
  if (quoi === 'aucun') return base;
  const scal = 2 * n - 1;
  return base + scal + (quoi === 'diagonal' ? n : 2 * nz); // descente et remontée : 2 × (2 · nz(G) − n), avec nz(G) = (nz + n) / 2
}

/** Garde au plus environ 200 points, serrés au début. */
function alleger(residus: number[], log: boolean): Point[] {
  const fin = residus.length - 1, sortie: Point[] = [];
  let avant = -1;
  for (let j = 0; j <= 200; j++) {
    const k = Math.round(log ? fin ** (j / 200) : (fin * j) / 200);
    if (k !== avant) sortie.push({ x: k, y: residus[k]! });
    avant = k;
  }
  return sortie;
}
const axeY = (fr: boolean): Dessin['y'] => ({ min: 1e-6, max: 10, pas: 1, log: true, nom: fr ? 'résidu / taille de b' : 'residual / size of b' });

const METHODES: { id: Methode; fr: string; en: string }[] = [
  { id: 'jacobi', fr: 'Jacobi', en: 'Jacobi' },
  { id: 'gauss-seidel', fr: 'Gauss-Seidel', en: 'Gauss-Seidel' },
  { id: 'gradient', fr: 'gradient conjugué', en: 'conjugate gradient' },
];
export function lancer(N: number, methode: Methode): Suivi {
  const A = plaque(N), b = chauffer(N);
  return methode === 'gradient' ? gradientConjugue(A, b) : corriger(A, b, methode === 'gauss-seidel');
}
function calculerTours(N: number, m: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { id, [langue]: nom } = METHODES[m]!;
  const { residus } = lancer(N, id);
  const e = (v: number) => nombre(v, langue, 0);
  return {
    images: 1,
    dessin: () => ({
      x: { min: 1, max: 1e4, pas: 1, log: true, nom: fr ? 'tours' : 'rounds' },
      y: axeY(fr),
      series: [{ nom, genre: 'calcul', points: alleger(residus, true) }],
    }),
    instant: () => (fr ? `Plaque de ${N} × ${N} points : ${e(N * N)} inconnues. Méthode : ${nom}.` : `Plate of ${N} × ${N} points: ${e(N * N)} unknowns. Method: ${nom}.`),
    bilan: fr
      ? `Il faut ${e(residus.length - 1)} tours pour que le résidu passe sous un millionième de la taille de b.`
      : `It takes ${e(residus.length - 1)} rounds for the residual to fall below one millionth of the size of b.`,
  };
}

const PRECOND: { id: Preconditionneur; fr: string; en: string }[] = [
  { id: 'aucun', fr: 'aucun', en: 'none' },
  { id: 'diagonal', fr: 'diagonal', en: 'diagonal' },
  { id: 'cholesky', fr: 'Cholesky incomplet', en: 'incomplete Cholesky' },
];
function calculerPreconditionneur(rapport: number, m: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const A = plaque(32, 1 / rapport), b = chauffer(32);
  const { id, [langue]: nom } = PRECOND[m]!;
  const sans = gradientConjugue(A, b);
  const avec = id === 'aucun' ? sans : gradientConjugue(A, b, id);
  const millions = (v: number) => `${nombre(v, langue, 2)} million${fr && v >= 2 ? 's' : ''}`;
  const bilan = (s: Suivi, quoi: Preconditionneur) => [nombre(s.residus.length - 1, langue, 0), millions(((s.residus.length - 1) * operations(A, quoi)) / 1e6)];
  const [t0, o0] = bilan(sans, 'aucun'), [t, o] = bilan(avec, id);
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 500, pas: 100, nom: fr ? 'tours' : 'rounds' },
      y: axeY(fr),
      series: [
        { nom: fr ? 'sans préconditionneur' : 'no preconditioner', genre: id === 'aucun' ? 'calcul' : 'reference', points: alleger(sans.residus, false) },
        ...(id === 'aucun' ? [] : [{ nom: fr ? `avec : ${nom}` : `with: ${nom}`, genre: 'calcul' as const, points: alleger(avec.residus, false) }]),
      ],
    }),
    instant: () =>
      (fr ? 'Plaque de 32 × 32 points, 1 024 inconnues, ' : 'Plate of 32 × 32 points, 1,024 unknowns, ') +
      (rapport === 1 ? (fr ? 'tout en acier.' : 'all steel.') : fr ? `moitié droite ${rapport} fois moins conductrice.` : `right half ${rapport} times less conductive.`),
    bilan:
      id === 'aucun'
        ? fr
          ? `Sans préconditionneur : ${t0} tours, ${o0} d’opérations.`
          : `Without a preconditioner: ${t0} rounds, ${o0} operations.`
        : fr
          ? `Avec le préconditionneur : ${t} tours, ${o} d’opérations. Sans : ${t0} tours, ${o0}.`
          : `With the preconditioner: ${t} rounds, ${o} operations. Without: ${t0} rounds, ${o0}.`,
  };
}

const definitions: Record<string, Definition> = {
  'tours-et-taille': {
    titre: { fr: 'Combien de tours pour une plaque plus fine ?', en: 'How many rounds for a finer plate?' },
    reglages: {
      taille: { nom: { fr: 'Points de la plaque', en: 'Points on the plate' }, choix: [8, 16, 32].map((N) => ({ valeur: N, nom: { fr: `${N} × ${N}`, en: `${N} × ${N}` } })), defaut: 16 },
      methode: { nom: { fr: 'Méthode', en: 'Method' }, choix: METHODES.map(({ fr, en }, valeur) => ({ valeur, nom: { fr, en } })), defaut: 2 },
    },
    prediction: {
      question: {
        fr: 'Avec 16 × 16 points, le gradient conjugué finit en 42 tours. On passe à 32 × 32 points : quatre fois plus d’inconnues. Combien de tours ?',
        en: 'With 16 × 16 points, the conjugate gradient finishes in 42 rounds. We move to 32 × 32 points: four times as many unknowns. How many rounds?',
      },
      choix: [
        { fr: 'Environ 170, quatre fois plus', en: 'About 170, four times as many' },
        { fr: 'Environ 80, deux fois plus', en: 'About 80, twice as many' },
        { fr: 'Environ 42, comme avant', en: 'About 42, as before' },
      ],
      bonne: 1,
      essai: { taille: 32, methode: 2 },
      consigne: { fr: 'Vérifie : garde le gradient conjugué et choisis 32 × 32.', en: 'Check it: keep the conjugate gradient and choose 32 × 32.' },
      explication: {
        fr: 'Il faut 80 tours : à peine le double, alors qu’il y a quatre fois plus d’inconnues. Refais l’essai avec Jacobi : de 756 à 2 852 tours, presque quatre fois plus.',
        en: 'It takes 80 rounds: barely twice as many, with four times as many unknowns. Repeat the test with Jacobi: from 756 to 2,852 rounds, almost four times as many.',
      },
    },
    calculer: (v, langue) => calculerTours(v['taille']!, v['methode']!, langue),
  },
  'preconditionner-la-plaque': {
    titre: { fr: 'Essaie trois préconditionneurs', en: 'Try three preconditioners' },
    reglages: {
      rapport: {
        nom: { fr: 'Moitié droite', en: 'Right half' },
        choix: [
          { valeur: 1, nom: { fr: 'acier aussi', en: 'steel too' } },
          { valeur: 10, nom: { fr: 'conduit 10 fois moins', en: 'conducts 10 times less' } },
          { valeur: 100, nom: { fr: 'conduit 100 fois moins', en: 'conducts 100 times less' } },
        ],
        defaut: 100,
      },
      precond: { nom: { fr: 'Préconditionneur', en: 'Preconditioner' }, choix: PRECOND.map(({ fr, en }, valeur) => ({ valeur, nom: { fr, en } })), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Sur la plaque à deux matières, le préconditionneur diagonal fait gagner beaucoup de tours. Une plaque tout en acier demande 80 tours sans lui. Et avec lui ?',
        en: 'On the plate made of two materials, the diagonal preconditioner saves many rounds. An all-steel plate needs 80 rounds without it. And with it?',
      },
      choix: [
        { fr: 'Environ 15 tours, un gain semblable', en: 'About 15 rounds, a similar gain' },
        { fr: 'Environ 40 tours, un gain plus petit', en: 'About 40 rounds, a smaller gain' },
        { fr: '80 tours, aucun gain', en: '80 rounds, no gain' },
      ],
      bonne: 2,
      essai: { rapport: 1, precond: 1 },
      consigne: { fr: 'Vérifie : garde le préconditionneur diagonal et mets de l’acier à droite.', en: 'Check it: keep the diagonal preconditioner and put steel on the right.' },
      explication: {
        fr: 'Toujours 80 tours, mais plus d’opérations : le préconditionneur coûte et n’apporte rien. Tous les points ont la même diagonale, 4 W/K ; diviser tout le monde par 4 ne change pas la forme du problème. Essaie maintenant Cholesky incomplet.',
        en: 'Still 80 rounds, but more operations: the preconditioner costs something and brings nothing. All the points have the same diagonal entry, 4 W/K; dividing everything by 4 does not change the shape of the problem. Now try incomplete Cholesky.',
      },
    },
    calculer: (v, langue) => calculerPreconditionneur(v['rapport']!, v['precond']!, langue),
  },
};
export default definitions;
