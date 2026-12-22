"""Valeurs de référence des simulateurs de la leçon « Bases, rang et projections ».

Écrites dans src/lib/simulateurs/references/espaces-et-projections.json par :
node scripts/verifier-code.mjs --ecrire espaces-et-projections
"""
import json

import numpy as np

A = np.array([[1, 1, 0], [0, 1, 1], [1, 0, -1]])
b = np.array([6.0, 8.0])


def point(angle, decalage):
    """Autre méthode que celle du site : matrice de rotation, puis matrice de projection u·uᵀ."""
    c, s = np.cos(np.radians(-angle)), np.sin(np.radians(-angle))
    u = np.array([[c, -s], [s, c]]) @ b / np.linalg.norm(b)
    p = np.outer(u, u) @ b + decalage * u
    return {
        "angle": angle, "decalage": decalage,
        "p": [round(float(v), 9) + 0.0 for v in p], "erreur": round(float(np.linalg.norm(b - p)), 9),
    }


print(json.dumps({
    "pesees": [{"x": x, "b": (A @ np.array(x)).tolist()} for x in ([5, 8, 7], [6, 7, 8], [4, 9, 6], [6, 8, 7])],
    "projections": [point(a, d) for a in (0, 30, 45, 60, 90) for d in (-2, 0, 2)],
}, indent=1))
