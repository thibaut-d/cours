"""Valeurs de référence des simulateurs de la leçon « Du hasard aux données ».

Écrites dans src/lib/simulateurs/references/du-hasard-aux-donnees.json par :
node scripts/verifier-code.mjs --ecrire du-hasard-aux-donnees
"""
import json

import numpy as np
from scipy.stats import gamma, norm, t

M = 0xFFFFFFFF


def mulberry(graine, n):
    """Même générateur que celui du site, réécrit avec des entiers de Python."""
    a, sortie = graine & M, []
    for _ in range(n):
        a = (a + 0x6D2B79F5) & M
        x = ((a ^ (a >> 15)) * (1 | a)) & M
        x = ((x + (((x ^ (x >> 7)) * (61 | x)) & M)) & M) ^ x
        sortie.append(((x ^ (x >> 14)) & M) / 2**32)
    return np.array(sortie)


def capteur(graine, lignes, n):
    u = mulberry(graine, 2 * lignes * n)
    return (20 + 0.2 * np.sqrt(-2 * np.log1p(-u[::2])) * np.cos(2 * np.pi * u[1::2])).reshape(lignes, n)


def moyennes(g, n):
    if g == 1:
        x, loi, debut, largeur, barres = capteur(2036 + n, 2000, n), norm(20, 0.2 / n**0.5), 19.38, 0.04, 31
    else:
        x = (-np.log1p(-mulberry(2046 + n, 2000 * n)) / 0.8).reshape(2000, n)
        loi, debut, largeur, barres = gamma(n, scale=1.25 / n), 0, 0.2, 25
    m = x.mean(axis=1)
    b = np.floor((m - debut) / largeur)
    return {
        "grandeur": g, "n": n, "comptes": [int(np.sum(b == i)) for i in range(barres)],
        "ecart": round(float(m.std()), 8), "parts": [round(float(p), 8) for p in np.diff(loi.cdf(debut + largeur * np.arange(barres + 1)))],
    }


def intervalles(n, k):
    x = capteur(2026 + n, 10000, n)
    demi = k * x.std(axis=1, ddof=1) / n**0.5
    contient = np.abs(x.mean(axis=1) - 20) <= demi
    return {
        "n": n, "k": round(float(k), 3), "contiennent": int(contient[:100].sum()), "surTotal": int(contient.sum()),
        "theorie": round(float(1 - 2 * t.sf(k, n - 1)), 8),
    }


print(json.dumps({
    "moyennes": [moyennes(g, n) for g in (1, 2) for n in (1, 4, 16)],
    "normale": [intervalles(n, 1.96) for n in (3, 5, 30)],
    "student": [intervalles(n, round(float(t.ppf(0.975, n - 1)), 3)) for n in (3, 5, 30)],
}))
