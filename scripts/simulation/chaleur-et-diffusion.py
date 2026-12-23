"""Valeurs de référence des simulateurs de la leçon « Chaleur, échanges et diffusion ».

Écrites dans src/lib/simulateurs/references/chaleur-et-diffusion.json par :
node scripts/verifier-code.mjs --ecrire chaleur-et-diffusion
Autres méthodes que celles du site : la pièce est intégrée pas à pas, et le mur est coupé en 200 tranches.
"""
import json

import numpy as np
from scipy.integrate import solve_ivp
from scipy.linalg import eigh_tridiagonal


def piece(G, C, P):
    def bilan(t, T):
        return (P - G * (T - 5)) / (C * 1e6)

    s = solve_ivp(bilan, (0, 36000), [20.0], t_eval=[18000, 36000], method="DOP853", rtol=1e-11, atol=1e-11)
    return [round(float(v), 6) for v in s.y[0]]


def part(alpha, L, heures, n=200):
    """Flux sorti de la pièce, en part de sa valeur finale : face froide imposée, face de la pièce tenue."""
    dx = L / n
    vals, vecs = eigh_tridiagonal(np.full(n - 1, -2.0), np.ones(n - 2))
    droite = np.arange(1, n) / n  # 0 à la face froide, 1 côté pièce
    ecart = vecs @ (np.exp(vals * alpha * heures * 3600 / dx**2) * (vecs.T @ (1 - droite)))
    T = droite + ecart
    return round(float((3 - 4 * T[-1] + T[-2]) / (2 / n)), 5) + 0.0  # + 0.0 : jamais « -0.0 », qui dépend de la machine


print(json.dumps({
    "piece": [
        dict(G=G, C=C, P=P, T=piece(G, C, P)) for G in (20, 40, 80) for C in (0.72, 1.44, 2.88) for P in (0, 300, 600)
    ],
    "mur": [
        dict(alpha=a, L=L, heures=h, part=part(a, L, h))
        for a in (8e-7, 1.4e-7) for L in (0.1, 0.2, 0.4) for h in (2, 6, 24)
    ],
}, indent=1))
