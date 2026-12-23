"""Valeurs de référence des simulateurs de la leçon « Comprendre une équation aux dérivées partielles ».

Écrites dans src/lib/simulateurs/references/comprendre-une-edp.json par :
node scripts/verifier-code.mjs --ecrire comprendre-une-edp
Autres méthodes que celles du site. Chaleur : intégrale du noyau de Gauss par quadrature. Ondes : schéma centré dont le pas
fait avancer l’onde d’une case exactement, donc sans erreur d’espace. Advection : décalage case par case. Passé du mur :
on repart du profil calculé et on avance dans le temps avec l’exponentielle d’une matrice ; on doit retomber sur la mesure.
"""
import json

import numpy as np
from scipy.integrate import quad
from scipy.linalg import expm

ALPHA, V = 0.5, 1.0


def depart(forme, x):
    if forme == 1:
        return 4.0 if abs(x) < 1.5 else 0.0
    g = lambda m: 4 * np.exp(-((x - m) ** 2) / (2 * 0.8**2))
    return g(0) if forme == 0 else g(-2.5) - g(2.5)


def chaleur(forme, x, t):
    noyau = lambda y: depart(forme, y) * np.exp(-((x - y) ** 2) / (4 * ALPHA * t)) / np.sqrt(4 * np.pi * ALPHA * t)
    a, b = (-1.5, 1.5) if forme == 1 else (-12, 12)
    return quad(noyau, a, b, points=sorted({min(max(p, a), b) for p in (-2.5, 0, 2.5, x)}), epsabs=1e-12, limit=400)[0]


DX = 0.02
X = (np.arange(-1000, 1000) + 0.5) * DX  # aucun point sur un bord du créneau


def pas_a_pas(eq, forme, t):
    u = np.array([depart(forme, x) for x in X])
    n = round(V * t / DX)
    if eq == 2:
        for _ in range(n):
            u = np.concatenate(([0.0], u[:-1]))
        return u
    avant, u = u, (np.roll(u, 1) + np.roll(u, -1)) / 2  # premier pas, sans vitesse
    for _ in range(n - 1):
        avant, u = u, np.roll(u, 1) + np.roll(u, -1) - avant
    return u


formes = []
for forme in (0, 1, 2):
    for t in (1, 3, 6):
        xs = [-6.01, -2.01, 0.01, 1.01, 6.01]
        formes.append(dict(eq=0, forme=forme, t=t, x=xs, u=[round(chaleur(forme, x, t), 8) + 0.0 for x in xs]))
        for eq in (1, 2):
            u = pas_a_pas(eq, forme, t)
            formes.append(dict(eq=eq, forme=forme, t=t, x=xs, u=[round(float(u[round((x + 20) / DX - 0.5)]), 8) + 0.0 for x in xs]))

N, L, D = 800, 0.2, 8e-7
x = np.linspace(0, L, N + 1)[1:-1]
A = (np.diag(np.ones(N - 2), 1) + np.diag(np.ones(N - 2), -1) - 2 * np.eye(N - 1)) * D * (N / L) ** 2
avance = expm(A * 600)
mur = []
for n in (2, 5, 10):
    ride = np.sin(n * np.pi * x / L)
    reste = float((avance @ ride) @ ride / (ride @ ride))  # part d’une ride qui survit dix minutes
    mur.append(dict(ride=20 // n, facteur=float(f"{1 / reste:.4g}")))

# Carte « chaleur à rebours » : 19 capteurs, lecture au centième, passé retrouvé avec N sinus. Mesure par la matrice, sinus
# ajustés aux moindres carrés. Second passé : le même, plus 1 °C du sinus n = 5, que 3 sinus ne peuvent pas rendre.
capteurs = np.arange(40, N, 40) - 1
rebours = []
for ajout in (0, 1):
    passe = 5 * np.sin(np.pi * x / L) + 2 * np.sin(3 * np.pi * x / L) + ajout * np.sin(5 * np.pi * x / L)
    lu = (avance @ passe)[capteurs].round(2)
    for garde in (3, 5, 8, 10, 12):
        n = np.arange(1, garde + 1)
        S = np.sin(np.outer(x[capteurs], n) * np.pi / L)
        doses = np.linalg.lstsq(S, lu, rcond=None)[0] * np.exp(D * (n * np.pi / L) ** 2 * 600)
        rebours.append(dict(sinus5=ajout, garde=garde, erreur=float(f"{np.abs(S @ doses - passe[capteurs]).max():.3g}")))

print(json.dumps({"formes": formes, "mur": mur, "rebours": rebours}, indent=1))
