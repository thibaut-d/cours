"""Valeurs de référence des simulateurs de la leçon « Oscillations et ondes ».

Écrites dans src/lib/simulateurs/references/oscillations-et-ondes.json par :
node scripts/verifier-code.mjs --ecrire oscillations-et-ondes
"""
import json

import numpy as np
from scipy.integrate import solve_ivp

M, K, F0 = 1, 100, 1


def mouvement(c, w, x0, force, instants):
    """Autre méthode que celle du site : l’équation est intégrée pas à pas, sans formule."""
    f = lambda t, u: [u[1], (force * np.cos(w * t) - c * u[1] - K * u[0]) / M]
    return solve_ivp(f, (0, instants[-1]), [x0, 0], method="DOP853", t_eval=instants, rtol=1e-11, atol=1e-13).y[0]


def etabli(c, w):
    """Amplitude et phase lues sur une période, longtemps après le début."""
    fin = 40 / c
    t = fin + np.arange(64) / 64 * 2 * np.pi / w
    x = 100 * mouvement(c, w, 0, F0, np.concatenate([[0], t]))[1:]
    z = 2 * np.mean(x * np.exp(-1j * w * t))
    return abs(z), np.angle(z)


def amplitude_corde(b, f, x):
    """Plus grande hauteur atteinte en x pendant une période."""
    t = np.linspace(0, 1 / f, 20001)
    u = 2 * np.pi * f
    return np.abs(2 * np.sin(u * (x / 20 - t)) + b * np.sin(u * (x / 20 + t))).max()


r = lambda v: round(float(v), 6) + 0.0
print(json.dumps({
    "libres": [{"c": c, "t": t, "x": r(x)} for c in (2, 10, 20, 25, 50)
               for t, x in zip((0.1, 0.5, 1), mouvement(c, 1, 5, 0, [0.1, 0.5, 1]))],
    "poussees": [{"c": c, "w": w, "t": t, "x": r(100 * x)} for c in (2, 5, 10, 15) for w in (2, 5, 10, 15, 20)
                 for t, x in zip((0.3, 1.5, 6), mouvement(c, w, 0, F0, [0.3, 1.5, 6]))],
    "etablis": [dict(zip(("c", "w", "amplitude", "phase"), (c, w, *map(r, etabli(c, w)))))
                for c in (2, 5, 10, 15) for w in (2, 5, 10, 15, 20)],
    "corde": [{"b": b, "f": f, "x": x, "amplitude": r(amplitude_corde(b, f, x))}
              for b in (0, 1, 2) for f in (5, 10, 15) for x in (0.25, 0.5, 1, 1.7)],
}, indent=1))
