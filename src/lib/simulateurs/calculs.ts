// Calculs des simulateurs, sans affichage. Comparés à Python (NumPy, SciPy) par `calculs.test.ts`,
// avec les valeurs de `reference.json` (scripts/simulation/reference.py).

export type Point = { x: number; y: number };

// ——— Le ballon : 0,43 kg, 22 cm de diamètre, 25 m/s sous 40°, air à 1,2 kg/m³ ———
const G = 9.81;
const MASSE = 0.43;
const DEPART = { vx: 25 * Math.cos((40 * Math.PI) / 180), vy: 25 * Math.sin((40 * Math.PI) / 180) };
/** Frottement k de l’accélération k·v² (1/m), pour un coefficient de traînée `cd`. */
const frottement = (cd: number) => (1.2 * cd * Math.PI * 0.11 ** 2) / (2 * MASSE);

export type Vol = { points: Point[]; portee: number };

/** Vol calculé pas à pas (méthode d’Euler). Le dernier point est l’impact, sur le segment qui coupe le sol. */
export function volPasAPas(dt: number, cd: number): Vol {
  const k = frottement(cd);
  let { vx, vy } = DEPART;
  let p: Point = { x: 0, y: 0 };
  const points = [p];
  for (;;) {
    const q = { x: p.x + vx * dt, y: p.y + vy * dt };
    if (q.y < 0) {
      const portee = p.x + ((q.x - p.x) * p.y) / (p.y - q.y);
      points.push({ x: portee, y: 0 });
      return { points, portee };
    }
    const v = Math.hypot(vx, vy);
    [vx, vy] = [vx - k * v * vx * dt, vy - (G + k * v * vy) * dt];
    points.push(q);
    p = q;
  }
}

/** Vol presque sans erreur de calcul : Runge-Kutta d’ordre 4 au pas de 0,01 s. */
export function volPrecis(cd: number): Vol {
  const k = frottement(cd);
  const h = 0.01;
  type Etat = [number, number, number, number];
  const f = ([, , vx, vy]: Etat): Etat => {
    const v = Math.hypot(vx, vy);
    return [vx, vy, -k * v * vx, -G - k * v * vy];
  };
  const plus = (s: Etat, d: Etat, c: number) => s.map((x, i) => x + c * d[i]!) as Etat;
  let s: Etat = [0, 0, DEPART.vx, DEPART.vy];
  const points: Point[] = [{ x: 0, y: 0 }];
  for (;;) {
    const a = f(s);
    const b = f(plus(s, a, h / 2));
    const c = f(plus(s, b, h / 2));
    const d = f(plus(s, c, h));
    const n = s.map((x, i) => x + (h / 6) * (a[i]! + 2 * b[i]! + 2 * c[i]! + d[i]!)) as Etat;
    if (n[1] < 0) {
      const portee = s[0] + ((n[0] - s[0]) * s[1]) / (s[1] - n[1]);
      points.push({ x: portee, y: 0 });
      return { points, portee };
    }
    points.push({ x: n[0], y: n[1] });
    s = n;
  }
}

// ——— Le mur : 20 cm, diffusivité 8·10⁻⁷ m²/s, 20 °C au départ, 5 °C dehors, 20 °C dedans ———
const DIFFUSIVITE = 8e-7;
const EPAISSEUR = 0.2;
export const DEHORS = 5;
export const DEDANS = 20;

/** Part implicite du schéma : 0 explicite, 1/2 Crank-Nicolson, 1 Euler implicite. */
export type Theta = 0 | 0.5 | 1;

/** r = α·Δt/Δx². Le schéma explicite est stable jusqu’à 1/2. */
export const nombreDeMaille = (cases: number, dt: number) => (DIFFUSIVITE * dt) / (EPAISSEUR / cases) ** 2;

export function murAuDepart(cases: number): number[] {
  return Array.from({ length: cases + 1 }, (_, i) => (i === 0 ? DEHORS : DEDANS));
}

/** Un pas de temps. Les deux faces gardent leur température ; le système tridiagonal est résolu par élimination. */
export function avancerMur(T: readonly number[], r: number, theta: Theta): number[] {
  const n = T.length - 1;
  const b = T.map((t, i) => (i === 0 || i === n ? t : t + (1 - theta) * r * (T[i + 1]! - 2 * t + T[i - 1]!)));
  if (theta === 0) return b;
  const e = theta * r;
  const c: number[] = [0];
  const d: number[] = [b[0]!];
  for (let i = 1; i < n; i++) {
    const pivot = 1 + 2 * e - e * c[i - 1]!;
    c[i] = e / pivot;
    d[i] = (b[i]! + e * d[i - 1]!) / pivot;
  }
  const S = [...b];
  for (let i = n - 1; i > 0; i--) S[i] = d[i]! + c[i]! * S[i + 1]!;
  return S;
}

/** Solution exacte (série de Fourier) à l’instant `t` > 0, en secondes, à la profondeur `x`, en mètres. */
export function murExact(x: number, t: number): number {
  let s = DEHORS + ((DEDANS - DEHORS) * x) / EPAISSEUR;
  for (let n = 1; n <= 200; n++) {
    const w = (n * Math.PI) / EPAISSEUR;
    const amorti = Math.exp(-DIFFUSIVITE * w * w * t);
    if (amorti < 1e-12) break;
    s += ((2 * (DEDANS - DEHORS)) / (n * Math.PI)) * Math.sin(w * x) * amorti;
  }
  return s;
}
