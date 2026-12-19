// Cas des deux moteurs. Les figures et les contrôles partent des mêmes relevés.
// Une ligne par moteur, une colonne par capteur. Crêtes arrondies en mm/s.
export const cretes = [
  [4, 2],
  [0, 4],
];
export const reference = 2;
export const X = cretes.map((ligne) => ligne.map((v) => v / reference));
export const cibles = [1, 0];
export const depart = {
  W: [
    [1, -1],
    [-1, 1],
  ],
  b: [0, 0],
  v: [2, 1],
  c: -2,
};
export const seuil = 0.6;
export const sigmoide = (s) => 1 / (1 + Math.exp(-s));
export const perte = (p, y) => (y === 1 ? -Math.log(p) : -Math.log1p(-p));
const somme = (valeurs) => valeurs.reduce((a, b) => a + b, 0);
const produit = (a, b) => somme(a.map((x, i) => x * b[i]));
export const transposee = (m) => m[0].map((_, j) => m.map((ligne) => ligne[j]));

export function predire({ W, b, v, c }, entrees = X) {
  const poids = transposee(W);
  const Z = entrees.map((x) => poids.map((w, j) => produit(x, w) + b[j]));
  const H = Z.map((ligne) => ligne.map((z) => Math.max(0, z)));
  const s = H.map((h) => produit(h, v) + c);
  return { Z, H, s, p: s.map(sigmoide) };
}

export function evaluer(parametres) {
  const sortie = predire(parametres);
  const pertes = sortie.p.map((p, i) => perte(p, cibles[i]));
  return { ...sortie, pertes, L: somme(pertes) / pertes.length };
}

export function retropropager(parametres) {
  const { Z, H, p } = predire(parametres);
  const Gs = p.map((valeur, i) => (valeur - cibles[i]) / p.length);
  const GH = Gs.map((g) => parametres.v.map((v) => g * v));
  const masque = Z.map((ligne) => ligne.map((z) => Number(z > 0)));
  const GZ = GH.map((ligne, i) => ligne.map((g, j) => (masque[i][j] ? g : 0)));
  const colonnes = transposee(GZ);
  const gradient = {
    W: transposee(X).map((x) => colonnes.map((g) => produit(x, g))),
    b: colonnes.map(somme),
    v: transposee(H).map((h) => produit(h, Gs)),
    c: somme(Gs),
  };
  return { Gs, GH, masque, GZ, gradient };
}

export function ajuster(parametres, taux) {
  const { gradient } = retropropager(parametres);
  const corriger = (ligne, g) => ligne.map((valeur, j) => valeur - taux * g[j]);
  return {
    W: parametres.W.map((ligne, i) => corriger(ligne, gradient.W[i])),
    b: corriger(parametres.b, gradient.b),
    v: corriger(parametres.v, gradient.v),
    c: parametres.c - taux * gradient.c,
  };
}
