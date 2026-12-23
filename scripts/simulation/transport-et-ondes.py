"""Valeurs de référence de la leçon « Transporter et propager ».

Écrites dans src/lib/simulateurs/references/transport-et-ondes.json par :
node scripts/verifier-code.mjs --ecrire transport-et-ondes
Autres méthodes que celles du site. Amont : n pas reviennent à une moyenne pondérée par la loi binomiale. Centré et
Lax-Wendroff : puissance d’une matrice. Sinusoïdes : on transporte vraiment une sinusoïde sur une grille périodique, puis
on lit son amplitude et son retard par projection. Corde : matrice qui avance deux instants à la fois.
"""
import json

import numpy as np
from scipy.stats import binom


def bosse(x):
    return 10 * np.exp(-((x - 2) ** 2) / 0.18)


def bouffee(x):
    return np.where((x > 0.99) & (x < 4.01), 10.0, 0.0)


def matrice(schema, co, n):
    a, b, c = (co, 1 - co, 0) if schema == 0 else (co / 2, 1, -co / 2)
    if schema == 2:
        a, b, c = a + co * co / 2, b - co * co, c + co * co / 2
    return a * np.eye(n, k=-1) + b * np.eye(n) + c * np.eye(n, k=1)


def binomiale(depart, dx, co, n, pas):
    x = np.arange(n) * dx
    k = np.arange(pas + 1)
    p = binom.pmf(k, pas, co)
    T = np.array([(p * np.where(xi - k * dx > -1e-9, depart(xi - k * dx), 0)).sum() for xi in x])
    return T


noeuds = [55, 60, 75, 85, 90, 95, 100]
arrondi = lambda t: [round(float(v), 8) + 0.0 for v in t]
bouffees = []
for co in (0.25, 0.5, 1):
    pas = round(50 / co)
    bouffees.append(dict(schema=0, co=co, noeuds=noeuds, T=arrondi(binomiale(bouffee, 0.1, co, 121, pas)[noeuds])))
    T = np.linalg.matrix_power(matrice(2, co, 121), pas) @ bouffee(np.arange(121) * 0.1)
    bouffees.append(dict(schema=2, co=co, noeuds=noeuds, T=arrondi(T[noeuds])))

bosses = []
for dx, co in [(0.1, 0.5), (0.1, 0.25), (0.1, 0.1), (0.1, 0.05), (0.05, 0.5), (0.025, 0.5), (0.0125, 0.5)]:
    T = binomiale(bosse, dx, co, round(14 / dx) + 1, round(5 / dx / co))
    bosses.append(dict(dx=dx, co=co, sommet=round(float(T.max()), 6)))

sinus = []
for points in (4, 5, 8, 10, 20, 40):
    n = 2 * points
    phase = 2 * np.pi * np.arange(n) / points
    reste, vitesse = [], []
    for schema in (0, 2):
        M = matrice(schema, 0.5, n)
        co = 0.5
        M[0, -1], M[-1, 0] = (co, 0) if schema == 0 else (co / 2 + co * co / 2, -co / 2 + co * co / 2)
        z = (np.linalg.matrix_power(M, 100) @ np.exp(1j * phase) * np.exp(-1j * phase)).mean()
        un = ((M @ np.exp(1j * phase)) * np.exp(-1j * phase)).mean()
        reste.append(round(float(abs(z)), 8))
        vitesse.append(round(float(-np.angle(un) / (co * 2 * np.pi / points)), 8))
    sinus.append(dict(points=points, reste=reste, vitesse=vitesse))

cordes = []
N, co = 100, 0.8
x = np.arange(N + 1) * 2 / N
for bord in (0, 1, 2):
    for w in (0.2, 0.05):
        A = 2 * (1 - co**2) * np.eye(N + 1) + co**2 * (np.eye(N + 1, k=1) + np.eye(N + 1, k=-1))
        B = -np.eye(N + 1)
        A[0], B[0] = 0, 0
        if bord == 1:
            A[-1, -2] = 2 * co**2
        else:
            A[-1], B[-1] = 0, 0
            if bord == 2:
                A[-1, -1], A[-1, -2] = 1 - co, co
        f = lambda s: 2 * np.exp(-(((s - 1) / w) ** 2))
        M = np.block([[A, B], [np.eye(N + 1), np.zeros((N + 1, N + 1))]])
        y = (np.linalg.matrix_power(M, 124) @ np.concatenate((f(x - co * 2 / N), f(x))))[: N + 1]
        cordes.append(dict(bord=bord, w=w, haut=round(float(y.max()), 7) + 0.0, bas=round(float(y.min()), 7) + 0.0))

# Premier pas de la corde : toute la corde est calculée, pas seulement son milieu.
departs = []
for n in (40, 80, 160):
    X = np.arange(n + 1) * 2 / n
    y0 = 2 * np.sin(np.pi * X / 2)
    L = np.eye(n + 1, k=1) + np.eye(n + 1, k=-1) - 2 * np.eye(n + 1)
    L[0] = L[-1] = 0
    erreurs = []
    for y in (y0.copy(), y0 + 0.32 * L @ y0):
        ancien = y0
        for _ in range(round(0.625 * n) - 1):
            ancien, y = y, 2 * y - ancien + 0.64 * L @ y
        erreurs.append(round(float(abs(y[n // 2])), 9))
    departs.append(dict(n=n, naif=erreurs[0], bon=erreurs[1]))

# Bord sortant : la règle de la carte avec 200 cases, et la règle centrée du volet avec 100, pour les deux bosses.
sorties = []
for n, mur, w in ((200, False, 0.2), (100, True, 0.2), (100, True, 0.05)):
    X = np.arange(n + 1) * 2 / n
    f = lambda s: 2 * np.exp(-(((s - 1) / w) ** 2))
    ancien, y = f(X), f(X - co * 2 / n)
    for _ in range(round(0.1 * 20 / (co * 2 / n)) - 1):
        z = np.zeros(n + 1)
        z[1:-1] = 2 * y[1:-1] - ancien[1:-1] + co**2 * (y[2:] - 2 * y[1:-1] + y[:-2])
        z[-1] = y[-2] - (1 - co) / (1 + co) * (z[-2] - y[-1]) if mur else y[-1] - co * (y[-1] - y[-2])
        ancien, y = y, z
    sorties.append(dict(n=n, mur=mur, w=w, reste=round(float(abs(y).max()), 7)))

# Gaine à deux vitesses : largeur de 9 à 1 °C après 40 s, Δt = 0,5 s.
X = np.arange(121) * 0.1
c = np.where(X <= 5.0001, 0.5, 1)
T = np.linalg.matrix_power(np.diag(1 - c) + np.diag(c[1:], -1), 80) @ bouffee(X)
k = np.arange(80, 120)
lire = lambda seuil: float(np.interp(-seuil, -T[k], X[k]))
deux = round(lire(1) - lire(9), 6)

print(json.dumps({"bouffee": bouffees, "bosse": bosses, "sinus": sinus, "corde": cordes, "depart": departs,
                  "sortie": sorties, "deux": deux}, indent=1))
