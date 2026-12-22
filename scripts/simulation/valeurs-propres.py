"""Valeurs de référence des simulateurs de la leçon « Valeurs propres et directions privilégiées », et nombres de la leçon.

Écrites dans src/lib/simulateurs/references/valeurs-propres.json par :
node scripts/verifier-code.mjs --ecrire valeurs-propres
"""
import json

import numpy as np
from scipy.linalg import expm


def net(v):
    return round(float(v), 6) + 0.0


def directions(b, c):
    """Directions propres réelles de [2 b ; c 2], en degrés de 0 à 180, par le noyau de A − λI."""
    A = np.array([[2, b], [c, 2]], float)
    if b == c == 0:
        return "toutes"
    r = b * c
    if r < 0:
        return []
    sortie = {}
    for l in (2 + r**0.5, 2 - r**0.5):
        v = np.linalg.svd(A - l * np.eye(2))[2][-1]
        sortie[round(np.degrees(np.arctan2(v[1], v[0]))) % 180] = net(l)
    return [{"angle": a, "facteur": sortie[a]} for a in sorted(sortie)]


def masses(x0, milieu, t):
    """Autre méthode que celle du site : exponentielle du système (positions ; vitesses), 1 kg et 100 N/m au bord."""
    K = np.array([[100 + milieu, -milieu], [-milieu, 100 + milieu]], float)
    S = np.block([[np.zeros((2, 2)), np.eye(2)], [-K, np.zeros((2, 2))]])
    return [net(v) for v in (expm(S * t) @ [*x0, 0, 0])[:2]]


def polynome(n):
    """Chaîne de n masses : racines du polynôme caractéristique (entiers exacts, puis np.roots) contre eigvalsh.
    L’écart exact change d’une machine à l’autre (1,13 ou 1,55 pour n = 40) : seul le seuil de la leçon est gardé."""
    a, b = [1], [-1, 2]
    for _ in range(n - 1):  # p(n) = (2 − λ) · p(n−1) − p(n−2), plus haute puissance d'abord
        p = [2 * v for v in [0, *b]]
        p = [u - v for u, v in zip(p, [*b, 0])]
        a, b = b, [u - v for u, v in zip(p, [0, 0, *a])]
    vraies = np.linalg.eigvalsh(2 * np.eye(n) - np.eye(n, k=1) - np.eye(n, k=-1))
    racines = np.roots([float(v) for v in b])
    return {"bornes": [net(vraies[0]), net(vraies[-1])], "manque_plus_de_1": bool(max(np.abs(racines - v).min() for v in vraies) > 1)}


A = np.array([[-0.15, 0.05], [0.05, -0.15]])
S = np.array([[0, 1], [-100, -2]], float)
N = np.array([[-1, 8], [0, -2]], float)
n = 20
C = 2 * np.eye(n) - np.eye(n, k=1) - np.eye(n, k=-1)
l, Q = np.linalg.eigh(C)
formes = [Q[:, j] / np.abs(Q[:, j]).max() * np.sign(Q[0, j]) for j in range(3)]
ts = np.linspace(0, 4, 4001)
longueurs = [np.linalg.norm(expm(N * t) @ [0, 1]) for t in ts]
print(json.dumps({
    "directions": [{"b": b, "c": c, "attendu": directions(b, c)} for b in (-1, 0, 1) for c in (-1, 0, 1)],
    "masses": [{"depart": i, "milieu": k, "t": t, "x": masses(x0, k, t)}
               for i, x0 in enumerate([(1, 0), (1, 1), (1, -1)]) for k in (10, 50, 100) for t in (0, 0.35, 1.7, 3.3, 4)],
    "deux_pieces": {"valeurs": [net(v) for v in np.linalg.eigvalsh(A)], "x10": [net(v) for v in expm(A * 10) @ [15, 5]]},
    "oscillateur": [[net(v.real), net(v.imag)] for v in np.linalg.eigvals(S)],
    "croissance_passagere": {"max": net(max(longueurs)), "t": net(ts[int(np.argmax(longueurs))]), "a_4": net(longueurs[-1])},
    "chaine": {"valeurs": [net(v) for v in l[:3]], "formes": [[net(v) for v in f] for f in formes]},
    "polynome_40": polynome(40),
}, indent=1))
