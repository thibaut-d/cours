// Les mêmes entrées servent au rendu statique, au pas-à-pas et aux tests.
export const image = [
  [0, 0, 1, 1, 1],
  [0, 0, 1, 1, 1],
  [0, 0, 0, 1, 1],
  [0, 0, 0, 1, 1],
];

export function mlp(x: number, y: number, poids: number) {
  const h1 = Math.max(0, x - y);
  const h2 = Math.max(0, y - x);
  const brut = poids * h1 + h2 - 0.5;
  // Les curseurs décimaux peuvent introduire une erreur d’arrondi au seuil.
  const score = Math.abs(brut) < 1e-12 ? 0 : brut;
  return { h1, h2, score, gradient: score * h1 };
}

export function convolution(position: number, gain: number) {
  const ligne = Math.floor(position / 4);
  const colonne = position % 4;
  const noyau = [-gain, gain, -gain, gain];
  const pixels = noyau.map((_, i) => image[ligne + Math.floor(i / 2)]![colonne + (i % 2)]!);
  const valeur = pixels.reduce((s, x, i) => s + x * noyau[i]!, 0);
  return { ligne, colonne, pixels, noyau, valeur };
}

export function attention(requete: number, q: number, k: number, v: number, causal: boolean) {
  const Q = [
    [q, 0],
    [0, 1],
    [0, 0],
  ];
  const K = [
    [k, 0],
    [0, 1],
    [0, 0],
  ];
  const V = [2, 8, v];
  const scores = K.map((cle, j) =>
    causal && j > requete ? -Infinity : cle.reduce((s, x, i) => s + x * Q[requete]![i]!, 0) / Math.sqrt(cle.length),
  );
  const maximum = Math.max(...scores);
  const exp = scores.map((s) => Math.exp(s - maximum));
  const somme = exp.reduce((a, b) => a + b);
  const poids = exp.map((x) => x / somme);
  const sortie = poids.reduce((s, a, i) => s + a * V[i]!, 0);
  return { Q, K, V, scores, poids, sortie };
}
