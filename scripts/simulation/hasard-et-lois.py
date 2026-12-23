"""Valeurs de référence des simulateurs de la leçon « Hasard et lois de probabilité ».

Écrites dans src/lib/simulateurs/references/hasard-et-lois.json par :
node scripts/verifier-code.mjs --ecrire hasard-et-lois
"""
import json

import numpy as np
from scipy.stats import binom, expon, norm, poisson, uniform

M = 0xFFFFFFFF
LOIS = {
    1: (norm(20, 0.2), 19.2, 0.1, 16),
    2: (uniform(-0.05, 0.1), -0.05, 0.01, 10),
    3: (binom(10, 0.2), -0.5, 1, 11),
    4: (poisson(4), -0.5, 1, 13),
    5: (expon(scale=1.25), 0, 0.5, 16),
}


def mulberry(graine, n):
    """Même générateur que celui du site, réécrit avec des entiers de Python."""
    a, sortie = graine & M, []
    for _ in range(n):
        a = (a + 0x6D2B79F5) & M
        t = ((a ^ (a >> 15)) * (1 | a)) & M
        t = ((t + (((t ^ (t >> 7)) * (61 | t)) & M)) & M) ^ t
        sortie.append(((t ^ (t >> 14)) & M) / 2**32)
    return np.array(sortie)


def tirer(k, n):
    loi = LOIS[k][0]
    if k == 1:
        u = mulberry(2026 + k, 2 * n)
        return 20 + 0.2 * np.sqrt(-2 * np.log1p(-u[::2])) * np.cos(2 * np.pi * u[1::2])
    u = mulberry(2026 + k, n)
    if k in (3, 4):
        return np.searchsorted(loi.cdf(np.arange(60)), u, side="right")
    return loi.ppf(u)


def cas(k, n):
    loi, debut, largeur, barres = LOIS[k]
    x = tirer(k, n)
    b = np.floor((x - debut) / largeur)
    return {
        "loi": k, "n": n, "comptes": [int(np.sum(b == i)) for i in range(barres)],
        "moyenne": round(float(x.mean()), 8) + 0.0, "ecart": round(float(x.std()), 8),
    }


def parts(k):
    loi, debut, largeur, barres = LOIS[k]
    bords = debut + largeur * np.arange(barres + 1)
    return {"loi": k, "parts": [round(float(p), 8) for p in np.diff(loi.cdf(bords))], "ecart": round(float(loi.std()), 8)}


def bayes(base, fausses):
    p = np.array([base, 1 - base]) * np.array([0.9, fausses])
    q = np.array([base, 1 - base]) * np.array([0.1, 1 - fausses])
    return {"base": round(100 * base), "fausses": round(100 * fausses), "apres": round(float(p[0] / p.sum()), 9), "silence": round(float(q[0] / q.sum()), 9)}


print(json.dumps({
    "tirages": [cas(k, n) for k in LOIS for n in (10, 1000)],
    "theorie": [parts(k) for k in LOIS],
    "bayes": [bayes(b, f) for b in (0.01, 0.02, 0.1, 0.5) for f in (0.01, 0.05, 0.2)],
}))
