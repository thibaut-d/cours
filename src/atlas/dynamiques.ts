// Petits systèmes déterministes. Les curseurs fixent les coefficients directement.
export const autres = ['rnn', 'lstm', 'resnet', 'graphe', 'latent', 'gan', 'diffusion'] as const;
export type Dynamique = (typeof autres)[number];
export const noms = ['RNN', 'LSTM', 'ResNet', 'GNN', 'Autoencodeur', 'GAN', 'Diffusion'];

export function memoire(t: number, w: number, entree: number, sortie: number, lstm: boolean) {
  let etat = 0;
  return Array.from({ length: t + 1 }, (_, i) => {
    const x = i === 1 ? 1 : 0;
    etat = lstm ? w * etat + entree * Math.tanh(x) : Math.tanh(x + w * etat);
    return [etat, lstm ? sortie * Math.tanh(etat) : etat];
  });
}
export function residus(n: number, pente: number) {
  return Array.from({ length: n + 1 }, (_, i) => [pente ** i, (1 + pente) ** i]);
}
export function messages(t: number, part: number) {
  let x = [1, 0, 0, 0];
  for (let i = 0; i < t; i++) {
    x = x.map((v, j) => {
      const voisins = [x[j - 1], x[j + 1]].filter((n): n is number => n !== undefined);
      return (1 - part) * v + (part * voisins.reduce((a, b) => a + b)) / voisins.length;
    });
  }
  return x;
}
export function decoder(x: number, y: number) {
  // Deux coefficients d’une base de gradients horizontaux et verticaux.
  return Array.from({ length: 25 }, (_, i) => 0.5 + (x * ((i % 5) - 2) + y * (Math.floor(i / 5) - 2)) / 8);
}
export function adversaires(t: number, pas: number) {
  let g = -1,
    d = 0;
  const sigmoide = (x: number) => 1 / (1 + Math.exp(-x));
  return Array.from({ length: t + 1 }, (_, i) => {
    if (i > 0) {
      // D(x) = sigmoid(d x). Ascension de log D(1) + log(1 − D(g)).
      d += pas * (1 - sigmoide(d) - g * sigmoide(d * g));
      // Puis ascension de log D(g) à discriminateur fixé.
      g += pas * d * (1 - sigmoide(d * g));
    }
    return [g, sigmoide(d * g)];
  });
}
export function bruite(t: number, erreur: number) {
  // Trajectoire marginale couplée par un bruit fixé, puis inversion avec une estimation imparfaite.
  const bruit = [
    -0.4, 1.3, -1.2, 0.7, -0.9, 0.2, 1.1, -0.8, 0.4, -1.4, 0.1, 1.7, -0.6, 0.6, -0.2, 1, -1.5, 0.4, 0.9, -0.6, 0.2,
    -0.9, 1.3, -0.4, 0.6,
  ];
  const a = Math.cos((Math.min(t, 20 - t) * Math.PI) / 22);
  const b = Math.sqrt(1 - a * a);
  return bruit.map((e, i) => {
    const x = i % 5 === 2 ? 1 : -1;
    if (t <= 10) return a * x + b * e;
    // Au retour, le seul point de départ est la dernière observation bruitée.
    const signal = Math.cos((10 * Math.PI) / 22);
    const bruitFinal = Math.sqrt(1 - signal * signal);
    const observation = signal * x + bruitFinal * e;
    const estimation = (1 - erreur) * e;
    const reconstruit = (observation - bruitFinal * estimation) / signal;
    return a * reconstruit + b * estimation;
  });
}
