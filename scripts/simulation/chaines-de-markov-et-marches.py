"""Valeurs de référence des simulateurs et des nombres de la leçon « Marches aléatoires et chaînes de Markov ».

Écrites dans src/lib/simulateurs/references/chaines-de-markov-et-marches.json par :
node scripts/verifier-code.mjs --ecrire chaines-de-markov-et-marches
"""
import json
from math import exp, pi, sqrt

import numpy as np
from scipy.stats import binom

METEO = np.array([[0.8, 0.4, 0], [0.2, 0.4, 0.2], [0, 0.2, 0.8]])
RONDE = np.array([[0, 0, 1], [1, 0, 0], [0, 1, 0]])
D = 6.7e-10  # m²/s, glucose dans l’eau, comme dans « Chaleur, échanges et diffusion »
# Séismes de magnitude 6 ou plus dans le monde en 2011 : nombre par jour (temps universel), du 1er janvier au 31 décembre.
# Un chiffre par jour ; « * » vaut 42, le 11 mars. Catalogue de l’USGS (domaine public), interrogé le 23 décembre 2026.
SEISMES = (
    "110010002001100011000001011010100010010021211100001200000001000021051*311"
    "3020010301111010210200120002010000100101100000100001000010010200000000000"
    "0000010101000000010010001110201000000000100211000120011101111001120001000"
    "0010000011023010200000101220200010000131010001000000000000001000001200010"
    "0201000110001100001100100100100001110001010000001000201110000000000110000"
)


def mulberry(graine, n):
    """Même générateur que celui du site ; l’état avance d’une constante, donc tout se calcule d’un coup."""
    m = np.uint64(0xFFFFFFFF)
    a = (np.uint64(graine) + np.arange(1, n + 1, dtype=np.uint64) * np.uint64(0x6D2B79F5)) & m
    x = ((a ^ (a >> np.uint64(15))) * (np.uint64(1) | a)) & m
    x = ((x + (((x ^ (x >> np.uint64(7))) * (np.uint64(61) | x)) & m)) & m) ^ x
    return ((x ^ (x >> np.uint64(14))) & m) / 2**32


def nuage(n, p):
    x = np.where(mulberry(2026, 1000 * n).reshape(1000, n) < p, 1, -1).sum(axis=1)
    return {"n": n, "p": p, "moyenne": round(float(x.mean()), 6), "etalement": round(float(x.std()), 6), "loin": int(np.abs(x).max()), "dessin": x[:100].tolist()}


def loi(n):
    k = np.arange(n + 1)
    return 2 * k - n, binom.pmf(k, n, 0.5)


def pluie(M, jours):
    return [[round(float(np.linalg.matrix_power(M, n)[2, d]), 10) for n in range(jours + 1)] for d in (2, 0)]


x, P = loi(1000)
rng = np.random.default_rng(2026)

# Part du temps sous la pluie : dispersion sur 2 000 chaînes de 1 000 jours, parties de la loi stationnaire.
cumul = np.cumsum(METEO, axis=0)
etats = np.searchsorted([0.5, 0.75], rng.random(2000))
total = np.zeros(2000)
for _ in range(1000):
    total += etats == 2
    etats = (rng.random(2000) > cumul[:, etats]).sum(axis=0)
part = total / 1000

# Une longue suite de jours, partie du soleil : part des jours de pluie.
e, vus, parcours = 0, 0, []
for n, u in enumerate(rng.random(10000), 1):
    e = int((u > cumul[:, e]).sum())
    vus += e == 2
    if n in (10, 20, 30, 50, 70, 100, 150, 200, 300, 500, 700, 1000, 1500, 2000, 3000, 5000, 7000, 10000):
        parcours.append([n, round(vus / n, 4)])

# Boîte de 10 cases : un saut contre un mur laisse la molécule sur place. Départ dans la case de gauche.
B = np.zeros((10, 10))
for i in range(10):
    for s in (-1, 1):
        B[min(max(i + s, 0), 9), i] += 0.5
boite = {str(n): np.round(np.linalg.matrix_power(B, n)[:, 0], 4).tolist() for n in (4, 20, 100, 200)}

# Arriver à un instant au hasard : attente du suivant, et écart dans lequel on tombe.
t = np.cumsum(rng.exponential(1.25, 1_000_000))
u = rng.uniform(10, t[-1] - 100, 200_000)
k = np.searchsorted(t, u)

# Marche qui garde son élan : même sens que le saut d’avant dans 75 % des cas.
s = np.where(rng.random((5000, 1000)) < 0.75, 1, -1)
elan = np.cumprod(s, axis=1).sum(axis=1)

c = np.array([42 if v == "*" else int(v) for v in SEISMES])
# Sans k jours à partir du 11 mars : k = 1 (ce seul jour), puis d’autres durées, choisies après avoir vu les données.
hors = {k: np.delete(c, np.arange(69, 69 + k)) for k in (1, 7, 14, 30, 60)}
# Sans le 11 mars : à quelle fréquence un vrai processus de Poisson, de même moyenne, atteint-il ce rapport ?
faux = np.random.default_rng(2026).poisson(hors[1].mean(), (100_000, len(hors[1])))
atteint = np.mean(faux.var(axis=1) / faux.mean(axis=1) >= hors[1].var() / hors[1].mean())
trajets = np.cumsum(np.where(np.random.default_rng(2026).random((6, 1000)) < 0.5, 1, -1), axis=1)
dt = 1e-12 / (2 * D)

print(json.dumps({
    "nuages": [nuage(n, p) for n in (100, 400, 1600) for p in (0.5, 0.52, 0.55)],
    "pluie": {"meteo": pluie(METEO, 30), "ronde": pluie(RONDE, 30)},
    "trajets": trajets[:, 9::10].tolist(),
    "mille": {"zero": round(float(P[500]), 4), "moyenne_abs": round(float((P * np.abs(x)).sum()), 2), "dans62": round(float(P[np.abs(x) <= 62].sum()), 4),
              "dans10": round(float(P[np.abs(x) <= 10].sum()), 4), "plus100": round(float(P[np.abs(x) > 100].sum()), 5)},
    "cloche": [[n, round(100 * (loi(n)[1][n // 2] / 2 * sqrt(2 * pi * n) - 1), 3)] for n in (10, 100, 1000)],
    "biais": {"gauche": round(float(binom.cdf(499, 1000, 0.52)), 4)},
    "encre": {"dt_ms": round(1e3 * dt, 3), "mille_s": round(1000 * dt, 3), "etalement_um": round(1e6 * sqrt(2 * D * 1000 * dt), 2), "une_seconde_um": round(1e6 * sqrt(2 * D), 1)},
    "elan": round(float(elan.std()), 1),
    "part": {"ecart": round(float(part.std()), 4), "naif": round(sqrt(0.25 * 0.75 / 1000), 4)},
    "parcours": parcours,
    "boite": boite,
    "inspection": {"attente": round(float((t[k] - u).mean()), 2), "ecart": round(float((t[k] - t[k - 1]).mean()), 2), "moyen": round(float(np.diff(t).mean()), 2)},
    "seismes": {"jours": c.tolist(), "total": int(c.sum()), "moyenne": round(float(c.mean()), 3), "variance": round(float(c.var()), 2), "rapport": round(float(c.var() / c.mean()), 2),
                "sans": {str(k): {"jours": len(h), "total": int(h.sum()), "moyenne": round(float(h.mean()), 3), "variance": round(float(h.var()), 3), "rapport": round(float(h.var() / h.mean()), 2)} for k, h in hors.items()}},
    "poisson_atteint": round(float(atteint), 3),
    "zero_seisme": [round(365 * exp(-c.mean())), int((c == 0).sum())],
}))
