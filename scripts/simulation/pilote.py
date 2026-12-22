"""Valeurs de référence des simulateurs du site, comparées aux fonctions TypeScript par les tests.

Écrites dans src/lib/simulateurs/references/pilote.json par : node scripts/verifier-code.mjs --ecrire
"""
import json
from math import cos, hypot, pi, radians, sin

import numpy as np
from scipy.integrate import solve_ivp
from scipy.linalg import solve_banded

G, M, RHO, RAYON = 9.81, 0.43, 1.2, 0.11


def portee_euler(dt, cd):
    k = RHO * cd * pi * RAYON**2 / (2 * M)
    x, y = 0.0, 0.0
    vx, vy = 25 * cos(radians(40)), 25 * sin(radians(40))
    while True:
        x1, y1 = x + vx * dt, y + vy * dt
        if y1 < 0:
            return x + (x1 - x) * y / (y - y1)
        v = hypot(vx, vy)
        x, y, vx, vy = x1, y1, vx - k * v * vx * dt, vy - (G + k * v * vy) * dt


def portee_reference(cd):
    """Autre méthode que celle du site : Runge-Kutta d'ordre élevé, arrêtée au contact du sol."""
    k = RHO * cd * pi * RAYON**2 / (2 * M)

    def f(_, s):
        v = hypot(s[2], s[3])
        return [s[2], s[3], -k * v * s[2], -G - k * v * s[3]]

    def sol(t, s):
        return s[1] if t > 0.1 else 1.0

    sol.terminal = True
    depart = [0, 0, 25 * cos(radians(40)), 25 * sin(radians(40))]
    return solve_ivp(f, (0, 10), depart, method="DOP853", events=sol, rtol=1e-11, atol=1e-11).y_events[0][0][0]


def mur(cases, dt, theta, duree):
    r = 8e-7 * dt / (0.2 / cases) ** 2
    T = np.full(cases + 1, 20.0)
    T[0] = 5.0
    A = np.zeros((3, cases - 1))
    A[0, 1:] = A[2, :-1] = -theta * r
    A[1, :] = 1 + 2 * theta * r
    for _ in range(round(duree / dt)):
        b = T[1:-1] + (1 - theta) * r * (T[2:] - 2 * T[1:-1] + T[:-2])
        b[0] += theta * r * T[0]
        b[-1] += theta * r * T[-1]
        T[1:-1] = solve_banded((1, 1), A, b)
    return [float(f"{v:.7g}") for v in T]


print(json.dumps({
    "trajectoire": [
        {"dt": dt, "cd": cd, "portee": round(portee_euler(dt, cd), 6)}
        for cd in (0, 0.25, 0.5) for dt in (0.4, 0.2, 0.1, 0.05)
    ],
    "reference": [{"cd": cd, "portee": round(float(portee_reference(cd)), 6)} for cd in (0, 0.25, 0.5)],
    "mur": [
        {"cases": cases, "dt": dt, "theta": theta, "duree": duree, "T": mur(cases, dt, theta, duree)}
        for cases, dt, theta, duree in [
            (20, 60, 0, 21600), (20, 65, 0, 6500), (20, 75, 0, 3000), (10, 240, 0, 21600),
            (20, 600, 1, 21600), (20, 600, 0.5, 21600), (20, 3600, 0.5, 10800), (40, 60, 0.5, 7200),
        ]
    ],
}, indent=1))
