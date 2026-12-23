"""Valeurs de référence du simulateur de la leçon « Adimensionner et changer d’échelle ».

Écrites dans src/lib/simulateurs/references/adimensionner.json par :
node scripts/verifier-code.mjs --ecrire adimensionner
Autre méthode que celle du site : l’équation ∂u/∂t = ν · ∂²u/∂z² est résolue avec ses unités, par des images successives
de la plaque (fonction erfc), et non par une série de sinus sans unité.
"""
import json
from math import erfc, sqrt

NU = {"eau": 0.000001, "air": 0.000015}


def vitesse(z, t, L, v, nu):
    """Vitesse (m/s) à la hauteur z ; plaque du bas fixe, plaque du haut tirée à v depuis t = 0."""
    a = 2 * sqrt(nu * t)
    return v * sum(erfc(((2 * n + 1) * L - z) / a) - erfc(((2 * n + 1) * L + z) / a) for n in range(400))


cas = []
for L in (0.01, 0.001):
    for v in (0.001, 0.01, 0.1, 0.15):
        for fluide, nu in NU.items():
            for x in (0.25, 1.0):
                t = x * L / v
                if nu * t / L**2 < 60:  # au-delà, 400 images ne suffisent plus
                    cas.append(dict(L=L, v=v, nu=nu, x=x, u=[round(vitesse(k * L / 4, t, L, v, nu) / v, 6) + 0.0 for k in (1, 2, 3)]))
print(json.dumps({"profils": cas}, indent=1))
