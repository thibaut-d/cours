"""Valeurs de référence du simulateur de la leçon « Résoudre un système linéaire », et nombres de la leçon.

Écrites dans src/lib/simulateurs/references/resoudre-un-systeme.json par :
node scripts/verifier-code.mjs --ecrire resoudre-un-systeme
Un calcul dominé par les arrondis ne laisse ici que sa conclusion.
"""
import json
import warnings

import numpy as np
from scipy.linalg import cho_factor, cho_solve, lu, lu_factor, lu_solve, solve


def net(v, k=9):
    return (np.round(np.asarray(v, float), k) + 0.0).tolist()


def visee(angle, d1, d2):
    """Chaque ligne de N est le vecteur unité perpendiculaire à une visée ; le bateau x vérifie N · x = d."""
    u = np.radians(angle / 2)
    N = np.array([[-np.sin(u), np.cos(u)], [np.sin(u), np.cos(u)]])
    return {"angle": angle, "d1": d1, "d2": d2, "x": net(np.linalg.solve(N, [d1, d2])), "cond": net(np.linalg.cond(N))}


def cout_lu(n):
    d = m = s = 0
    for k in range(n):
        r = n - 1 - k
        d, m, s = d + r, m + r * r, s + r * r
    return [d, m, s]


def cout_triangles(n):
    """Descente (diagonale de 1) puis remontée, pour un second membre."""
    return sum(2 * i for i in range(n)) + sum(2 * i + 1 for i in range(n))


def cout_inverse(n):
    """LU, puis n seconds membres : les zéros du haut de chaque colonne de l’identité sont sautés."""
    descente = sum(2 * (i - j - 1) for j in range(n) for i in range(j + 1, n))
    return sum(cout_lu(n)) + descente + n * n * n


def cout_cholesky(n):
    t = 0
    for j in range(n):
        t += 2 * j + 1  # diagonale : j produits, j soustractions, une racine
        t += (n - 1 - j) * (2 * j + 1)  # sous la diagonale : idem, avec une division
    return t


def hilbert(n):
    H = 1 / (np.arange(1, n + 1)[:, None] + np.arange(n))
    x = np.linalg.solve(H, H @ np.ones(n))
    with warnings.catch_warnings(record=True) as w:
        warnings.simplefilter("always")
        solve(H, H @ np.ones(n))
    k = np.linalg.cond(H)
    e = np.linalg.norm(x - 1) / np.sqrt(n)
    return {"n": n, "sous_la_regle": bool(e < min(1, 10 * k * 1.1e-16)), "avertit": bool(w)}


A = np.array([[2, 1, 1], [4, 5, 3], [2, 7, 8]], float)
P, L, U = lu(A)
pieces = np.array([[60, -20, 0], [-20, 80, -20], [0, -20, 60]], float)
B = np.array([[1, 1], [1, 1.01]])
b = np.array([2, 2.01])
r = b - B @ [2, 0]
W = np.eye(60) - np.tril(np.ones((60, 60)), -1)
W[:, -1] = 1
print(json.dumps({
    "visees": [visee(a, e, s * e) for a in (90, 45, 20, 10) for e in (0, 0.5, 1) for s in (-1, 1)],
    "cond_1_degre": net(visee(1, 0, 0)["cond"], 6),
    "commandes": {"x": [net(lu_solve(lu_factor(A), v)) for v in ([7, 23, 40], [10, 30, 50])], "PtA": net(P.T @ A), "L": net(L), "U": net(U), "cond": net(np.linalg.cond(A), 6)},
    "couts": {str(n): {"lu": cout_lu(n), "triangles": cout_triangles(n), "cholesky": cout_cholesky(n), "inverse": cout_inverse(n)} for n in (3, 10, 1000)},
    "echelle_fausse": bool(abs(np.linalg.solve([[10, 1e21], [1, 1]], [1e21, 2])[0] - 1) > 0.5),
    "croissance": float(lu(W)[2].max()) == 2.0**59,
    "pieces": {"valeurs_propres": net(np.linalg.eigvalsh(pieces)), "cond": net(np.linalg.cond(pieces)), "x": net(cho_solve(cho_factor(pieces), [600, 0, 0]))},
    "presque_paralleles": {
        "cond": net(np.linalg.cond(B), 6), "cond_x10": net(np.linalg.cond(10 * B), 6), "det": net(np.linalg.det(B)), "norme": net(np.linalg.norm(B, 2)),
        "x": net(np.linalg.solve(B, b)), "x_bouge": net(np.linalg.solve(B, [2, 2.02])), "b_relatif": net(0.01 / np.linalg.norm(b)),
        "residu": net(r), "erreur_inverse": net(np.linalg.norm(r) / (np.linalg.norm(B, 2) * 2 + np.linalg.norm(b))),
    },
    "hilbert": [hilbert(n) for n in (4, 8, 10, 12)],
}, indent=1))
