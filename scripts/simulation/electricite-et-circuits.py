"""Valeurs de référence du simulateur de la leçon « Électricité et circuits ».

Écrites dans src/lib/simulateurs/references/electricite-et-circuits.json par :
node scripts/verifier-code.mjs --ecrire electricite-et-circuits
Autre méthode que celle du site : l’équation du circuit est intégrée pas à pas, sans utiliser l’exponentielle, et le
temps de charge est l’instant où l’intégrateur voit passer 90 % de la source.
"""
import json

from scipy.integrate import solve_ivp


def charge(R, C, vs):
    """R en kΩ, C en µF : courant en mA, tension en V."""
    def pente(t, v):
        courant = (vs - v) / (R * 1e3)
        return courant / (C * 1e-6)

    def seuil(t, v):
        return v[0] - 0.9 * vs

    s = solve_ivp(pente, (0, 100), [0.0], t_eval=[5, 20, 100], events=seuil, method="DOP853", rtol=1e-12, atol=1e-12)
    return dict(R=R, C=C, vs=vs, v=[round(float(x), 6) for x in s.y[0]], t90=round(float(s.t_events[0][0]), 5))


print(json.dumps([charge(R, C, vs) for R in (5, 10, 20) for C in (500, 1000, 2000) for vs in (5, 10, 20)], indent=1))
