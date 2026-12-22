"""Valeurs de référence des simulateurs de la leçon « Fonctions, exponentielle et échelles logarithmiques ».

Écrites dans src/lib/simulateurs/references/fonctions-et-echelles.json par :
node scripts/verifier-code.mjs --ecrire fonctions-et-echelles
"""
import json

import numpy as np
from scipy.optimize import minimize_scalar

LOIS = {
    1: (lambda x: 1000 - 90 * x, 1000),
    2: (lambda x: x * x, 100),
    3: (lambda x: x * x * x, 1000),
    4: (lambda x: np.exp(x * np.log(2)), 1200),
    5: (lambda x: 1000 * np.exp(-x * np.log(2)), 600),
}


def ecart(loi, echelle):
    """Autre méthode que celle du site : maximum cherché par optimisation, sans grille."""
    f, haut = LOIS[loi]
    u = np.log10 if echelle == 2 else (lambda x: (x - 1) / 9)
    v = (lambda x: np.log10(f(x)) / 3) if echelle else (lambda x: f(x) / haut)

    def distance(x):
        return -abs(v(x) - np.interp(u(x), [0, 1], [v(1), v(10)]))

    return -minimize_scalar(distance, bounds=(1, 10), method="bounded", options={"xatol": 1e-9}).fun


def pente(p, k):
    dt = np.logspace(-2, 0, 21)
    E = k * np.exp(p * np.log(dt))
    return float(np.polyfit(np.log10(dt), np.log10(E), 1)[0]), float(E[10])


print(json.dumps({
    "ecarts": [
        {"loi": loi, "echelle": e, "ecart": abs(round(float(ecart(loi, e)), 7))} for loi in LOIS for e in (0, 1, 2)
    ],
    "valeurs": [{"loi": loi, "x": x, "y": float(f"{f(x):.12g}")} for loi, (f, _) in LOIS.items() for x in (1, 2.5, 10)],
    "pentes": [
        dict(zip(("p", "k", "pente", "milieu"), (p, k, *(float(f"{v:.10g}") for v in pente(p, k)))))
        for p in (1, 2, 3) for k in (1, 10, 100)
    ],
}, indent=1))
