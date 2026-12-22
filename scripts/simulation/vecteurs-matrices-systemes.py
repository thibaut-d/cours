"""Valeurs de référence des simulateurs de la leçon « Vecteurs, matrices et systèmes », et nombres de la leçon.

Écrites dans src/lib/simulateurs/references/vecteurs-matrices-systemes.json par :
node scripts/verifier-code.mjs --ecrire vecteurs-matrices-systemes
"""
import json

import numpy as np


def net(v):
    return round(float(v), 9) + 0.0


def aire_signee(c1, c2):
    """Autre méthode que celle du site : formule des lacets sur les quatre coins de l’image."""
    coins = np.array([(0, 0), c1, np.add(c1, c2), c2], float)
    x, y = coins.T
    return net((x @ np.roll(y, -1) - y @ np.roll(x, -1)) / 2)


def deux_pieces(g, p2):
    """Nombre de solutions par les rangs, puis solution par NumPy."""
    A = np.array([[20 + g, -20], [-20, 20 + g]], float)
    b = np.array([600, p2], float)
    r = np.linalg.matrix_rank(A)
    if r == 2:
        return "une", [net(v) for v in np.linalg.solve(A, b)]
    return ("infinite" if np.linalg.matrix_rank(np.column_stack([A, b])) == r else "aucune"), []


A = np.array([[60, -20, 0], [-20, 80, -20], [0, -20, 60]], float)
sources = {"chauffage": [600, 0, 0], "appareil": [0, 200, 0], "soleil": [80, 80, 80], "hier": [80, 480, 80]}
print(json.dumps({
    "aires": [
        {"c1": c1, "c2": c2, "aire": aire_signee(c1, c2)}
        for c1 in [(1, 0), (2, 0), (2, 1), (0, 1)] for c2 in [(0, 1), (1, 1), (3, 1), (4, 2), (1, 0)]
    ],
    "systemes": [
        dict(zip(("g", "p2", "cas", "x"), (g, p2, *deux_pieces(g, p2)))) for g in (0, 10, 20, 40) for p2 in (-600, 0, 600)
    ],
    "trois_pieces": {
        "ecarts": {nom: [net(v) for v in np.linalg.solve(A, b)] for nom, b in sources.items()},
        "inverse_fois_600": [[net(600 * v) for v in ligne] for ligne in np.linalg.inv(A)],
    },
}, indent=1))
