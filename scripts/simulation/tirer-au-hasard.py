"""Valeurs de référence du simulateur et des nombres de la leçon « Tirer au hasard, la méthode de Monte-Carlo ».

Écrites dans src/lib/simulateurs/references/tirer-au-hasard.json par :
node scripts/verifier-code.mjs --ecrire tirer-au-hasard
"""
import json
from math import erf, exp, gamma, pi, sqrt

import numpy as np

A, RAYON = 10000, sqrt(2000 / (pi * (1 + 0.25**2 / 2 + 0.15**2 / 2)))


def mulberry(graine, n):
    """Même générateur que celui du site ; l’état avance d’une constante, donc tout se calcule d’un coup."""
    m = np.uint64(0xFFFFFFFF)
    a = (np.uint64(graine) + np.arange(1, n + 1, dtype=np.uint64) * np.uint64(0x6D2B79F5)) & m
    x = ((a ^ (a >> np.uint64(15))) * (np.uint64(1) | a)) & m
    x = ((x + (((x ^ (x >> np.uint64(7))) * (np.uint64(61) | x)) & m)) & m) ^ x
    return ((x ^ (x >> np.uint64(14))) & m) / 2**32


def rho(x, y):
    """Distance au centre, comptée en part de la distance du bord : moins de 1 dans l’étang."""
    u = np.arctan2(y - 50, x - 50)
    return np.hypot(x - 50, y - 50) / (RAYON * (1 + 0.25 * np.cos(2 * u) + 0.15 * np.sin(3 * u)))


def dans(xy):
    return rho(xy[..., 0], xy[..., 1]) < 1


def simulateur(n, graine):
    s = A * dans(100 * mulberry(graine + n, 200 * n).reshape(100, n, 2)).mean(axis=1)
    return {"n": n, "graine": graine, "surfaces": [round(float(v), 2) for v in s]}


rng = np.random.default_rng(2026)
xy = 100 * rng.random((1_000_000, 2))
d = dans(xy)
cumul = np.cumsum(d)
ns = sorted({int(round(10 ** (k / 30))) for k in range(30, 181)})
profondeur = np.where(d[:10000], 3 * (1 - rho(xy[:10000, 0], xy[:10000, 1]) ** 2), 0)

# Erreur habituelle mesurée sur 2 000 essais ; le nombre de grains dans l’étang suit une loi binomiale.
rms = [[n, float(np.sqrt(np.mean((A * np.random.default_rng(2026).binomial(n, 0.2, 2000) / n - 2000) ** 2)))] for n in (100, 1000, 10000, 100000, 1000000)]


def infinie(n):
    r = np.random.default_rng(2026)
    g = [(1 - r.random(n)) ** -0.75 for _ in range(2000)]
    m, s = np.array([v.mean() for v in g]), np.array([v.std(ddof=1) for v in g])
    return {"n": n, "couverture": float(np.mean(np.abs(m - 4) <= 1.96 * s / sqrt(n))), "mediane": round(float(np.median(m)), 2),
            "erreur": round(float(np.median(np.abs(m - 4))), 2), "s": round(float(np.median(s)), 1)}


def paquets():
    k = dans(100 * np.random.default_rng(2026).random((10000, 100, 2))).mean(axis=1)
    return {"ecart": round(float(A * k.std())), "couverture": float(np.mean(np.abs(k - 0.2) <= 1.96 * np.sqrt(k * (1 - k) / 10000)))}


def grand(graine):
    """Carte « choisir n » : 156 000 grains, avec une autre graine que le petit essai."""
    k = dans(100 * np.random.default_rng(graine).random((156000, 2)))
    return {"graine": graine, "surface": round(float(A * k.mean())), "marge": round(float(1.96 * A * k.std(ddof=1) / sqrt(156000)))}


def gauss():
    """Erreurs relatives (%) à d = 12, 4 096 points : 2 points de Gauss par variable, puis hasard (erreur type)."""
    x = 0.5 + np.array([-1, 1]) / sqrt(12)
    un = sqrt(pi) / 2 * erf(1)
    coude = (2 - exp(-0.6) - exp(-1.4)) / 2
    carre = (2 - exp(-1.2) - exp(-2.8)) / 4
    return {"lisse": float(f"{100 * abs((np.exp(-x**2).mean() / un) ** 12 - 1):.2g}"),
            "coude": float(f"{100 * abs((np.exp(-2 * abs(x - 0.3)).mean() / coude) ** 12 - 1):.2g}"),
            "hasard_coude": float(f"{100 * sqrt((carre / coude**2) ** 12 - 1) / 64:.2g}")}


def grille(m):
    r, e = np.random.default_rng(2026), []
    for _ in range(400):
        x, y = np.meshgrid((np.arange(m) + r.random()) * 100 / m, (np.arange(m) + r.random()) * 100 / m)
        e.append(A * np.mean(rho(x, y) < 1) - 2000)
    return round(float(np.sqrt(np.mean(np.square(e)))), 1)


def dimension(d):
    """Moyenne de exp(−x₁² − … − x_d²) entre 0 et 1, avec 4 096 points : grille des milieux, puis hasard."""
    m = round(4096 ** (1 / d))
    un, deux = sqrt(pi) / 2 * erf(1), sqrt(pi / 2) / 2 * erf(sqrt(2))
    g = float(np.exp(-(((np.arange(m) + 0.5) / m) ** 2)).mean())
    r, e = np.random.default_rng(2026), []
    for _ in range(300):
        e.append(np.exp(-(r.random((4096, d)) ** 2).sum(axis=1)).mean() / un**d - 1)
    return {"d": d, "m": m, "grille": float(f"{100 * abs((g / un) ** d - 1):.2g}"), "hasard": float(f"{100 * sqrt(deux**d / un ** (2 * d) - 1) / 64:.2g}"),
            "mesure": float(f"{100 * sqrt(np.mean(np.square(e))):.2g}")}


tas = 50 + 25 * np.random.default_rng(2026).standard_normal((200000, 2))
tas = tas[((tas > 0) & (tas < 100)).all(axis=1)]
print(json.dumps({
    "simulateur": [simulateur(n, g) for n in (100, 200, 1000, 10000) for g in (2026, 2027, 2028)],
    "grains": [[round(float(v), 2) for v in p] for p in xy[:100]],
    "comptes": {str(n): int(cumul[n - 1]) for n in (100, 1000, 10000, 1000000)},
    "grand": grand(2027),
    "gauss": gauss(),
    "parcours": [[n, int(cumul[n - 1])] for n in ns],
    "volume": [round(A * float(profondeur.mean())), round(1.96 * A * float(profondeur.std(ddof=1)) / 100)],
    "rms": [[n, float(f"{v:.3g}")] for n, v in rms],
    "infinie": [infinie(100), infinie(10000)],
    "paquets": paquets(),
    "grille": [grille(10), grille(100)],
    "dimension": [dimension(d) for d in (1, 2, 3, 4, 6, 12)],
    "boule": {str(d): float(f"{pi ** (d / 2) / gamma(d / 2 + 1) / 2**d:.2g}") for d in (2, 3, 5, 10)},
    "tas": round(A * float(dans(tas).mean()), -2),
}))
