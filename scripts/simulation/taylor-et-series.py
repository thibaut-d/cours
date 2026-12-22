"""Valeurs de référence des simulateurs de la leçon « Approcher une fonction, Taylor et séries ».

Autre méthode que celle du site : polynômes en fractions exactes, sin et ln en 50 chiffres décimaux.
Écrites dans src/lib/simulateurs/references/taylor-et-series.json par :
node scripts/verifier-code.mjs --ecrire taylor-et-series
"""
import json
from decimal import Decimal, getcontext
from fractions import Fraction
from math import factorial

getcontext().prec = 50


def dec(f):
    return Decimal(f.numerator) / Decimal(f.denominator)


def poly_sin(n, x):
    return sum(Fraction((-1) ** (k // 2), factorial(k)) * x**k for k in range(1, n + 1, 2))


def poly_ln(n, x):
    return sum(Fraction((-1) ** (k + 1), k) * x**k for k in range(1, n + 1))


def ligne(n, x, p, exact):
    return {"n": n, "x": float(x), "p": float(f"{dec(p):.12g}"), "erreur": float(f"{abs(dec(p) - exact):.8g}")}


print(json.dumps({
    "sinus": [
        ligne(n, x, poly_sin(n, x), dec(poly_sin(61, x)))
        for n in (1, 3, 5, 7, 9) for x in map(Fraction, (1, 2, 3, 4, 6))
    ],
    "logarithme": [
        ligne(n, x, poly_ln(n, x), dec(1 + x).ln())
        for n in (1, 5, 10, 20, 40) for x in (Fraction(1, 2), Fraction(1), Fraction(3, 2))
    ],
}, indent=1))
