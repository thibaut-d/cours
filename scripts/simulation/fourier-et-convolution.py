"""Valeurs de référence de la leçon « Fourier et la convolution » : simulateurs et nombres des cartes.

Écrites dans src/lib/simulateurs/references/fourier-et-convolution.json par :
node scripts/verifier-code.mjs --ecrire fourier-et-convolution
Autre méthode que celle du site : doses trouvées par quadrature, sommets cherchés par optimisation, moyennes intégrées
numériquement ; spectre de la masse comparé à la formule exacte.
"""
import json

import numpy as np
from scipy.integrate import quad
from scipy.optimize import minimize_scalar

creneau = lambda u: 1.0 if u % 1 < 0.5 else -1.0
triangle = lambda u: 1 - 4 * abs((u + 0.25) % 1 - 0.5)


def dose(f, n):
    coins = (0, 0.25, 0.5, 0.75, 1)
    return 2 * sum(quad(lambda u: f(u) * np.sin(2 * np.pi * n * u), a, b, limit=200, epsabs=1e-12)[0] for a, b in zip(coins, coins[1:]))


sommes = []
for nom, f in (("creneau", creneau), ("triangle", triangle)):
    rangs = 2 * np.arange(50) + 1
    B = np.array([dose(f, int(n)) for n in rangs])
    for N in (1, 2, 5, 10, 50):
        S = lambda u: float(np.sum(B[:N] * np.sin(2 * np.pi * rangs[:N] * u)))
        u = np.linspace(0, 0.25, 10001)  # le premier des deux sommets égaux
        k = int(np.argmax([S(v) for v in u]))
        m = minimize_scalar(lambda v: -S(v), bounds=(u[k] - 1e-4, u[k] + 1e-4), method="bounded", options=dict(xatol=1e-10))
        sommes.append(dict(forme=nom, N=N, sommet=round(-m.fun, 8), instant=round(float(m.x), 5), autres=[round(S(0.03 + 0.09 * i), 8) for i in range(6)]))

moyennes = []
for w in (5, 10):
    for q in (1, 2, 4, 6, 8):
        D = q * np.pi / 20
        y = lambda t: quad(lambda v: 5 * np.cos(w * v), t - D, t, epsabs=1e-12)[0] / D
        T = 2 * np.pi / w
        amplitude = float(np.hypot(y(0), y(T / 4)))
        moyennes.append(dict(w=w, D=round(D, 12), amplitude=round(amplitude, 7) + 0.0, valeurs=[round(y(0.3 * i), 7) + 0.0 for i in range(5)]))

# Nombres des cartes
energie = np.cumsum([dose(creneau, n) ** 2 / 2 for n in (1, 3, 5, 7)])
poussee = [abs(100 * dose(creneau, n) / (100 - (n * 10 / 3) ** 2 + 2j * n * 10 / 3)) for n in (1, 3, 5)]
exact = lambda f, c: abs(5 * (2j * np.pi * f + c) / ((2j * np.pi * f) ** 2 + c * 2j * np.pi * f + 100))


def masse(f, c):
    a, b = c / 2, np.sqrt(100 - c * c / 4)
    t = (np.arange(200000) + 0.5) * 1e-4
    x = 5 * np.exp(-a * t) * (np.cos(b * t) + a / b * np.sin(b * t))
    return abs(np.sum(x * np.exp(-2j * np.pi * f * t)) * 1e-4)


for c in (2, 4):
    for f in (0, 1, 1.43, 1.59, 1.75, 2, 3):
        assert abs(masse(f, c) - exact(f, c)) < 1e-4
largeurs = {}
for c in (2, 4):
    f = np.linspace(0.5, 3, 250001)
    X = exact(f, c)
    haut = f[X > X.max() / np.sqrt(2)]
    largeurs[str(c)] = dict(sommet=round(float(f[X.argmax()]), 3), hauteur=round(float(X.max()), 3), largeur=round(float(haut[-1] - haut[0]), 3))
lobe = 2 * quad(lambda f: 0.04 * np.sinc(0.2 * f) ** 2, 0, 5)[0] / 0.2
cents = {str(f): round(float(1200 * np.log2(f / (440 * 2 ** (k / 12)))), 1) for f, k in ((330, -5), (550, 4), (770, 10))}

print(json.dumps(dict(sommes=sommes, moyennes=moyennes, cartes=dict(
    energie=[round(float(e), 4) for e in energie], poussee_cm=[round(float(p), 3) for p in poussee],
    masse=largeurs, lobe=round(lobe, 4), cents=cents)), ensure_ascii=False, indent=1))
