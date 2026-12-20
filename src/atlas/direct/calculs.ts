// Les paramètres sont exprimés dans les unités du cours. Aucun résultat n’est stocké.
export type Domaine = {
  min: number;
  max: number;
  pas: number;
  depart: number;
  choix?: number[];
};
export type Reglage = {
  x: Domaine;
  k: Domaine;
  formule: string;
  calcul: (x: number, k: number) => number;
};
const axe = (min: number, max: number, pas: number, depart: number): Domaine => ({ min, max, pas, depart });
const liste = (choix: number[], initial: number): Domaine => ({
  ...axe(0, choix.length - 1, 1, choix.indexOf(initial)),
  choix,
});
export const valeur = (d: Domaine, n: number) => d.choix?.[n] ?? n;
export const sigmoide = (v: number) => 1 / (1 + Math.exp(-v));
const perte = (v: number) => Math.log1p(Math.exp(-v));
export const cosinus = (deg: number) => Math.round(1e12 * Math.cos((Math.PI * deg) / 180)) / 1e12;
export const poidsClasse = [2, -1, 0, 3, -2];
export const propositions = (k: number) => [0, k, 1, 2, 2];
export const indices = (x: number, k: number) => [k - x, k, k + x].filter((i) => i >= 0 && i < 9);
export const scoresMasque = (k: number) => [-2, -1, 0, 1, 2].map((n) => (20 * n + Math.round(20 * k)) / 20);
export const poidsElagage = (k: number) => [0.1, 0.2, -0.3, 0.4, 0.6, -k];
export const rangs = (k: number) => [1, 2, 4, 7, k];
export const distances = (x: number, k: number) => [0, 0.1, 1, x].map((u) => Math.min(u, Math.abs(u - k)));
export function etats(n: number, gain: number) {
  let h = 0;
  return Array.from({ length: n }, (_, i) => (h = Math.tanh((i === 0 ? 1 : 0) + gain * h)));
}
// Énumération des sous-ensembles sur cinq voisins, sans remise.
export function tirages(n: number) {
  return Array.from({ length: 31 }, (_, i) => [0, 1, 2, 3, 4].filter((j) => (i + 1) & (1 << j))).filter(
    (t) => t.length === n,
  );
}
function ratage(x: number, k: number) {
  const choix = tirages(x);
  return choix.filter((t) => t.every((i) => i >= k)).length / choix.length;
}
function prototype(x: number, k: number) {
  return [-k, 0, k].reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
}
// PyTorch choisit le niveau pair pour un demi-entier, y compris côté négatif.
function quantifier(x: number, k: number) {
  const v = x / k,
    a = Math.floor(v);
  const q = v - a === 0.5 && a % 2 === 0 ? a : Math.round(v);
  return k * Math.max(-4, Math.min(3, q));
}
function intersection(x: number, k: number) {
  const aire = (4 - x) * (4 - k);
  return aire / (32 - aire);
}
export function statistiques(x: number, k: number) {
  const m = (x + k) / 3,
    v = (m * m + (x - m) ** 2 + (k - m) ** 2) / 3;
  return { m, v, sorties: [0, k, x].map((t) => (t - m) / Math.sqrt(v + 1e-5)) };
}
const normaliser = (x: number, k: number, i: number) => statistiques(x, k).sorties[i]!;
// DFT réelle sur 16 points, conservation des paires conjuguées puis synthèse.
export function fourier(x: number, k: number) {
  const n = 16,
    omega = (2 * Math.PI) / n;
  const u = Array.from({ length: n }, (_, i) => Math.sin(i * omega) + k * Math.sin(3 * i * omega));
  const v = Array<number>(n).fill(0);
  for (let m = 0; m <= x; m++) {
    const a = u.reduce((s, t, i) => s + t * Math.cos(i * m * omega), 0) / n;
    const b = u.reduce((s, t, i) => s + t * Math.sin(i * m * omega), 0) / n;
    const facteur = m === 0 || m === n / 2 ? 1 : 2;
    u.forEach(
      (_, i) => (v[i] = v[i]! + facteur * (a * Math.cos(i * m * omega) + b * Math.sin(i * m * omega))),
    );
  }
  const erreur = u.reduce((s, t, i) => s + (t - v[i]!) ** 2, 0) / n;
  return { u, v, erreur: erreur < 1e-24 ? 0 : erreur };
}
function experience(x: Domaine, k: Domaine, formule: string, calcul: Reglage['calcul']): Reglage {
  return { x, k, formule, calcul };
}
export const reglages = {
  risque: experience(axe(0, 40, 1, 16), axe(0, 20, 1, 4), 'x − k', (x, k) => x - k),
  momentum: experience(
    axe(0, 1, 0.05, 0.5),
    axe(0, 0.95, 0.05, 0.8),
    '1 − x(2k − 1)',
    (x, k) => 1 - x * (2 * k - 1),
  ),
  calibration: experience(axe(50, 100, 1, 90), axe(0, 100, 1, 70), 'x − k', (x, k) => x - k),
  chaine: experience(axe(0, 20, 1, 10), axe(0.5, 1.5, 0.05, 0.8), 'kˣ', (x, k) => k ** x),
  inithe: experience(axe(4, 128, 4, 32), axe(4, 128, 4, 32), '√(2/x) ÷ √(2/(x+k))', (x, k) =>
    Math.sqrt((x + k) / x),
  ),
  adamw: experience(axe(0, 100, 1, 20), axe(0, 0.05, 0.001, 0.01), '(1 − k)ˣ', (x, k) => (1 - k) ** x),
  decodeur: experience(
    axe(1, 64, 1, 4),
    axe(1, 64, 1, 8),
    'x(x + 1)/2 + xk',
    (x, k) => (x * (x + 1)) / 2 + x * k,
  ),
  rope: experience(axe(0, 16, 1, 4), axe(0, 16, 1, 2), 'cos((x − k)π/8)', (x, k) =>
    Math.cos(((x - k) * Math.PI) / 8),
  ),
  cachekv: experience(
    axe(1, 32, 1, 8),
    axe(0, 3, 1, 2),
    '2 × 1024x × 2ᵏ × 64 × 2 / 2²⁰',
    (x, k) => (x * 2 ** k) / 4,
  ),
  locale: experience(axe(1, 64, 1, 16), axe(1, 32, 1, 4), 'Σᵢ min(i,k)', (x, k) =>
    x <= k ? (x * (x + 1)) / 2 : k * x - (k * (k - 1)) / 2,
  ),
  rms: experience(
    axe(-4, 4, 0.1, 3),
    axe(0, 5, 0.1, 4),
    'x / √((x²+k²)/2+ε)',
    (x, k) => x / Math.sqrt((x * x + k * k) / 2 + 1e-5),
  ),
  swiglu: experience(
    axe(-4, 4, 0.1, 1),
    axe(-2, 2, 0.1, 2),
    'kx σ(x)',
    (x, k) => (k * x) / (1 + Math.exp(-x)),
  ),
  budget: experience(axe(0, 80, 1, 20), axe(0, 60, 1, 35), '60 − x − k', (x, k) => 60 - x - k),
  partage: experience(axe(1, 8, 1, 2), axe(0, 20, 1, 5), '48/x + k', (x, k) => 48 / x + k),
  echelle: experience(axe(1, 32, 1, 8), axe(6, 120, 6, 48), 'k/(6x)', (x, k) => k / (6 * x)),
  dino: experience(axe(0, 1, 0.01, 0.6), axe(0, 1, 0.01, 0.9), '(x − k)²', (x, k) => (x - k) ** 2),
  sonde: experience(
    axe(0, 1, 0.05, 0.7),
    axe(0, 1, 0.05, 0.3),
    '2x − k − 1',
    (x, k) => (2 * Math.round(20 * x) - Math.round(20 * k) - 20) / 20,
  ),
  lora: experience(axe(1, 16, 1, 4), axe(16, 128, 8, 64), '2x/k', (x, k) => (2 * x) / k),
  tabcat: experience(
    axe(0, 1, 0.05, 0.5),
    axe(0, 2, 0.1, 1),
    'xk + (1 − x) × 2',
    (x, k) => x * k + (1 - x) * 2,
  ),
  fttab: experience(axe(40, 100, 1, 70), axe(40, 100, 1, 60), '(x − k)/10', (x, k) => (x - k) / 10),
  tabpfn: experience(axe(0, 10, 1, 2), axe(1, 5, 1, 1), '(x+k)/(10+2k)', (x, k) => (x + k) / (10 + 2 * k)),
  chronos: experience(axe(0, 8, 0.1, 3), axe(1, 4, 0.25, 2), '⌊x/k + 0.5⌋', (x, k) =>
    Math.floor(x / k + 0.5),
  ),
  timesfm: experience(axe(1, 48, 1, 6), axe(1, 12, 1, 4), '⌈x/k⌉', (x, k) => Math.ceil(x / k)),
  chronosdeux: experience(
    axe(0, 1, 0.05, 0.25),
    axe(1, 5, 0.1, 4),
    '2(1 − x) + kx',
    (x, k) => 2 * (1 - x) + k * x,
  ),
  dual: experience(axe(-1, 1, 0.05, 0.7), axe(-1, 1, 0.05, 0.5), 'x − k', (x, k) => x - k),
  croisee: experience(
    axe(-4, 4, 0.1, 1),
    axe(-4, 4, 0.1, 0),
    '1/(1+exp(k−x))',
    (x, k) => 1 / (1 + Math.exp(k - x)),
  ),
  llava: experience(axe(1, 24, 1, 8), axe(1, 64, 1, 32), '(x² + k)²', (x, k) => (x * x + k) ** 2),
  vla: experience(axe(-2, 2, 0.5, 1), axe(0, 2, 0.5, 1), 'clip(k − x, −2, 2)', (x, k) =>
    Math.max(-2, Math.min(2, k - x)),
  ),
  policydiff: experience(axe(0, 8, 1, 2), axe(0.1, 0.9, 0.1, 0.5), '2(1 − k)ˣ', (x, k) => 2 * (1 - k) ** x),
  pizero: experience(
    axe(0, 8, 1, 3),
    axe(-2, 2, 0.25, 1.5),
    '−2 + (k+2)x/8',
    (x, k) => -2 + ((k + 2) * x) / 8,
  ),
  wam: experience(axe(0, 20, 1, 16), axe(0, 20, 1, 14), '5(x − k)', (x, k) => 5 * (x - k)),
  monde: experience(axe(0, 1, 0.05, 0.75), axe(1, 4, 0.25, 2), 'xk + (1 − x)(−k)', (x, k) => (2 * x - 1) * k),
  planet: experience(axe(1, 10, 1, 3), axe(1, 8, 1, 4), 'x × k', (x, k) => x * k),
  dreamerv: experience(axe(0, 1, 0.05, 0.8), axe(1, 8, 1, 3), '10 × xᵏ', (x, k) => 10 * x ** k),
  dreamerquatre: experience(axe(1, 12, 1, 6), axe(1, 8, 1, 2), 'x × k', (x, k) => x * k),
  jepaac: experience(axe(-2, 2, 0.125, 1), axe(-6, 6, 0.5, 4), '(3x − k)²', (x, k) => (3 * x - k) ** 2),
  densejepa: experience(
    axe(0, 4, 0.1, 2),
    axe(0, 4, 0.1, 1),
    '(x² + 3k²) / 4',
    (x, k) => (x * x + 3 * k * k) / 4,
  ),
  lewm: experience(axe(0, 2, 0.05, 0.5), axe(0, 2, 0.1, 1), 'k × (x² − 1)²', (x, k) => k * (x * x - 1) ** 2),
  hjepa: experience(axe(1, 6, 1, 3), axe(1, 5, 1, 2), '2ˣ + x × 2ᵏ', (x, k) => 2 ** x + x * 2 ** k),
  genie: experience(axe(0, 16, 0.25, 9), axe(0, 16, 0.25, 8), '|x − k|', (x, k) => Math.abs(x - k)),
  perceptron: experience(axe(0, 1, 0.01, 0.5), axe(-2, 2, 0.05, -1), '2·x + k', (x, k) => 2 * x + k),
  rbf: experience(axe(-3, 3, 0.01, 0), axe(0.25, 2, 0.05, 1), 'exp(−½(x/k)²)', (x, k) =>
    Math.exp(-((x / k) ** 2) / 2),
  ),
  kan: experience(
    axe(-1.5, 1.5, 0.01, 0),
    axe(-2, 3, 0.05, 2),
    'k · max(0, 1 − abs(x))',
    (x, k) => k * Math.max(0, 1 - Math.abs(x)),
  ),
  adam: experience(
    axe(-2, 2, 0.01, 0),
    axe(0, 0.5, 0.01, 0.1),
    '1 − kx/(abs(x) + 10⁻⁸)',
    (x, k) => 1 - (k * x) / (Math.abs(x) + 1e-8),
  ),
  dilation: experience(axe(1, 5, 1, 3), axe(2, 5, 1, 3), '1 + (k − 1)x', (x, k) => 1 + (k - 1) * x),
  groupes: experience(
    liste([1, 2, 4, 8, 16], 4),
    axe(1, 5, 2, 3),
    '16 × 32 × k² / x',
    (x, k) => (32 * 16 * k * k) / x,
  ),
  lenet: experience(axe(16, 48, 2, 32), axe(3, 9, 2, 5), '(x − k + 1)/2', (x, k) => (x - k + 1) / 2),
  alexnet: experience(axe(-2, 5, 0.05, 1), axe(0, 4, 0.05, 1), 'max(0, x, k)', (x, k) => Math.max(0, x, k)),
  vgg: experience(axe(1, 6, 1, 3), axe(3, 5, 2, 3), '1 + (k − 1)x', (x, k) => 1 + (k - 1) * x),
  inception: experience(axe(1, 24, 1, 4), axe(1, 7, 2, 5), '16x + 8xk²', (x, k) => 16 * x + 8 * x * k * k),
  resnet: experience(axe(1, 12, 1, 3), axe(-0.95, 0.5, 0.05, -0.2), '(1 + k)ˣ', (x, k) => (1 + k) ** x),
  densenet: experience(axe(1, 10, 1, 3), axe(1, 8, 1, 4), '8 + kx', (x, k) => 8 + x * k),
  mobile: experience(axe(1, 48, 1, 8), axe(1, 7, 2, 3), '8k² + 8x', (x, k) => 8 * (k * k + x)),
  efficient: experience(
    axe(2, 24, 1, 8),
    axe(2, 16, 1, 8),
    '9k²x² / 1000',
    (x, k) => (9 * k * k * x * x) / 1000,
  ),
  convnext: experience(axe(1, 15, 2, 7), axe(1, 8, 1, 4), '8x² + 128k', (x, k) => 8 * x * x + 128 * k),
  rnn: experience(axe(1, 16, 1, 3), axe(-1.5, 1.5, 0.05, 0.5), 'hₜ = tanh(uₜ + k hₜ₋₁)', (x, k) =>
    etats(x, k).at(-1)!,
  ),
  lstm: experience(
    axe(0, 1, 0.01, 0.5),
    axe(0, 1, 0.01, 0.5),
    'k · tanh(x + 0.2)',
    (x, k) => k * Math.tanh(x + 0.2),
  ),
  gru: experience(
    axe(0, 1, 0.01, 0.5),
    axe(-1, 1, 0.01, -0.4),
    '0.8x + (1 − x)k',
    (x, k) => 0.8 * x + k * (1 - x),
  ),
  seq2seq: experience(axe(-6, 6, 0.05, 1), axe(1, 8, 1, 3), 'σ(x / 2ᵏ)', (x, k) => sigmoide(x / 2 ** k)),
  alignement: experience(axe(-5, 5, 0.05, 0), axe(-4, 4, 0.05, 0), 'σ(x − k)', (x, k) => sigmoide(x - k)),
  vit: experience(liste([1, 2, 4, 8, 16, 32], 8), axe(32, 96, 32, 32), '(k / x)²', (x, k) => (k / x) ** 2),
  swin: experience(axe(0, 4, 1, 2), axe(4, 8, 1, 4), 'min(x, k)', (x, k) => Math.min(x, k)),
  flash: experience(
    axe(-5, 5, 0.05, 1),
    axe(-5, 5, 0.05, 1),
    '(2a + 6b)/(a + b)',
    (x, k) => 2 + 4 * sigmoide(x - k),
  ),
  s4: experience(axe(0, 20, 1, 2), axe(-0.99, 0.99, 0.01, 0.8), 'kˣ', (x, k) => k ** x),
  mamba: experience(axe(0.01, 5, 0.01, 1), axe(0.1, 3, 0.05, 1), 'exp(−kx)', (x, k) => Math.exp(-k * x)),
  mamba2: experience(axe(0, 1, 0.01, 0.5), axe(1, 6, 1, 2), '4xᵏ', (x, k) => 4 * x ** k),
  delta: experience(axe(0, 1, 0.01, 0.5), axe(-4, 8, 0.1, 6), '2 + x(k − 2)', (x, k) => 2 + x * (k - 2)),
  mamba3: experience(axe(0, 360, 1, 180), axe(0, 1, 0.01, 0.9), 'k cos(πx/180)', (x, k) => k * cosinus(x)),
  jamba: experience(axe(1, 512, 1, 64), axe(1, 8, 1, 2), '2 × 8 × kx', (x, k) => 16 * k * x),
  gnn: experience(axe(1, 12, 1, 3), axe(0, 12, 0.1, 6), 'k / x', (x, k) => k / x),
  gcn: experience(axe(2, 12, 1, 4), axe(2, 12, 1, 2), '4 / √(kx)', (x, k) => 4 / Math.sqrt(k * x)),
  sage: experience(axe(1, 5, 1, 3), axe(1, 4, 1, 1), 'C(5−k,x) / C(5,x)', (x, k) => ratage(x, k)),
  gat: experience(axe(-5, 5, 0.05, 0), axe(-4, 4, 0.05, 0), '6σ(x − k)', (x, k) => 6 * sigmoide(x - k)),
  graphtr: experience(axe(1, 10, 1, 3), axe(0, 3, 0.05, 1), 'σ(k(1 − x))', (x, k) => sigmoide(k * (1 - x))),
  hyper: experience(axe(0, 10, 0.1, 4), axe(0, 10, 0.1, 4), '(x + k) / 4', (x, k) => (x + k) / 4),
  ae: experience(axe(-2, 3, 0.05, 1), axe(-2, 3, 0.05, 1), '(x − k)² / 4', (x, k) => ((x - k) / 2) ** 2),
  vae: experience(
    axe(-3, 3, 0.02, 0),
    axe(0.2, 2, 0.02, 1),
    '(x² + k² − 1 − 2 ln k) / 2',
    (x, k) => (x * x + k * k - 1 - 2 * Math.log(k)) / 2,
  ),
  vq: experience(axe(-3, 3, 0.01, 0), axe(0.5, 3, 0.05, 2), 'argmin (c − x)²', (x, k) => prototype(x, k)),
  mae: experience(axe(0, 15, 1, 8), axe(1, 8, 1, 1), 'k(16 − x)²', (x, k) => k * (16 - x) ** 2),
  siamois: experience(axe(-2, 4, 0.05, 1), axe(-2, 3, 0.05, 1), 'abs(k(x − 1))', (x, k) =>
    Math.abs(k * (x - 1)),
  ),
  simclr: experience(axe(-1, 1, 0.01, 0), axe(0.1, 2, 0.01, 0.5), 'ln(1 + 2 exp(−x/k))', (x, k) =>
    Math.log1p(2 * Math.exp(-x / k)),
  ),
  clip: experience(
    axe(-4, 4, 0.05, 0),
    axe(-4, 4, 0.05, 1),
    '(L(x) + L(k)) / 2, L(s) = ln(1 + exp(−s))',
    (x, k) => (perte(x) + perte(k)) / 2,
  ),
  ijepa: experience(axe(0, 1, 0.01, 0.8), axe(-2, 8, 0.1, 6), '2x + (1 − x)k', (x, k) => 2 * x + (1 - x) * k),
  vjepa: experience(axe(-2, 5, 0.05, 2), axe(-2, 5, 0.05, 2), '(x − k)²', (x, k) => (x - k) ** 2),
  ar: experience(axe(0.01, 1, 0.01, 0.5), axe(0.01, 1, 0.01, 0.8), '0.5xk', (x, k) => 0.5 * x * k),
  gan: experience(
    axe(0.01, 0.99, 0.01, 0.5),
    axe(0.5, 1, 0.01, 1),
    '−k ln x − (1−k) ln(1−x)',
    (x, k) => -k * Math.log(x) - (1 - k) * Math.log1p(-x),
  ),
  cgan: experience(axe(0, 4, 1, 2), axe(-2, 2, 0.05, 0.5), 'k + w[x]', (x, k) => k + poidsClasse[x]!),
  wgan: experience(axe(0, 4, 0.05, 1), axe(-1, 1, 0.05, -1), 'f(0) − f(x) = −kx', (x, k) => -k * x),
  flow: experience(axe(0.25, 4, 0.05, 1), axe(0.5, 2, 0.05, 1), '1/(kx)', (x, k) => 1 / (x * k)),
  ddpm: experience(
    axe(0, 1, 0.01, 0.5),
    axe(-2, 2, 0.02, -1),
    '√x + k√(1 − x)',
    (x, k) => Math.sqrt(x) + k * Math.sqrt(1 - x),
  ),
  ddim: experience(
    axe(-2, 2, 0.02, 0),
    axe(-1, 1, 0.02, 0.6),
    '0.8(k − 0.8x)/0.6 + 0.6x',
    (x, k) => (0.8 * (k - 0.8 * x)) / 0.6 + 0.6 * x,
  ),
  ldm: experience(liste([1, 2, 4, 8, 16, 32], 4), axe(1, 8, 1, 4), 'k(64/x)²', (x, k) => k * (64 / x) ** 2),
  dit: experience(axe(-2, 2, 0.02, 0), axe(-2, 2, 0.02, 0.5), '(1 + x) × 1 + k', (x, k) => 1 + x + k),
  fm: experience(axe(-1, 6, 0.05, 3), axe(-1, 5, 0.05, 2), '(x − (k + 1))²', (x, k) => (x - (k + 1)) ** 2),
  rf: experience(axe(1, 32, 1, 4), axe(0, 3, 0.05, 1), 'k / x', (x, k) => k / x),
  yolo: experience(axe(0, 4, 0.02, 2), axe(0, 4, 0.02, 0), 'I / (32 − I)', (x, k) => intersection(x, k)),
  faster: experience(
    axe(1, 5, 1, 3),
    axe(0, 2, 1, 0),
    'n / 3',
    (x, k) => new Set(propositions(k).slice(0, x)).size / 3,
  ),
  detr: experience(axe(0, 6, 0.05, 2), axe(0, 5, 0.05, 2), 'min(x + 1, 2k)', (x, k) =>
    Math.min(x + 1, 2 * k),
  ),
  unet: experience(axe(1, 32, 1, 8), axe(1, 32, 1, 8), '64(k + x)', (x, k) => 64 * (k + x)),
  deeplab: experience(axe(1, 8, 1, 3), axe(0, 8, 1, 2), 'n × n', (x, k) => indices(x, k).length ** 2),
  maskrcnn: experience(axe(0, 1, 0.01, 0.5), axe(0, 1, 0.01, 0.5), '4x + 2k', (x, k) => 4 * x + 2 * k),
  sam: experience(
    axe(-3, 3, 0.05, 0),
    axe(-2, 2, 0.05, 0),
    'Σ 1(s + k > x)',
    (x, k) => scoresMasque(k).filter((v) => v > x).length,
  ),
  nerf: experience(axe(0, 5, 0.05, 1), axe(0.1, 3, 0.05, 1), 'exp(−kx)', (x, k) => Math.exp(-x * k)),
  point: experience(axe(0, 8, 0.1, 2), axe(0, 8, 0.1, 2), 'max(1, x, k)', (x, k) => Math.max(1, x, k)),
  tcn: experience(
    axe(1, 7, 1, 3),
    axe(2, 5, 1, 3),
    '1 + (k − 1)(2ˣ − 1)',
    (x, k) => 1 + (k - 1) * (2 ** x - 1),
  ),
  patch: experience(
    axe(1, 24, 1, 4),
    axe(4, 32, 1, 16),
    '1 + ⌊(64 − k) / x⌋',
    (x, k) => 1 + Math.floor((64 - k) / x),
  ),
  wavenet: experience(
    axe(-6, 6, 0.05, 0),
    axe(-3, 3, 0.05, 1),
    'tanh(k) σ(x)',
    (x, k) => Math.tanh(k) * sigmoide(x),
  ),
  spectre: experience(axe(32, 1024, 2, 256), axe(4000, 16000, 250, 8000), 'k / x', (x, k) => k / x),
  conformer: experience(axe(0, 5, 1, 2), axe(2, 30, 1, 10), 'kx', (x, k) => x * k),
  pinn: experience(
    axe(0, 2, 0.01, 1),
    axe(0, 2, 0.02, 0),
    '((1 − x) exp(−xk))²',
    (x, k) => ((1 - x) * Math.exp(-x * k)) ** 2,
  ),
  ode: experience(axe(1, 40, 1, 4), axe(0.1, 2, 0.05, 1), '(1 − k/x)ˣ', (x, k) => (1 - k / x) ** x),
  fno: experience(axe(0, 8, 1, 2), axe(0, 2, 0.05, 0.5), 'mean((u − v)²)', (x, k) => fourier(x, k).erreur),
  deepo: experience(axe(0, 2, 0.01, 0.5), axe(-2, 2, 0.05, -1), '2 + kx²', (x, k) => 2 + k * x * x),
  egnn: experience(axe(0, 360, 1, 90), axe(0.5, 3, 0.05, 2), 'cos(πx/180)', (x) => cosinus(x)),
  mesh: experience(axe(2, 32, 1, 8), axe(1, 8, 1, 2), 'min(x,k) / x', (x, k) => Math.min(x, k) / x),
  ntm: experience(axe(0, 1, 0.01, 0.5), axe(0, 14, 0.1, 10), '4x + k(1 − x)', (x, k) => 4 * x + k * (1 - x)),
  moe: experience(axe(1, 8, 1, 3), axe(1, 12, 1, 4), 'xk²', (x, k) => k * k * x),
  fusion: experience(
    axe(0, 1, 0.01, 0.5),
    axe(0, 1, 0.01, 0.2),
    '(1 − k)(2x − 1) + 0.5k',
    (x, k) => (1 - k) * (2 * x - 1) + 0.5 * k,
  ),
  hopfield: experience(
    axe(0, 4, 1, 2),
    axe(-1, 1, 0.05, 1),
    'k(4 − (2x − 4)²)/2',
    (x, k) => (k * (4 - (2 * x - 4) ** 2)) / 2,
  ),
  boltz: experience(axe(0.25, 10, 0.05, 2), axe(-3, 5, 0.1, 2), 'σ(−k/x)', (x, k) => sigmoide(-k / x)),
  rbm: experience(axe(-4, 4, 0.05, 1), axe(-3, 3, 0.05, -1), 'σ(x + k)', (x, k) => sigmoide(x + k)),
  dbn: experience(axe(-5, 5, 0.05, 0), axe(0, 8, 0.05, 4), 'σ(kσ(x) − 2)', (x, k) =>
    sigmoide(k * sigmoide(x) - 2),
  ),
  echo: experience(axe(0, 1.4, 0.01, 0.8), axe(1, 10, 1, 4), 'xᵏ', (x, k) => x ** k),
  liquid: experience(axe(0, 4, 0.05, 1), axe(0.1, 3, 0.05, 1), 'exp(−k(1 + x))', (x, k) =>
    Math.exp(-(1 + x) * k),
  ),
  spike: experience(axe(1, 12, 1, 3), axe(0.1, 1, 0.01, 0.8), '0.6(1 + kˣ)', (x, k) => 0.6 * (1 + k ** x)),
  caps: experience(axe(0, 360, 1, 90), axe(0, 360, 1, 0), 'cos(π(x − k)/180)', (x, k) => cosinus(x - k)),
  sup: experience(axe(-6, 6, 0.05, 0), axe(-4, 4, 0.05, 0), '−ln σ(x − k)', (x, k) => perte(x - k)),
  self: experience(axe(-6, 6, 0.05, 0), axe(-4, 4, 0.05, 0), '−ln σ(x − k)', (x, k) => perte(x - k)),
  rl: experience(
    axe(-6, 6, 0.05, 0),
    axe(-3, 4, 0.05, 2),
    '(k+1) σ(x) (1−σ(x))',
    (x, k) => (k + 1) * sigmoide(x) * (1 - sigmoide(x)),
  ),
  bn: experience(axe(-2, 5, 0.05, 2), axe(-2, 4, 0.05, 1), '(k − m) / √(v + ε)', (x, k) =>
    normaliser(x, k, 1),
  ),
  ln: experience(axe(-2, 5, 0.05, 2), axe(-2, 4, 0.05, 1), '(x − m) / √(v + ε)', (x, k) =>
    normaliser(x, k, 2),
  ),
  drop: experience(axe(0, 0.95, 0.01, 0.5), axe(0, 4, 0.1, 2), 'k / (1 − x)', (x, k) => k / (1 - x)),
  distill: experience(axe(0.25, 10, 0.05, 2), axe(-4, 6, 0.1, 4), 'σ(−k/x)', (x, k) => sigmoide(-k / x)),
  quant: experience(axe(-3, 3, 0.01, 0), axe(0.25, 1, 0.25, 0.5), 'k · clip(round(x/k), −4, 3)', (x, k) =>
    quantifier(x, k),
  ),
  prune: experience(
    axe(0, 1.2, 0.01, 0.3),
    axe(0, 1.5, 0.05, 1),
    'Σ 1(abs(w) ≥ x)',
    (x, k) => poidsElagage(k).filter((v) => Math.abs(v) >= x).length,
  ),
  memory: experience(axe(1, 32, 1, 4), axe(8, 64, 1, 32), '2xk', (x, k) => 2 * x * k),
  latency: experience(
    axe(1, 64, 1, 4),
    axe(0, 20, 0.5, 4),
    '1000x / (k + x)',
    (x, k) => (1000 * x) / (k + x),
  ),
  parallel: experience(
    liste([1, 2, 4, 8, 16, 32, 64], 4),
    axe(0, 100, 1, 20),
    '100 / (k + (100 − k)/x)',
    (x, k) => 100 / (k + (100 - k) / x),
  ),
  industrie: experience(axe(0, 1, 0.01, 0.5), axe(0.5, 1.5, 0.01, 1), 'maxᵢ minⱼ d(i,j)', (x, k) =>
    Math.max(...distances(x, k)),
  ),
  route: experience(axe(0, 300, 1, 100), axe(0, 30, 0.5, 15), 'kx / 1000', (x, k) => (k * x) / 1000),
  'graphe-medical': experience(axe(-3, 3, 0.05, 0), axe(-2, 2, 0.05, 1), '2k + 2x', (x, k) => 2 * k + 2 * x),
  maintenance: experience(axe(0, 24, 0.25, 16), axe(1, 12, 0.25, 6), '24 − x − k', (x, k) => 24 - x - k),
  simulation: experience(axe(0, 240, 1, 100), axe(0, 1800, 10, 900), '9x − k', (x, k) => 9 * x - k),
  recherche: experience(
    axe(1, 20, 1, 5),
    axe(1, 20, 1, 12),
    'Σ 1(r ≤ x)/5',
    (x, k) => rangs(k).filter((v) => v <= x).length / 5,
  ),
};
export type Identifiant = keyof typeof reglages;
export function identifier(id: string): Identifiant {
  if (!Object.hasOwn(reglages, id)) throw new Error('Démonstration absente ' + id);
  return id as Identifiant;
}
