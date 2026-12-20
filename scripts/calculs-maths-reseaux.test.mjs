import { expect, test } from 'vitest';
import {
  X,
  ajuster,
  cibles,
  depart,
  evaluer,
  perte,
  predire,
  retropropager,
  seuil,
  sigmoide,
} from './calculs-maths-reseaux.mjs';

const initial = evaluer(depart);
const { Gs, GH, masque, GZ, gradient } = retropropager(depart);
const arrondir = (valeurs, chiffres) => valeurs.map((x) => Number(x.toFixed(chiffres)));

test('des crêtes aux deux scores, avec une observation par ligne', () => {
  expect(X).toEqual([
    [2, 1],
    [0, 2],
  ]);
  expect(initial.Z).toEqual([
    [1, -1],
    [-2, 2],
  ]);
  expect(initial.H).toEqual([
    [1, 0],
    [0, 2],
  ]);
  expect(initial.s).toEqual([0, 0]);
  expect(initial.p).toEqual([0.5, 0.5]);
  expect(initial.L).toBeCloseTo(Math.LN2, 12);
  expect(initial.p.map((p) => p >= seuil)).toEqual([false, false]);
  // Trois lignes pour deux colonnes : intervertir moteurs et capteurs ne passe plus inaperçu.
  expect(predire(depart, [...X, [3, 1]]).Z).toEqual([...initial.Z, [2, -2]]);
  expect(arrondir([-2, 0, 2].map(sigmoide), 2)).toEqual([0.12, 0.5, 0.88]);
});

test('au départ, les deux ReLU conservent le sens et la taille de l’écart', () => {
  const entrees = [...X, [1, 1], [3, 3]];
  const { H, s } = predire(depart, entrees);
  // La première réponse seule confond B avec des entrées égales.
  expect(H.map(([h1]) => h1)).toEqual([1, 0, 0, 0]);
  expect(H.map(([, h2]) => h2)).toEqual([0, 2, 0, 0]);
  expect(H.map(([h1, h2]) => h1 - h2)).toEqual(entrees.map(([g, d]) => g - d));
  // La sortie pondère les deux sens différemment. Le niveau commun reste perdu.
  expect(s).toEqual([0, 0, -2, -2]);
});

test('les poids égalisent les scores et le biais commun place cette égalité à 50 %', () => {
  expect(predire({ ...depart, c: 0 }).s).toEqual([2, 2]);
  expect(predire({ ...depart, c: -1 }).s).toEqual([1, 1]);
  // Pour les réponses (1, 0) et (0, 2), tout choix v₁ = 2v₂ et c = −v₁ convient.
  for (const v2 of [0.5, 1, 2]) {
    const v1 = 2 * v2;
    expect(predire({ ...depart, v: [v1, v2], c: -v1 }).p).toEqual([0.5, 0.5]);
  }
  // À poids égaux, le biais de départ laisse un écart entre les deux scores.
  expect(predire({ ...depart, v: [1, 1] }).s).toEqual([-1, 0]);
});

test('distinguer la perte sur chaque moteur, la moyenne et la règle de décision', () => {
  expect(
    arrondir(
      cibles.map((y) => perte(0.9, y)),
      3,
    ),
  ).toEqual([0.105, 2.303]);
  expect(perte(0.8, 0)).toBeCloseTo(1.609, 3);
  const essai = [0.8, 0.6];
  const [a, b] = essai.map((p, i) => perte(p, cibles[i]));
  expect(arrondir([a, b, (a + b) / 2], 3)).toEqual([0.223, 0.916, 0.57]);
  expect(essai.map((p) => p >= seuil)).toEqual([true, true]);
  const L = (perte(sigmoide(0.01), 1) + perte(0.5, 0)) / 2;
  expect(arrondir([initial.L, L], 5)).toEqual([0.69315, 0.69065]);
  // La dérivée donne le terme linéaire. Les deux valeurs coïncident à quatre décimales.
  const estimation = Gs[0] * 0.01;
  expect(estimation).toBe(-0.0025);
  expect(L - initial.L).toBeCloseTo(-0.002493750026, 11);
  expect(arrondir([L - initial.L], 4)).toEqual([estimation]);
});

test('la pente locale et les gradients suivent le graphe en sens inverse', () => {
  expect(Gs).toEqual([-0.25, 0.25]);
  expect(GH).toEqual([
    [-0.5, -0.25],
    [0.5, 0.25],
  ]);
  expect(masque).toEqual([
    [1, 0],
    [0, 1],
  ]);
  expect(GZ).toEqual([
    [-0.5, 0],
    [0, 0.25],
  ]);
  expect(gradient).toEqual({
    W: [
      [-1, 0],
      [-0.5, 0.5],
    ],
    b: [-0.5, 0.25],
    v: [-0.25, 0.5],
    c: 0,
  });
  const essai = predire({ ...depart, v: [2, 1.1] });
  expect(arrondir(essai.s, 3)).toEqual([0, 0.2]);
  expect(predire({ ...depart, b: [0.1, 0] }).H).toEqual([
    [1.1, 0],
    [0, 2],
  ]);
});

test('contrôler les neuf dérivées par différences centrées sur la perte réelle', () => {
  const epsilon = 1e-5;
  const chemins = [
    ['W', 0, 0],
    ['W', 0, 1],
    ['W', 1, 0],
    ['W', 1, 1],
    ['b', 0],
    ['b', 1],
    ['v', 0],
    ['v', 1],
    ['c'],
  ];
  for (const chemin of chemins) {
    const varier = (ecart) => {
      const copie = structuredClone(depart);
      const parent = chemin.slice(0, -1).reduce((obj, cle) => obj[cle], copie);
      parent[chemin.at(-1)] += ecart;
      return evaluer(copie).L;
    };
    const numerique = (varier(epsilon) - varier(-epsilon)) / (2 * epsilon);
    const analytique = chemin.reduce((obj, cle) => obj[cle], gradient);
    expect(numerique, chemin.join('.')).toBeCloseTo(analytique, 8);
  }
  const essais = [0.99, 1.01].map((w) =>
    evaluer({
      ...depart,
      W: [
        [w, -1],
        [-1, 1],
      ],
    }),
  );
  expect(
    arrondir(
      essais.map((e) => e.L),
      5,
    ),
  ).toEqual([0.70325, 0.68325]);
  expect(
    arrondir(
      essais.map((e) => e.s[0]),
      2,
    ),
  ).toEqual([-0.04, 0.04]);
  expect((essais[1].L - essais[0].L) / 0.02).toBeCloseTo(-1, 10);
});

test('ajuster simultanément puis recalculer avant de comparer au seuil', () => {
  expect(ajuster(depart, 0.1).v[1]).toBe(0.95);
  const nouveaux = ajuster(depart, 0.2);
  expect(nouveaux).toEqual({
    W: [
      [1.2, -1],
      [-0.9, 0.9],
    ],
    b: [0.1, -0.05],
    v: [2.05, 0.9],
    c: -2,
  });
  const apres = evaluer(nouveaux);
  expect(apres.Z.map((l) => arrondir(l, 2))).toEqual([
    [1.6, -1.15],
    [-1.7, 1.75],
  ]);
  expect(apres.H.map((l) => arrondir(l, 2))).toEqual([
    [1.6, 0],
    [0, 1.75],
  ]);
  expect(arrondir(apres.s, 3)).toEqual([1.28, -0.425]);
  expect(arrondir(apres.p, 3)).toEqual([0.782, 0.395]);
  expect(arrondir(apres.pertes, 3)).toEqual([0.245, 0.503]);
  expect(arrondir([apres.L, apres.L - initial.L], 3)).toEqual([0.374, -0.319]);
  expect(apres.p.map((p) => p >= seuil)).toEqual([true, false]);
  expect(apres.p.map((p) => p >= 0.8)).toEqual([false, false]);
});
