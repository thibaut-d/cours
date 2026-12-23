"""Valeurs de référence de la leçon « Intégrer numériquement » : simulateur et nombres des cartes.

Écrites dans src/lib/simulateurs/references/integrer-numeriquement.json par :
node scripts/verifier-code.mjs --ecrire integrer-numeriquement
Autre méthode que celle du site : les aires viennent de fonctions de SciPy (trapezoid, simpson) ou de primitives de
polynômes d'interpolation, et les valeurs exactes de fractions ou de primitives.
"""
import json
from fractions import Fraction

import numpy as np
from numpy.polynomial import Polynomial
from numpy.polynomial.legendre import leggauss
from scipy.integrate import newton_cotes, quad, simpson, trapezoid

douce = lambda t: 600 * np.exp(-np.asarray(t, float) / 10)
saut = lambda t: np.where(np.asarray(t, float) >= 10 / 3, 600.0, 0.0)
I = 6000 * (1 - np.exp(-1))


def aire(f, methode, n, a=0, b=10):
    t = np.linspace(a, b, n + 1)
    if methode == 1:
        return float(np.mean(f((t[1:] + t[:-1]) / 2)) * (b - a))
    return float(trapezoid(f(t), t) if methode == 2 else simpson(f(t), x=t))


def simpson_paraboles(f, n):
    """Autre calcul de Simpson : primitive de la parabole passant par trois points, morceau après morceau."""
    t, total = np.linspace(0, 10, n + 1), 0.0
    for i in range(0, n, 2):
        P = Polynomial.fit(t[i:i + 3], f(t[i:i + 3]), 2).integ()
        total += P(t[i + 2]) - P(t[i])
    return total


simulateur = []
for courbe, (f, exact) in enumerate(((douce, I), (saut, 4000.0)), 1):
    for methode in (1, 2, 3):
        for n in (2, 4, 8, 16, 32):
            a = aire(f, methode, n)
            if methode == 3:
                assert abs(a - simpson_paraboles(f, n)) < 1e-8
            simulateur.append(dict(courbe=courbe, methode=methode, n=n, aire=round(a, 6), erreur=round(abs(a - exact), 7)))


def gauss(f, n, a=0, b=10):
    x, w = leggauss(n)
    return float((b - a) / 2 * np.sum(w * f((a + b) / 2 + (b - a) / 2 * x)))


four = lambda t: 2000 / (1 + (np.asarray(t, float) - 5) ** 2)


def polynome_unique(n):
    """Poids de Newton-Cotes calculés en fractions, comparés à SciPy."""
    w = newton_cotes(n, 1)[0]
    u = 0.0
    for i in range(n + 1):
        p, d = [Fraction(1)], Fraction(1)
        for j in range(n + 1):
            if j != i:
                p = [a - j * b for a, b in zip([Fraction(0)] + p, p + [Fraction(0)])]
                d *= i - j
        exact = sum(c * Fraction(n) ** (k + 1) / (k + 1) for k, c in enumerate(p)) / d
        assert abs(float(exact) - w[i]) < 1e-6 * max(1, abs(w[i]))
        u += float(exact) * float(four(10 * i / n))
    return 10 / n * u, float(w.min())


demarrage = lambda t: 300 + 1500 * np.exp(-4 * np.asarray(t, float))
saut4 = lambda t: np.where(np.asarray(t, float) >= 4, 600.0, 0.0)
cycle = lambda t, minute: np.where((np.asarray(t, float) * 60 + minute) % 30 < 10, 1800.0, 0.0)
bref = lambda t: 600.0 if 5 + 1 / 6 <= t <= 5 + 2 / 3 else 0.0
heures = np.arange(11)
cartes = dict(
    exact=round(I, 3), mj=round(I * 3600 / 1e6, 3),
    gauche_droite=[round(float(5 * np.sum(douce(t))), 1) for t in ([0, 5], [5, 10])],
    horaire=[round(aire(douce, m, 10) - I, 4) for m in (2, 3)],
    thermostat=sorted({float(trapezoid(cycle(heures, m), heures)) for m in range(30)}),
    compteur=round(quad(cycle, 0, 0.5, args=(0,), points=[1 / 6])[0] * 20, 6),
    haut_degre=[[n + 1, round(polynome_unique(n)[0], 1), round(polynome_unique(n)[1], 2)] for n in (2, 6, 10, 12)],
    four=round(float(4000 * np.arctan(5)), 1), four_trapezes=round(aire(four, 2, 10), 1),
    gauss=[round(abs(gauss(douce, n) - I), 7) for n in (1, 2, 3, 4)],
    gauss_saut=[round(abs(gauss(saut, n) - 4000), 1) for n in (8, 16, 32)],
    demarrage_regulier=[[n + 1, round(aire(demarrage, 3, n) - 3375, 3)] for n in (8, 24, 92, 94)],
    demarrage_morceaux=[round(aire(demarrage, 3, 2, a, a + 2.5) - (750 + 375 * float(np.exp(-4 * a) - np.exp(-4 * a - 10))), 3) for a in (0, 2.5, 5, 7.5)],
    saut_4h=[[n, round(simpson_paraboles(saut4, n) - 3600, 1)] for n in (2, 4, 8, 16)],
    deux_pas=dict(pas_2h=round(aire(douce, 2, 5), 2), pas_1h=round(aire(douce, 2, 10), 2),
                  estimation=round((aire(douce, 2, 5) - aire(douce, 2, 10)) / 3, 2)),
    quad_bref=[round(quad(bref, 0, 10)[0], 3), round(quad(bref, 0, 10, points=[5 + 1 / 6, 5 + 2 / 3])[0], 3)],
)
print(json.dumps(dict(simulateur=simulateur, cartes=cartes), indent=1))
