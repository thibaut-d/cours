"""Valeurs de référence des simulateurs de la leçon « Dériver et intégrer ».

Écrites dans src/lib/simulateurs/references/deriver-et-integrer.json par :
node scripts/verifier-code.mjs --ecrire deriver-et-integrer
Autre chemin que celui du site : la vitesse est le point de départ, la position vient d’une intégrale numérique,
et la pente d’une différence centrée sur cette position.
"""
import json

import numpy as np
from scipy.integrate import quad

vitesse = np.poly1d([-0.15, 3, 0])


def p(t):
    return quad(vitesse, 0, t, epsabs=1e-13)[0]


def pente(t, h=1e-3):
    return (p(t + h) - p(t - h)) / (2 * h)


def sommes(dt):
    v = vitesse(np.linspace(0, 10, round(10 / dt) + 1))
    return round(float(v[:-1].sum() * dt), 10), round(float(v[1:].sum() * dt), 10)


print(json.dumps({
    "distance": round(p(10), 9),
    "tangentes": [{"t": t, "p": round(p(t), 7), "v": round(pente(t), 6)} for t in (2, 5, 10, 15, 18)],
    "sommes": [dict(zip(("dt", "bas", "haut"), (dt, *sommes(dt)))) for dt in (5, 2, 1, 0.5, 0.25)],
}, indent=1))
