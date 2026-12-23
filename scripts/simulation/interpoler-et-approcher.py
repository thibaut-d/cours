"""Valeurs de référence du simulateur de la leçon « Interpoler et approcher ».

Écrites dans src/lib/simulateurs/references/interpoler-et-approcher.json par :
node scripts/verifier-code.mjs --ecrire interpoler-et-approcher
Autre méthode que celle du site : les polynômes viennent de l'algorithme de Krogh (différences divisées, SciPy),
contrôlé par une solution exacte en fractions, et non de la formule barycentrique.
"""
import json
from fractions import Fraction

import numpy as np
from scipy.interpolate import KroghInterpolator

COURBES = {1: lambda t: 5 + 15 * np.exp(-t / 10), 2: lambda t: 20 + 5 / (1 + (t - 5) ** 2)}
x = np.arange(1001) / 100


def heures(n, place):
    return 5 - 5 * np.cos(np.arange(n) * np.pi / (n - 1)) if place else np.linspace(0, 10, n)


def lagrange_exact(t, v, a):
    """Valeur en a de la formule de Lagrange, sans aucun arrondi."""
    t, v, a = [Fraction(float(s)) for s in t], [Fraction(float(s)) for s in v], Fraction(float(a))
    total = Fraction(0)
    for i, ti in enumerate(t):
        for j, tj in enumerate(t):
            if i != j:
                v[i] *= (a - tj) / (ti - tj)
        total += v[i]
    return float(total)


sortie = []
for courbe, f in COURBES.items():
    for place in (0, 1):
        for n in (5, 7, 9, 11, 13):
            t = heures(n, place)
            p = KroghInterpolator(t, f(t))
            e = np.abs(p(x) - f(x))
            assert abs(p(0.3) - lagrange_exact(t, f(t), 0.3)) < 1e-9
            k = int(np.argmax(e))
            sortie.append(dict(
                courbe=courbe, place=place, n=n, max=round(float(e[k]), 5), milieu=round(float(e[300:701].max()), 5),
                ou=round(float(min(x[k], 10 - x[k])), 2) if e[k] > 1e-3 else None, p03=round(float(p(0.3)), 5),
            ))
print(json.dumps(sortie, indent=1))
