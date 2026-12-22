"""Valeurs de référence des simulateurs de la leçon « Mouvement, forces et énergie ».

Écrites dans src/lib/simulateurs/references/mouvement-forces-energie.json par :
node scripts/verifier-code.mjs --ecrire mouvement-forces-energie
Autres méthodes que celles du site : la chute est intégrée pas à pas, la vitesse limite cherchée par racine.
"""
import json
from math import cos, hypot, pi, radians, sin

from scipy.integrate import solve_ivp
from scipy.optimize import brentq

G, RHO, S = 9.81, 1.2, pi * 0.11**2
FIN = dict(rtol=1e-11, atol=1e-11, method="DOP853")


def chute(m, cd):
    def a(t, v):
        return [G - RHO * cd * S * v[0] ** 2 / (2 * m)]

    s = solve_ivp(a, (0, 20), [0.0], t_eval=[2.5, 5, 20], **FIN)
    return [round(float(v), 7) for v in s.y[0]], round(brentq(lambda v: a(0, [v])[0], 1, 200, xtol=1e-12), 7)


def vol(cd, angle, vent, m=0.43):
    def f(t, u):
        c = RHO * cd * S * hypot(u[2] - vent, u[3]) / (2 * m)
        ax, ay = -c * (u[2] - vent), -c * u[3]
        return [u[2], u[3], ax, ay - G, m * (ax * u[2] + ay * u[3])]

    def sol(t, u):
        return u[1] if t > 1e-6 else 1.0

    def sommet(t, u):
        return u[3]

    def lent(t, u):
        d = f(t, u)
        return u[2] * d[2] + u[3] * d[3]

    sol.terminal, sol.direction = True, -1
    lent.direction = 1
    a = radians(angle)
    s = solve_ivp(f, (0, 10), [0, 0, 25 * cos(a), 25 * sin(a), 0], events=[sol, sommet, lent], **FIN)
    t, u = s.t[-1], s.y[:, -1]
    # Tir tendu : la vitesse peut baisser jusqu’au sol, sans minimum en vol.
    tl, ul = (s.t_events[2][0], s.y_events[2][0]) if len(s.t_events[2]) else (t, u)
    return dict(
        duree=t, portee=u[0], arrivee=hypot(u[2], u[3]), travail=u[4],
        sommet=s.t_events[1][0], hauteur=s.y_events[1][0][1], lent=tl, mini=hypot(ul[2], ul[3]),
    )


sortie = {"chutes": [], "vols": []}
for m in (0.43, 0.86, 1.72):
    for cd in (0.25, 0.5, 1):
        v, limite = chute(m, cd)
        sortie["chutes"].append({"m": m, "cd": cd, "limite": limite, "v": v})
for cd, angle, vent in [(c, a, 0) for c in (0, 0.25, 0.5) for a in (20, 40, 60)] + [(0.25, 40, 5), (0.25, 40, -5)]:
    r = {k: round(float(v), 6) + 0.0 for k, v in vol(cd, angle, vent).items()}
    sortie["vols"].append({"cd": cd, "angle": angle, "vent": vent, **r})
print(json.dumps(sortie, indent=1))
