"""Valeurs de référence des simulateurs de la leçon « Dériver avec plusieurs variables », et nombres de la leçon.

Écrites dans src/lib/simulateurs/references/plusieurs-variables.json par :
node scripts/verifier-code.mjs --ecrire plusieurs-variables
"""
import json

import numpy as np
from scipy.integrate import dblquad, tplquad


def net(v, n=6):
    return round(float(v), n) + 0.0


def f(x, y):
    return 1000 + 10 * x**3 + 30 * x * y**2 - 150 * x - 120 * y


def pente(x, y, angle, s=1e-5):
    """Autre méthode que celle du site : différence centrée le long de la direction."""
    c, d = np.cos(np.radians(angle)), np.sin(np.radians(angle))
    return (f(x + s * c, y + s * d) - f(x - s * c, y - s * d)) / (2 * s)


def hessienne(x, y, s=1e-3):
    """Dérivées secondes par différences."""
    a = (f(x + s, y) - 2 * f(x, y) + f(x - s, y)) / s**2
    d = (f(x, y + s) - 2 * f(x, y) + f(x, y - s)) / s**2
    b = (f(x + s, y + s) - f(x + s, y - s) - f(x - s, y + s) + f(x - s, y - s)) / (4 * s**2)
    return np.array([[a, b], [b, d]])


POSITIONS = [(0, 0), (2, 2), (-1, 2), (2, 1)]
PLATS = [(2, 1), (1, 2), (-2, -1), (-1, -2)]
fin = np.arange(0, 360, 0.01)
r, t = 2 * 2**0.5, np.pi / 4
versP = lambda r, t: np.array([r * np.cos(t), r * np.sin(t)])
g = np.linspace(-3, 3, 601)
X, Y = np.meshgrid(g, g)
print(json.dumps({
    "pentes": [{"x": x, "y": y, "angle": a, "pente": net(pente(x, y, a), 3)} for x, y in POSITIONS for a in range(0, 360, 45)],
    "plus_forte": [{"x": x, "y": y, "valeur": net(max(pente(x, y, fin)), 2), "angle": net(fin[int(np.argmax(pente(x, y, fin)))], 1)} for x, y in POSITIONS[:3]],
    "plats": [{"x": x, "y": y, "altitude": f(x, y), "propres": [net(v, 2) for v in np.linalg.eigvalsh(hessienne(x, y))]} for x, y in PLATS],
    "altitudes": {"P": f(2, 2), "min": net(f(X, Y).min()), "max": net(f(X, Y).max())},
    "ecarts": [{"d": d, "vrai": net(f(2 + d, 2 + d) - f(2, 2), 8), "lineaire": net(210 * d), "taylor": net(210 * d + 240 * d * d, 8)} for d in (0.2, 0.1, 0.05, 0.01, 0.001)],
    "deplacement_polaire": {"vrai": [net(v, 4) for v in versP(r + 0.1, t + 0.05) - versP(r, t)]},
    "polaire": {"dr": net((f(*versP(r + 1e-5, t)) - f(*versP(r - 1e-5, t))) / 2e-5, 3), "dt": net((f(*versP(r, t + 1e-5)) - f(*versP(r, t - 1e-5))) / 2e-5, 3)},
    "integrale": net(dblquad(lambda y, x: f(x, y), 0, 2, 0, 2)[0]),
    "neige": net(tplquad(lambda z, y, x: 100 + 200 * z, 0, 2, 0, 2, 0, 1)[0]),
    "disque": net(dblquad(lambda r, t: r, 0, 2 * np.pi, 0, 100)[0], 3),
    "mare": net(dblquad(lambda r, t: 4 * (1 - r**2 / 1e4) * r, 0, 2 * np.pi, 0, 100)[0], 3),
}, indent=1))
