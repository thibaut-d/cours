"""Valeurs de référence du simulateur de la leçon « Construire un modèle ».

Écrites dans src/lib/simulateurs/references/construire-un-modele.json par :
node scripts/verifier-code.mjs --ecrire construire-un-modele
Autre méthode que celle du site : les deux bilans sont intégrés par solve_ivp, à pas variable.
"""
import json

from scipy.integrate import solve_ivp


def nuit(murs, dehors, vent):
    """Air de la pièce (°C) après 1, 5 et 10 h ; chaque argument dit si l'hypothèse est retirée."""
    G = 60 if vent else 40
    fin = -4 if dehors else 5

    def bilan(t, y):
        perte = G * (y[0] - 5 - (fin - 5) * t / 36000)
        if not murs:
            return [-perte / 1.44e6]
        q = 200 * (y[1] - y[0])
        return [(q - perte) / 1e5, -q / 1.34e6]

    s = solve_ivp(bilan, (0, 36000), [20.0] * (2 if murs else 1), t_eval=[3600, 18000, 36000], method="LSODA", rtol=1e-11, atol=1e-11)
    return [round(float(v), 4) for v in s.y[0]]


print(json.dumps([
    dict(murs=m, dehors=d, vent=v, T=nuit(m, d, v)) for m in (0, 1) for d in (0, 1) for v in (0, 1)
], indent=1))
