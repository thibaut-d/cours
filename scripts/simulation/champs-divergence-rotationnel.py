"""Valeurs de référence des simulateurs de la leçon « Champs, divergence, rotationnel et laplacien », et nombres de la leçon.

Écrites dans src/lib/simulateurs/references/champs-divergence-rotationnel.json par :
node scripts/verifier-code.mjs --ecrire champs-divergence-rotationnel
"""
import json

import numpy as np
from scipy.integrate import dblquad, quad


def net(v, n=4):
    return round(float(v), n) + 0.0


CHAMPS = {
    "carte": lambda x, y: ((x**2 - 4 * y**2) / 1000, x * y / 500 + 2.5),
    "accelere": lambda x, y: (5 + 0.05 * x, 0),
    "cisaille": lambda x, y: (5 + 0.05 * y, 0),
    "eventail": lambda x, y: (200 * x / (x**2 + y**2), 200 * y / (x**2 + y**2)),
    "tourbillon": lambda x, y: (-200 * y / (x**2 + y**2), 200 * x / (x**2 + y**2)),
}


def rectangle(v, x0, x1, y0, y1):
    """Flux sortant et circulation dans le sens direct : sud, est, nord, ouest."""
    q = lambda g, a, b: quad(g, a, b, epsabs=1e-10)[0]
    flux = [-q(lambda x: v(x, y0)[1], x0, x1), q(lambda y: v(x1, y)[0], y0, y1), q(lambda x: v(x, y1)[1], x0, x1), -q(lambda y: v(x0, y)[0], y0, y1)]
    tour = [q(lambda x: v(x, y0)[0], x0, x1), q(lambda y: v(x1, y)[1], y0, y1), -q(lambda x: v(x, y1)[0], x0, x1), -q(lambda y: v(x0, y)[1], y0, y1)]
    return flux, tour


def local(v, x, y, d=1e-4):
    """Divergence et rotationnel par différences centrées."""
    a, b, c, e = v(x + d, y), v(x - d, y), v(x, y + d), v(x, y - d)
    return net((a[0] - b[0] + c[1] - e[1]) / (2 * d)), net((a[1] - b[1] - c[0] + e[0]) / (2 * d))


def f(x, y):
    return 1000 + 10 * x**3 + 30 * x * y**2 - 150 * x - 120 * y


boucles = []
for nom, v in CHAMPS.items():
    for x, y in [(0, 0), (-50, 25), (50, -25), (0, 35)]:
        for cote in (20, 40):
            d = cote / 2
            flux, tour = rectangle(v, x - d, x + d, y - d, y + d)
            boucles.append({"champ": nom, "x": x, "y": y, "cote": cote, "flux": [net(s) for s in flux], "circulation": [net(s) for s in tour]})
carte = CHAMPS["carte"]
ouest, nord = rectangle(carte, -100, 0, -60, 60), rectangle(carte, -100, 100, 0, 60)
angles = np.linspace(0, 2 * np.pi, 720, endpoint=False)
moyenne = lambda h: np.mean(f(2 + h * np.cos(angles), 2 + h * np.sin(angles))) - f(2, 2)
print(json.dumps({
    "boucles": boucles,
    "local": [{"champ": n, "x": x, "y": y, "div": local(v, x, y)[0], "rot": local(v, x, y)[1]} for n, v in CHAMPS.items() for x, y in [(-50, 25), (50, -25), (0, 35)]],
    "coin": [{"cote": c, "rapport": net(sum(rectangle(carte, -50, -50 + c, 25, 25 + c)[0]) / c**2)} for c in (40, 20, 10, 2)],
    "ouest": {"bord": net(sum(ouest[0]), 3), "cotes": [net(s, 1) for s in ouest[0]], "dedans": net(dblquad(lambda y, x: x / 250, -100, 0, -60, 60)[0], 3)},
    "nord": {"bord": net(sum(nord[1]), 3), "cotes": [net(s, 1) for s in nord[1]], "dedans": net(dblquad(lambda y, x: y / 100, -100, 100, 0, 60)[0], 3)},
    "relief": {"voisins": [net(f(*q)) for q in [(2.1, 2), (1.9, 2), (2, 2.1), (2, 1.9)]], "cercle": net(moyenne(0.1)), "laplacien": net(4 * moyenne(0.1) / 0.01, 2)},
}, indent=1))
